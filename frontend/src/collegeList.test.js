import { test } from "node:test";
import assert from "node:assert/strict";
import { findColleges } from "./collegeList.js";

const list = [{ name: "Aa State", short: "AA", state: "TX", key: "aa" }, { name: "Virginia Tech", short: "VT", state: "VA", key: "vt" },
  { name: "University of California-Davis", short: "UC Davis", state: "CA", key: "ucd" }];

test("Virginia comes first, and search and filters work", () => {
  assert.deepEqual(findColleges(list, "", "all").map((c) => c.short), ["VT", "AA", "UC Davis"]);
  assert.deepEqual(findColleges(list, "davis", "all").map((c) => c.short), ["UC Davis"]);
  assert.deepEqual(findColleges(list, "tx", "all").map((c) => c.short), ["AA"]);
  assert.deepEqual(findColleges(list, "", "other").map((c) => c.short), ["AA"]);
});
