import { useEffect, useState } from "react";

export default function CollegePicker({ id, label, hint, onPick }) {
  const [typed, setTyped] = useState("");
  const [matches, setMatches] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setMessage("");
    if (typed.trim().length < 2) {
      setMatches([]);
      return;
    }
    const stop = new AbortController();
    // Wait until the student pauses, so we don't search on every letter
    const timer = setTimeout(async () => {
      try {
        const url = "/api/colleges?q=" + encodeURIComponent(typed);
        const reply = await fetch(url, { signal: stop.signal });
        if (!reply.ok) throw new Error(reply.status);
        const found = await reply.json();
        setMatches(found);
        if (found.length === 0) setMessage("No college found. Try its full name.");
      } catch (error) {
        if (error.name === "AbortError") return;
        setMatches([]);
        setMessage("Search isn't working right now. Please try again.");
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [typed]);

  function pick(college) {
    onPick(college);
    setTyped("");
  }

  return (
    <div className="picker">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="hint">{hint}</p>}
      <input
        id={id}
        value={typed}
        autoComplete="off"
        placeholder="Type a college name"
        onChange={(event) => setTyped(event.target.value)}
      />
      {matches.length > 0 && (
        <ul className="matches">
          {matches.map((college) => (
            <li key={college.id}>
              <button type="button" onClick={() => pick(college)}>
                {college.name} <span>{college.city}, {college.state}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="hint">{message}</p>
    </div>
  );
}
