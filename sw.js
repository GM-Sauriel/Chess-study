// Change the version name after every update so phones pick up new files
const CACHE = 'chess-study-v6';
const SHELL = ['./', 'index.html', 'manifest.json', 'sf10.js',
  'icon-192.png', 'icon-512.png', 'maskable-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

// Pages: network first, so updates arrive by themselves. Everything else: cache first.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const save = res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; };
  const page = r.mode === 'navigate' || /\.(html|json)$/.test(new URL(r.url).pathname);
  const cached = () => caches.match(r, { ignoreSearch: true });
  e.respondWith(page
    ? fetch(r, { cache: 'no-cache' }).then(save).catch(() => cached().then(h => h || caches.match('index.html')))
    : cached().then(h => h || fetch(r).then(save)));
});
