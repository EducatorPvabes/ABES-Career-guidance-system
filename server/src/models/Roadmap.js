import mongoose from "mongoose";

const roadmapSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    targetCareer: String,
    missingSkills: [String],
    skillReadinessPercent: Number,
    plan: [
      {
        month: Number,
        focus: String,
        topics: [String],
        completed: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Roadmap", roadmapSchema);
