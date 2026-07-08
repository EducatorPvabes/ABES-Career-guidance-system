import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["student", "faculty", "admin"], default: "student" },

    // Student profile fields
    cgpa: { type: Number, min: 0, max: 10, default: 0 },
    codingScore: { type: Number, min: 0, max: 100, default: 0 },
    communicationScore: { type: Number, min: 0, max: 100, default: 0 },
    skills: [{ type: String }],
    interests: [{ type: String }],
    certifications: [{ type: String }],
    projects: [
      {
        title: String,
        description: String,
        techStack: [String],
      },
    ],

    // Latest computed results (cached for the dashboard)
    latestAtsScore: { type: Number, default: null },
    latestPlacementReadiness: { type: Number, default: null },
    latestTargetCareer: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
