export const STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");

// The student's answers. They live in this browser only.
export const EMPTY = {
  grade: null, programs: null, unsure: false, state: "", major: null, family: null, minor: null,
  colleges: [],            // favorite first; each has a group: dream, reach, match or safety
  offered: "all", taken: {}, math: null, language: "",
  limit: null, time: null, guess: null, priority: null,
  most: null,              // total AP exams, if the student wants fewer
  lang: "en",              // the Summary can be in Spanish
  kinds: [], scores: {},   // scores: a guess for one class, if it differs from "guess"
  saved: [], done: [],     // things to do outside class
  school: "", grades: {},  // a school from our catalog, and the grades it opens each class to
  diploma: null, credits: null,   // the Virginia diploma check
  must: [], skip: [],      // classes the student wants to try or leave out
  versions: [],            // up to three saved plans to compare
  capsule: null,           // a plan put away to look back on later
  residency: "",           // optional: resident, outstate, visa or intl. Never sent or put in a link
  sat: true, otherFee: null, travel: false, travelCost: null,   // the Cost page. null means "use our guess"
  near: null,              // a rounded location, if the student shared it. Never put in a link
  va: {},                  // the Virginia tuition check. Never sent or put in a link
  testType: "", testScore: null,  // optional anticipated SAT or ACT score
  transfer: false,         // coming from a school in another country
  // The High School Fit card and "Other language". All of these stay in this browser: none go in a shared link
  customLanguage: "",
  gpa: null, gpaScale: "4.0", extraCredits: 0,
  ibDiploma: false, ecTier: "", sportLevel: "none",   // ecTier "" means: go by the saved activities
  finished: false,
};

export const EXAMPLE = {
  ...EMPTY,
  grade: 9, programs: ["ap", "de", "honors"], state: "VA", math: "geometry", language: "spanlang",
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
    return upgrade({ ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) });
  } catch {
    return EMPTY;
  }
}

// Answers saved before Dual Enrollment was added had one "program" instead of a list
const OLD = { ap: ["ap"], ib: ["ib"], both: ["ap", "ib"], neither: [] };
export function upgrade({ program, ...profile }) {
  return profile.programs || !(program in OLD) ? profile : { ...profile, programs: OLD[program] };
}

export const isYoung = (profile) => profile.grade !== null && profile.grade <= 8;
export const hasExams = (profile) => (profile.programs ?? []).some((p) => ["ap", "ib", "de"].includes(p));

export function save(profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // Private windows can block saving. The page still works.
  }
}

// What the planner on the server needs. No name or saved lists are sent. The state
// is sent only for Dual Enrollment, because those rules depend on it.
export function question(profile, catalog, changes = {}) {
  const p = { ...profile, ...changes };
  return {
    grade: p.grade, family: p.family, minor: p.minor?.family ?? "", programs: p.programs ?? [], math: p.math ?? "algebra2",
    state: (p.programs ?? []).includes("de") ? p.state : "", must: p.must, skip: p.skip,
    offered: p.offered === "all" ? catalog.exams.map((e) => e.id) : p.offered,
    grades: p.grades ?? {}, taken: p.taken, languages: p.language ? languageExams(p.language) : [],
    colleges: p.colleges.map((c) => c.id), limit: p.limit ?? (p.grade <= 8 ? 2 : 3), most: p.most ?? null, guess: p.guess ?? 4,
    scores: p.scores, time: p.time ?? "some", priority: p.priority ?? "best",
    // Only the name, for the roadmap. GPA and the other fit answers are never sent
    customLanguage: p.language === "other" ? (p.customLanguage ?? "").trim() : "",
  };
}

function languageExams(language) {
  if (language === "other") return [];   // no AP or IB exam for it in our catalog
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

// "1 credit", "15.3 credits", "46 units"
export const amount = (n, unit = "credits") => `${number(n)} ${n === 1 ? unit.replace(/s$/, "") : unit}`;

// Colleges count differently. If a unit isn't a semester credit, show both.
export const both = (own, semester, unit) => (Math.abs(own - semester) < .05 ? amount(own, unit)
  : `${amount(Math.round(semester * 10) / 10, "semester credits")} (${amount(own, unit)})`);

// Dual Enrollment uses class grades, saved as 4 for an A down to 1 for a D
export const isGrade = (exam) => exam.startsWith("de_");
export const scoreText = (exam, score) => (isGrade(exam) ? " DCBA"[score] ?? score : String(score));

export const day = (iso, locale = "en-US", month = "long") => new Date(`${iso}T12:00`)
  .toLocaleDateString(locale, { month, day: "numeric", year: "numeric" });
