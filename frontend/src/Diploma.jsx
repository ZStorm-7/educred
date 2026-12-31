import { useState } from "react";
import { check, guessed, planned } from "./diploma.js";
import { day } from "./profile.js";
import { Choices, Out } from "./ui.jsx";

const plural = (n) => `${n} credit${n === 1 ? "" : "s"}`;

// Only for students in Virginia. The rules come from the state's own regulation.
export default function Diploma({ plan, profile, change, catalog }) {
  const [editing, setEditing] = useState(false);
  const { diplomas, also, diploma_url, diploma_read_on, districts } = catalog.virginia;
  // only the counties whose guides say their AP Economics class covers the state's requirement
  const district = districts.find((d) => d.econ && d.schools.includes(profile.school))?.name;
  const kind = profile.diploma ?? "advanced";
  const have = { ...guessed(profile.grade), ...profile.credits };
  const adds = planned(plan, { hasLanguage: Boolean(profile.language), econInPlan: Boolean(district) });
  const { rows, left } = check(diplomas[kind], have, adds);
  const missing = rows.filter((r) => r.left > 0);
  const years = plan.roadmap.filter((y) => y.grade >= 9).length;
  const fields = [...diplomas.advanced.subjects];   // the advanced list has every subject on its own
  const set = (id, value) => change({ credits: { ...profile.credits, [id]: Math.max(0, Math.min(12, Math.round(Number(value) * 2) / 2 || 0)) } });
  return (
    <section><div className="split-head"><h2>Will this plan get you a Virginia diploma?</h2>
      <Choices label="Diploma" value={kind} onChange={(diploma) => change({ diploma })} options={[["advanced", "Advanced Studies"], ["standard", "Standard"]]} /></div>
      <div className="fact" role="status"><p><strong>{left === 0 ? `This plan covers all ${diplomas[kind].credits} credits.` : `Still to schedule: ${plural(left)}, spread over ${years === 1 ? "1 year" : `${years} years`}.`}</strong>
        {missing.length > 0 ? `${missing.map((r) => `${r.name} (${r.left})`).join(", ")}. These fit around the classes in your plan.` : "Check it with your counselor, because your school can ask for more."}</p></div>
      <table className="credits"><caption className="sr">Credits for the {diplomas[kind].name}</caption>
        <thead><tr><th scope="col">Subject</th><th scope="col">Needed</th><th scope="col">You have</th><th scope="col">Plan adds</th><th scope="col">Left</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id}><th scope="row">{r.name}</th><td data-label="Needed">{r.credits}</td><td data-label="You have">{r.have}</td>
          <td data-label="Plan adds">{r.adds}</td><td data-label="Left">{r.left === 0 ? "Done" : <strong>{r.left}</strong>}</td></tr>)}</tbody></table>
      <p className="gap">{!profile.credits && profile.grade >= 9 && "We guessed one credit a year in each main subject, counting this year. "}
        <button type="button" className="link" aria-expanded={editing} onClick={() => setEditing(!editing)}>{editing ? "Close" : "Enter the credits you have"}</button></p>
      {editing && <div className="credit-form">{fields.map((s) => <div key={s.id}><label htmlFor={`have-${s.id}`}>{s.name}</label>
        <input id={`have-${s.id}`} type="number" inputMode="decimal" min="0" max="12" step="0.5" value={have[s.id] ?? 0} onFocus={(e) => e.target.select()} onChange={(e) => set(s.id, e.target.value)} /></div>)}
        <p className="hint">Count this year's classes too. High school classes you finished in middle school can count, so look at your transcript.</p></div>}
      <p>You also need {diplomas[kind].verified} "verified" credits, which means you passed the class and a state test. And you need these:</p>
      <ul className="dots gap">{also.map((a) => <li key={a}>{a}</li>)}</ul>
      <p className="hint gap">This is a guide, not an official check. It counts each class as one credit{district ? `, and ${district} says its AP Economics class covers the state's economics requirement` : ""}.{" "}
        <Out href={diploma_url}>Virginia's rule</Out>, read {day(diploma_read_on)}.</p>
    </section>
  );
}
