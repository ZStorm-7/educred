import { test } from "node:test";
import assert from "node:assert/strict";
import { classValue, matches, since, weekly } from "./extras.js";
import { season } from "./prefs.js";

const card = { colleges: [{ id: 1, short: "A", kind: "credit", credits: 3, unit: "credits" }, { id: 2, short: "B", kind: "credit", credits: 5, unit: "quarter units" },
  { id: 3, short: "C", kind: "exempt" }] };

test("a class is priced only in semester credits", () => {
  const found = classValue(card, [{ id: 1, tuition: 12000 }, { id: 2, tuition: 12000 }], (c) => c.tuition);
  assert.deepEqual(found.map((f) => [f.short, f.money]), [["A", 1200], ["B", null]]);
});

test("the jar, the time capsule, search and seasons", () => {
  assert.equal(weekly(10, 3).total, 16);
  assert.deepEqual(since({ classes: ["a", "b"] }, ["b", "c"]), { added: ["c"], gone: ["a"] });
  assert.equal(matches("COST", "College prices", "What each college costs"), true);
  assert.deepEqual([0, 3, 6, 9, 11].map(season), ["winter", "spring", "summer", "autumn", "winter"]);
});
