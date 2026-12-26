import { useState } from "react";
import { post, useLoad } from "./api.js";
import { number, question, shortName } from "./profile.js";
import { Choices, FIT, Failed, Out, Sheet, Waiting, color } from "./ui.jsx";

export const usePlan = (profile, catalog, changes) => {
  const body = question(profile, catalog, changes);
  return useLoad((o) => post("/api/plan", body, o), JSON.stringify(body));
};

export const CREDIT_SEARCH = "https://apstudents.collegeboard.org/getting-credit-placement/search-policies";

export default function Plan({ profile, change, catalog }) {
  const { data: plan, error, busy, retry } = usePlan(profile, catalog);
  const [open, setOpen] = useState(null);
  if (error) return <Failed onRetry={retry} />;
  if (!plan) return <Waiting text="Trying every mix of classes" />;

  const cards = [...plan.ib, ...plan.years.flatMap((y) => y.classes)];
  const card = cards.find((c) => c.id === open);
  const missing = profile.colleges.filter((c) => !plan.totals.some((t) => t.id === c.id));
  const neither = profile.program === "neither";

  return (
    <div className={busy ? "busy" : ""} aria-busy={busy}>
      <div className="page-head">
        <div>
          <h1>Your class plan</h1>
          <p className="lead">For {profile.major?.title ?? plan.family.name}. {neither
            ? "Your school doesn't offer AP or IB, so this plan uses other classes that get you ready for college."
            : "Tap a class to see the good, the bad and what each college gives you."}</p>
        </div>
        {!neither && plan.totals.length > 1 && (
          <Choices label="Aim of the plan" value={profile.priority ?? "best"} onChange={(priority) => change({ priority })}
            options={[["best", "Best overall"], ["safe", "Good everywhere"]]} />
        )}
      </div>

      {!neither && (cards.length > 0 ? <Schedule plan={plan} onOpen={setOpen} /> : (
        <div className="empty"><h2>No advanced classes fit yet</h2>
          <p>Try adding more classes your school offers, or a higher limit per year.</p>
          <a className="btn" href="#/questions">Edit my answers</a></div>
      ))}

      {!neither && plan.totals.length > 0 && cards.length + Object.keys(profile.taken).length > 0 && <Totals plan={plan} />}

      {missing.length > 0 && (
        <section><h2>Colleges we can't check yet</h2>
          <p>We don't have credit rules for {missing.map((c) => shortName(c.name)).join(", ")}. Look them up on the{" "}
            <Out href={CREDIT_SEARCH}>College Board credit search</Out> before you decide.</p></section>
      )}

      <section><h2>{neither ? "Classes to look for at your school" : "Other classes that help"}</h2>
        <ul className="ticks">{plan.family.classes.map((c) => <li key={c}>{c}</li>)}</ul>
        <p className="hint">{neither ? "Ask your counselor about honors versions. " : "These don't need AP or IB. "}This list is our own advice, not a college rule.</p>
      </section>

      {plan.next_best.length > 0 && (
        <section><h2>Good classes that didn't fit</h2>
          <ul className="plain">{plan.next_best.map((e) => <li key={e.id}><strong>{e.program} {e.name}</strong> {e.why}</li>)}</ul></section>
      )}

      {card && <ClassSheet card={card} profile={profile} change={change} catalog={catalog} onClose={() => setOpen(null)} />}
    </div>
  );
}

export function Schedule({ plan, onOpen }) {
  const Tile = onOpen ? "button" : "div";
  const tile = (c) => (
    <Tile key={c.id} {...(onOpen && { type: "button", onClick: () => onOpen(c.id) })} className={`tile ${color(c.subject)}`}>
      <strong>{c.program} {c.name}</strong><span>{FIT[c.fit]}</span>
    </Tile>
  );
  return (
    <>
      {plan.ib.length > 0 && <div className="ib"><h2>Grades 11 and 12: IB Higher Level</h2><div className="ib-tiles">{plan.ib.map(tile)}</div></div>}
      {(plan.ib.length === 0 || plan.years.some((y) => y.classes.length > 0)) && (
        <div className="schedule" style={{ "--years": plan.years.length }}>
          {plan.years.map((y) => (
            <div key={y.grade} className="year"><h2>Grade {y.grade}</h2>
              {y.classes.map(tile)}
              {y.classes.length === 0 && <p className="hint">No advanced class needed. A good year for honors classes and activities.</p>}
              {y.warning && <p className="warn">{y.warning}</p>}</div>
          ))}
        </div>
      )}
    </>
  );
}

