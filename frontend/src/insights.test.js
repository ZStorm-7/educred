// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ACT_TO_SAT, applicationCosts, canTransfer, crowdedMajor, ecTierOf, evaluateStudentFit, normalGpa, rigorCredits, fitCategory, gpaRisks, lectureSkips, loanChanges, majorTip, noFederalAid, paysInState, retag, satEquivalent, satRange, scorePosition, systemOf, tuitionFor, yearCost } from "./insights.js";
import { INSIGHTS } from "./insightText.js";
import { EMPTY, question } from "./profile.js";
import { makeLink, readLink } from "./share.js";

const file = (name) => JSON.parse(readFileSync(new URL(`../../data/${name}.json`, import.meta.url)));
const catalog = { ...file("catalog"), covered: file("credit").colleges };
const UVA = 234076, CMU = 211440, BERKELEY = 110635, UCLA = 110662, SDSU = 122409, UCF = 132903, UW = 236948;
const list = (...ids) => ids.map((id) => ({ id, name: String(id), group: "match" }));
const card = (id, load = 2, fit = "core", program = "AP") => ({ id, program, name: id, load, fit });
const plan = (years = {}, ib = [], totals = []) => ({ ib, totals, years: Object.entries(years).map(([g, classes]) => ({ grade: Number(g), classes })) });
const student = (changes) => ({ ...EMPTY, grade: 10, state: "VA", family: "computing", ...changes });
const sums = (costs) => Object.fromEntries(costs.lines.map((l) => [l.id, [l.low, l.high]]));

/* Application costs */
test("each college system has its own fee", () => {
  assert.deepEqual([UCLA, BERKELEY, SDSU, UVA, UCF, UW].map((id) => systemOf({ id }, catalog)), ["uc", "uc", "csu", "other", "other", "other"]);
  const costs = applicationCosts(student({ colleges: list(UCLA, BERKELEY, SDSU, UVA), sat: false }), plan(), catalog);
  assert.deepEqual(sums(costs), { uc: [160, 160], csu: [70, 70], other: [85, 85] });
  assert.equal(costs.low, 315);
});

test("every UC and Cal State campus with rules is recognized, and nothing else is", () => {
  const count = (kind) => catalog.covered.filter((c) => systemOf(c, catalog) === kind).length;
  assert.equal(count("uc"), 9);
  assert.equal(count("csu"), 22);
});

test("UC charges students on a visa more", () => {
  for (const residency of ["visa", "intl"]) assert.deepEqual(sums(applicationCosts(student({ colleges: list(UCLA), residency, sat: false }), plan(), catalog)).uc, [95, 95]);
});

test("AP reports, SAT reports and transcripts are added only when they're needed", () => {
  const colleges = list(UVA, CMU, UCLA);
  const none = applicationCosts(student({ colleges, sat: false }), plan(), catalog);
  assert.deepEqual(none.lines.map((l) => l.id), ["uc", "other"]);
  const all = sums(applicationCosts(student({ colleges }), plan({ 11: [card("csa"), card("de_eng", 2, "helpful", "DE")] }), catalog));
  assert.deepEqual(all.ap, [45, 45]);
  assert.deepEqual(all.sat, [30, 30]);   // UC doesn't use SAT scores
  assert.deepEqual(all.de, [30, 90]);
  const taken = sums(applicationCosts(student({ colleges, taken: { hug: 4, de_eng: 3 } }), plan(), catalog));
  assert.ok(taken.ap && taken.de);
});

test("a student can set the fee for other colleges, even to zero", () => {
  const fee = (otherFee) => applicationCosts(student({ colleges: list(UVA, CMU), otherFee, sat: false }), plan(), catalog).low;
  assert.equal(fee(100), 200);
  assert.equal(fee(0), 0);
  assert.equal(fee(null), 170);
});

