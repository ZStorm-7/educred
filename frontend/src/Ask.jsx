import { useState } from "react";
import { question } from "./profile.js";
import { Out } from "./ui.jsx";

const IDEAS = ["Which class should I drop if I'm too busy?", "Why do my colleges give different credit?", "What should I ask my counselor?"];
const PROBLEMS = { 429: "Too many questions right now. Try again in ten minutes.", 503: "The helper isn't answering. Your plan still works without it." };

// Optional. It shows up only when the server has an AI key, and only for grades 9 to 12
export default function Ask({ profile, catalog }) {
  const [text, setText] = useState("");
  const [reply, setReply] = useState(null);
  const [busy, setBusy] = useState(false);
  const send = async (words) => {
    const asked = words.trim();
    if (asked.length < 3 || busy) return;
    setBusy(true); setReply(null); setText(asked);
    try {
      const answer = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: asked, answers: question(profile, catalog) }) });
      setReply(answer.ok ? await answer.json() : { problem: PROBLEMS[answer.status] ?? PROBLEMS[503] });
    } catch {
      setReply({ problem: PROBLEMS[503] });
    }
    setBusy(false);
  };
  return (
    <section className="helper"><h2>Ask about your plan</h2>
      <p>An AI helper can explain this plan. It didn't make the plan, and it can be wrong, so check with your counselor.</p>
      <div className="chips">{IDEAS.map((i) => <button key={i} type="button" disabled={busy} onClick={() => send(i)}>{i}</button>)}</div>
      <form className="loan" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <div><label htmlFor="ask">Your question</label><input id="ask" value={text} maxLength={300} autoComplete="off" onChange={(e) => setText(e.target.value)} /></div>
        <button type="submit" className="btn" disabled={busy || text.trim().length < 3}>Ask</button></form>
      <div aria-live="polite">
        {busy && <p className="waiting">Reading your plan…</p>}
        {reply?.problem && <p>{reply.problem}</p>}
        {reply?.answer && <div className="answer">{reply.answer.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
          {reply.sources.length > 0 && <p className="hint">Check it here: {reply.sources.map((s, i) => <span key={s.url + i}>{i > 0 && ", "}<Out href={s.url}>{s.name}</Out></span>)}</p>}</div>}
      </div>
      <p className="hint">Your question and plan go to Claude, made by Anthropic, which can keep them for up to 30 days. We don't save them. Don't type your name or anything private.</p>
    </section>
  );
}
