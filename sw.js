// Service Worker: legt die App-Hülle ab, damit sie schnell startet und ohne Netz öffnet.
// Version erhöhen, wenn sich Dateien ändern.
const VERSION = 'agenten-v1';
const DATEIEN = [
  './', 'index.html', 'manifest.webmanifest',
  'assets/Temporis-KI-Logo.png',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((namen) => Promise.all(namen.filter((n) => n !== VERSION).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Nur eigene Dateien (GET) aus dem Cache bedienen. Aufrufe an andere Adressen (später n8n) gehen immer direkt raus.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((antwort) => {
        const kopie = antwort.clone();
        caches.open(VERSION).then((c) => c.put(req, kopie));
        return antwort;
      })
      .catch(() => caches.match(req).then((t) => t || caches.match('index.html')))
  );
});
