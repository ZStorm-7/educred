import { day, number, shortName } from "./profile.js";
import { Failed, Waiting } from "./ui.jsx";
import { Schedule, usePlan } from "./Plan.jsx";

export default function Summary({ profile, catalog }) {
  const { data: plan, error, retry } = usePlan(profile, catalog);
  if (error) return <Failed onRetry={retry} />;
  if (!plan) return <Waiting text="Putting it together" />;
  const cards = [...plan.ib, ...plan.years.flatMap((y) => y.classes)];
  const names = Object.fromEntries(catalog.exams.map((e) => [e.id, `${e.program} ${e.name}`]));
  const drop = [...plan.totals].sort((a, b) => (b.semester - b.low_semester) - (a.semester - a.low_semester))[0];
  const ask = [
    cards.length > 0 && `Can I take ${cards.slice(0, 3).map((c) => c.name).join(", ")} here, and what comes first?`,
    plan.years.some((y) => y.warning) && "Is my busiest year too much with everything else I do?",
    drop && drop.semester > drop.low_semester && `If my scores are a point lower, I could lose ${number(drop.semester - drop.low_semester)} credits at ${drop.short}. Is there a safer choice?`,
    profile.colleges.length > 0 && "Is my list of reach, match and safety colleges balanced for my grades?",
    profile.program === "neither" && "Which honors classes should I take, and can I study for an exam on my own?",
  ].filter(Boolean);
  return (
    <div className="summary">
      <div className="page-head"><div><h1>Summary for your counselor</h1>
        <p className="lead">Print this page, or save it as a PDF, and bring it to your next meeting.</p></div>
        <button type="button" className="btn no-print" onClick={() => window.print()}>Print or save as PDF</button></div>
      <dl className="about">
        <div><dt>Grade</dt><dd>{profile.grade}</dd></div>
        <div><dt>Major</dt><dd>{profile.major?.title ?? plan.family.name}</dd></div>
        <div><dt>Colleges</dt><dd>{profile.colleges.map((c) => `${shortName(c.name)} (${c.group})`).join(", ") || "None chosen yet"}</dd></div>
        {Object.keys(profile.taken).length > 0 && <div><dt>Exams taken</dt><dd>{Object.entries(profile.taken).map(([e, s]) => `${names[e]}: ${s}`).join(", ")}</dd></div>}
      </dl>
      {cards.length > 0 && <Schedule plan={plan} />}
      <section><h2>Other classes that help</h2><p>{plan.family.classes.join(", ")}</p></section>
      {plan.totals.length > 0 && cards.length > 0 && <section><h2>Credit to expect</h2>
        <table className="rules"><caption className="sr">Credit at each college</caption><thead><tr><th scope="col">College</th><th scope="col">Expected</th><th scope="col">One point lower</th><th scope="col">Rules read on</th></tr></thead>
          <tbody>{plan.totals.map((t) => <tr key={t.id}><th scope="row">{t.short}</th><td data-label="Expected">{number(t.credits)} {t.unit}</td><td data-label="One point lower">{number(t.low_credits)} {t.unit}</td><td data-label="Rules read on">{day(t.checked_on)}</td></tr>)}</tbody></table></section>}
      <section><h2>Outside class</h2>{profile.saved.length ? <ul className="ticks">{profile.saved.map((s) => <li key={s}>{s}{profile.done.includes(s) ? " (done)" : ""}</li>)}</ul>
        : <p>Nothing added yet. <a className="no-print" href="#/journey">Choose activities</a></p>}</section>
      <section><h2>Questions to ask</h2><ul className="ticks">{ask.map((q) => <li key={q}>{q}</li>)}</ul></section>
      <p className="hint">Made with Educred, a student project. Credit rules come from official college pages and haven't all been double-checked. Confirm with the college.</p>
    </div>
  );
}
