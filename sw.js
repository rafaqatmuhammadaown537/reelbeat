/* Reelbeat service worker: offline-first app shell */
var CACHE = 'reelbeat-v3';
var ASSETS = ['./', './index.html', './styles.css', './app.js', './manifest.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png'];

/* Web fonts (Anton display face + monospace numerals).
   They are cached best-effort and never block the install: a failing addAll()
   would reject the whole install and break offline mode, so they stay out of
   ASSETS. styles.css also declares a condensed system fallback stack, so the
   UI is complete even when the CDN is unreachable. */
var FONT_ASSETS = ['https://fonts.googleapis.com/css2?family=Anton&family=JetBrains+Mono:wght@500;700&display=swap'];
var FONT_ORIGINS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(ASSETS).then(function () {
      return Promise.all(FONT_ASSETS.map(function (url) {
        return fetch(url, { mode: 'no-cors' })
          .then(function (res) { return c.put(url, res); })
          .catch(function () { return null; }); // offline install still succeeds
      }));
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  var sameOrigin = url.origin === self.location.origin;
  var isFont = FONT_ORIGINS.indexOf(url.origin) !== -1;
  if (!sameOrigin && !isFont) return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: sameOrigin }).then(function (hit) {
        return hit || Response.error();
      });
    })
  );
});
