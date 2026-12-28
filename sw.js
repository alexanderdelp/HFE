// Legt alle Dateien aus dateien.js auf dem Gerät ab, damit das Spiel offline läuft.
importScripts('dateien.js');
const NAME = 'hfe-' + self.HFE.version;
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(NAME).then((c) => c.addAll(['./', 'dateien.js', ...self.HFE.dateien.filter((d) => d !== 'sw.js')].map((d) => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((n) => n.startsWith('hfe-') && n !== NAME).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
