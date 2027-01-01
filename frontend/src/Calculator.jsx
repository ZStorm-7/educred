import { useId, useState } from "react";
import { get, post, useLoad } from "./api.js";
import {
  DEFAULTS, GRADES, TERMS, creditsFor, fundingPlan, loanDefaults, project529, projectCollege4Year, projectLoan, schoolYear, toNumber,
} from "./calculator.js";
import { STATUSES, paysInState } from "./insights.js";
import { wordsFor } from "./insightText.js";
import { STATES, dollars, question, shortName } from "./profile.js";
import Search from "./Search.jsx";
import { Choices } from "./ui.jsx";

const money = (n) => dollars(Math.round(n));

// The plan's credits at the picked college. A new visitor has no plan, so nothing is asked.
function usePlanFor(profile, catalog, college) {
  let body = null;
  if (profile.finished && college) {
    const own = profile.colleges.some((c) => c.id === college.id);
    const colleges = own ? profile.colleges : [...profile.colleges.slice(0, 19), college];
    body = question(profile, catalog, { colleges });
  }
  return useLoad((o) => (body ? post("/api/plan", body, o) : Promise.resolve(null)), JSON.stringify(body));
}

export default function Calculator({ profile, catalog }) {
  const w = wordsFor(profile).calc;
  const [edits, setEdits] = useState({});   // only what was changed here. Everything else follows the student's answers
  const set = (changes) => setEdits((old) => ({ ...old, ...changes }));
  const mine = profile.finished;

  const college = edits.college ?? (mine ? profile.colleges[0] : null) ?? null;
  const cost = useLoad((o) => (college ? get(`/api/cost?college=${college.id}`, o) : Promise.resolve(null)), String(college?.id ?? ""));
  const found = cost.data?.colleges.find((c) => c.id === college?.id);
  const plan = usePlanFor(profile, catalog, college);
  const waiting = mine && college && plan.busy;

  const state = edits.state ?? (mine ? profile.state : "");
  const residency = edits.residency ?? (mine ? profile.residency : "");
  const student = { ...profile, state, residency };
  const inState = edits.inState ?? (found ? paysInState(found, student) : false);
  const listTuition = found ? (inState ? found.tuition_in : found.tuition_out ?? found.tuition_in) : null;
  const loan = loanDefaults(student);

  // What each box shows: what was typed, or else the default
  const box = {
    tuition: edits.tuition ?? String(listTuition ?? ""),
    housing: edits.housing ?? String(found?.housing ?? ""),
    raise: edits.raise ?? String(DEFAULTS.tuitionGrowth),
    credits: edits.credits ?? (waiting ? "" : String(creditsFor(profile, plan.data, college?.id))),
    monthly: edits.monthly ?? String(DEFAULTS.monthly),
    balance: edits.balance ?? String(DEFAULTS.startBalance),
    annualReturn: edits.annualReturn ?? String(DEFAULTS.annualReturn),
    loanRate: edits.loanRate ?? String(loan.rate),
  };
  const grade = edits.grade ?? (mine && GRADES.includes(profile.grade) ? profile.grade : DEFAULTS.grade);
  const mode = edits.mode ?? "semester";
  const during = edits.during ?? true;
  const term = edits.term ?? DEFAULTS.termYears;
  const startWhen = edits.startWhen ?? "after_grad";

  const four = projectCollege4Year({ tuition: toNumber(box.tuition, 200000), housing: toNumber(box.housing, 100000),
    credits: toNumber(box.credits, 200), saveMode: mode, tuitionGrowth: toNumber(box.raise, 20) / 100 });
  const saved = project529({ monthly: toNumber(box.monthly, 20000), startBalance: toNumber(box.balance),
    annualRate: toNumber(box.annualReturn, 20) / 100, startGrade: grade, continueInCollege: during });
  const pays = fundingPlan({ total: four.total, creditSavings: four.creditSavings, saved });
  const result = projectLoan({ principal: pays.loan, annualRate: toNumber(box.loanRate, 30) / 100, termYears: term,
    startWhen, startGrade: grade, currentYear: schoolYear(new Date()) });
  const empty = four.total === 0;
  // A new price choice replaces the college's tuition. A price typed with no college stays.
  const reprice = (changes) => set(found ? { ...changes, tuition: undefined } : changes);

  const pickCollege = (next) => set({ college: next, tuition: undefined, housing: undefined, inState: undefined, credits: undefined });
  const field = (key, label, more) => <Field label={label} value={box[key]} onChange={(text) => set({ [key]: text })} {...more} />;

  return (
    <div className="calc" lang={profile.lang}>
      <div className="page-head"><div><h1>{w.title}</h1><p className="lead">{w.lead}</p></div>
        <button type="button" className="btn soft" onClick={() => setEdits({})}>{w.reset}</button></div>

      <div className="calc-cols">
        <form className="calc-card" onSubmit={(e) => e.preventDefault()}>
          <fieldset><legend>{w.collegeHead}</legend>
            <Search key={college?.id ?? "none"} label={w.search} placeholder={w.searchHint} url="/api/colleges?q=" nothing={w.nothing}
              show={(c) => c.name} detail={(c) => `${c.city}, ${c.state}`} onPick={pickCollege} />
            <p className="picked-name" role="status">{college ? w.picked(shortName(college.name)) : w.noCollege}</p>
            {college && cost.busy && <p className="hint">{w.loading}</p>}
            {cost.error && <p className="warn">{w.failed} <button type="button" className="link" onClick={cost.retry}>{w.retry}</button></p>}
            {found && (found.tuition_in == null || found.housing == null) && <p className="hint">{w.noPrice}</p>}
            <div className="calc-pair home">
              <Select label={w.state} value={state} onChange={(value) => reprice({ state: value, inState: undefined })}>
                <option value="">{w.chooseState}</option>{STATES.map((s) => <option key={s}>{s}</option>)}</Select>
              <Select label={w.residency} value={residency} onChange={(value) => reprice({ residency: value, inState: undefined })}>
                <option value="">{w.noAnswer}</option>{STATUSES.map((s) => <option key={s} value={s}>{w.statuses[s]}</option>)}</Select>
            </div>
            <Group label={w.price}><Choices label={w.price} value={inState} onChange={(value) => reprice({ inState: value })}
              options={[[true, w.inState], [false, w.outState]]} /></Group>
            <div className="calc-pair">
              {field("tuition", w.tuition)}
              {field("housing", w.housing)}
              {field("raise", w.raise)}
              {field("credits", w.credits, { note: waiting ? w.creditsWait : mine && edits.credits === undefined && college ? w.creditsPlan : w.creditsNone })}
            </div>
            <Group label={w.mode}><Choices label={w.mode} value={mode} onChange={(value) => set({ mode: value })}
              options={[["per_credit", w.perCredit], ["semester", w.skip]]} /></Group>
            <p className="hint">{mode === "semester" ? w.skipNote(four.semestersSkipped) : w.perCreditNote}</p>
          </fieldset>

          <fieldset><legend>{w.savingsHead}</legend>
            <div className="calc-pair">
              <Select label={w.grade} value={grade} onChange={(value) => set({ grade: Number(value) })}>
                {GRADES.map((g) => <option key={g} value={g}>{w.gradeName(g)}</option>)}</Select>
              {field("monthly", w.monthly)}
              {field("balance", w.balance)}
              {field("annualReturn", w.rate)}
            </div>
            <label className="check"><input type="checkbox" checked={during} onChange={(e) => set({ during: e.target.checked })} /><span>{w.during}</span></label>
            <p className="hint">{w.stays}</p>
          </fieldset>

          <fieldset><legend>{w.loanHead}</legend>
            {!loan.federal && <p className="warn">{w.privateLoan}</p>}
            <div className="calc-pair">
              {field("loanRate", w.loanRate)}
              <Group label={w.term}><Choices label={w.term} value={term} onChange={(value) => set({ term: value })}
                options={TERMS.map((t) => [t, w.years(t)])} /></Group>
            </div>
            <Select label={w.start} value={startWhen} onChange={(value) => set({ startWhen: value })}>
              <option value="after_grad">{w.afterGrad}</option><option value="immediate">{w.immediate}</option></Select>
            <p className="hint">{startWhen === "immediate" ? w.immediateNote : w.afterNote}</p>
          </fieldset>
        </form>

        <section className="calc-card calc-results" aria-label={w.results}>
          <div className="calc-banner" aria-live="polite">
            {empty ? <p>{w.empty}</p> : <>
              <p><span>{w.monthlyPay}</span><strong>{pays.loan > 0.5 ? money(result.monthlyPayment) : w.noLoan}</strong></p>
              <p><span>{w.net}</span><strong>{money(pays.loan)}</strong></p></>}
          </div>
          <Table w={w} four={four} saved={saved} pays={pays} result={result} monthly={toNumber(box.monthly, 20000)} />
          {!empty && <Donut w={w} total={four.total} parts={[["savings", pays.creditSavings], ["contributions", pays.contributions], ["growth", pays.growth], ["loan", pays.loan]]} />}
          {!empty && <><h3>{w.yearly}</h3>
            <dl className="calc-years">{four.years.map((y) => <div key={y.year}><dt>{w.year(y.year)}</dt><dd>{money(y.total)}</dd></div>)}</dl></>}
          <p className="hint">{w.disclaimer}</p>
        </section>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, note }) {
  const id = useId();
  return (
    <div className="calc-field"><label htmlFor={id}>{label}</label>
      <input id={id} type="text" inputMode="decimal" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={note ? `${id}-note` : undefined} />
      {note && <small id={`${id}-note`}>{note}</small>}</div>
  );
}

