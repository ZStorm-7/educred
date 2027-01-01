import { useState } from "react";
import { get, useLoad } from "./api.js";
import { isYoung, day, dollars, percent, shortName } from "./profile.js";
import { anticipatedSat, fitCategory, noFederalAid, scorePosition } from "./insights.js";
import { wordsFor } from "./insightText.js";
import { Out, Waiting } from "./ui.jsx";

const PREP = { 5: "Usually needs a graduate degree", 4: "Usually needs a bachelor's degree", 3: "Usually needs training or a two-year degree",
  2: "Usually needs a high school diploma and some training", 1: "Needs little training" };
const KIND = { compete: "Compete", build: "Build", help: "Help", work: "See a job", create: "Create", learn: "Learn", earn: "Certificate" };
const STEPS = {
  6: ["Try two clubs and see what you like", "Read something you picked yourself every week", "Ask a teacher what the next math class is"],
  7: ["Ask how students get into Algebra 1 in grade 8", "Join one team, club or contest", "Learn one way to keep track of homework"],
  8: ["Ask which math class puts you on track for the classes you want", "Look through your high school's course catalog", "Start a language if your school offers it", "Try one new club"],
  9: ["Get to know your counselor", "Pick one or two activities and stick with them", "Keep a list of what you do and when"],
  10: ["Take the PSAT for practice if your school offers it", "Talk to someone who has a job you like", "Visit a college near you, even online"],
  11: ["Take the SAT or ACT if your colleges want it", "Ask two teachers for recommendation letters in spring", "Visit or tour your top colleges"],
  12: ["Fill out the FAFSA for financial aid", "Send applications and check every deadline", "Ask each college how it will count your exam scores"],
};

export function suggestions(profile, catalog) {
  const open = catalog.activities.filter((a) => a.grades[0] <= profile.grade && profile.grade <= a.grades[1]);
  const fits = open.filter((a) => a.families.includes(profile.family) || a.families[0] === "all");
  const score = (a) => (a.families.includes(profile.family) ? 2 : 0) + (profile.kinds.includes(a.kind) ? 3 : 0) + (a.families[0] === profile.family ? 1 : 0);
  return fits.sort((a, b) => score(b) - score(a));
}

export default function Journey({ profile, change, catalog, tab }) {
  const cip = profile.major?.cip;
  const major = useLoad((o) => (cip ? get(`/api/major/${cip}`, o) : Promise.resolve(null)), String(cip));
  const [more, setMore] = useState(false);
  const [moreCareers, setMoreCareers] = useState(false);
  const list = suggestions(profile, catalog);
  const flip = (field, name) => change({ [field]: profile[field].includes(name) ? profile[field].filter((n) => n !== name) : [...profile[field], name] });
  const noAid = noFederalAid(profile);
  // Each line is saved under its normal name, so the saved list never says why the words changed
  const mine = [...(STEPS[profile.grade] ?? []), ...profile.saved];
  const label = (step) => (noAid && step.includes("FAFSA") ? wordsFor(profile).journeyAid : step);
  const careers = major.data?.careers ?? [];
  const finished = mine.filter((m) => profile.done.includes(m)).length;

  if (tab === "careers") return (
    <>
      <div className="page-head"><div><h1>Careers</h1>
        <p className="lead">Jobs that people with your major often go into.</p></div></div>

      <section><h2>Where this major can lead</h2>
        {!cip ? <p>You chose a direction, not a major yet. <a href="#/questions">Pick a major</a> to see its careers.</p>
          : major.busy ? <Waiting text="Finding careers" /> : major.error ? <p>Careers aren't loading right now. Try again in a minute.</p> : <>
            <ul className="careers">{careers.slice(0, moreCareers ? 60 : 6).map((c) => (
              <li key={c.soc}><h3>{c.title}</h3><p>{c.about}</p><span>{PREP[c.zone] ?? "Preparation level not listed"}</span>
                {" "}<Out href={`https://www.onetonline.org/link/summary/${c.soc}.00`}>More on O*NET</Out></li>))}</ul>
            {!moreCareers && careers.length > 6 && <button type="button" className="btn soft" onClick={() => setMoreCareers(true)}>Show {careers.length - 6} more careers</button>}
            <p className="hint">Checked {day(major.data.checked_on)}. Sources: {major.data.sources.map((s, i) => <span key={s.url}>{i > 0 && "; "}<Out href={s.url}>{s.name}</Out></span>)}.</p></>}
      </section>
    </>
  );

  return (
    <>
      <div className="page-head"><div><h1>Your to-do list</h1>
        <p className="lead">Classes are only part of it. Here's what else can help you get to {profile.colleges[0] ? shortName(profile.colleges[0].name) : "college"} and into a job you like.</p></div></div>

      <section><h2>My list for grade {profile.grade}</h2>
        <p>{finished} of {mine.length} done</p>
        <ul className="todo">{mine.map((m) => (
          <li key={m}><label><input type="checkbox" checked={profile.done.includes(m)} onChange={() => flip("done", m)} /><span>{label(m)}</span></label></li>))}</ul>
        {profile.grade === 12 && !noAid && <p><Out href="https://studentaid.gov/h/apply-for-aid/fafsa">Start the FAFSA</Out></p>}
        {profile.saved.length === 0 && <p className="hint">Add something from the activities below to see it here.</p>}
      </section>

      <section><h2>Projects to try</h2>
        <ol className="projects">{(catalog.projects[profile.family] ?? []).map((p, i) => <li key={p}><strong>{i === 0 ? "Start this month" : "Go bigger"}</strong>{p}</li>)}</ol>
        <p className="hint">These are our own ideas. A finished project gives you something real to show and talk about.</p>
      </section>

      <OwnActivities profile={profile} change={change} catalog={catalog} />

      <section><h2>Things to do outside class</h2>
        {isYoung(profile) && <p>These are open to students in grade {profile.grade}.</p>}
        <div className="cards">{list.slice(0, more ? 40 : 6).map((a) => (
          <article key={a.name} className="card"><h3>{a.name}</h3><p>{a.about}</p>
            <div className="card-foot"><span>{KIND[a.kind]}</span><Out href={a.url}>Website</Out>
              <button type="button" className="btn soft" aria-pressed={profile.saved.includes(a.name)} onClick={() => flip("saved", a.name)}
                aria-label={profile.saved.includes(a.name) ? `Added ${a.name}. Tap to remove` : `Add ${a.name}`}>{profile.saved.includes(a.name) ? "Added" : "Add"}</button></div></article>))}</div>
        {!more && list.length > 6 && <button type="button" className="btn soft" onClick={() => setMore(true)}>Show {list.length - 6} more</button>}
        <p className="hint">We picked these ourselves. Check each website for age limits, costs and deadlines. We don't list those because they change.</p>
      </section>
    </>
  );
}

