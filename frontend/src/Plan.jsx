import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { post, useLoad } from "./api.js";
import { amount, dollars, hasExams, isYoung, number, question, shortName } from "./profile.js";
import { Flip, calm, gsap } from "./motion.js";
import Diploma from "./Diploma.jsx";
import Garden, { Jars } from "./Garden.jsx";
import { CountUp, SubjectIcon } from "./Art.jsx";
import { rustle } from "./sound.js";
import { classValue } from "./extras.js";
import { useCost } from "./api.js";
import { tuitionFor } from "./insights.js";
import Strategy, { GpaGuard, Transfer } from "./Strategy.jsx";
import { Choices, FIT, Failed, Out, Sheet, Waiting, color } from "./ui.jsx";
import { Colleges } from "./Journey.jsx";

export const usePlan = (profile, catalog, changes) => {
  const body = question(profile, catalog, changes);
  return useLoad((o) => post("/api/plan", body, o), JSON.stringify(body));
};

export const CREDIT_SEARCH = "https://apstudents.collegeboard.org/getting-credit-placement/search-policies";

const cardsOf = (plan) => [...plan.ib, ...plan.years.flatMap((y) => y.classes)];
const busiest = (plan) => Math.max(0, ...plan.years.map((y) => y.hours));
const AIMS = [["best", "Best overall"], ["safe", "Good everywhere"], ["most", "Most credits"]];

