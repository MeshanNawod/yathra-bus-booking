// Yathra service worker: keeps the app (and saved e-tickets) available offline,
// and opens the app when a notification is tapped.
const CACHE = "yathra-v1";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg",
  "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js",
  "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Network first for the page (so updates arrive), cache first for everything else.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const isPage = e.request.mode === "navigate";
  e.respondWith(isPage
    ? fetch(e.request).then((r) => { caches.open(CACHE).then((c) => c.put("./index.html", r.clone())); return r; })
        .catch(() => caches.match("./index.html"))
    : caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => {
        if (r.ok && (e.request.url.startsWith(self.location.origin) || e.request.url.includes("cdn.jsdelivr.net") || e.request.url.includes("fonts.g")))
          caches.open(CACHE).then((c) => c.put(e.request, r.clone()));
        return r;
      })));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => c.url.includes(self.registration.scope));
    return open ? open.focus() : self.clients.openWindow("./index.html#trips");
  }));
});
