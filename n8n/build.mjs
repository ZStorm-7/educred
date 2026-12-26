// Makes educred-page-check.json, which you import into n8n. Run: node n8n/build.mjs
import { readFileSync, writeFileSync } from "node:fs";

const check = readFileSync(new URL("check.js", import.meta.url), "utf8");
const code = `${check}
const sources = $("One page at a time").all().map((i) => i.json);
const pages = $input.all().map((i) => i.json.data);
const problems = check(sources.map((s, i) => ({ ...s, page: pages[i] })));
return problems.length ? [{ json: { count: problems.length, message: "Educred monthly check\\n\\n" + problems.join("\\n") } }] : [];`;
const node = (id, name, type, typeVersion, x, parameters, more = {}) =>
  ({ id, name, type: `n8n-nodes-base.${type}`, typeVersion, position: [x, 300], parameters, ...more });
const nodes = [
  node("1", "Once a month", "scheduleTrigger", 1.2, 0, { rule: { interval: [{ field: "months", triggerAtDayOfMonth: 1, triggerAtHour: 9 }] } }),
  node("2", "Get our list of pages", "httpRequest", 4.2, 220, { url: "https://educred.deployxa.online/api/sources", options: {} }),
  node("3", "One page at a time", "code", 2, 440, { jsCode: "return $input.all();" }),
  node("4", "Open the college page", "httpRequest", 4.2, 660, { url: "={{ $json.url }}", options: { timeout: 30000, response: { response: { neverError: true, responseFormat: "text", outputPropertyName: "data" } } } },
    { onError: "continueRegularOutput" }),
  node("5", "Find missing courses", "code", 2, 880, { jsCode: code }),
];
const link = (to) => ({ main: [[{ node: to, type: "main", index: 0 }]] });
const connections = Object.fromEntries(nodes.slice(0, -1).map((n, i) => [n.name, link(nodes[i + 1].name)]));
writeFileSync(new URL("educred-page-check.json", import.meta.url), `${JSON.stringify({ name: "Educred: did a college change its rules?", nodes, connections, settings: { executionOrder: "v1" } }, null, 2)}\n`);
console.log("Made educred-page-check.json");
