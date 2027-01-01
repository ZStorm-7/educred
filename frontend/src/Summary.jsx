import { useState } from "react";
import { both, day, dollars, hasExams, number, scoreText, shortName } from "./profile.js";
import { Choices, Failed, Waiting } from "./ui.jsx";
import { Schedule, usePlan } from "./Plan.jsx";
import { useCost } from "./api.js";
import { worth } from "./Cost.jsx";
import { range } from "./Applying.jsx";
import { TRAVEL, amountOr, applicationCosts, canTransfer, majorTip, noFederalAid, yearCost } from "./insights.js";
import { wordsFor } from "./insightText.js";
import { virginiaCheck } from "./eligibility.js";
import { WORDS } from "./words.js";
import { makeLink } from "./share.js";
import Family from "./Family.jsx";

export default function Summary({ profile, change, catalog, tab }) {
  const { data: plan, error, retry } = usePlan(profile, catalog);
  const cost = useCost(profile);
  const lang = profile.lang === "es" ? "es" : "en";
  const w = WORDS[lang];
  const say = wordsFor(profile), more = say.summary;
  if (error) return <Failed onRetry={retry} />;
  if (!plan) return <Waiting text="Putting it together" />;
  const cards = [...plan.ib, ...plan.years.flatMap((y) => y.classes)];
  const names = Object.fromEntries(catalog.exams.map((e) => [e.id, `${e.program} ${e.name}`]));
  const drop = [...plan.totals].sort((a, b) => (b.semester - b.low_semester) - (a.semester - a.low_semester))[0];
  const value = (t) => {
    const c = cost.data?.colleges.find((x) => x.id === t.id);
    const v = c && worth(c, t.useful, profile).value;
    return v == null ? w.unknown : dollars(v);
  };
  const ask = [
    cards.length > 0 && w.askClasses(cards.slice(0, 3).map((c) => c.name).join(", ")),
    plan.years.some((y) => y.warning) && w.askBusy,
    drop && drop.semester > drop.low_semester && w.askLower(number(drop.semester - drop.low_semester), drop.short),
    profile.colleges.length > 0 && w.askColleges,
    !hasExams(profile) && w.askNeither,
    majorTip(profile) && more.askMajor,
    profile.residency === "visa" && more.askResidency,
    profile.transfer && canTransfer(profile) && more.askTransfer,
  ].filter(Boolean);
  if (tab === "family") return <Family profile={profile} plan={plan} />;
  if (tab === "counselor") return (
    <div lang={lang}>
      <div className="page-head"><div><h1>{w.questions}</h1><p className="lead">{w.grade} {profile.grade}. {profile.major?.title ?? w.families[plan.family.id] ?? plan.family.name}</p></div>
        <button type="button" className="btn no-print" onClick={() => window.print()}>{w.print}</button></div>
      <ol className="asks">{ask.map((q) => <li key={q}>{q}<span aria-hidden="true" /></li>)}</ol>
    </div>
  );
  return (
    <div className={`summary ${profile.colleges.length > 6 ? "dense" : ""}`} lang={lang}>
      <div className="page-head"><div><h1>{w.title}</h1><p className="lead">{w.lead}</p></div>
        <div className="actions no-print">
          <Choices label="Language / Idioma" value={lang} onChange={(l) => change({ lang: l })} options={[["en", "English"], ["es", "Español"]]} />
          <button type="button" className="btn" onClick={() => window.print()}>{w.print}</button></div></div>
      <Share profile={profile} w={w} />
      <dl className="about">
        <div className="half"><dt>{w.grade}</dt><dd>{profile.grade}</dd></div>
        <div className="half"><dt>{w.major}</dt><dd>{profile.major?.title ?? w.families[plan.family.id] ?? plan.family.name}{profile.minor && ` (${w.minor}: ${profile.minor.title})`}</dd></div>
        {profile.language === "other" && profile.customLanguage && <div className="half"><dt>{w.language}</dt><dd>{profile.customLanguage}</dd></div>}
        <div><dt>{w.colleges}</dt><dd>{profile.colleges.map((c) => `${plan.totals.find((t) => t.id === c.id)?.short ?? shortName(c.name)} (${w.groups[c.group]})`).join(", ") || w.noColleges}</dd></div>
        {profile.residency && <div><dt>{more.status}</dt><dd>{say.residency.options[profile.residency][0]}{profile.state && ` (${profile.state})`}</dd></div>}
        {Object.keys(profile.taken).length > 0 && <div><dt>{w.taken}</dt><dd>{Object.entries(profile.taken).map(([e, s]) => `${names[e] ?? e}: ${scoreText(e, s)}`).join(", ")}</dd></div>}
      </dl>
      {cards.length > 0 && <Schedule plan={plan} words={w} />}
      <section><h2>{w.other}</h2><p>{plan.family.classes.map((c) => w.classes[c] ?? c).join(", ")}</p></section>
      {plan.totals.length > 0 && cards.length > 0 && <section><h2>{w.credit}</h2>
        <table className="rules"><caption className="sr">{w.credit}</caption><thead><tr><th scope="col">{w.college}</th><th scope="col">{w.expected}</th><th scope="col">{w.lower}</th><th scope="col">{w.price}</th><th scope="col">{w.read}</th></tr></thead>
          <tbody>{plan.totals.map((t) => <tr key={t.id}><th scope="row">{t.short}</th><td data-label={w.expected}>{w.both(t.credits, t.semester, t.unit)}</td><td data-label={w.lower}>{w.both(t.low_credits, t.low_semester, t.unit)}</td>
            <td data-label={w.price}>{value(t)}</td><td data-label={w.read}>{day(t.checked_on, w.locale, "short")}</td></tr>)}</tbody></table>
        <p className="hint">{w.priceNote}</p></section>}
      {profile.colleges.length > 0 && <Costs profile={profile} plan={plan} catalog={catalog} cost={cost.data} say={say} />}
      <section><h2>{w.outside}</h2>{profile.saved.length ? <ul className="ticks">{profile.saved.map((s) => <li key={s}>{s}{profile.done.includes(s) ? ` (${w.done})` : ""}</li>)}</ul>
        : <p>{w.nothing} <a className="no-print" href="#/journey">{w.choose}</a></p>}</section>
      <section><h2>{w.questions}</h2><ul className="dots">{ask.map((q) => <li key={q}>{q}</li>)}</ul></section>
      <p className="hint">{w.foot}</p>
    </div>
  );
}

