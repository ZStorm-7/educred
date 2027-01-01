// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { GROUPS, findPage, groupHome, isOpen, nextPage } from "./nav.js";
import { WORDS } from "./words.js";

const paths = GROUPS.flatMap((g) => g.pages.map(([path]) => path));

test("every page is in one tab only, and old addresses still work", () => {
  assert.equal(new Set(paths).size, paths.length);
  for (const old of ["plan", "proof", "cost", "calculator", "journey", "compare", "summary", "how"]) assert.equal(findPage(old).path, old);
  assert.equal(findPage("cost/aid").group.id, "money");
  assert.equal(findPage("cost/nothing").path, "cost");
  assert.equal(findPage("nothing"), null);
});

test("a new visitor's Money and Help tabs open a page that needs no answers", () => {
  const [mine, money, next, help] = GROUPS;
  assert.deepEqual([mine, money, next, help].map((g) => groupHome(g, false)), ["plan", "calculator", "journey", "how"]);
  assert.equal(groupHome(money, true), "cost");
  assert.ok(isOpen("calculator") && isOpen("how") && !isOpen("plan"));
});

test("the Next buttons walk through the pages once and stop", () => {
  const seen = ["plan"];
  for (let page = nextPage("plan"); page; page = nextPage(page.path)) seen.push(page.path);
  assert.equal(seen.at(-1), "summary");
  assert.equal(new Set(seen).size, seen.length);
  assert.ok(seen.every((p) => paths.includes(p)));
});

test("every tab and page has a Spanish name", () => {
  for (const name of [...GROUPS.map((g) => g.id), ...paths]) assert.ok(WORDS.es.nav[name], name);
});
