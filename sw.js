/* sw.js — офлайн-кэш приложения «Чек-листы ОТК»
   v8.6: 4 пресета ВК (ЗРА, насосы, нерж. прокат, ПВХ) + поля шапки ВК + экспорт XLSX «Чек-лист ВК» по юзерским шаблонам
   v8.7: «Постановщик задачи» вместо «Поставщика задач», «Заказчик» удалён; лого АкваРайм в строке 1 XLSX ВК (export-vk-logo-a/b.js);
         блок «производитель работ / сварщик / удостоверение» — только в Этапе № 2 МК
   v8.8: 5-й пресет ВК — Кабель (витая пара, КИС, комплектующие СКС) — по юзерской кабельной форме
   список кэша — только реально существующие файлы */
const CACHE_NAME = "otk-checklists-v8.8";
const ASSETS = ["./", "./index.html", "./app.js", "./presets-a.js", "./patch-render.js", "./patch-bill.js", "./export-e2.js", "./export-e2-b.js", "./export-e2-c2.js", "./export-e2-c3.js", "./export-e2-c4a.js", "./export-e2-c4b.js", "./export-e2-c4c.js", "./export-e2-c4d.js", "./export-e2-c5.js", "./export-e2-c.js", "./xlsx-export.js", "./presets-vk.js", "./presets-vk-b.js", "./export-vk-logo-a.js", "./export-vk-logo-b.js", "./export-vk.js", "./export-vk-b.js"];
const INJECT = '<script>PRESETS={};</script><script src="./presets-a.js"></script><script src="./patch-render.js"></script><script src="./patch-bill.js"></script><script src="./export-e2.js"></script><script src="./export-e2-b.js"></script><script src="./export-e2-c2.js"></script><script src="./export-e2-c3.js"></script><script src="./export-e2-c4a.js"></script><script src="./export-e2-c4b.js"></script><script src="./export-e2-c4c.js"></script><script src="./export-e2-c4d.js"></script><script src="./export-e2-c5.js"></script><script src="./export-e2-c.js"></script><script src="./presets-vk.js"></script><script src="./presets-vk-b.js"></script><script src="./export-vk-logo-a.js"></script><script src="./export-vk-logo-b.js"></script><script src="./export-vk.js"></script><script src="./export-vk-b.js"></script>';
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
