export const FILTERS = [
  ["all", "All", () => true],
  ["va", "Virginia", (c) => c.state === "VA"],
  ["uc", "University of California", (c) => /^uc/.test(c.key)],
  ["csu", "Cal State", (c) => /^csu/.test(c.key)],
  ["fl", "Florida", (c) => c.state === "FL"],
  ["other", "Other states", (c) => !["VA", "CA", "FL"].includes(c.state)],
];

// Virginia first, then A to Z
export function findColleges(list, text, filter) {
  const fits = FILTERS.find(([id]) => id === filter)[2];
  const words = text.trim().toLowerCase();
  return list.filter((c) => fits(c) && (!words || `${c.name} ${c.short}`.toLowerCase().includes(words) || c.state.toLowerCase() === words))
    .sort((a, b) => (b.state === "VA") - (a.state === "VA") || a.name.localeCompare(b.name));
}
