import { EXAMPLE, shortName } from "./profile.js";
import { Logo, Out } from "./ui.jsx";
import { Schedule, usePlan } from "./Plan.jsx";

export default function Home({ catalog, started, onStart, onExample, onContinue }) {
  return (
    <>
      <header className="bar home-bar"><div className="wrap"><Logo />
        {started && <button type="button" className="btn soft" onClick={onContinue}>Open my plan</button>}</div></header>
      <main>
        <section className="hero"><div className="wrap">
          <div><h1>AP and IB class planner for high school students</h1>
            <p>Answer a few questions. See which classes fit your major, which colleges give credit for them, and what else to do before you apply.</p>
            <div className="btns"><button type="button" className="btn" onClick={onStart}>Start my plan</button>
              <button type="button" className="btn soft" onClick={onExample}>Try an example</button></div>
            <p className="small">Free, with no account. Takes about five minutes.</p></div>
          {catalog ? <Preview catalog={catalog} /> : <div className="preview" />}
        </div></section>

        <section className="wrap three">
          <h2>What you get</h2>
          <div>
            <article className="c-sky"><h3>A plan for each year</h3><p>It fits your school, your math level and your free time. It also says why each class is there and what's not so good about it.</p></article>
            <article className="c-pink"><h3>Credit at your colleges</h3><p>Compare your dream, reach, match and safety colleges. Then see what happens if you score one point lower.</p></article>
            <article className="c-butter"><h3>A list beyond classes</h3><p>Clubs, contests, volunteering and careers that match your major. See costs and pay too. No AP or IB at your school? You still get a plan.</p></article>
          </div>
        </section>

        <section className="wrap checked">
          <h2>Colleges with credit rules</h2>
          <p>Every rule links to an official page and shows the day we read it. You can add any of 2,649 US colleges, and we'll point you to the rules we don't have yet.</p>
          <ul>{(catalog?.covered ?? []).map((c) => <li key={c.id}><Out href={c.source_url}>{shortName(c.name)}</Out></li>)}</ul>
        </section>
      </main>
      <footer className="foot"><div className="wrap">
        <p>Educred is a student project for Cosmo Hacks 2026. It isn't a college adviser, so confirm credit with the college before you decide.</p>
        <p>College numbers: <Out href="https://collegescorecard.ed.gov/">College Scorecard</Out>. Careers: <Out href="https://www.onetcenter.org/database.html">O*NET 31.1 Database</Out> by the U.S. Department of Labor, Employment and Training Administration, used under the CC BY 4.0 license. AP is a trademark of the College Board, and IB of the International Baccalaureate Organization. Neither is involved in Educred.</p>
      </div></footer>
    </>
  );
}

// The real planner, run on the example student
function Preview({ catalog }) {
  const { data } = usePlan(EXAMPLE, catalog);
  return <div className="preview" role="img" aria-label="Example plan with classes for each grade">{data && <div aria-hidden="true"><Schedule plan={data} /></div>}</div>;
}
