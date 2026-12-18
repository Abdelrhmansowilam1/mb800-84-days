/* Offline shell. The site is static, so the shell is cached once and every
   page keeps working without a connection. Pages are network-first: a new
   deploy lands on the next load, and the cache only answers when offline. */
var CACHE = 'mb800-v10';
var SHELL = [
    './', 'index.html', 'styles.css', 'study.js', 'app.js', 'sync.js', 'leaderboard.js',
    'data.js', 'content.js', 'covdata.js', 'labs.js', 'mb820.js', 'mb820ext.js', 'quiz.js',
    'external.js', 'mock800ext.js', 'mock820.js', 'why800.js', 'why800b.js', 'why820ext.js', 'whymore.js',
    'logo.svg', 'logo-dark.svg', 'favicon.svg', 'icon-16.png', 'icon-32.png', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png', 'apple-touch-icon.png', 'og.png', 'manifest.webmanifest', 'privacy.html', 'terms.html', 'coverage.html', '404.html'
];
self.addEventListener('install', function (e) {
    e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
    var req = e.request;
    if (req.method !== 'GET') return;
    var url = new URL(req.url);
    if (url.origin !== location.origin) return;
    if (url.pathname.indexOf('/api/') === 0) return;
    e.respondWith(
        fetch(req).then(function (res) {
            var copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
            return res;
        }).catch(function () {
            return caches.match(req).then(function (hit) { return hit || caches.match('index.html'); });
        })
    );
});
