import { useEffect, useRef, useState } from "react";
import { get, useLoad } from "./api.js";
import { percent, shortName } from "./profile.js";
import Search from "./Search.jsx";
import { Logo } from "./ui.jsx";

const STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");
const LANGUAGES = [["spanlang", "Spanish"], ["french", "French"], ["german", "German"], ["latin", "Latin"],
  ["chinese", "Chinese"], ["japanese", "Japanese"], ["italian", "Italian"], ["", "None of these"]];
const GROUPS = [
  ["reach", "Reach", "Hard to get into, but worth a try"],
  ["match", "Match", "Your grades are close to their usual students"],
  ["safety", "Safety", "You're likely to get in and would be happy there"],
];

export default function Questions({ profile, change, catalog, onDone }) {
  const advanced = profile.program !== "neither";
  const steps = [
    ["grade", "What grade are you in?", Pick, {
      options: [[8, "8th grade"], [9, "9th grade"], [10, "10th grade"], [11, "11th grade"], [12, "12th grade"]] }],
    ["program", "Which advanced classes does your school offer?", Pick, {
      options: [["ap", "AP"], ["ib", "IB"], ["both", "Both AP and IB"], ["neither", "Neither one"]],
      hint: "Not sure? Your school's course catalog lists them." }],
    ["major", "What do you want to study?", Major],
    ["dream", "What's your dream college?", Dream],
    ["others", "Which other colleges are you thinking about?", Others],
    profile.colleges.length > 1 && ["rank", "Put your colleges in order", Rank],
    advanced && ["offered", "Which of these can you take?", Offered],
    advanced && ["taken", "Which exams have you already taken?", Taken],
    ["math", "What math class are you in now?", Pick, {
      options: [["algebra1", "Algebra 1 or lower"], ["geometry", "Geometry"], ["algebra2", "Algebra 2"],
        ["precalc", "Precalculus"], ["calculus", "Calculus or higher"]],
      hint: "This tells us when calculus and physics can fit." }],
    advanced && ["language", "Which language are you studying?", Pick, { options: LANGUAGES,
      hint: "Language exams make sense after about four years of classes." }],
    advanced && ["limit", "How many advanced classes can you take in one year?", Pick, {
      options: [[1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"], [6, "6"]],
      hint: "Some schools set a limit. If yours doesn't, choose what feels right to you." }],
    advanced && ["time", "How busy are you after school?", Pick, {
      options: [["little", "Very busy: a job, a sport or family care"], ["some", "Somewhat busy"], ["lots", "I have plenty of time"]],
      hint: "We use this to limit how many of the heaviest classes land in one year." }],
    advanced && ["guess", "How do you usually do on big tests?", Pick, {
      options: [[5, "Very well. I'd expect mostly 5s"], [4, "Well. I'd expect mostly 4s"], [3, "Okay. I'd expect mostly 3s"]],
      hint: "It's only a guess. You can change it for each class later." }],
    advanced && ["priority", "What should your plan aim for?", Pick, {
      options: [["best", "The most useful credit overall", "Your favorite colleges count more"],
        ["safe", "Good credit at every college", "Safer if you don't know where you'll go"]] }],
    ["kinds", "What do you like doing outside class?", Kinds],
  ].filter(Boolean);

  const firstEmpty = steps.findIndex(([id]) => id in profile && profile[id] === null);
  const [at, setAt] = useState(profile.finished || firstEmpty < 0 ? 0 : firstEmpty);
  const [id, title, Screen, extra] = steps[Math.min(at, steps.length - 1)];
  const heading = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    heading.current.focus();
  }, [at]);

  const next = () => (at + 1 >= steps.length ? onDone() : setAt(at + 1));
  const single = Screen === Pick;
  const ready = !single || profile[id] !== null;

  return (
    <div className="ask">
      <header className="wrap ask-top">
        <Logo />
        {profile.finished && <a href="#/plan">Back to my plan</a>}
      </header>
      <div className="wrap">
        <div className="progress" role="progressbar" aria-label="Questions answered" aria-valuemin={1}
          aria-valuemax={steps.length} aria-valuenow={at + 1}>
          <span style={{ width: `${((at + 1) / steps.length) * 100}%` }} />
        </div>
      </div>
      <main className="wrap ask-main" key={id}>
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        <Screen id={id} profile={profile} change={change} catalog={catalog} next={next} {...extra} />
      </main>
      <div className="ask-foot"><div className="wrap">
        {at > 0
          ? <button type="button" className="btn soft" onClick={() => setAt(at - 1)}>Back</button>
          : <a className="btn soft" href="#/home">Back</a>}
        <span>{at + 1} of {steps.length}</span>
        <button type="button" className="btn" disabled={!ready} onClick={next}>
          {at + 1 === steps.length ? "See my plan" : "Next"}
        </button>
      </div></div>
    </div>
  );
}

