import { useEffect, useRef, useState } from "react";
import { GROUPS } from "./nav.js";
import { play, setSound, soundOn } from "./sound.js";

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
export default function Menu({ es, answered, onEdit, current }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    box.current.showModal();
    const close = () => setOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, [open]);
  const say = (id, label) => es?.nav[id] ?? label;
  const title = es ? "Todas las páginas" : "All pages";
  return (
    <>
      <button type="button" className="btn small-btn menu-button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="currentColor">
          <path d="M9 9C4 9 1 6 1 1c5 0 8 3 8 8zM11 9c0-5 3-8 8-8 0 5-3 8-8 8zM9 11c0 5-3 8-8 8 0-5 3-8 8-8zM11 11c5 0 8 3 8 8-5 0-8-3-8-8z" />
        </svg>
        {title}
      </button>
      {open && (
        <dialog ref={box} className="menu" aria-label={title} onClose={() => setOpen(false)} onClick={(e) => (e.target === box.current || e.target.closest("a")) && setOpen(false)}>
          <div className="menu-body">
            <div className="menu-head"><h2>{title}</h2>
              <button type="button" className="close" onClick={() => setOpen(false)} aria-label={es ? "Cerrar" : "Close"}>×</button></div>
            <div className="menu-groups">
              {GROUPS.map((group) => (
                <section key={group.id} className={TINTS[group.id]}>
                  <h3>{say(group.id, group.label)}</h3>
                  <ul>{group.pages.map(([path, label, about]) => (
                    <li key={path}><a href={`#/${path}`} aria-current={path === current ? "page" : undefined}><strong>{say(path, label)}</strong>{!es && <span>{about}</span>}</a></li>
                  ))}</ul>
                </section>
              ))}
            </div>
            <div className="menu-foot">
              <a className="btn" href="#/questions" onClick={onEdit}>{answered ? es?.edit ?? "Edit my answers" : es?.begin ?? "Start my plan"}</a>
              <a className="btn soft" href="#/home">{es ? "Inicio" : "Home"}</a>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
