import { useEffect, useRef, useState } from "react";

export const Logo = () => (
  <a className="logo" href="#/home"><img src="/favicon.svg" alt="" width="28" height="28" />Educred<span className="free-tag">Free</span></a>
);

// The free server falls asleep when nobody visits, so say so if it takes long
export function Waiting({ text = "Working on it" }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setSlow(true), 4000); return () => clearTimeout(t); }, []);
  return (
    <div className="loading">
      <p className="waiting" role="status">{text}…{slow && " The server may be waking up. This can take up to a minute."}</p>
      <div className="skeleton" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
    </div>
  );
}

export const Failed = ({ onRetry }) => (
  <div className="empty" role="alert">
    <h2>We couldn't reach the server</h2>
    <p>Your answers are safe. Check your internet connection, then try again.</p>
    <button type="button" className="btn" onClick={onRetry}>Try again</button>
  </div>
);

// Each school subject keeps one color on every screen
const COLORS = {
  "Math & computing": "sky", Science: "mint", English: "pink", "History & social science": "butter",
  Arts: "peach", "World languages": "lime", Capstone: "stone",
};
export const color = (subject) => `c-${COLORS[subject] ?? "stone"}`;

export const FIT = { core: "Part of your major", helpful: "Helps your major", other: "Extra credit" };

export function Sheet({ title, onClose, children }) {
  const box = useRef(null);
  useEffect(() => {
    const dialog = box.current;
    const opener = document.activeElement;
    dialog.showModal();
    return () => { dialog.close(); opener?.focus(); };   // go back to the class that was tapped
  }, []);
  return (
    <dialog ref={box} className="sheet" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => e.target === box.current && onClose()}>
      <div className="sheet-body">
        <button type="button" className="close" onClick={onClose} aria-label="Close">×</button>
        {children}
      </div>
    </dialog>
  );
}

export function Choices({ label, value, options, onChange }) {
  return (
    <div className="toggle" role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={String(id)} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}

export const Out = ({ href, children }) => (
  <a href={href} target="_blank" rel="noreferrer">{children}<span className="sr"> (opens in a new tab)</span></a>
);
