export const STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");

// The student's answers. They live in this browser only.
export const EMPTY = {
  grade: null, program: null, state: "", major: null, family: null,
  colleges: [],            // favorite first; each has a group: dream, reach, match or safety
  offered: "all", taken: {}, math: null, language: "",
  limit: null, time: null, guess: null, priority: null,
  most: null,              // total AP exams, if the student wants fewer
  lang: "en",              // the Summary can be in Spanish
  kinds: [], scores: {},   // scores: a guess for one class, if it differs from "guess"
  saved: [], done: [],     // things to do outside class
  finished: false,
};

export const EXAMPLE = {
  ...EMPTY,
  grade: 9, program: "ap", state: "VA", math: "geometry", language: "spanlang",
  major: { cip: "11.0701", title: "Computer Science", family: "computing" }, family: "computing",
  colleges: [
    { id: 234076, name: "University of Virginia-Main Campus", city: "Charlottesville", state: "VA", group: "dream", covered: true },
    { id: 211440, name: "Carnegie Mellon University", city: "Pittsburgh", state: "PA", group: "reach", covered: true },
    { id: 233921, name: "Virginia Polytechnic Institute and State University", city: "Blacksburg", state: "VA", group: "match", covered: true },
    { id: 232186, name: "George Mason University", city: "Fairfax", state: "VA", group: "safety", covered: true },
  ],
  taken: { hug: 4 }, limit: 3, time: "some", guess: 4, priority: "best",
  kinds: ["build", "compete"], saved: ["Hack Club", "Congressional App Challenge"], done: ["Hack Club"],
  finished: true,
};

const KEY = "educred-plan";

export function load() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return EMPTY;
  }
}

export function save(profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // Private windows can block saving. The page still works.
  }
}

// What the planner on the server needs. No name, state or saved lists are sent.
export function question(profile, catalog, changes = {}) {
  const p = { ...profile, ...changes };
  return {
    grade: p.grade, family: p.family, program: p.program, math: p.math ?? "algebra2",
    offered: p.offered === "all" ? catalog.exams.map((e) => e.id) : p.offered,
    taken: p.taken, languages: p.language ? languageExams(p.language) : [],
    colleges: p.colleges.map((c) => c.id), limit: p.limit ?? 3, most: p.most ?? null, guess: p.guess ?? 4,
    scores: p.scores, time: p.time ?? "some", priority: p.priority ?? "best",
  };
}

function languageExams(language) {
  if (language === "spanlang") return ["spanlang", "spanlit", "ib_spanb"];
  if (language === "french") return ["french", "ib_frenb"];
  return [language];
}

export const shortName = (name) => name
  .replace(/-Main Campus$/, "")
  .replace("Virginia Polytechnic Institute and State University", "Virginia Tech");

export const percent = (rate) => (rate == null ? "Not reported" : `${Math.round(rate * 100)}%`);
export const dollars = (n) => (n == null ? "Not reported" : `$${n.toLocaleString("en-US")}`);
export const number = (n) => (Number.isInteger(n) ? n : n.toFixed(1));

export const day = (iso, locale = "en-US") => new Date(`${iso}T12:00`)
  .toLocaleDateString(locale, { month: "long", day: "numeric", year: "numeric" });
