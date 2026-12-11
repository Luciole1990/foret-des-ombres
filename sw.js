const CACHE = 'foret-v41';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'fonts/almendra-latin-700-normal.woff2', 'fonts/almendra-latin-ext-700-normal.woff2', 'fonts/lora-latin-500-normal.woff2', 'fonts/lora-latin-700-normal.woff2', 'fonts/lora-latin-ext-500-normal.woff2', 'fonts/lora-latin-ext-700-normal.woff2', 'fonts/medievalsharp-latin-400-normal.woff2', 'fonts/medievalsharp-latin-ext-400-normal.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
