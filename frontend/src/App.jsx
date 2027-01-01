import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { GroupArt } from "./Art.jsx";
import Jump from "./Jump.jsx";
import Tour, { startTour } from "./Tour.jsx";
import { visit } from "./prefs.js";
import { calm } from "./motion.js";
import { countVisit } from "./analytics.js";
import { forgetPlans, get, useLoad } from "./api.js";
import { EMPTY, EXAMPLE, load, save } from "./profile.js";
import { readLink } from "./share.js";
import { Failed, Logo, Waiting } from "./ui.jsx";
import Calculator from "./Calculator.jsx";
import Compare from "./Compare.jsx";
import Cost from "./Cost.jsx";
import Home from "./Home.jsx";
import How from "./How.jsx";
import { Edge, Scenery, Sides } from "./Plants.jsx";
import { WORDS } from "./words.js";
import Menu, { SoundButton } from "./Menu.jsx";
import Journey from "./Journey.jsx";
import Plan from "./Plan.jsx";
import Proof from "./Proof.jsx";
import Questions from "./Questions.jsx";
import { GROUPS, findPage, groupHome, isOpen, nextPage } from "./nav.js";
import Summary from "./Summary.jsx";

const SCREENS = { plan: Plan, proof: Proof, cost: Cost, calculator: Calculator, journey: Journey, compare: Compare, summary: Summary, how: How };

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
      const show = () => { setWhere(place()); window.scrollTo(0, 0); };
      // Where the browser can, the old page fades into the new one
      if (document.startViewTransition && !calm()) document.startViewTransition(() => flushSync(show));
      else show();
    };
    window.addEventListener("hashchange", move);
    return () => window.removeEventListener("hashchange", move);
  }, []);
  useEffect(() => save(mine), [mine]);
  useEffect(() => countVisit(where), [where]);
  useEffect(() => visit(findPage(where)?.path), [where]);
  const [cleared, setCleared] = useState(null);   // the answers just cleared, so it can be undone
  useEffect(() => {   // on a phone the menu scrolls sideways, so bring the open page's tab into view
    for (const tab of document.querySelectorAll(".bar nav [aria-current], .subnav [aria-current]")) {
      tab.parentElement.scrollLeft = tab.offsetLeft - tab.parentElement.offsetLeft - (tab.parentElement.clientWidth - tab.offsetWidth) / 2;
    }
  });

  const answers = example ?? mine;
  const known = catalog.data?.families[answers.family];
  const profile = { ...answers, family: known ? answers.family : "general" };   // no major picked yet
  const change = (changes) => (example
    ? setExample((old) => ({ ...old, ...changes }))
    : setMine((old) => ({ ...old, ...changes })));

  const page = findPage(where);
  const [name, tab] = (page?.path ?? "").split("/");
  const start = () => { setExample(null); go("questions"); };
  const showExample = () => { setExample(EXAMPLE); go("plan"); };
  const showTour = () => { startTour(); showExample(); };
  const startOver = () => {
    if (window.confirm("Clear all your answers and start over?")) { setCleared(mine); forgetPlans(); setMine(EMPTY); setExample(null); go("home"); }
  };

  useEffect(() => {
    document.title = page ? `${page.label} | Educred` : "Educred: class planner for middle and high school students";
  }, [where]);

  const undo = cleared && <div className="undo" role="status"><span>Your answers were cleared.</span>
    <button type="button" className="btn small-btn" onClick={() => { setMine(cleared); setCleared(null); go("plan"); }}>Undo</button>
    <button type="button" className="btn soft small-btn" onClick={() => setCleared(null)}>Dismiss</button></div>;
  if (where === "home" || (!page && where !== "questions")) {
    return <>{undo}<Home catalog={catalog.data} started={mine.finished} onStart={start} onExample={showExample} onTour={showTour}
      onContinue={() => { setExample(null); go("plan"); }} /></>;
  }
  if (!catalog.data) {
    return <main className="wrap page">{catalog.error ? <Failed onRetry={catalog.retry} /> : <Waiting />}</main>;
  }
  if (where === "questions") {
    return <Questions profile={mine} change={(c) => setMine((old) => ({ ...old, ...c }))} catalog={catalog.data}
      onDone={() => { setMine((old) => ({ ...old, finished: true })); go("plan"); }} />;
  }

  const Screen = SCREENS[name];
  const es = profile.lang === "es" ? WORDS.es : null;   // the menus follow this; the summary pages are fully translated
  const needsAnswers = !profile.finished && !isOpen(page.path);
  const next = profile.finished ? nextPage(page.path) : null;
  const say = (id, label) => es?.nav[id] ?? label;
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main").focus(); }}>Skip to content</a>
      <header className="bar">
        <div className="wrap">
          <Logo />
          <nav aria-label="Main" lang={es ? "es" : undefined}>
            {GROUPS.map((group) => (
              <a key={group.id} href={`#/${groupHome(group, profile.finished)}`} aria-current={group === page.group ? "true" : undefined}>{say(group.id, group.label)}</a>
            ))}
          </nav>
          <div className="tools">
            <a className="btn soft small-btn quiet" href="#/questions" onClick={() => setExample(null)}>{example || !profile.finished ? es?.begin ?? "Start my plan" : es?.edit ?? "Edit answers"}</a>
            <SoundButton es={es} />
            <Menu lang={profile.lang} onLang={(lang) => change({ lang })} answered={profile.finished} colleges={profile.colleges.length} onEdit={() => setExample(null)} current={page.path} />
          </div>
        </div>
      </header>
      {page.group.pages.length > 1 && (
        <nav className="subnav" aria-label={`${page.group.label} pages`} lang={es ? "es" : undefined}><div className="wrap">
          {page.group.pages.map(([path, label]) => (
            <a key={path} href={`#/${path}`} aria-current={path === page.path ? "page" : undefined}>{say(path, label)}</a>
          ))}
        </div></nav>
      )}
      {example && (
        <aside className="notice" lang={es ? "es" : undefined} aria-label={shared ? "Shared plan" : "Example plan"}><span className="wrap">{shared ? es?.shared ?? "Someone shared this plan with you. Changes you make here aren't saved." : es?.example ?? "This is an example: a ninth grader who wants to study computer science."}
          <button type="button" className="link" onClick={start}>{es?.start ?? "Start my own plan"}</button></span></aside>
      )}
      <div className="vine no-print" aria-hidden="true" />
      <Scenery />
      <Sides quiet />
      <main id="main" key={name} tabIndex={-1} className="wrap page">
        {!needsAnswers && <GroupArt id={page.group.id} />}
        {!needsAnswers && <Jump where={page.path} />}
        {needsAnswers ? <NeedsAnswers label={page.label} onStart={start} onExample={() => setExample(EXAMPLE)} />
          : <Screen profile={profile} change={change} catalog={catalog.data} tab={tab} />}
        {next && <a className="next no-print" lang={es ? "es" : undefined} href={`#/${next.path}`}>
          <span><small>{es?.next ?? "Next"}</small><strong>{say(next.path, next.label)}</strong>{!es && <small>{next.about}</small>}</span><b aria-hidden="true">→</b></a>}
      </main>
      {example && !shared && <Tour />}
      <Edge />
      <footer className="foot" lang={es ? "es" : undefined}><div className="wrap">
        <p>{es?.about ?? "Educred is a free student project, not a college adviser. Always confirm credit with the college before you decide."} </p>
        <div className="foot-buttons"><a className="btn soft small-btn" href="#/how">{es?.how ?? "How it works"}</a>
          {catalog.data.feedback && <a className="btn soft small-btn" href={catalog.data.feedback} target="_blank" rel="noreferrer">{es?.feedback ?? "Tell us what you think"}<span className="sr"> (opens in a new tab)</span></a>}
          {!example && <button type="button" className="btn soft small-btn" onClick={startOver}>{es?.clear ?? "Clear my answers"}</button>}</div>
        <details className="privacy"><summary>{es ? "Privacidad: qué se guarda y qué se envía" : "Privacy: what we save and send"}</summary>
          <p>{es?.privacy ?? "Your answers are saved only in this browser, and in any link you choose to share. To work out a plan, your grade, class and college choices and any AP or IB scores are sent to our server, which doesn't keep them. Your state is sent to suggest colleges and for Dual Enrollment rules. If you search for colleges by test score, your SAT score (or the SAT match for your ACT score) is sent too. If you tap Use my location, a rounded location is sent to find colleges and isn't saved on our server. Family income on the College prices page goes only to GradBuddy. We count page visits with Umami, which uses no cookies. It gets the page name, your type of device and your country, not your answers."}</p></details>
      </div></footer>
    </>
  );
}

// A new visitor who taps a tab learns what it needs, and isn't dropped into the questions without warning
function NeedsAnswers({ label, onStart, onExample }) {
  return (
    <div className="empty">
      <h1>{label}: answer a few questions first</h1>
      <p>This page is built from your grade, school and colleges. It takes a few minutes, needs no account, and you can change your answers any time.</p>
      <div className="btns"><button type="button" className="btn" onClick={onStart}>Start my plan</button>
        <button type="button" className="btn soft" onClick={onExample}>See an example</button>
        <a className="btn soft" href="#/calculator">Use the calculator</a></div>
    </div>
  );
}
