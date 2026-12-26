import { useState } from "react";
import { get, useLoad } from "./api.js";
import { STATES, day, dollars, number } from "./profile.js";
import { Choices, Failed, Out, Waiting } from "./ui.jsx";
import { usePlan } from "./Plan.jsx";

const EXAM_FEES = "https://apcentral.collegeboard.org/exam-administration-ordering-scores/ordering-fees/exam-fees";
const FULL_FEE = 99, REDUCED_FEE = 53;   // College Board, exams in May 2027
const YEAR = 30, SEMESTER = 15;          // credits in a normal college year and semester

export const useCost = (profile) => {
  const query = [`cip=${encodeURIComponent(profile.major?.cip ?? "")}`, ...profile.colleges.map((c) => `college=${c.id}`)].join("&");
  return useLoad((o) => get(`/api/cost?${query}`, o), query);
};

// What the credits would cost if the student paid for them one by one
export function worth(college, credits, home) {
  const tuition = home && college.state === home ? college.tuition_in : college.tuition_out ?? college.tuition_in;
  return { tuition, inState: college.state === home, credits,
    value: tuition == null ? null : Math.round((tuition / YEAR) * credits / 100) * 100,
    semester: tuition != null && credits >= SEMESTER ? Math.round(tuition / 2 / 100) * 100 : null };
}

export const examCount = (plan) => plan.years.flatMap((y) => y.classes).filter((c) => c.program === "AP").length;

