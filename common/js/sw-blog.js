/* Lecture sans réseau, commune aux blogs. Chaque voyage-XXXX/sw.js pose self.BLOG puis charge ce fichier.
   Réseau d'abord : ce qui est publié arrive tout de suite. La copie gardée ne sert que si le réseau manque ou traîne. */
const NOM = 'blog-' + BLOG.nom + '-', PAGES = NOM + '1', PHOTOS = NOM + 'photos', MAX_PHOTOS = 150;
const COMMUN = ['css/blog.css', 'css/fontello.css', 'css/splide.min.css', 'font/fontello.woff2', 'js/appli.js', 'js/blog.js', 'js/splide.min.js', 'img/espText.png', 'img/franceText.png'].map(f => '../common/' + f);
const estPolice = u => u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
// une seule adresse par fichier : sans #, sans ?, et « voyage/ » vaut « voyage/index.html »
const cle = url => { const u = new URL(url, location); return u.origin + u.pathname.replace(/\/$/, '/index.html'); };

async function polices(c) { // alphabets latins seulement ; le coréen se garde à mesure qu'il s'affiche
  const r = await fetch(BLOG.polices); if (!r.ok) return;
  await c.put(BLOG.polices, r.clone());
  const urls = [...(await r.text()).matchAll(/\/\* latin(?:-ext)? \*\/[^}]*?url\(([^)]+)\)/g)].map(m => m[1]);
  await Promise.all(urls.map(async u => { const f = await fetch(u); if (f.ok) await c.put(u, f); }));
}
async function garder(c, f) { const r = await fetch(f); if (r.ok) await c.put(cle(f), r); }
async function articles() { // les récits, sans les photos
  const c = await caches.open(PAGES); let noms;
  if (BLOG.donnees) noms = (await (await fetch('./contenu.json', {cache: 'no-cache'})).json()).articles.map(a => a.id + '.json');
  else noms = [...(await (await fetch('./articles.html')).text()).matchAll(/class="articleEntry" id="([\w-]+)"/g)].flatMap(m => [m[1] + '.html', m[1] + 'ES.html']);
  const manquants = []; for (const n of noms) if (!await c.match(cle('./articles/' + n))) manquants.push(n);
  while (manquants.length) await Promise.allSettled(manquants.splice(0, 6).map(n => garder(c, './articles/' + n)));
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(PAGES);
  await Promise.all([...BLOG.pages, ...COMMUN].map(async f => { const r = await fetch(f); if (!r.ok) throw Error(f); await c.put(cle(f), r); }));
  await polices(c).catch(() => {}); await self.skipWaiting();
})()));
// le stockage est partagé avec les autres pages du site : on n'efface que les anciennes versions de ce blog
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith(NOM) && x !== PAGES && x !== PHOTOS).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'articles') e.waitUntil(articles().catch(() => {})); });

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  if (estPolice(u)) return e.respondWith((async () => {
    const c = await caches.open(PAGES), garde = await c.match(q.url); if (garde) return garde;
    try { const r = await fetch(q.url, {credentials: 'omit'}); if (r.ok) e.waitUntil(c.put(q.url, r.clone())); return r; } catch { return Response.error(); }
  })());
  // ni les fonds de carte, ni l'outil de carte (8 Mo, inutile sans réseau), ni les vidéos
  if (u.origin !== location.origin || u.pathname.includes('/sdk-ol/') || q.headers.has('range')) return;
  e.respondWith((async () => {
    const photo = /\/img\/diaporama\/|\/photos?\//.test(u.pathname), c = await caches.open(photo ? PHOTOS : PAGES), k = cle(q.url), garde = await c.match(k);
    const net = fetch(q).then(r => {
      if (r.status === 200) e.waitUntil(c.put(k, r.clone()).then(async () => { // les photos les plus anciennes laissent la place
        if (photo) { const tout = await c.keys(); await Promise.all(tout.slice(0, Math.max(0, tout.length - MAX_PHOTOS)).map(x => c.delete(x))); }
      }).catch(() => {}));
      return r;
    });
    if (!garde) return net;
    const r = await Promise.race([net.catch(() => null), new Promise(ok => setTimeout(ok, 4000, null))]);
    return r && r.status < 500 ? r : garde;
  })());
});
