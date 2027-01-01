import { virginiaCheck } from "./eligibility.js";

// The math and rules behind application costs, residency, college tags and the GPA check.
// Everything here is plain functions, so insights.test.js can check each one.

export const CHECKED_ON = "2026-12-31";   // when we read the pages below
export const SOURCES = {
  athletics: "https://www.ncaa.org/student-athletes/student-athlete-experience/core-guarantees/",
  retirementLoan: "https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-loans",
  age21: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/faqs-for-individuals-in-h-1b-nonimmigrant-status",
  uc: "https://admissions.berkeley.edu/Apply",
  csu: "https://www.calstate.edu/apply/freshman",
  ap: "https://apstudents.collegeboard.org/sending-scores",
  sat: "https://satsuite.collegeboard.org/sat/registration/fees-refunds/test-fees",
  de: "https://www.nvcc.edu/transcripts/",
  aid: "https://fsapartners.ed.gov/knowledge-center/fsa-handbook/2026-2027/vol1/ch2-us-citizenship-eligible-noncitizens",
  ucVisa: "https://registrar.berkeley.edu/residency/immigration",
  vaRule: "https://www.schev.edu/financial-aid/in-state-residency",
  evaluators: "https://www.naces.org/members",
};

export const UC_FEE = 80, UC_FEE_VISA = 95, CSU_FEE = 70;   // for each campus
export const OTHER_FEE = 85;                 // our guess for any other college. The student can change it
export const REPORT_FEE = 15;                // College Board, for each AP or SAT report
export const DE_LOW = 10, DE_HIGH = 30;      // one community college transcript
export const LONG_LIST = 10, BIG_BILL = 1000;
export const TRAVEL = 1500;                  // our guess: three round trips at about $500. The student can change it

/* Concordance band midpoints, rounded to the nearest 10 SAT points and floored at 400. */
export const ACT_TO_SAT = {
  1: 400, 2: 400, 3: 400, 4: 400, 5: 400, 6: 430, 7: 480, 8: 530, 9: 580,
  10: 630, 11: 670, 12: 710, 13: 750, 14: 800, 15: 850, 16: 900, 17: 940,
  18: 970, 19: 1000, 20: 1040, 21: 1080, 22: 1110, 23: 1140, 24: 1180,
  25: 1210, 26: 1240, 27: 1280, 28: 1310, 29: 1340, 30: 1370, 31: 1400,
  32: 1430, 33: 1470, 34: 1510, 35: 1550, 36: 1590,
};

export function satEquivalent(testType, testScore) {
  if (!Number.isInteger(testScore)) return null;
  if (testType === "sat") return testScore >= 400 && testScore <= 1600 ? testScore : null;
  return testType === "act" ? ACT_TO_SAT[testScore] ?? null : null;
}

export const anticipatedSat = (profile) => satEquivalent(profile.testType, profile.testScore);

export function satRange(college) {
  const values = [college.math_low, college.math_high, college.reading_low, college.reading_high];
  if (!values.every(Number.isFinite)) return null;
  return { low: college.math_low + college.reading_low, high: college.math_high + college.reading_high };
}

export const isTestBlind = (college) => college.name?.startsWith("University of California-") ?? false;

export function scorePosition(college, sat) {
  if (isTestBlind(college)) return "test_blind";
  const range = satRange(college);
  if (!range) return "unreported";
  if (sat == null) return "no_score";
  if (sat < range.low) return "below";
  if (sat > range.high) return "above";
  return "within";
}

export function fitCategory(college, sat) {
  if (isTestBlind(college)) return "test_blind";
  const range = satRange(college);
  if (!range) return "unreported";
  if (sat == null) return college.admission_rate != null && college.admission_rate < .2 ? "reach" : null;
  if (sat < range.low || (college.admission_rate != null && college.admission_rate < .2)) return "reach";
  if (sat >= range.high && college.admission_rate != null && college.admission_rate >= .4) return "safety";
  return "target";
}

/* Residency and aid */
export const STATUSES = ["resident", "outstate", "visa", "intl"];
export const onVisa = (profile) => profile.residency === "visa" || profile.residency === "intl";
export const noFederalAid = onVisa;

// With no answer we keep the old rule: the home state's price at home. In Virginia, a student on a visa
// who did the check gets the in-state price only if the check found a way to it.
const ruledOut = (college, profile) => profile.residency === "visa" && college.state === "VA" && ["no", "unclear"].includes(virginiaCheck(profile.va));
export const paysInState = (college, profile) => Boolean(profile.state) && college.state === profile.state
  && profile.residency !== "outstate" && profile.residency !== "intl" && !ruledOut(college, profile);

export const tuitionFor = (college, profile) => (paysInState(college, profile)
  ? college.tuition_in : college.tuition_out ?? college.tuition_in);

/* What it costs to apply */
export function systemOf(college, catalog) {
  const key = catalog.covered.find((c) => c.id === college.id)?.key ?? "";
  return /^uc(sem)?\d*$/.test(key) ? "uc" : /^csu\d*$/.test(key) ? "csu" : "other";
}

