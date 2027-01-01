// Compomine. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
{
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const nf = n => n.toLocaleString('fr-FR');
const ICMM = 'https://www.icmm.com/global-datasets/mining-metals-facilities';
// L'ordre suit celui des indices de mines.json : ne pas le changer.
const MINERAUX = [['coal','Charbon','C','#2b2b2b'],['gold','Or','Au','#f2c230'],['copper','Cuivre','Cu','#d9824a'],['silver','Argent','Ag','#cfd8dc'],['iron','Fer','Fe','#a5392b'],['zinc','Zinc','Zn','#7fa6b8'],['nickel','Nickel','Ni','#6f9e5a'],['lead','Plomb','Pb','#5b6470'],['tin','Étain','Sn','#b8a88a'],['cobalt','Cobalt','Co','#2f5fc4'],['chromium','Chrome','Cr','#3f8f7f'],['aluminium','Aluminium (bauxite)','Al','#c4623a'],['tungsten','Tungstène','W','#4b4a63'],['molybdenum','Molybdène','Mo','#7a86a8'],['antimony','Antimoine','Sb','#8d7f9e'],['pge','Platinoïdes','Pt','#a9c3cf'],['manganese','Manganèse','Mn','#8f3f66'],['lithium','Lithium','Li','#d98bb3'],['graphite','Graphite','Gr','#44505a'],['ree','Terres rares','TR','#e08a1e'],['titanium','Titane','Ti','#5f7d95'],['zircon','Zirconium (zircon)','Zr','#c98f5a'],['tantalum','Tantale','Ta','#5a4f8f'],['niobium','Niobium','Nb','#4a86a0'],['vanadium','Vanadium','V','#b34f3a'],['magnesium','Magnésium','Mg','#a8c08a'],['boron','Bore','B','#d9c7a0'],['potash','Potasse','K','#e07a7a'],['phosphate','Phosphate','P','#7faf4a'],['uranium','Uranium','U','#9fc22f'],['diamond','Diamant','◆','#9fdcf2'],['barite','Barytine','Ba','#c9b6d6'],['silica','Silice, silicium','Si','#c7d3a5'],['salt','Sel, sodium','Na','#f0e3e3'],['sulfur','Soufre','S','#f0e040'],['fluorine','Fluorine, fluor','F','#8fd9b6'],['kaolin','Kaolin','Kao','#f2ece0'],['bentonite','Bentonite','Ben','#b5a27c'],['gypsum','Gypse','Gyp','#ece6ef'],['feldspar','Feldspath','Fel','#f0b9a0'],['talc','Talc','Tal','#cfe3d4'],['mica','Mica','Mic','#8a6d4f'],['diatomite','Diatomite','Dia','#ddd2b8'],['perlite','Perlite','Per','#bfc7cc'],['vermiculite','Vermiculite','Ver','#a67c3d'],['asbestos','Amiante','Ami','#8b9a94'],['iodine','Iode','I','#5b2f6b'],['strontium','Strontium','Sr','#d8543c'],['beryllium','Béryllium','Be','#6fc5a0'],['mercury','Mercure','Hg','#97a3ad'],['arsenic','Arsenic','As','#6d7a52'],['bismuth','Bismuth','Bi','#d07fc0'],['cadmium','Cadmium','Cd','#e7b13c'],['gallium','Gallium','Ga','#7fb0d8'],['germanium','Germanium','Ge','#77808c'],['indium','Indium','In','#7a6fc0'],['selenium','Sélénium','Se','#a83f3f'],['tellurium','Tellure','Te','#4d6f6a'],['rhenium','Rhénium','Re','#39506e'],['helium','Hélium','He','#ffd0dc']].map(a => ({k:a[0], n:a[1], s:a[2], c:a[3]}));
const IDX = Object.fromEntries(MINERAUX.map((m, i) => [m.k, i]));
const encre = h => { const v = [1,3,5].map(i => parseInt(h.substr(i,2),16)); return v[0]*.3+v[1]*.59+v[2]*.11 > 135 ? '#17272e' : '#fff'; };
const puce = (i, cl='') => { const m = MINERAUX[i]; return `<span class="puce ${cl}"><b style="background:${m.c};color:${encre(m.c)}">${m.s}</b>${m.n}</span>`; };
const dessin = id => `<svg viewBox="0 0 100 100" aria-hidden="true">${ICONES[id]}</svg>`;
const NIVEAUX = {
  facile: {n:'Facile', d:'Objets du quotidien, un ou deux composants. Un pays reste utilisable pour un autre minéral.'},
  moyen: {n:'Moyen', d:'Objets connus, jusqu’à quatre composants. Un pays ne sert qu’une seule fois dans la partie.'},
  difficile: {n:'Difficile', d:'Métaux rares et objets techniques. Un pays ne sert qu’une seule fois dans la partie.'}};
const MANCHES = 5;
// Réglages par niveau : cases proposées en phase 1, erreurs offertes par phase, erreurs avant un indice gratuit.
const AIDES = {facile:{cases:10, offert:1, indice:1}, moyen:{cases:18, offert:1, indice:2}, difficile:{cases:30, offert:0, indice:2}};
// Objets réservés au niveau difficile, même avec peu de composants.
const TECHNIQUES = new Set('couronne horloge filtre combustible soudure irm lfp guitare avion condensateur fraise satellite epee sr71 turbine solairespatial voyager sofc sodium lampe aube disquedur cdte cigs tactile cdrw dvd peltier jwst cube apollo thermoc thermok rayonsx reformage sprinkler nicd nimh vrfb nas ybco bscco iter ferrite varistance mlcc echographe saw laserdiode nuit gammacam tep transfo aiguillage longeron photo mumetal kovar soupape controle lambda sonar galinstan tig pemfc monel helice conteneur granduit pcd boue kanthal babbitt caractere speculum ligne navette papierpeint laque bleucobalt jaunecad rougecad outremer ouraline radium curiosity transistor laservert batterieordi spiral postegalene hubble camerathermique capsuleglenn qled fusible62 zebra concorde edison lumierenoire lhc detatouage pesepersonne souffleur flechette pileauditive'.split(' '));
const COURANTS = ['coal','gold','copper','silver','iron','zinc','nickel','lead','tin','chromium','aluminium','titanium','manganese','magnesium','diamond','graphite','silica','salt','sulfur','phosphate','potash','gypsum','kaolin','feldspar','talc','bentonite','barite'].map(k => MINERAUX.findIndex(m => m.k === k));
const STRATES = ['#b3412c','#e08a1e','#7faf4a','#4a86a0','#5a4f8f','#8f3f66'];
const CLE = 'compomine-3';
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } };
const BAREME = 2; // à augmenter quand le calcul du score change : les meilleurs scores repartent de zéro
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify({bareme:BAREME, records, partie, vus})); } catch {} };
let records = {}, vus = [], partie = null, atlas = null, mines = [], pays = {}, choix = null, dernier = '', W = 0, H = 0, T = d3.zoomIdentity;

