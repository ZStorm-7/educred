import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { calm } from "./motion.js";

// On a long page, a row of buttons that jump to each part
export default function Jump({ where }) {
  const [parts, setParts] = useState([]);
  const [slot, setSlot] = useState(null);
  useEffect(() => {
    const main = document.getElementById("main");
    if (!main) return undefined;
    const look = () => {
      // a spot of its own right under the page title
      const head = main.querySelector(".page-head");
      if (head && head.nextElementSibling?.className !== "jump-slot") {
        const made = document.createElement("div");
        made.className = "jump-slot";
        head.after(made);
        setSlot(made);
      }
      const found = [...main.querySelectorAll("section > h2, section > .split-head > h2")].filter((h) => h.offsetParent);
      setParts((old) => (old.length === found.length && old.every((h, i) => h === found[i]) ? old : found));
    };
    look();
    const watch = new MutationObserver(look);
    watch.observe(main, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, [where]);
  if (parts.length < 4 || !slot?.isConnected) return null;
  const go = (h) => { h.tabIndex = -1; h.focus({ preventScroll: true }); h.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" }); };
  return createPortal(
    <nav className="jump no-print" aria-label="On this page"><span>Jump to</span>
      {parts.map((h, i) => <button key={i} type="button" onClick={() => go(h)}>{h.textContent}</button>)}</nav>,
    slot,
  );
}
