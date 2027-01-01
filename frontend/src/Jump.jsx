import { useEffect, useState } from "react";
import { calm } from "./motion.js";

// On a long page, a row of buttons that jump to each part
export default function Jump({ where }) {
  const [parts, setParts] = useState([]);
  useEffect(() => {
    const main = document.getElementById("main");
    if (!main) return undefined;
    const look = () => {
      const found = [...main.querySelectorAll("section > h2, section > .split-head > h2")].filter((h) => h.offsetParent);
      setParts((old) => (old.length === found.length && old.every((h, i) => h === found[i]) ? old : found));
    };
    look();
    const watch = new MutationObserver(look);
    watch.observe(main, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, [where]);
  if (parts.length < 4) return null;
  const go = (h) => { h.tabIndex = -1; h.focus({ preventScroll: true }); h.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" }); };
  return (
    <nav className="jump no-print" aria-label="On this page"><span>Jump to</span>
      {parts.map((h, i) => <button key={i} type="button" onClick={() => go(h)}>{h.textContent}</button>)}</nav>
  );
}
