import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import api from "../api/axios.js";

export default function Roadmap() {
  const location = useLocation();
  const [roadmap, setRoadmap] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const passed = location.state;

  useEffect(() => {
    api.get("/roadmap/latest").then((res) => { if (res.data) setRoadmap(res.data); }).catch(() => {});
  }, []);

  async function generate() {
    if (!passed?.targetCareer) {
      setError("Pick a career on the Career Match page first, then click 'Generate roadmap'.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/roadmap/generate", {
        target_career: passed.targetCareer,
        missing_skills: passed.missingSkills,
        skill_readiness_percent: passed.skillReadiness,
        months: 6,
      });
      setRoadmap(data);
    } catch (err) {
      setError(err.response?.data?.error || "Roadmap generation failed");
    } finally {
      setBusy(false);
    }
  }

  async function toggleMonth(monthNumber) {
    const { data } = await api.patch(`/roadmap/${roadmap._id}/month/${monthNumber}`);
    setRoadmap(data);
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="font-display text-2xl font-semibold mb-1">Your Roadmap</h1>
        <p className="text-slate-500 mb-8 text-sm">A month-by-month plan to close your skill gaps.</p>

        {passed?.targetCareer && (
          <button onClick={generate} disabled={busy} className="bg-signal text-slate-950 font-medium rounded-lg px-6 py-3 text-sm hover:opacity-90 disabled:opacity-50 mb-8">
            {busy ? "Generating…" : `Generate roadmap for ${passed.targetCareer}`}
          </button>
        )}
        {error && <p className="text-coral text-sm mb-6">{error}</p>}

        {roadmap && (
          <>
            <div className="bg-slate-900 border border-slate-850 rounded-2xl p-5 mb-6">
              <p className="font-medium">{roadmap.targetCareer}</p>
              <p className="text-sm text-slate-500">{roadmap.plan.length}-month plan</p>
            </div>
            <div className="space-y-4">
              {roadmap.plan.map((m) => (
                <div key={m.month} className={`bg-slate-900 border rounded-2xl p-5 ${m.completed ? "border-signal/50" : "border-slate-850"}`}>
                  <div className="flex justify-between items-start mb-2">
                    <p className="font-medium">Month {m.month}: {m.focus}</p>
                    <button onClick={() => toggleMonth(m.month)} className={`text-xs px-3 py-1 rounded-full border ${m.completed ? "border-signal text-signal" : "border-slate-700 text-slate-400"}`}>
                      {m.completed ? "Completed" : "Mark done"}
                    </button>
                  </div>
                  <ul className="text-sm text-slate-400 list-disc list-inside">
                    {m.topics.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </>
        )}

        {!roadmap && !passed?.targetCareer && (
          <p className="text-slate-500 text-sm">No roadmap yet. Go to Career Match, pick a career, and generate one.</p>
        )}
      </main>
    </div>
  );
}
