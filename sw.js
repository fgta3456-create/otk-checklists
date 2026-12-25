/* sw.js — офлайн-кэш приложения «Чек-листы ОТК»
   v8.0: экспорт «Этап № 2 МК» — мержи шапки и фотоблока, высоты строк фото в пунктах, центрирование фото, печать landscape;
   список кэша — только реально существующие файлы (фикс v7.6 сохранён) */
const CACHE_NAME = "otk-checklists-v8.0";
const ASSETS = ["./", "./index.html", "./presets-a.js", "./patch-render.js", "./patch-bill.js", "./export-e2.js", "./export-e2-b.js", "./export-e2-c2.js", "./export-e2-c3.js", "./export-e2-c4a.js", "./export-e2-c4b.js", "./export-e2-c4c.js", "./export-e2-c4d.js", "./export-e2-c5.js", "./export-e2-c.js", "./xlsx-export.js"];
const INJECT = '<script>PRESETS={};</script><script src="./presets-a.js"></script><script src="./patch-render.js"></script><script src="./patch-bill.js"></script><script src="./export-e2.js"></script><script src="./export-e2-b.js"></script><script src="./export-e2-c2.js"></script><script src="./export-e2-c3.js"></script><script src="./export-e2-c4a.js"></script><script src="./export-e2-c4b.js"></script><script src="./export-e2-c4c.js"></script><script src="./export-e2-c4d.js"></script><script src="./export-e2-c5.js"></script><script src="./export-e2-c.js"></script>';
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE_NAME).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  var isIndex = (e.request.mode === "navigate") || /(^|\/)index\.html?$/.test(url.pathname);
  if (isIndex) {
    e.respondWith(
      caches.match("./index.html").then(function (hit) {
        return hit || fetch("./index.html");
      }).then(function (resp) {
        return resp.clone().text().then(function (t) {
          if (t.indexOf("patch-render.js") === -1 && t.lastIndexOf("</body>") !== -1) {
            var i = t.lastIndexOf("</body>");
            t = t.slice(0, i) + INJECT + t.slice(i);
          }
          return new Response(t, { headers: { "Content-Type": "text/html; charset=utf-8" } });
        });
      }).catch(function () { return caches.match("./"); })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (resp) {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(e.request, copy); });
        }
        return resp;
      }).catch(function () { return hit; });
    })
  );
});
