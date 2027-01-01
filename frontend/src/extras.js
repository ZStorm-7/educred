// Sums behind the newer features. Kept apart from the screens so they can be tested.
const SEMESTER_UNITS = ["credits", "semester credits", "semester units"];
export const YEAR_CREDITS = 30;

// What one class could be worth at each college that gives credit for it.
// Money is only worked out for semester credits, so quarter units are never mistaken for them.
export function classValue(card, colleges, tuitionFor) {
  return (card.colleges ?? []).filter((c) => c.kind === "credit").map((c) => {
    const college = colleges.find((x) => x.id === c.id);
    const tuition = college ? tuitionFor(college) : null;
    const money = tuition != null && SEMESTER_UNITS.includes(c.unit) ? Math.round((tuition / YEAR_CREDITS) * c.credits / 100) * 100 : null;
    return { id: c.id, short: c.short, credits: c.credits, unit: c.unit, money };
  });
}

// Homework and activities in one week, for the jar. Each activity counts as about 2 hours.
export const weekly = (hours, activities) => ({ classes: hours, activities: activities * 2, total: hours + activities * 2 });

export const classNames = (plan) => [...plan.ib, ...plan.years.flatMap((y) => y.classes)].map((c) => `${c.program} ${c.name}`);

// What changed since the saved time capsule
export function since(capsule, now) {
  return { added: now.filter((c) => !capsule.classes.includes(c)), gone: capsule.classes.filter((c) => !now.includes(c)) };
}

export const matches = (text, ...fields) => fields.join(" ").toLowerCase().includes(text.trim().toLowerCase());