test("the warning needs ten colleges and $1,000", () => {
  const ten = catalog.covered.filter((c) => systemOf(c, catalog) === "other").slice(0, 10).map((c) => c.id);
  const warn = (ids, changes) => applicationCosts(student({ colleges: list(...ids), ...changes }), plan(), catalog).warn;
  assert.equal(warn(ten), true);                               // 10 x (85 + 15)
  assert.equal(warn(ten, { otherFee: 50 }), false);
  assert.equal(warn(ten.slice(0, 9), { otherFee: 200 }), false);
  assert.equal(applicationCosts(student({ colleges: [] }), plan(), catalog).high, 0);
});

/* Residency */
const va = { id: UVA, state: "VA", tuition_in: 20000, tuition_out: 60000, housing: 15000, students: 17000 };
const pa = { id: CMU, state: "PA", tuition_in: 68000, tuition_out: 68000, housing: 18000, students: 7000 };
const ca = { id: UCLA, state: "CA", tuition_in: 15000, tuition_out: 50000, housing: null, students: 33000 };

test("H-4 students who select the eligible estimate get the in-state price at home only", () => {
  const h4 = student({ residency: "visa" });
  assert.equal(tuitionFor(va, h4), 20000);
  assert.equal(paysInState(va, h4), true);
  assert.equal(tuitionFor(ca, h4), 50000);
  assert.equal(tuitionFor(va, student({ residency: "visa", state: "" })), 60000);   // no home state, no in-state price
});

test("the other statuses get the right price, and no answer works as before", () => {
  const price = (residency) => tuitionFor(va, student({ residency }));
  assert.deepEqual(["", "resident", "outstate", "intl"].map(price), [20000, 20000, 60000, 60000]);
});

test("federal loans are left out for visa and international students only", () => {
  assert.deepEqual(["", "resident", "outstate", "visa", "intl"].map((residency) => noFederalAid({ residency })), [false, false, false, true, true]);
  assert.deepEqual(loanChanges(va, student({ residency: "visa" })), { show_federal_loans: false });
  assert.deepEqual(loanChanges(va, student({ residency: "intl" })), { show_federal_loans: false, tuition: 60000 });
  assert.deepEqual(loanChanges(va, student({ residency: "outstate" })), { tuition: 60000 });
  assert.deepEqual(loanChanges(va, student({ residency: "resident" })), {});
});

test("travel is added only to colleges in other states, and only if it's turned on", () => {
  assert.equal(yearCost(pa, student()).total, 86000);
  assert.equal(yearCost(pa, student({ travel: true })).total, 87500);
  assert.equal(yearCost(pa, student({ travel: true, travelCost: 4000 })).total, 90000);
  assert.equal(yearCost(va, student({ travel: true })).total, 35000);
  assert.equal(yearCost(pa, student({ travel: true, state: "" })).travel, 0);
  assert.equal(yearCost({ ...pa, tuition_in: null, tuition_out: null }, student()).total, null);
});

test("residency never leaves the browser in a link or a plan request", () => {
  globalThis.location = { origin: "https://x.test", pathname: "/" };
  const mine = student({ residency: "visa", travel: true, travelCost: 900, transfer: true, sat: false, otherFee: 0 });
  const code = makeLink(mine).split("shared/")[1];
  assert.ok(!Buffer.from(code, "base64url").toString().includes("residency"));
  const back = readLink(code);
  assert.equal(back.residency, "");
  assert.deepEqual([back.travel, back.travelCost, back.transfer, back.sat, back.otherFee], [true, 900, false, false, 0]);
  assert.ok(!("residency" in question(mine, catalog)));
});

/* SAT/ACT fit */
test("ACT composite concordance maps to bounded SAT totals", () => {
  assert.equal(Object.keys(ACT_TO_SAT).length, 36);
  assert.equal(satEquivalent("act", 36), 1590);
  assert.equal(satEquivalent("act", 1), 400);
  assert.equal(satEquivalent("act", 37), null);
  assert.equal(satEquivalent("sat", 1200), 1200);
  assert.equal(satEquivalent("sat", 399), null);
});

