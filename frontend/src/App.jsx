import { useEffect, useState } from "react";
import { get, useLoad } from "./api.js";
import { EMPTY, EXAMPLE, load, save } from "./profile.js";
import { readLink } from "./share.js";
import { Failed, Logo, Waiting } from "./ui.jsx";
import Compare from "./Compare.jsx";
import Cost from "./Cost.jsx";
import Home from "./Home.jsx";
import Journey from "./Journey.jsx";
import Plan from "./Plan.jsx";
import Proof from "./Proof.jsx";
import Questions from "./Questions.jsx";
import Summary from "./Summary.jsx";

const SCREENS = [
  ["plan", "Plan", Plan], ["proof", "Proof", Proof], ["cost", "Cost", Cost], ["journey", "My journey", Journey],
  ["compare", "Compare", Compare], ["summary", "Summary", Summary],
];

const place = () => window.location.hash.replace(/^#\/?/, "") || "home";
const SHARED = "educred-shared";   // a shared plan, kept until this tab closes

// A shared link looks like #/shared/<the plan>. Open it, then show a normal address.
function openShared() {
  const [, code] = place().split("shared/");
  try {
    if (code) sessionStorage.setItem(SHARED, code);
    const plan = readLink(code ?? sessionStorage.getItem(SHARED) ?? "");
    if (code) window.history.replaceState(null, "", !plan ? "#/home" : plan.lang === "es" ? "#/summary" : "#/plan");
    return plan;
  } catch {
    return code ? readLink(code) : null;   // private windows can block saving
  }
}
const forget = () => { try { sessionStorage.removeItem(SHARED); } catch { /* nothing was saved */ } };

export const go = (where) => { window.location.hash = `/${where}`; };

export default function App() {
  const [shared, setShared] = useState(openShared);
  const [where, setWhere] = useState(place);
  const [mine, setMine] = useState(load);
  const [example, setGuest] = useState(shared);   // an example or shared plan never touches the student's own answers
  const setExample = (next) => {
    if (typeof next !== "function") { setShared(null); forget(); }
    setGuest(next);
  };
  const catalog = useLoad((o) => get("/api/catalog", o), "catalog");

  useEffect(() => {
    const move = () => {
      if (place().startsWith("shared/")) { const plan = openShared(); setShared(plan); setGuest(plan); }
      setWhere(place()); window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", move);
    return () => window.removeEventListener("hashchange", move);
  }, []);
  useEffect(() => save(mine), [mine]);

  const answers = example ?? mine;
  const known = catalog.data?.families[answers.family];
  const profile = { ...answers, family: known ? answers.family : "general" };   // no major picked yet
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
        <aside className="notice" aria-label={shared ? "Shared plan" : "Example plan"}><span className="wrap">{shared ? "Someone shared this plan with you. Changes you make here aren't saved." : "This is an example: a ninth grader who wants to study computer science."}
          <button type="button" className="link" onClick={start}>Start my own plan</button></span></aside>
      )}
      <main id="main" tabIndex={-1} className="wrap page">
        <Screen profile={profile} change={change} catalog={catalog.data} />
      </main>
      <footer className="foot"><div className="wrap">
        <p>Educred is a student project, not a college adviser. Always confirm credit with the college before you decide.</p>
        <p>Your answers are saved only in this browser. To work out a plan, your class and college choices are sent to our server, which doesn't keep them. Family income on the Cost page goes only to GradBuddy.</p>
        {!example && <button type="button" className="link" onClick={startOver}>Clear my answers</button>}
      </div></footer>
    </>
  );
}
