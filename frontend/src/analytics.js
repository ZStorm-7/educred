// Counts page visits with Umami, which uses no cookies. Only the page's name is sent,
// never the address: a shared link holds a student's answers in it.
export const pageName = (where) => {
  const first = where.split("/")[0];
  return /^[a-z]{1,20}$/.test(first) ? first : "other";
};

export function countVisit(where) {
  const send = () => {
    try {
      window.umami.track((auto) => ({
        website: auto.website, hostname: auto.hostname, language: auto.language, screen: auto.screen,
        title: "Educred", referrer: "", url: `/${pageName(where)}`,
      }));
    } catch { /* blocked or broken: counting must never break the page */ }
  };
  if (window.umami) send();
  else globalThis.document?.getElementById("umami-script")?.addEventListener("load", send, { once: true });   // still loading
}
