// Offline-cache voor Ritten.
// De app moet blijven werken als de website later offline wordt gehaald. Daarom:
// 1. bij installatie gaan ALLE bestanden in de cache, ook de tekstherkenning (ongeveer 15 MB);
// 2. een foutantwoord van de server (zoals 404 "niet gevonden") telt als "geen verbinding":
//    dan gebruikt de app de bewaarde versie.
// De ritten zelf staan hier niet in; die staan los in de opslag van de iPhone (IndexedDB).
const CACHE = 'ritten-v4';
const FILES = [
  './', 'index.html', 'ocr.js', 'manifest.webmanifest',
  'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'lib/tesseract.min.js', 'lib/worker.min.js',
  'lib/core/tesseract-core-lstm.wasm.js',
  'lib/core/tesseract-core-simd-lstm.wasm.js',
  'lib/core/tesseract-core-relaxedsimd-lstm.wasm.js',
  'lib/lang/eng.traineddata.gz'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('ritten-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Uit de cache halen; voor paginaverzoeken altijd terugvallen op index.html.
function fromCache(req) {
  return caches.match(req, { ignoreSearch: true }).then(m => {
    if (m) return m;
    if (req.mode === 'navigate') return caches.match('index.html');
    return new Response('', { status: 504, statusText: 'Offline' });
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;

  // Grote, onveranderlijke bestanden: eerst uit de cache.
  if (u.pathname.includes('/lib/')) {
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
      return r;
    }).catch(() => fromCache(req))));
    return;
  }

  // De rest: eerst het netwerk (zodat updates binnenkomen). Geen verbinding of een foutantwoord: bewaarde versie.
  e.respondWith(fetch(req).then(r => {
    if (!r.ok) return fromCache(req);
    const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c));
    return r;
  }).catch(() => fromCache(req)));
});
