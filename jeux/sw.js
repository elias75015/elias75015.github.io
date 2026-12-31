// Page des jeux sans réseau. À chaque changement de jeux.css, augmenter ?v= ici et dans index.html, sinon la nouvelle page s'affiche avec l'ancien style.
// Réseau d'abord : une mise à jour du site arrive tout de suite.
const CACHE = 'jeux-3', FICHIERS = ['./', './jeux.css?v=3', './jeux.js', './manifest.webmanifest', './icone-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
// le stockage est partagé avec les autres pages du site : on n'efface que les anciennes versions de celle-ci
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith('jeux-') && x !== CACHE).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || !q.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), cle = q.mode === 'navigate' ? './' : q, garde = await c.match(cle);
    const net = fetch(q).then(r => { if (r.ok) e.waitUntil(c.put(cle, r.clone())); return r; });
    if (!garde) return net;
    const r = await Promise.race([net.catch(() => null), new Promise(ok => setTimeout(ok, 4000, null))]);
    return r && r.ok ? r : garde;
  })());
});
