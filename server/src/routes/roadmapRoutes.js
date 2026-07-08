import { Router } from "express";
import axios from "axios";
import { requireAuth } from "../middleware/auth.js";
import Roadmap from "../models/Roadmap.js";

const router = Router();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

router.post("/generate", requireAuth, async (req, res) => {
  try {
    const { target_career, missing_skills, months, skill_readiness_percent } = req.body;

    const { data } = await axios.post(`${AI_SERVICE_URL}/roadmap`, {
      target_career,
      missing_skills: missing_skills || [],
      months: months || 6,
    });

    const roadmapDoc = await Roadmap.create({
      user: req.user.id,
      targetCareer: target_career,
      missingSkills: missing_skills || [],
      skillReadinessPercent: skill_readiness_percent || 0,
      plan: data.roadmap,
    });

    res.status(201).json(roadmapDoc);
  } catch (err) {
    const detail = err.response?.data?.detail || err.message;
    res.status(500).json({ message: "Roadmap generation failed", error: detail });
  }
});

router.get("/latest", requireAuth, async (req, res) => {
  const roadmap = await Roadmap.findOne({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(roadmap);
});

// Toggle a month's completion status
router.patch("/:roadmapId/month/:monthNumber", requireAuth, async (req, res) => {
  const { roadmapId, monthNumber } = req.params;
  const roadmap = await Roadmap.findOne({ _id: roadmapId, user: req.user.id });
  if (!roadmap) return res.status(404).json({ message: "Roadmap not found" });

  const monthEntry = roadmap.plan.find((m) => m.month === Number(monthNumber));
  if (!monthEntry) return res.status(404).json({ message: "Month not found in roadmap" });

  monthEntry.completed = !monthEntry.completed;
  await roadmap.save();
  res.json(roadmap);
});

export default router;
