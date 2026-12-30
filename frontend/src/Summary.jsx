import { useState } from "react";
import { both, day, dollars, hasExams, number, scoreText, shortName } from "./profile.js";
import { Choices, Failed, Waiting } from "./ui.jsx";
import { Schedule, usePlan } from "./Plan.jsx";
import { useCost, worth } from "./Cost.jsx";
import { WORDS } from "./words.js";
import { makeLink } from "./share.js";

export default function Summary({ profile, change, catalog }) {
  const { data: plan, error, retry } = usePlan(profile, catalog);
  const cost = useCost(profile);
  const lang = profile.lang === "es" ? "es" : "en";
  const w = WORDS[lang];
  if (error) return <Failed onRetry={retry} />;
  if (!plan) return <Waiting text="Putting it together" />;
  const cards = [...plan.ib, ...plan.years.flatMap((y) => y.classes)];
  const names = Object.fromEntries(catalog.exams.map((e) => [e.id, `${e.program} ${e.name}`]));
  const drop = [...plan.totals].sort((a, b) => (b.semester - b.low_semester) - (a.semester - a.low_semester))[0];
  const value = (t) => {
    const c = cost.data?.colleges.find((x) => x.id === t.id);
    const v = c && worth(c, t.useful, profile.state).value;
    return v == null ? w.unknown : dollars(v);
  };
  const ask = [
    cards.length > 0 && w.askClasses(cards.slice(0, 3).map((c) => c.name).join(", ")),
    plan.years.some((y) => y.warning) && w.askBusy,
    drop && drop.semester > drop.low_semester && w.askLower(number(drop.semester - drop.low_semester), drop.short),
    profile.colleges.length > 0 && w.askColleges,
    !hasExams(profile) && w.askNeither,
  ].filter(Boolean);
  return (
    <div className="summary" lang={lang}>
      <div className="page-head"><div><h1>{w.title}</h1><p className="lead">{w.lead}</p></div>
        <div className="actions no-print">
          <Choices label="Language / Idioma" value={lang} onChange={(l) => change({ lang: l })} options={[["en", "English"], ["es", "Español"]]} />
          <button type="button" className="btn" onClick={() => window.print()}>{w.print}</button></div></div>
      <Share profile={profile} w={w} />
      <dl className="about">
        <div><dt>{w.grade}</dt><dd>{profile.grade}</dd></div>
        <div><dt>{w.major}</dt><dd>{profile.major?.title ?? w.families[plan.family.id] ?? plan.family.name}</dd></div>
        <div><dt>{w.colleges}</dt><dd>{profile.colleges.map((c) => `${shortName(c.name)} (${w.groups[c.group]})`).join(", ") || w.noColleges}</dd></div>
        {Object.keys(profile.taken).length > 0 && <div><dt>{w.taken}</dt><dd>{Object.entries(profile.taken).map(([e, s]) => `${names[e] ?? e}: ${scoreText(e, s)}`).join(", ")}</dd></div>}
      </dl>
      {cards.length > 0 && <Schedule plan={plan} words={w} />}
      <section><h2>{w.other}</h2><p>{plan.family.classes.map((c) => w.classes[c] ?? c).join(", ")}</p></section>
      {plan.totals.length > 0 && cards.length > 0 && <section><h2>{w.credit}</h2>
        <table className="rules"><caption className="sr">{w.credit}</caption><thead><tr><th scope="col">{w.college}</th><th scope="col">{w.expected}</th><th scope="col">{w.lower}</th><th scope="col">{w.price}</th><th scope="col">{w.read}</th></tr></thead>
          <tbody>{plan.totals.map((t) => <tr key={t.id}><th scope="row">{t.short}</th><td data-label={w.expected}>{w.both(t.credits, t.semester, t.unit)}</td><td data-label={w.lower}>{w.both(t.low_credits, t.low_semester, t.unit)}</td>
            <td data-label={w.price}>{value(t)}</td><td data-label={w.read}>{day(t.checked_on, w.locale)}</td></tr>)}</tbody></table>
        <p className="hint">{w.priceNote}</p></section>}
      <section><h2>{w.outside}</h2>{profile.saved.length ? <ul className="ticks">{profile.saved.map((s) => <li key={s}>{s}{profile.done.includes(s) ? ` (${w.done})` : ""}</li>)}</ul>
        : <p>{w.nothing} <a className="no-print" href="#/journey">{w.choose}</a></p>}</section>
      <section><h2>{w.questions}</h2><ul className="dots">{ask.map((q) => <li key={q}>{q}</li>)}</ul></section>
      <p className="hint">{w.foot}</p>
    </div>
  );
}

function Share({ profile, w }) {
  const [state, setState] = useState("");
  const link = makeLink(profile);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setState("copied");
    } catch {
      setState("show");   // some browsers block copying, so show the link instead
    }
  };
  return (
    <div className="share no-print">
      <button type="button" className="btn soft" onClick={copy}>{w.copy}</button>
      <p className="hint" role="status">{state === "copied" ? w.copied : w.shareNote}</p>
      {state === "show" && <label>{w.link}<input readOnly value={link} onFocus={(e) => e.target.select()} /></label>}
    </div>
  );
}
