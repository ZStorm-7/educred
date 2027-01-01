import { EMPTY, upgrade } from "./profile.js";
import { INSIGHTS } from "./insightText.js";
import { paysInState } from "./insights.js";

// A shared plan lives inside the link itself, after the #. Browsers never send
// that part to a server, so there is nothing for us to store.
const KEYS = ["grade", "programs", "state", "major", "family", "minor", "offered", "taken", "math", "language", "limit", "time",
  "guess", "priority", "most", "scores", "grades", "diploma", "credits", "kinds", "saved", "done", "lang", "must", "skip",
  "sat", "otherFee", "travel", "travelCost", "testType", "testScore"];
// Left out on purpose, because they can show immigration status: residency, va, transfer,
// and the checklist line written for students who can't use the FAFSA.
const PRIVATE_STEPS = Object.values(INSIGHTS).map((w) => w.journeyAid);

export function makeLink(profile) {
  const small = Object.fromEntries(KEYS.map((k) => [k, profile[k]]));
  small.done = profile.done.filter((d) => !PRIVATE_STEPS.includes(d));
  // Only which price to show, so the other person doesn't see in-state prices by mistake
  if (profile.state && profile.residency && !paysInState({ state: profile.state }, profile)) small.outPrice = true;
  small.colleges = profile.colleges.map(({ id, name, state, group }) => ({ id, name, state, group }));
  const bytes = new TextEncoder().encode(JSON.stringify(small));
  const text = btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
  return `${location.origin}${location.pathname}#/shared/${text}`;
}

const text = (v, max = 120) => (typeof v === "string" ? v.slice(0, max) : "");
const texts = (v, max) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, max).map((x) => x.slice(0, 120)) : []);
const whole = (v, low, high) => (Number.isInteger(v) && v >= low && v <= high ? v : null);
const pick = (v, list, other) => (list.includes(v) ? v : other);
const table = (v, good) => Object.fromEntries(Object.entries(v && typeof v === "object" ? v : {}).filter(([, x]) => good(x)).slice(0, 100));
const scores = (v, high) => Object.fromEntries(Object.entries(v && typeof v === "object" ? v : {}).filter(([, s]) => whole(s, 1, high) !== null).slice(0, 60));

// Anyone can write a link, so every part is checked before we use it
export function readLink(code) {
  try {
    const bytes = Uint8Array.from(atob(code.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
    const p = upgrade(JSON.parse(new TextDecoder().decode(bytes)));
    const grade = whole(p.grade, 6, 12);
    if (!grade) return null;
    return {
      ...EMPTY, grade, finished: true,
      programs: texts(p.programs, 5).filter((x) => ["ap", "ib", "de", "honors", "cte"].includes(x)), state: text(p.state, 2),
      must: texts(p.must, 20), skip: texts(p.skip, 100),
      major: p.major && text(p.major.title) ? { cip: text(p.major.cip, 7), title: text(p.major.title), family: text(p.major.family, 30) } : null,
      minor: p.minor && text(p.minor.title) ? { cip: text(p.minor.cip, 7), title: text(p.minor.title), family: text(p.minor.family, 30) } : null,
      family: text(p.family, 30) || null,
      colleges: (Array.isArray(p.colleges) ? p.colleges : []).filter((c) => c && Number.isInteger(c.id) && text(c.name)).slice(0, 20)
        .map((c) => ({ id: c.id, name: text(c.name), state: text(c.state, 2), group: pick(c.group, ["dream", "reach", "match", "safety"], "match") })),
      offered: p.offered === "all" ? "all" : texts(p.offered, 100), taken: scores(p.taken, 7), scores: scores(p.scores, 5),
      math: pick(p.math, ["math6", "math7", "prealgebra", "algebra1", "geometry", "algebra2", "precalc", "calculus"], null), language: text(p.language, 20),
      limit: whole(p.limit, 0, 8), time: pick(p.time, ["little", "some", "lots"], null), guess: whole(p.guess, 1, 5),
      priority: pick(p.priority, ["best", "safe", "most"], null), most: whole(p.most, 1, 20),
      grades: table(p.grades, (g) => Array.isArray(g) && g.length < 8 && g.every((n) => whole(n, 9, 12) !== null)),
      diploma: pick(p.diploma, ["advanced", "standard"], null),
      credits: p.credits ? table(p.credits, (n) => typeof n === "number" && n >= 0 && n <= 12) : null,
      sat: p.sat !== false, travel: p.travel === true, residency: p.outPrice === true ? "outstate" : "",
      testType: pick(p.testType, ["sat", "act"], ""),
      testScore: p.testType === "sat" ? whole(p.testScore, 400, 1600)
        : p.testType === "act" ? whole(p.testScore, 1, 36) : null,
      otherFee: whole(p.otherFee, 0, 99999), travelCost: whole(p.travelCost, 0, 99999),
      kinds: texts(p.kinds, 20), saved: texts(p.saved, 60), done: texts(p.done, 60), lang: pick(p.lang, ["en", "es"], "en"),
    };
  } catch {
    return null;
  }
}
