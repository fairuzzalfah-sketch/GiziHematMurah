const C = 'gizihemat-v1';
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then((c) => c.addAll(['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'])));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
// Cache dulu, perbarui di latar belakang. Panggilan AI dan Places tidak di-cache.
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || /generativelanguage|places\.googleapis/.test(r.url)) return;
  e.respondWith(caches.match(r).then((hit) => {
    const net = fetch(r).then((res) => {
      if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
