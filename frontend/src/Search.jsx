import { useEffect, useId, useState } from "react";
import { get } from "./api.js";

// A search box with a list under it. Works with the mouse, touch, and arrow keys.
export default function Search({ label, placeholder, url, show, detail, onPick, nothing }) {
  const id = useId();
  const [typed, setTyped] = useState("");
  const [found, setFound] = useState([]);
  const [active, setActive] = useState(-1);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setMessage("");
    setActive(-1);
    if (typed.trim().length < 2) {
      setFound([]);
      return;
    }
    const stop = new AbortController();
    // Wait until the student pauses, so we don't search on every letter
    const timer = setTimeout(async () => {
      try {
        const list = await get(url + encodeURIComponent(typed), { signal: stop.signal });
        setFound(list);
        if (list.length === 0) setMessage(nothing);
      } catch (error) {
        if (error.name === "AbortError") return;
        setFound([]);
        setMessage("Search isn't working right now. Please try again.");
      }
    }, 180);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [typed]);

  function pick(item) {
    onPick(item);
    setTyped("");
    setFound([]);
  }

  function keys(event) {
    if (!found.length) return;
    if (event.key === "ArrowDown") setActive((active + 1) % found.length);
    else if (event.key === "ArrowUp") setActive((active - 1 + found.length) % found.length);
    else if (event.key === "Enter") pick(found[Math.max(active, 0)]);
    else if (event.key === "Escape") setFound([]);
    else return;
    event.preventDefault();
  }

  return (
    <div className="search">
      <label htmlFor={id}>{label}</label>
      <input id={id} value={typed} placeholder={placeholder} autoComplete="off" role="combobox"
        aria-expanded={found.length > 0} aria-controls={`${id}-list`} aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
        onChange={(e) => setTyped(e.target.value)} onKeyDown={keys} />
      {found.length > 0 && (
        <ul id={`${id}-list`} role="listbox" aria-label={label}>
          {found.map((item, i) => (
            <li key={item.id ?? item.cip} id={`${id}-${i}`} role="option" aria-selected={i === active}
              onClick={() => pick(item)}>
              <strong>{show(item)}</strong><span>{detail(item)}</span>
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="hint">{message}</p>
    </div>
  );
}
