import { useEffect, useState } from "react";
import { countVisit } from "./analytics.js";
import { get, useLoad } from "./api.js";
import { EMPTY, EXAMPLE, load, save } from "./profile.js";
import { readLink } from "./share.js";
import { Failed, Logo, Out, Waiting } from "./ui.jsx";
import Calculator from "./Calculator.jsx";
import Compare from "./Compare.jsx";
import Cost from "./Cost.jsx";
import Home from "./Home.jsx";
import How from "./How.jsx";
import { Edge, Scenery, Sides } from "./Plants.jsx";
import { WORDS } from "./words.js";
import Journey from "./Journey.jsx";
import Plan from "./Plan.jsx";
import Proof from "./Proof.jsx";
import Questions from "./Questions.jsx";
import Summary from "./Summary.jsx";

const SCREENS = [
  ["plan", "Plan", Plan], ["proof", "Proof", Proof], ["cost", "Cost", Cost], ["calculator", "Calculator", Calculator], ["journey", "My journey", Journey],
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
  useEffect(() => countVisit(where), [where]);
  useEffect(() => {   // on a phone the menu scrolls sideways, so bring the open page's tab into view
    const tab = document.querySelector(".bar nav [aria-current]");
    if (tab) tab.parentElement.scrollLeft = tab.offsetLeft - tab.parentElement.offsetLeft - (tab.parentElement.clientWidth - tab.offsetWidth) / 2;
  });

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
    document.title = screen ? `${screen[1]} | Educred` : where === "how" ? "How it works | Educred" : "Educred: class planner for middle and high school students";
  }, [where]);

  if (where === "home" || (!screen && where !== "questions" && where !== "how")) {
    return <Home catalog={catalog.data} started={mine.finished} onStart={start} onExample={showExample}
      onContinue={() => { setExample(null); go("plan"); }} />;
  }
  if (!catalog.data) {
    return <main className="wrap page">{catalog.error ? <Failed onRetry={catalog.retry} /> : <Waiting />}</main>;
  }
  // The calculator works for a visitor who hasn't answered any questions
  if (where === "questions" || (!profile.finished && screen && where !== "calculator")) {
    return <Questions profile={mine} change={(c) => setMine((old) => ({ ...old, ...c }))} catalog={catalog.data}
      onDone={() => { setMine((old) => ({ ...old, finished: true })); go("plan"); }} />;
  }

  const Screen = screen?.[2] ?? How;
  const es = where === "summary" && profile.lang === "es" ? WORDS.es : null;   // the whole page is in Spanish then
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main").focus(); }}>Skip to content</a>
      <header className="bar">
        <div className="wrap">
          <Logo />
          <nav aria-label="Main" lang={es ? "es" : undefined}>
            {SCREENS.map(([id, label]) => (
              <a key={id} href={`#/${id}`} aria-current={id === where ? "page" : undefined}>{es?.nav[id] ?? label}</a>
            ))}
          </nav>
          <a className="quiet" href="#/questions" onClick={() => setExample(null)}>{example || !profile.finished ? es?.begin ?? "Start my plan" : es?.edit ?? "Edit answers"}</a>
        </div>
      </header>
      {example && (
        <aside className="notice" lang={es ? "es" : undefined} aria-label={shared ? "Shared plan" : "Example plan"}><span className="wrap">{shared ? es?.shared ?? "Someone shared this plan with you. Changes you make here aren't saved." : es?.example ?? "This is an example: a ninth grader who wants to study computer science."}
          <button type="button" className="link" onClick={start}>{es?.start ?? "Start my own plan"}</button></span></aside>
      )}
      <Scenery />
      <Sides quiet />
      <main id="main" key={where} tabIndex={-1} className="wrap page">
        <Screen profile={profile} change={change} catalog={catalog.data} />
      </main>
      <Edge />
      <footer className="foot" lang={es ? "es" : undefined}><div className="wrap">
        <p>{es?.about ?? "Educred is a student project, not a college adviser. Always confirm credit with the college before you decide."} <a href="#/how">{es?.how ?? "How it works"}</a></p>
        <p>{es?.privacy ?? "Your answers are saved only in this browser, and in any link you choose to share. To work out a plan, your grade, class and college choices and any AP or IB scores are sent to our server, which doesn't keep them. Your state is sent to suggest colleges and for Dual Enrollment rules. If you search for colleges by test score, your SAT score (or the SAT match for your ACT score) is sent too. If you tap Use my location, a rounded location is sent to find colleges and isn't saved on our server. Family income on the Cost page goes only to GradBuddy. We count page visits with Umami, which uses no cookies. It gets the page name, your type of device and your country, not your answers."}</p>
        {catalog.data.feedback && <p><Out href={catalog.data.feedback}>{es?.feedback ?? "Tell us what you think"}</Out></p>}
        {!example && <button type="button" className="link" onClick={startOver}>{es?.clear ?? "Clear my answers"}</button>}
      </div></footer>
    </>
  );
}
