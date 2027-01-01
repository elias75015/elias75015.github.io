// CityFogWalk. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// CityFogWalk : garde le jeu utilisable sans réseau. Réseau d'abord : une mise à jour du site arrive tout de suite.
const CACHE = 'cityfogwalk-19', FILES = ['./', './villes.js', './graphe.js', './avatars.js', './vignettes.js', './succes.js', './carte.js', './relais.js', './salon.js', './jeu.js', './installer.js', './installer.html', './installer-page.js', './mqtt.min.js', './manifest.webmanifest', './icone-192.png'];
// Le plan (data/) change rarement : la copie gardée sert d'abord. À chaque nouveau plan, augmenter le numéro de DONNEES.
const DONNEES = 'cityfogwalk-plan-5';
const FONTS = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap';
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
// Le cache est partagé avec les autres pages du site : on n'efface que les anciennes versions de CityFogWalk.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith('cityfogwalk-') && x !== CACHE && x !== DONNEES).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));
async function plan(url) {
  const c = await caches.open(DONNEES), old = await c.match(url); if (old) return old;
  const r = await fetch(url); if (r.ok) await c.put(url, r.clone()); return r;
}
// appli installée : garder tout le plan de la ville choisie, bloc par bloc
self.addEventListener('message', e => { const v = e.data?.garder; if (/^[a-z]+$/.test(v)) e.waitUntil((async () => {
  const d = new URL(`data/${v}/`, self.registration.scope).href, blocs = new Set();
  await plan(d + 'graphe.json');
  for (const k of await (await plan(d + 'dalles.json')).json()) { const [i, j] = k.split('_').map(Number); blocs.add(Math.floor(i / 2) + '_' + Math.floor(j / 2)); }
  for (const b of blocs) await plan(d + 'b_' + b + '.json');
})().catch(() => {})); });
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  if (police(u)) return e.respondWith((async () => {
    const c = await caches.open(CACHE), old = await c.match(q.url); if (old) return old;
    try { const r = await fetch(q.url, {credentials:'omit'}); if (r.ok) e.waitUntil(c.put(q.url, r.clone())); return r; } catch { return Response.error(); }
  })());
  if (u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  if (u.pathname.includes('/cityfogwalk/data/')) return e.respondWith(plan(u.href));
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
