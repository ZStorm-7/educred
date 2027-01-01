import test from "node:test";
import assert from "node:assert/strict";
import { countVisit } from "./analytics.js";

test("only the page name is counted, never the answers in a shared link", () => {
  const sent = [];
  globalThis.window = { umami: { track: (build) => sent.push(build({
    website: "id", hostname: "h", language: "en", screen: "1x1", title: "t",
    url: "https://h/#/shared/SECRET", referrer: "https://h/#/shared/SECRET" })) } };
  for (const where of ["plan", "shared/SECRET", "SECRET123"]) countVisit(where);
  delete globalThis.window;
  assert.deepEqual(sent.map((p) => p.url), ["/plan", "/shared", "/other"]);
  assert.ok(!JSON.stringify(sent).includes("SECRET"));
});