export const amountOr = (value, usual) => (Number.isFinite(value) && value >= 0 ? value : usual);
const classesIn = (plan) => [...plan.ib, ...plan.years.flatMap((y) => y.classes)];

// Each line is one kind of fee: how many colleges, and the lowest and highest price for each.
export function applicationCosts(profile, plan, catalog) {
  const programs = Object.fromEntries(catalog.exams.map((e) => [e.id, e.program]));
  const uses = (program) => classesIn(plan).some((c) => c.program === program) || Object.keys(profile.taken).some((e) => programs[e] === program);
  const count = { uc: 0, csu: 0, other: 0 };
  profile.colleges.forEach((c) => { count[systemOf(c, catalog)] += 1; });
  const all = profile.colleges.length;
  const line = (id, n, low, high = low) => ({ id, count: n, each: [low, high], low: n * low, high: n * high });
  const lines = [
    line("uc", count.uc, onVisa(profile) ? UC_FEE_VISA : UC_FEE),
    line("csu", count.csu, CSU_FEE),
    line("other", count.other, amountOr(profile.otherFee, OTHER_FEE)),
    uses("AP") && line("ap", all, REPORT_FEE),
    profile.sat && line("sat", count.other, REPORT_FEE),   // UC and Cal State don't use SAT scores to admit students
    uses("DE") && line("de", all, DE_LOW, DE_HIGH),
  ].filter((l) => l && l.count > 0);
  const low = lines.reduce((sum, l) => sum + l.low, 0), high = lines.reduce((sum, l) => sum + l.high, 0);
  return { lines, low, high, count: all, warn: all >= LONG_LIST && high >= BIG_BILL };
}

/* A year at one college, before aid. "college" comes from /api/cost */
export function yearCost(college, profile) {
  const tuition = tuitionFor(college, profile);
  const away = profile.residency === "intl" || (Boolean(profile.state) && college.state !== profile.state);
  const travel = away && profile.travel ? amountOr(profile.travelCost, TRAVEL) : 0;
  return { tuition, housing: college.housing ?? null, away, travel, inState: paysInState(college, profile),
    total: tuition == null ? null : tuition + (college.housing ?? 0) + travel };
}

// What we ask GradBuddy to change. It sets the price from the home state and counts federal
// loans, so students who can't use those need the right tuition and no federal loans.
export function loanChanges(college, profile) {
  const changes = {};
  if (noFederalAid(profile)) changes.show_federal_loans = false;
  if (college.state === profile.state && !paysInState(college, profile) && college.tuition_out != null) changes.tuition = college.tuition_out;
  return changes;
}

/* Reach, target and safety. "match" is the saved name for target, so old plans and links still work */
export const TAGS = ["reach", "match", "safety"];
export const retag = (colleges, id, group) => colleges.map((c) => (c.id === id ? { ...c, group } : c));
export const isHard = (college) => college.group === "reach" || college.group === "dream";

// Majors that often fill up. The student's exact major decides, or the quiz direction if there isn't one.
export function crowdedMajor(profile) {
  const cip = profile.major?.cip;
  if (!cip) return { computing: "computing", business: "business", engineering: "engineering" }[profile.major?.family ?? profile.family] ?? null;
  if (cip.startsWith("11.") || cip.startsWith("14.09")) return "computing";
  if (cip.startsWith("52.")) return "business";
  if (cip.startsWith("14.")) return "engineering";
  if (cip.startsWith("51.38")) return "nursing";
  return null;
}

export function majorTip(profile) {
  const kind = crowdedMajor(profile), colleges = profile.colleges.filter(isHard);
  return kind && colleges.length ? { kind, colleges } : null;
}

// Big public universities, where intro lectures can be huge
const BIG = 20000;
export const isBigPublic = (college) => college.tuition_in !== college.tuition_out && (college.students ?? 0) >= BIG;

// The college courses each student could skip, by college
export function lectureSkips(plan, colleges) {
  return colleges.flatMap((c) => {
    const awards = plan.totals.find((t) => t.id === c.id)?.awards ?? [];
    const courses = [...new Set(awards.filter((a) => a.kind !== "none" && !a.elective).flatMap((a) => a.courses))];
    return isBigPublic(c) && courses.length ? [{ id: c.id, courses }] : [];
  });
}

/* Protect your GPA: years with too many of the heaviest classes outside the student's main subject */
export function gpaRisks(plan) {
  return plan.years.flatMap((y) => {
    const classes = y.grade >= 11 ? [...y.classes, ...plan.ib] : y.classes;
    const heavy = classes.filter((c) => c.load === 3), outside = heavy.filter((c) => c.fit !== "core");
    const risky = outside.length >= 2 || (outside.length === 1 && (heavy.length >= 3 || classes.length >= 5));
    return risky ? [{ grade: y.grade, classes: outside }] : [];
  });
}

export const canTransfer = (profile) => profile.grade >= 9 && profile.grade <= 11;
