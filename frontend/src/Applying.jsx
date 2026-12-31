import { day, dollars } from "./profile.js";
import { CHECKED_ON, OTHER_FEE, SOURCES, TRAVEL, amountOr, applicationCosts, yearCost } from "./insights.js";
import { localeFor, wordsFor } from "./insightText.js";
import { Out } from "./ui.jsx";

export const range = (low, high, to) => (low === high ? dollars(low) : `${dollars(low)} ${to} ${dollars(high)}`);

// A box for a dollar amount. Empty means "use our guess".
function Money({ id, label, value, usual, onChange }) {
  const set = (text) => { const n = Number(text.replace(/\D/g, "").slice(0, 5)); onChange(text.trim() === "" ? null : n); };
  return <div><label htmlFor={id}>{label}</label><input id={id} inputMode="numeric" autoComplete="off" placeholder={String(usual)} value={value ?? ""} onChange={(e) => set(e.target.value)} /></div>;
}

const Check = ({ checked, onChange, children }) => (
  <label className="check"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span>{children}</span></label>
);

export function ApplyCosts({ profile, change, plan, catalog }) {
  const all = wordsFor(profile), w = all.apply;
  const costs = applicationCosts(profile, plan, catalog);
  const money = range(costs.low, costs.high, all.summary.to);
  if (costs.count === 0) return <section lang={profile.lang}><h2>{w.title}</h2><p>{w.none} <a href="#/questions">{w.edit}</a></p></section>;
  const has = (id) => costs.lines.some((l) => l.id === id);
  return (
    <section lang={profile.lang}><h2>{w.title}</h2>
      <p>{w.lead(costs.count)}</p>
      <div className="loan"><Money id="other-fee" label={w.feeLabel} value={profile.otherFee} usual={OTHER_FEE} onChange={(otherFee) => change({ otherFee })} />
        <Check checked={profile.sat} onChange={(sat) => change({ sat })}>{w.satLabel}</Check></div>
      <table className="rules fees"><caption className="sr">{w.caption}</caption>
        <thead><tr><th scope="col">{w.item}</th><th scope="col">{w.count}</th><th scope="col">{w.each}</th><th scope="col">{w.sum}</th></tr></thead>
        <tbody>{costs.lines.map((l) => <tr key={l.id}><th scope="row">{w.lines[l.id]}</th><td data-label={w.count}>{l.count}</td>
          <td data-label={w.each}>{range(...l.each, all.summary.to)}</td><td data-label={w.sum}>{range(l.low, l.high, all.summary.to)}</td></tr>)}
          <tr className="sum"><th scope="row">{w.all}</th><td data-label={w.count}>{costs.count}</td><td /><td data-label={w.sum}><strong>{money}</strong></td></tr></tbody></table>
      {costs.warn && <p className="warn" role="status">{w.warn(costs.count, money)}</p>}
      {(has("de") || has("ap") || has("sat")) && <div className="fact"><p><strong>{w.official}</strong>{w.later}</p></div>}
      <p className="hint">{w.guess(OTHER_FEE)} {w.free}</p>
      <p className="hint">{w.sources} {day(CHECKED_ON, localeFor(profile))}: {costs.lines.filter((l) => SOURCES[l.id]).map((l, i) => <span key={l.id}>{i > 0 && ", "}<Out href={SOURCES[l.id]}>{w.links[l.id]}</Out></span>)}.</p>
    </section>
  );
}

export function YearCosts({ profile, change, rows, checkedOn }) {
  const w = wordsFor(profile).year;
  const list = rows.map((c) => ({ ...c, year: yearCost(c, profile) }));
  const away = list.some((c) => c.year.away);
  const price = (n) => (n == null ? w.missing : dollars(n));
  return (
    <section lang={profile.lang}><h2>{w.title}</h2>
      <p>{w.lead}</p>
      {!profile.state && profile.residency !== "intl" ? <p className="hint">{w.needState}</p> : !away ? <p className="hint">{w.nothingAway}</p> : <>
        <div className="loan"><Check checked={profile.travel} onChange={(travel) => change({ travel })}>{w.toggle}</Check>
          {profile.travel && <Money id="travel" label={w.cost} value={profile.travelCost} usual={TRAVEL} onChange={(travelCost) => change({ travelCost })} />}</div>
        {profile.travel && <p className="hint">{w.note}</p>}</>}
      <table className="rules"><caption className="sr">{w.caption}</caption>
        <thead><tr><th scope="col">{w.college}</th><th scope="col">{w.tuition}</th><th scope="col">{w.housing}</th>{profile.travel && away && <th scope="col">{w.travel}</th>}<th scope="col">{w.total}</th></tr></thead>
        <tbody>{list.map(({ year: y, ...c }) => <tr key={c.id}><th scope="row">{c.total?.short ?? c.name}</th>
          <td data-label={w.tuition}>{price(y.tuition)}<small>{c.tuition_in === c.tuition_out ? w.same : y.inState ? w.inState : w.outState}</small></td>
          <td data-label={w.housing}>{price(y.housing)}</td>
          {profile.travel && away && <td data-label={w.travel}>{y.travel ? dollars(amountOr(profile.travelCost, TRAVEL)) : w.noTravel}</td>}
          <td data-label={w.total}><strong>{price(y.total)}</strong>{y.total != null && y.housing == null && <small>{w.partial}</small>}</td></tr>)}</tbody></table>
      <p className="hint">{w.source(day(checkedOn, localeFor(profile)))}</p>
    </section>
  );
}
