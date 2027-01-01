import { useState } from "react";
import { day, hasExams, number } from "./profile.js";
import Search from "./Search.jsx";
import { Failed, Waiting } from "./ui.jsx";
import { usePlan } from "./Plan.jsx";
import Garden from "./Garden.jsx";
import { GroupArt } from "./Art.jsx";
import { classNames, since } from "./extras.js";

const all = (plan) => [...plan.ib, ...plan.years.flatMap((y) => y.classes)];

export default function Compare({ profile, change, catalog }) {
  const [other, setOther] = useState(profile.family === "health"
    ? { title: "Computer Science", family: "computing" } : { title: "Registered Nursing/Registered Nurse", family: "health" });
  const a = usePlan(profile, catalog);
  const b = usePlan(profile, catalog, { family: other.family });
  const mine = profile.major?.title ?? catalog.families[profile.family].name;

  return (
    <>
      <div className="page-head"><div><h1>Compare two futures</h1>
        <p className="lead">See what changes if you pick a different major, and which classes are safe either way.</p></div></div>
      <div className="narrow"><Search label="Compare with" placeholder="Type another major or career" url="/api/majors?q=" show={(m) => m.title}
        detail={(m) => (m.through ? `Can lead to: ${m.through}` : catalog.families[m.family].name)} nothing="Nothing found. Try a shorter word."
        onPick={setOther} /></div>
      {a.error || b.error ? <Failed onRetry={() => { a.retry(); b.retry(); }} /> : !a.data || !b.data ? <Waiting text="Making both plans" />
        : <Result a={a.data} b={b.data} mine={mine} other={other.title} same={profile.family === other.family} neither={!hasExams(profile)} />}
      {a.data && <Capsule profile={profile} change={change} plan={a.data} mine={mine} />}
      <Saved profile={profile} change={change} />
    </>
  );
}

function Result({ a, b, mine, other, same, neither }) {
  if (neither) {
    const both = a.family.classes.filter((c) => b.family.classes.includes(c));
    const only = (x, y) => x.family.classes.filter((c) => !y.family.classes.includes(c));
    return <div className="versus"><Column title={mine} items={only(a, b)} /><Column title="Good for both" items={both} tone="c-mint" /><Column title={other} items={only(b, a)} /></div>;
  }
  const A = all(a), B = all(b), name = (c) => `${c.program} ${c.name}`;
  const both = A.filter((c) => B.some((d) => d.id === c.id));
  return (
    <>
      {same && <p className="fact">These two majors are in the same subject family, so their plans match.</p>}
      <div className="gardens"><Garden plan={a} title={mine} /><Garden plan={b} title={other} /></div>
      <div className="versus">
        <Column title={`Only for ${mine}`} items={A.filter((c) => !both.includes(c)).map(name)} />
        <Column title="Good for both" items={both.map(name)} tone="c-mint" />
        <Column title={`Only for ${other}`} items={B.filter((c) => !both.some((d) => d.id === c.id)).map(name)} />
      </div>
      <p>{both.length === 0 ? "These plans share no classes, so this choice matters early." : `If you can't decide yet, start with the ${both.length === 1 ? "class" : `${both.length} classes`} that work${both.length === 1 ? "s" : ""} for both.`}</p>
      {a.totals.length > 0 && <section><h2>Credit that fits each major</h2>
        <table className="rules"><caption className="sr">Semester credits by college and major</caption>
          <thead><tr><th scope="col">College</th><th scope="col">{mine}</th><th scope="col">{other}</th></tr></thead>
          <tbody>{a.totals.map((t, i) => <tr key={t.id}><th scope="row">{t.short}</th>
            <td data-label={mine}>{number(t.useful)} of {number(t.semester)} credits</td><td data-label={other}>{number(b.totals[i].useful)} of {number(b.totals[i].semester)} credits</td></tr>)}</tbody></table></section>}
    </>
  );
}

function Saved({ profile, change }) {
  const list = profile.versions ?? [];
  if (!list.length) return <section className="empty-art"><GroupArt id="mine" /><div><h2>Your saved plans</h2><p>Nothing saved yet. Change something on your plan, then save each version to see them here.</p><a className="btn soft" href="#/plan">Go to my classes</a></div></section>;
  const colleges = [...new Set(list.flatMap((v) => v.credits.map((c) => c.short)))];
  const credit = (v, short) => { const c = v.credits.find((x) => x.short === short); return c ? `${number(c.semester)} credits` : "Not in this plan"; };
  return (
    <section><h2>Your saved plans</h2>
      <table className="rules"><caption className="sr">Saved plans side by side</caption>
        <thead><tr><th scope="col">Plan</th><th scope="col">Classes</th><th scope="col">Busiest year</th>{colleges.map((c) => <th key={c} scope="col">{c}</th>)}<th scope="col"><span className="sr">Remove</span></th></tr></thead>
        <tbody>{list.map((v, i) => <tr key={i}><th scope="row">{v.name}<small>{v.major}</small></th><td data-label="Classes">{v.classes.join(", ")}</td>
          <td data-label="Busiest year">About {v.hours} hours a week</td>{colleges.map((c) => <td key={c} data-label={c}>{credit(v, c)}</td>)}
          <td><button type="button" className="link" aria-label={`Remove ${v.name}`} onClick={() => change({ versions: list.filter((_, j) => j !== i) })}>Remove</button></td></tr>)}</tbody></table></section>
  );
}

// Put today's plan away, and see later what changed
function Capsule({ profile, change, plan, mine }) {
  const { capsule } = profile, now = classNames(plan);
  const keep = () => change({ capsule: { date: new Date().toISOString().slice(0, 10), major: mine, classes: now } });
  const diff = capsule && since(capsule, now);
  return (
    <section className="fact"><h2>Time capsule</h2>
      {!capsule ? <><p>Put today's plan away. Come back next year to see how much you've changed.</p><button type="button" className="btn" onClick={keep}>Bury today's plan</button></>
        : <><p><strong>Buried on {day(capsule.date)}</strong> for {capsule.major}, with {capsule.classes.length} {capsule.classes.length === 1 ? "class" : "classes"}.</p>
          <p>{diff.added.length || diff.gone.length ? [diff.added.length && `New since then: ${diff.added.join(", ")}.`, diff.gone.length && `No longer there: ${diff.gone.join(", ")}.`].filter(Boolean).join(" ") : "Your plan is still the same."}</p>
          <div className="btns"><button type="button" className="btn soft" onClick={keep}>Bury a new one</button><button type="button" className="btn soft" onClick={() => change({ capsule: null })}>Remove</button></div></>}
    </section>
  );
}

const Column = ({ title, items, tone = "" }) => (
  <section className={tone}><h2>{title}</h2>{items.length ? <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul> : <p className="hint">Nothing here</p>}</section>
);
