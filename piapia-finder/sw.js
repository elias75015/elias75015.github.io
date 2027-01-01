// Piapia Finder. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Piapia Finder : garde le jeu utilisable sans réseau. Réseau d'abord : une mise à jour du site arrive tout de suite.
const CACHE = 'piapia-11', FILES = ['./', './style.css', './jeu.js', './recits.js', './installer.js', './installer.html', './installer-page.js', './data/geo.js', './data/especes.js', './data/textes.js', './manifest.webmanifest', './icone-192.png'], MEDIA = 'piapia-media-1'; // changer le numéro de MEDIA si une photo ou un son est remplacé sous le même nom
const FONTS = 'https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700&family=Alegreya:ital,wght@0,400;0,500;0,700;1,400&family=Mynerve&display=swap';
const police = u => u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
async function garderPolices(c) { // alphabets latins seulement
  const r = await fetch(FONTS); if (!r.ok) return;
  await c.put(FONTS, r.clone());
  const urls = [...(await r.text()).matchAll(/\/\* latin(?:-ext)? \*\/[^}]*?url\(([^)]+)\)/g)].map(m => m[1]);
  await Promise.all(urls.map(async u => { const f = await fetch(u); if (f.ok) await c.put(u, f); }));
}
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(FILES.map(f => new Request(f, {cache:'no-cache'}))); await garderPolices(c).catch(() => {}); await self.skipWaiting();
})));
// Le cache est partagé avec les autres pages du site : on n'efface que les anciennes versions de Piapia Finder.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith('piapia-') && x !== CACHE && x !== MEDIA).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  if (police(u)) return e.respondWith((async () => {
    const c = await caches.open(CACHE), old = await c.match(q.url); if (old) return old;
    try { const r = await fetch(q.url, {credentials:'omit'}); if (r.ok) e.waitUntil(c.put(q.url, r.clone())); return r; } catch { return Response.error(); }
  })());
  if (u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  if (u.pathname.includes('/media/')) return e.respondWith((async () => { // photos et sons : gardés au premier affichage
    const c = await caches.open(MEDIA); let r = await c.match(u.href);
    if (!r) { r = await fetch(u.href); if (r.status !== 200) return r; await c.put(u.href, r.clone()).catch(() => {}); }
    const m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.get('range') || ''); if (!m) return r;
    const b = await r.arrayBuffer(), d = +m[1], f = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1; // les lecteurs audio demandent des morceaux
    return new Response(b.slice(d, f + 1), {status:206, headers:{'Content-Type':r.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range':`bytes ${d}-${f}/${b.byteLength}`, 'Content-Length':String(f - d + 1), 'Accept-Ranges':'bytes'}});
  })());
  e.respondWith((async () => {
    const c = await caches.open(CACHE), nav = q.mode === 'navigate', cle = nav ? (u.pathname.endsWith('/installer.html') ? './installer.html' : './') : q, old = await c.match(cle, {ignoreSearch:true});
    const net = fetch(q.url, {cache:'no-cache'}).then(async r => { if (r.ok) await c.put(cle, r.clone()); return r; });
    e.waitUntil(net.catch(() => {}));
    if (!old) return net;
    const tard = new Promise(ok => setTimeout(ok, 4000, null)); // réseau absent, en erreur ou muet depuis 4 s : la copie gardée
    const r = await Promise.race([net.catch(() => null), tard]);
    return r?.ok ? r : old;
  })());
});