// One big choice. Picking it moves on.
function Pick({ id, profile, change, options, hint, next }) {
  return (
    <>
      {hint && <p className="lead">{hint}</p>}
      <div className={`choices ${options.length > 5 ? "two" : ""}`}>
        {options.map(([value, text, more]) => (
          <button key={String(value)} type="button" aria-pressed={profile[id] === value}
            onClick={() => { change({ [id]: value }); next(); }}>
            <strong>{text}</strong>{more && <span>{more}</span>}
          </button>
        ))}
      </div>
    </>
  );
}

function Major({ profile, change, catalog }) {
  const [quiz, setQuiz] = useState(false);
  const set = (major) => { change({ major, family: major.family }); setQuiz(false); };
  if (quiz) return <Quiz catalog={catalog} onPick={(family) => set({ cip: null, title: catalog.families[family].name, family })} onStop={() => setQuiz(false)} />;
  return (
    <>
      <p className="lead">Type a major or a career. We know 1,610 majors.</p>
      <Search label="Major or career" placeholder="Try nursing, game design or lawyer" url="/api/majors?q="
        show={(m) => m.title} detail={(m) => (m.through ? `Can lead to: ${m.through}` : catalog.families[m.family].name)}
        nothing="Nothing found. Try a shorter word, or take the quiz." onPick={set} />
      {profile.major && (
        <div className="picked"><div><strong>{profile.major.title}</strong>
          <span>{catalog.families[profile.major.family].name}</span></div>
          <button type="button" className="link" onClick={() => change({ major: null, family: null })}>Remove</button></div>
      )}
      <div className="aside c-butter">
        <p><strong>Not sure yet?</strong> That's normal. Answer five quick questions and we'll suggest a direction.</p>
        <button type="button" className="btn soft" onClick={() => setQuiz(true)}>Take the quiz</button>
      </div>
    </>
  );
}

function Quiz({ catalog, onPick, onStop }) {
  const [answers, setAnswers] = useState([]);
  const item = catalog.quiz[answers.length];
  if (item) {
    return (
      <>
        <h2 className="quiz-ask">{item.ask}</h2>
        <div className="choices two">
          {item.options.map((o) => (
            <button key={o.text} type="button" onClick={() => setAnswers([...answers, o])}><strong>{o.text}</strong></button>
          ))}
        </div>
        <button type="button" className="link" onClick={answers.length ? () => setAnswers(answers.slice(0, -1)) : onStop}>
          {answers.length ? "Previous question" : "Leave the quiz"}</button>
      </>
    );
  }
  // Two points for the first subject an answer points to, one for the others
  const points = {};
  answers.forEach((o) => o.families.forEach((f, i) => { points[f] = (points[f] ?? 0) + (i === 0 ? 2 : 1); }));
  const top = Object.entries(points).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([f]) => f);
  return (
    <>
      <h2 className="quiz-ask">These fit your answers</h2>
      <p className="lead">Pick one to plan with. You can change it any time, or compare two later.</p>
      <div className="choices">
        {[...top, "general"].map((f) => (
          <button key={f} type="button" onClick={() => onPick(f)}><strong>{f === "general" ? "Keep my options open" : catalog.families[f].name}</strong></button>
        ))}
      </div>
      <button type="button" className="link" onClick={() => setAnswers([])}>Take it again</button>
    </>
  );
}

const placeOf = (c) => `${c.city}, ${c.state}${c.covered ? ". Credit rules on file" : ""}`;