// ---------- règles ----------
// Phase 1 : trouver les composants. Phase 2 : un pays producteur par composant.
// Facile : un pays validé est bloqué pour ce minéral. Moyen et difficile : il est bloqué pour tous les minéraux.
const PAYS_JEU = {GF:'FR', CX:'AU'}; // territoires dessinés avec leur État sur le fond de carte
const pj = p => PAYS_JEU[p] || p;
let prod = []; // par minéral : {pays: [sources (1 USGS, 2 WMD), part mondiale en millièmes]}
const produit = (k, p) => p in prod[k];
const part1000 = (k, p) => (prod[k][p] || [])[1] || 0;
const unique = () => partie.niveau !== 'facile';
const offert = () => AIDES[partie.niveau].offert;
const part = (n, vus, es, ab) => { const e = Math.max(n, es - offert()); return Math.round((ab ? 25 * vus : 50 * n) / e) || 0; };
const trouves = m => Object.keys(m.rep).length;
const pts1 = m => m.phase === 1 ? 0 : part(m.but.length, m.vus.length, m.e1, m.ab1);
const pts2 = m => m.fini ? part(m.but.length, trouves(m), m.e2, m.fini === 'abandon') : 0;
const points = m => pts1(m) + pts2(m);
const composants = id => OBJETS.find(o => o.id === id).m.map(k => IDX[k]);
// Cases proposées : les bonnes réponses, mêlées à des minéraux absents de l'objet.
function cases(id, niv) {
  const but = composants(id), tol = (OBJETS.find(o => o.id === id).o || []).map(k => IDX[k]), base = niv === 'facile' ? COURANTS : MINERAUX.map((_, k) => k);
  return but.concat(d3.shuffle(base.filter(k => !but.includes(k) && !tol.includes(k))).slice(0, AIDES[niv].cases - but.length));
}
const nouvelleManche = (id, niv = partie.niveau) => ({id, but: composants(id), liste: cases(id, niv), phase:1, vus:[], faux:[], tol:[], e1:0, ab1:false, e2:0, rep:{}, rates:[], res:[], ind:{}, atl:false, actif:null, fini:null});
const manche = () => partie.manches[partie.manches.length - 1];
const objet = () => OBJETS.find(o => o.id === manche().id);
const total = () => partie.manches.reduce((s, m) => s + points(m), 0);
// Donne un pays différent à chaque besoin (couplage biparti) ; null si c'est impossible.
function repartir(besoins, pris) {
  const qui = {}, ordre = besoins.map((k, i) => i).sort((a, b) => Object.keys(prod[besoins[a]]).length - Object.keys(prod[besoins[b]]).length);
  const cand = besoins.map(k => Object.keys(prod[k]).filter(p => !pris.has(p)).sort((a, b) => part1000(k, b) - part1000(k, a)));
  const essai = (i, vu) => { for (const p of cand[i]) { if (vu.has(p)) continue; vu.add(p); if (!(p in qui) || essai(qui[p], vu)) { qui[p] = i; return true; } } return false; };
  for (const i of ordre) if (!essai(i, new Set())) return null;
  const r = []; for (const p in qui) r[qui[p]] = p; return r;
}
function vivier(niv) {
  const commun = o => !TECHNIQUES.has(o.id);
  if (niv === 'facile') return OBJETS.filter(o => commun(o) && o.m.length <= 2 && o.m.every(k => COURANTS.includes(IDX[k])));
  if (niv === 'moyen') return OBJETS.filter(o => commun(o) && o.m.length <= 4);
  return OBJETS.filter(o => o.m.length <= 6 && (o.m.length >= 5 || TECHNIQUES.has(o.id) || o.m.length > 1 && o.m.some(k => Object.keys(prod[IDX[k]]).length <= 14)));
}
function tirer(niv) {
  const tous = vivier(niv), neufs = tous.filter(o => !vus.includes(o.id));
  for (let t = 0; t < 500; t++) {
    const v = neufs.length >= 12 && t < 250 ? neufs : tous; // les objets restants peuvent être tous à un seul composant
    const suite = d3.shuffle(v.slice()).slice(0, MANCHES);
    if (suite.filter(o => o.m.length === 1).length > (niv === 'difficile' ? 1 : 2)) continue; // pas trop d'objets à un seul composant
    if (niv === 'facile' || repartir(suite.flatMap(o => o.m.map(k => IDX[k])), new Set())) return suite.sort((a, b) => a.m.length - b.m.length).map(o => o.id);
  }
  throw Error('Aucune partie possible');
}
function commencer(niveau) {
  const suite = tirer(niveau); vus = vus.concat(suite).slice(-150);
  partie = {niveau, suite, manches:[nouvelleManche(suite[0], niveau)], usage:{}};
  atlas = null; choix = null; dernier = ''; garder(); fermer(); tout(); recadrer();
}
const usage = k => partie.usage[k] || [];
const usages = k => unique() ? Object.keys(partie.usage).flatMap(q => partie.usage[q].map(u => ({...u, k:+q}))) : usage(k).map(u => ({...u, k}));
const bloque = (k, p) => usages(k).find(u => u.p === p);
const pris = k => new Set(usages(k).map(u => u.p));
const suivant = m => m.but.find(k => !(k in m.rep));
// Tous les composants encore à placer, dans cette manche et les suivantes.
const restants = (sauf) => { const m = manche(); return (m.fini ? [] : m.but.filter(k => !(k in m.rep) && k !== sauf)).concat(partie.suite.slice(partie.manches.length).flatMap(composants)); };
const garde = (k, p) => unique() && !repartir(restants(k), pris(k).add(p)); // vrai si ce choix bloquerait la suite
function solutions(m) { // un pays possible pour chaque composant resté sans réponse
  const l = m.but.filter(k => !(k in m.rep));
  if (!unique()) return Object.fromEntries(l.map(k => [k, repartir([k], pris(k))[0]]));
  const r = repartir(l.concat(partie.suite.slice(partie.manches.length).flatMap(composants)), pris()) || repartir(l, pris()); return Object.fromEntries(l.map((k, i) => [k, r[i]]));
}
function nommer(k) { // phase 1
  const m = manche(), nom = MINERAUX[k].n;
  if (m.phase !== 1 || m.vus.includes(k) || m.faux.includes(k) || m.tol.includes(k)) return;
  if (!m.but.includes(k) && (objet().o || []).includes(MINERAUX[k].k)) { m.tol.push(k); dernier = `<p class="verdict">${nom} : présent en faible quantité ou selon les versions, mais non demandé. Essai non compté.</p>`; }
  else { m.e1++; if (m.but.includes(k)) { m.vus.push(k); dernier = `<p class="verdict ok">${nom} : oui.</p>`; } else { m.faux.push(k); dernier = `<p class="verdict ko">${nom} : non.</p>`; } }
  if (m.vus.length === m.but.length) phase2(m);
  garder(); tout();
}
function phase2(m) { m.phase = 2; m.intro = true; m.actif = m.but[0]; choix = null; dernier = ''; }
function indice1() {
  const m = manche(), k = m.but.find(k => !m.vus.includes(k)); if (k === undefined) return;
  m.e1 += 2; m.vus.push(k); dernier = `<p class="verdict ok">Composant révélé : ${MINERAUX[k].n.toLowerCase()}.</p>`;
  if (m.vus.length === m.but.length) phase2(m);
  garder(); tout();
}
const dejaDit = (l, k, p) => l.some(r => r[0] === k && r[1] === p);
function proposer(p) {
  const m = manche(), k = m.actif;
  if (m.phase !== 2 || m.fini || k in m.rep || bloque(k, p) || dejaDit(m.rates, k, p) || dejaDit(m.res, k, p)) return;
  if (!produit(k, p)) { m.e2++; m.rates.push([k, p]); if (m.rates.filter(r => r[0] === k).length >= AIDES[partie.niveau].indice) indicer(m, k); }
  else if (garde(k, p)) m.res.push([k, p]); // bonne réponse, mais elle rendrait la suite impossible : essai non compté
  else { m.e2++; m.rep[k] = {p}; (partie.usage[k] = usage(k)).push({p, n:partie.manches.length}); if (suivant(m) === undefined) { m.fini = 'gagne'; choix = null; } }
  garder(); tout(); if (m.fini) resultats();
}
function indicer(m, k) {
  if (m.ind[k]) return false;
  const deja = pris(k), l = Object.keys(prod[k]).filter(p => !deja.has(p) && !garde(k, p)).sort((a, b) => part1000(k, b) - part1000(k, a)), p = d3.shuffle(l.slice(0, 4))[0]; if (!p) return false; // un des principaux producteurs
  m.ind[k] = `un pays possible commence par « ${pays.countries[p][0]} »${part1000(k, p) >= 10 ? ` et fournit environ ${pct(k, p)} de la production mondiale` : ''}`; return true;
}
function indice2() {
  const m = manche(), k = m.actif; if (m.fini || k in m.rep || !indicer(m, k)) return;
  m.e2++; choix = null; garder(); tout();
}
const pct = (k, p) => { const v = part1000(k, p) / 10; return v ? `${(v < 10 ? v : Math.round(v)).toLocaleString('fr-FR')} %` : 'moins de 0,1 %'; };

