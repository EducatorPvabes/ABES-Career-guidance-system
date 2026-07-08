import { useState, useRef, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import api from "../api/axios.js";

export default function ChatMentor() {
  const [messages, setMessages] = useState([
    { role: "mentor", text: "Hi! I'm your AI career mentor. Ask me about your CGPA, resume, skill gaps, or interview prep." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function send(e) {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages((m) => [...m, { role: "user", text: userMsg }]);
    setInput("");
    setBusy(true);
    try {
      const { data } = await api.post("/chat", { message: userMsg });
      setMessages((m) => [...m, { role: "mentor", text: data.reply }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "mentor", text: "Sorry, I couldn't reach the mentor service. Please try again." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="max-w-2xl mx-auto px-6 py-10 flex-1 flex flex-col w-full">
        <h1 className="font-display text-2xl font-semibold mb-1">AI Career Mentor</h1>
        <p className="text-slate-500 mb-6 text-sm">Ask anything about your career path.</p>

        <div className="flex-1 bg-slate-900 border border-slate-850 rounded-2xl p-5 mb-4 overflow-y-auto space-y-4 min-h-[400px] max-h-[500px]">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "bg-signal text-slate-950" : "bg-slate-800 text-slate-200"}`}>
                {m.text}
              </div>
            </div>
          ))}
          {busy && <p className="text-sm text-slate-500">Mentor is typing…</p>}
          <div ref={endRef} />
        </div>

        <form onSubmit={send} className="flex gap-2">
          <input
            value={input} onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. I have 6 CGPA, what should I do?"
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-signal"
          />
          <button disabled={busy} className="bg-signal text-slate-950 font-medium rounded-lg px-6 py-3 text-sm hover:opacity-90 disabled:opacity-50">
            Send
          </button>
        </form>
      </main>
    </div>
  );
}
