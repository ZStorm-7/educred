import { STATES } from "./profile.js";
import { SOURCES, STATUSES, noFederalAid } from "./insights.js";
import { wordsFor } from "./insightText.js";
import { Out } from "./ui.jsx";
import { VirginiaCheck } from "./Eligibility.jsx";
import { virginiaCheck } from "./eligibility.js";

// Optional: home state and residency status. Used in the questions and on the Cost page.
export function ResidencyPicker({ profile, change }) {
  const w = wordsFor(profile).residency;
  return (
    <div className="residency" lang={profile.lang}>
      <p className="lead small">{w.lead}</p>
      <div className="pick-state"><label htmlFor="home">{w.state}</label>
        <select id="home" value={profile.state} onChange={(e) => change({ state: e.target.value, near: null })}>
          <option value="">{w.chooseState}</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select></div>
      <div className="choices two" role="group" aria-label={w.status}>
        {STATUSES.map((id) => (
          <button key={id} type="button" aria-pressed={profile.residency === id} onClick={() => change({ residency: id })}>
            <strong>{w.options[id][0]}</strong><span>{w.options[id][1]}</span></button>
        ))}
      </div>
      {profile.residency && <button type="button" className="link" onClick={() => change({ residency: "" })}>{w.clear}</button>}
      {profile.residency && !profile.state && profile.residency !== "intl" && <p className="warn">{w.needState}</p>}
      <p className="hint">{w.private}</p>
    </div>
  );
}

export function ResidencyNotes({ profile, change }) {
  const { residency: w, aid } = wordsFor(profile);
  const visa = profile.residency === "visa";
  const out = profile.state === "VA" && ["no", "unclear"].includes(virginiaCheck(profile.va));
  return (<>
    {visa && profile.state === "VA" && change && <VirginiaCheck profile={profile} change={change} />}
    <div className="fact" lang={profile.lang}>
      {(profile.residency === "outstate" || profile.residency === "intl") && <p>{w[profile.residency]}</p>}
      {visa && <>
        {!out && <p><strong>{w.alertTitle}</strong>{w.alert}</p>}
        <p>{out ? w.outShown : w.estimate}</p>
        <details><summary>{w.steps}</summary><ul className="ticks">{w.list.map((s) => <li key={s}>{s}</li>)}</ul>
          <p>{w.other} <Out href={SOURCES.ucVisa}>{w.ucVisa}</Out>, <Out href={SOURCES.vaRule}>{w.vaRule}</Out></p></details>
      </>}
      <p><strong>{aid.meritTitle}</strong>{aid.merit}</p>
      <p><strong>{aid.athleticTitle}</strong>{aid.athletic} <Out href={SOURCES.athletics}>NCAA</Out></p>
    </div>
  </>);
}

export function AidNote({ profile }) {
  const { aid: w } = wordsFor(profile);
  if (!noFederalAid(profile)) return null;
  return (
    <div className="fact" lang={profile.lang}>
      <p><strong>{w.title}</strong>{w.text}</p>
      <p>{w.cosigner} {w.exceptions} <Out href={SOURCES.aid}>{w.source}</Out></p>
      <p>{w.parentFinance} <Out href={SOURCES.retirementLoan}>IRS</Out>{profile.residency === "visa" && <>, <Out href={SOURCES.age21}>USCIS (H-4, age 21)</Out></>}</p>
    </div>
  );
}
