// What location changes, in plain functions so near.test.js can check them.

export function nearbyQuery(profile) {
  if (profile.near) return { ...profile.near, state: profile.state };
  return profile.state ? { state: profile.state } : null;
}

// Say honestly what we have for a state, and what we don't
export function stateOffers(state, withRules, catalog) {
  const district = catalog.virginia.districts.map((d) => d.name).join(" and ");
  return [
    withRules ? `Credit rules for ${withRules} ${withRules === 1 ? "college" : "colleges"} in ${state}` : `No credit rules for colleges in ${state} yet. We still link to their pages`,
    "In-state tuition for colleges in your state",
    state === "VA" || state === "FL" ? "Dual Enrollment transfer rules" : "No Dual Enrollment transfer rules yet (only Virginia and Florida)",
    state === "VA" ? `A Virginia diploma check, and class lists for high schools in ${district}` : "No diploma check or school class lists yet (only Virginia)",
  ];
}
