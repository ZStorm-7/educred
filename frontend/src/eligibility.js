// A first check for Virginia in-state tuition, and what a few national scholarships require.
// It is a screening, not a decision: only a college's residency office or the scholarship can decide.

export const CHECKED_ON = "2026-12-31";
export const LINKS = {
  equity: "https://law.lis.virginia.gov/vacode/title23.1/chapter5/section23.1-505.1/",
  domicile: "https://law.lis.virginia.gov/vacode/title23.1/chapter5/section23.1-503/",
  visas: "https://townhall.virginia.gov/l/ViewXML.cfm?textid=3334",
};

// Which statuses Virginia's guidelines let try for domicile (the visas link above)
export const CAN_TRY = ["h4_h1", "l2", "e", "g4", "a", "pending", "refugee"];
export const CANNOT = ["h4_h2", "f", "j", "m", "o3", "td", "r2", "b", "parole", "none"];
export const VISAS = [...CAN_TRY, ...CANNOT, "other"];
const EQUITY_BARRED = ["f", "m"];                // section 23.1-505.1 leaves these out
const EQUITY_ASK = ["j", "h4_h2", "other"];      // it leaves some J and H-3 holders out, so ask

export const ANSWERS = ["yes", "no"];

// va: { status, year, school, tax }. Returns "" (not asked), "domicile", "equity", "unclear" or "no"
export function virginiaCheck(va = {}) {
  const { status, year, school, tax } = va;
  if (!VISAS.includes(status)) return "";
  const domicile = status === "other" ? null : CANNOT.includes(status) ? false : year === "yes" ? true : year === "no" ? false : null;
  const equity = EQUITY_BARRED.includes(status) || school === "no" || tax === "no" ? false
    : school === "yes" && tax === "yes" && !EQUITY_ASK.includes(status) ? true : null;
  if (domicile) return "domicile";
  if (equity) return "equity";
  return domicile === null || equity === null ? "unclear" : "no";
}

// who: "residents" = citizens, green card holders (and for some, refugees). "us-school" = no citizenship
// rule for students at US high schools. "ask" = the page we read doesn't say.
export const SCHOLARSHIPS = [
  { id: "merit", name: "National Merit", who: "us-school", url: "https://www.nationalmerit.org/" },
  { id: "coke", name: "Coca-Cola Scholars", who: "residents", refugees: true, url: "https://www.coca-colascholarsfoundation.org/apply/" },
  { id: "gates", name: "The Gates Scholarship", who: "residents", url: "https://www.thegatesscholarship.org/scholarship" },
  { id: "jkc", name: "Jack Kent Cooke College Scholarship", who: "ask", url: "https://www.jkcf.org/our-scholarships/college-scholarship-program/how-to-apply/" },
  { id: "quest", name: "QuestBridge National College Match", who: "ask", url: "https://www.questbridge.org/apply-to-college/programs/national-college-match" },
];

// "yes" your status is allowed, "no" it isn't, "check" read their rules
export function statusFits(scholarship, profile) {
  const { residency } = profile;
  if (scholarship.who === "ask" || !residency) return "check";
  if (scholarship.who === "us-school") return residency === "intl" ? "check" : "yes";
  if (residency === "resident") return "yes";
  if (residency === "outstate") return "check";
  if (residency === "intl") return "no";
  const status = profile.va?.status;
  if (status === "refugee") return scholarship.refugees ? "yes" : "no";
  return status ? "no" : "check";
}
