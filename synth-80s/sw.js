/* Offline support: the app and its fonts are saved on the phone the first time it loads.
   Change CACHE (for example to 'neonkeys-2') after editing any file so phones fetch the new version. */
const CACHE = 'neonkeys-1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'fonts/fonts.css',
  'fonts/press-start-2p-400-latin.woff2', 'fonts/press-start-2p-400-latin-ext.woff2', 'fonts/chakra-petch-400-latin.woff2', 'fonts/chakra-petch-400-latin-ext.woff2',
  'fonts/chakra-petch-600-latin.woff2', 'fonts/chakra-petch-600-latin-ext.woff2', 'fonts/chakra-petch-700-latin.woff2', 'fonts/chakra-petch-700-latin-ext.woff2',
  'fonts/abril-fatface-400-latin.woff2', 'fonts/vt323-400-latin.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => { if (r.ok && new URL(e.request.url).origin === location.origin) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match('index.html'))));
});
