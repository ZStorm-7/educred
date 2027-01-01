import { useState } from "react";
import { get, useLoad } from "./api.js";
import { amount, day, isGrade, scoreText, shortName } from "./profile.js";
import { Choices, Failed, Out, Waiting } from "./ui.jsx";
import { CREDIT_SEARCH, usePlan } from "./Plan.jsx";

// Opens a ready-made report on GitHub. The person reads it before sending.
function report(college, row, exam) {
  const score = row.kind === "none" ? "any score" : `a ${[...new Set(Object.values(row.exams))].join(" and ")}`;
  const title = `Check credit rule: ${college.short}, ${exam}, ${score}`;
  const body = `College: ${college.name}\nExam: ${exam}\nScore: ${score}\nWe show: ${row.credits} ${college.unit}, ${row.courses.map((c) => c.name).join(", ") || "nothing"}\nOfficial page: ${row.source_url}\n\nWhat does the college's page say?\n`;
  return `https://github.com/ZStorm-7/educred/issues/new?${new URLSearchParams({ title, body })}`;
}

// None of these but the first is a person's check, and the labels say so
const STATUS = { ai: "Matched to the page by AI", script: "Amount matched twice by computer" };

const needed = (r) => {
  const all = [...new Set(Object.entries(r.exams).map(([e, s]) => scoreText(e, s)))].join(" and ");
  return Object.keys(r.exams).some(isGrade) ? `Grade of ${all} or better` : `${all} or higher`;
};

export default function Proof({ profile, catalog }) {
  const mine = profile.colleges.filter((c) => catalog.covered.some((k) => k.id === c.id)).map((c) => c.id);
  const [id, setId] = useState(mine[0] ?? catalog.covered[0].id);
  const [all, setAll] = useState(false);
  const rules = useLoad((o) => get(`/api/credit/${id}`, o), String(id));
  const { data: plan } = usePlan(profile, catalog);

  const planned = new Set([...Object.keys(profile.taken), ...(plan ? [...plan.ib, ...plan.years.flatMap((y) => y.classes)].map((c) => c.id) : [])]);
  const names = Object.fromEntries(catalog.exams.map((e) => [e.id, `${e.program} ${e.name}`]));
  const college = rules.data;
  const rows = (college?.rows ?? []).filter((r) => all || (Object.keys(r.exams).some((e) => planned.has(e)) && (!r.state || r.state === profile.state)));
  const checked = college?.rows.filter((r) => r.verified).length;
  const twice = college?.rows.filter((r) => !r.verified && r.compared).length;

  return (
    <>
      <div className="page-head"><div><h1>Where the credit rules come from</h1>
        <p className="lead">Every rule was copied from the college's own page. Open the page and check it yourself.</p></div></div>
      <div className="controls">
        <div><label htmlFor="college">College</label>
          <select id="college" value={id} onChange={(e) => setId(Number(e.target.value))}>
            {mine.length > 0 && <optgroup label="Your colleges">{catalog.covered.filter((c) => mine.includes(c.id)).map((c) => <option key={c.id} value={c.id}>{shortName(c.name)}</option>)}</optgroup>}
            <optgroup label={mine.length ? "Other colleges" : "Colleges"}>{catalog.covered.filter((c) => !mine.includes(c.id)).map((c) => <option key={c.id} value={c.id}>{shortName(c.name)}</option>)}</optgroup>
          </select></div>
        <Choices label="Which rules" value={all} onChange={setAll} options={[[false, "My classes"], [true, "All rules"]]} />
      </div>
      {rules.error ? <Failed onRetry={rules.retry} /> : !college ? <Waiting text="Getting the rules" /> : <>
        <div className="fact">
          <p><strong><Out href={college.source_url}>{college.short}'s official page</Out></strong> Rules for: {college.policy_year}. We read it on {day(college.checked_on)}.</p>
          {college.note && <p>{college.note}</p>}
          {!college.has_ib && <p>We haven't collected this college's IB rules yet.</p>}
          <p><strong>How much has been checked:</strong> {checked} of {college.rows.length} rules by a person{twice > 0 && `, and ${twice} more matched a second time by a program or AI`}. Every rule links to its page, so confirm the ones you rely on.</p>
        </div>
        {rows.length === 0 ? <div className="empty"><h2>No rules match your classes</h2><p>This college doesn't list the classes in your plan.</p>
          <button type="button" className="btn" onClick={() => setAll(true)}>Show all rules</button></div> : (
          <table className="rules"><caption className="sr">Credit rules at {college.name}</caption>
            <thead><tr><th scope="col">Exam</th><th scope="col">Score</th><th scope="col">You get</th><th scope="col">Amount</th><th scope="col">Checked</th></tr></thead>
            <tbody>{rows.map((r, i) => (
              <tr key={i}>
                <th scope="row">{Object.keys(r.exams).map((e) => names[e]).join(" and ")}</th>
                <td data-label="Score">{r.kind === "none" ? "Any" : needed(r)}</td>
                <td data-label="You get">{r.kind === "none" ? "Nothing" : r.kind === "exempt" ? `Skip ${r.courses.map((c) => c.name).join(", ")}`
                  : r.courses.map((c) => c.name).join(", ")}{r.kind === "credit" && r.courses.every((c) => c.elective) && " (elective)"}{r.note && <small>{r.note}</small>}{r.state && <small>For classes taken in {r.state === "VA" ? "Virginia" : "Florida"}</small>}</td>
                <td data-label="Amount">{r.kind === "credit" ? amount(r.credits, college.unit) : "No credit"}</td>
                <td data-label="Checked"><Out href={r.source_url}>{r.checked_on}</Out>
                  <small className={`check-chip ${r.verified ? "person" : r.compared ? "twice" : "waiting"}`}>{r.verified ? "Checked by a person" : STATUS[r.compared] ?? "Waiting for a person"}</small>
                  <a className="report" href={report(college, r, Object.keys(r.exams).map((e) => names[e]).join(" and "))} target="_blank" rel="noreferrer">Report a mistake<span className="sr"> in this rule (opens in a new tab)</span></a></td>
              </tr>))}</tbody></table>
        )}
        <p className="hint">Reporting a mistake opens GitHub, which needs a free account. </p>
        <p className="hint">Want all the rules? Download them as a <a href="/api/rules.csv" download>spreadsheet (CSV)</a> or <a href="/api/rules.json" download="educred-credit-rules.json">JSON</a>. You can reuse them if you link to Educred.</p>
        <p className="hint">Looking for another college? Try the <Out href={CREDIT_SEARCH}>College Board credit search</Out>.</p>
      </>}
    </>
  );
}
