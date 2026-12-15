// Skul SL service worker: pages you have opened keep working with no internet.
//  • /_next/static and icons: cache-first (they never change for a given URL)
//  • pages: network-first, falling back to the last saved copy, then to /offline
//  • never cached: /api/ (the AI tutor and anything personal) and /version (the "new version" check)
const CACHE = "skul-v13";
const SHELL = ["/", "/offline", "/offline.html", "/learn", "/practice", "/tools", "/flashcards", "/library", "/explore", "/courses", "/more", "/lis", "/lis/diagnostic", "/lis/profile", "/lis/map", "/lis/habits", "/lis/plan", "/lis/mock", "/lis/work", "/lis/school", "/lis/visual", "/lis/demo", "/lis/head", "/lis/report", "/account", "/notes", "/icon.svg", "/learnos", "/learnos/curriculum", "/learnos/rescue", "/learnos/assess", "/learnos/assess/maths-check", "/learnos/assess/english-check", "/learnos/intelligence", "/learnos/teacher", "/learnos/parent", "/learnos/admin", "/learnos/account", "/learnos/school", "/learnos/tools"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // external APIs (Wikipedia etc.) go straight to the network
  if (url.pathname.startsWith("/api/") || url.pathname === "/version") return; // never cached: the version check must always reach the server

  if (url.pathname.startsWith("/_next/static/") || /^\/(icon[a-z0-9-]*|apple-touch-icon)\.(png|svg)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("/offline.html") : Response.error()))
      )
  );
});
