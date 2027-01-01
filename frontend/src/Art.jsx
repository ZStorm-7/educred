import { useEffect, useRef, useState } from "react";
import { calm } from "./motion.js";

const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
const ART = {
  mine: <><path d="M32 54V30" /><path d="M32 34C30 22 20 18 10 20c2 10 11 15 22 14zM32 30c2-12 12-17 22-15-2 11-11 16-22 15z" fill="#9fc184" /><path d="M14 56h36" /></>,
  money: <><path d="M18 22h28v28q0 6-6 6H24q-6 0-6-6zM21 16h22v6H21z" /><circle cx="27" cy="46" r="5" fill="#efd47d" /><circle cx="38" cy="45" r="5" fill="#efd47d" /><circle cx="32" cy="36" r="5" fill="#efd47d" /></>,
  next: <><path d="M12 56C40 48 10 36 34 28s16-14 18-18" strokeDasharray="5 6" /><path d="M52 10v16M52 10l-14 5 14 5" fill="#eab7a8" /></>,
  help: <><path d="M20 28h22v26H20zM42 36l14-10M52 22l8 8M24 28q7-16 14 0" fill="#a9cbd2" /><path d="M55 38v3M60 34v3" /></>,
};
export const GroupArt = ({ id }) => <svg className="group-art no-print" viewBox="0 0 64 64" width="72" height="72" aria-hidden="true" {...line}>{ART[id]}</svg>;

// One hand-drawn mark for each school subject
const ICONS = {
  "Math & computing": <path d="M4 7h7M7.500 3.500v7M13 7h7M5 14l6 6M11 14l-6 6M13 17h7" />,
  Science: <path d="M9 3h6M10 3v7L4 20h16l-6-10V3M7 15h10" />,
  English: <path d="M3 5c4-2 7-1 9 1 2-2 5-3 9-1v14c-4-2-7-1-9 1-2-2-5-3-9-1zM12 6v14" />,
  "History & social science": <path d="M3 9l9-5 9 5zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18" />,
  Arts: <path d="M12 3a9 9 0 100 18c3 0-1-4 3-5s6 0 6-4c0-5-4-9-9-9zM7.500 11h.01M11 7h.01M16 8h.01" />,
  "World languages": <path d="M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />,
};
export const SubjectIcon = ({ subject }) => <svg className="subject" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" {...line} strokeWidth="1.6">{ICONS[subject] ?? <path d="M12 3l3 6 6 1-4.500 4 1 7-5.500-3-5.500 3 1-7L3 10l6-1z" />}</svg>;

// A number that counts up when it appears or changes
export function CountUp({ to, format = (n) => Math.round(n) }) {
  const [shown, setShown] = useState(to);
  const from = useRef(0);
  useEffect(() => {
    if (calm()) { setShown(to); return undefined; }
    const start = from.current, began = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const part = Math.min(1, (now - began) / 900);
      const value = part === 1 ? to : start + (to - start) * (1 - (1 - part) ** 3);
      from.current = value;
      setShown(value);
      if (part < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <><span aria-hidden="true">{format(shown)}</span><span className="sr">{format(to)}</span></>;
}

export function WateringCan({ part }) {
  return (
    <svg className="can" viewBox="0 0 70 50" width="70" height="50" aria-hidden="true">
      <clipPath id="can-body"><path d="M14 14h30v32H14z" /></clipPath>
      <rect className="water" clipPath="url(#can-body)" x="14" y="14" width="30" height="32" style={{ transform: `scaleY(${part})` }} />
      <path d="M14 14h30v32H14zM44 26l18-14M58 8l8 8M20 14q9-18 18 0" {...line} />
    </svg>
  );
}

export const Bee = () => (
  <svg className="bee" viewBox="0 0 34 26" width="34" height="26" aria-hidden="true">
    <ellipse className="wing" cx="14" cy="7" rx="6" ry="7" /><ellipse className="wing" cx="22" cy="7" rx="5" ry="6" />
    <ellipse cx="18" cy="17" rx="11" ry="8" fill="#efc54f" stroke="#33472d" strokeWidth="1.500" />
    <path d="M15 10v14M21 10v14" stroke="#33472d" strokeWidth="3" /><circle cx="26" cy="15" r="1.500" fill="#33472d" />
  </svg>
);
