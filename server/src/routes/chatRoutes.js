import { Router } from "express";
import axios from "axios";
import { requireAuth } from "../middleware/auth.js";
import User from "../models/User.js";

const router = Router();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

router.post("/", requireAuth, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: "message is required" });

    const user = await User.findById(req.user.id);
    const student_context = {
      cgpa: user?.cgpa,
      skills: user?.skills,
      interests: user?.interests,
      latest_ats_score: user?.latestAtsScore,
      latest_target_career: user?.latestTargetCareer,
    };

    const { data } = await axios.post(`${AI_SERVICE_URL}/chat`, { message, student_context });
    res.json(data);
  } catch (err) {
    const detail = err.response?.data?.detail || err.message;
    res.status(500).json({ message: "Chat mentor failed", error: detail });
  }
});

export default router;
