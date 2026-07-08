import { useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

function TagInput({ label, values, onChange, placeholder }) {
  const [input, setInput] = useState("");

  function addTag() {
    const v = input.trim().toLowerCase();
    if (v && !values.includes(v)) onChange([...values, v]);
    setInput("");
  }

  return (
    <div>
      <label className="text-sm text-slate-400 block mb-2">{label}</label>
      <div className="flex flex-wrap gap-2 mb-2">
        {values.map((v) => (
          <span key={v} className="text-xs bg-slate-800 border border-slate-700 rounded-full px-3 py-1 flex items-center gap-2">
            {v}
            <button type="button" onClick={() => onChange(values.filter((x) => x !== v))} className="text-slate-500 hover:text-coral">×</button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={input} placeholder={placeholder}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
          className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-signal"
        />
        <button type="button" onClick={addTag} className="px-4 py-2 rounded-lg border border-slate-700 text-sm hover:border-signal">Add</button>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        cgpa: user.cgpa || 0,
        codingScore: user.codingScore || 0,
        communicationScore: user.communicationScore || 0,
        skills: user.skills || [],
        interests: user.interests || [],
        certifications: user.certifications || [],
      });
    }
  }, [user]);

  if (!form) return null;

  async function handleSave(e) {
    e.preventDefault();
    await api.put("/student/me", form);
    await refreshUser();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-2xl mx-auto px-6 py-10">
        <h1 className="font-display text-2xl font-semibold mb-1">Your profile</h1>
        <p className="text-slate-500 mb-8 text-sm">This feeds every recommendation — keep it current.</p>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-slate-400 block mb-2">CGPA</label>
              <input type="number" step="0.01" min="0" max="10" value={form.cgpa}
                onChange={(e) => setForm({ ...form, cgpa: parseFloat(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-signal" />
            </div>
            <div>
              <label className="text-sm text-slate-400 block mb-2">Coding score (0-100)</label>
              <input type="number" min="0" max="100" value={form.codingScore}
                onChange={(e) => setForm({ ...form, codingScore: parseFloat(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-signal" />
            </div>
            <div>
              <label className="text-sm text-slate-400 block mb-2">Communication (0-100)</label>
              <input type="number" min="0" max="100" value={form.communicationScore}
                onChange={(e) => setForm({ ...form, communicationScore: parseFloat(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-signal" />
            </div>
          </div>

          <TagInput label="Skills" values={form.skills} placeholder="e.g. python"
            onChange={(v) => setForm({ ...form, skills: v })} />
          <TagInput label="Career interests" values={form.interests} placeholder="e.g. data scientist"
            onChange={(v) => setForm({ ...form, interests: v })} />
          <TagInput label="Certifications" values={form.certifications} placeholder="e.g. AWS Cloud Practitioner"
            onChange={(v) => setForm({ ...form, certifications: v })} />

          <button className="bg-signal text-slate-950 font-medium rounded-lg px-6 py-3 text-sm hover:opacity-90 transition-opacity">
            Save profile
          </button>
          {saved && <span className="ml-4 text-sm text-signal">Saved ✓</span>}
        </form>
      </main>
    </div>
  );
}