// ---------- affichage ----------
const court = k => MINERAUX[k].n.replace(/ \(.*/, '');
const bas = k => court(k).toLowerCase();
function tout() { $('cherche').placeholder = atlas ? 'Mine ou pays' : 'Nom du pays'; panneau(); tableau(); fiche(); dessiner(); }
function panneau() {
  document.body.classList.toggle('atlas', !!atlas);
  if (atlas) {
    $('carotte').innerHTML = ''; $('dessin').innerHTML = ''; $('nom').textContent = 'Carte des mines'; $('bInfo').hidden = $('info').hidden = true;
    const n = atlas.k === null ? mines.length : mines.filter(x => x[4].includes(atlas.k)).length;
    $('meta').innerHTML = `<span>${nf(n)} mines</span>${atlas.k === null ? '' : `<span>${Object.keys(prod[atlas.k]).length} pays producteurs</span>`}`;
    $('puces').innerHTML = `<select id="filtre" aria-label="Minéral affiché"><option value="">Tous les minéraux</option>${ordre.map(k => `<option value="${k}" ${atlas.k === k ? 'selected' : ''}>${MINERAUX[k].n}</option>`).join('')}</select>`;
    $('filtre').onchange = e => { atlas.k = e.target.value === '' ? null : +e.target.value; choix = null; tout(); };
    return;
  }
  if (!partie) return;
  const m = manche(), o = objet(), n = partie.manches.length;
  $('carotte').innerHTML = STRATES.slice(0, MANCHES).map((c, i) => { const x = partie.manches[i];
    return `<i class="${i === n-1 ? 'ici' : ''}" ${x && x.phase === 2 ? `style="background:linear-gradient(90deg,${c} ${points(x)}%,var(--ligne) 0)"` : ''}></i>`; }).join('');
  $('dessin').innerHTML = dessin(o.id); $('nom').textContent = o.n;
  const cleI = n + o.id; if ($('info').dataset.id !== cleI) { $('info').dataset.id = cleI; infoVue = false; } // replié à chaque nouvel objet
  $('bInfo').hidden = !o.i; $('bInfo').setAttribute('aria-expanded', infoVue); $('info').hidden = !o.i || !infoVue; $('info').textContent = o.i || '';
  $('bInfo').onclick = () => { infoVue = !infoVue; panneau(); };
  const es = m.phase === 1 ? m.e1 : m.e2, reste = Math.max(0, offert() - (es - (m.phase === 1 ? m.vus.length : trouves(m))));
  $('meta').innerHTML = `<span>Manche ${n} sur ${MANCHES}</span><span>${es} essai${es > 1 ? 's' : ''}</span>${m.fini || m.intro || !reste ? '' : `<span>${reste} erreur${reste > 1 ? 's' : ''} offerte${reste > 1 ? 's' : ''}</span>`}<span>Score ${nf(total())}</span>`;
  if (m.phase === 1) $('puces').innerHTML = `<strong class="petit">${m.vus.length} sur ${m.but.length} trouvé${m.but.length > 1 ? 's' : ''}</strong>` + m.vus.map(k => puce(k, 'ok')).join('');
  else {
    $('puces').innerHTML = m.but.map(k => { const q = MINERAUX[k], f = m.rep[k]; return `<button class="puce ${f ? 'ok' : ''} ${!m.fini && !m.intro && m.actif === k ? 'actif' : ''}" data-k="${k}" ${m.fini || m.intro ? 'disabled' : ''}><b style="background:${q.c};color:${encre(q.c)}">${q.s}</b>${q.n}${f ? ` : ${esc(pays.countries[f.p])}` : ''}</button>`; }).join('');
    $('puces').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { m.actif = +b.dataset.k; choix = null; garder(); tout(); });
  }
}
let infoVue = false;
const ordre = MINERAUX.map((_, k) => k).sort((a, b) => MINERAUX[a].n.localeCompare(MINERAUX[b].n, 'fr'));
function tableau() {
  const a = document.querySelector('#puces .actif'); if (a) $('puces').scrollLeft = a.offsetLeft - $('puces').offsetLeft - 20;
  const t = $('tableau'), m = partie && manche(); t.hidden = !m || m.phase !== 1 || !!atlas;
  if (t.hidden) { t.dataset.id = ''; return; }
  const cle = partie.manches.length + m.id, pos = t.dataset.id === cle ? t.scrollTop : 0; t.dataset.id = cle;
  t.innerHTML = '<div>' + ordre.filter(k => m.liste ? m.liste.includes(k) : unique() || COURANTS.includes(k)).map(k => { const q = MINERAUX[k], e = m.vus.includes(k) ? 'oui' : m.faux.includes(k) ? 'faux' : m.tol.includes(k) ? 'tol' : '';
    return `<button data-k="${k}" class="${e}" ${e ? 'disabled' : ''}><b style="background:${q.c};color:${encre(q.c)}">${q.s}</b>${court(k)}</button>`; }).join('') + '</div>';
  t.scrollTop = pos; t.querySelectorAll('[data-k]').forEach(b => b.onclick = () => nommer(+b.dataset.k));
}
const lien = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
const lienSource = x => x[7] ? lien(x[7], 'Source') : '';
const lienIcmm = x => x[6] ? lien(ICMM, 'ICMM, fiche ' + x[6]) : '';
const NOTE = ['Position approximative : la commune.', 'Une seule base source.', 'Recoupée par plusieurs sources ou fournie par un producteur.', 'Position relevée dans la source.'];
const liens = x => `<p class="petit">${[lienSource(x), lienIcmm(x), lien(`https://www.google.com/maps/@${x[2]},${x[3]},6000m/data=!3m1!1e3`, 'Vue satellite')].filter(Boolean).join(' · ')}<br>${NOTE[x[5]]}</p>`;
const sourcesObjet = o => `<p class="petit">Sources : ${o.s.map(s => lien(s[1], s[0])).join(' · ')}</p>`;
const BASES = [[1, 'USGS 2026', 'https://www.usgs.gov/centers/national-minerals-information-center/mineral-commodity-summaries'], [2, 'World Mining Data 2026', 'https://www.bmf.gv.at/en/topics/mining/mineral-resources-policy/wmd.html']];
const MODES = {raff:'Surtout un sous-produit : les statistiques le comptent souvent au pays qui le raffine, pas à celui de la mine.', recup:'Surtout récupéré du pétrole, du gaz et des fonderies : ces quantités sont comprises.', gaz:'Extrait du gaz naturel, pas d’une mine.'};
const mode = k => MODES[pays.mode[MINERAUX[k].k]] || '';
const minesDe = (p, k) => mines.map((x, i) => i).filter(i => pj(mines[i][1]) === p && (k === null || mines[i][4].includes(k))).sort((a, b) => mines[b][5] - mines[a][5]);
const bases = (k, p) => BASES.filter(b => prod[k][p][0] & b[0]).map(b => lien(b[2], b[1])).join(', ');
function preuve(k, p) { // d'où vient l'information « ce pays produit ce minéral »
  const ici = minesDe(p, k).slice(0, 3).map(i => mines[i]);
  return `<p class="petit">Production selon ${bases(k, p)}. ${ici.length ? `Mines recensées : ${ici.map(x => x[7] ? lien(x[7], x[0]) : `${esc(x[0])} (${lien(ICMM, x[6])})`).join(', ')}. ` : ''}${mode(k)}</p>`;
}
// Panneau affiché quand les pays sont trouvés (ou la manche abandonnée).
function resultats() {
  noter();
  const m = manche(), o = objet(), sol = m.fini === 'gagne' ? {} : m.sol || solutions(m), n = partie.manches.length;
  const ligne = k => { const r = m.rep[k], p = r ? r.p : sol[k], connu = part1000(k, p) || prod[k][p][0] & 2;
    return `<div class="res"><div>${puce(k, r ? 'ok' : '')}</div><div class="pays"><b>${esc(pays.countries[p])}</b>${connu ? `<strong>${pct(k, p)}</strong>` : ""}</div>
    ${connu ? `<div class="jauge"><i style="width:${Math.max(.5, part1000(k, p) / 10)}%"></i></div><p class="petit">de la production mondiale en 2024${r ? '' : '. Non trouvé : c’est une solution possible'}.</p>` : `<p class="petit">Nos sources citent ce pays parmi les producteurs, sans donner sa part mondiale.${r ? '' : ' Non trouvé : c’est une solution possible.'}</p>`}${preuve(k, p)}</div>`; };
  ouvrir(`<div><h2 tabindex="-1" id="titreRes">Manche ${n} ${m.fini === 'gagne' ? 'réussie' : 'abandonnée'}</h2><p class="petit">${points(m)} points sur 100 : ${pts1(m)} sur 50 pour les composants, ${pts2(m)} sur 50 pour les pays.</p></div>
  <div class="objRes">${dessin(o.id)}<div><h3>${esc(o.n)}</h3><p>${esc(o.t)}</p></div></div>
  <div>${o.x ? `<p class="petit">Non demandé : ${esc(o.x)}.</p>` : ''}${sourcesObjet(o)}</div>
  <h3>Les pays choisis</h3><div>${m.but.map(ligne).join('')}</div>
  <div class="act colle"><button class="fort" id="rSuite">${n < MANCHES ? 'Objet suivant' : 'Voir le score'}</button><button id="rCarte">Carte</button><button id="rMenu">Menu</button></div>`);
  $('rSuite').onclick = suite; $('rMenu').onclick = accueil; $('rCarte').onclick = () => { fermer(); choix = null; tout(); };
  $('titreRes').focus({preventScroll:true});
}
function suite() {
  if (partie.manches.length === MANCHES) return bilan();
  partie.manches.push(nouvelleManche(partie.suite[partie.manches.length])); choix = null; dernier = ''; garder(); fermer(); tout(); recadrer();
}
function ouvrirAtlas() {
  const m = partie && manche(), cours = m && !m.fini;
  if (cours && !m.atl && m.phase === 2) { m.atl = true; m.e2 += 2; garder(); }
  atlas = {k:null, suite:choix}; choix = null; fermer(); tout();
}
const prixAtlas = () => partie && manche().phase === 2 && !manche().fini && !manche().atl ? ' (+2)' : '';
function ficheAtlas(liste) {
  const f = $('fiche'), k = atlas.k; let h;
  const fermerA = '<div class="act"><button class="fort" id="bFin">Fermer la carte</button></div>';
  if (liste) h = `<h3>${liste.length} mines à cet endroit</h3>${listeMines(liste)}`;
  else if (choix === null) h = k === null ? '<p>Touchez une mine ou un pays pour voir ce qu’il produit. Choisissez un minéral pour filtrer.</p>'
    : `<h3>${esc(court(k))}</h3><p class="petit">${mode(k)}</p><p>${Object.keys(prod[k]).sort((a, b) => part1000(k, b) - part1000(k, a)).map(p => `<button class="mot" data-p="${p}">${esc(pays.countries[p])}</button>${part1000(k, p) ? ` ${pct(k, p)}` : ''}`).join(', ')}.</p><p class="petit">Part de la production mondiale 2024 quand elle est connue.</p>`;
  else if (typeof choix === 'number') { const x = mines[choix], inf = x[8] || [];
    h = `<h3>${esc(x[0])}</h3><p><button class="mot" data-p="${pj(x[1])}">${esc(pays.countries[x[1]])}</button></p><div class="puces">${x[4].map(q => puce(q)).join('')}</div>${inf[0] ? `<p>Sur place aussi : ${esc(inf[0])}.</p>` : ''}${inf[1] ? `<p class="petit">Autres noms ou sites liés : ${esc(inf[1])}</p>` : ''}${liens(x)}`; }
  else { const l = ordre.filter(q => produit(q, choix)).sort((a, b) => part1000(b, choix) - part1000(a, choix)), t = minesDe(choix, k);
    h = `<h3>${esc(pays.countries[choix])}</h3>${l.length ? `<p>${l.length} minéraux produits : ${l.map(q => `${esc(bas(q))}${part1000(q, choix) >= 1 ? ` (${pct(q, choix)})` : ''}`).join(', ')}.</p><p class="petit">Entre parenthèses, la part mondiale en 2024. Sources : ${BASES.map(b => lien(b[2], b[1])).join(', ')}.</p>` : '<p>Aucune production dans nos sources.</p>'}
    ${t.length ? `<h3>${nf(t.length)} mine${t.length > 1 ? 's' : ''}${k === null ? '' : ' : ' + bas(k)}</h3>${listeMines(t.slice(0, 40))}${t.length > 40 ? '<p class="petit">Les 40 premières. Cherchez les autres par leur nom ou sur la carte.</p>' : ''}` : '<p class="petit">Aucune mine recensée sur la carte.</p>'}`; }
  f.innerHTML = fermerA + h; f.scrollTop = 0;
  $('bFin').onclick = () => { choix = atlas.suite; atlas = null; tout(); if (!partie) accueil(); else if (manche().fini && choix === null) resultats(); };
  f.querySelectorAll('[data-i]').forEach(b => b.onclick = () => choisir(+b.dataset.i, true)); f.querySelectorAll('[data-p]').forEach(b => b.onclick = () => choisirPays(b.dataset.p, true));
}
const listeMines = l => `<div class="liste">${l.map(i => `<button data-i="${i}">${esc(mines[i][0])}<span>${mines[i][4].map(bas).join(', ')}</span></button>`).join('')}</div>`;
function fiche(liste) {
  if (atlas) return ficheAtlas(liste);
  const f = $('fiche'); if (!partie) { f.innerHTML = ''; return; }
  const m = manche(), o = objet(), k = m.actif, nomK = k === null ? '' : bas(k);
  const menu = '<button id="bMenu">Menu</button>', carte = `<button id="bCarte">Carte des mines${prixAtlas()}</button>`;
  let h = '', actes = '';
  if (m.phase === 1) {
    h = `<h3>1. De quoi est-il fait ?</h3>${dernier || '<p>Touchez les minéraux qui composent cet objet.</p>'}`;
    actes = `<button id="bInd1">Révéler (+2)</button><button id="bStop">Abandonner</button>${menu}`;
  } else if (m.intro) {
    h = `<h3>${m.ab1 ? 'Composition révélée' : 'Composition trouvée'} : ${pts1(m)} points sur 50</h3><p>Trouvez maintenant un pays producteur pour chaque composant.</p>`;
    actes = `<button class="fort" id="bPhase2">Chercher les pays</button>${menu}`;
  } else if (m.fini && choix === null) {
    h = `<h3>${m.fini === 'gagne' ? 'Manche réussie' : 'Manche abandonnée'} : ${points(m)} points</h3>`;
    actes = `<button class="fort" id="bRetour">Résultats de la manche</button><button id="bSuite">${partie.manches.length < MANCHES ? 'Objet suivant' : 'Voir le score'}</button>${carte}${menu}`;
  } else {
    const p = choix, b = p && bloque(k, p), bon = m.rep[k] && m.rep[k].p === p;
    if (p !== null) {
      h = `<h3>${esc(pays.countries[p])}</h3>`;
      if (bon) h += `<p class="verdict ok">Oui, ce pays produit : ${nomK}.</p>`;
      else if (k in m.rep) h += '<p>Ce composant a déjà son pays.</p>';
      else if (b) h += `<p class="verdict ko">Pays déjà utilisé à la manche ${b.n} pour : ${bas(b.k)}. Choisissez-en un autre.</p>`;
      else if (dejaDit(m.rates, k, p)) h += `<p class="verdict ko">Pas de production recensée ici : ${nomK}.</p>${minesDe(p, k).length ? '<p class="petit">Des mines y sont signalées, mais aucune production récente dans nos deux bases.</p>' : ''}`;
      else if (dejaDit(m.res, k, p)) h += `<p class="verdict">Juste, ce pays produit : ${nomK}. Mais gardez-le : un composant à venir n’aurait plus de pays possible. Essai non compté.</p>`;
      else h += `<div class="act"><button class="fort" id="bPros">Proposer pour : ${nomK}</button></div>`;
    } else h = `<h3>2. Dans quel pays ?</h3><p>Trouvez un pays producteur pour : <strong>${nomK}</strong>.</p>${mode(k) ? `<p class="petit">${mode(k)}</p>` : ''}`;
    if (m.ind[k] && !(k in m.rep)) h += `<p class="petit">Indice : ${esc(m.ind[k])}.</p>`;
    const l = usages(k).filter(u => !(m.rep[k] && m.rep[k].p === u.p));
    if (l.length && !m.fini && !(k in m.rep) && p === null) h += `<p class="petit">${unique() ? 'Pays déjà utilisés' : 'Pays déjà pris pour ce minéral'} : ${l.map(u => esc(pays.countries[u.p])).join(', ')}.</p>`;
    if (m.fini) actes = `<button class="fort" id="bRetour">Résultats de la manche</button>${menu}`;
    else if (k in m.rep) actes = `<button class="fort" id="bApres">Chercher : ${bas(suivant(m))}</button>${menu}`;
    else actes = `${m.ind[k] ? '' : '<button id="bIndice">Indice (+1)</button>'}${carte}<button id="bStop">Abandonner</button>${menu}`;
  }
  f.innerHTML = h + `<div class="act">${actes}</div>`; f.scrollTop = 0;
  const sur = (i, g) => { if ($(i)) $(i).onclick = g; };
  sur('bInd1', indice1); sur('bPros', () => proposer(choix)); sur('bIndice', indice2); sur('bMenu', accueil); sur('bCarte', ouvrirAtlas);
  sur('bPhase2', () => { m.intro = false; garder(); tout(); recadrer(); });
  sur('bApres', () => { m.actif = suivant(m); choix = null; garder(); tout(); });
  sur('bStop', () => { const b = $('bStop'); if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Confirmer l’abandon'; return; }
    if (m.phase === 1) { m.ab1 = true; phase2(m); } else { m.sol = solutions(m); m.fini = 'abandon'; choix = null; } garder(); tout(); if (m.fini) resultats(); });
  sur('bRetour', () => { choix = null; tout(); resultats(); });
  sur('bSuite', suite);
}
const ouvrir = h => { $('boite').innerHTML = h; $('voile').hidden = false; $('voile').scrollTop = 0; };
const fermer = () => { $('voile').hidden = true; };
const COUPE = `<svg class="strates" viewBox="0 0 600 92" preserveAspectRatio="none" aria-hidden="true"><rect width="600" height="92" fill="#8fd0e0"/>${STRATES.slice(0,6).map((c, i) => { const y = 22 + i*13; return `<path d="M0 ${y+8}Q90 ${y-16} 190 ${y+6}T330 ${y+4}V92H0zM330 ${y+18}Q430 ${y+2} 500 ${y+14}T600 ${y+4}V92H330z" fill="${c}"/>`; }).join('')}<path d="M330 20L322 92h14z" fill="#17272e"/><path d="M96 0h8v92h-8z" fill="#17272e"/><path d="M80 14l20-14 20 14z" fill="#d93a20"/></svg>`;
// Le meilleur score est noté dès la fin de la dernière manche, même si l'écran de score n'est pas ouvert.
function noter() {
  if (!partie || partie.note || partie.manches.length < MANCHES || !manche().fini) return;
  const s = total(), avant = records[partie.niveau] || 0;
  partie.note = true; partie.avant = avant; if (s > avant) records[partie.niveau] = s; garder();
}
function accueil() {
  noter();
  const enCours = partie && !(partie.manches.length === MANCHES && manche().fini);
  ouvrir(`${COUPE}<h1>Compomine</h1><p>Devinez les minéraux qui composent un objet, puis trouvez un pays qui produit chacun d’eux. Cinq manches, avec le moins d’essais possible.</p>
  <div class="niv">${enCours ? `<button class="fort" id="reprendre"><b>Reprendre</b><span>${NIVEAUX[partie.niveau].n}, manche ${partie.manches.length} sur ${MANCHES}, ${nf(total())} points</span></button>` : ''}
  ${Object.entries(NIVEAUX).map(([k, v], i) => `<button data-n="${k}" class="${!enCours && !i ? 'fort' : ''}"><b>${v.n}</b><span>${v.d}</span><span class="best">${records[k] ? `Meilleur score <strong>${nf(records[k])}</strong> / ${MANCHES * 100}` : 'Aucune partie terminée'}</span></button>`).join('')}
  <button id="aCarte"><b>Carte</b><span>Consulter les mines, ce qu’elles produisent et les pays producteurs${prixAtlas() ? ' (+2 essais pendant une manche)' : ''}.</span></button></div>
  <details><summary>Règles et score</summary><p>Un pays validé ne peut plus servir : pour ce minéral en facile, pour tous les minéraux en moyen et difficile.</p><p>Chaque manche vaut 100 points : 50 pour les composants, 50 pour les pays. La première erreur de chaque phase est offerte en facile et en moyen ; en difficile, chaque erreur compte. Ensuite, deux fois plus d’essais que nécessaire donnent la moitié des points. Après une erreur de pays en facile, ou deux aux autres niveaux, un indice s’affiche gratuitement. Un indice demandé compte pour un essai, un composant révélé pour deux, l’ouverture de la carte des mines pendant la recherche des pays pour deux, une seule fois par manche. Un abandon rapporte au plus la moitié des points de ce que vous avez trouvé.</p><p>Toute partie peut être terminée. Si un pays juste est indispensable plus tard, le jeu vous demande de le garder, sans compter l’essai.</p></details>
  <details><summary>Données, sources et limites</summary>
  <p>${OBJETS.length} objets et ${MINERAUX.length} minéraux. La composition de chaque objet renvoie à sa source.</p>
  <p>Pays producteurs : deux bases croisées, un pays compte dès que l’une y voit une production récente. ${BASES.map((b, i) => lien(b[2], ['USGS, Mineral Commodity Summaries 2026 (2024 et 2025)', 'World Mining Data 2026, ministère autrichien des Finances (2023 et 2024), qui donne aussi les parts mondiales'][i])).join(' ; ')}. Pour la silice, le mica, l’iode, le strontium et l’hélium, seul l’USGS donne des pays, et ce sont les principaux : la liste est incomplète.</p>
  <p>Gallium, germanium, indium, sélénium, tellure, cadmium, bismuth, arsenic et rhénium sont surtout des sous-produits d’autres métaux. Les statistiques les comptent souvent au pays qui les raffine. Scandium, césium, rubidium, hafnium et thallium n’ont pas de production publiée par pays : ils ne sont pas demandés.</p>
  <p>Mines : ${lien(ICMM, 'ICMM Global Mining Dataset, version 2')} (novembre 2026, © ICMM 2026, licence ${lien('https://creativecommons.org/licenses/by/4.0/deed.fr', 'CC BY 4.0')}), modifié : sites sans mine et fiches de confiance « très faible » retirés, minéraux regroupés et traduits, quelques fiches corrigées, ${mines.filter(x => !x[6]).length} mines ajoutées une par une, d’après Wikidata (CC0), Wikipédia, Mindat et Waymarking, avec un lien sur chaque fiche.</p>
  <p>La carte ne montre pas toutes les mines du monde. L’ICMM garde 4 402 sites hors de sa version publique pour des raisons de licence. Les carrières, les petites mines artisanales et la plupart des sites fermés manquent. Certaines mines affichées peuvent être à l’arrêt ou en projet. Le charbon représente plus de la moitié des points.</p>
  <p>Les minéraux d’un objet sont ses constituants principaux, sans les combustibles ni le carbone des aciers.</p>
  <p>Fond de carte : Natural Earth, via world-atlas.</p></details>
  <p><a href="../jeux/">Les autres jeux d’Elias</a></p>
  <p class="petit">Visites comptées de façon anonyme avec GoatCounter, sans cookie.</p>
  <p class="petit">Logiciel libre sous licence AGPL v3, hors données. <a href="https://github.com/elias75015/elias75015.github.io/tree/master/compomine" target="_blank" rel="noopener">Voir le code source</a></p>`);
  if ($('reprendre')) $('reprendre').onclick = () => { atlas = null; fermer(); tout(); if (manche().fini) resultats(); };
  $('aCarte').onclick = ouvrirAtlas;
  if (window.installation) installation($('boite'));
  $('boite').querySelectorAll('[data-n]').forEach(b => b.onclick = () => commencer(b.dataset.n));
}
function bilan() {
  noter();
  const s = total(), niv = partie.niveau, avant = partie.avant || 0, bat = s > avant;
  ouvrir(`<h2>Partie terminée, niveau ${NIVEAUX[niv].n.toLowerCase()}</h2><div><span class="score">${nf(s)}</span> points sur ${MANCHES * 100}</div>
  <p>${bat ? `<strong>Nouveau meilleur score à ce niveau.</strong>${avant ? ` L’ancien était de ${nf(avant)}.` : ''}` : `Votre meilleur score à ce niveau : <strong>${nf(records[niv])}</strong>.`}</p>
  <div class="act"><button class="fort" id="encore">Rejouer</button><button id="menu2">Menu</button><button id="carte2">Carte des mines</button></div>
  <div>${partie.manches.map(m => { const o = OBJETS.find(x => x.id === m.id); return `<div class="recap">${dessin(o.id)}<div>${esc(o.n)}<div class="petit">${m.but.map(k => esc(court(k)) + (m.rep[k] ? ` : ${esc(pays.countries[m.rep[k].p])}` : ' : non trouvé')).join(' ; ')}. ${o.s.map(y => lien(y[1], y[0])).join(' · ')}</div></div><strong>${points(m)}</strong></div>`; }).join('')}</div>`);
  $('encore').onclick = () => commencer(niv); $('menu2').onclick = accueil; $('carte2').onclick = ouvrirAtlas;
}

