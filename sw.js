// ضبط بی‌تپق: works offline after the first visit; the page itself is always fetched fresh when online
const CACHE = 'tapagh-v7';
const CORE = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // the episode file always comes from the network (the page keeps its own copy for offline use)
  if (new URL(req.url).pathname.endsWith('/pod.enc')) return;
  if (new URL(req.url).pathname.includes('/khalaghiat/v/')) return;   // the videos: played in parts, never kept
  if (new URL(req.url).pathname.endsWith('/link/daily.json')) return;   // asked for again every minute, always new: kept, it would pile up
  if (/\/duo\/(new\.json|cast\.py)$|\/link\/$/.test(new URL(req.url).pathname) && req.mode !== 'navigate') return;   // «دونفره» asks for these anew every time, for the same reason
  if (new URL(req.url).hostname.endsWith('.r2.cloudflarestorage.com')) return;   // the songs of the link part: that page keeps them itself
  if (req.mode === 'navigate') {
    // only the recorder's own page is kept for offline use; other pages here (cam/) always come from the network
    const root = new URL(req.url).pathname === new URL('./', self.registration.scope).pathname;
    if (!root) return;
    e.respondWith(fetch(req)
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./', copy)); return res; })
      .catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
