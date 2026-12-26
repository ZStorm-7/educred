import { useEffect, useState } from "react";
import CollegePicker from "./CollegePicker.jsx";

const EMPTY = { grade: "", program: "", limit: "", colleges: [] };
const GROUPS = [
  ["dream", "Dream college", "Your main goal. You can pick one."],
  ["reach", "Reach colleges", "Hard to get into, but worth a try."],
  ["match", "Match colleges", "Your grades are close to their usual students."],
  ["safety", "Safety colleges", "You're likely to get in and would be happy there."],
];

function loadProfile() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem("educred-profile")) };
  } catch {
    return EMPTY;
  }
}

function rateText(rate) {
  if (rate === null) return "Admission rate not reported";
  const text = `Admits ${Math.round(rate * 100)}% of applicants`;
  return rate < 0.25 ? `${text}. A reach for almost everyone.` : text;
}

export default function App() {
  const [profile, setProfile] = useState(loadProfile);

  // Answers stay in this browser. Nothing is sent to a server.
  useEffect(() => {
    try {
      localStorage.setItem("educred-profile", JSON.stringify(profile));
    } catch {
      // Private windows can block saving; the page still works
    }
  }, [profile]);

  const set = (field) => (event) =>
    setProfile({ ...profile, [field]: event.target.value });

  function addCollege(group, college) {
    // A college can be in only one group, and there is only one dream
    const others = profile.colleges.filter(
      (c) => c.id !== college.id && !(group === "dream" && c.group === "dream")
    );
    setProfile({ ...profile, colleges: [...others, { ...college, group }] });
  }

  function removeCollege(id) {
    setProfile({ ...profile, colleges: profile.colleges.filter((c) => c.id !== id) });
  }

  return (
    <main>
      <h1>Educred</h1>
      <p>Tell us about you, and we'll help you plan your classes.</p>

      <section>
        <h2>Your school</h2>

        <label htmlFor="grade">What grade are you in?</label>
        <select id="grade" value={profile.grade} onChange={set("grade")}>
          <option value="">Choose one</option>
          {[9, 10, 11, 12].map((g) => <option key={g} value={g}>Grade {g}</option>)}
        </select>

        <label htmlFor="program">Which advanced classes does your school offer?</label>
        <select id="program" value={profile.program} onChange={set("program")}>
          <option value="">Choose one</option>
          <option value="ap">AP</option>
          <option value="ib">IB</option>
          <option value="both">Both AP and IB</option>
          <option value="neither">Neither</option>
        </select>

        <label htmlFor="limit">How many advanced classes can you take each year?</label>
        <select id="limit" value={profile.limit} onChange={set("limit")}>
          <option value="">Choose one</option>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </section>

      <section>
        <h2>Your colleges</h2>
        {GROUPS.map(([group, label, hint]) => (
          <div key={group}>
            <CollegePicker
              id={group}
              label={label}
              hint={hint}
              onPick={(college) => addCollege(group, college)}
            />
            <ul className="chosen">
              {profile.colleges.filter((c) => c.group === group).map((c) => (
                <li key={c.id}>
                  <div>
                    <strong>{c.name}</strong>
                    <p className="hint">{rateText(c.admission_rate)}</p>
                  </div>
                  <button type="button" onClick={() => removeCollege(c.id)}
                    aria-label={`Remove ${c.name}`}>Remove</button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <footer>
        <p className="hint">
          Your answers are saved only in this browser. Admission rates come from
          the <a href="https://collegescorecard.ed.gov/data/">College Scorecard</a>,
          checked December 26, 2026.
        </p>
        <button type="button" onClick={() => setProfile(EMPTY)}>Clear my answers</button>
      </footer>
    </main>
  );
}