export default function Plan({ profile, change, catalog, tab }) {
  const { data: plan, error, busy, retry } = usePlan(profile, catalog);
  const [open, setOpen] = useState(null);
  const [before, setBefore] = useState(null);   // the plan before the last change, so we can show what's different
  if (error) return <Failed onRetry={retry} />;
  if (!plan) return <Waiting text="Trying every mix of classes" />;

  const cards = cardsOf(plan);
  const card = cards.find((c) => c.id === open);
  const missing = profile.colleges.filter((c) => !plan.totals.some((t) => t.id === c.id));
  const exams = hasExams(profile), young = isYoung(profile);
  // Make a change, and remember the old plan and answers
  const act = (changes) => {
    rustle();
    setBefore({ plan, undo: Object.fromEntries(Object.keys(changes).map((k) => [k, profile[k]])) });
    change(changes);
  };
  const leaveOut = (id) => { act({ skip: [...profile.skip, id], must: profile.must.filter((e) => e !== id) }); setOpen(null); };
  const tryIt = (id) => act({ must: [...profile.must.filter((e) => e !== id), id], skip: profile.skip.filter((e) => e !== id) });
  const road = <Roadmap plan={plan} young={young} />;

  if (tab === "colleges") return (
    <div className={busy ? "busy" : ""}>
      <div className="page-head"><div><h1>Your colleges</h1>
        <p className="lead">How much credit each one may give you, and whether your list is balanced.</p></div></div>
      {profile.colleges.length === 0 && <div className="empty"><h2>No colleges yet</h2><p>Add the colleges you're curious about. You can change them any time.</p>
        <a className="btn" href="#/questions">Add colleges</a></div>}
      {exams && plan.totals.length > 0 && cards.length > 0 && <Answer plan={plan} />}
      {exams && plan.totals.length > 0 && cards.length + Object.keys(profile.taken).length > 0 && <Totals plan={plan} />}
      {!young && <Strategy profile={profile} change={change} plan={plan} />}
      {profile.colleges.length > 0 && <Colleges colleges={profile.colleges} profile={profile} />}
      {missing.length > 0 && exams && (
        <section><h2>Colleges we can't check yet</h2>
          <p>We don't have credit rules for {missing.map((c) => shortName(c.name)).join(", ")}. Look them up on the{" "}
            <Out href={CREDIT_SEARCH}>College Board credit search</Out> before you decide.</p></section>
      )}
    </div>
  );

  if (tab === "years") return (
    <div className={busy ? "busy" : ""}>
      <div className="page-head"><div><h1>All four years</h1>
        <p className="lead">The regular classes that go around your advanced ones.</p></div></div>
      {!young && road}
      <Transfer profile={profile} change={change} />
      {(profile.state === "VA" || profile.school) && <Diploma plan={plan} profile={profile} change={change} catalog={catalog} />}
      <section><h2>{exams ? "Other classes that help" : "Classes to look for at your school"}</h2>
        <ul className="ticks">{plan.family.classes.map((c) => <li key={c}>{c}</li>)}</ul>
        <p className="hint">{exams ? "These don't need AP or IB. " : "Ask your counselor about honors versions. "}This list is our own advice, not a college rule.</p>
      </section>
    </div>
  );

  return (
    <div className={busy ? "busy" : ""} aria-busy={busy}>
      <div className="page-head">
        <div>
          <h1>{young ? "Your road to college" : "Your class plan"}</h1>
          <p className="lead">For {profile.major?.title ?? plan.family.name}{profile.minor && `, with a minor in ${profile.minor.title}`}. {!exams
            ? "This plan uses regular and honors classes that get you ready for college."
            : young ? "Nothing here is final. It shows where your classes can lead, and you can change it every year."
              : "Tap a class to see the good, the bad and what each college gives you."}</p>
        </div>
        {exams && plan.totals.length > 0 && (
          <Choices label="Aim of the plan" value={profile.priority ?? "best"} onChange={(priority) => act({ priority })}
            options={plan.totals.length > 1 ? AIMS : AIMS.filter(([id]) => id !== "safe")} />
        )}
      </div>

      <StartHere />
      {before && before.plan !== plan && !busy && <Changed old={before.plan} now={plan} onUndo={() => { change(before.undo); setBefore(null); }} onClose={() => setBefore(null)} />}

      {young && road}
      <MathPath plan={plan} />

      {exams && (cards.length > 0 ? <>
        {young && <section><h2>Advanced classes you could take in high school</h2></section>}
        <Garden plan={plan} onOpen={setOpen} lang={profile.lang} />
        <Schedule plan={plan} onOpen={setOpen} />
        <p className="hint hours-note">Hours are our estimate of homework in a week: 3 for a light class, 5 for a medium one and 7 for a heavy one.
          {profile.saved.length > 0 && ` Your ${profile.saved.length === 1 ? "saved activity" : `${profile.saved.length} saved activities`} could add about ${profile.saved.length * 2} more.`}</p>
      </> : (
        <div className="empty"><h2>No advanced classes fit yet</h2>
          <p>Try adding more classes your school offers, or a higher limit per year.</p>
          <a className="btn" href="#/questions">Edit my answers</a></div>
      ))}

      {exams && cards.length > 0 && <Jars plan={plan} activities={profile.saved.length} />}
      {exams && <GpaGuard profile={profile} plan={plan} onLeaveOut={leaveOut} />}
      {exams && !young && <Enough plan={plan} profile={profile} change={act} catalog={catalog} />}

      {plan.left_out.length > 0 && (
        <section><h2>Why other classes aren't here</h2>
          <p>Add one to see how your plan changes. You can always undo it.</p>
          <ul className="left-out">{plan.left_out.map((e) => <li key={e.id}><div><strong>{e.program} {e.name}</strong><span>{e.reason}</span></div>
            {e.can_try && !e.asked && <button type="button" className="btn soft" onClick={() => tryIt(e.id)} aria-label={`Try it: ${e.program} ${e.name}`}>Try it</button>}
            {e.asked && <small>You asked for it, but it doesn't fit your other rules</small>}</li>)}</ul></section>
      )}

      <Versions plan={plan} profile={profile} change={change} />
      {card && <ClassSheet card={card} profile={profile} change={act} catalog={catalog} onClose={() => setOpen(null)} onLeaveOut={() => leaveOut(card.id)} />}
    </div>
  );
}

function Changed({ old, now, onUndo, onClose }) {
  const A = cardsOf(old), B = cardsOf(now);
  const added = B.filter((c) => !A.some((d) => d.id === c.id)), gone = A.filter((c) => !B.some((d) => d.id === c.id));
  const moved = B.filter((c) => A.some((d) => d.id === c.id && d.year !== c.year));
  const list = (cards) => cards.map((c) => `${c.program} ${c.name}`).join(", ");
  const credit = now.totals.map((t) => [t, t.semester - (old.totals.find((o) => o.id === t.id)?.semester ?? t.semester)]).filter(([, d]) => Math.abs(d) >= .05);
  const hours = busiest(now) - busiest(old);
  const same = !added.length && !gone.length && !moved.length && !credit.length;
  const box = useRef(null);
  useEffect(() => { box.current.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }); }, [now]);
  return (
    <div className="changed" role="status" ref={box}><h2>What changed</h2>
      {same ? <p>Your plan stayed the same.</p> : <ul>
        {added.length > 0 && <li><strong>Added:</strong> {list(added)}</li>}
        {gone.length > 0 && <li><strong>Dropped:</strong> {list(gone)}</li>}
        {moved.length > 0 && <li><strong>Moved to another year:</strong> {list(moved)}</li>}
        {credit.length > 0 && <li><strong>Credit:</strong> {credit.map(([t, d]) => `${t.short} ${d > 0 ? "+" : "−"}${number(Math.abs(d))}`).join(", ")}</li>}
        {hours !== 0 && <li><strong>Busiest year:</strong> about {busiest(now)} hours of homework a week, {Math.abs(hours)} {hours > 0 ? "more" : "fewer"} than before</li>}
      </ul>}
      <div className="btns"><button type="button" className="btn" onClick={onClose}>Keep it</button><button type="button" className="btn soft" onClick={onUndo}>Undo</button></div>
    </div>
  );
}

function MathPath({ plan }) {
  const { reaches, needs, grade, last } = plan.math;
  if (!needs || (reaches && grade !== 12)) return null;
  return <div className="fact"><p><strong>{reaches ? "You reach calculus in grade 12." : `Your math path ends at ${last}, before calculus.`}</strong>
    {reaches ? "That's on track. Taking a math class off would push it past high school." : "Many colleges want calculus for this kind of major. To catch up, ask about a summer math class, taking two math classes in one year, or a college class. You can also start calculus in college."}</p></div>;
}

function Roadmap({ plan, young }) {
  const subjects = [...new Set(plan.roadmap.flatMap((y) => y.core.map((c) => c.subject)))];
  return (
    <section><h2>{young ? "Your regular classes, year by year" : "Regular classes around it"}</h2>
      <p>Most colleges want four years of the main subjects. Advanced classes from your plan are in bold.</p>
      <table className="rules road"><caption className="sr">Main classes for each grade</caption>
        <thead><tr><th scope="col">Grade</th>{subjects.map((s) => <th key={s} scope="col">{s}</th>)}</tr></thead>
        <tbody>{plan.roadmap.map((y) => <tr key={y.grade}><th scope="row">Grade {y.grade}</th>
          {subjects.map((s) => { const c = y.core.find((x) => x.subject === s); return <td key={s} data-label={s}>{!c ? "Your choice" : c.advanced && s !== "Language" ? <strong>{c.name}</strong> : c.name}</td>; })}</tr>)}</tbody></table>
      <p className="hint">This is a common order in US schools, not a rule. Your school and state may use a different one, so check with your counselor.</p>
    </section>
  );
}

const SAVED = 3;
function Versions({ plan, profile, change }) {
  const [name, setName] = useState("");
  const list = profile.versions ?? [];
  if (cardsOf(plan).length === 0) return null;
  const save = (e) => {
    e.preventDefault();
    const version = { name: name.trim().slice(0, 40) || `Plan ${list.length + 1}`, major: profile.major?.title ?? plan.family.name, hours: busiest(plan),
      classes: cardsOf(plan).map((c) => `${c.program} ${c.name}`), credits: plan.totals.map((t) => ({ short: t.short, semester: t.semester })) };
    change({ versions: [...list, version].slice(-SAVED) });
    setName("");
  };
  return (
    <section><h2>Save this version</h2>
      <p>Keep up to {SAVED} plans, then see them side by side on <a href="#/compare">Compare</a>.</p>
      <form className="loan" onSubmit={save}><div><label htmlFor="version">Name</label><input id="version" value={name} maxLength={40} autoComplete="off" placeholder={`Plan ${list.length + 1}`} onChange={(e) => setName(e.target.value)} /></div>
        <button type="submit" className="btn soft">Save</button></form>
      <p className="hint" role="status">{list.length > 0 && `Saved: ${list.map((v) => v.name).join(", ")}.${list.length === SAVED ? " Saving another one replaces the oldest." : ""}`}</p>
    </section>
  );
}

const ENOUGH = 5;
const RESEARCH = "https://www.edweek.org/teaching-learning/heres-what-college-board-research-says-about-how-many-ap-classes-students-should-take/2023/10";

function Enough({ plan, profile, change, catalog }) {
  const programs = Object.fromEntries(catalog.exams.map((e) => [e.id, e.program]));
  const taken = Object.keys(profile.taken).filter((e) => programs[e] === "AP").length;
  const total = taken + plan.years.flatMap((y) => y.classes).filter((c) => c.program === "AP").length;
  if (profile.most) {
    return <div className="fact enough"><p><strong>Showing your best {profile.most} AP exams{taken > 0 ? ", counting the ones you've taken" : ""}.</strong> A lighter plan leaves room for sleep, clubs and better grades.</p>
      <button type="button" className="btn soft" onClick={() => change({ most: null })}>Show the full plan</button></div>;
  }
  if (total <= ENOUGH) return null;
  return <div className="fact enough"><p><strong>Is {total} AP exams too many?</strong> College Board research found little extra benefit after about five. More can still help if you want the credit and have the time. <Out href={RESEARCH}>Read about the research</Out></p>
    <button type="button" className="btn soft" onClick={() => change({ most: ENOUGH })}>Keep only the best {ENOUGH}</button></div>;
}

// "words" is the Spanish text on the Summary. Without it, everything is in English.
export function Schedule({ plan, onOpen, words }) {
  const fit = words?.fit ?? FIT;
  const Tile = onOpen ? "button" : "div";
  const box = useRef(null), last = useRef(null);
  // When the plan changes, each class slides from its old place to its new one
  useLayoutEffect(() => {
    if (!onOpen || calm()) return;
    const tiles = box.current.querySelectorAll(".tile");
    if (last.current) Flip.from(last.current, { targets: tiles, duration: .55, ease: "power2.inOut", onEnter: (t) => gsap.from(t, { scale: .6, duration: .45, ease: "back.out(1.6)" }) });
    else gsap.from(tiles, { scale: .8, y: 18, duration: .5, ease: "back.out(1.5)", stagger: .05, clearProps: "transform" });
    last.current = Flip.getState(tiles);
  }, [plan]);
  const tile = (c) => (
    <Tile key={c.id} data-flip-id={c.id} {...(onOpen && { type: "button", onClick: () => onOpen(c.id) })} className={`tile ${color(c.subject)}`}>
      <SubjectIcon subject={c.subject} /><strong>{c.program} {c.name}</strong><span>{fit[c.fit]}</span>
    </Tile>
  );
  return (
    <div ref={box}>
      {plan.ib.length > 0 && <div className="ib"><h2>{words?.ib ?? "Grades 11 and 12: IB Higher Level"}</h2><div className="ib-tiles">{plan.ib.map(tile)}</div></div>}
      {(plan.ib.length === 0 || plan.years.some((y) => y.classes.length > 0)) && (
        <div className="schedule" style={{ "--years": plan.years.length }}>
          {plan.years.map((y) => (
            <div key={y.grade} className="year"><h2>{words?.year?.(y.grade) ?? `Grade ${y.grade}`}</h2>
              {onOpen && y.hours > 0 && <p className="hint">About {y.hours} hours a week</p>}
              {y.classes.map(tile)}
              {y.classes.length === 0 && <p className="hint">{words?.none ?? "No advanced class needed. A good year for honors classes and activities."}</p>}
              {y.warning && <p className="warn">{words?.warnings?.[y.warning] ?? y.warning}</p>}</div>
          ))}
        </div>
      )}
    </div>
  );
}

function Answer({ plan }) {
  const best = [...plan.totals].sort((a, b) => b.semester - a.semester)[0];
  if (!best.semester) return null;
  return <div className="answer"><strong><CountUp to={Math.round(best.semester)} /></strong><p>semester credits is the most your plan could earn on your list, at {best.short}.</p></div>;
}

function Totals({ plan }) {
  const [low, setLow] = useState(false);
  const most = Math.max(...plan.totals.map((t) => t.semester), 15);
  return (
    <section>
      <div className="split-head"><h2>Credit at your colleges</h2>
        <Choices label="Scores" value={low} onChange={setLow} options={[[false, "Scores you expect"], [true, "One point lower"]]} /></div>
      <ul className="bars">
        {plan.totals.map((t) => {
          const now = low ? t.low_semester : t.semester;
          const lost = t.semester - t.low_semester;
          return (
            <li key={t.id}>
              <strong>{t.short}</strong>
              <span className="track" aria-hidden="true"><span style={{ width: `${(now / most) * 100}%` }} />
                {low && lost > 0 && <i style={{ width: `${(lost / most) * 100}%` }} />}</span>
              <span className="amount">{amount(Math.round(now * 10) / 10)}
                <small>{low ? (lost > 0 ? `${number(lost)} fewer than you expect` : "No change")
                  : t.credits === 0 ? "None of these classes earn credit here" : `${number(t.useful)} fit your major`}</small></span>
            </li>
          );
        })}
      </ul>
      <p className="hint">Shown as semester credits, so colleges can be compared. A full semester is about 15.
        Some colleges count in quarters or units. We convert those, so they are close estimates.
        "Fit your major" is our estimate, because each department makes the final decision. <a href="#/proof">See every rule</a></p>
    </section>
  );
}

function ClassSheet({ card, profile, change, catalog, onClose, onLeaveOut }) {
  const guess = card.guess;
  const ib = card.program === "IB";
  const setGuess = (n) => change({ scores: { ...profile.scores, [card.id]: n } });
  return (
    <Sheet title={card.name} onClose={onClose}>
      <h2>{card.program === "DE" ? "Dual Enrollment:" : card.program} {card.name}</h2>
      {card.code && <p><strong>Ask for {card.code}</strong> at your community college.</p>}
      <p className="lead">{card.about} {card.why}</p>
      <div className="split">
        <div className="good"><h3>Good</h3><ul>{card.good.map((g) => <li key={g}>{g}</li>)}</ul></div>
        <div className="bad"><h3>Not so good</h3>{card.bad.length ? <ul>{card.bad.map((g) => <li key={g}>{g}</li>)}</ul> : <p>Nothing big to worry about.</p>}</div>
      </div>
      <p className="hint">How heavy a class is and how it fits your major are our own advice. Credit rules and exam results link to their sources.</p>
      <p>About {card.hours} hours of homework a week, by our estimate.</p>
      {card.program === "DE" ? <p className="hint">We plan with a grade of B. Colleges in our rules accept a C or better, and some majors ask for more.</p> : <>
      <h3>What score do you expect?</h3>
      <Choices label="Expected score" value={guess} onChange={setGuess} options={[3, 4, 5].map((n) => [n, String(ib ? n + 2 : n)])} />
      <p className="hint">Your plan updates when you change this, and a class can move or drop out.
        {card.four_up && <> In {catalog.score_year}, {card.four_up}% of students scored 4 or 5. <Out href={catalog.scores_url}>College Board scores</Out></>}</p></>}
      {card.colleges.length > 0 && <><h3>What each college gives you</h3>
        <ul className="gives">{card.colleges.map((c) => (
          <li key={c.id}><strong>{c.short}</strong>
            <span>{c.kind === "credit" ? `${amount(c.credits, c.unit)}: ${c.courses.join(", ")}${c.elective ? " (elective)" : ""}`
              : c.kind === "exempt" ? `Lets you skip ${c.courses.join(", ")}. No credits` : c.text}
              {c.note && <small>{c.note}</small>}</span>
            <Out href={c.source_url}>Official page</Out></li>))}</ul></>}
      {card.colleges.some((c) => c.kind === "credit") && <Value card={card} profile={profile} />}
      <button type="button" className="btn soft leave" onClick={onLeaveOut}>Leave this class out</button>
    </Sheet>
  );
}

// The credit one class could give, and what those credits would cost to buy
function Value({ card, profile }) {
  const cost = useCost(profile);
  if (!cost.data) return null;
  const rows = classValue(card, cost.data.colleges, (c) => tuitionFor(c, profile));
  return (
    <div className="fact"><h3>What this one class could be worth</h3>
      <ul className="plain">{rows.map((r) => <li key={r.id}><strong>{r.short}</strong>{amount(r.credits, r.unit)}{r.money > 0 && `, about ${dollars(r.money)} of tuition`}</li>)}</ul>
      <p className="hint">An estimate: a year's tuition divided by 30 credits. You only save it if the credit lets you finish early or pay for fewer classes.</p></div>
  );
}

// Three steps for a first visit. It stays away once closed.
const SEEN = "educred-tips";
const seen = () => { try { return localStorage.getItem(SEEN) === "1"; } catch { return false; } };
function StartHere() {
  const [gone, setGone] = useState(seen);
  if (gone) return null;
  const close = () => { try { localStorage.setItem(SEEN, "1"); } catch { /* private window */ } setGone(true); };
  return (
    <aside className="start-here no-print" aria-label="How to use your plan">
      <h2>New here? Do these three things</h2>
      <ol>
        <li><strong>Tap a class below</strong> to see why it's there.</li>
        <li><a href="#/plan/colleges">Check your colleges</a> to see the credit they may give.</li>
        <li><a href="#/summary">Print your summary</a> and show it to your counselor.</li>
      </ol>
      <p className="hint">AP, IB and Dual Enrollment are college-level classes. <a href="#/how">See what other words mean</a>.</p>
      <button type="button" className="btn soft" onClick={close}>Got it</button>
    </aside>
  );
}
