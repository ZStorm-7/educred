// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { creditsFor, fundingPlan, loanDefaults, project529, projectCollege4Year, projectLoan, schoolYear, toNumber } from "./calculator.js";
import { EMPTY } from "./profile.js";

const near = (actual, expected, by = 1) => assert.ok(Math.abs(actual - expected) <= by, `${actual} is not close to ${expected}`);
const save = (changes) => project529({ monthly: 50, startBalance: 0, annualRate: .06, startGrade: 6, ...changes });
const college = (changes) => projectCollege4Year({ tuition: 12000, housing: 10000, credits: 0, tuitionGrowth: 0, ...changes });
const borrow = (changes) => projectLoan({ principal: 10000, annualRate: .06, startGrade: 9, ...changes });

/* 529 */
test("$50 a month from grade 6 compounds through college", () => {
  const result = save();
  near(result.atCollegeStart, 5203.7);        // 84 months
  near(result.totalAtGraduation, 9316, 2);    // 132 months
  assert.equal(result.totalContributed, 6600);
  near(result.investmentGrowth, result.totalAtGraduation - 6600, .001);
});

test("each starting grade gives the right number of months", () => {
  const months = (startGrade, continueInCollege) => save({ startGrade, continueInCollege, annualRate: 0 }).totalContributed / 50;
  assert.deepEqual([6, 9, 12].map((g) => months(g, false)), [84, 48, 12]);
  assert.deepEqual([6, 9, 12].map((g) => months(g, true)), [132, 96, 60]);
});

test("a starting balance compounds, and no contributions in college stops the count at entry", () => {
  const result = save({ monthly: 0, startBalance: 1000, startGrade: 12, continueInCollege: false });
  near(result.atCollegeStart, 1000 * 1.005 ** 12, .001);
  assert.equal(result.totalAtGraduation, result.atCollegeStart);
  near(result.investmentGrowth, 61.68, .01);
});

/* Four years and credit */
test("sticker cost rises with the tuition increase, and housing stays", () => {
  const { years, total } = college({ tuitionGrowth: .03 });
  assert.deepEqual(years.map((y) => y.year), [1, 2, 3, 4]);
  near(years[3].tuition, 12000 * 1.03 ** 3, .001);
  assert.equal(years[3].housing, 10000);
  near(total, 12000 * (1 + 1.03 + 1.03 ** 2 + 1.03 ** 3) + 40000, .001);
  assert.equal(college().total, 88000);
});

test("full semesters are skipped every 15 credits", () => {
  const saved = (credits) => college({ credits }).creditSavings;
  assert.deepEqual([0, 14, 15, 29, 30, 45].map(saved), [0, 0, 11000, 11000, 22000, 33000]);
  assert.equal(college({ credits: 30 }).semestersSkipped, 2);
  assert.equal(saved(500), 88000);   // never more than eight semesters
});

test("per-credit value is a thirtieth of first-year tuition for each credit", () => {
  const saved = (credits) => college({ credits, saveMode: "per_credit", tuitionGrowth: .03 }).creditSavings;
  assert.deepEqual([0, 3, 15, 30].map(saved), [0, 1200, 6000, 12000]);
  assert.equal(saved(500), 48000);   // 120 credits at most
});

test("savings are spent before borrowing, and extra 529 money is left over", () => {
  const saved = { totalAtGraduation: 10000, totalContributed: 6000 };
  assert.deepEqual(fundingPlan({ total: 50000, creditSavings: 11000, saved }),
    { creditSavings: 11000, applied: 10000, contributions: 6000, growth: 4000, loan: 29000, leftOver: 0 });
  const rich = fundingPlan({ total: 16000, creditSavings: 11000, saved });
  assert.deepEqual([rich.applied, rich.contributions, rich.growth, rich.loan, rich.leftOver], [5000, 3000, 2000, 0, 5000]);
});

/* Loans */
test("college starts the year the grade says", () => {
  assert.deepEqual([6, 9, 12].map((startGrade) => borrow({ startGrade }).entryYear), [2034, 2031, 2028]);
  assert.equal(borrow({ currentYear: 2026 }).entryYear, 2030);
});

test("repaying after graduation adds interest, then pays off ten years later", () => {
  const loan = borrow();   // starts college in 2031, graduates in 2035
  // $2,500 each September, gathering interest for 51, 39, 27 and 15 months
  near(loan.accruedInterest, 2500 * .06 * (51 + 39 + 27 + 15) / 12, .001);
  near(loan.monthlyPayment, 11650 * .005 / (1 - 1.005 ** -120), .001);
  near(loan.totalInterest, loan.monthlyPayment * 120 - 10000, .001);
  assert.equal(loan.repaymentStartYear, 2035);   // December after a June graduation
  assert.equal(loan.payoffYear, 2045);
});

test("repaying right away has no interest in college and ends sooner", () => {
  const loan = borrow({ startWhen: "immediate" });
  assert.equal(loan.accruedInterest, 0);
  near(loan.monthlyPayment, 111.02, .01);
  near(loan.totalInterest, 3322.46, .1);
  assert.equal(loan.repaymentStartYear, 2031);
  assert.equal(loan.payoffYear, 2041);
  assert.ok(loan.totalInterest < borrow().totalInterest);
});

test("a longer term lowers the payment and costs more, and the payoff year moves", () => {
  const long = borrow({ termYears: 20 });
  assert.ok(long.monthlyPayment < borrow().monthlyPayment);
  assert.ok(long.totalInterest > borrow().totalInterest);
  assert.deepEqual([10, 15, 20].map((termYears) => borrow({ termYears }).payoffYear), [2045, 2050, 2055]);
});

test("no loan means no payment or years, and a zero rate splits the loan evenly", () => {
  const none = borrow({ principal: 0 });
  assert.deepEqual([none.monthlyPayment, none.totalInterest, none.repaymentStartYear, none.payoffYear], [0, 0, null, null]);
  assert.equal(borrow({ annualRate: 0 }).monthlyPayment, 10000 / 120);
});

/* Defaults */
test("students on a visa start from a private loan", () => {
  assert.deepEqual(loanDefaults({ residency: "" }), { federal: true, rate: 6.5 });
  for (const residency of ["visa", "intl"]) assert.deepEqual(loanDefaults({ residency }), { federal: false, rate: 9 });
});

test("credits come from the plan for that college, plus extra credits", () => {
  const student = { ...EMPTY, finished: true, taken: { hug: 4 }, extraCredits: 6 };
  const plan = { ib: [], years: [{ grade: 10, classes: [{ id: "csa" }] }], totals: [{ id: 1, semester: 13 }] };
  assert.equal(creditsFor(student, plan, 1), 19);   // the plan's total already counts passed exams
  assert.equal(creditsFor(student, plan, 2), 12);   // no rules: 3 a class, plus the extra 6
  assert.equal(creditsFor(student, null, 1), 9);
  assert.equal(creditsFor({ ...student, finished: false }, plan, 1), 0);
});

test("typed text becomes a safe number", () => {
  assert.deepEqual(["$12,500", "6.5%", "", "abc", "-4", "1e99"].map((t) => toNumber(t, 50000)), [12500, 6.5, 0, 0, 0, 50000]);
  assert.equal(schoolYear(new Date(2027, 0, 1)), 2026);
  assert.equal(schoolYear(new Date(2027, 8, 1)), 2027);
});
