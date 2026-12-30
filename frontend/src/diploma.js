// Virginia diploma check: credits the student has, plus the ones the plan adds.
// Everything happens in the browser. Nothing here is sent anywhere.
const CORE = { English: "english", Math: "math", Science: "science", History: "history" };

// A first guess for core classes: one credit for each high school year already in progress
export const guessed = (grade) => {
  const years = Math.max(0, Math.min(grade, 11) - 8);
  return Object.fromEntries(Object.values(CORE).map((s) => [s, years]));
};

export function planned(plan, { hasLanguage = false, econInPlan = false } = {}) {
  const sum = { english: 0, math: 0, science: 0, history: 0, language: 0, arts: 0, pe: 0, econ: 0, electives: 0 };
  const cards = [...plan.ib, ...plan.years.flatMap((y) => y.classes)];
  const credits = (c) => (c.year === "ib" ? Math.max(1, plan.years.filter((y) => y.grade >= 11).length) : 1);   // IB runs for two years
  let used = 0;
  plan.roadmap.filter((y) => y.grade >= 9).forEach((y) => y.core.forEach((c) => {
    if (CORE[c.subject]) { sum[CORE[c.subject]] += 1; if (c.advanced) used += 1; }
    else if (c.subject === "Language") { if (hasLanguage && !c.advanced) sum.language += 1; }
    else if (c.subject === "Career class") sum.arts += 1;
  }));
  let all = 0;
  cards.forEach((c) => {
    const n = credits(c);
    all += n;
    if (c.subject === "World languages") { sum.language += n; used += n; }
    if (c.subject === "Arts") { sum.arts += n; used += n; }
  });
  if (econInPlan && cards.some((c) => c.id === "micro" || c.id === "macro")) {
    sum.econ = 1;
    if (cards.some((c) => c.id === "micro") && cards.some((c) => c.id === "macro")) all -= 1;   // one class covers both exams
    if (all > used) used += 1;
  }
  sum.electives = Math.max(0, all - used);
  return sum;
}

export function check(diploma, have, adds) {
  // The Standard Diploma has one group for languages, arts and career classes
  const joined = (from) => (diploma.subjects.some((s) => s.id === "language") ? from : { ...from, arts: (from.arts ?? 0) + (from.language ?? 0) });
  const now = joined(have), later = joined(adds);
  let extra = 0;
  const rows = diploma.subjects.map((s) => {
    const total = (now[s.id] ?? 0) + (later[s.id] ?? 0);
    if (s.id !== "electives") extra += Math.max(0, total - s.credits);   // credits past the minimum count as electives
    return { ...s, have: now[s.id] ?? 0, adds: later[s.id] ?? 0, total };
  });
  rows.forEach((r) => {
    if (r.id === "electives") { r.adds += extra; r.total += extra; }
    r.left = Math.max(0, r.credits - r.total);
  });
  return { rows, left: rows.reduce((sum, r) => sum + r.left, 0) };
}
