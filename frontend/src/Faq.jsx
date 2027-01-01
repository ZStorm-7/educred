// The questions people ask most
export default function Faq({ catalog, heading: Heading = "h2" }) {
  const covered = catalog?.covered ?? [];
  const sum = (key) => covered.reduce((n, c) => n + c[key], 0);
  const checked = sum("verified");
  const QUESTIONS = [
    ["Is Educred really free?", <>Yes. It's a student project with no account, no ads and no payments.</>],
    ["Do you keep my answers?", <>They're saved in your browser. To make a plan, your grade, class and college choices and any scores are sent to our server, which doesn't keep them. A link you share holds your answers, so share it with care. We count page visits without cookies.</>],
    ["What are AP, IB and Dual Enrollment?", <>College-level classes you take in high school. AP and IB end in exams. Dual Enrollment is a real college class.</>],
    ["Will a college definitely give me this credit?", <>No one here can promise that. Colleges change their rules. {checked ? `A person has checked ${checked} of our ${sum("rules")} rules.` : "AI collected our rules, and no person has checked them yet."} Open the official page and confirm before you decide.</>],
    ["My college isn't on your list. What now?", <>You can still add it. We'll plan your classes and point you to the College Board's credit search for its rules.</>],
    ["My school has no AP or IB. Can I still use it?", <>Yes. You'll get a plan with what your school does offer, plus activities and careers.</>],
    ["I'm in middle school. Is this for me?", <>Yes, grades 6 to 8 get a shorter set of questions and a road to high school.</>],
    ["Does Educred use AI?", <>The planner doesn't. It's math, so the same answers give the same plan. AI helped write the code and collect the rules.</>],
    ["Can I see how it works without typing anything?", <>Yes. Tap "Take the 1-minute tour" at the top of the home page.</>],
    ["Can it help with paying for college?", <>The Money tab shows yearly prices, what credit could be worth, and an optional loan estimate from GradBuddy.</>],
    ["Can it tell me if I'll get in?", <>No. Nothing can promise that. It shows published numbers so your list can be balanced.</>],
    ["Is there a Spanish version?", <>The summary, the family view and the menus are in Spanish. Most other pages are in English for now.</>],
    ["I found a mistake. How do I tell you?", catalog?.feedback ? <>Please <a href={catalog.feedback} target="_blank" rel="noreferrer">tell us here<span className="sr"> (opens in a new tab)</span></a>, with the college and class.</> : <>Please use the feedback link at the bottom of any plan page.</>],
  ];
  return (
    <section className="faq">
      <Heading>Questions?</Heading>
      <div>{QUESTIONS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
    </section>
  );
}
