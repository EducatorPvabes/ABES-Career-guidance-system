import mongoose from "mongoose";

const careerRecSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recommendations: [
      {
        career: String,
        match_percent: Number,
        skill_match_percent: Number,
        model_confidence_percent: Number,
        description: String,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("CareerRecommendation", careerRecSchema);