test("college fit uses combined percentiles, test-blind campuses, and the reach cap", () => {
  const uc = { name: "University of California-Berkeley", math_low: null, reading_low: null };
  const selective = { name: "Selective College", math_low: 600, math_high: 700, reading_low: 600, reading_high: 700, admission_rate: .19 };
  const broad = { ...selective, name: "Broad College", admission_rate: .3 };
  assert.equal(fitCategory(uc, 1600), "test_blind");
  assert.equal(scorePosition(uc, 1600), "test_blind");
  assert.equal(fitCategory({ ...broad, math_low: null }, 1200), "unreported");
  assert.deepEqual(satRange(broad), { low: 1200, high: 1400 });
  assert.equal(scorePosition(broad, 1100), "below");
  assert.equal(scorePosition(broad, 1300), "within");
  assert.equal(scorePosition(broad, 1500), "above");
  assert.equal(fitCategory(selective, 1600), "reach");
  assert.equal(fitCategory(broad, 1500), "target");   // Target fallback unless Reach or Safety
  assert.equal(fitCategory({ ...broad, admission_rate: .4 }, 1400), "safety");
});

test("anticipated test type and score survive shared links and invalid scores are rejected", () => {
  globalThis.location = { origin: "https://x.test", pathname: "/" };
  const mine = student({ testType: "act", testScore: 34 });
  const link = makeLink(mine).split("shared/")[1];
  assert.deepEqual([readLink(link).testType, readLink(link).testScore], ["act", 34]);
  const invalid = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({
    grade: 10, testType: "sat", testScore: 1601,
  })))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
  assert.deepEqual([readLink(invalid).testType, readLink(invalid).testScore], ["sat", null]);
});

/* College tags and majors */
test("tags change one college and nothing else", () => {
  const before = list(UVA, CMU);
  assert.deepEqual(retag(before, CMU, "reach").map((c) => c.group), ["match", "reach"]);
  assert.equal(before[1].group, "match");
});

test("the major tip needs a popular major and a reach or dream college", () => {
  const cs = { cip: "11.0701", title: "Computer Science", family: "computing" };
  const tip = (major, group) => majorTip(student({ major, colleges: [{ id: 1, name: "A", group }] }));
  assert.equal(tip(cs, "reach").kind, "computing");
  assert.equal(tip(cs, "dream").kind, "computing");
  assert.equal(tip(cs, "match"), null);
  assert.equal(tip(cs, "safety"), null);
  assert.equal(tip({ cip: "54.0101", title: "History", family: "humanities" }, "reach"), null);
});

test("popular majors are found by code, or by quiz direction", () => {
  const kind = (cip, family) => crowdedMajor({ major: { cip, family } });
  assert.deepEqual([kind("52.0201"), kind("14.0901"), kind("14.1901"), kind("51.3801"), kind("26.0101"), kind(null, "business"), kind(null, "design")],
    ["business", "computing", "engineering", "nursing", null, "business", null]);
  for (const k of ["computing", "business", "engineering", "nursing"]) assert.ok(INSIGHTS.en.strategy.tip[k] && INSIGHTS.es.strategy.tip[k]);
});

test("lecture skips cover big public colleges and real courses only", () => {
  const award = (courses, more = {}) => ({ kind: "credit", elective: false, courses, ...more });
  const totals = [UVA, CMU, UCLA].map((id) => ({ id, awards: [award(["MATH 1"]), award(["MATH 1"]), award(["Elective"], { elective: true })] }));
  assert.deepEqual(lectureSkips(plan({}, [], totals), [va, pa, ca]), [{ id: UCLA, courses: ["MATH 1"] }]);
  assert.deepEqual(lectureSkips(plan(), [ca]), []);
});

