import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RadialBarChart, RadialBar, ResponsiveContainer } from "recharts";
import Navbar from "../components/Navbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function ScoreCard({ label, value, color }) {
  const data = [{ name: label, value: value || 0, fill: color }];
  return (
    <div className="bg-slate-900 border border-slate-850 rounded-2xl p-5">
      <div className="h-28">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart innerRadius="70%" outerRadius="100%" data={data} startAngle={90} endAngle={-270}>
            <RadialBar dataKey="value" cornerRadius={12} background={{ fill: "#1A1C26" }} max={100} />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-center font-display text-2xl -mt-20 mb-14">{Math.round(value || 0)}%</p>
      <p className="text-center text-sm text-slate-400">{label}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");
  }, []);

  const quickLinks = [
    { to: "/resume", title: "Analyze your resume", desc: "Get an ATS score and fix suggestions." },
    { to: "/career", title: "Find your career match", desc: "See which roles fit your profile best." },
    { to: "/roadmap", title: "Generate your roadmap", desc: "A month-by-month plan to close skill gaps." },
    { to: "/mentor", title: "Ask the AI mentor", desc: "Get advice on CGPA, interviews, and more." },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="font-display text-3xl font-semibold mb-1">{greeting}, {user?.name?.split(" ")[0]}.</h1>
        <p className="text-slate-500 mb-8">Here's where your placement journey stands today.</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-10">
          <ScoreCard label="ATS Score" value={user?.latestAtsScore} color="#5EEAD4" />
          <ScoreCard label="Placement Readiness" value={user?.latestPlacementReadiness} color="#F5A524" />
          <ScoreCard label="Coding Score" value={user?.codingScore} color="#FF6B5E" />
          <ScoreCard label="Communication" value={user?.communicationScore} color="#8B9CFF" />
        </div>

        <h2 className="font-display text-xl font-semibold mb-4">Quick actions</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {quickLinks.map((q) => (
            <Link
              key={q.to} to={q.to}
              className="bg-slate-900 border border-slate-850 rounded-2xl p-5 hover:border-signal transition-colors group"
            >
              <p className="font-medium mb-1 group-hover:text-signal transition-colors">{q.title}</p>
              <p className="text-sm text-slate-500">{q.desc}</p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
