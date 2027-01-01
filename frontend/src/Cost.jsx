import { useState } from "react";
import { useCost } from "./api.js";
import { amount, day, dollars, hasExams, shortName } from "./profile.js";
import { Choices, Failed, Out, Waiting } from "./ui.jsx";
import { usePlan } from "./Plan.jsx";
import { ApplyCosts, YearCosts } from "./Applying.jsx";
import { Scholarships } from "./Eligibility.jsx";
import { AidNote, ResidencyNotes, ResidencyPicker } from "./Residency.jsx";
import { loanChanges, noFederalAid, paysInState, tuitionFor } from "./insights.js";
import { wordsFor } from "./insightText.js";
import { CountUp } from "./Art.jsx";

const HEADS = {
  prices: ["College prices, and what credit is worth", "What a year costs at your colleges, what your credit could save, and what graduates earn."],
  applying: ["Costs before college", "Exam fees in high school, and what it costs to apply."],
  aid: ["Aid and scholarships", "Tell us where you live to get the right prices, and see which national scholarships you can apply for."],
};
const EXAM_FEES = "https://apcentral.collegeboard.org/exam-administration-ordering-scores/ordering-fees/exam-fees";
const FULL_FEE = 99, REDUCED_FEE = 53;   // College Board, exams in May 2027
const YEAR = 30, SEMESTER = 15;          // credits in a normal college year and semester

// What the credits would cost if the student paid for them one by one
export function worth(college, credits, profile) {
  const tuition = tuitionFor(college, profile);
  return { tuition, inState: paysInState(college, profile), credits,
    value: tuition == null ? null : Math.round((tuition / YEAR) * credits / 100) * 100,
    semester: tuition != null && credits >= SEMESTER ? Math.round(tuition / 2 / 100) * 100 : null };
}

function Answer({ rows, profile }) {
  const best = rows.filter((c) => c.total).map((c) => ({ short: c.total.short, value: worth(c, c.total.useful, profile).value })).sort((a, b) => (b.value ?? 0) - (a.value ?? 0))[0];
  if (!best?.value) return null;
  return <div className="answer"><strong><CountUp to={best.value} format={(n) => dollars(Math.round(n / 100) * 100)} /></strong>
    <p>is about what your credit would cost to buy at {best.short}. It's an estimate, not money in your pocket.</p></div>;
}

export const examCount = (plan) => plan.years.flatMap((y) => y.classes).filter((c) => c.program === "AP").length;

