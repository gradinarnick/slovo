// Слово: работа без интернета. Файлы приложения — сначала сеть, библиотеки и шрифты — из кэша.
const C = 'slovo-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.pathname.includes('/modules/')) return;
  const lib = /cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com\/firebasejs/.test(u.host + u.pathname);
  if (u.origin === location.origin) e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => {const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r}).catch(() => caches.match(e.request, {ignoreSearch: true})));
  else if (lib) e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(r => {const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r})));
});
