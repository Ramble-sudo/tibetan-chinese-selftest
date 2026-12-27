/* 藏汉逐句自测 · 离线缓存 Service Worker */
var CACHE = 'ls-selftest-v6-ghpages';
var ASSETS = [
  'index.html',
  '藏汉逐句自测.html',
  'audio/index.json',
  '安装与离线使用说明.html',
  'app_data_简体.js',
  'app_data_繁体.js',
  'manifest.json',
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png'
];
var HOME = new URL('藏汉逐句自测.html', self.location).href;

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(ASSETS.map(function (u) { return new URL(u, self.location).href })) })
      .then(function () { return self.skipWaiting() })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE }).map(function (k) { return caches.delete(k) }));
      })
      .then(function () { return self.clients.claim() })
  );
});

self.addEventListener('message', function (e) {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy) });
        }
        return res;
      }).catch(function () {
        if (req.mode === 'navigate') return caches.match(HOME);
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});
