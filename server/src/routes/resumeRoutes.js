import { Router } from "express";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";
import { requireAuth } from "../middleware/auth.js";
import Resume from "../models/Resume.js";
import User from "../models/User.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

router.post("/analyze", requireAuth, upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No resume file uploaded (field name: 'resume')" });

    const form = new FormData();
    form.append("file", req.file.buffer, { filename: req.file.originalname, contentType: "application/pdf" });

    const aiResponse = await axios.post(`${AI_SERVICE_URL}/resume/analyze`, form, {
      headers: form.getHeaders(),
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    });

    const result = aiResponse.data;

    const resumeDoc = await Resume.create({
      user: req.user.id,
      fileName: req.file.originalname,
      atsScore: result.ats_score,
      atsBreakdown: result.ats_breakdown,
      skillsFound: result.skills_found,
      sectionsPresent: result.sections_present,
      suggestions: result.suggestions,
      wordCount: result.word_count,
    });

    // Cache latest ATS score and merge extracted skills into the student's profile
    const user = await User.findById(req.user.id);
    const mergedSkills = Array.from(new Set([...(user.skills || []), ...(result.skills_found || [])]));
    user.skills = mergedSkills;
    user.latestAtsScore = result.ats_score;
    await user.save();

    res.status(201).json({ resume: resumeDoc, aiResult: result });
  } catch (err) {
    const detail = err.response?.data?.detail || err.message;
    res.status(500).json({ message: "Resume analysis failed", error: detail });
  }
});

router.get("/history", requireAuth, async (req, res) => {
  const resumes = await Resume.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(resumes);
});

export default router;
