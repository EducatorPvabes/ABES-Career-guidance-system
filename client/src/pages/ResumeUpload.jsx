import { useState } from "react";
import Navbar from "../components/Navbar.jsx";
import api from "../api/axios.js";

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleAnalyze(e) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const formData = new FormData();
      formData.append("resume", file);
      const { data } = await api.post("/resume/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(data.aiResult);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || "Analysis failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="font-display text-2xl font-semibold mb-1">Resume Analyzer</h1>
        <p className="text-slate-500 mb-8 text-sm">Upload a PDF resume to get an ATS score and specific fixes.</p>

        <form onSubmit={handleAnalyze} className="bg-slate-900 border border-slate-850 rounded-2xl p-6 mb-8">
          <input
            type="file" accept="application/pdf"
            onChange={(e) => setFile(e.target.files[0])}
            className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-slate-800 file:text-signal file:text-sm mb-4"
          />
          <button disabled={!file || busy} className="bg-signal text-slate-950 font-medium rounded-lg px-6 py-3 text-sm hover:opacity-90 disabled:opacity-50">
            {busy ? "Analyzing…" : "Analyze resume"}
          </button>
          {error && <p className="text-coral text-sm mt-3">{error}</p>}
        </form>

        {result && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 flex items-center gap-6">
              <div className="font-display text-5xl font-semibold text-signal">{result.ats_score}</div>
              <div>
                <p className="font-medium">ATS Score</p>
                <p className="text-sm text-slate-500">out of 100 — sections, keywords, contact info & length</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6">
              <p className="font-medium mb-3">Skills detected</p>
              <div className="flex flex-wrap gap-2">
                {result.skills_found.length ? result.skills_found.map((s) => (
                  <span key={s} className="text-xs bg-slate-800 border border-slate-700 rounded-full px-3 py-1">{s}</span>
                )) : <p className="text-sm text-slate-500">No known skill keywords detected.</p>}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6">
              <p className="font-medium mb-3">Suggestions</p>
              <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
                {result.suggestions.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
