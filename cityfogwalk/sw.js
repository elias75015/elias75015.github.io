// CityFogWalk. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// CityFogWalk : garde le jeu utilisable sans réseau. Réseau d'abord : une mise à jour du site arrive tout de suite.
// À chaque publication : augmenter VERSION ici ET les « ?v= » de index.html (même numéro).
const VERSION = 32, CACHE = 'cityfogwalk-' + VERSION;
const FILES = ['./', ...['villes', 'graphe', 'avatars', 'vignettes', 'souvenirs', 'succes', 'carte', 'relais', 'salon', 'jeu', 'installer'].map(f => `./${f}.js?v=${VERSION}`), './installer.html', './installer-page.js', './mqtt.min.js', './manifest.webmanifest', './icone-192.png',
  ...['barlow-400', 'barlow-500', 'barlow-600', 'barlow-condensed-500', 'barlow-condensed-600', 'barlow-condensed-700'].flatMap(f => [`./polices/${f}.woff2`, `./polices/${f}-ext.woff2`])];
// Le plan (data/) change rarement : la copie gardée sert d'abord. À chaque nouveau plan, augmenter le numéro de DONNEES.
const DONNEES = 'cityfogwalk-plan-5';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(FILES.map(f => new Request(f, {cache:'no-cache'}))); await self.skipWaiting();
})));
// Le cache est partagé avec les autres pages du site : on n'efface que les anciennes versions de CityFogWalk.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith('cityfogwalk-') && x !== CACHE && x !== DONNEES).map(x => caches.delete(x))))
  .then(() => self.clients.claim()).then(migrer)));
// Jusqu'à la version 19, le graphe d'une ville était gardé dans graphe.json : on le remplace par plan.json, plus léger, pour que les villes gardées restent jouables sans réseau.
async function migrer() {
  const c = await caches.open(DONNEES);
  for (const q of await c.keys()) if (q.url.endsWith('/graphe.json')) try { const r = await plan(q.url.replace(/graphe\.json$/, 'plan.json')); if (r.ok) await c.delete(q); } catch {}
}
async function plan(url) {
  const c = await caches.open(DONNEES), old = await c.match(url); if (old) return old;
  const r = await fetch(url); if (r.ok) await c.put(url, r.clone()); return r;
}
// appli installée : garder tout le plan de la ville choisie, bloc par bloc
self.addEventListener('message', e => { const v = e.data?.garder; if (/^[a-z]+$/.test(v)) e.waitUntil((async () => {
  const d = new URL(`data/${v}/`, self.registration.scope).href, blocs = new Set();
  await plan(d + 'plan.json');
  for (const k of await (await plan(d + 'dalles.json')).json()) { const [i, j] = k.split('_').map(Number); blocs.add(Math.floor(i / 2) + '_' + Math.floor(j / 2)); }
  for (const b of blocs) await plan(d + 'b_' + b + '.json');
})().catch(() => {})); });
// première visite : les plans lus avant l'arrivée du service worker (ils sont encore dans le cache du navigateur)
self.addEventListener('message', e => { const l = e.data?.lus, base = new URL('data/', self.registration.scope).href;
  if (Array.isArray(l)) e.waitUntil(Promise.all(l.filter(u => typeof u === 'string' && u.startsWith(base)).map(u => plan(u).catch(() => {})))); });
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  if (u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  if (u.pathname.includes('/cityfogwalk/data/')) return e.respondWith(plan(u.href));
  // fichiers numérotés (?v=) et polices : la copie gardée est forcément la bonne, aucun aller-retour
  if (u.search.startsWith('?v=') || u.pathname.includes('/polices/')) return e.respondWith((async () => {
    const c = await caches.open(CACHE), old = await c.match(q.url); if (old) return old;
    try { const r = await fetch(q.url); if (r.ok) e.waitUntil(c.put(q.url, r.clone())); return r; }
    catch { return await c.match(q.url, {ignoreSearch:true}) || Response.error(); }
  })());
  e.respondWith((async () => {
    const c = await caches.open(CACHE), nav = q.mode === 'navigate', cle = nav ? (u.pathname.endsWith('/installer.html') ? './installer.html' : './') : q, old = await c.match(cle, {ignoreSearch:true});
    const net = fetch(q.url, {cache:'no-cache'}).then(async r => { if (r.ok) await c.put(cle, r.clone()); return r; });
    e.waitUntil(net.catch(() => {}));
    if (!old) return net;
    const tard = new Promise(ok => setTimeout(ok, 2000, null)); // réseau absent, en erreur ou muet depuis 2 s : la copie gardée
    const r = await Promise.race([net.catch(() => null), tard]);
    return r?.ok ? r : old;
  })());
});
