/* Carte du blog Corée : trois couches (itinéraire principal, balades, lieux des articles), un menu par couche, des bulles qui mènent aux articles. */
Blog.remplir('carte').then(data => {
  const {el, short, day, byDate} = Blog, $ = s => document.querySelector(s), menu = $('.liste'), liste = $('.liste > ul'), main = $('#mainContent'), large = innerWidth > 860;
  const ROUGE = '#d3261c', VIOLET = '#6d28a8', COREE = [[33.1, 125.6], [38.5, 129.6]], MODES = {pied: 'à pied', velo: 'à vélo', voiture: 'en voiture', bus: 'en bus', train: 'en train', bateau: 'en bateau', avion: 'en avion'};
  const decoder = s => { const l = []; let k = 0, a = 0, b = 0; const un = () => { let r = 0, d = 0, c; do { c = s.charCodeAt(k++) - 63; r |= (c & 31) << d; d += 5; } while (c >= 32); return r & 1 ? ~(r >> 1) : r >> 1; }; while (k < s.length) { a += un(); b += un(); l.push([a / 1e5, b / 1e5]); } return l; };
  const km = x => (x < 10 ? String(x).replace('.', ',') : Math.round(x)) + ' km', trajet = e => [day(e.date), `${km(e.km)} ${MODES[e.transport] || ''}`.trim()].join(', ');

  /* ---------- données ---------- */
  const etapes = data.etapes.filter(e => e.trace).sort(byDate).map(e => ({...e, lignes: e.trace.map(decoder)})), principal = etapes.filter(e => e.genre !== 'balade'), balades = etapes.filter(e => e.genre === 'balade');
  const lieux = []; // un point par article, un point par passage situé
  for (const a of [...data.articles].sort(byDate)) {
    const p = a.lat != null ? a : data.etapes.find(e => e.de === a.id), art = {id: a.id, titre: a.titre, nom: a.lieu || a.titre, date: a.date, auteur: a.auteur, passages: []};
    for (const x of a.lieux || []) { const b = x.balade && balades.find(e => e.id === x.balade); if (x.balade && !b) continue; const q = {id: `${a.id}~${x.k}`, article: art, nom: b ? b.nom : x.lieu, balade: b || null, ll: b ? b.lignes[0][0] : [x.lat, x.lon]}; art.passages.push(q); if (b) (b.recits ??= []).push(q); }
    if (p?.lat != null) art.ll = [p.lat, p.lon]; if (art.ll || art.passages.length) lieux.push(art);
  }

  /* ---------- carte ---------- */
  main.classList.add('carte'); const map = L.map(main, {zoomControl: false, bounceAtZoomLimits: false}); map.attributionControl.setPrefix('');
  L.control.zoom({position: 'topright', zoomInTitle: 'Zoomer', zoomOutTitle: 'Dézoomer'}).addTo(map); L.control.scale({imperial: false, position: 'bottomright'}).addTo(map);
  const FONDS = {'OpenStreetMap': L.tileLayer('https://{s}.tile.thunderforest.com/landscape/{z}/{x}/{y}.png?apikey=39cfa021a92541bdbcac02cf76e3a2ce', {maxZoom: 20, attribution: '© OpenStreetMap, Thunderforest'}), 'National Geographic': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}', {maxNativeZoom: 12, maxZoom: 20, attribution: '© Esri, National Geographic'})};
  FONDS.OpenStreetMap.addTo(map);

  const bulle = (...k) => el('div', {className: 'bulle'}, ...k.filter(Boolean)), lien = (href, t) => el('a', {href, textContent: t}), p = t => el('p', {textContent: t});
  const versPassage = q => lien(`articles.html#${q.id}`, `Lire le passage dans « ${q.article.titre} »`);
  const cibles = new Map(), montres = {principal: true, balades: true, lieux: true}, traits = [];
  for (const e of etapes) { // un trait large et invisible rend le tracé facile à toucher
    const balade = e.genre === 'balade', couleur = balade ? VIOLET : ROUGE, g = L.featureGroup();
    for (const l of e.lignes) { L.polyline(l, {color: '#fff', weight: 8, opacity: .85, interactive: false}).addTo(g); L.polyline(l, {color: couleur, weight: 4, dashArray: ['avion', 'bateau'].includes(e.transport) ? '2 9' : null, interactive: false}).addTo(g); L.polyline(l, {weight: 30, opacity: 0}).addTo(g); }
    if (!balade) for (const b of [e.lignes[0][0], e.lignes[e.lignes.length - 1].slice(-1)[0]]) L.circleMarker(b, {radius: 5, color: couleur, weight: 3, fillColor: '#fff', fillOpacity: 1, interactive: false}).addTo(g);
    g.bindPopup(() => bulle(el('b', {textContent: e.nom}), p(trajet(e)), e.note && p(e.note), ...(e.recits || []).map(versPassage)), {maxWidth: 260});
    traits.push({g, visible: () => balade ? montres.balades || montres.lieux && !!e.recits : montres.principal});
    cibles.set(e.id, {cadre: g.getBounds(), couche: balade ? 'balades' : 'principal', ouvrir: () => g.openPopup(milieu(e.lignes))});
  }
  const milieu = lignes => { const l = lignes.reduce((a, b) => b.length > a.length ? b : a); return l.length > 2 ? l[l.length >> 1] : [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2]; };
  // repères : ceux qui tombent au même endroit partagent une bulle
  const points = L.layerGroup(), places = new Map(), place = ll => { const k = ll.map(v => v.toFixed(3)).join(); if (!places.has(k)) places.set(k, {ll, articles: [], passages: []}); return places.get(k); };
  for (const a of lieux) { if (a.ll) place(a.ll).articles.push(a); for (const q of a.passages) place(q.ll).passages.push(q); }
  for (const s of places.values()) {
    const grand = s.articles.length > 0, n = s.articles.length > 1 ? s.articles.length : '';
    const m = L.marker(s.ll, {icon: L.divIcon({className: grand ? 'repere' : 'repere petit', html: el('span', {}, ...(n ? [el('b', {textContent: n})] : [])), iconSize: grand ? [40, 48] : [36, 36], iconAnchor: grand ? [20, 46] : [18, 18], popupAnchor: grand ? [0, -40] : [0, -10]}), title: grand ? s.articles.map(a => a.titre).join(', ') : s.passages.map(q => q.nom).join(', '), zIndexOffset: grand ? 500 : 0}).addTo(points);
    m.bindPopup(() => bulle(...s.articles.flatMap(a => [el('b', {textContent: a.nom}), p([day(a.date), a.auteur && 'par ' + a.auteur].filter(Boolean).join(', ')), lien(`articles.html#${a.id}`, `Lire « ${a.titre} »`)]), ...s.passages.flatMap(q => [el('b', {textContent: q.nom}), q.balade && p(trajet(q.balade)), versPassage(q)])), {maxWidth: 260});
    for (const a of s.articles) cibles.set(a.id, {ll: s.ll, couche: 'lieux', ouvrir: () => m.openPopup()}); for (const q of s.passages) cibles.set(q.id, {ll: s.ll, cadre: q.balade && cibles.get(q.balade.id).cadre, couche: 'lieux', ouvrir: () => m.openPopup()});
  }
  const appliquer = () => { for (const t of traits) t.visible() ? t.g.addTo(map) : t.g.remove(); montres.lieux ? points.addTo(map) : points.remove(); };

  /* ---------- menu ---------- */
  const ouvreur = el('button', {type: 'button', className: 'ouvrir', textContent: 'Itinéraire, balades et lieux'}), deplier = (b, on) => { b.setAttribute('aria-expanded', on); }, fermer = () => deplier(ouvreur, false); deplier(ouvreur, false);
  ouvreur.onclick = () => deplier(ouvreur, ouvreur.getAttribute('aria-expanded') !== 'true'); menu.prepend(ouvreur); document.addEventListener('click', e => { if (!menu.contains(e.target)) fermer(); }); document.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
  const cocher = {}, marquer = a => { liste.querySelectorAll('[aria-current]').forEach(x => x.removeAttribute('aria-current')); a?.setAttribute('aria-current', 'true'); };
  const montrer = (k, on) => { montres[k] = on; if (cocher[k]) cocher[k].checked = on; appliquer(); };
  const MARGES = {paddingTopLeft: [40, 60], paddingBottomRight: [56, 40]};
  function aller(id, a) {
    const c = cibles.get(id); if (!c) return false; map.closePopup(); montrer(c.couche, true); fermer(); marquer(a || liste.querySelector(`[data-id="${CSS.escape(id)}"]`));
    if (c.cadre) map.fitBounds(c.cadre, {...MARGES, maxZoom: 16, animate: false}); else map.setView(c.ll, 14, {animate: false}); c.ouvrir(); return true;
  }
  const entree = (id, texte, detail, cls = '') => { const a = el('a', {href: '#' + id, className: cls}, el('span', {}, texte, ...(detail ? [el('small', {textContent: detail})] : []))); a.dataset.id = id; a.onclick = e => { e.preventDefault(); history.replaceState(null, '', '#' + id); aller(id, a); }; return el('li', {}, a); };
  function section(k, titre, legende, entrees, vide) {
    const sous = el('ul', {}, ...(entrees.length ? entrees : [el('li', {className: 'vide', textContent: vide})])), b = el('button', {type: 'button', className: 'groupe'}, el('i', {className: 'legende-' + legende}), el('span', {textContent: titre})); sous.hidden = !large; b.setAttribute('aria-expanded', large);
    b.onclick = () => { sous.hidden = !sous.hidden; b.setAttribute('aria-expanded', !sous.hidden); };
    const c = el('input', {type: 'checkbox', checked: true, onchange: () => montrer(k, c.checked)}); c.setAttribute('role', 'switch'); c.setAttribute('aria-label', 'Afficher : ' + titre); cocher[k] = c;
    liste.append(el('li', {className: 'couche'}, el('div', {className: 'rang'}, b, el('label', {className: 'inter'}, c, el('span'))), sous));
  }
  const tout = ls => { const b = L.latLngBounds([]); ls.forEach(e => b.extend(cibles.get(e.id).cadre)); return b; };
  const entier = el('a', {href: '#'}, el('span', {textContent: 'Tout l’itinéraire'})); entier.onclick = e => { e.preventDefault(); history.replaceState(null, '', location.pathname); map.closePopup(); montrer('principal', true); marquer(entier); fermer(); map.fitBounds(tout(principal), {...MARGES, animate: false}); };
  section('principal', 'Itinéraire principal', 'rouge', principal.length ? [el('li', {}, entier), ...principal.map(e => entree(e.id, e.nom, `${short(e.date)}, ${km(e.km)} ${MODES[e.transport] || ''}`))] : [], 'Aucune étape pour l’instant.');
  section('balades', 'Balades et randonnées', 'violet', balades.map(e => entree(e.id, e.nom, `${short(e.date)}, ${km(e.km)} ${MODES[e.transport] || ''}`)), 'Aucune balade pour l’instant.');
  section('lieux', 'Lieux des articles', 'repere', lieux.flatMap(a => [a.ll ? entree(a.id, a.nom, `${short(a.date)}, ${a.titre}`) : el('li', {className: 'vide', textContent: a.titre}), ...a.passages.map(q => entree(q.id, q.nom, q.balade ? 'Balade' : '', 'passage'))]), 'Aucun article situé pour l’instant.');
  const fonds = el('ul', {}, ...Object.keys(FONDS).map((n, k) => { const a = el('a', {href: '#', textContent: n}); a.setAttribute('role', 'button'); a.setAttribute('aria-pressed', !k); a.onclick = e => { e.preventDefault(); Object.entries(FONDS).forEach(([m, c]) => m === n ? c.addTo(map) : c.remove()); fonds.querySelectorAll('a').forEach(x => x.setAttribute('aria-pressed', x === a)); fermer(); }; return el('li', {}, a); })); fonds.hidden = true;
  const bf = el('button', {type: 'button', className: 'groupe'}, el('span', {textContent: 'Fond de carte'})); bf.setAttribute('aria-expanded', false); bf.onclick = () => { fonds.hidden = !fonds.hidden; bf.setAttribute('aria-expanded', !fonds.hidden); }; liste.append(el('li', {className: 'couche'}, bf, fonds));

  /* ---------- départ ---------- */
  appliquer(); const vue = tout(principal); if (!principal.length) { balades.forEach(e => vue.extend(cibles.get(e.id).cadre)); } lieux.forEach(a => a.ll && vue.extend(a.ll));
  const depart = () => map.fitBounds(vue.isValid() ? vue : COREE, {...MARGES, maxZoom: 12, animate: false}); depart();
  const adresse = () => { const id = decodeURIComponent(location.hash.slice(1)).replace(/^e-(?=a)/, ''); return id && aller(id); }; adresse(); addEventListener('hashchange', adresse);
}).catch(e => console.warn(e));