function Totals({ plan }) {
  const [low, setLow] = useState(false);
  const most = Math.max(...plan.totals.map((t) => t.semester), 15);
  return (
    <section>
      <div className="split-head"><h2>Credit at your colleges</h2>
        <Choices label="Scores" value={low} onChange={setLow} options={[[false, "Scores you expect"], [true, "One point lower"]]} /></div>
      <ul className="bars">
        {plan.totals.map((t) => {
          const now = low ? t.low_semester : t.semester;
          const lost = t.semester - t.low_semester;
          return (
            <li key={t.id}>
              <strong>{t.short}</strong>
              <span className="track" aria-hidden="true"><span style={{ width: `${(now / most) * 100}%` }} />
                {low && lost > 0 && <i style={{ width: `${(lost / most) * 100}%` }} />}</span>
              <span className="amount">{number(now)} credits
                <small>{low ? (lost > 0 ? `${number(lost)} fewer than you expect` : "No change")
                  : t.credits === 0 ? "None of these classes earn credit here" : `${number(t.useful)} fit your major`}</small></span>
            </li>
          );
        })}
      </ul>
      <p className="hint">Shown as semester credits, so colleges can be compared. A full semester is about 15.
        We convert units at MIT, Carnegie Mellon, Stanford and Penn, so those are close estimates.
        "Fit your major" is our estimate, because each department makes the final decision. <a href="#/proof">See every rule</a></p>
    </section>
  );
}

function ClassSheet({ card, profile, change, catalog, onClose }) {
  const guess = card.guess;
  const ib = card.program === "IB";
  const setGuess = (n) => change({ scores: { ...profile.scores, [card.id]: n } });
  return (
    <Sheet title={card.name} onClose={onClose}>
      <h2>{card.program} {card.name}</h2>
      <p className="lead">{card.about} {card.why}</p>
      <div className="split">
        <div className="good"><h3>Good</h3><ul>{card.good.map((g) => <li key={g}>{g}</li>)}</ul></div>
        <div className="bad"><h3>Not so good</h3>{card.bad.length ? <ul>{card.bad.map((g) => <li key={g}>{g}</li>)}</ul> : <p>Nothing big to worry about.</p>}</div>
      </div>
      <p className="hint">How heavy a class is and how it fits your major are our own advice. Credit rules and exam results link to their sources.</p>
      <h3>What score do you expect?</h3>
      <Choices label="Expected score" value={guess} onChange={setGuess} options={[3, 4, 5].map((n) => [n, String(ib ? n + 2 : n)])} />
      <p className="hint">Your plan updates when you change this, and a class can move or drop out.
        {card.four_up && <> In {catalog.score_year}, {card.four_up}% of students scored 4 or 5. <Out href={catalog.scores_url}>College Board scores</Out></>}</p>
      {card.colleges.length > 0 && <><h3>What each college gives you</h3>
        <ul className="gives">{card.colleges.map((c) => (
          <li key={c.id}><strong>{c.short}</strong>
            <span>{c.kind === "credit" ? `${number(c.credits)} ${c.unit}: ${c.courses.join(", ")}${c.elective ? " (elective)" : ""}`
              : c.kind === "exempt" ? `Lets you skip ${c.courses.join(", ")}. No credits` : c.text}
              {c.note && <small>{c.note}</small>}</span>
            <Out href={c.source_url}>Official page</Out></li>))}</ul></>}
    </Sheet>
  );
}
