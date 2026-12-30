// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { check, guessed, planned } from "./diploma.js";

const { diplomas } = JSON.parse(readFileSync(new URL("../../data/virginia.json", import.meta.url)));
const core = (names = {}) => ["English", "Math", "Science", "History"].map((subject) => ({ subject, name: "x", advanced: Boolean(names[subject]) }));
const year = (grade, names) => ({ grade, core: [...core(names), ...(grade < 12 ? [{ subject: "Language", advanced: false }] : [])] });
const plan = (classes, names = {}) => ({ ib: [], years: [10, 11, 12].map((g) => ({ grade: g, classes: classes.filter((c) => c.year === g) })), roadmap: [10, 11, 12].map((g) => year(g, names[g])) });

test("four years of core classes meet the core rules", () => {
  const { rows } = check(diplomas.advanced, guessed(9), planned(plan([]), { hasLanguage: true }));
  for (const id of ["english", "math", "science", "history"]) assert.equal(rows.find((r) => r.id === id).left, 0);
  assert.equal(rows.find((r) => r.id === "language").left, 1);
  assert.equal(rows.find((r) => r.id === "pe").left, 2);
});

test("a core class that is advanced isn't counted twice", () => {
  const sum = planned(plan([{ id: "lang", subject: "English", year: 11 }], { 11: { English: true } }));
  assert.equal(sum.english, 3);
  assert.equal(sum.electives, 0);
});

test("extra classes become electives", () => {
  const sum = planned(plan([{ id: "csa", subject: "Math & computing", year: 11 }]));
  assert.equal(sum.electives, 1);
  const { rows } = check(diplomas.standard, guessed(9), sum);
  assert.equal(rows.find((r) => r.id === "electives").total, 4);   // the class, plus a fourth math, science and history credit
});

test("one economics class covers both exams and the state's economics credit", () => {
  const classes = [{ id: "micro", subject: "History & social science", year: 12 }, { id: "macro", subject: "History & social science", year: 12 }];
  const sum = planned(plan(classes), { econInPlan: true });
  assert.equal(sum.econ, 1);
  assert.equal(sum.electives, 0);
  assert.equal(planned(plan(classes)).econ, 0);   // other schools may not count it
});

test("credits left never go below zero, and a finished student has none", () => {
  const full = Object.fromEntries(diplomas.advanced.subjects.map((s) => [s.id, s.credits + 1]));
  assert.equal(check(diplomas.advanced, full, planned(plan([]))).left, 0);
});
