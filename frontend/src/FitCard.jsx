import { useState } from "react";
import { shortName } from "./profile.js";
import { EC_TIERS, SOURCES, SPORT_LEVELS, ecTierOf, evaluateStudentFit } from "./insights.js";
import { wordsFor } from "./insightText.js";
import ScoreFields from "./ScoreFields.jsx";
import { Out } from "./ui.jsx";

// A number box that keeps what is typed, and saves it only when it is in range
function NumberField({ id, label, value, max, step, onSave }) {
  const [draft, setDraft] = useState(value == null ? "" : String(value));
  const type = (text) => {
    setDraft(text);
    const n = text.trim() === "" ? null : Number(text);
    onSave(n != null && n >= 0 && n <= max ? n : null);
  };
  return <><label htmlFor={id}>{label}</label>
    <input id={id} type="number" min="0" max={max} step={step} value={draft} onChange={(e) => type(e.target.value)} /></>;
}

export default function FitCard({ profile, change, plan, cost }) {
  const words = wordsFor(profile), w = words.hsfit, s = words.strategy;
  const stats = profile.colleges.flatMap((c) => cost.data?.colleges.find((item) => item.id === c.id) ?? []);
  const fit = evaluateStudentFit(profile, plan, stats);
  const auto = ecTierOf({ ...profile, ecTier: "" });
  const detail = {
    test: fit.scored ? w.testCount(fit.inRange, fit.scored) : w.noTest,
    academics: w.credits(fit.gpa == null ? null : fit.gpa.toFixed(2), fit.credits.earned, fit.credits.planned),
    ib: profile.ibDiploma ? w.ibOn : w.ibOff,
    activities: w.ec[fit.tier],
    sports: w.sport[fit.sport],
  };
  return (
    <div className="fact hs-fit">
      <h3>{w.title}</h3>
      <div className="fit-form">
        <ScoreFields profile={profile} change={change} />
        <NumberField id="gpa" label={w.gpa} value={profile.gpa} max={5} step="0.01" onSave={(gpa) => change({ gpa })} />
        <label htmlFor="gpa-scale">{w.scale}</label>
        <select id="gpa-scale" value={profile.gpaScale} onChange={(e) => change({ gpaScale: e.target.value })}>
          <option value="4.0">{w.scale4}</option><option value="5.0">{w.scale5}</option>
        </select>
        <NumberField id="extra-credits" label={w.extra} value={profile.extraCredits || null} max={60} step="1"
          onSave={(n) => change({ extraCredits: Math.floor(n ?? 0) })} />
        <label htmlFor="ec-tier">{w.ecLabel}</label>
        <select id="ec-tier" value={profile.ecTier} onChange={(e) => change({ ecTier: e.target.value })}>
          <option value="">{w.ecAuto(w.ec[auto])}</option>{EC_TIERS.map((t) => <option key={t} value={t}>{w.ec[t]}</option>)}
        </select>
        <label htmlFor="sport">{w.sportLabel}</label>
        <select id="sport" value={profile.sportLevel} onChange={(e) => change({ sportLevel: e.target.value })}>
          {SPORT_LEVELS.map((t) => <option key={t} value={t}>{w.sport[t]}</option>)}
        </select>
      </div>
      <label className="check"><input type="checkbox" checked={profile.ibDiploma} onChange={(e) => change({ ibDiploma: e.target.checked })} /><span>{w.ib}</span></label>
      {fit.sport !== "none" && <p className="small">{w.athletic} <a href="#/cost/aid">{w.terms}</a>, <Out href={SOURCES.athletics}>NCAA</Out></p>}
      <p className="hint">{w.private}</p>
      <ul className="dots" aria-live="polite">{profile.colleges.map((c) => {
        const mine = fit.colleges.find((item) => item.id === c.id);
        return <li key={c.id}><b>{shortName(c.name)}:</b>{" "}
          {mine && <><span className={`fit-badge fit-${mine.rating}`}>{w.ratings[mine.rating]}</span>{" "}
            {mine.range && mine.position !== "test_blind" && `${s.middleRange} ${mine.range.low}–${mine.range.high} `}
            <span className={`fit-badge fit-${mine.position}`}>{s.positions[mine.position]}</span></>}
        </li>;
      })}</ul>
      {!cost.data && <p className={cost.error ? "warn" : "hint"}>{cost.error ? s.fitError : s.fitLoading}</p>}
      <p><strong>{w.breakdownTitle}</strong></p>
      <dl className="factors">{Object.entries(fit.breakdown).map(([id, effect]) => (
        <div key={id}><dt>{w.factors[id]}</dt><dd><span className={`fit-badge effect-${effect}`}>{w.effects[effect]}</span> {detail[id]}</dd></div>
      ))}</dl>
      <p className="hint">{w.limits}</p>
      <p className="small">{w.disclaimer}</p>
    </div>
  );
}
