/* Back-office du blog Corée. Tout s'enregistre d'abord sur le téléphone, puis part vers GitHub quand on publie. */
(() => {
  const $ = s => document.querySelector(s), page = $('#page'), haut = $('#haut');
  const el = (tag, props = {}, ...kids) => { const {data, on, ...p} = props, e = Object.assign(document.createElement(tag), p); if (data) Object.assign(e.dataset, data); for (const [k, f] of Object.entries(on || {})) e.addEventListener(k, f); e.append(...kids.filter(k => k != null && k !== false)); return e; };
  const svg = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', d); s.append(p); return s; };
  const ICO = {plume: 'M4 20h16M6 16l1-4L16 3l3 3-9 9z', photo: 'M3 7h4l2-3h6l2 3h4v12H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', lieu: 'M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', haut: 'M12 19V5M6 11l6-6 6 6', bas: 'M12 5v14M6 13l6 6 6-6', moins: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', plus: 'M12 5v14M5 12h14'};
  const bouton = (texte, f, cls = '') => el('button', {type: 'button', className: 'bouton ' + cls, textContent: texte, on: {click: f}});
  const jour = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const lisible = iso => iso ? new Date(iso + 'T12:00').toLocaleDateString('fr', {day: 'numeric', month: 'long'}) : '';
  const plain = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const alea = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => (x % 36).toString(36)).join('');
  const mo = o => o < 1e6 ? Math.round(o / 1e3) + ' Ko' : (o / 1e6).toFixed(o < 1e7 ? 1 : 0).replace('.', ',') + ' Mo';
  let avisT; const avis = t => { $('#avis').textContent = t; $('#avis').hidden = false; clearTimeout(avisT); avisT = setTimeout(() => { $('#avis').hidden = true; }, 5000); };

  /* ---------- mémoire du téléphone ---------- */
  let base;
  const ouvrir = () => base ??= new Promise((ok, no) => { const r = indexedDB.open('coree', 1); r.onupgradeneeded = () => ['fiches', 'photos', 'divers'].forEach(s => r.result.createObjectStore(s)); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const db = async (store, mode, f) => { const t = (await ouvrir()).transaction(store, mode), r = f(t.objectStore(store)); return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error || Error('mémoire')); }); };
  const lit = (s, k) => db(s, 'readonly', o => o.get(k)), ecrit = (s, k, v) => db(s, 'readwrite', o => o.put(v, k)), ote = (s, k) => db(s, 'readwrite', o => o.delete(k)), tout = s => db(s, 'readonly', o => o.getAll()), cles = s => db(s, 'readonly', o => o.getAllKeys());
  const VIDE = {titre: 'Voyage en Corée', intro: '', couverture: '', visible: false, poids: 0, articles: [], diaporamas: [], etapes: []};
  let contenu = VIDE;

  /* ---------- types de fiches ---------- */
  const TYPES = {
    article: {nom: 'Article', liste: 'articles', titre: 'Carnet', neuf: 'Nouvel article', vide: 'Aucun article.', photos: f => f.blocs.filter(b => b.t === 'photo'), fichier: f => `articles/${f.id}.json`, label: f => f.titre || f.lieu || 'Sans titre', date: f => f.date},
    diapo: {nom: 'Diaporama', liste: 'diaporamas', titre: 'Photos', neuf: 'Nouveau diaporama', vide: 'Aucun diaporama.', photos: f => f.photos, fichier: f => `diaporamas/${f.id}.json`, label: f => f.titre || 'Sans titre', date: f => f.datedebut},
    etape: {nom: 'Étape', liste: 'etapes', titre: 'Itinéraire', neuf: 'Nouvelle étape', vide: 'Aucune étape.', photos: () => [], label: f => f.nom?.trim() || nomAuto(f) || f.lieu || 'Sans nom', date: f => f.date}
  };
  const GENRES = {principal: 'Itinéraire principal', balade: 'Balade ou rando'}, AUTEURS = ['Elias', 'Clara'];
  const TRANSPORTS = {pied: 'À pied', velo: 'À vélo', voiture: 'En voiture', bus: 'En bus', train: 'En train', bateau: 'En bateau', avion: 'En avion'}, FACONS = {guide: 'Guidé', dessin: 'Dessin', fichier: 'Fichier'};
  const point = () => ({lieu: '', lat: null, lon: null}), poses = f => f.points.filter(p => p.lat != null), kms = x => (x < 10 ? x.toFixed(1).replace('.', ',') : Math.round(x)) + ' km';
  const nomAuto = f => { if (f.facon !== 'guide' || !f.points) return ''; const l = poses(f), a = l[0]?.lieu.trim(), b = l[l.length - 1]?.lieu.trim(); return l.length > 1 && a && b ? a === b ? `Boucle à ${a}` : `${/^[aeiouyéèêh]/i.test(a) ? 'D’' : 'De '}${a} à ${b}` : ''; };
  const distance = x => [x.km ? kms(x.km) : '', x.transport ? TRANSPORTS[x.transport].toLowerCase() : ''].filter(Boolean).join(' ');
  const signature = () => { try { return localStorage.getItem('coree-auteur') || ''; } catch { return ''; } }; // la dernière signature choisie sur ce téléphone
  const neuve = type => ({id: {article: 'a', diapo: 'd', etape: 'e'}[type] + jour().replace(/-/g, '').slice(2) + alea(4), type, sale: false, enLigne: false, maj: Date.now(),
    ...(type === 'article' ? {titre: '', titreEs: '', auteur: signature(), lieu: '', date: jour(), lat: null, lon: null, diapo: '', blocs: [{k: alea(6), t: 'texte', v: '', es: ''}]} : type === 'diapo' ? {titre: '', datedebut: jour(), datefin: jour(), photos: []} : {genre: 'principal', nom: '', date: jour(), note: '', transport: 'pied', facon: 'guide', points: [suite(), point()], traces: {}})});
  const derniere = () => contenu.etapes.filter(x => x.genre !== 'balade' && !x.approx).sort((a, b) => a.date.localeCompare(b.date)).pop();
  const suite = () => { const x = derniere(); if (!x) return point(); const l = TRACE.decoder(x.trace[x.trace.length - 1]), [lat, lon] = l[l.length - 1]; return {lieu: x.points?.[x.points.length - 1]?.lieu || '', lat, lon}; }; // on repart d'où l'on s'est arrêté
  function normaliser(c) { // ancien rangement : le lieu d'un article était une étape à part
    for (const e of c.etapes.filter(x => x.de)) { const a = c.articles.find(x => x.id === e.de); if (a && a.lat == null) { a.lat = e.lat; a.lon = e.lon; } }
    c.etapes = c.etapes.filter(x => x.trace); for (const e of c.etapes) e.genre ??= 'principal'; return c;
  }
  function moderniser(f) { // brouillons d'avant les itinéraires
    if (f.type === 'rando') { const g = f.gpx && TRACE.lireFichier(f.gpx); return {id: f.id.replace(/^r/, 'e'), type: 'etape', genre: 'balade', sale: true, enLigne: false, maj: f.maj, nom: f.titre, date: f.date, note: '', transport: 'pied', facon: 'fichier', points: [suite(), point()], traces: g ? {fichier: {lignes: g.lignes, km: g.km, approx: ''}} : {}}; }
    if (f.type === 'etape' && !f.traces) return {id: f.id, type: 'etape', genre: 'principal', sale: f.sale, enLigne: f.enLigne, maj: f.maj, nom: '', date: f.date, note: f.note || '', transport: 'pied', facon: 'guide', points: [suite(), {lieu: f.lieu || '', lat: f.lat ?? null, lon: f.lon ?? null}], traces: {}};
    if (f.type === 'etape' && !f.genre) return {...f, genre: 'principal'};
    return f;
  }

  // rend la fiche à modifier : brouillon du téléphone, sinon version en ligne
  async function charger(type, id) {
    const local = await lit('fiches', id); if (local?.sale) return local;
    const e = contenu[TYPES[type].liste].find(x => x.id === id); let f = null;
    if (e) try {
      if (type === 'etape') f = e.trace ? {genre: e.genre || 'principal', nom: e.nom, date: e.date, note: e.note || '', transport: e.transport, facon: e.facon, points: e.points?.length > 1 ? e.points.map(p => ({...p})) : [suite(), point()], traces: {[e.facon]: {lignes: e.trace.map(TRACE.decoder), km: e.km, approx: e.approx || '', profil: e.profil}}} : moderniser({...e, type: 'etape'});
      else { const d = await (GH.cle() && navigator.onLine ? GH.lire(TYPES[type].fichier({id})) : fetch('../voyage-coree/' + TYPES[type].fichier({id}), {cache: 'no-cache'}).then(r => r.ok ? r.json() : null)); if (d) f = type === 'article' ? {...d, blocs: d.blocs.map(b => ({...b, k: b.k || alea(6), ...(b.ou ? {ou: {...b.ou}} : {})}))} : {titre: d.titre, datedebut: d.datedebut, datefin: d.datefin, photos: d.images.map(p => ({k: alea(6), url: p.url, w: p.w, h: p.h, o: p.o, legende: p.description}))}; }
    } catch (x) { if (!local) throw x; }
    if (!f) return local || null;
    f = {...f, id, type, sale: false, enLigne: true, maj: Date.now()}; f.chemins = TYPES[type].photos(f).map(p => ({url: p.url, o: p.o || 0}));
    return f;
  }

  /* ---------- photos : réduites et débarrassées de leurs données cachées (GPS, appareil) avant tout envoi ---------- */
  async function exif(file) { // date et position, lues seulement pour aider à remplir la fiche
    try {
      const v = new DataView(await file.slice(0, 262144).arrayBuffer()); if (v.getUint16(0) !== 0xFFD8) return {};
      let p = 2; while (p < v.byteLength - 12) { const m = v.getUint16(p), n = v.getUint16(p + 2); if (m === 0xFFE1 && v.getUint32(p + 4) === 0x45786966) break; if ((m & 0xFF00) !== 0xFF00) return {}; p += 2 + n; }
      const t = p + 10, le = v.getUint16(t) === 0x4949, u16 = o => v.getUint16(t + o, le), u32 = o => v.getUint32(t + o, le), out = {};
      const dir = o => { const r = {}; for (let k = 0, n = u16(o); k < n; k++) { const e = o + 2 + k * 12; r[u16(e)] = e; } return r; }, rat = o => u32(o) / (u32(o + 4) || 1), txt = e => { let s = '', o = u32(e + 8); for (let k = 0; k < 19; k++) s += String.fromCharCode(v.getUint8(t + o + k)); return s; };
      const a = dir(u32(4)); if (a[0x8769]) { const x = dir(u32(a[0x8769] + 8)); if (x[0x9003]) { const m = txt(x[0x9003]).match(/^(\d{4}):(\d\d):(\d\d)/); if (m) out.date = `${m[1]}-${m[2]}-${m[3]}`; } }
      if (a[0x8825]) { const g = dir(u32(a[0x8825] + 8)), deg = e => { const o = u32(e + 8); return rat(o) + rat(o + 8) / 60 + rat(o + 16) / 3600; }; if (g[2] && g[4]) { out.lat = deg(g[2]) * (v.getUint8(t + g[1] + 8) === 83 ? -1 : 1); out.lon = deg(g[4]) * (v.getUint8(t + g[3] + 8) === 87 ? -1 : 1); if (!out.lat && !out.lon) delete out.lat; } }
      return out;
    } catch { return {}; }
  }
  async function reduire(file) {
    let src; try { src = await createImageBitmap(file, {imageOrientation: 'from-image'}); } catch { const u = URL.createObjectURL(file); src = new Image(); src.src = u; try { await src.decode(); } finally { URL.revokeObjectURL(u); } }
    const W = src.width, H = src.height, r = Math.min(1, 1600 / Math.max(W, H)), c = el('canvas', {width: Math.round(W * r), height: Math.round(H * r)}), x = c.getContext('2d');
    x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height); src.close?.();
    const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .78)); if (!blob) throw Error('photo'); const out = {blob, w: c.width, h: c.height}; c.width = c.height = 0; return out;
  }
  async function ajouterPhotos(files, chaque) {
    const v = voile('Préparation des photos'), infos = []; let rate = 0, k = 0;
    for (const f of files) {
      v.dire(`Photo ${++k} sur ${files.length}`, k / files.length);
      try { const [i, p] = [await exif(f), await reduire(f)], key = 'p' + jour().replace(/-/g, '').slice(2) + alea(8); await ecrit('photos', key, {blob: p.blob, sha: ''}); infos.push(i); chaque({k: alea(6), t: 'photo', key, url: '', w: p.w, h: p.h, o: p.blob.size, legende: ''}, i); }
      catch (e) { if (e?.name === 'QuotaExceededError') { avis('Le téléphone manque de place pour garder ces photos.'); break; } rate++; }
    }
    v.fermer(); if (rate) avis(rate > 1 ? `${rate} photos n’ont pas pu être lues (format non reconnu).` : 'Une photo n’a pas pu être lue (format non reconnu).');
    return infos;
  }
  const urls = new Map();
  const image = p => { const i = el('img', {alt: p.legende || '', loading: 'lazy'}); adresse(p).then(u => { i.src = u; }); return i; };
  async function adresse(p) { p = p.key ? p : {...p, key: (p.url || '').match(/\/(p\w+)\.jpg$/)?.[1]}; if (p.key) { // copie du téléphone d'abord : la page en ligne met 2 à 3 minutes à suivre
    if (urls.has(p.key)) return urls.get(p.key); const x = await lit('photos', p.key); if (x) { const u = URL.createObjectURL(x.blob); urls.set(p.key, u); return u; } } return p.url ? new URL(p.url, new URL('../voyage-coree/', location)).href : ''; }

  /* ---------- publication ---------- */
  function manque(f) { // ce qui empêche de publier
    if (f.type === 'article') return !f.titre.trim() ? 'Il manque le titre de l’article.' : !f.blocs.some(b => b.t === 'photo' || b.v.trim()) ? 'L’article est vide.' : f.blocs.map(b => b.ou && (b.ou.balade != null ? '' : b.ou.lat == null ? b.ou.lieu.trim() && `Le lieu « ${b.ou.lieu.trim()} » d’un passage n’a pas de position. Touche « Chercher ».` : !b.ou.lieu.trim() && 'Un lieu associé à un passage n’a pas de nom.')).find(Boolean) || '';
    if (f.type === 'diapo') return !f.titre.trim() ? 'Il manque le titre du diaporama.' : !f.photos.length ? 'Ajoute au moins une photo.' : f.datefin < f.datedebut ? 'La date de fin est avant la date de début.' : '';
    if (!f.traces[f.facon]) return f.facon === 'fichier' ? 'Choisis le fichier du tracé.' : f.facon === 'dessin' ? 'Dessine le tracé sur la carte.' : 'Il manque le départ ou l’arrivée.';
    return TYPES.etape.label(f) === 'Sans nom' ? 'Il manque le nom de l’étape.' : '';
  }
  const retirer = (c, f) => { const t = TYPES[f.type]; c[t.liste] = c[t.liste].filter(x => x.id !== f.id); };
  function poser(c, f, fichiers) {
    // l'espagnol, avec la marque de la traduction automatique tant qu'il n'a pas été corrigé à la main
    const trad = (o, k) => o[k]?.trim() ? {[k]: o[k].trim(), ...(o[k + 'Auto'] ? {[k + 'Auto']: o[k + 'Auto']} : {})} : {};
    retirer(c, f); const mini = p => p ? p.url : '';
    if (f.type === 'article') {
      const n5 = x => +x.toFixed(5), ou = b => !b.ou ? {} : b.ou.balade ? {k: b.k, ou: {balade: b.ou.balade}} : b.ou.lat != null ? {k: b.k, ou: {lieu: b.ou.lieu.trim(), lat: n5(b.ou.lat), lon: n5(b.ou.lon)}} : {}; // k : l'adresse du passage dans l'article
      const blocs = f.blocs.filter(b => b.t === 'photo' || b.v.trim() || b.es?.trim()).map(b => b.t === 'photo' ? {t: 'photo', url: b.url, w: b.w, h: b.h, o: b.o, legende: b.legende || '', ...trad(b, 'legendeEs')} : {t: 'texte', v: b.v.trim(), ...trad(b, 'es'), ...ou(b)});
      fichiers[TYPES.article.fichier(f)] = JSON.stringify({titre: f.titre.trim(), ...trad(f, 'titreEs'), auteur: f.auteur || '', lieu: f.lieu.trim(), date: f.date, lat: f.lat, lon: f.lon, diapo: f.diapo || '', blocs}, null, 1) + '\n';
      c.articles.push({id: f.id, titre: f.titre.trim(), auteur: f.auteur || '', lieu: f.lieu.trim(), date: f.date, lat: f.lat, lon: f.lon, lieux: blocs.filter(b => b.ou).map(b => ({k: b.k, ...b.ou})), vignette: mini(blocs.find(b => b.t === 'photo'))});
    } else if (f.type === 'diapo') {
      fichiers[TYPES.diapo.fichier(f)] = JSON.stringify({titre: f.titre.trim(), datedebut: f.datedebut, datefin: f.datefin, images: f.photos.map(p => ({url: p.url, w: p.w, h: p.h, o: p.o, description: (p.legende || '').trim()}))}, null, 1) + '\n';
      c.diaporamas.push({id: f.id, titre: f.titre.trim(), datedebut: f.datedebut, datefin: f.datefin, n: f.photos.length, vignette: mini(f.photos[0])});
    } else {
      const t = f.traces[f.facon], n = x => +x.toFixed(5); c.etapes.push({id: f.id, genre: f.genre, nom: TYPES.etape.label(f), date: f.date, note: f.note.trim(), transport: f.transport, facon: f.facon, km: +t.km.toFixed(1), ...(t.approx ? {approx: t.approx} : {}), cadre: TRACE.cadre(t.lignes), trace: t.lignes.map(TRACE.coder), ...(f.genre === 'balade' && t.profil ? {profil: t.profil} : {}), ...(f.facon === 'guide' ? {points: poses(f).map(p => ({lieu: p.lieu.trim(), lat: n(p.lat), lon: n(p.lon)}))} : {})});
    }
  }
  async function envoyerPhotos(fiches, v, refaire) {
    const todo = fiches.flatMap(f => TYPES[f.type].photos(f)).filter(p => p.key && !p.url); let k = 0;
    for (const p of todo) {
      v.dire(`Envoi des photos : ${++k} sur ${todo.length}`, k / (todo.length + 1)); const x = await lit('photos', p.key); if (!x) throw new GH.Souci('Une photo a disparu du téléphone. Retire-la de la fiche puis ajoute-la à nouveau.', 'photo');
      if (!x.sha || refaire) { x.sha = await GH.envoyer(x.blob); await ecrit('photos', p.key, x); } // déjà reçue : on ne la renvoie pas
      p.sha = x.sha;
    }
    return todo;
  }
  let occupe = false;
  async function publier(fiches, efface = []) {
    if (occupe) return false; if (!GH.cle()) { location.hash = '#cle'; return false; }
    for (const f of [...fiches]) for (const b of f.blocs || []) if (b.ou?.balade && !fiches.some(x => x.id === b.ou.balade)) { const x = await lit('fiches', b.ou.balade); if (x?.sale) fiches = [...fiches, x]; else if (!x && !contenu.etapes.some(e => e.id === b.ou.balade)) delete b.ou; } // une balade en brouillon part avec l'article qui la raconte
    const flous = fiches.filter(f => f.type === 'etape' && f.facon === 'guide' && poses(f).length > 1 && (!f.traces.guide || f.traces.guide.approx === 'reseau'));
    if (flous.length) { occupe = true; avis('Calcul de l’itinéraire…'); try { for (const f of flous) { f.traces.guide = await TRACE.itineraire(poses(f).map(p => [p.lat, p.lon]), f.transport); await ecrit('fiches', f.id, f); } } finally { occupe = false; } }
    const profils = new Map(); // altitudes des balades qui n'en ont pas encore, déjà en ligne comprises ; sans réponse, le blog les demandera à l'affichage
    if (navigator.onLine) { const nues = fiches.filter(f => f.genre === 'balade' && f.traces?.[f.facon] && !f.traces[f.facon].profil), vieilles = contenu.etapes.filter(e => e.genre === 'balade' && !e.profil && !fiches.some(f => f.id === e.id) && !efface.some(f => f.id === e.id)).slice(0, 5);
      if (nues.length + vieilles.length) { occupe = true; avis('Lecture des altitudes…'); try { for (const f of nues) { f.traces[f.facon].profil = await TRACE.altitudes(f.traces[f.facon].lignes); await ecrit('fiches', f.id, f); } for (const e of vieilles) profils.set(e.id, await TRACE.altitudes(e.trace.map(TRACE.decoder))); } finally { occupe = false; } } }
    for (const f of fiches) { const m = manque(f); if (m) { avis(`${TYPES[f.type].label(f)} : ${m}`); return false; } }
    occupe = true; const v = voile('Publication'); let veille; try { veille = await navigator.wakeLock?.request('screen'); } catch {}
    try {
      let todo = await envoyerPhotos(fiches, v);
      const go = () => GH.publier(c => {
        normaliser(c);
        const fichiers = {}, garde = new Set(), avant = []; for (const e of c.etapes) if (!e.profil && profils.get(e.id)) e.profil = profils.get(e.id);
        for (const p of todo) { fichiers[`photos/${p.key}.jpg`] = {sha: p.sha}; }
        const pret = fiches.map(f => ({...f, blocs: f.blocs?.map(b => b.key && !b.url ? {...b, url: `./photos/${b.key}.jpg`} : b), photos: f.photos?.map(b => b.key && !b.url ? {...b, url: `./photos/${b.key}.jpg`} : b)}));
        for (const f of pret) { poser(c, f, fichiers); TYPES[f.type].photos(f).forEach(p => garde.add(p.url)); avant.push(...f.chemins || []); }
        const effacer = []; for (const f of efface) { retirer(c, f); avant.push(...f.chemins || []); if (TYPES[f.type].fichier) effacer.push(TYPES[f.type].fichier(f)); }
        const partis = avant.filter(p => !garde.has(p.url) && p.url !== c.couverture); effacer.push(...new Set(partis.map(p => p.url.replace(/^\.\//, ''))));
        c.poids = Math.max(0, (c.poids || 0) + todo.reduce((n, p) => n + (p.o || 0), 0) - partis.reduce((n, p) => n + p.o, 0));
        const nom = f => `${TYPES[f.type].nom.toLowerCase()} « ${TYPES[f.type].label(f)} »`;
        return {fichiers, effacer, message: 'Corée : ' + (efface.length ? 'retrait, ' + efface.map(nom).join(', ') : fiches.length > 3 ? `${fiches.length} mises à jour` : fiches.map(nom).join(', '))};
      });
      v.dire('Mise en ligne', .96);
      try { contenu = await go(); } catch (e) { if (e.code !== 422 || !todo.length) throw e; todo = await envoyerPhotos(fiches, v, true); contenu = await go(); } // photos oubliées par GitHub entre-temps
      for (const f of fiches) { TYPES[f.type].photos(f).forEach(p => { if (p.key && !p.url) p.url = `./photos/${p.key}.jpg`; delete p.sha; }); f.chemins = TYPES[f.type].photos(f).map(p => ({url: p.url, o: p.o || 0})); f.sale = false; f.enLigne = true; f.maj = Date.now(); await ecrit('fiches', f.id, f); }
      for (const f of efface) await ote('fiches', f.id);
      await ecrit('divers', 'contenu', contenu); avis('C’est envoyé. Visible sur le blog dans 2 à 3 minutes.'); return true;
    } catch (e) { console.warn(e); avis(e instanceof GH.Souci ? e.message : 'La publication a échoué. Tout est gardé sur le téléphone, réessaie.'); return false; }
    finally { occupe = false; v.fermer(); veille?.release?.(); }
  }
  function voile(titre) {
    const t = el('p', {textContent: '…'}), b = el('progress', {max: 1, value: 0}), v = el('div', {className: 'voile'}, el('div', {className: 'boite'}, el('h2', {textContent: titre}), t, b, el('p', {className: 'note', textContent: 'Garde cette page ouverte.'}))); v.setAttribute('role', 'alertdialog'); document.body.append(v);
    return {dire: (x, n) => { t.textContent = x; b.value = n; }, fermer: () => v.remove()};
  }
  const demander = (question, oui, danger) => new Promise(ok => { const fin = r => { v.remove(); ok(r); }, v = el('div', {className: 'voile'}, el('div', {className: 'boite'}, el('p', {textContent: question}), el('div', {className: 'rangee'}, bouton('Annuler', () => fin(false)), bouton(oui, () => fin(true), danger ? 'danger' : 'plein')))); v.setAttribute('role', 'alertdialog'); document.body.append(v); v.querySelector('button').focus(); });

  /* ---------- écrans ---------- */
  const titreHaut = (t, retour, ...droite) => haut.replaceChildren(...(retour ? [el('a', {href: retour, className: 'retour', textContent: 'Retour'})] : []), el('h1', {textContent: t}), ...droite);
  const bas = (...k) => { $('#bas')?.remove(); if (k.length) document.body.append(el('div', {id: 'bas'}, el('div', {}, ...k))); };
  const champ = (nom, entree, aide) => el('label', {className: 'champ'}, nom, entree, aide && el('small', {textContent: aide}));
  const texte = (v, f, extra = {}) => el('input', {type: 'text', value: v || '', on: {input: e => f(e.target.value)}, ...extra});
  const zone = (v, f, extra = {}) => { const t = el('textarea', {value: v || '', ...extra, on: {input: e => { taille(t); f(t.value); }}}); setTimeout(() => taille(t)); return t; };
  const taille = t => { if (!CSS.supports('field-sizing', 'content')) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; } };

  async function accueil() {
    titreHaut('Blog Corée', '', el('a', {href: '#reglages', textContent: 'Réglages'})); bas();
    const fiches = await tout('fiches'), sales = fiches.filter(f => f.sale).sort((a, b) => b.maj - a.maj);
    const ligne = (type, f, sale) => { const t = TYPES[type]; return el('li', {}, el('a', {href: `#${type}/${f.id}`}, el('b', {textContent: t.label(f)}), el('small', {textContent: [sale && !f.enLigne ? f.genre === 'balade' ? 'Balade' : t.nom : '', type === 'article' && f.auteur ? 'par ' + f.auteur : '', lisible(t.date(f)), type === 'etape' ? distance({...f, km: f.km ?? f.traces?.[f.facon]?.km}) : '', type === 'diapo' ? `${f.n ?? f.photos.length} photos` : ''].filter(Boolean).join(', ')}), sale && el('em', {textContent: f.enLigne ? 'Modifié' : 'Brouillon'}))); };
    page.replaceChildren(
      !GH.cle() && el('div', {className: 'boite'}, el('h2', {textContent: 'Relier le blog'}), el('p', {textContent: 'Tu peux déjà écrire : tout reste sur ce téléphone. Pour publier, il faut une clé GitHub, à créer une seule fois.'}), el('a', {href: '#cle', className: 'bouton fort', textContent: 'Relier maintenant'})) || '',
      !navigator.onLine ? el('p', {className: 'note', textContent: 'Hors connexion. Tu peux écrire et ajouter des photos, tu publieras plus tard.'}) : '',
      el('nav', {className: 'creer'}, el('a', {href: '#article/neuf'}, svg(ICO.plume), 'Article'), el('a', {href: '#diapo/neuf'}, svg(ICO.photo), 'Diaporama'), el('a', {href: '#etape/neuf'}, svg(ICO.lieu), 'Étape')),
      ...(sales.length ? [el('h2', {textContent: 'À publier'}), el('ul', {className: 'fiches'}, ...sales.map(f => ligne(f.type, f, true))), bouton(sales.length > 1 ? `Tout publier (${sales.length})` : 'Publier', async () => { if (await publier(sales)) accueil(); }, 'fort')] : []),
      ...[['article'], ['diapo'], ['etape', 'Itinéraire principal', x => x.genre !== 'balade', 'Aucune étape.'], ['etape', 'Balades et randonnées', x => x.genre === 'balade', 'Aucune balade.']].flatMap(([type, titre, garde, vide]) => { const t = TYPES[type], l = contenu[t.liste].filter(x => (!garde || garde(x)) && !sales.some(s => s.id === x.id)).sort((a, b) => t.date(b).localeCompare(t.date(a))); return [el('h2', {textContent: titre || t.titre}), el('ul', {className: 'fiches'}, ...(l.length ? l.map(x => ligne(type, x, false)) : [el('li', {className: 'vide', textContent: vide || t.vide})]))]; }),
      el('a', {href: '../voyage-coree/index.html', target: '_blank', className: 'bouton', textContent: 'Voir le blog'})
    );
  }

  /* position d'un lieu : liste intégrée, recherche en ligne, téléphone, photo ou coordonnées collées */
  function position(f, change, nom = 'Lieu') {
    const boite = el('div', {className: 'boite'}), etat = el('p', {}), choix = el('ul', {className: 'choix', hidden: true}); let clic = 0;
    const poserLieu = (lat, lon, nom) => { f.lat = +lat.toFixed(5); f.lon = +lon.toFixed(5); if (nom && !f.lieu.trim()) { f.lieu = nom; nomE.value = nom; } choix.hidden = true; dire(); change(); };
    const dire = () => { etat.replaceChildren(...(f.lat == null ? [el('span', {className: 'note', textContent: 'Position : pas encore choisie, donc pas de repère sur la carte.'})] : [`Position : ${f.lat}, ${f.lon} `, el('a', {href: `https://www.openstreetmap.org/?mlat=${f.lat}&mlon=${f.lon}#map=13/${f.lat}/${f.lon}`, target: '_blank', rel: 'noopener', textContent: 'Vérifier'})])); };
    const montrer = l => { choix.replaceChildren(...l.map(([n, lat, lon, d]) => el('li', {}, el('button', {type: 'button', on: {click: () => { f.lieu = n; nomE.value = n; poserLieu(lat, lon); }}}, n, d && el('small', {textContent: d}))))); choix.hidden = !l.length; };
    const local = q => { const w = plain(q).split(' ').filter(Boolean); return w.length && w.join('').length > 1 ? LIEUX.filter(([n, , , a]) => w.every(x => x === 'de' || x === 'd' || plain(n + ' ' + a).includes(x))).slice(0, 6).map(x => x.slice(0, 3)) : []; };
    const nomE = texte(f.lieu, v => { f.lieu = v; const c = v.match(/^\s*(-?\d{1,2}[.,]\d+)\s*[,; ]\s*(-?\d{1,3}[.,]\d+)\s*$/); if (c) { f.lieu = ''; nomE.value = ''; return poserLieu(+c[1].replace(',', '.'), +c[2].replace(',', '.')); } montrer(local(v)); change(); }, {autocomplete: 'off', placeholder: 'Gare de Séoul, Haeinsa…'});
    const chercher = bouton('Chercher', async () => {
      const q = nomE.value.trim(); if (!q) return nomE.focus(); if (!navigator.onLine) return avis('Pas de réseau : choisis dans la liste ou utilise « Ma position ».'); if (Date.now() - clic < 1200) return; clic = Date.now(); chercher.disabled = true; chercher.textContent = 'Recherche…';
      try { const ici = local(q), l = [...ici, ...(await CHERCHE.trouver(q)).filter(x => !ici.some(y => y[0] === x[0] && TRACE.dist([x[1], x[2]], [y[1], y[2]]) < 3))]; l.length ? montrer(l.slice(0, 8)) : avis('Lieu introuvable. Essaie juste le nom propre (« Gwangjang »), le nom coréen, ou colle des coordonnées.'); } catch { avis('La recherche ne répond pas. Choisis dans la liste ou utilise « Ma position ».'); } finally { chercher.disabled = false; chercher.textContent = 'Chercher'; }
    });
    nomE.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); chercher.click(); } }); nomE.enterKeyHint = 'search';
    const moi = bouton('Ma position', () => { moi.disabled = true; navigator.geolocation.getCurrentPosition(p => { moi.disabled = false; poserLieu(Math.round(p.coords.latitude * 100) / 100, Math.round(p.coords.longitude * 100) / 100); avis('Position arrondie à 1 km environ, pour ne pas publier ton adresse exacte.'); }, () => { moi.disabled = false; avis('Position refusée ou introuvable.'); }, {timeout: 15000, maximumAge: 3e5}); });
    boite.append(champ(nom, nomE), choix, el('div', {className: 'rangee'}, chercher, moi), etat); dire();
    boite.proposer = i => { if (i?.lat != null && f.lat == null) { const lat = Math.round(i.lat * 100) / 100, lon = Math.round(i.lon * 100) / 100; boite.querySelector('.depuis')?.remove(); boite.append(el('div', {className: 'depuis'}, bouton('Utiliser la position de la photo', e => { poserLieu(lat, lon); e.target.parentElement.remove(); }))); } };
    return boite;
  }
  // fiche commune : enregistrement automatique, publication, suppression
  function editeur(f, corps, extra = []) {
    const t = TYPES[f.type]; let attente;
    const etat = el('p', {}), dire = () => { etat.textContent = f.sale ? 'Enregistré sur le téléphone, pas encore publié.' : f.enLigne ? 'En ligne, aucune modification.' : 'Rien d’écrit pour l’instant.'; pub.disabled = !f.sale; };
    const garder = async () => { clearTimeout(attente); attente = 0; try { await ecrit('fiches', f.id, f); } catch { avis('Le téléphone n’arrive plus à enregistrer : libère de la place.'); } };
    const change = () => { f.sale = true; f.maj = Date.now(); dire(); clearTimeout(attente); attente = setTimeout(garder, 350); if (/\/(neuf|balade)$/.test(location.hash)) history.replaceState(null, '', `#${f.type}/${f.id}`); };
    const pub = bouton('Publier', async () => { await garder(); if (await publier([f])) location.hash = ''; }, 'fort');
    quitter = () => attente ? garder() : null;
    titreHaut(f.enLigne ? t.nom : t.neuf, '#', ...extra); bas(etat, pub);
    page.replaceChildren(...corps(change));
    page.append(el('div', {className: 'rangee'}, bouton(f.enLigne ? 'Supprimer du blog' : 'Jeter ce brouillon', async () => {
      if (!await demander(f.enLigne ? `Supprimer « ${t.label(f)} » du blog ? Le texte et les photos seront retirés.` : 'Jeter ce brouillon ? Il n’est enregistré nulle part ailleurs.', f.enLigne ? 'Supprimer' : 'Jeter', true)) return;
      clearTimeout(attente); attente = 0; if (f.enLigne) { if (!await publier([], [f])) return; } else await ote('fiches', f.id); location.hash = '';
    }, 'danger'), f.enLigne && f.sale && bouton('Annuler mes changements', async () => { if (!await demander('Revenir à la version en ligne ?', 'Revenir')) return; clearTimeout(attente); attente = 0; await ote('fiches', f.id); route(); })));
    dire();
  }
  const choisirPhotos = (texteB, f, cls = '') => el('label', {className: 'bouton ' + cls}, texteB, el('input', {type: 'file', accept: 'image/*', multiple: true, on: {change: e => { const l = [...e.target.files]; e.target.value = ''; if (l.length) f(l); }}}));
  const outils = (liste, x, refaire, ajout) => { const k = liste.indexOf(x), aller = d => { liste.splice(k, 1); liste.splice(k + d, 0, x); refaire(x.k); }, b = (i, nom, f, off) => { const e = el('button', {type: 'button', title: nom, disabled: !!off, on: {click: f}}, svg(ICO[i])); e.setAttribute('aria-label', nom); return e; };
    return el('div', {className: 'outils'}, el('span', {textContent: x.t === 'texte' ? 'Texte' : `Photo ${liste.filter(y => y.t !== 'texte').indexOf(x) + 1}`}), ajout && b('plus', 'Ajouter après', () => ajout(x)), b('haut', 'Monter', () => aller(-1), !k), b('bas', 'Descendre', () => aller(1), k === liste.length - 1), b('moins', 'Retirer', async () => { if ((x.t === 'texte' ? x.v.trim() || x.es?.trim() : true) && !await demander(x.t === 'texte' ? 'Retirer ce texte ?' : 'Retirer cette photo ?', 'Retirer', true)) return; liste.splice(liste.indexOf(x), 1); refaire(); })); };

  function editArticle(f) {
    let es = false; const apercu = el('button', {type: 'button', textContent: 'Aperçu', on: {click: () => voir(f, es)}});
    editeur(f, change => {
      const zoneBlocs = el('div', {className: 'boites'}), titre = el('div'), lieu = position(f, change, 'Lieu principal'); zoneBlocs.style.display = 'grid'; zoneBlocs.style.gap = '12px'; let ouvert = null, deplie = null;
      const inserer = (apres, x) => { const k = apres ? f.blocs.indexOf(apres) + 1 : f.blocs.length; f.blocs.splice(k, 0, x); return x; };
      const ajout = apres => el('div', {className: 'rangee'}, bouton('Texte', () => { const x = inserer(apres, {k: alea(6), t: 'texte', v: '', es: ''}); ouvert = null; dessiner(x.k, true); change(); }), choisirPhotos('Photos', async l => { let der = apres; const i = await ajouterPhotos(l, p => { der = inserer(der, p); }); lieu.proposer(i.find(x => x.lat != null)); ouvert = null; dessiner(der?.k); change(); }));
      const dessiner = (vers, saisir) => {
        const T = es ? 'titreEs' : 'titre'; titre.replaceChildren(champ(es ? 'Título en español' : 'Titre', texte(f[T], v => { f[T] = v; if (es) delete f.titreEsAuto; change(); }, {lang: es ? 'es' : 'fr'}), es && f.titre ? f.titre : null));
        zoneBlocs.replaceChildren(...f.blocs.flatMap(b => {
          const L = es ? 'legendeEs' : 'legende', V = es ? 'es' : 'v';
          const e = el('div', {className: 'bloc', data: {k: b.k}}, b.t === 'photo' ? image(b) : es && b.v ? el('p', {className: 'original', textContent: b.v}) : '', b.t === 'photo' ? texte(b[L], v => { b[L] = v; if (es) delete b.legendeEsAuto; change(); }, {placeholder: es ? 'Leyenda (opcional)' : 'Légende (facultative)', lang: es ? 'es' : 'fr'}) : zone(b[V], v => { b[V] = v; if (es) delete b.esAuto; change(); }, {placeholder: es ? contenu.traduire === false ? 'Escribe aquí…' : 'Se rellenará solo tras publicar' : 'Raconte…', lang: es ? 'es' : 'fr'}),
            es ? '' : outils(f.blocs, b, k => { dessiner(k); change(); }, x => { ouvert = ouvert === x.k ? null : x.k; dessiner(x.k); }));
          if (!es && b.t === 'texte') e.append(passage(b));
          e.querySelector('input, textarea').setAttribute('aria-label', b.t === 'photo' ? 'Légende' : 'Texte');
          return ouvert === b.k ? [e, ajout(b)] : [e];
        }));
        if (vers) { const e = zoneBlocs.querySelector(`[data-k="${vers}"]`); e?.scrollIntoView({block: 'nearest'}); if (saisir) e?.querySelector('textarea')?.focus(); }
      };
      // lieu ou balade raconté dans ce paragraphe : un repère de plus sur la carte, qui ramène ici
      const passage = b => {
        const boite = el('div', {className: 'passage'}), balades = () => [...brouillons.filter(x => x.genre === 'balade').map(x => [x.id, TYPES.etape.label(x)]), ...contenu.etapes.filter(x => x.genre === 'balade' && !brouillons.some(y => y.id === x.id)).map(x => [x.id, x.nom])];
        const nom = () => !b.ou ? '' : b.ou.balade != null ? balades().find(x => x[0] === b.ou.balade)?.[1] || '' : b.ou.lieu.trim();
        const refaire = () => {
          const la = deplie === b.k, genre = !b.ou ? 0 : b.ou.balade != null ? 2 : 1, t = el('button', {type: 'button', className: 'lien', on: {click: () => { deplie = la ? null : b.k; zoneBlocs.querySelectorAll('.passage').forEach(x => x.refaire()); }}}, svg(ICO.lieu), nom() ? `Sur la carte : ${nom()}` : 'Associer un lieu ou une balade'); t.setAttribute('aria-expanded', la);
          boite.replaceChildren(t); if (!la) return;
          const choix = el('div', {className: 'bascule trois'}, ...['Aucun', 'Lieu', 'Balade'].map((n, k) => { const x = el('button', {type: 'button', textContent: n, on: {click: () => { if (k === genre) return; if (k) b.ou = k === 1 ? {lieu: '', lat: null, lon: null} : {balade: ''}; else delete b.ou; change(); refaire(); }}}); x.setAttribute('aria-pressed', k === genre); return x; })); boite.append(choix);
          if (genre === 1) boite.append(position(b.ou, change, 'Lieu de ce passage'));
          if (genre === 2) { const l = balades(); boite.append(l.length ? champ('Balade ou rando', el('select', {on: {change: e => { b.ou.balade = e.target.value; change(); refaire(); }}}, el('option', {value: '', textContent: 'Choisir…'}), ...l.map(([v, n]) => el('option', {value: v, textContent: n, selected: v === b.ou.balade})))) : el('p', {className: 'note', textContent: 'Aucune balade pour l’instant.'}), el('a', {href: '#etape/balade', className: 'bouton', textContent: 'Créer une balade'}), el('p', {className: 'note', textContent: 'Ton article est gardé : reviens ici pour la choisir.'})); }
        };
        boite.refaire = refaire; refaire(); return boite;
      };
      const signe = el('div', {className: 'bascule'}, ...AUTEURS.map(n => { const x = el('button', {type: 'button', textContent: n, on: {click: () => { f.auteur = f.auteur === n ? '' : n; try { localStorage.setItem('coree-auteur', f.auteur); } catch {} [...signe.children].forEach(y => y.setAttribute('aria-pressed', y.textContent === f.auteur)); change(); }}}); x.setAttribute('aria-pressed', n === f.auteur); return x; })); signe.setAttribute('role', 'group'); signe.setAttribute('aria-label', 'Signé par');
      const langue = el('div', {className: 'bascule'}, ...['Français', 'Español'].map((n, k) => { const b = el('button', {type: 'button', textContent: n, on: {click: () => { es = !!k; [...langue.children].forEach((x, j) => x.setAttribute('aria-pressed', j === k)); fin.hidden = es; aide.hidden = !es; dessiner(); }}}); b.setAttribute('aria-pressed', !k); return b; }));
      const aide = el('p', {className: 'note', hidden: true, textContent: contenu.traduire === false ? 'Facultatif. Un paragraphe non traduit restera en français.' : 'Laisse vide : la traduction se fait toute seule, environ 5 minutes après la publication. Tes corrections sont gardées. Efface un texte pour le faire retraduire.'}), fin = ajout(null);
      const diapos = el('select', {on: {change: e => { f.diapo = e.target.value; change(); }}}, el('option', {value: '', textContent: 'Aucun'}), ...contenu.diaporamas.map(d => el('option', {value: d.id, textContent: d.titre, selected: d.id === f.diapo})));
      dessiner();
      return [langue, aide, titre, el('div', {className: 'champ'}, 'Signé par', signe), champ('Date', el('input', {type: 'date', value: f.date, on: {change: e => { if (e.target.value) { f.date = e.target.value; change(); } }}})), lieu,
        el('h2', {textContent: 'Récit'}), zoneBlocs, fin, contenu.diaporamas.length ? champ('Diaporama lié', diapos) : ''];
    }, [apercu]);
  }
  async function voir(f, es) {
    if (!navigator.onLine) return avis('L’aperçu a besoin du réseau. Ton texte est bien enregistré.');
    window.apercu = {...f, titre: f.titre || 'Sans titre', blocs: await Promise.all(f.blocs.map(async b => b.t === 'photo' ? {...b, url: await adresse(b)} : {...b}))};
    const v = el('div', {className: 'apercu'}, bouton('Fermer l’aperçu', () => v.remove(), 'fort'), el('iframe', {title: 'Aperçu', src: '../voyage-coree/articles.html#apercu' + (es ? 'ES' : '')})); document.body.append(v);
  }
  function editDiapo(f) {
    editeur(f, change => {
      const grille = el('div'), d1 = el('input', {type: 'date', value: f.datedebut, on: {change: e => { if (e.target.value) { f.datedebut = e.target.value; if (f.datefin < f.datedebut) { f.datefin = d2.value = f.datedebut; } change(); } }}}), d2 = el('input', {type: 'date', value: f.datefin, on: {change: e => { if (e.target.value) { f.datefin = e.target.value; change(); } }}}); grille.style.display = 'grid'; grille.style.gap = '12px';
      const dessiner = vers => { grille.replaceChildren(...f.photos.map(p => el('div', {className: 'bloc', data: {k: p.k}}, image(p), texte(p.legende, v => { p.legende = v; change(); }, {placeholder: 'Légende (facultative)', ariaLabel: 'Légende'}), outils(f.photos, p, k => { dessiner(k); change(); })))); if (vers) grille.querySelector(`[data-k="${vers}"]`)?.scrollIntoView({block: 'nearest'}); };
      dessiner();
      return [champ('Titre', texte(f.titre, v => { f.titre = v; change(); }, {placeholder: 'Séoul, premiers pas'})), el('div', {className: 'deux'}, champ('Du', d1), champ('Au', d2)), el('h2', {textContent: 'Photos'}), grille,
        choisirPhotos('Ajouter des photos', async l => { const vides = !f.photos.length, i = await ajouterPhotos(l, p => f.photos.push(p)), ds = i.map(x => x.date).filter(Boolean).sort(); if (vides && ds.length) { f.datedebut = d1.value = ds[0]; f.datefin = d2.value = ds[ds.length - 1]; } dessiner(); change(); }, 'plein')];
    });
  }
  function editEtape(f) {
    let vue, n = 0, tempo;
    editeur(f, change => {
      const zonePts = el('div', {className: 'boites'}), info = el('p', {}), carte = el('div', {className: 'carte'}), corps = el('div', {className: 'boites'}), actions = el('div', {className: 'rangee'}), aide = el('p', {className: 'note'}); info.setAttribute('role', 'status');
      const nom = texte(f.nom, v => { f.nom = v; change(); }), trace = () => f.traces[f.facon];
      const montrer = () => {
        const t = trace(), l = f.facon === 'guide' ? poses(f).map(p => [p.lat, p.lon]) : []; nom.placeholder = nomAuto(f) || 'Rando du Seoraksan'; carte.hidden = !t && !l.length; if (!carte.hidden) { vue ??= CARTE.vignette(carte); vue.montrer(t?.lignes || [], l); }
        info.textContent = t ? `${kms(t.km)}${t.profil ? `, ${t.profil.plus} m de montée` : ''}. ` + (t.approx === 'reseau' ? 'Ligne droite en attendant : l’itinéraire se calculera avec le réseau.' : t.approx ? 'Aucun chemin trouvé, le tracé est une ligne droite. Ajoute un passage ou dessine-le.' : f.facon === 'guide' && f.transport === 'train' ? 'Tracé approché, de gare en gare.' : '') : ''; info.hidden = !t;
      };
      const calculer = () => { // refait l'itinéraire guidé dès qu'un point ou le transport change
        clearTimeout(tempo); const moi = ++n, l = poses(f).map(p => [p.lat, p.lon]); delete f.traces.guide; montrer(); if (l.length < 2) return; info.hidden = false; info.textContent = 'Calcul de l’itinéraire…';
        tempo = setTimeout(async () => { const r = await TRACE.itineraire(l, f.transport); if (moi !== n) return; f.traces.guide = r; change(); montrer(); }, 500);
      };
      const dessinerPts = () => zonePts.replaceChildren(...f.points.map((p, k) => { const der = k === f.points.length - 1, b = position(p, () => { change(); const c = `${p.lat},${p.lon}`; if (b.dernier !== c) { b.dernier = c; calculer(); } else montrer(); }, !k ? 'Départ' : der ? 'Arrivée' : `Passage ${k}`); b.dernier = `${p.lat},${p.lon}`; if (!der && k) b.append(bouton('Retirer ce passage', () => { f.points.splice(k, 1); change(); dessinerPts(); calculer(); })); return b; }));
      const surCarte = async () => {
        const guide = f.facon === 'guide', x = derniere(), l = x && TRACE.decoder(x.trace[x.trace.length - 1]);
        const r = await CARTE.editer({genre: f.facon, titre: guide ? 'Itinéraire guidé' : 'Dessin', points: guide ? poses(f).map(p => ({i: f.points.indexOf(p), ll: [p.lat, p.lon]})) : trace()?.lignes.flat() || [], vers: l?.[l.length - 1], calculer: p => TRACE.itineraire(p, f.transport)}); if (!r) return;
        if (guide) { f.points = r.map(({i, ll}) => i != null ? f.points[i] : {lieu: '', lat: ll[0], lon: ll[1]}); while (f.points.length < 2) f.points.push(point()); dessinerPts(); calculer(); }
        else { if (r.length > 1) f.traces.dessin = {lignes: TRACE.alleger([r]), km: TRACE.longueur([r]), approx: ''}; else delete f.traces.dessin; montrer(); }
        change();
      };
      carte.onclick = () => { if (f.facon !== 'fichier') surCarte(); };
      const fichier = el('label', {className: 'bouton plein'}, 'Choisir le fichier', el('input', {type: 'file', on: {change: async e => { // pas de filtre d'extension : l'iPhone grise les .geojson
        const x = e.target.files[0]; e.target.value = ''; if (!x) return; if (x.size > 4e7) return avis('Ce fichier est trop lourd (40 Mo maximum).'); let g = null; try { g = TRACE.lireFichier(await x.text()); } catch {} if (!g) return avis('Ce fichier ne contient pas de tracé GPX, GeoJSON ou KML.');
        f.traces.fichier = {lignes: g.lignes, km: g.km, approx: '', profil: g.profil}; if (!f.nom.trim() && g.nom) { f.nom = g.nom; nom.value = g.nom; } change(); montrer(); }}}));
      const facon = () => {
        [...bascule.children].forEach((b, k) => b.setAttribute('aria-pressed', Object.keys(FACONS)[k] === f.facon)); zonePts.hidden = f.facon !== 'guide';
        aide.textContent = f.facon === 'guide' ? 'Donne le départ et l’arrivée : le chemin se calcule tout seul.' : f.facon === 'dessin' ? 'Trace la route au doigt ou point par point.' : 'GPX, GeoJSON ou KML, depuis Strava, Komoot, ta montre… Seul le tracé est gardé, sans les heures.';
        actions.replaceChildren(...(f.facon === 'guide' ? [bouton('Ajouter un passage', () => { f.points.splice(-1, 0, point()); change(); dessinerPts(); zonePts.children[f.points.length - 2].querySelector('input').focus(); }), bouton('Placer sur la carte', surCarte, 'plein')] : f.facon === 'dessin' ? [bouton('Dessiner sur la carte', surCarte, 'plein')] : [fichier])); montrer();
      };
      const bascule = el('div', {className: 'bascule trois'}, ...Object.entries(FACONS).map(([k, t]) => el('button', {type: 'button', textContent: t, on: {click: () => { if (f.facon === k) return; f.facon = k; change(); facon(); }}})));
      const transport = el('select', {on: {change: e => { f.transport = e.target.value; change(); calculer(); }}}, ...Object.entries(TRANSPORTS).map(([k, t]) => el('option', {value: k, textContent: t, selected: k === f.transport})));
      dessinerPts(); corps.append(bascule, aide, zonePts, actions); setTimeout(() => { facon(); if (f.facon === 'guide' && poses(f).length > 1 && (!trace() || trace().approx === 'reseau' && navigator.onLine)) calculer(); });
      const genre = el('div', {className: 'bascule'}, ...Object.entries(GENRES).map(([k, t]) => { const x = el('button', {type: 'button', textContent: t, on: {click: () => { f.genre = k; [...genre.children].forEach(y => y.setAttribute('aria-pressed', y === x)); change(); }}}); x.setAttribute('aria-pressed', k === f.genre); return x; })); genre.setAttribute('role', 'group'); genre.setAttribute('aria-label', 'Type');
      return [el('div', {className: 'champ'}, 'Type', genre, el('small', {textContent: 'Une balade peut ensuite être associée à un paragraphe d’article.'})), el('div', {className: 'deux'}, champ('Date', el('input', {type: 'date', value: f.date, on: {change: e => { if (e.target.value) { f.date = e.target.value; change(); } }}})), champ('Transport', transport)), el('h2', {textContent: 'Tracé'}), corps, info, carte, champ('Nom', nom), champ('Note', texte(f.note, v => { f.note = v; change(); }), 'Facultative, affichée sur la carte.')];
    });
    const q = quitter; quitter = pause => { if (pause) return q(); clearTimeout(tempo); n++; vue?.fermer(); vue = null; return q(); };
  }

  async function reglages() {
    titreHaut('Réglages', '#'); const r = {titre: contenu.titre, intro: contenu.intro, visible: contenu.visible, traduire: contenu.traduire !== false, couverture: contenu.couverture, neuve: null}, vue = el('div'), PLACE = 370e6;
    const montrer = () => vue.replaceChildren(r.neuve ? image(r.neuve) : r.couverture ? image({url: r.couverture}) : el('p', {className: 'note', textContent: 'Le dessin du blog, tant que tu n’as pas choisi de photo.'})); montrer(); vue.className = 'bloc';
    bas(el('p', {textContent: 'Ces réglages changent le blog pour tout le monde.'}), bouton('Enregistrer', async () => {
      if (occupe) return; if (!GH.cle()) { location.hash = '#cle'; return; } occupe = true; const v = voile('Enregistrement');
      try { const p = r.neuve; if (p) { v.dire('Envoi de la photo', .4); p.sha = await GH.envoyer((await lit('photos', p.key)).blob); }
        contenu = await GH.publier(c => { normaliser(c); const vieux = c.couverture; c.titre = r.titre.trim() || c.titre; c.intro = r.intro.trim(); c.visible = r.visible; c.traduire = r.traduire; const fichiers = {}, effacer = []; if (p) { fichiers[`photos/${p.key}.jpg`] = {sha: p.sha}; c.couverture = `./photos/${p.key}.jpg`; c.poids = (c.poids || 0) + p.o; if (vieux) effacer.push(vieux.replace(/^\.\//, '')); } return {fichiers, effacer, message: 'Corée : réglages du blog'}; });
        await ecrit('divers', 'contenu', contenu); avis('C’est envoyé. Visible sur le blog dans 2 à 3 minutes.'); location.hash = '';
      } catch (e) { avis(e instanceof GH.Souci ? e.message : 'L’enregistrement a échoué, réessaie.'); } finally { occupe = false; v.fermer(); }
    }, 'fort'));
    page.replaceChildren(champ('Titre du blog', texte(r.titre, v => { r.titre = v; })), champ('Introduction', zone(r.intro, v => { r.intro = v; }), 'Un retour à la ligne fait un nouveau paragraphe.'),
      el('h2', {textContent: 'Photo d’accueil'}), vue, choisirPhotos('Choisir une photo', async l => { await ajouterPhotos(l.slice(0, 1), p => { r.neuve = p; }); montrer(); }),
      el('label', {className: 'coche'}, el('input', {type: 'checkbox', checked: r.visible, on: {change: e => { r.visible = e.target.checked; }}}), el('span', {}, 'Afficher le voyage sur l’accueil du site', el('small', {textContent: 'Sinon, seules les personnes qui ont le lien le trouvent facilement.'}))),
      el('label', {className: 'coche'}, el('input', {type: 'checkbox', checked: r.traduire, on: {change: e => { r.traduire = e.target.checked; }}}), el('span', {}, 'Traduire les articles en espagnol', el('small', {textContent: 'Automatique après chaque publication. Tes corrections sont gardées.'}))),
      el('h2', {textContent: 'Place'}), el('p', {textContent: `Photos de Corée : ${mo(contenu.poids || 0)} sur environ ${mo(PLACE)} disponibles.`}), el('progress', {max: PLACE, value: contenu.poids || 0}),
      el('h2', {textContent: 'Clé GitHub'}), el('p', {textContent: GH.cle() ? 'Ce téléphone est relié au blog.' : 'Ce téléphone n’est pas encore relié.'}), el('div', {className: 'rangee'}, el('a', {href: '#cle', className: 'bouton', textContent: GH.cle() ? 'Changer la clé' : 'Relier le blog'}), GH.cle() && bouton('Oublier la clé ici', async () => { if (await demander('Oublier la clé sur ce téléphone ? Tes brouillons restent.', 'Oublier', true)) { GH.oublier(); reglages(); } }, 'danger')));
  }
  function ecranCle() {
    titreHaut('Relier le blog', '#'); bas(); const e = el('input', {type: 'password', autocomplete: 'off', spellcheck: false, placeholder: 'github_pat_…'}), souci = el('p', {className: 'souci'}); souci.setAttribute('role', 'alert');
    const url = `https://github.com/settings/personal-access-tokens/new?name=${encodeURIComponent('Blog Corée')}&description=${encodeURIComponent('Publication du blog depuis le téléphone')}&target_name=${GH.OWNER}&expires_in=90&contents=write`;
    const b = bouton('Relier', async () => { const k = e.value.trim(); if (/^gh[a-z]_/.test(k)) { souci.textContent = 'Cette clé ouvre tout ton compte GitHub. Crée plutôt une clé limitée au blog, avec le lien ci-dessus : elle commence par github_pat_.'; return; } if (!GH.FORME.test(k)) { souci.textContent = 'Ce n’est pas une clé GitHub complète. Elle commence par github_pat_.'; return; } b.disabled = true; souci.textContent = ''; try { await GH.essayer(k); GH.garder(k); e.value = ''; avis('Le téléphone est relié au blog.'); await synchro(); location.hash = ''; } catch (x) { souci.textContent = x.message; } finally { b.disabled = false; } }, 'fort');
    page.replaceChildren(el('p', {textContent: 'Une clé GitHub autorise ce téléphone à écrire dans ton blog, et rien d’autre. À faire une seule fois.'}),
      el('ol', {className: 'marche'}, el('li', {}, 'Ouvre la page de création, déjà préremplie. ', el('a', {href: url, target: '_blank', rel: 'noopener', textContent: 'Créer la clé sur GitHub'})), el('li', {}, 'Dans « Expiration », choisis une date après ton retour.'), el('li', {}, 'Dans « Repository access », choisis « Only select repositories » puis ', el('b', {textContent: GH.REPO}), '.'), el('li', {}, 'Vérifie que « Contents » est sur « Read and write », puis touche « Generate token ».'), el('li', {}, 'Copie la clé et colle-la ici.')),
      champ('Clé', e), souci, b, el('p', {className: 'note', textContent: 'La clé reste sur ce téléphone et n’est envoyée qu’à GitHub. Téléphone perdu ? Supprime-la sur GitHub, dans Settings, Developer settings.'}));
  }

  /* ---------- navigation et synchronisation ---------- */
  let quitter = null, tour = 0, brouillons = [];
  async function route() {
    const moi = ++tour; await quitter?.(); quitter = null; document.querySelectorAll('.apercu').forEach(x => x.remove()); const [vue, id] = location.hash.slice(1).split('/'); scrollTo(0, 0);
    if (vue === 'reglages') return reglages(); if (vue === 'cle') return ecranCle(); if (!TYPES[vue]) return accueil();
    brouillons = (await tout('fiches')).filter(x => x.type === 'etape');
    let f; try { f = id === 'neuf' ? neuve(vue) : id === 'balade' ? {...neuve('etape'), genre: 'balade', points: [point(), point()]} : await charger(vue, id); } catch (e) { avis(e.message || 'Cette fiche ne se charge pas sans réseau.'); }
    if (moi !== tour) return; if (!f) { if (id !== 'neuf') avis('Cette fiche ne se charge pas pour l’instant.'); location.hash = ''; return; }
    ({article: editArticle, diapo: editDiapo, etape: editEtape})[vue](f);
  }
  async function synchro() {
    if (!navigator.onLine) return;
    try { const c = GH.cle() ? await GH.lire('contenu.json') : await fetch('../voyage-coree/contenu.json', {cache: 'no-cache'}).then(r => r.ok ? r.json() : null); if (!c) return; contenu = normaliser(c); await ecrit('divers', 'contenu', c); } catch (e) { if (['cle', 'droit'].includes(e.code)) avis(e.message); return; }
    const ids = new Set(Object.values(TYPES).flatMap(t => contenu[t.liste].map(x => x.id))), fiches = await tout('fiches'), utiles = new Set();
    for (const f of fiches) { const vieux = Date.now() - f.maj > 6e5; if (!f.sale && vieux) { await ote('fiches', f.id); continue; } if (f.sale || ids.has(f.id)) TYPES[f.type].photos(f).forEach(p => { const k = p.key || (p.url || '').match(/\/(p\w+)\.jpg$/)?.[1]; if (k) utiles.add(k); }); }
    if (!location.hash.slice(1)) for (const k of await cles('photos')) if (!utiles.has(k)) await ote('photos', k); // fait le ménage des photos déjà en ligne
    if (!location.hash.slice(1)) accueil();
  }
  $('#avis').onclick = () => { $('#avis').hidden = true; };
  addEventListener('hashchange', route); addEventListener('online', () => { synchro(); avis('Le réseau est revenu.'); }); addEventListener('offline', () => { if (!location.hash.slice(1)) accueil(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) quitter?.(true); });
  (async () => { try { contenu = normaliser(await lit('divers', 'contenu') || VIDE); } catch { page.replaceChildren(el('p', {className: 'souci', textContent: 'Ce navigateur ne permet pas d’enregistrer. Quitte la navigation privée.'})); return; } navigator.storage?.persist?.(); for (const f of await tout('fiches')) { const m = moderniser(f); if (m !== f) { if (m.id !== f.id) await ote('fiches', f.id); await ecrit('fiches', m.id, m); } } await route(); synchro(); if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {}); })();
})();
