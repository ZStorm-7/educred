import { LINKS, SCHOLARSHIPS, ANSWERS, VISAS, statusFits, virginiaCheck, CHECKED_ON } from "./eligibility.js";
import { localeFor, wordsFor } from "./insightText.js";
import { day } from "./profile.js";
import { Out } from "./ui.jsx";

// Optional, for students on a visa in Virginia. The answers stay in this browser and never go in a link.
export function VirginiaCheck({ profile, change }) {
  const w = wordsFor(profile).check;
  const va = profile.va ?? {};
  const set = (key, value) => change({ va: { ...va, [key]: value } });
  const result = virginiaCheck(va);
  const pick = (key, options) => (
    <div><label htmlFor={`va-${key}`}>{w.ask[key]}</label>
      <select id={`va-${key}`} value={va[key] ?? ""} onChange={(e) => set(key, e.target.value)}>
        <option value="">{w.choose}</option>{options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></div>
  );
  const yesNo = ANSWERS.map((a) => [a, w[a]]);
  return (
    <div className="va-check" lang={profile.lang}>
      <h3>{w.title}</h3>
      <p>{w.lead}</p>
      {pick("status", VISAS.map((v) => [v, w.visas[v]]))}
      {pick("year", yesNo)}
      {pick("school", yesNo)}
      {pick("tax", yesNo)}
      <div role="status">{result && <div className="fact"><p><strong>{w.result[result][0]}</strong> {w.result[result][1]}</p></div>}</div>
      <p className="hint">{w.papers}</p>
      <p className="hint">{w.sources} {day(CHECKED_ON, localeFor(profile))}: <Out href={LINKS.equity}>{w.equity}</Out>, <Out href={LINKS.domicile}>{w.domicile}</Out>, <Out href={LINKS.visas}>{w.visaList}</Out>.</p>
    </div>
  );
}

export function Scholarships({ profile }) {
  const w = wordsFor(profile).scholarships;
  if (profile.grade < 9) return null;
  return (
    <section lang={profile.lang}><h2>{w.title}</h2>
      <p>{w.lead}</p>
      <ul className="scholarships">{SCHOLARSHIPS.map((s) => {
        const fits = statusFits(s, profile);
        return (
          <li key={s.id}><p><Out href={s.url}>{s.name}</Out> <span className={`fits fits-${fits}`}>{w.fits[fits]}</span></p>
            <p className="small">{w.rules[s.id]}</p></li>);
      })}</ul>
      {virginiaCheck(profile.va) === "equity" && profile.residency === "visa" && <div className="fact"><p>{w.stateAid} <Out href={LINKS.equity}>{w.law}</Out></p></div>}
      <p className="hint">{w.more} {w.read} {day(CHECKED_ON, localeFor(profile))}.</p>
    </section>
  );
}
