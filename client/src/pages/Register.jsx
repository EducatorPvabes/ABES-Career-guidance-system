import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl font-semibold mb-1">
          Path<span className="text-signal">finder</span>
        </h1>
        <p className="text-slate-500 text-sm mb-8">Create your student account.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            required placeholder="Full name"
            value={form.name} onChange={(e) => update("name", e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-signal"
          />
          <input
            type="email" required placeholder="Email"
            value={form.email} onChange={(e) => update("email", e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-signal"
          />
          <input
            type="password" required placeholder="Password" minLength={6}
            value={form.password} onChange={(e) => update("password", e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-signal"
          />
          {error && <p className="text-coral text-sm">{error}</p>}
          <button
            disabled={busy}
            className="w-full bg-signal text-slate-950 font-medium rounded-lg py-3 text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {busy ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="text-slate-500 text-sm mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-signal hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
