// Turns a plan into a garden: one stem for each year, one leaf for each class.
// A class that can earn credit at one of the student's colleges blooms into a flower.
export const blooms = (card) => (card.colleges ?? []).some((c) => c.kind === "credit");

export function beds(plan) {
  const years = plan.years.map((y) => ({ label: `Grade ${y.grade}`, cards: y.classes }));
  return plan.ib.length ? [...years, { label: "IB", cards: plan.ib }] : years;
}
