import { useEffect, useState } from "react";
import { get, useLoad } from "./api.js";
import { EMPTY, EXAMPLE, load, save } from "./profile.js";
import { Failed, Logo, Waiting } from "./ui.jsx";
import Compare from "./Compare.jsx";
import Home from "./Home.jsx";
import Journey from "./Journey.jsx";
import Plan from "./Plan.jsx";
import Proof from "./Proof.jsx";
import Questions from "./Questions.jsx";
import Summary from "./Summary.jsx";

const SCREENS = [
  ["plan", "Plan", Plan], ["proof", "Proof", Proof], ["journey", "My journey", Journey],
  ["compare", "Compare", Compare], ["summary", "Summary", Summary],
];

const place = () => window.location.hash.replace(/^#\/?/, "") || "home";
export const go = (where) => { window.location.hash = `/${where}`; };

export default function App() {
  const [where, setWhere] = useState(place);
  const [mine, setMine] = useState(load);
  const [example, setExample] = useState(null);   // the example never touches the student's own answers
  const catalog = useLoad((o) => get("/api/catalog", o), "catalog");

  useEffect(() => {
    const move = () => { setWhere(place()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", move);
    return () => window.removeEventListener("hashchange", move);
  }, []);
  useEffect(() => save(mine), [mine]);

  const answers = example ?? mine;
  const profile = { ...answers, family: answers.family ?? "general" };   // no major picked yet
  const change = (changes) => (example
    ? setExample((old) => ({ ...old, ...changes }))
    : setMine((old) => ({ ...old, ...changes })));

  const screen = SCREENS.find(([id]) => id === where);
  const start = () => { setExample(null); go("questions"); };
  const showExample = () => { setExample(EXAMPLE); go("plan"); };
  const startOver = () => {
    if (window.confirm("Clear all your answers and start over?")) { setMine(EMPTY); setExample(null); go("questions"); }
  };

  useEffect(() => {
    document.title = screen ? `${screen[1]} | Educred` : "Educred: AP and IB class planner for high school students";
  }, [where]);

  if (where === "home" || (!screen && where !== "questions")) {
    return <Home catalog={catalog.data} started={mine.finished} onStart={start} onExample={showExample}
      onContinue={() => { setExample(null); go("plan"); }} />;
  }
  if (!catalog.data) {
    return <main className="wrap page">{catalog.error ? <Failed onRetry={catalog.retry} /> : <Waiting />}</main>;
  }
  if (where === "questions" || !profile.finished) {
    return <Questions profile={mine} change={(c) => setMine((old) => ({ ...old, ...c }))} catalog={catalog.data}
      onDone={() => { setMine((old) => ({ ...old, finished: true })); go("plan"); }} />;
  }

  const Screen = screen[2];
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main").focus(); }}>Skip to content</a>
      <header className="bar">
        <div className="wrap">
          <Logo />
          <nav aria-label="Main">
            {SCREENS.map(([id, label]) => (
              <a key={id} href={`#/${id}`} aria-current={id === where ? "page" : undefined}>{label}</a>
            ))}
          </nav>
          <a className="quiet" href="#/questions" onClick={() => setExample(null)}>{example ? "Start my plan" : "Edit answers"}</a>
        </div>
      </header>
      {example && (
        <aside className="notice" aria-label="Example plan"><span className="wrap">This is an example: a ninth grader who wants to study computer science.
          <button type="button" className="link" onClick={start}>Start my own plan</button></span></aside>
      )}
      <main id="main" tabIndex={-1} className="wrap page">
        <Screen profile={profile} change={change} catalog={catalog.data} />
      </main>
      <footer className="foot"><div className="wrap">
        <p>Educred is a student project, not a college adviser. Always confirm credit with the college before you decide.</p>
        <p>Your answers are saved only in this browser. To work out a plan, your class and college choices are sent to our server, which doesn't keep them.</p>
        {!example && <button type="button" className="link" onClick={startOver}>Clear my answers</button>}
      </div></footer>
    </>
  );
}