// ---------- carte ----------
const toile = $('carte'), ctx = toile.getContext('2d'), projection = d3.geoNaturalEarth1().scale(200).translate([0, 0]);
let formes = [], terres, frontieres, etiquettes = [], X = [], Y = [], base = 1, L = 1100, HT = 560;
const zoom = d3.zoom().scaleExtent([1, 400]).on('zoom', e => { T = e.transform; dessiner(); });
function taille() {
  const b = $('zone').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  if (!b.width || !b.height) return;
  const c0 = W ? [((W/2 - T.x)/T.k - W/2)/base, ((H/2 - T.y)/T.k - H/2)/base] : null; // point au centre, à garder
  W = b.width; H = b.height; toile.width = W*d; toile.height = H*d; toile._d = d;
  base = Math.max(W / L, Math.min(H / HT, W / L * 2.2));
  zoom.extent([[0,0],[W,H]]).translateExtent([[W/2 - L*base/2 - 40, H/2 - HT*base/2 - 160], [W/2 + L*base/2 + 40, H/2 + HT*base/2 + 160]]);
  if (c0 && T.k > 1.01) d3.select(toile).call(zoom.transform, d3.zoomIdentity.translate(W/2, H/2).scale(T.k).translate(-(W/2 + c0[0]*base), -(H/2 + c0[1]*base)));
  peindre(); // tout de suite : redimensionner efface le canevas
}
const recadrer = () => d3.select(toile).call(zoom.transform, d3.zoomIdentity);
const ecran = i => [T.applyX(W/2 + X[i]*base), T.applyY(H/2 + Y[i]*base)];
let attente = 0;
function dessiner() { if (!attente) attente = requestAnimationFrame(() => { attente = 0; peindre(); }); }
const couleur = n => { const s = document.createElement('i'); s.style.color = `var(${n})`; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; };
let teintes; const refTeintes = () => { teintes = Object.fromEntries(['--mer','--terre','--trait','--point','--ink','--acc'].map(n => [n, couleur(n)])); dessiner(); };
function peindre() {
  if (!terres || !W || !teintes) return;
  const d = toile._d, k = T.k * base; ctx.setTransform(d,0,0,d,0,0);
  ctx.fillStyle = teintes['--mer']; ctx.fillRect(0,0,W,H);
  ctx.setTransform(d*k,0,0,d*k, d*(T.x + T.k*W/2), d*(T.y + T.k*H/2));
  ctx.fillStyle = teintes['--terre']; ctx.fill(terres); ctx.strokeStyle = teintes['--trait']; ctx.lineWidth = .8/k; ctx.stroke(frontieres);
  const m = partie && manche(), k2 = atlas ? null : m && m.phase === 2 && !m.intro ? m.actif : null, peint = (f, c) => { ctx.fillStyle = c; ctx.fill(f.d); ctx.stroke(f.d); };
  if (atlas && atlas.k !== null) for (const f of formes) { if (produit(atlas.k, f.p)) peint(f, MINERAUX[atlas.k].c); }
  if (k2 !== null) for (const f of formes) { const ok = m.rep[k2] && m.rep[k2].p === f.p, c = ok ? '#2fae62' : !m.fini && bloque(k2, f.p) ? '#6b767b' : dejaDit(m.rates, k2, f.p) ? '#c98a78' : dejaDit(m.res, k2, f.p) ? '#8fb9a0' : null; if (c) peint(f, c); }
  if (typeof choix === 'string') { const f = formes.find(f => f.p === choix); if (f) { ctx.strokeStyle = teintes['--acc']; ctx.lineWidth = 3.5/k; ctx.stroke(f.d); } }
  ctx.setTransform(d,0,0,d,0,0);
  const r0 = Math.min(6, 1.3 + Math.log2(T.k)*.75); ctx.fillStyle = teintes['--point']; ctx.globalAlpha = .85; ctx.beginPath();
  if (!partie || atlas) for (let i = 0; i < X.length; i++) { if (atlas && atlas.k !== null && !mines[i][4].includes(atlas.k)) continue; const [x, y] = ecran(i); if (x < -9 || y < -9 || x > W+9 || y > H+9) continue; ctx.moveTo(x+r0, y); ctx.arc(x, y, r0, 0, 7); }
  ctx.fill(); ctx.globalAlpha = 1;
  ctx.font = '600 13px Barlow,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = teintes['--terre']; ctx.fillStyle = teintes['--ink'];
  const poses = [];
  for (const e of etiquettes) { if (e.l*k < 46) continue; const x = T.applyX(W/2 + e.x*base), y = T.applyY(H/2 + e.y*base), w = ctx.measureText(e.n).width/2 + 4;
    if (x < 0 || y < 0 || x > W || y > H || w*2 > e.l*k*1.25 || poses.some(p => Math.abs(p[0]-x) < p[2]+w && Math.abs(p[1]-y) < 16)) continue;
    poses.push([x,y,w]); ctx.strokeText(e.n, x, y); ctx.fillText(e.n, x, y); }
  if (typeof choix === 'number') { const [x, y] = ecran(choix); ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = teintes['--acc']; ctx.lineWidth = 3.5; ctx.stroke(); }
}
function choisirPays(p, centrer) {
  choix = p; $('resultats').hidden = true; fiche(); dessiner();
  const f = formes.find(f => f.p === p);
  if (centrer) { $('cherche').value = ''; if (!f) return; taille(); const k = Math.max(1, Math.min(60, .5 * Math.min(W / (f.b[1][0]-f.b[0][0]), H / (f.b[1][1]-f.b[0][1])) / base));
    d3.select(toile).call(zoom.transform, d3.zoomIdentity.translate(W/2, H/2).scale(k).translate(-(W/2 + (f.b[0][0]+f.b[1][0])/2*base), -(H/2 + (f.b[0][1]+f.b[1][1])/2*base))); }
}
function choisir(i, centrer) {
  choix = i; $('resultats').hidden = true; fiche(); dessiner();
  if (centrer) { $('cherche').value = ''; taille(); const k = Math.max(T.k, 14); d3.select(toile).call(zoom.transform, d3.zoomIdentity.translate(W/2, H/2).scale(k).translate(-(W/2 + X[i]*base), -(H/2 + Y[i]*base))); }
}
toile.addEventListener('click', ev => {
  $('resultats').hidden = true; $('cherche').blur();
  if (!atlas && (!partie || manche().phase !== 2 || manche().intro)) return;
  const b = toile.getBoundingClientRect(), mx = ev.clientX - b.left, my = ev.clientY - b.top, pres = [];
  if (atlas && T.k > 2.5) { // assez près : les mines d'abord
    for (let i = 0; i < X.length; i++) { if (atlas.k !== null && !mines[i][4].includes(atlas.k)) continue; const [x, y] = ecran(i), d = Math.hypot(x-mx, y-my); if (d < 16) pres.push([d, i]); }
    pres.sort((a, c) => a[0] - c[0]);
    if (pres.length === 1) return choisir(pres[0][1]);
    if (pres.length > 12 && T.k < 300) return void d3.select(toile).call(zoom.scaleBy, 3, [mx, my]);
    if (pres.length) { if (pres[1][0] - pres[0][0] > 9 && pres[0][0] < 9) return choisir(pres[0][1]); choix = null; dessiner(); fiche(pres.slice(0, 12).map(p => p[1])); return; }
  }
  // pays touché, ou à défaut le plus proche dans un rayon de 14 px (petites îles)
  ctx.setTransform(1,0,0,1,0,0); const lx = (T.invertX(mx) - W/2)/base, ly = (T.invertY(my) - H/2)/base, u = 1/(T.k*base);
  for (const r of [0, 7, 14]) for (let a = 0; a < (r ? 8 : 1); a++) { const x = lx + Math.cos(a*.785)*r*u, y = ly + Math.sin(a*.785)*r*u, f = formes.find(f => x >= f.b[0][0] && x <= f.b[1][0] && y >= f.b[0][1] && y <= f.b[1][1] && ctx.isPointInPath(f.d, x, y)); if (f) return choisirPays(f.p); }
  choix = null; fiche(); dessiner();
});
$('plus').onclick = () => d3.select(toile).call(zoom.scaleBy, 2); $('moins').onclick = () => d3.select(toile).call(zoom.scaleBy, .5);
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let index = [];
$('cherche').addEventListener('input', () => {
  const q = plat($('cherche').value.trim()), z = $('resultats'); if (q.length < 2 || !partie && !atlas) { z.hidden = true; return; }
  const l = formes.map(f => f.p).filter(p => plat(pays.countries[p]).includes(q)).sort((a, b) => plat(pays.countries[a]).indexOf(q) - plat(pays.countries[b]).indexOf(q)).slice(0, 12), t = [];
  if (atlas) { for (let i = 0; i < index.length && t.length < 30; i++) if (index[i].startsWith(q)) t.push(i); for (let i = 0; i < index.length && t.length < 30; i++) if (index[i].includes(q) && !t.includes(i)) t.push(i); }
  z.innerHTML = l.map(p => `<button data-p="${p}">${esc(pays.countries[p])}</button>`).join('') + t.map(i => `<button data-i="${i}">${esc(mines[i][0])}<span>${esc(pays.countries[mines[i][1]])}</span></button>`).join('') || `<p style="padding:12px">Aucun résultat.</p>`;
  z.hidden = false; z.scrollTop = 0; z.querySelectorAll('[data-p]').forEach(b => b.onclick = () => choisirPays(b.dataset.p, true)); z.querySelectorAll('[data-i]').forEach(b => b.onclick = () => choisir(+b.dataset.i, true));
});

