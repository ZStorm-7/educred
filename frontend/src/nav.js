// The site's map: four tabs, each with a few pages. The address of a page is "#/" and its path.
export const GROUPS = [
  { id: "mine", label: "My plan", pages: [["plan", "My classes"], ["plan/colleges", "My colleges"], ["plan/years", "Four years"], ["compare", "Compare"], ["proof", "Credit rules"]] },
  { id: "money", label: "Money", pages: [["cost", "College prices"], ["calculator", "Calculator"], ["cost/applying", "Applying"], ["cost/aid", "Aid"]] },
  { id: "next", label: "Next steps", pages: [["journey", "To-do list"], ["journey/careers", "Careers"], ["summary", "Summary"]] },
  { id: "help", label: "Help", pages: [["how", "How it works"]] },
];

const OPEN = ["calculator", "how"];   // these work before any question is answered
export const isOpen = (path) => OPEN.includes(path);

const PAGES = GROUPS.flatMap((group) => group.pages.map(([path, label]) => ({ path, label, group })));

// The page for an address. An unknown part after a known page falls back to that page.
export const findPage = (where) => PAGES.find((p) => p.path === where) ?? PAGES.find((p) => p.path === where.split("/")[0]) ?? null;

// Where a top tab goes. A new visitor lands on a page they can use right away, if the tab has one.
export const groupHome = (group, answered) => (answered ? group.pages[0] : group.pages.find(([path]) => isOpen(path)) ?? group.pages[0])[0];

// The order we suggest reading the pages in. Each one gets a "Next" button to the one after it.
const TOUR = ["plan", "plan/colleges", "plan/years", "cost", "calculator", "cost/applying", "cost/aid", "journey", "journey/careers", "summary"];
export const nextPage = (path) => {
  const at = TOUR.indexOf(path);
  return at < 0 || at === TOUR.length - 1 ? null : findPage(TOUR[at + 1]);
};