/* GPA check */
test("the GPA check looks for heavy classes outside the main subject", () => {
  const core = card("calcbc", 3), off = card("apush", 3, "other"), off2 = card("bio", 3, "helpful"), light = card("psych", 1, "other");
  assert.deepEqual(gpaRisks(plan({ 11: [off, off2] })).map((r) => [r.grade, r.classes.map((c) => c.id)]), [[11, ["apush", "bio"]]]);
  assert.equal(gpaRisks(plan({ 11: [core, core, off] })).length, 1);            // three heavy, one outside
  assert.equal(gpaRisks(plan({ 11: [off, light, light, light, light] })).length, 1);   // five classes, one heavy outside
  assert.equal(gpaRisks(plan({ 11: [core, core, core] })).length, 0);           // heavy, but all in the main subject
  assert.equal(gpaRisks(plan({ 11: [core, off] })).length, 0);                  // one is fine
  assert.equal(gpaRisks(plan({ 11: [light, light, light] })).length, 0);
});

test("IB classes count in grades 11 and 12, not before", () => {
  const ib = [card("ib_hist", 3, "other", "IB"), card("ib_bio", 3, "other", "IB")];
  assert.deepEqual(gpaRisks(plan({ 10: [], 11: [], 12: [] }, ib)).map((r) => r.grade), [11, 12]);
});

test("the transfer checklist is for grades 9 to 11", () => {
  assert.deepEqual([8, 9, 10, 11, 12].map((grade) => canTransfer({ grade })), [false, true, true, true, false]);
});

/* Spanish */
test("every new string exists in both languages and is translated", () => {
  const same = new Set(["links.uc", "links.csu", "lines.none"]);
  const walk = (a, b, path) => {
    assert.equal(typeof a, typeof b, path);
    if (typeof a === "function") { assert.equal(a.length, b.length, path); return; }
    if (typeof a === "string") {
      assert.ok(a.trim() && b.trim(), path);
      if (a.length > 12 && !same.has(path)) assert.notEqual(a, b, path);
      return;
    }
    assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), path);
    Object.keys(a).forEach((k) => walk(a[k], b[k], `${path}.${k}`));
  };
  walk(INSIGHTS.en, INSIGHTS.es, "words");
});

/* High School Fit */
const school = (changes) => ({ id: 1, name: "Test University", admission_rate: .6, math_low: 550, math_high: 650, reading_low: 550, reading_high: 650, ...changes });
const empty = plan();
const rating = (changes, college = school()) => evaluateStudentFit(student(changes), empty, [college]).colleges[0].rating;
const sat = (testScore) => ({ testType: "sat", testScore });

test("GPA is put on a 4-point scale and bad values are ignored", () => {
  assert.equal(normalGpa({ gpa: 3.5, gpaScale: "4.0" }), 3.5);
  assert.equal(normalGpa({ gpa: 4.4, gpaScale: "4.0" }), 4);
  assert.equal(normalGpa({ gpa: 4.5, gpaScale: "5.0" }), 3.6);
  assert.deepEqual([null, -1, 5.1, "4"].map((gpa) => normalGpa({ gpa, gpaScale: "4.0" })), [null, null, null, null]);
});

test("credits add passed exams, extra credits and planned classes without counting one twice", () => {
  const mine = student({ taken: { hug: 4, apush: 2, ib_bio: 3, de_eng: 2 }, extraCredits: 6 });
  const planned = plan({ 11: [card("calcbc"), card("hug")] }, [card("ib_hist")]);
  assert.deepEqual(rigorCredits(mine, planned), { earned: 12, planned: 6, total: 18 });
  assert.equal(rigorCredits(student({ extraCredits: 500 }), empty).earned, 60);
});

test("test score, GPA and credits together set the rating", () => {
  assert.equal(rating({ gpa: 3.9, ...sat(1400) }), "safety");
  assert.equal(rating({ gpa: 3.5, ...sat(1200) }), "target");
  assert.equal(rating({ gpa: 3.9, ...sat(1000) }), "reach");                   // below the middle 50%
  assert.equal(rating({ gpa: 2.5, ...sat(1200) }), "reach");
  assert.equal(rating({ gpa: 3.5, ...sat(1200) }, school({ admission_rate: .8 })), "target");
  assert.equal(rating({ gpa: 3.5, extraCredits: 30, ...sat(1400) }), "safety");
});