// A few lines instead of the full tables on the Cost page, so the printout stays on one page
function Costs({ profile, plan, catalog, cost, say }) {
  const w = say.summary, apply = applicationCosts(profile, plan, catalog);
  const years = (cost?.colleges ?? []).map((c) => ({ c, y: yearCost(c, profile) }));
  const name = (c) => plan.totals.find((t) => t.id === c.id)?.short ?? shortName(c.name);
  return (
    <section className="costs"><h2>{w.costs}</h2>
      <p><strong>{w.apply(apply.count, range(apply.low, apply.high, w.to))}</strong> ({apply.lines.map((l) => `${say.apply.lines[l.id]} ${range(l.low, l.high, w.to)}`).join("; ")})</p>
      {years.length > 0 && <p><strong>{w.year}</strong> {years.map(({ c, y }) => `${name(c)} ${y.total == null ? say.year.missing : dollars(y.total)}${y.total != null && y.housing == null ? ` (${w.noHousing})` : ""}`).join("; ")}. {years.some(({ y }) => y.travel > 0) && w.withTravel(dollars(amountOr(profile.travelCost, TRAVEL)))}</p>}
      {profile.residency === "visa" && !["no", "unclear"].includes(virginiaCheck(profile.va)) && <p><strong>{w.billing}</strong> {say.residency.alert}</p>}
      {noFederalAid(profile) && <p>{w.aid}</p>}
    </section>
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