function add(profile, college, group) {
  // A college is in one group only, and there is only one dream college
  const others = profile.colleges.filter((c) => c.id !== college.id && !(group === "dream" && c.group === "dream"));
  const item = { ...college, group };
  return { colleges: group === "dream" ? [item, ...others] : [...others, item] };
}
const drop = (profile, id) => ({ colleges: profile.colleges.filter((c) => c.id !== id) });

function Rate({ college }) {
  const rate = college.admission_rate;
  if (rate == null) return <span>Admission rate not reported</span>;
  return <span>Admits {percent(rate)} of applicants{rate < 0.25 ? ". A reach for almost everyone" : ""}</span>;
}

function Chosen({ college, onRemove }) {
  return (
    <div className="picked"><div><strong>{shortName(college.name)}</strong><Rate college={college} />
      {!college.covered && <span>We don't have this college's credit rules yet, but we'll link you to them</span>}</div>
      <button type="button" className="link" onClick={onRemove} aria-label={`Remove ${college.name}`}>Remove</button></div>
  );
}

function Dream({ profile, change }) {
  const dream = profile.colleges.find((c) => c.group === "dream");
  return (
    <>
      <p className="lead">Search 2,649 US colleges by name or nickname. You can skip this if you don't have one.</p>
      <Search label="Dream college" placeholder="Try UVA, Penn State or MIT" url="/api/colleges?q=" show={(c) => shortName(c.name)}
        detail={placeOf} nothing="No college found. Try its full name." onPick={(c) => change(add(profile, c, "dream"))} />
      {dream && <Chosen college={dream} onRemove={() => change(drop(profile, dream.id))} />}
    </>
  );
}

function Others({ profile, change }) {
  const [group, setGroup] = useState("reach");
  const mine = profile.colleges.filter((c) => c.group === group);
  const ideas = useLoad((o) => (profile.state ? get(`/api/suggest?state=${profile.state}&group=${group}`, o) : Promise.resolve([])), profile.state + group);
  const fresh = (ideas.data ?? []).filter((c) => !profile.colleges.some((m) => m.id === c.id));
  return (
    <>
      <p className="lead">A good list has a few of each kind.</p>
      <div className="toggle wide" role="group" aria-label="Kind of college">
        {GROUPS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)}>
            {label} ({profile.colleges.filter((c) => c.group === id).length})</button>
        ))}
      </div>
      <p className="lead small">{GROUPS.find(([id]) => id === group)[2]}.</p>
      <Search key={group} label={`Add a ${group} college`} placeholder="Type a college name" url="/api/colleges?q=" show={(c) => shortName(c.name)}
        detail={placeOf} nothing="No college found. Try its full name." onPick={(c) => change(add(profile, c, group))} />
      {mine.map((c) => <Chosen key={c.id} college={c} onRemove={() => change(drop(profile, c.id))} />)}
      <div className="aside c-sky">
        <label htmlFor="state">Want ideas near you? Pick your state</label>
        <select id="state" value={profile.state} onChange={(e) => change({ state: e.target.value })}>
          <option value="">Choose a state</option>{STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
        {profile.state && (fresh.length > 0
          ? <><div className="chips">{fresh.map((c) => (
              <button key={c.id} type="button" onClick={() => change(add(profile, c, group))}>
                {shortName(c.name)} <span>{percent(c.admission_rate)}</span></button>))}</div>
            <p className="hint">Sorted by admission rate only. Your own grades matter too, so ask your counselor.</p></>
          : !ideas.busy && <p className="hint">{ideas.error ? "Ideas aren't loading right now." : "No ideas in this state for this group."}</p>)}
      </div>
    </>
  );
}

function Rank({ profile, change }) {
  const list = profile.colleges;
  const move = (i, by) => {
    const next = [...list];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    change({ colleges: next });
  };
  return (
    <>
      <p className="lead">Put your favorite first. Credit at the top of the list counts more in your plan.</p>
      <ol className="rank">
        {list.map((c, i) => (
          <li key={c.id}><span className="place">{i + 1}</span><strong>{shortName(c.name)}</strong>
            <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${c.name} up`}>↑</button>
            <button type="button" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${c.name} down`}>↓</button></li>
        ))}
      </ol>
    </>
  );
}

