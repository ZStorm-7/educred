// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { CANNOT, CAN_TRY, SCHOLARSHIPS, statusFits, virginiaCheck } from "./eligibility.js";
import { tuitionFor, yearCost } from "./insights.js";
import { INSIGHTS } from "./insightText.js";
import { EMPTY } from "./profile.js";
import { makeLink, readLink } from "./share.js";

globalThis.location ??= { origin: "http://x", pathname: "/" };
const uva = { state: "VA", tuition_in: 22000, tuition_out: 60000, housing: 15000 };
const va = (status, year = "yes", school = "no", tax = "no") => ({ status, year, school, tax });
const student = (changes) => ({ ...EMPTY, grade: 11, state: "VA", ...changes });
const open = (profile) => readLink(makeLink(profile).split("#/shared/")[1]);

test("domicile depends on the visa and a full year in Virginia", () => {
  for (const status of CAN_TRY) assert.equal(virginiaCheck(va(status)), "domicile", status);
  for (const status of CANNOT) assert.equal(virginiaCheck(va(status)), "no", status);
  assert.equal(virginiaCheck(va("h4_h1", "no")), "no");
  assert.equal(virginiaCheck(va("h4_h1", "")), "unclear");
  assert.equal(virginiaCheck(va("other")), "unclear");
  assert.equal(virginiaCheck({}), "");
});

test("tuition equity needs high school and tax returns, and leaves some visas out", () => {
  assert.equal(virginiaCheck(va("none", "yes", "yes", "yes")), "equity");
  assert.equal(virginiaCheck(va("h4_h1", "no", "yes", "yes")), "equity");
  assert.equal(virginiaCheck(va("f", "yes", "yes", "yes")), "no");
  assert.equal(virginiaCheck(va("m", "yes", "yes", "yes")), "no");
  assert.equal(virginiaCheck(va("j", "yes", "yes", "yes")), "unclear");
  assert.equal(virginiaCheck(va("none", "yes", "yes", "no")), "no");
});

test("the in-state price follows the check, only for Virginia colleges", () => {
  assert.equal(tuitionFor(uva, student({ residency: "visa" })), 22000);   // not checked yet: the estimate
  assert.equal(tuitionFor(uva, student({ residency: "visa", va: va("h4_h1") })), 22000);
  assert.equal(tuitionFor(uva, student({ residency: "visa", va: va("h4_h2") })), 60000);
  const maryland = { ...uva, state: "MD" };
  assert.equal(tuitionFor(maryland, student({ residency: "visa", state: "MD", va: va("h4_h2") })), 22000);
});

test("a shared link keeps the right price without saying anything about status", () => {
  for (const changes of [{ residency: "outstate" }, { residency: "intl" }, { residency: "visa", va: va("f") }]) {
    const back = open(student(changes));
    assert.equal(tuitionFor(uva, back), 60000);
    assert.equal(back.residency, "outstate");
    assert.deepEqual(back.va, {});
  }
  assert.equal(tuitionFor(uva, open(student({ residency: "visa", va: va("h4_h1") }))), 22000);
  const sent = atob(makeLink(student({ residency: "visa", va: va("h4_h1"), transfer: true, done: [INSIGHTS.en.journeyAid, INSIGHTS.es.journeyAid, "Hack Club"] }))
    .split("#/shared/")[1].replaceAll("-", "+").replaceAll("_", "/"));
  for (const private_ of ["visa", "h4_h1", "citizen", "ciudadan", "transfer", "residency"]) assert.ok(!sent.includes(private_), private_);
});

test("travel counts for students who live abroad", () => {
  assert.equal(yearCost(uva, student({ residency: "intl", state: "", travel: true })).travel, 1500);
});

test("scholarships that need citizenship are not shown as open to visa holders", () => {
  const fit = (id, changes) => statusFits(SCHOLARSHIPS.find((s) => s.id === id), student(changes));
  assert.equal(fit("coke", { residency: "resident" }), "yes");
  assert.equal(fit("coke", { residency: "visa", va: va("h4_h1") }), "no");
  assert.equal(fit("coke", { residency: "visa", va: va("refugee") }), "yes");
  assert.equal(fit("gates", { residency: "visa", va: va("refugee") }), "no");
  assert.equal(fit("merit", { residency: "visa", va: va("h4_h1") }), "yes");
  assert.equal(fit("coke", { residency: "visa" }), "check");
  assert.equal(fit("jkc", { residency: "resident" }), "check");
});
