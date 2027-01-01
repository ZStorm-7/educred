import { useEffect, useRef, useState } from "react";
import { GROUPS } from "./nav.js";
import { play, setSound, soundOn } from "./sound.js";
import { prefs, setPref, visited } from "./prefs.js";
import { matches } from "./extras.js";
import { WORDS } from "./words.js";

const TINTS = { mine: "c-mint", money: "c-butter", next: "c-sky", help: "c-peach" };

export function SoundButton({ es }) {
  const [on, setOn] = useState(soundOn);
  const toggle = () => { setSound(!on); setOn(!on); if (!on) play("cheer"); };
  return (
    <button type="button" data-quiet className="btn soft small-btn icon-btn" aria-pressed={on} onClick={toggle} aria-label={es ? "Sonidos" : "Sounds"} title={es ? "Sonidos" : on ? "Sounds are on" : "Sounds are off"}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9h4l5-4v14l-5-4H4z" />{on ? <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
      </svg>
    </button>
  );
}

// Every page in one place, sorted by what it's for
export default function Menu({ lang = "en", onLang, answered, colleges = 0, onEdit, current }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [mine, setMine] = useState(prefs);
  const box = useRef(null);
  const es = lang === "es" ? WORDS.es : null;
  useEffect(() => {
    if (!open) return undefined;
    box.current.showModal();
    const close = () => setOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, [open]);
  const say = (id, label) => es?.nav[id] ?? label;
  const about = (path, english) => (es ? es.menu.about[path] : english);
  const title = es ? es.menu.title : "All pages";
  const flip = (name) => { setPref(name, !mine[name]); setMine(prefs()); };
  const seen = visited();
  const steps = [["questions", es?.menu.steps[0] ?? "Answer the questions", answered], ["plan", es?.menu.steps[1] ?? "See your classes", answered && seen.includes("plan")],
    ["plan/colleges", es?.menu.steps[2] ?? "Add your colleges", colleges > 0], ["summary", es?.menu.steps[3] ?? "Open your summary", answered && seen.includes("summary")]];
  const groups = GROUPS.map((g) => ({ ...g, pages: g.pages.filter(([path, label, english]) => !text || matches(text, say(path, label), about(path, english))) })).filter((g) => g.pages.length);
  return (
    <>
      <button type="button" className="btn small-btn menu-button" aria-haspopup="dialog" lang={es ? "es" : undefined} onClick={() => { setText(""); setOpen(true); }}>
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="currentColor">
          <path d="M9 9C4 9 1 6 1 1c5 0 8 3 8 8zM11 9c0-5 3-8 8-8 0 5-3 8-8 8zM9 11c0 5-3 8-8 8 0-5 3-8 8-8zM11 11c5 0 8 3 8 8-5 0-8-3-8-8z" />
        </svg>
        {title}
      </button>
      {open && (
        <dialog ref={box} className="menu" lang={es ? "es" : undefined} aria-label={title} onClose={() => setOpen(false)} onClick={(e) => (e.target === box.current || e.target.closest("a")) && setOpen(false)}>
          <div className="menu-body">
            <div className="menu-head"><h2>{title}</h2>
              <button type="button" className="close" onClick={() => setOpen(false)} aria-label={es ? "Cerrar" : "Close"}>×</button></div>
            <input className="menu-search" type="search" value={text} onChange={(e) => setText(e.target.value)} aria-label={es?.menu.search ?? "Search pages"} placeholder={es?.menu.search ?? "Search pages"} />
            {!text && <ol className="menu-steps">{steps.map(([path, label, done]) => (
              <li key={path}><a href={`#/${path}`} className={done ? "done" : ""}><b aria-hidden="true">{done ? "✓" : ""}</b>{label}<span className="sr">{done ? " (done)" : ""}</span></a></li>
            ))}</ol>}
            {groups.length === 0 && <p role="status">{es?.menu.none ?? "No page matches. Try a shorter word."}</p>}
            <div className="menu-groups">
              {groups.map((group) => (
                <section key={group.id} className={TINTS[group.id]}>
                  <h3>{say(group.id, group.label)}</h3>
                  <ul>{group.pages.map(([path, label, english]) => (
                    <li key={path}><a href={`#/${path}`} aria-current={path === current ? "page" : undefined}><strong>{say(path, label)}</strong><span>{about(path, english)}</span></a></li>
                  ))}</ul>
                </section>
              ))}
            </div>
            <div className="menu-foot">
              <a className="btn" href="#/questions" onClick={onEdit}>{answered ? es?.edit ?? "Edit my answers" : es?.begin ?? "Start my plan"}</a>
              <a className="btn soft" href="#/home">{es ? "Inicio" : "Home"}</a>
              <button type="button" className="btn soft" aria-pressed={!!mine.evening} onClick={() => flip("evening")}>{es?.menu.evening ?? "Evening colors"}</button>
              <button type="button" className="btn soft" aria-pressed={!!mine.large} onClick={() => flip("large")}>{es?.menu.large ?? "Larger text"}</button>
              {onLang && <button type="button" className="btn soft" lang={es ? "en" : "es"} onClick={() => onLang(es ? "en" : "es")}>{es ? "English" : "Español"}</button>}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
