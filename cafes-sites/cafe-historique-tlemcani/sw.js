// network-first: التحديثات تظهر فورا، ويعمل الموقع دون انترنت بعد أول زيارة
const C = 'site-v3';
const F = ['./', 'index.html', 'style.css', 'custom.css', 'app.js', 'extras.js', 'config.js', 'demo-banner.js', 'manifest.webmanifest'];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then((c) => c.addAll(F)).catch(() => {}));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return; // الطقس/الخطوط: شبكة مباشرة
  e.respondWith(
    fetch(e.request).then((r) => { const k = r.clone(); caches.open(C).then((c) => c.put(e.request, k)).catch(() => {}); return r; })
      .catch(() => caches.match(e.request).then((m) => m || caches.match('index.html')))
  );
});
