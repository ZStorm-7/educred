// Keeps a copy of the site for when there's no internet. It always asks the server first,
// so a new version shows up right away.
const NAME = "educred-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Searches and colleges near a student are never kept
  if (e.request.method !== "GET" || url.origin !== location.origin || (url.search && url.pathname !== "/api/cost")) return;
  e.respondWith(fetch(e.request).then((reply) => {
    if (reply.ok) { const copy = reply.clone(); caches.open(NAME).then((c) => c.put(e.request, copy)); }
    return reply;
  }).catch(async () => (await caches.match(e.request)) ?? Response.error()));
});
