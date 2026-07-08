import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fileName: String,
    atsScore: Number,
    atsBreakdown: Object,
    skillsFound: [String],
    sectionsPresent: Object,
    suggestions: [String],
    wordCount: Number,
  },
  { timestamps: true }
);

export default mongoose.model("Resume", resumeSchema);
