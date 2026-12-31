import { useCost } from "./api.js";
import { shortName } from "./profile.js";
import { SOURCES, TAGS, anticipatedSat, canTransfer, fitCategory, gpaRisks, lectureSkips, majorTip, retag, satRange, scorePosition } from "./insights.js";
import { wordsFor } from "./insightText.js";
import { Out } from "./ui.jsx";

const SHOWN = 6;   // courses to list for each college

export default function Strategy({ profile, change, plan }) {
  const w = wordsFor(profile).strategy;
  const cost = useCost(profile);
  if (profile.colleges.length === 0) return null;
  const tip = majorTip(profile), skips = lectureSkips(plan, cost.data?.colleges ?? []);
  const missing = TAGS.filter((t) => !profile.colleges.some((c) => c.group === t || (t === "reach" && c.group === "dream")));
  const name = (id) => shortName(profile.colleges.find((c) => c.id === id).name);
  const sat = anticipatedSat(profile);
  return (
    <section lang={profile.lang}><h2>{w.title}</h2>
      <p>{w.lead}</p>
      <ul className="tags">{profile.colleges.map((c) => (
        <li key={c.id}><label htmlFor={`tag-${c.id}`}><span className="sr">{w.tag} </span>{shortName(c.name)}</label>
          <select id={`tag-${c.id}`} className={`tag tag-${c.group}`} value={c.group} onChange={(e) => change({ colleges: retag(profile.colleges, c.id, e.target.value) })}>
            {[...(c.group === "dream" ? ["dream"] : []), ...TAGS].map((t) => <option key={t} value={t}>{w.tags[t]}</option>)}</select></li>
      ))}</ul>
      <div className="fact" aria-label={w.fitTitle}>
        <p><strong>{w.fitTitle}</strong></p>
        <ul className="dots">{profile.colleges.map((c) => {
          const stats = cost.data?.colleges.find((item) => item.id === c.id);
          const range = stats && satRange(stats);
          const position = stats ? scorePosition(stats, sat) : "unreported";
          const fit = stats ? fitCategory(stats, sat) : null;
          return <li key={c.id}><b>{shortName(c.name)}:</b> {range ? `${w.middleRange} ${range.low}–${range.high}` : w.positions.unreported}
            {" "}<span className={`fit-badge fit-${position}`}>{w.positions[position]}</span>
            {fit && !["test_blind", "unreported"].includes(fit) && <>{" "}<span className={`fit-badge fit-${fit}`}>{w.fit[fit]}</span></>}
          </li>;
        })}</ul>
        {!cost.data && <p className={cost.error ? "warn" : "hint"}>{cost.error ? w.fitError : w.fitLoading}</p>}
        <p className="hint">{w.testDisclaimer}</p>
      </div>
      {missing.length > 0 && <p className="hint">{w.balance} {missing.map((t) => w.tags[t]).join(", ")}.</p>}
      {tip && <div className="fact"><p><strong>{w.tipTitle}</strong>{w.tip[tip.kind]}</p>
        <p>{w.applies} {tip.colleges.map((c) => shortName(c.name)).join(", ")}. {w.switch}</p></div>}
      {skips.length > 0 && <div className="fact skip-big"><p><strong>{w.skipTitle}</strong>{w.skip}</p>
        <ul className="dots">{skips.map((s) => <li key={s.id}><b>{name(s.id)}:</b> {s.courses.slice(0, SHOWN).join(", ")}{s.courses.length > SHOWN && ` ${w.more(s.courses.length - SHOWN)}`}</li>)}</ul>
        <p className="small">{w.skipNote}</p></div>}
    </section>
  );
}

export function GpaGuard({ profile, plan, onLeaveOut }) {
  const w = wordsFor(profile).gpa;
  const risks = gpaRisks(plan);
  if (risks.length === 0) return null;
  const classes = [...new Map(risks.flatMap((r) => r.classes).map((c) => [c.id, c])).values()];
  return (
    <div className="fact" role="note" lang={profile.lang}><p><strong>{w.title}</strong>{w.text}</p>
      {risks.map((r) => <p key={r.grade}>{w.year(r.grade, r.classes.map((c) => `${c.program} ${c.name}`).join(", "))}</p>)}
      <div className="chips">{classes.map((c) => <button key={c.id} type="button" onClick={() => onLeaveOut(c.id)}>{w.drop} {c.program} {c.name}</button>)}</div>
    </div>
  );
}

export function Transfer({ profile, change }) {
  const w = wordsFor(profile).transfer;
  if (!canTransfer(profile)) return null;
  return (
    <section lang={profile.lang}><h2>{w.title}</h2>
      <label className="check"><input type="checkbox" checked={profile.transfer} onChange={(e) => change({ transfer: e.target.checked })} /><span>{w.toggle}</span></label>
      {profile.transfer && <div className="fact"><p>{w.lead}</p><ul className="ticks">{w.list.map((s) => <li key={s}>{s}</li>)}</ul>
        <p><Out href={SOURCES.evaluators}>{w.link}</Out></p></div>}
    </section>
  );
}