test("test-blind and unreported colleges skip the score, and no information gives no rating", () => {
  const blind = school({ name: "University of California-Davis" });
  assert.equal(rating({ gpa: 3.8, ...sat(400) }, blind), "target");
  assert.equal(rating({ gpa: 3.8, ...sat(400) }, school({ math_low: null })), "target");
  assert.equal(rating({}), "unknown");
  assert.equal(rating({ ibDiploma: true, ecTier: "national", sportLevel: "recruited" }), "unknown");
});

test("Ivy League and very low admit rates stay a lottery, and selective colleges are never safeties", () => {
  const best = { gpa: 4, extraCredits: 60, ibDiploma: true, ecTier: "national", sportLevel: "recruited", ...sat(1600) };
  assert.equal(rating(best, school({ admission_rate: .1 })), "lottery");
  assert.equal(rating(best, school({ id: 190415, admission_rate: .2 })), "lottery");   // Cornell, whatever the rate says
  assert.equal(rating({}, school({ admission_rate: .05 })), "lottery");
  assert.equal(rating(best, school({ admission_rate: .18 })), "reach");
  assert.equal(rating(best, school({ admission_rate: .3 })), "target");
  assert.equal(rating(best, school({ admission_rate: null })), "target");
});

test("IB Diploma, activities and sports each lift a rating, within a limit", () => {
  const base = { gpa: 3.2, ...sat(1200) };                                     // one point from the test
  const points = { ...base, gpa: 3.5 };                                        // two points, two short of a safety
  assert.equal(rating(points), "target");
  assert.equal(rating({ ...points, ibDiploma: true, ecTier: "leader" }), "safety");
  assert.equal(rating({ ...points, sportLevel: "recruited", ecTier: "active" }), "safety");
  assert.equal(rating({ ...base, gpa: 2.9 }), "reach");
  assert.equal(rating({ ...base, gpa: 2.9, ibDiploma: true }), "target");
  assert.equal(rating({ ...base, gpa: 2.9, ecTier: "national" }), "target");
  assert.equal(rating({ ...base, gpa: 2.9, sportLevel: "recruited" }), "target");
  assert.equal(rating({ ...base, ibDiploma: true, ecTier: "national", sportLevel: "recruited" }), "target");   // capped at two
  const { breakdown } = evaluateStudentFit(student({ ...points, ibDiploma: true, sportLevel: "varsity" }), empty, [school()]);
  assert.deepEqual(breakdown, { test: "helps", academics: "helps", ib: "helps", activities: "neutral", sports: "helps" });
});

test("saved activities fill in the activity level, and the student can change it", () => {
  assert.equal(ecTierOf(student({})), "none");
  assert.equal(ecTierOf(student({ saved: ["a", "b", "c", "d"] })), "active");
  assert.equal(ecTierOf(student({ saved: ["a"], ecTier: "none" })), "none");
});

test("GPA and fit answers stay in the browser: not in links, and not in plan requests", () => {
  const secret = { gpa: 3.87, gpaScale: "5.0", extraCredits: 17, ibDiploma: true, ecTier: "national", sportLevel: "recruited", language: "other", customLanguage: "Tamil" };
  const back = readLink(makeLink(student(secret)).split("shared/")[1]);
  for (const key of ["gpa", "gpaScale", "extraCredits", "ibDiploma", "ecTier", "sportLevel", "customLanguage"]) assert.equal(back[key], EMPTY[key], key);
  const body = question(student(secret), catalog);
  assert.equal(body.customLanguage, "Tamil");
  assert.deepEqual(body.languages, []);
  assert.doesNotMatch(JSON.stringify(body), /gpa|3\.87|extraCredits|ibDiploma|ecTier|sportLevel/);
  assert.equal(question(student({ ...secret, language: "french" }), catalog).customLanguage, "");
});