// Clubs, sports, jobs or anything else that isn't on our list
function OwnActivities({ profile, change, catalog }) {
  const [name, setName] = useState("");
  const ours = new Set(catalog.activities.map((a) => a.name));
  const own = profile.saved.filter((s) => !ours.has(s));
  const add = (e) => {
    e.preventDefault();
    const text = name.trim().replace(/\s+/g, " ").slice(0, 60);
    if (!text) return;
    if (!profile.saved.some((s) => s.toLowerCase() === text.toLowerCase())) change({ saved: [...profile.saved, text] });
    setName("");
  };
  const remove = (gone) => change({ saved: profile.saved.filter((s) => s !== gone), done: profile.done.filter((s) => s !== gone) });
  return (
    <section><h2>Add your own activity</h2>
      <p>A club, sport, job, volunteering or anything else you do. It goes on your list and your Summary.</p>
      <form className="loan" onSubmit={add}><div><label htmlFor="own">Activity</label><input id="own" value={name} maxLength={60} autoComplete="off" placeholder="Robotics club" onChange={(e) => setName(e.target.value)} /></div>
        <button type="submit" className="btn" disabled={!name.trim()}>Add</button></form>
      {own.length > 0 && <ul className="own-list">{own.map((o) => <li key={o}><span>{o}</span><button type="button" className="btn soft small-btn" onClick={() => remove(o)} aria-label={`Remove ${o}`}>Remove</button></li>)}</ul>}
      <p className="hint">Leave out names and other private details. A link you share includes your list.</p>
    </section>
  );
}

export function Colleges({ colleges, profile }) {
  // Look the numbers up again, so old saved answers still show the newest ones
  const fresh = useLoad((o) => Promise.all(colleges.map((c) => get(`/api/colleges?q=${encodeURIComponent(c.name)}`, o)
    .then((found) => found.find((f) => f.id === c.id) ?? c))), colleges.map((c) => c.id).join());
  const range = (a, b) => (a != null && b != null ? `${a} to ${b}` : "Not reported");
  const sat = anticipatedSat(profile);
  const w = wordsFor(profile).strategy;
  if (!fresh.data) return fresh.error ? null : <Waiting text="Getting college numbers" />;
  return (
    <section><h2>Your colleges in numbers</h2>
      <table className="rules"><caption className="sr">Statistics for your colleges</caption>
        <thead><tr><th scope="col">College</th><th scope="col">Admits</th><th scope="col">Graduate</th><th scope="col">Average yearly cost after aid</th><th scope="col">Typical pay 10 years after starting</th><th scope="col">Middle SAT math</th><th scope="col">Middle SAT reading</th><th scope="col" lang={profile.lang}>{w.journeyFit}</th></tr></thead>
        <tbody>{fresh.data.map((c) => {
          const position = scorePosition(c, sat), fit = fitCategory(c, sat);
          return (
          <tr key={c.id}><th scope="row">{shortName(c.name)}</th><td data-label="Admits">{percent(c.admission_rate)}</td><td data-label="Graduate">{percent(c.graduation_rate)}</td>
            <td data-label="Yearly cost after aid">{dollars(c.net_price)}</td><td data-label="Typical pay">{dollars(c.earnings)}</td>
            <td data-label="SAT math">{range(c.math_low, c.math_high)}</td><td data-label="SAT reading">{range(c.reading_low, c.reading_high)}</td>
            <td data-label={w.journeyFit} lang={profile.lang}><span className="badges"><span className={`fit-badge fit-${position}`}>{w.positions[position]}</span>
              {fit && !["test_blind", "unreported"].includes(fit) && <>{" "}<span className={`fit-badge fit-${fit}`}>{w.fit[fit]}</span></>}</span></td></tr>
          );
        })}</tbody></table>
      <p className="hint">Middle SAT means half of the students scored in this range. Pay covers students who got federal aid. Cost is an average for students with aid, and yours may differ. From the{" "}
        <Out href="https://collegescorecard.ed.gov/">College Scorecard</Out>, checked December 26, 2026.</p>
    </section>
  );
}