export default function Cost({ profile, change, catalog, tab }) {
  const plan = usePlan(profile, catalog);
  const cost = useCost(profile);
  const [fee, setFee] = useState(FULL_FEE);
  if (plan.error || cost.error) return <Failed onRetry={() => { plan.retry(); cost.retry(); }} />;
  if (!plan.data || !cost.data) return <Waiting text="Adding it up" />;
  const exams = examCount(plan.data);
  const rows = cost.data.colleges.map((c) => ({ ...c, total: plan.data.totals.find((t) => t.id === c.id) }));

  return (
    <>
      <div className="page-head"><div><h1>{HEADS[tab ?? "prices"][0]}</h1>
        <p className="lead">{HEADS[tab ?? "prices"][1]}</p></div></div>

      {tab === "applying" && <><section><div className="split-head"><h2>Your AP exams</h2>
        <Choices label="Exam fee" value={fee} onChange={setFee} options={[[FULL_FEE, "Full price"], [REDUCED_FEE, "Fee reduction"]]} /></div>
        <p>{exams === 0 ? "There are no AP exams in your plan." : <><strong>{exams} {exams === 1 ? "exam" : "exams"} × ${fee} = {dollars(exams * fee)}</strong>, spread over your years in high school.</>}</p>
        <p className="hint">US price for 2027. Families with lower incomes can get the fee reduction, and some states pay even more, so ask your counselor. <Out href={EXAM_FEES}>College Board fees</Out>
          {plan.data.ib.length > 0 && " IB exam fees are different. Ask your IB coordinator."}</p>
      </section>

      <ApplyCosts profile={profile} change={change} plan={plan.data} catalog={catalog} />

      </>}

      {tab === "aid" && <><section><h2 lang={profile.lang}>{wordsFor(profile).residency.title}</h2>
        <ResidencyPicker profile={profile} change={change} />
        <ResidencyNotes profile={profile} change={change} /></section>

      <Scholarships profile={profile} /></>}

      {!tab && <>
      <Answer rows={rows} profile={profile} />
      {rows.length > 0 && <YearCosts profile={profile} change={change} rows={rows} checkedOn={cost.data.housing_checked_on} />}

      <section><h2>What your credit is worth</h2>
        {rows.length === 0 ? <p>Add colleges to your list to see this. <a href="#/questions">Edit answers</a></p> : <>
          <table className="rules"><caption className="sr">Tuition and the value of your credit at each college</caption>
            <thead><tr><th scope="col">College</th><th scope="col">Tuition for a year</th><th scope="col">Credit that fits your major</th><th scope="col">Price of that credit</th></tr></thead>
            <tbody>{rows.map((c) => {
              const w = c.total && worth(c, c.total.useful, profile);
              const plain = worth(c, 0, profile);
              return (
                <tr key={c.id}><th scope="row">{c.total?.short ?? c.name}</th>
                  <td data-label="Tuition">{dollars(plain.tuition)}{c.tuition_in !== c.tuition_out && <small>{plain.inState ? "In-state price" : "Out-of-state price"}</small>}</td>
                  <td data-label="Credit">{w ? amount(w.credits) : "We don't have this college's rules yet"}</td>
                  <td data-label="Price">{!w ? "Unknown" : w.value == null ? "Not reported" : w.credits === 0 ? "$0" : <>About {dollars(w.value)}
                    {w.semester && <small>That's a full semester. Finishing one early would save about {dollars(w.semester)} in tuition</small>}</>}</td></tr>);
            })}</tbody></table>
          {hasExams(profile) && rows.some((c) => c.total && c.total.useful > 0 && c.total.useful < SEMESTER) && <p className="hint">Below {SEMESTER} credits, you may still need every semester. The credit can free up room for a second major, a lighter term or an internship.</p>}
          <div className="fact"><p><strong>This isn't money in your pocket yet.</strong> Many colleges charge full-time students one price, however many classes they take. You save when the credit lets you graduate early or pay for fewer classes.</p>
            <p>We divide a year's tuition by {YEAR} credits. It leaves out housing, food and financial aid. Tuition is from the <Out href={cost.data.source}>College Scorecard</Out>, read on {day(cost.data.checked_on)}.</p></div></>}
      </section>

      {rows.length > 0 && profile.major?.cip && <Pay rows={rows} major={profile.major.title} data={cost.data} />}
      {rows.length > 0 && profile.major?.cip && <Loans key={`${profile.major.cip}${profile.residency}${profile.state}${JSON.stringify(profile.va)}`} rows={rows} profile={profile} />}
      </>}
    </>
  );
}

function Pay({ rows, major, data }) {
  const both = rows.filter((c) => c.net_price && c.pay?.five);
  return (
    <section><h2>What graduates earn</h2>
      <p>Typical (median) pay for people who finished a bachelor's degree in this major and are working.{data.nation && <> Across the US it's <strong>{dollars(data.nation)}</strong> after five years.</>}</p>
      {both.length > 0 && <Bars title="A year of college next to a year of pay" names={["Average cost of a year, after aid", "Pay five years after graduating"]} rows={both.map((c) => ({ key: c.id, name: c.total?.short ?? shortName(c.name), parts: [c.net_price, c.pay.five] }))} />}
      <table className="rules"><caption className="sr">Pay after graduating in {major}</caption>
        <thead><tr><th scope="col">College</th><th scope="col">One year after</th><th scope="col">Five years after</th></tr></thead>
        <tbody>{rows.map((c) => <tr key={c.id}><th scope="row">{c.total?.short ?? c.name}{c.pay && !c.pay.exact && <small>Reported as {c.pay.title}</small>}</th>
          <td data-label="One year">{dollars(c.pay?.one)}</td><td data-label="Five years">{dollars(c.pay?.five)}</td></tr>)}</tbody></table>
      <p className="hint">Average cost covers all students with aid, not only this major. Pay counts only students who got federal aid, and small groups are hidden for privacy. Where someone lives and works changes pay a lot, so don't choose a college on this alone. <Out href={data.source}>College Scorecard</Out></p>
    </section>
  );
}

// Asks GradBuddy straight from the browser, so family income never reaches our server
async function askGradBuddy(person) {
  const reply = await fetch("https://plan.gradbuddy.io/v1/plan", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ partner: "educred", person }),
  });
  const body = await reply.json().catch(() => ({}));
  if (!reply.ok) throw new Error(body.field ?? "server");
  return body;
}

