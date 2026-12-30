// garde l'appli d'écriture utilisable sans réseau ; ne touche ni à GitHub ni au reste du site
const CACHE = 'coree-4', FILES = ['./', './index.html', './leaflet.css', './admin.css', './leaflet.js', './trace.js', './carte.js', './lieux.js', './github.js', './admin.js', './manifest.webmanifest', './icone-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('coree-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try { const r = await fetch(e.request, {signal: AbortSignal.timeout(5000)}); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch { return (await c.match(e.request, {ignoreSearch: true})) || (e.request.mode === 'navigate' && await c.match('./index.html')) || Response.error(); }
  })());
});
