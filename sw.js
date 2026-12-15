/* Macht die App ohne Netz nutzbar. Mit Netz wird immer die neueste Fassung geladen. */
var CACHE = "einkaufsliste-v8";
var FILES = [
  "./", "index.html", "style.css", "fonts.css", "app.js", "einstellungen.js", "katalog.js",
  "manifest.webmanifest", "favicon.svg", "icon-192.svg", "icon-512.svg", "icon-maskable-512.svg"
];
self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); }));
  }));
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys
      .filter(function (k) { return k.indexOf("einkaufsliste-") === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () {
    return self.clients.claim();
  }));
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(request, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(request.url, { cache: "no-cache" }).then(function (response) {
        if (!response || !response.ok) return cached || response;
        cache.put(request, response.clone());
        return response;
      }).catch(function () {
        return cached || Response.error();
      });

      if (!cached) return network;

      /* Bei schlechtem Empfang nach 2,5 Sekunden die gespeicherte Fassung nehmen */
      var slow = new Promise(function (resolve) {
        setTimeout(function () { resolve(cached); }, 2500);
      });
      return Promise.race([network, slow]);
    });
  }));
});