// The parts of GradBuddy's answer we show. Interest is what's paid back on top of what was borrowed.
function readAnswer(answer) {
  const r = answer?.outcome?.result;
  const pays = r?.total_monthly_payments;
  if (!r || !Array.isArray(pays) || !Number.isFinite(r.total_borrowed) || !Number.isFinite(r.total_cost)) return null;
  const months = pays.filter((m) => m > 0).length;
  return { borrowed: Math.round(r.total_borrowed), interest: Math.max(0, Math.round(r.total_cost - r.total_borrowed)), monthly: Math.round(Math.max(0, ...pays.slice(0, 12))), months };
}
const MOST = 6;   // ask about six colleges at most, to be kind to GradBuddy's free service

function Loans({ rows, profile }) {
  const [income, setIncome] = useState("");
  const [state, setState] = useState({});
  const money = Number(income.replace(/[$,\s]/g, ""));
  const ready = income.trim() !== "" && Number.isFinite(money) && money >= 0 && money <= 10000000 && profile.state;
  const ask = async (e) => {
    e.preventDefault();
    if (!ready) return;
    setState({ busy: true });
    const list = await Promise.all(rows.slice(0, MOST).map(async (c) => {
      const person = { college: c.id, major: profile.major.cip.slice(0, 5), state: profile.state, family_income: money, ...loanChanges(c, profile) };
      const early = (c.total?.useful ?? 0) >= YEAR;
      const [four, three] = await Promise.all([askGradBuddy(person).catch(() => null), early ? askGradBuddy({ ...person, graduation_time: 3 }).catch(() => null) : null]);
      const url = four?.link?.url ?? "";
      return { id: c.id, name: c.total?.short ?? shortName(c.name), four: readAnswer(four), three: readAnswer(three), title: four?.explanation?.title,
        link: /^https:\/\/([a-z]+\.)?gradbuddy\.io\//.test(url) ? url : null };
    }));
    setState(list.some((c) => c.four || c.title) ? { list } : { error: "GradBuddy didn't answer, or it doesn't have this major. Try again in a minute." });
  };
  return (
    <section><h2>What you might need to borrow</h2>
      {profile.residency === "intl" ? <><AidNote profile={profile} /><p>{wordsFor(profile).aid.noEstimate}</p></> : <>
      <p>This part is optional. GradBuddy estimates grants, loans and payments for {rows.length === 1 ? "your college" : `${rows.length > MOST ? `your first ${MOST}` : "all your"} colleges at once`}.</p>
      <AidNote profile={profile} />
      {noFederalAid(profile) && <p className="warn" lang={profile.lang}>{wordsFor(profile).aid.gradbuddy}</p>}
      {rows.slice(0, MOST).some((c) => loanChanges(c, profile).tuition) && <p className="hint" lang={profile.lang}>{wordsFor(profile).aid.price}</p>}
      <form className="loan" onSubmit={ask}>
        <div><label htmlFor="income">Family income in a year</label><input id="income" inputMode="numeric" autoComplete="off" placeholder="60,000" value={income} onChange={(e) => setIncome(e.target.value)} aria-describedby="income-note" /></div>
        <button type="submit" className="btn" disabled={!ready || state.busy}>{state.busy ? "Asking GradBuddy…" : "Compare colleges"}</button>
      </form>
      <p className="hint" id="income-note">{profile.state ? "" : <><a href="#/cost/aid">Choose your state</a> first. </>}Your income, state, colleges and major go straight from this page to GradBuddy, which says it doesn't keep them. Educred never sees or saves your income.</p>
      <div role="status">
        {state.error && <p className="warn">{state.error}</p>}
        {state.list && <Answers list={state.list} />}
      </div>
      </>}
    </section>
  );
}

const years = (months) => { const n = Math.round(months / 12 * 10) / 10; return `${n} ${n === 1 ? "year" : "years"}`; };

function Answers({ list }) {
  const lines = list.flatMap((c) => [c.four && { ...c.four, key: c.id, name: c.name }, c.three && { ...c.three, key: `${c.id}-3`, name: `${c.name}, in 3 years` }]).filter(Boolean);
  const loans = lines.filter((l) => l.borrowed > 0);
  return (
    <>
      {loans.length > 0 && <Bars title="What you'd pay back in all" rows={loans.map((l) => ({ key: l.key, name: l.name, parts: [l.borrowed, l.interest] }))} names={["Borrowed", "Interest"]} stacked />}
      <table className="rules"><caption className="sr">GradBuddy's loan estimate for each college</caption>
        <thead><tr><th scope="col">College</th><th scope="col">Borrowed</th><th scope="col">Interest</th><th scope="col">Payment each month at first</th><th scope="col">Time to pay it off</th></tr></thead>
        <tbody>{lines.map((l) => <tr key={l.key}><th scope="row">{l.name}</th><td data-label="Borrowed">{dollars(l.borrowed)}</td><td data-label="Interest">{dollars(l.interest)}</td>
          <td data-label="Each month">{l.borrowed ? dollars(l.monthly) : "None"}</td><td data-label="Time">{l.borrowed ? years(l.months) : "No loans"}</td></tr>)}
          {list.filter((c) => !c.four).map((c) => <tr key={c.id}><th scope="row">{c.name}</th><td colSpan={4} data-label="Answer">{c.title ?? "GradBuddy has no estimate for this college and major"}</td></tr>)}</tbody></table>
      {list.some((c) => c.three) && <p className="hint">"In 3 years" shows what happens if your credit lets you finish a year early. Check with the college first, because not every credit shortens a degree.</p>}
      <p className="hint">GradBuddy bases payments on a share of what graduates may earn. That is why they can be high and end soon.</p>
      <p className="hint">These are estimates by GradBuddy at today's prices, not offers from the colleges. Open the full plan: {list.filter((c) => c.link).map((c, i) => <span key={c.id}>{i > 0 && ", "}<Out href={c.link}>{c.name}</Out></span>)}.</p>
    </>
  );
}

// Horizontal bars. Every bar has its number next to it, and the table below holds the rest.
function Bars({ title, rows, names, stacked }) {
  const most = Math.max(1, ...rows.map((r) => (stacked ? r.parts.reduce((a, b) => a + (b ?? 0), 0) : Math.max(...r.parts.map((p) => p ?? 0)))));
  const bar = (r, i, more = "") => r.parts[i] > 0 && <span key={i} className={`bar-${i} ${more}`} style={{ width: `${(r.parts[i] / most) * 100}%` }} title={`${r.name}, ${names[i].toLowerCase()}: ${dollars(r.parts[i])}`} />;
  return (
    <figure className="chart"><figcaption><strong>{title}</strong><span className="legend">{names.map((n, i) => <span key={n}><i className={`bar-${i}`} />{n}</span>)}</span></figcaption>
      <ul>{rows.map((r) => <li key={r.key}><span className="chart-name">{r.name}</span>
        {stacked ? <div className="chart-line"><div className="chart-track">{r.parts.map((_, i) => bar(r, i))}</div><b>{dollars(r.parts.reduce((a, b) => a + (b ?? 0), 0))}</b></div>
          : <div>{r.parts.map((p, i) => <div key={i} className="chart-line"><div className="chart-track">{bar(r, i)}</div><b>{dollars(p)}</b></div>)}</div>}</li>)}</ul>
    </figure>
  );
}