function examsFor(profile, catalog) {
  const wanted = { ap: ["AP"], ib: ["IB"] }[profile.program] ?? ["AP", "IB"];
  const groups = {};
  catalog.exams.filter((e) => wanted.includes(e.program)).forEach((e) => {
    const name = profile.program === "both" ? `${e.program} ${e.subject}` : e.subject;
    (groups[name] ??= []).push(e);
  });
  return Object.entries(groups);
}

function Offered({ profile, change, catalog }) {
  const all = profile.offered === "all";
  const ids = examsFor(profile, catalog).flatMap(([, list]) => list.map((e) => e.id));
  const flip = (id) => change({ offered: profile.offered.includes(id) ? profile.offered.filter((x) => x !== id) : [...profile.offered, id] });
  return (
    <>
      <p className="lead">We'll only plan classes your school has.</p>
      <div className="choices row">
        <button type="button" aria-pressed={all} onClick={() => change({ offered: "all" })}><strong>My school has most of them</strong></button>
        <button type="button" aria-pressed={!all} onClick={() => all && change({ offered: ids })}><strong>Let me choose</strong></button>
      </div>
      {!all && <>
        <p className="hint">Untap the ones your school doesn't have. {profile.offered.length} chosen.</p>
        <button type="button" className="link" onClick={() => change({ offered: [] })}>Untap all</button>
        {examsFor(profile, catalog).map(([subject, list]) => (
          <fieldset key={subject}><legend>{subject}</legend><div className="chips">
            {list.map((e) => <button key={e.id} type="button" aria-pressed={profile.offered.includes(e.id)} onClick={() => flip(e.id)}>{e.name}</button>)}
          </div></fieldset>
        ))}
      </>}
    </>
  );
}

function Taken({ profile, change, catalog }) {
  const name = (id) => catalog.exams.find((e) => e.id === id);
  const taken = Object.entries(profile.taken);
  const set = (id, score) => {
    const next = { ...profile.taken };
    if (score) next[id] = score; else delete next[id];
    change({ taken: next });
  };
  return (
    <>
      <p className="lead">Tap each one and add your score. None yet? Just go on.</p>
      {taken.map(([id, score]) => (
        <div className="picked" key={id}><div><strong>{name(id)?.program} {name(id)?.name}</strong></div>
          <label className="sr" htmlFor={`score-${id}`}>Score for {name(id)?.name}</label>
          <select id={`score-${id}`} value={score} onChange={(e) => set(id, Number(e.target.value))}>
            {(id.startsWith("ib_") ? [7, 6, 5, 4, 3, 2, 1] : [5, 4, 3, 2, 1]).map((s) => <option key={s} value={s}>Score {s}</option>)}
          </select>
          <button type="button" className="link" onClick={() => set(id, null)} aria-label={`Remove ${name(id)?.name}`}>Remove</button></div>
      ))}
      {examsFor(profile, catalog).map(([subject, list]) => (
        <fieldset key={subject}><legend>{subject}</legend><div className="chips">
          {list.filter((e) => !(e.id in profile.taken)).map((e) => (
            <button key={e.id} type="button" onClick={() => set(e.id, e.program === "IB" ? 5 : 4)}>{e.name}</button>))}
        </div></fieldset>
      ))}
    </>
  );
}

const KINDS = [["build", "Building or coding things"], ["compete", "Competing"], ["help", "Helping people"],
  ["create", "Writing, art or research"], ["work", "Seeing a real job up close"], ["learn", "Learning on my own"]];

function Kinds({ profile, change }) {
  const flip = (id) => change({ kinds: profile.kinds.includes(id) ? profile.kinds.filter((k) => k !== id) : [...profile.kinds, id] });
  return (
    <>
      <p className="lead">Choose as many as you like. We'll suggest things to do that match.</p>
      <div className="choices two">
        {KINDS.map(([id, text]) => (
          <button key={id} type="button" aria-pressed={profile.kinds.includes(id)} onClick={() => flip(id)}><strong>{text}</strong></button>
        ))}
      </div>
    </>
  );
}
