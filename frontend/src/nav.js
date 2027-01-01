// The site's map: four tabs, each with a few pages. The address of a page is "#/" and its path.
export const GROUPS = [
  { id: "mine", label: "My plan", pages: [["plan", "My classes", "Your advanced classes, year by year"], ["plan/colleges", "My colleges", "Credit and balance at your list"], ["plan/years", "Four years", "Regular classes and diploma"], ["compare", "Compare", "Saved plans side by side"], ["proof", "Credit rules", "Where each rule comes from"]] },
  { id: "money", label: "Money", pages: [["cost", "College prices", "What each college costs"], ["calculator", "Calculator", "Four years, credits and loans"], ["cost/applying", "Applying", "Fees and fee waivers"], ["cost/aid", "Aid", "Scholarships and residency"]] },
  { id: "next", label: "Next steps", pages: [["journey", "To-do list", "What to do this year"], ["journey/careers", "Careers", "Jobs that match your major"], ["summary", "Summary", "Print it for your counselor"], ["summary/family", "Family view", "Time and money in plain words"], ["summary/counselor", "For your counselor", "The questions to ask"]] },
  { id: "help", label: "Help", pages: [["how", "How it works", "How Educred works"], ["how/faq", "Questions?", "Answers to common questions"]] },
];

const OPEN = ["calculator", "how", "how/faq"];   // these work before any question is answered
export const isOpen = (path) => OPEN.includes(path);

const PAGES = GROUPS.flatMap((group) => group.pages.map(([path, label, about]) => ({ path, label, about, group })));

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
