import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import api from "../api/axios.js";

export default function CareerRecommendation() {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState(null);
  const [selected, setSelected] = useState(null);
  const [gap, setGap] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function fetchRecommendations() {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/career/predict", {});
      setRecommendations(data.recommendations);
    } catch (err) {
      setError(err.response?.data?.error || "Prediction failed. Fill your profile first.");
    } finally {
      setBusy(false);
    }
  }

  async function analyzeGap(career) {
    setSelected(career);
    setGap(null);
    try {
      const { data } = await api.post("/career/skill-gap", { target_career: career });
      setGap(data);
    } catch (err) {
      setError(err.response?.data?.error || "Skill gap analysis failed");
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="font-display text-2xl font-semibold mb-1">Career Match</h1>
        <p className="text-slate-500 mb-8 text-sm">Predictions combine your skills, CGPA, coding & communication scores with a trained model.</p>

        <button onClick={fetchRecommendations} disabled={busy}
          className="bg-signal text-slate-950 font-medium rounded-lg px-6 py-3 text-sm hover:opacity-90 disabled:opacity-50 mb-8">
          {busy ? "Predicting…" : "Predict my best-fit careers"}
        </button>
        {error && <p className="text-coral text-sm mb-6">{error}</p>}

        {recommendations && (
          <div className="grid md:grid-cols-2 gap-4 mb-10">
            {recommendations.map((r) => (
              <div key={r.career} className={`bg-slate-900 border rounded-2xl p-5 ${selected === r.career ? "border-signal" : "border-slate-850"}`}>
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium">{r.career}</p>
                  <span className="font-display text-signal text-lg">{r.match_percent}%</span>
                </div>
                <p className="text-sm text-slate-500 mb-3">{r.description}</p>
                <p className="text-xs text-slate-600 mb-3">Skill match {r.skill_match_percent}% · Model confidence {r.model_confidence_percent}%</p>
                <button onClick={() => analyzeGap(r.career)} className="text-sm text-signal hover:underline">
                  See skill gap →
                </button>
              </div>
            ))}
          </div>
        )}

        {gap && (
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <p className="font-medium">Skill gap for {gap.target_career}</p>
              <span className="text-signal font-display text-lg">{gap.skill_readiness_percent}% ready</span>
            </div>
            <p className="text-sm text-slate-400 mb-2">Skills you already have</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {gap.skills_you_have.map((s) => <span key={s} className="text-xs bg-slate-800 border border-slate-700 rounded-full px-3 py-1">{s}</span>)}
            </div>
            <p className="text-sm text-slate-400 mb-2">Missing skills (priority order)</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {gap.missing_skills.map((s) => <span key={s} className="text-xs bg-coral/10 text-coral border border-coral/30 rounded-full px-3 py-1">{s}</span>)}
            </div>
            <button
              onClick={() => navigate("/roadmap", { state: { targetCareer: gap.target_career, missingSkills: gap.missing_skills, skillReadiness: gap.skill_readiness_percent } })}
              className="bg-signal text-slate-950 font-medium rounded-lg px-6 py-3 text-sm hover:opacity-90"
            >
              Generate roadmap for this →
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