// ---------- démarrage ----------
async function charger(u, suivi) {
  const r = await fetch(u); if (!r.ok) throw Error(u); if (!r.body) return r.json();
  const l = r.body.getReader(), t = []; let n = 0;
  for (;;) { const {done, value} = await l.read(); if (done) break; t.push(value); suivi(value.length); }
  return JSON.parse(await new Blob(t).text());
}
async function demarrer() {
  let recu = 0; const suivi = n => { recu += n; const c = $('charge'); if (c) c.textContent = `Chargement des mines… ${nf(Math.round(recu/1024))} ko`; };
  try {
    const [m, w, p] = await Promise.all(['mines.json','monde.json','pays.json'].map(u => charger(u, suivi)));
    mines = m; pays = p;
    const g = topojson.feature(w, w.objects.countries), trace = d3.geoPath(projection);
    terres = new Path2D(trace(g)); frontieres = new Path2D(trace(topojson.mesh(w, w.objects.countries)));
    for (const f of g.features) { const p = pays.num[f.id] || (f.properties.name === 'Kosovo' ? 'XK' : null); if (!p || p === 'AQ') continue; const c = trace(f), gr = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map(c => ({type:'Polygon', coordinates:c})).sort((a, b) => trace.area(b) - trace.area(a))[0] : f.geometry;
      const q = trace.centroid(gr), b = trace.bounds(gr); etiquettes.push({n:pays.countries[p], x:q[0], y:q[1], l:b[1][0]-b[0][0]}); formes.push({p, d:new Path2D(c), b:trace.bounds(f)}); }
    etiquettes.sort((a, b) => b.l - a.l);
    prod = pays.prod;
    const b = trace.bounds(g); L = b[1][0] - b[0][0]; HT = b[1][1] - b[0][1];
    for (const x of mines) { const q = projection([x[3], x[2]]); X.push(q[0]); Y.push(q[1]); }
    index = mines.map(x => plat(x[0] + ' ' + pays.countries[x[1]]));
  } catch (e) { $('charge').textContent = 'Le chargement a échoué. Rechargez la page pour réessayer.'; console.error(e); return; }
  const s = lire(); records = s.bareme === BAREME && s.records || {}; if (s.bareme !== BAREME && s.partie && s.partie.manches && s.partie.manches.length === MANCHES && s.partie.manches[MANCHES - 1].fini) s.partie = null; vus = s.vus || [];
  if (s.partie && NIVEAUX[s.partie.niveau] && s.partie.suite.every(i => OBJETS.some(o => o.id === i))) partie = s.partie;
  d3.select(toile).call(zoom).on('dblclick.zoom', null);
  new ResizeObserver(taille).observe($('zone')); refTeintes();
  new MutationObserver(refTeintes).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', refTeintes);
  if (document.fonts) document.fonts.ready.then(dessiner);
  taille(); tout(); accueil();
}
demarrer();
}
