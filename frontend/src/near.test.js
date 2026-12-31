// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { nearbyQuery, stateOffers } from "./near.js";
import { EMPTY, question } from "./profile.js";
import { makeLink } from "./share.js";

globalThis.location ??= { origin: "http://x", pathname: "/" };
const catalog = { virginia: { districts: [{ name: "Prince William County" }, { name: "Stafford County" }] }, exams: [] };

test("a location is used first, then the state, then nothing", () => {
  assert.deepEqual(nearbyQuery({ ...EMPTY, near: { lat: 38.7, lon: -77.5 }, state: "VA" }), { lat: 38.7, lon: -77.5, state: "VA" });
  assert.deepEqual(nearbyQuery({ ...EMPTY, state: "MD" }), { state: "MD" });
  assert.equal(nearbyQuery(EMPTY), null);
});

test("states without our extras are told so", () => {
  assert.match(stateOffers("VA", 17, catalog).join(), /diploma check, and class lists for 2 county/);
  const ohio = stateOffers("OH", 0, catalog).join();
  assert.match(ohio, /No credit rules/);
  assert.match(ohio, /No diploma check/);
});

test("the location never goes into a shared link or a plan", () => {
  const mine = { ...EMPTY, grade: 10, state: "VA", near: { lat: 38.7, lon: -77.5 } };
  const sent = Buffer.from(makeLink(mine).split("shared/")[1], "base64url").toString();
  assert.ok(!sent.includes("38.7") && !sent.includes("near"));
  assert.ok(!("near" in question(mine, catalog)));
});