export default function Cost({ profile, change, catalog }) {
  const plan = usePlan(profile, catalog);
  const cost = useCost(profile);
  const [fee, setFee] = useState(FULL_FEE);
  if (plan.error || cost.error) return <Failed onRetry={() => { plan.retry(); cost.retry(); }} />;
  if (!plan.data || !cost.data) return <Waiting text="Adding it up" />;
  const exams = examCount(plan.data);
  const rows = cost.data.colleges.map((c) => ({ ...c, total: plan.data.totals.find((t) => t.id === c.id) }));

  return (
    <>
      <div className="page-head"><div><h1>What it costs, and what credit is worth</h1>
        <p className="lead">See what your exams cost, what the credit could save, and what graduates with your major earn.</p></div></div>

      <section><div className="split-head"><h2>Your AP exams</h2>
        <Choices label="Exam fee" value={fee} onChange={setFee} options={[[FULL_FEE, "Full price"], [REDUCED_FEE, "Fee reduction"]]} /></div>
        <p>{exams === 0 ? "There are no AP exams in your plan." : <><strong>{exams} {exams === 1 ? "exam" : "exams"} × ${fee} = {dollars(exams * fee)}</strong>, spread over your years in high school.</>}</p>
        <p className="hint">US price for 2027. Families with lower incomes can get the fee reduction, and some states pay even more, so ask your counselor. <Out href={EXAM_FEES}>College Board fees</Out>
          {plan.data.ib.length > 0 && " IB exam fees are different. Ask your IB coordinator."}</p>
      </section>

      <section><h2>What your credit is worth</h2>
        {rows.length === 0 ? <p>Add colleges to your list to see this. <a href="#/questions">Edit answers</a></p> : <>
          {!profile.state && <p className="controls"><span><label htmlFor="home">Where do you live?</label>
            <select id="home" value="" onChange={(e) => change({ state: e.target.value })}><option value="">Choose a state</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select></span></p>}
          <table className="rules"><caption className="sr">Tuition and the value of your credit at each college</caption>
            <thead><tr><th scope="col">College</th><th scope="col">Tuition for a year</th><th scope="col">Credit that fits your major</th><th scope="col">Price of that credit</th></tr></thead>
            <tbody>{rows.map((c) => {
              const w = c.total && worth(c, c.total.useful, profile.state);
              const plain = worth(c, 0, profile.state);
              return (
                <tr key={c.id}><th scope="row">{c.total?.short ?? c.name}</th>
                  <td data-label="Tuition">{dollars(plain.tuition)}{c.tuition_in !== c.tuition_out && <small>{plain.inState ? "In-state price" : "Out-of-state price"}</small>}</td>
                  <td data-label="Credit">{w ? `${number(w.credits)} credits` : "We don't have this college's rules yet"}</td>
                  <td data-label="Price">{!w ? "Unknown" : w.value == null ? "Not reported" : w.credits === 0 ? "$0" : <>About {dollars(w.value)}
                    {w.semester && <small>Finishing one semester early would save about {dollars(w.semester)} in tuition</small>}</>}</td></tr>);
            })}</tbody></table>
          <div className="fact"><p><strong>This isn't money in your pocket yet.</strong> Many colleges charge full-time students one price, however many classes they take. You save when the credit lets you graduate early or pay for fewer classes.</p>
            <p>We divide a year's tuition by {YEAR} credits. It leaves out housing, food and financial aid. Tuition is from the <Out href={cost.data.source}>College Scorecard</Out>, read on {day(cost.data.checked_on)}.</p></div></>}
      </section>

      {rows.length > 0 && profile.major?.cip && <Pay rows={rows} major={profile.major.title} data={cost.data} />}
      {rows.length > 0 && profile.major?.cip && <Loans key={profile.major.cip} rows={rows} profile={profile} />}
    </>
  );
}

function Pay({ rows, major, data }) {
  return (
    <section><h2>What graduates earn</h2>
      <p>Typical (median) pay for people who finished a bachelor's degree in this major and are working.{data.nation && <> Across the US it's <strong>{dollars(data.nation)}</strong> after five years.</>}</p>
      <table className="rules"><caption className="sr">Pay after graduating in {major}</caption>
        <thead><tr><th scope="col">College</th><th scope="col">One year after</th><th scope="col">Five years after</th></tr></thead>
        <tbody>{rows.map((c) => <tr key={c.id}><th scope="row">{c.total?.short ?? c.name}{c.pay && !c.pay.exact && <small>Reported as {c.pay.title}</small>}</th>
          <td data-label="One year">{dollars(c.pay?.one)}</td><td data-label="Five years">{dollars(c.pay?.five)}</td></tr>)}</tbody></table>
      <p className="hint">Only students who got federal aid are counted, and small groups are hidden for privacy. Where someone lives and works changes pay a lot, so don't choose a college on this alone. <Out href={data.source}>College Scorecard</Out></p>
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

function Loans({ rows, profile }) {
  const [id, setId] = useState(rows[0].id);
  const [income, setIncome] = useState("");
  const [state, setState] = useState({});
  const college = rows.find((c) => c.id === id) ?? rows[0];
  const amount = Number(income.replace(/[$,\s]/g, ""));
  const ready = income.trim() !== "" && Number.isFinite(amount) && amount >= 0 && amount <= 10000000 && profile.state;
  const ask = async (e) => {
    e.preventDefault();
    if (!ready) return;
    setState({ busy: true });
    const person = { college: college.id, major: profile.major.cip.slice(0, 5), state: profile.state, family_income: amount };
    try {
      const four = await askGradBuddy(person);
      const three = (college.total?.useful ?? 0) >= YEAR ? await askGradBuddy({ ...person, graduation_time: 3 }).catch(() => null) : null;
      setState({ four, three, name: college.total?.short ?? college.name });
    } catch (error) {
      setState({ error: error.message === "major" || error.message === "person.major" ? "GradBuddy doesn't have this major." : "GradBuddy didn't answer. Try again in a minute." });
    }
  };
  const { four, three } = state;
  const link = /^https:\/\/([a-z]+\.)?gradbuddy\.io\//.test(four?.link?.url ?? "") ? four.link.url : null;
  return (
    <section><h2>What you might need to borrow</h2>
      <p>This part is optional. GradBuddy estimates grants, loans and payments for one college.</p>
      <form className="loan" onSubmit={ask}>
        <div><label htmlFor="loan-college">College</label><select id="loan-college" value={id} onChange={(e) => { setId(Number(e.target.value)); setState({}); }}>
          {rows.map((c) => <option key={c.id} value={c.id}>{c.total?.short ?? c.name}</option>)}</select></div>
        <div><label htmlFor="income">Family income in a year</label><input id="income" inputMode="numeric" autoComplete="off" placeholder="60,000" value={income} onChange={(e) => setIncome(e.target.value)} aria-describedby="income-note" /></div>
        <button type="submit" className="btn" disabled={!ready || state.busy}>{state.busy ? "Asking GradBuddy…" : "Estimate"}</button>
      </form>
      <p className="hint" id="income-note">{profile.state ? "" : "Choose your state above first. "}Your income, state, college and major go straight from this page to GradBuddy, which says it doesn't keep them. Educred never sees or saves your income.</p>
      <div role="status">
        {state.error && <p className="warn">{state.error}</p>}
        {four && <div className="fact"><h3>{state.name}</h3><p><strong>{four.explanation?.title}</strong>{four.explanation?.lead}</p>
          {three?.explanation?.title && <p><strong>If your credit let you finish in three years</strong>{three.explanation.title} Check with the college first, because not every credit shortens a degree.</p>}
          <p>This is an estimate by GradBuddy at today's prices, not an offer from the college. {link && <Out href={link}>Open the full plan on GradBuddy</Out>}</p></div>}
      </div>
    </section>
  );
}
