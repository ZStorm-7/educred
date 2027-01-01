import { useState } from "react";
import { day, shortName } from "./profile.js";
import { FILTERS, findColleges } from "./collegeList.js";

const FIRST = 12;

// The colleges we have credit rules for: search, filter, and one tidy card each
export default function CoveredColleges({ list }) {
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all");
  const [all, setAll] = useState(false);
  const found = findColleges(list, text, filter);
  const shown = all || text ? found : found.slice(0, FIRST);
  return (
    <section className="wrap checked" aria-labelledby="covered-title">
      <h2 id="covered-title">{list.length || "Many"} colleges with credit rules</h2>
      <p>Each one links to an official page. Don't see yours? You can still add any of 2,649 US colleges to your plan.</p>
      <div className="finder">
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} aria-label="Search these colleges" placeholder="College name or state" />
        <div className="chips" role="group" aria-label="Show">
          {FILTERS.map(([id, label, fits]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => { setFilter(id); setAll(false); }}>{label} <span>{list.filter(fits).length}</span></button>)}
        </div>
      </div>
      <p className="hint" role="status">{found.length === 0 ? "No match. Try fewer letters, or another filter." : `Showing ${shown.length} of ${found.length}`}</p>
      <ul className="college-cards">
        {shown.map((c) => (
          <li key={c.id}>
            <span className="state" aria-hidden="true">{c.state}</span>
            <h3>{shortName(c.name)}</h3>
            <p>{c.rules} credit rules{c.has_ib ? ", AP and IB" : ""}</p>
            <p className="small">{c.verified ? `A person checked ${c.verified} of ${c.rules}` : `Read ${day(c.checked_on, "en-US", "short")}. Not yet checked by a person`}</p>
            <a className="btn soft small-btn" href={c.source_url} target="_blank" rel="noreferrer">Official page<span className="sr"> for {shortName(c.name)} (opens in a new tab)</span></a>
          </li>
        ))}
      </ul>
      {!text && found.length > FIRST && <button type="button" className="btn soft" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${found.length}`}</button>}
    </section>
  );
}
