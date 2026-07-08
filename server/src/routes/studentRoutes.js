import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import User from "../models/User.js";

const router = Router();

// Get my profile
router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

// Update my profile (cgpa, skills, interests, scores, certifications, projects)
router.put("/me", requireAuth, async (req, res) => {
  const allowedFields = [
    "cgpa", "codingScore", "communicationScore",
    "skills", "interests", "certifications", "projects", "name",
  ];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  const user = await User.findByIdAndUpdate(req.user.id, updates, {
    new: true,
    runValidators: true,
  }).select("-password");

  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

export default router;
