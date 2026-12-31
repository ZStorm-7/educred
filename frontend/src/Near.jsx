import { useState } from "react";
import { post, useLoad } from "./api.js";
import { STATES, shortName } from "./profile.js";
import { nearbyQuery, stateOffers } from "./near.js";

const useNearby = (profile) => {
  const query = nearbyQuery(profile);
  return useLoad((o) => (query ? post("/api/nearby", query, o) : Promise.resolve(null)), JSON.stringify(query));
};

// The "where do you go to school?" question. The browser asks before it shares a location
export function Where({ profile, change, catalog }) {
  const [state, setState] = useState("");   // "", "asking", "denied" or "far"
  const found = useNearby(profile);
  const locate = () => {
    if (!navigator.geolocation) return setState("denied");
    setState("asking");
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      // One decimal place is about 7 miles: enough to find colleges, not to find a home
      const near = { lat: Math.round(coords.latitude * 10) / 10, lon: Math.round(coords.longitude * 10) / 10 };
      try {
        const reply = await post("/api/nearby", near);
        if (!reply.state) return setState("far");
        change({ near, state: reply.state });
        setState("");
      } catch {
        setState("denied");
      }
    }, () => setState("denied"), { timeout: 10000, maximumAge: 600000 });
  };
  return (
    <>
      <p className="lead">We'll suggest colleges near you and show the rules for your state. You can still pick any college in the US.</p>
      <button type="button" className="btn" onClick={locate} disabled={state === "asking"}>{state === "asking" ? "Finding you…" : "Use my location"}</button>
      <p className="hint">Your browser asks first. We round your location to about 7 miles, use it to find colleges, and don't save it on our server.</p>
      <p className="hint" role="status">{state === "denied" && "We couldn't get your location. Pick your state instead."}{state === "far" && "You seem to be far from any US college. Pick a state if you're moving to one."}</p>
      <div className="pick-state"><label htmlFor="where">{profile.near ? "Your state (change it if we guessed wrong)" : "Or pick your state"}</label>
        <select id="where" value={profile.state} onChange={(e) => change({ state: e.target.value, near: null })}>
          <option value="">Choose a state</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select></div>
      {profile.state && found.data && <div className="fact"><p><strong>What Educred has for {profile.state}</strong></p>
        <ul className="ticks">{stateOffers(profile.state, found.data.rules_in_state, catalog).map((line) => <li key={line}>{line}</li>)}</ul></div>}
    </>
  );
}

// Colleges near the student, to tap and add. "group" is where a tapped college goes
export function NearColleges({ profile, group, onPick }) {
  const found = useNearby(profile);
  if (!found.data) return found.error ? <p className="hint">Nearby colleges aren't loading right now.</p> : null;
  const mine = new Set(profile.colleges.map((c) => c.id));
  const lists = [["Near you, with credit rules on file", found.data.rules], ["Also near you", found.data.others]]
    .map(([title, list]) => [profile.near ? title : title.replace(/near you/i, (t) => `${t[0] === "N" ? "In" : "in"} ${profile.state}`), list.filter((c) => !mine.has(c.id))]);
  return (
    <div className="near">
      {lists.map(([title, list]) => list.length > 0 && <div key={title}><p><strong>{title}</strong></p>
        <div className="chips">{list.map((c) => (
          <button key={c.id} type="button" onClick={() => onPick(c)} aria-label={`Add ${c.name} as a ${group} college`}>
            {shortName(c.name)}{c.miles != null && <span> {c.miles} mi</span>}</button>))}</div></div>)}
    </div>
  );
}
