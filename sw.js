// Offline-cache voor Bartje.
// Privacy: bij normaal gebruik maakt de app GEEN verbinding met de website. Alles komt uit deze cache.
// Alleen bij installatie en bij een nieuwe versie worden bestanden opgehaald. Een nieuwe versie ontstaat door
// CACHE hieronder te verhogen; de browser ziet dan bij het openen dat sw.js veranderd is en installeert hem.
// Let op: de browser zelf vraagt bij het openen van de app of sw.js is veranderd (gemeten: één verzoek per keer
// openen, antwoord meestal "niet gewijzigd"). Daarin zitten geen gegevens van de gebruiker; dit gedrag hoort bij
// de browser en kan de app niet uitzetten.
// Ritten, adressen en foto's staan hier niet in; die staan alleen in de opslag van de iPhone (IndexedDB).
const CACHE = 'bartje-v17';
const FILES = [
  './', 'index.html', 'app.js', 'ocr.js', 'pdf.js', 'manifest.webmanifest',
  'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'lib/tesseract.min.js', 'lib/worker.min.js',
  'lib/core/tesseract-core-lstm.wasm.js',
  'lib/core/tesseract-core-simd-lstm.wasm.js',
  'lib/core/tesseract-core-relaxedsimd-lstm.wasm.js',
  'lib/lang/eng.traineddata.gz'
];

// Installeren: alles in één keer, rechtstreeks van de website (niet uit de browsercache, zodat een update compleet is).
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

// Oude versies opruimen, ook die uit de tijd dat de app nog "Ritten" heette.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE && (k.startsWith('bartje-') || k.startsWith('ritten-'))).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Altijd eerst de cache. Alleen wat er (nog) niet in staat, wordt opgehaald.
self.addEventListener('fetch', e => {
  const req = e.request;
  const u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(m => {
    if (m) return m;
    if (req.mode === 'navigate') return caches.match('index.html').then(i => i || fetch(req));
    return fetch(req).catch(() => new Response('', { status: 504, statusText: 'Offline' }));
  }));
});
