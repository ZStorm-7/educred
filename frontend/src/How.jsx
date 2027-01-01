import { Out } from "./ui.jsx";
import Faq from "./Faq.jsx";

const WORDS = [
  ["AP", "Advanced Placement. A college-level class in high school with an exam in May, scored 1 to 5."],
  ["IB Higher Level", "International Baccalaureate. A two-year class in grades 11 and 12, scored 1 to 7."],
  ["Dual Enrollment", "A real college class you take in high school. Your grade goes on a college transcript."],
  ["Credit", "What colleges count toward a degree. Most degrees need about 120 semester credits."],
  ["Elective credit", "Credit that counts toward the total but doesn't replace a class your major needs."],
  ["Semester and quarter", "Two ways to split a year. Three quarter credits are worth two semester credits."],
  ["Prerequisite", "A class you have to finish before another one."],
  ["Reach, target and safety", "Colleges that are hard, likely and very likely to admit you. A good list has all three."],
  ["GPA", "The average of your grades, often from 0 to 4."],
  ["Verified credit", "In Virginia, credit for a class where you also passed a state test."],
  ["FAFSA", "The form families fill out in grade 12 to get money for college."],
];

export default function How({ catalog, tab }) {
  const count = (key) => catalog.covered.reduce((sum, c) => sum + c[key], 0);
  const checked = count("verified");
  if (tab === "faq") return <div className="how"><Faq catalog={catalog} heading="h1" /></div>;
  return (
    <div className="how">
      <div className="page-head"><div><h1>How Educred works</h1>
        <p className="lead">What the planner does, how college credit works, and who made this.</p></div></div>

      <section><h2>How we pick your classes</h2>
        <ol className="numbered">
          <li><strong>We list what you can take.</strong> That depends on your school, your grade and your math class.</li>
          <li><strong>We give each class points.</strong> A class gets points for credit at your colleges and for fitting your major. It loses points for being heavy.</li>
          <li><strong>A solver finds the best mix.</strong> It follows your limits, puts classes in the right order, and never counts the same credit twice.</li>
          <li><strong>We test it.</strong> On hundreds of small made-up students, we compare the answer with trying every possible plan. They have to match.</li>
        </ol>
        <p className="hint">This is math, not AI. The same answers always give the same plan.</p></section>

      <section><h2>How credit rules work</h2>
        <div className="cards">
          <article className="card"><h3>Each college decides</h3><p>A 4 in AP Biology can be worth eight credits at one college and nothing at another.</p></article>
          <article className="card"><h3>Not all credit helps your major</h3><p>Elective credit adds to your total. Credit for a class your major needs can save you that class.</p></article>
          <article className="card"><h3>Credit has limits</h3><p>Some colleges cap it. AP and IB in the same subject usually count once.</p></article>
          <article className="card"><h3>Saving money takes a full semester</h3><p>Most full-time students pay the same for four classes or five. You save when you finish early.</p></article>
          <article className="card"><h3>Dual Enrollment depends on the state</h3><p>Virginia and Florida publish which classes transfer. We have those two so far.</p></article>
          <article className="card"><h3>Your school matters too</h3><p>For {catalog.virginia.districts.filter((d) => !d.countywide).reduce((n, d) => n + d.schools.length, 0)} Virginia high schools we know which classes they offer and in which grades. For {catalog.virginia.districts.filter((d) => d.countywide).length} more counties we have the county's list. Everyone else chooses.</p></article>
          <article className="card"><h3>Rules change</h3><p>Every rule shows its page and the day we read it. Check again before you send scores.</p></article>
        </div></section>

      <section><h2>Words to know</h2>
        <dl className="about words">{WORDS.map(([w, d]) => <div key={w}><dt>{w}</dt><dd>{d}</dd></div>)}</dl></section>

      <section><h2>What Educred doesn't do</h2>
        <ul className="dots"><li>It doesn't predict if you'll get in. No one can promise that.</li>
          <li>It doesn't replace your counselor. Bring them your <a href="#/summary">Summary</a>.</li>
          <li>It has credit rules for {catalog.covered.length} colleges, not all of them.</li>
          <li>{checked ? `A person has double-checked ${checked.toLocaleString()} of ${count("rules").toLocaleString()} rules so far.` : "AI collected the rules, and no person has double-checked them yet."} The <a href="#/proof">Credit rules</a> page marks each one.</li></ul></section>

      <section><h2>How we built this, and how we used AI</h2>
        <p>Two high school students made Educred as a student project. We chose the problem, what the planner should do and how the site should feel. Claude, an AI tool, wrote most of the code and collected the credit rules from college websites. The planner itself doesn't use AI.</p>
        <p className="gap"><Out href="https://github.com/ZStorm-7/educred/blob/main/AI_USAGE.md">Read our full AI log</Out> or <Out href="https://github.com/ZStorm-7/educred">see the code</Out>.</p></section>

      <section><h2>Tools we built with</h2>
        <ul className="dots">
          <li><Out href="https://gradbuddy.io">GradBuddy</Out>: loan and payment estimates on the College prices page.</li>
          <li><Out href="https://www.formaloo.com">Formaloo</Out>: our feedback form.</li>
          <li><Out href="https://www.firecrawl.dev">Firecrawl</Out>: a script that reads college pages again and lists course numbers that disappeared.</li>
          <li><Out href="https://n8n.io">n8n</Out>: a workflow for a monthly check that our rules still match.</li>
          <li><Out href="https://deployxa.online">Deployxa</Out>: hosting for the live site.</li>
        </ul></section>

      <section><h2>Use our data</h2>
        <p>Download every rule as a <a href="/api/rules.csv" download>spreadsheet (CSV)</a> or <a href="/api/rules.json" download="educred-credit-rules.json">JSON</a>. College numbers come from the <Out href="https://collegescorecard.ed.gov/">College Scorecard</Out>, careers from <Out href="https://www.onetcenter.org/database.html">O*NET</Out>, and loan estimates from <Out href="https://gradbuddy.io">GradBuddy</Out>.</p></section>
    </div>
  );
}