function Select({ label, value, onChange, children }) {
  const id = useId();
  return <div className="calc-field"><label htmlFor={id}>{label}</label><select id={id} value={value} onChange={(e) => onChange(e.target.value)}>{children}</select></div>;
}

const Group = ({ label, children }) => <div className="calc-field"><span className="calc-label" aria-hidden="true">{label}</span>{children}</div>;

function Table({ w, four, saved, pays, result, monthly }) {
  const year = (n) => w.perYear(money(n / 4));
  const borrowed = pays.loan > 0.5;
  const rows = [
    ["cost", w.cost, money(four.total), year(four.total)],
    ["savings", w.savings, money(four.creditSavings), year(four.creditSavings)],
    ["atEntry", w.atEntry, money(saved.atCollegeStart), w.perMonth(money(monthly))],
    ["applied", w.applied, money(pays.applied), year(pays.applied), <>{w.split(money(pays.contributions), money(pays.growth))}{pays.leftOver >= 1 && <>. {w.leftOver(money(pays.leftOver))}</>}</>],
    ["borrowed", w.borrowed, money(pays.loan), borrowed ? w.perMonth(money(result.monthlyPayment)) : w.none],
    ["accrued", w.accrued, money(result.accruedInterest), ""],
    ["interest", w.interest, money(result.totalInterest), "", result.accruedInterest > 0 ? w.included : null],
    ["entry", w.entry, result.entryYear, ""],
    ["repayStart", w.repayStart, result.repaymentStartYear ?? w.none, ""],
    ["payoff", w.payoff, result.payoffYear ?? w.none, ""],
  ];
  return (
    <table className="calc-table"><caption>{w.tableHead}</caption>
      <thead><tr><th scope="col">{w.item}</th><th scope="col">{w.total}</th><th scope="col">{w.each}</th></tr></thead>
      <tbody>{rows.map(([id, name, total, each, note]) => (
        <tr key={id}><th scope="row">{name}{note && <small>{note}</small>}</th><td>{total}</td><td>{each}</td></tr>
      ))}</tbody></table>
  );
}

