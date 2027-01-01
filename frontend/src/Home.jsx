import { useEffect, useRef } from "react";
import { EXAMPLE, shortName } from "./profile.js";
import { Logo, Out } from "./ui.jsx";
import { Schedule, usePlan } from "./Plan.jsx";
import { Edge, Scenery, Seeds, Sides } from "./Plants.jsx";
import { SplitText, calm, gsap } from "./motion.js";
import Growth from "./Growth.jsx";
import HeroSky from "./HeroSky.jsx";
import Menu, { SoundButton } from "./Menu.jsx";

export default function Home({ catalog, started, onStart, onExample, onContinue }) {
  return (
    <>
      <Scenery />
      <main>
        <Hero started={started} onStart={onStart} onExample={onExample} onContinue={onContinue} />

        <section className="wrap sample">
          <div className="sample-text"><h2>A real plan, made in about a second</h2>
            <p>This student is in ninth grade in Virginia and wants to study computer science. Every class has a reason, and every credit links to the college's own page.</p>
            <button type="button" className="btn soft" onClick={onExample}>Open this example</button></div>
          {catalog ? <Preview catalog={catalog} /> : <div className="preview" />}
        </section>

        <Growth />

        <section className="wrap three">
          <h2>What you get, all for free</h2>
          <div>
            <article className="c-sky"><h3>A plan for each year</h3><p>It fits your school, your math level and your free time. Try a class or leave one out, and see what changes.</p></article>
            <article className="c-peach"><h3>Credit at your colleges</h3><p>Compare your dream, reach, target and safety colleges. Then see what happens if you score one point lower.</p></article>
            <article className="c-butter"><h3>A list beyond classes</h3><p>Clubs, contests, projects, certificates and careers that match your major. No AP or IB at your school? You still get a plan.</p></article>
          </div>
        </section>

        <Covered list={catalog?.covered ?? []} />
      </main>
      <Edge />
      <footer className="foot"><div className="wrap">
        <p><strong>Educred is free.</strong> It is a student project. It isn't a college adviser, so confirm credit with the college before you decide. We count visits with Umami, without cookies.</p>
        <div className="foot-buttons"><a className="btn soft small-btn" href="#/how">How it works</a></div>
        <p>College numbers: <Out href="https://collegescorecard.ed.gov/">College Scorecard</Out>. Careers: <Out href="https://www.onetcenter.org/database.html">O*NET 31.1 Database</Out> by the U.S. Department of Labor, Employment and Training Administration, used under the CC BY 4.0 license. AP is a trademark of the College Board, and IB of the International Baccalaureate Organization. Neither is involved in Educred.</p>
      </div></footer>
    </>
  );
}

function Hero({ started, onStart, onExample, onContinue }) {
  const box = useRef(null);
  useEffect(() => {
    if (calm()) return undefined;
    const area = gsap.context((self) => {
      const title = SplitText.create(self.selector("h1"), { type: "words", mask: "words" });
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(self.selector(".halo"), { scale: .6, opacity: 0, duration: 1.4 }, 0)
        .from(title.words, { yPercent: 110, duration: .8, stagger: .06 }, .15)
        .from(self.selector(".rise"), { y: 22, opacity: 0, duration: .6, stagger: .09 }, .6);
    }, box);
    return () => area.revert();
  }, []);
  return (
    <section className="hero" ref={box}>
      <HeroSky />
      <Sides />
      <Seeds />
      <header className="wrap hero-bar"><Logo />
        <div className="tools">{started && <button type="button" className="btn soft small-btn quiet" onClick={onContinue}>Open my plan</button>}<SoundButton /><Menu answered={started} /></div></header>
      <div className="wrap hero-text">
        <p className="free-badge rise"><strong>100% free</strong> No account. No ads. No payments.</p>
        <h1>Plan your classes, from middle school to college</h1>
        <p className="rise">Answer a few questions. See which AP, IB and Dual Enrollment classes fit your major, and which colleges give credit for them.</p>
        <div className="btns rise"><button type="button" className="btn" onClick={onStart}>Start my plan</button>
          <button type="button" className="btn soft" onClick={onExample}>Try an example</button>
          <a className="btn soft" href="#/calculator">Open the calculator</a></div>
        <p className="small rise">For grades 6 to 12.</p>
      </div>
    </section>
  );
}

// Whole state systems share one group, so the list stays short
const GROUPS = [["University of California", /^uc/], ["California State University", /^csu/], ["Florida's public universities", /^florida/]];

function Covered({ list }) {
  const groups = GROUPS.map(([name, key]) => [name, list.filter((c) => key.test(c.key))]).filter(([, l]) => l.length);
  const rest = list.filter((c) => !GROUPS.some(([, key]) => key.test(c.key)));
  const item = (c) => <li key={c.id}><Out href={c.source_url}>{shortName(c.name)}</Out></li>;
  return (
    <section className="wrap checked">
      <h2>{list.length || "Many"} colleges with credit rules</h2>
      <p>Every rule links to an official page and shows the day we read it. You can add any of 2,649 US colleges, and we'll point you to the rules we don't have yet.</p>
      <ul>{rest.map(item)}</ul>
      {groups.map(([name, l]) => <details key={name}><summary>{name} ({l.length} campuses)</summary><ul>{l.map(item)}</ul></details>)}
    </section>
  );
}

// The real planner, run on the example student
function Preview({ catalog }) {
  const { data } = usePlan(EXAMPLE, catalog);
  return <div className="preview" role="img" aria-label="Example plan with classes for each grade">{data && <div aria-hidden="true"><Schedule plan={data} /></div>}</div>;
}
