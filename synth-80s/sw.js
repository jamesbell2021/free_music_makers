/* Offline support: the app and its fonts are saved on the phone the first time it loads.
   The page itself is fetched fresh whenever there is a connection. If you change a font or an icon, raise the number in CACHE. */
const PREFIX = 'neonkeys-', CACHE = PREFIX + '2';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'fonts/fonts.css',
  'fonts/press-start-2p-400-latin.woff2', 'fonts/chakra-petch-400-latin.woff2', 'fonts/chakra-petch-600-latin.woff2', 'fonts/chakra-petch-700-latin.woff2',
  'fonts/abril-fatface-400-latin.woff2', 'fonts/vt323-400-latin.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
// Caches are shared by every page on this web address, so only ever delete our own old ones.
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  const keep = r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(q.mode === 'navigate' ? './' : q, copy)); } return r; };
  if (q.mode === 'navigate') e.respondWith(fetch(q).then(keep).catch(() => caches.open(CACHE).then(c => c.match('./'))));
  else e.respondWith(caches.open(CACHE).then(c => c.match(q, { ignoreSearch: true })).then(hit => hit || fetch(q).then(keep)));
});
