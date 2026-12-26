// Runs in an n8n Code node, once for all items. Each item has the page we read
// ("page"), and the course numbers our rules use ("courses").
// If a course number is gone from the page, the college may have changed its rules.
function check(items) {
  const problems = [];
  for (const { url, colleges, courses, page } of items) {
    const who = colleges.length > 3 ? `${colleges.length} colleges` : colleges.join(", ");
    if (typeof page !== "string" || page.length < 2000) {
      problems.push(`${who}: couldn't read the page. Open it yourself: ${url}`);
      continue;
    }
    const gone = courses.filter((c) => !page.includes(c));
    if (gone.length === courses.length && courses.length > 0) problems.push(`${who}: the page has no course numbers in it, so check it by hand: ${url}`);
    else if (gone.length > 0) problems.push(`${who}: ${gone.join(", ")} not found. The rules may have changed: ${url}`);
  }
  return problems;
}
