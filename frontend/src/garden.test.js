import { test } from "node:test";
import assert from "node:assert/strict";
import { beds, blooms } from "./garden.js";

test("a class blooms only when a college gives credit for it", () => {
  assert.equal(blooms({ colleges: [{ kind: "exempt" }] }), false);
  assert.equal(blooms({ colleges: [{ kind: "none" }, { kind: "credit" }] }), true);
  assert.equal(blooms({}), false);
});

test("each year gets a stem, and IB gets its own", () => {
  const plan = { years: [{ grade: 9, classes: [] }, { grade: 10, classes: [{ id: "a" }] }], ib: [] };
  assert.deepEqual(beds(plan).map((b) => b.label), ["Grade 9", "Grade 10"]);
  assert.equal(beds({ ...plan, ib: [{ id: "b" }] }).at(-1).label, "IB");
});
