// Small choices saved in this browser: look, text size and which pages have been opened.
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private window */ } };

export const prefs = () => read("educred-prefs", {});
export function setPref(name, value) {
  const next = { ...prefs(), [name]: value };
  write("educred-prefs", next);
  applyPrefs();
}
export const season = (month) => ["winter", "spring", "summer", "autumn"][Math.floor(((month + 1) % 12) / 3)];
export function applyPrefs() {
  const p = prefs(), root = document.documentElement;
  root.dataset.season = season(new Date().getMonth());
  root.dataset.theme = p.evening ? "evening" : "day";
  root.dataset.text = p.large ? "large" : "normal";
}
export const visited = () => read("educred-seen", []);
export const visit = (path) => { if (path && !visited().includes(path)) write("educred-seen", [...visited(), path]); };
