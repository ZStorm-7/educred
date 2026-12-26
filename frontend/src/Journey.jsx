import { useState } from "react";
import { get, useLoad } from "./api.js";
import { day, dollars, percent, shortName } from "./profile.js";
import { Out, Waiting } from "./ui.jsx";

const PREP = { 5: "Usually needs a graduate degree", 4: "Usually needs a bachelor's degree", 3: "Usually needs training or a two-year degree",
  2: "Usually needs a high school diploma and some training", 1: "Needs little training" };
const KIND = { compete: "Compete", build: "Build", help: "Help", work: "See a job", create: "Create", learn: "Learn" };
const STEPS = {
  8: ["Ask which math class puts you on track for the classes you want", "Try one new club"],
  9: ["Get to know your counselor", "Pick one or two activities and stick with them", "Keep a list of what you do and when"],
  10: ["Take the PSAT for practice if your school offers it", "Talk to someone who has a job you like", "Visit a college near you, even online"],
  11: ["Take the SAT or ACT if your colleges want it", "Ask two teachers for recommendation letters in spring", "Visit or tour your top colleges"],
  12: ["Fill out the FAFSA for financial aid", "Send applications and check every deadline", "Ask each college how it will count your exam scores"],
};

export function suggestions(profile, catalog) {
  const fits = catalog.activities.filter((a) => a.families.includes(profile.family) || a.families[0] === "all");
  const score = (a) => (a.families.includes(profile.family) ? 2 : 0) + (profile.kinds.includes(a.kind) ? 3 : 0) + (a.families[0] === profile.family ? 1 : 0);
  return fits.sort((a, b) => score(b) - score(a));
}

export default function Journey({ profile, change, catalog }) {
  const cip = profile.major?.cip;
  const major = useLoad((o) => (cip ? get(`/api/major/${cip}`, o) : Promise.resolve(null)), String(cip));
  const [more, setMore] = useState(false);
  const [moreCareers, setMoreCareers] = useState(false);
  const list = suggestions(profile, catalog);
  const flip = (field, name) => change({ [field]: profile[field].includes(name) ? profile[field].filter((n) => n !== name) : [...profile[field], name] });
  const mine = [...(STEPS[profile.grade] ?? []), ...profile.saved];
  const careers = major.data?.careers ?? [];
  const finished = mine.filter((m) => profile.done.includes(m)).length;

  return (
    <>
      <div className="page-head"><div><h1>My journey</h1>
        <p className="lead">Classes are only part of it. Here's what else can help you get to {profile.colleges[0] ? shortName(profile.colleges[0].name) : "college"} and into a job you like.</p></div></div>

      <section><h2>My list for grade {profile.grade}</h2>
        <p>{finished} of {mine.length} done</p>
        <ul className="todo">{mine.map((m) => (
          <li key={m}><label><input type="checkbox" checked={profile.done.includes(m)} onChange={() => flip("done", m)} /><span>{m}</span></label></li>))}</ul>
        {profile.grade === 12 && <p><Out href="https://studentaid.gov/h/apply-for-aid/fafsa">Start the FAFSA</Out></p>}
        {profile.saved.length === 0 && <p className="hint">Add something from the activities below to see it here.</p>}
      </section>

      <section><h2>Things to do outside class</h2>
        <div className="cards">{list.slice(0, more ? 40 : 6).map((a) => (
          <article key={a.name} className="card"><h3>{a.name}</h3><p>{a.about}</p>
            <div className="card-foot"><span>{KIND[a.kind]}</span><Out href={a.url}>Website</Out>
              <button type="button" className="btn soft" aria-pressed={profile.saved.includes(a.name)} onClick={() => flip("saved", a.name)}
                aria-label={`${profile.saved.includes(a.name) ? "Remove" : "Add"} ${a.name}`}>{profile.saved.includes(a.name) ? "Added" : "Add"}</button></div></article>))}</div>
        {!more && list.length > 6 && <button type="button" className="btn soft" onClick={() => setMore(true)}>Show {list.length - 6} more</button>}
        <p className="hint">We picked these ourselves. Check each website for age limits, costs and deadlines. We don't list those because they change.</p>
      </section>

      <section><h2>Where this major can lead</h2>
        {!cip ? <p>You chose a direction, not a major yet. <a href="#/questions">Pick a major</a> to see its careers.</p>
          : major.busy ? <Waiting text="Finding careers" /> : major.error ? <p>Careers aren't loading right now. Try again in a minute.</p> : <>
            <ul className="careers">{careers.slice(0, moreCareers ? 60 : 6).map((c) => (
              <li key={c.soc}><h3>{c.title}</h3><p>{c.about}</p><span>{PREP[c.zone] ?? "Preparation level not listed"}</span>
                {" "}<Out href={`https://www.onetonline.org/link/summary/${c.soc}.00`}>More on O*NET</Out></li>))}</ul>
            {!moreCareers && careers.length > 6 && <button type="button" className="btn soft" onClick={() => setMoreCareers(true)}>Show {careers.length - 6} more careers</button>}
            <p className="hint">Checked {day(major.data.checked_on)}. Sources: {major.data.sources.map((s, i) => <span key={s.url}>{i > 0 && "; "}<Out href={s.url}>{s.name}</Out></span>)}.</p></>}
      </section>

      {profile.colleges.length > 0 && <Colleges colleges={profile.colleges} />}
    </>
  );
}

function Colleges({ colleges }) {
  // Look the numbers up again, so old saved answers still show the newest ones
  const fresh = useLoad((o) => Promise.all(colleges.map((c) => get(`/api/colleges?q=${encodeURIComponent(c.name)}`, o)
    .then((found) => found.find((f) => f.id === c.id) ?? c))), colleges.map((c) => c.id).join());
  const range = (a, b) => (a && b ? `${a} to ${b}` : "Not reported");
  if (!fresh.data) return fresh.error ? null : <Waiting text="Getting college numbers" />;
  return (
    <section><h2>Your colleges in numbers</h2>
      <table className="rules"><caption className="sr">Statistics for your colleges</caption>
        <thead><tr><th scope="col">College</th><th scope="col">Admits</th><th scope="col">Graduate</th><th scope="col">Average yearly cost after aid</th><th scope="col">Typical pay 10 years after starting</th><th scope="col">Middle SAT math</th><th scope="col">Middle SAT reading</th></tr></thead>
        <tbody>{fresh.data.map((c) => (
          <tr key={c.id}><th scope="row">{shortName(c.name)}</th><td data-label="Admits">{percent(c.admission_rate)}</td><td data-label="Graduate">{percent(c.graduation_rate)}</td>
            <td data-label="Yearly cost after aid">{dollars(c.net_price)}</td><td data-label="Typical pay">{dollars(c.earnings)}</td>
            <td data-label="SAT math">{range(c.math_low, c.math_high)}</td><td data-label="SAT reading">{range(c.reading_low, c.reading_high)}</td></tr>))}</tbody></table>
      <p className="hint">Middle SAT means half of the students scored in this range. Pay covers students who got federal aid. Cost is an average for students with aid, and yours may differ. From the{" "}
        <Out href="https://collegescorecard.ed.gov/">College Scorecard</Out>, checked December 26, 2026.</p>
    </section>
  );
}
