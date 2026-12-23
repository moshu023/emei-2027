const CACHE_NAME = "emei-2027-v13";
const ASSETS = [
  "./",
  "./index.html",
  "./images/cd-dongjiao.jpg",
  "./images/cd-heming-tea.jpg",
  "./images/cd-jiuyanqiao.jpg",
  "./images/cd-panda.jpg",
  "./images/cd-peoples-park.jpg",
  "./images/cd-taikooli.jpg",
  "./images/food-01-doufunao.jpg",
  "./images/food-02-kabing.jpg",
  "./images/food-03-qiaojiao.jpg",
  "./images/food-04-tianpiya.jpg",
  "./images/food-05-bbq.jpg",
  "./images/food-08-guokui.jpg",
  "./images/food-09-bingfen.jpg",
  "./images/food-11-danhonggao.jpg",
  "./images/food-12-youzha.jpg",
  "./images/food-14-hotpot.jpg",
  "./images/hero-jinding-snow.jpg",
  "./images/hotel-cd-atour-ext.jpg",
  "./images/hotel-cd-atour-room.jpg",
  "./images/hotel-emei-ext.jpg",
  "./images/hotel-emei-room.jpg",
  "./images/hotel-emei-tub.jpg",
  "./images/scenery-01-jinding.jpg",
  "./images/scenery-02-aerial.jpg",
  "./images/scenery-02-cablecar.jpg",
  "./images/scenery-03-leidongping.jpg",
  "./images/scenery-03b-snowwalk.jpg",
  "./images/scenery-06-forest-spring.jpg"
];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith(".html")) {
    e.respondWith(
      Promise.race([
        fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 3500))
      ]).catch(() =>
        caches.match(req).then((r) => r || caches.match("./index.html") || caches.match("./"))
      )
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
