import { Router } from "express";
import axios from "axios";
import { requireAuth } from "../middleware/auth.js";
import User from "../models/User.js";
import CareerRecommendation from "../models/CareerRecommendation.js";

const router = Router();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

// Predict careers based on the student's stored profile
router.post("/predict", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const payload = {
      cgpa: user.cgpa || 0,
      coding_score: user.codingScore || 0,
      communication_score: user.communicationScore || 0,
      skills: user.skills || [],
      interests: user.interests || [],
    };

    const { data } = await axios.post(`${AI_SERVICE_URL}/career/predict`, payload);

    await CareerRecommendation.create({ user: user._id, recommendations: data.recommendations });

    res.json(data);
  } catch (err) {
    const detail = err.response?.data?.detail || err.message;
    res.status(500).json({ message: "Career prediction failed", error: detail });
  }
});

router.post("/skill-gap", requireAuth, async (req, res) => {
  try {
    const { target_career } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { data } = await axios.post(`${AI_SERVICE_URL}/skill-gap`, {
      target_career,
      skills: user.skills || [],
    });

    user.latestTargetCareer = target_career;
    await user.save();

    res.json(data);
  } catch (err) {
    const detail = err.response?.data?.detail || err.message;
    res.status(500).json({ message: "Skill gap analysis failed", error: detail });
  }
});

router.post("/placement-readiness", requireAuth, async (req, res) => {
  try {
    const { skill_readiness_percent } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const payload = {
      cgpa: user.cgpa || 0,
      ats_score: user.latestAtsScore || 0,
      skill_readiness_percent: skill_readiness_percent || 0,
      coding_score: user.codingScore || 0,
      communication_score: user.communicationScore || 0,
      certifications_count: (user.certifications || []).length,
    };

    const { data } = await axios.post(`${AI_SERVICE_URL}/placement-readiness`, payload);

    user.latestPlacementReadiness = data.placement_readiness_percent;
    await user.save();

    res.json(data);
  } catch (err) {
    const detail = err.response?.data?.detail || err.message;
    res.status(500).json({ message: "Placement readiness calculation failed", error: detail });
  }
});

export default router;
