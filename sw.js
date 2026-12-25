/* sw.js — офлайн-кэш приложения «Чек-листы ОТК»
   v7.6: исправлен список ASSETS — только реально существующие файлы
   (c2.js/c3.js/manifest.json/иконки не существуют → addAll падал → новый SW не устанавливался) */
const CACHE_NAME = "otk-checklists-v7.6";
const ASSETS = [
  "./index.html",
  "./presets-a.js",
  "./patch-render.js",
  "./patch-bill.js",
  "./export-e2.js",
  "./export-e2-b.js",
  "./export-e2-c2.js",
  "./export-e2-c3.js",
  "./export-e2-c4a.js",
  "./export-e2-c4b.js",
  "./export-e2-c4c.js",
  "./export-e2-c4d.js",
  "./export-e2-c5.js",
  "./export-e2-c.js",
  "./xlsx-export.js"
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