// A ring cut into one piece for each payer. Each piece is a dashed circle, so it needs no library.
function Donut({ w, total, parts }) {
  let start = 0;
  const slices = parts.map(([id, value]) => {
    const share = total > 0 ? (value / total) * 100 : 0;
    const slice = { id, value, share, start };
    start += share;
    return slice;
  });
  return (
    <figure className="donut"><figcaption>{w.chart}</figcaption>
      <svg viewBox="0 0 42 42" role="img" aria-label={`${w.chart}: ${slices.map((s) => `${w.parts[s.id]} ${money(s.value)}`).join(", ")}`}>
        {slices.filter((s) => s.share > 0).map((s) => (
          <circle key={s.id} className={`slice-${s.id}`} cx="21" cy="21" r="15.915" pathLength="100" strokeDasharray={`${s.share} ${100 - s.share}`} strokeDashoffset={25 - s.start} />
        ))}
        <text x="21" y="20" className="donut-total">{money(total)}</text>
        <text x="21" y="25" className="donut-note">{w.outOf}</text>
      </svg>
      <ul>{slices.map((s) => <li key={s.id}><i className={`slice-${s.id}`} /><span>{w.parts[s.id]}</span><b>{money(s.value)}</b><em>{Math.round(s.share)}%</em></li>)}</ul>
    </figure>
  );
}
