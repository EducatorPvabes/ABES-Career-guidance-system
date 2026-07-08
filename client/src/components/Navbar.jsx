import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/profile", label: "Profile" },
  { to: "/resume", label: "Resume Analyzer" },
  { to: "/career", label: "Career Match" },
  { to: "/roadmap", label: "Roadmap" },
  { to: "/mentor", label: "AI Mentor" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="border-b border-slate-850 bg-slate-950/80 backdrop-blur sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/dashboard" className="font-display text-lg font-semibold tracking-tight">
          Path<span className="text-signal">finder</span>
        </Link>
        <div className="hidden md:flex gap-6 text-sm text-slate-400">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="hover:text-slate-100 transition-colors">
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500 hidden sm:inline">{user?.name}</span>
          <button
            onClick={() => { logout(); navigate("/login"); }}
            className="text-sm px-3 py-1.5 rounded-full border border-slate-700 text-slate-300 hover:border-coral hover:text-coral transition-colors"
          >
            Log out
          </button>
        </div>
      </div>
    </nav>
  );
}
