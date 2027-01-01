import { useState } from "react";

// A one-minute walk through the example student, for a first look
const STOPS = [
  ["plan", "Meet a 9th grader", "This student wants to study computer science. Here is the plan. Each leaf or flower in the garden is a class: tap one."],
  ["plan/colleges", "Check the colleges", "See how much credit each one may give, and what happens if a score is one point lower."],
  ["proof", "Check our work", "Every credit rule shows the official page it came from and whether a person has checked it."],
  ["cost", "What it's worth", "See what a year costs and estimate what the credit could save."],
  ["summary", "Take it to a counselor", "One page to print or share, in English or Spanish."],
];
const KEY = "educred-tour";
const read = () => { try { const n = Number(sessionStorage.getItem(KEY)); return sessionStorage.getItem(KEY) === null ? null : n; } catch { return null; } };
export function startTour() {
  try { sessionStorage.setItem(KEY, "0"); } catch { /* private window */ }
}

export default function Tour() {
  const [at, setAt] = useState(read);
  if (at === null || !STOPS[at]) return null;
  const [, title, text] = STOPS[at];
  const go = (n) => {
    try { if (n === null) sessionStorage.removeItem(KEY); else sessionStorage.setItem(KEY, String(n)); } catch { /* private window */ }
    setAt(n);
    if (n !== null) window.location.hash = `/${STOPS[n][0]}`;
  };
  return (
    <aside className="tour no-print" aria-label="Tour">
      <p className="small">Stop {at + 1} of {STOPS.length}</p>
      <h2>{title}</h2>
      <p role="status">{text}</p>
      <div className="actions">
        {at > 0 && <button type="button" className="btn soft small-btn" onClick={() => go(at - 1)}>Back</button>}
        <button type="button" className="btn small-btn" onClick={() => go(at + 1 < STOPS.length ? at + 1 : null)}>{at + 1 < STOPS.length ? "Next stop" : "Finish"}</button>
        <button type="button" className="btn soft small-btn" onClick={() => go(null)}>End tour</button>
      </div>
    </aside>
  );
}
