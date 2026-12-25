/* sw.js — офлайн-кэш приложения «Чек-листы ОТК» */
const CACHE_NAME = "otk-checklists-v7.3";
const ASSETS = [
  "./",
  "./index.html",
  "./presets-a.js",
  "./patch-render.js",
  "./patch-bill.js",
  "./export-e2.js",
  "./export-e2-b.js",
  "./c2.js",
  "./c3.js",
  "./c4a.js",
  "./c4b.js",
  "./c4c.js",
  "./c4d.js",
  "./c5.js",
  "./export-e2-c.js",
  "./xlsx-export.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => hit))
  );
});
