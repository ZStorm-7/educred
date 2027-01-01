import { noFederalAid, rigorCredits } from "./insights.js";

// The money math behind the Calculator page. Plain functions, checked in calculator.test.js.
// Rates are fractions: 0.06 means 6% a year.

export const DEFAULTS = {
  grade: 9, monthly: 50, startBalance: 0, annualReturn: 6, tuitionGrowth: 3,
  loanRate: 6.5,
  privateRate: 9,   // our guess for a private or family loan. The student can change it
  termYears: 10,
};
export const GRADES = [6, 7, 8, 9, 10, 11, 12];
export const TERMS = [10, 15, 20];
const COLLEGE_YEARS = 4, YEAR_CREDITS = 30, SEMESTER_CREDITS = 15, SEMESTERS = 8;
const FIRST_MONTH = 8, GRADUATION_MONTH = 5;   // September and June, counting January as 0

// What is typed in a box, as a number from 0 to "most". Anything else counts as 0.
export function toNumber(text, most = 1000000) {
  const n = Number(String(text ?? "").replace(/[$,%\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.min(n, most) : 0;
}

// The school year that is running now is named by the year it started
export const schoolYear = (date) => (date.getMonth() >= 6 ? date.getFullYear() : date.getFullYear() - 1);

// Savings with money added at the end of each month, compounded monthly
function grow(balance, monthly, rate, months) {
  if (!rate) return balance + monthly * months;
  const factor = (1 + rate) ** months;
  return balance * factor + monthly * ((factor - 1) / rate);
}

// Grade 6 is seven years before college, grade 9 four and grade 12 one.
// Without "continueInCollege" we stop counting on the first day of college.
export function project529({ monthly, startBalance, annualRate, startGrade, collegeYears = COLLEGE_YEARS, continueInCollege = true }) {
  const before = Math.max(0, 13 - startGrade) * 12;
  const months = before + (continueInCollege ? collegeYears * 12 : 0);
  const rate = annualRate / 12;
  const atCollegeStart = grow(startBalance, monthly, rate, before);
  const totalAtGraduation = grow(startBalance, monthly, rate, months);
  const totalContributed = startBalance + monthly * months;
  return { atCollegeStart, totalAtGraduation, totalContributed, investmentGrowth: totalAtGraduation - totalContributed };
}

// Four years at the sticker price, and what the credit could take off it.
// Savings use the first year's price, so rising tuition never makes them look bigger.
export function projectCollege4Year({ tuition, housing, credits, saveMode = "semester", tuitionGrowth = 0.03 }) {
  const years = Array.from({ length: COLLEGE_YEARS }, (_, i) => {
    const price = tuition * (1 + tuitionGrowth) ** i;
    return { year: i + 1, tuition: price, housing, total: price + housing };
  });
  const total = years.reduce((sum, y) => sum + y.total, 0);
  const semesters = Math.min(SEMESTERS, Math.floor(credits / SEMESTER_CREDITS));
  const savings = saveMode === "per_credit"
    ? (tuition / YEAR_CREDITS) * Math.min(credits, YEAR_CREDITS * COLLEGE_YEARS)   // tuition only
    : semesters * ((tuition + housing) / 2);
  const creditSavings = Math.min(total, savings);
  return { years, total, semestersSkipped: saveMode === "per_credit" ? 0 : semesters, creditSavings, afterCredits: total - creditSavings };
}

// Who pays for what. Savings go to the bill first, and what is left has to be borrowed or paid.
export function fundingPlan({ total, creditSavings, saved }) {
  const due = Math.max(0, total - creditSavings);
  const applied = Math.min(due, saved.totalAtGraduation);
  const share = saved.totalAtGraduation > 0 ? applied / saved.totalAtGraduation : 0;
  const contributions = Math.min(applied, saved.totalContributed * share);
  return { creditSavings, applied, contributions, growth: applied - contributions,
    loan: due - applied, leftOver: saved.totalAtGraduation - applied };
}

const payment = (balance, rate, months) => (rate ? (balance * rate) / (1 - (1 + rate) ** -months) : balance / months);

// "currentYear" is the calendar year the current school year is counted from.
// Waiting until after graduation, a quarter of the loan is paid out each September and
// gathers simple interest until the first payment. That interest is then added to the loan.
export function projectLoan({ principal, annualRate, termYears = 10, startWhen = "after_grad", startGrade = 9,
  inSchoolYears = COLLEGE_YEARS, graceMonths = 6, currentYear = 2027 }) {
  const entryYear = currentYear + Math.max(0, 13 - startGrade);
  const now = startWhen === "immediate";
  // Months are counted from January of the entry year
  const first = now ? FIRST_MONTH : inSchoolYears * 12 + GRADUATION_MONTH + graceMonths;
  const months = termYears * 12;
  let accruedInterest = 0;
  if (!now) {
    for (let i = 0; i < inSchoolYears; i += 1) {
      accruedInterest += (principal / inSchoolYears) * annualRate * ((first - (FIRST_MONTH + i * 12)) / 12);
    }
  }
  const owed = principal > 0;
  const monthlyPayment = owed ? payment(principal + accruedInterest, annualRate / 12, months) : 0;
  return {
    entryYear,
    repaymentStartYear: owed ? entryYear + Math.floor(first / 12) : null,
    payoffYear: owed ? entryYear + Math.floor((first + months - 1) / 12) : null,
    accruedInterest,
    monthlyPayment,
    totalInterest: owed ? Math.max(0, monthlyPayment * months - principal) : 0,
  };
}

// A student who can't get federal Direct Loans starts from a private or family loan
export const loanDefaults = (profile) => (noFederalAid(profile)
  ? { federal: false, rate: DEFAULTS.privateRate } : { federal: true, rate: DEFAULTS.loanRate });

// Credits for one college: the plan's total there (passed exams and planned classes) plus any
// extra credits. Without rules for the college we estimate from the number of classes.
export function creditsFor(profile, plan, collegeId) {
  if (!profile.finished) return 0;
  const found = plan?.totals.find((t) => t.id === collegeId);
  if (!found) return rigorCredits(profile, plan).total;
  const extra = rigorCredits({ ...profile, taken: {} }, null).earned;   // only the extra credits
  return Math.round((found.semester + extra) * 10) / 10;
}
