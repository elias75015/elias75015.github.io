/* Comportements communs aux pages des blogs. Chaque page appelle Blog.articles(), Blog.photos(), etc.
   Le blog Corée est rempli par le back-office (/admin/) : ses menus et ses articles viennent de contenu.json. */
const Blog = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#mainContent'), menu = $('.liste'), site = document.title;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const plain = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const label = a => a.textContent.trim();

  // « 2022-10-27 » devient « 27 octobre 2022 »
  const day = (iso, lang = 'fr') => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(lang, {day: 'numeric', month: 'long', year: 'numeric'}); };

  /* ---- liste de gauche : groupes repliables, et panneau déroulant sur téléphone ---- */
  function buildMenu(prompt) {
    if (!menu) return;
    const root = $(':scope > ul', menu), opener = el('button', {type: 'button', className: 'ouvrir'}, prompt);
    menu.dataset.prompt = prompt;
    opener.setAttribute('aria-expanded', 'false');
    menu.prepend(opener);
    opener.onclick = () => toggle(opener);
    for (const sub of $$('ul', root)) {
      const a = sub.parentElement.querySelector(':scope > a'), b = el('button', {type: 'button', className: 'groupe', textContent: label(a)});
      a.replaceWith(b); fold(b, false);
      b.addEventListener('click', e => { e.stopPropagation(); fold(b, b.getAttribute('aria-expanded') !== 'true'); });
      sub.addEventListener('click', e => e.stopPropagation()); // un clic dans un sous-menu ne concerne pas son parent
    }
    const first = $('.groupe', root); if (first) fold(first, true);
    document.addEventListener('click', e => { if (!menu.contains(e.target)) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }
  const toggle = (b, on = b.getAttribute('aria-expanded') !== 'true') => b.setAttribute('aria-expanded', on);
  function fold(b, on) { toggle(b, on); b.nextElementSibling.hidden = !on; }
  function close() { const o = menu && $('.ouvrir', menu); if (o) toggle(o, false); }
  function reveal(li) { // déplie les groupes parents et amène l'entrée à l'écran
    for (let p = li.parentElement; p && p !== menu; p = p.parentElement) if (p.tagName === 'UL' && p.previousElementSibling?.className === 'groupe') fold(p.previousElementSibling, true);
    const box = menu.getBoundingClientRect(), r = li.getBoundingClientRect();
    if (r.height && (r.top < box.top || r.bottom > box.bottom)) menu.scrollTop += r.top - box.top - box.height / 2;
  }
  function mark(li) {
    $$('[aria-current]', menu).forEach(a => a.removeAttribute('aria-current'));
    if (!li) return void ($('.ouvrir', menu).textContent = menu.dataset.prompt);
    const a = $(':scope > a', li); a.setAttribute('aria-current', 'page'); reveal(li); $('.ouvrir', menu).textContent = label(a);
  }
  const entry = id => /^[\w-]+$/.test(id) ? menu.querySelector('li#' + CSS.escape(id)) : null;

  /* ---- grand écran et téléphone couché : la colonne de gauche se ferme, et le choix est retenu d'une page à l'autre ---- */
  const colonne = menu?.closest('.page');
  if (colonne) {
    const CLE = 'blog-menu-ferme', retenu = () => { try { return localStorage.getItem(CLE) === '1'; } catch { return false; } };
    const poser = (ferme, clic) => { colonne.classList.toggle('sans-liste', ferme); if (!clic) return; try { localStorage.setItem(CLE, ferme ? '1' : '0'); } catch {} dispatchEvent(new Event('resize')); (ferme ? rouvrir : replier).focus({preventScroll: true}); };
    const replier = el('button', {type: 'button', className: 'replier', textContent: 'Fermer le menu', onclick: () => poser(true, true)}), rouvrir = el('button', {type: 'button', className: 'rouvrir', textContent: 'Menu', onclick: () => poser(false, true)});
    menu.prepend(replier); colonne.prepend(rouvrir); poser(retenu());
  }

  /* ---- adresse de la page : chaque article, diaporama ou média a la sienne (#article5) ---- */
  function route(selector, open) {
    for (const li of $$(selector, menu)) $(':scope > a', li).href = '#' + li.id;
    const home = [...main.childNodes].map(n => n.cloneNode(true));
    const go = async first => {
      const [id, passage] = decodeURIComponent(location.hash.slice(1)).split('~'); close(); // #article~passage
      if (!id) { if (!first) { main.replaceChildren(...home.map(n => n.cloneNode(true))); mark(null); document.title = site; } return; }
      const ok = await open(id); if (ok === false) return;
      const p = passage && /^\w+$/.test(passage) && document.getElementById('p-' + passage); if (p) { p.classList.add('vise'); p.scrollIntoView({block: 'start'}); } else scrollTo(0, 0);
    };
    menu.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.hash === location.hash) { close(); scrollTo(0, 0); } });
    addEventListener('hashchange', () => go(false)); go(true);
  }
  const neighbours = (selector, li, suffix = '') => {
    const all = $$(selector, menu), k = all.indexOf(li), nav = el('nav', {className: 'suite'}); nav.setAttribute('aria-label', 'Navigation');
    const link = (x, cls, t) => x && nav.append(el('a', {href: '#' + x.id + suffix, className: cls}, el('small', {textContent: t}), label($(':scope > a', x))));
    link(all[k - 1], 'avant', suffix ? 'Anterior' : 'Précédent'); link(all[k + 1], 'apres', suffix ? 'Siguiente' : 'Suivant');
    return nav;
  };
  const failed = () => { main.replaceChildren(el('p', {className: 'cherche', textContent: 'Impossible de charger cette page. Vérifie ta connexion puis recharge.'})); return false; };

  /* ---- carnet ---- */
  let asked = 0;
  async function fromPage(id) { const r = await fetch(`articles/${id}.html`); return r.ok ? new DOMParser().parseFromString(await r.text(), 'text/html').body : null; }
  async function fromData(id, es) { // article du back-office : du texte et des photos, jamais de HTML
    let x; if (id === 'apercu') x = parent.apercu; else { const r = await fetch(`articles/${id}.json`, {cache: 'no-cache'}); if (!r.ok) return null; x = await r.json(); }
    const has = x.blocs.some(b => b.es) || x.titreEs; if (es && !has) return null;
    const pick = (o, k) => (es && o[k + 'Es']) || o[k] || '', box = document.createElement('body');
    if (has) box.append(el('img', {className: 'articleTranslate'}));
    box.append(el('p', {id: 'date', textContent: `${es ? 'El' : 'Le'} ${x.date}` + (x.lieu ? `, ${es ? 'en' : 'à'} ${x.lieu}` : '')}), el('h2', {id: 'title', textContent: pick(x, 'titre') || 'Sans titre'}));
    if (es && (x.titreEsAuto || x.blocs.some(b => b.esAuto || b.legendeEsAuto))) box.append(el('p', {className: 'auto', textContent: 'Traducción automática del francés'}));
    const links = [x.diapo && [`photos.html#${x.diapo}`, es ? 'Ver las fotos' : 'Voir le diaporama'], x.lat != null && [`itineraire.html#${id}`, es ? 'Ver en el mapa' : 'Voir sur la carte']].filter(Boolean);
    if (links.length && id !== 'apercu') box.append(el('p', {className: 'renvois'}, ...links.map(([href, t]) => el('a', {href, textContent: t}))));
    for (const b of x.blocs) {
      if (b.t === 'photo') { const cap = pick(b, 'legende'), img = el('img', {src: b.url, width: b.w, height: b.h, loading: 'lazy', decoding: 'async', alt: cap}); box.append(el('div', {className: 'photo'}, img, ...(cap ? [el('p', {textContent: cap})] : []))); }
      else {
        let un = b.k; for (const t of ((es && b.es) || b.v || '').split(/\n{2,}/)) if (t.trim()) { const p = el('p'); if (un) { p.id = 'p-' + un; un = ''; } t.trim().split('\n').forEach((l, k) => p.append(...(k ? [el('wbr'), el('span', {className: 'ligne', textContent: l})] : [l]))); box.append(p); }
        const lieu = b.ou && (b.ou.balade ? data?.etapes.find(e => e.id === b.ou.balade)?.nom : b.ou.lieu); if (lieu) box.append(el('p', {className: 'surcarte'}, el('a', {href: id === 'apercu' ? '#apercu' : `itineraire.html#${id}~${b.k}`, textContent: `${es ? 'En el mapa' : 'Sur la carte'} : ${lieu}`})));
      }
    }
    if (x.auteur) box.append(el('p', {className: 'signature', textContent: x.auteur}));
    return box;
  }
  async function openArticle(id) {
    const es = /ES$/.test(id), base = es ? id.slice(0, -2) : id, li = entry(base), mine = ++asked; if (!li && !(data && base === 'apercu')) return false;
    let doc;
    try {
      doc = data ? await fromData(base, es) : await fromPage(id);
      if (!doc && es) { history.replaceState(null, '', '#' + base); return openArticle(base); }
      if (!doc) throw 0;
    } catch { return failed(); }
    if (mine !== asked) return false;
    doc.querySelectorAll('script, br').forEach(x => x.remove());
    doc.querySelectorAll('p').forEach(p => { if (!p.textContent.trim() && !p.children.length) p.remove(); });
    const flag = $('.articleTranslate', doc), title = $('#title', doc), date = $('#date', doc), art = el('article', {lang: es ? 'es' : 'fr'});
    flag?.remove();
    if (date) date.textContent = date.textContent.trim().replace(/(\d{4}-\d\d-\d\d)/, d => day(d, es ? 'es' : 'fr'));
    const name = title?.textContent.trim() || (li ? label($(':scope > a', li)) : 'Sans titre');
    $$('.photo img', doc).forEach((img, k) => { img.alt ||= es ? `Foto ${k + 1}: ${name}` : `Photo ${k + 1} : ${name}`; });
    // liens vers les cartes, photos et médias cités en tête d'article
    if (title && title.nextElementSibling?.tagName === 'H3') {
      const box = el('aside', {className: 'associe'}); let n = title.nextElementSibling;
      while (n && /^(H3|B|UL)$/.test(n.tagName) || n && n.tagName === 'P' && n.nextElementSibling?.tagName === 'UL') { const next = n.nextElementSibling; box.append(n); n = next; }
      for (const h of $$('h3', box)) if (!h.nextElementSibling || h.nextElementSibling.tagName === 'H3') h.remove();
      if (box.children.length) { title.after(box); linkUp(box); }
    }
    art.append(...(date ? [date] : []), ...(title ? [title] : []));
    if (flag) {
      const b = el('button', {type: 'button', className: 'langue'}, el('img', {src: `../common/img/${es ? 'franceText' : 'espText'}.png`, alt: ''}), es ? 'Lire en français' : 'Leer en español');
      b.lang = es ? 'fr' : 'es'; b.onclick = () => { location.hash = es ? base : base + 'ES'; }; art.append(b);
    }
    art.append(...doc.children, ...(li ? [neighbours('.articleEntry', li, es ? 'ES' : '')] : []));
    main.replaceChildren(art); if (li) mark(li); document.title = `${name} - ${site}`;
    if (li) self.compteVue?.(base, document.title);
  }
  // retrouve l'entrée du même nom dans les menus Carte, Photos et Médias
  let index;
  async function linkUp(box) {
    index ??= Promise.all([['itineraire.html', 'li.gpxLayer, li.kmlLayer'], ['photos.html', 'li.diapoEntry']].map(async ([p, s]) => $$(s, new DOMParser().parseFromString(await (await fetch(p)).text(), 'text/html')).flatMap(li => [label($('a', li)).replace(/\(.*\)/, ''), li.id.replace(/_/g, ' ')].map(n => [plain(n), `${p}#${li.id}`])))
      .concat(fetch('medias/medias.json').then(r => r.ok ? r.json() : {}).then(m => Object.values(m).flatMap(g => Object.entries(g).map(([id, x]) => [plain(x.title), `medias.html#${mediaKey(m, g)}-${id}`]))).catch(() => []))).then(x => x.flat());
    let all; try { all = await index; } catch { return; }
    const stop = new Set(['le', 'la', 'les', 'de', 'd', 'l', 'du', 'a', 'en', 'et']), words = s => new Set(s.split(' ').filter(w => !stop.has(w)).map(w => w.replace(/s$/, '')));
    for (const li of $$('li', box)) {
      const w = words(plain(li.textContent)); if (!w.size) continue;
      const kind = plain(li.parentElement.previousElementSibling?.textContent || ''), page = /randonn|balade|sender/.test(kind) ? 'itin' : /diapo|foto|photo/.test(kind) ? 'photos' : /playlist|video/.test(kind) ? 'medias' : '';
      const best = all.filter(([, u]) => u.startsWith(page)).map(([n, u]) => { const v = words(n), c = [...w].filter(x => v.has(x)).length; return [c / Math.max(w.size, v.size), u]; }).sort((a, b) => b[0] - a[0])[0];
      if (best && best[0] >= .6) li.replaceChildren(el('a', {href: best[1], textContent: li.textContent.trim()}));
    }
  }
  const mediaKey = (m, g) => Object.keys(m).find(k => m[k] === g);

  /* ---- diaporamas ---- */
  let splide;
  async function openSlides(id) {
    const li = entry(id), mine = ++asked; if (!li) return false;
    let d; try { const r = await fetch(`diaporamas/${id}.json`, data ? {cache: 'no-cache'} : {}); if (!r.ok) throw 0; d = await r.json(); } catch { return failed(); }
    if (mine !== asked) return false;
    const name = label($(':scope > a', li)), shots = Object.values(d.images), cap = el('p', {className: 'legende'}); cap.setAttribute('aria-live', 'polite');
    const list = el('ul', {className: 'splide__list'}, ...shots.map((p, k) => {
      const img = el('img', {alt: p.description?.trim() || `${name}, photo ${k + 1}`});
      if (p.w) { // un cadre vide aux bonnes dimensions garde la place, la vraie photo se charge à son approche
        img.width = p.w; img.height = p.h; img.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${p.w}' height='${p.h}'/%3E`; img.dataset.splideLazy = p.url;
      } else img.src = p.url;
      return el('li', {className: 'splide__slide'}, img);
    }));
    const box = el('div', {className: 'splide'}, el('div', {className: 'splide__track'}, list)); box.setAttribute('aria-label', 'Diaporama ' + name);
    const when = d.datedebut === d.datefin ? 'Le ' + day(d.datedebut) : `Du ${day(d.datedebut)} au ${day(d.datefin)}`;
    splide?.destroy(true);
    main.replaceChildren(el('p', {id: 'date', textContent: when}), el('h2', {textContent: name}), box, cap, neighbours('.diapoEntry', li));
    splide = new Splide(box, {type: 'slide', perPage: 1, gap: 14, padding: {left: '11%', right: '11%'}, pagination: false, keyboard: 'global', lazyLoad: 'nearby', preloadPages: 1, speed: 350,
      i18n: {prev: 'Photo précédente', next: 'Photo suivante', first: 'Première photo', last: 'Dernière photo', slideX: 'Photo %s', carousel: 'diaporama', slide: 'photo'},
      breakpoints: {860: {padding: 0, gap: 6}}});
    const track = $('.splide__track', box);
    const fit = k => { // le cadre épouse la photo affichée, la légende reste juste dessous
      const p = shots[k], w = $$('.splide__slide', box)[k]?.clientWidth, max = Math.min(innerHeight * (innerWidth > 860 ? .6 : .58), 680);
      list.style.setProperty('--haut', max + 'px'); track.style.height = p.w && w ? Math.round(Math.min(max, w * p.h / p.w, p.h)) + 'px' : '';
    };
    const say = k => { cap.replaceChildren(el('b', {textContent: `${k + 1} / ${shots.length}`}), shots[k].description?.trim() || ''); };
    splide.on('move', k => { say(k); fit(k); }); splide.on('resized', () => fit(splide.index)); say(0); splide.mount(); fit(0); mark(li); document.title = `${name} - ${site}`;
    self.compteVue?.(id, document.title);
  }

  /* ---- médias ---- */
  async function medias() {
    const m = await (await fetch('medias/medias.json')).json(), all = {}, slot = {musics: '#musicMenu', videos: '#videoMenu', articles: '#articleMenu'};
    for (const [g, s] of Object.entries(slot)) for (const [id, x] of Object.entries(m[g])) {
      const key = g + '-' + id; all[key] = {...x, g}; $(s).append(el('li', {id: key, className: 'mediaEntry'}, el('a', {href: '#' + key, textContent: x.title})));
    }
    buildMenu('Choisir un média');
    route('.mediaEntry', id => {
      const x = all[id], li = entry(id); if (!x) return false;
      const frame = el('iframe', {src: x.iframe, title: x.title, allowFullscreen: true, allow: 'encrypted-media; picture-in-picture; fullscreen'});
      const list = x.iframe.match(/[?&]list=([\w-]+)/), vid = x.iframe.match(/embed\/([\w-]{11})(?:$|\?)/);
      const out = list ? 'https://www.youtube.com/playlist?list=' + list[1] : vid ? 'https://www.youtube.com/watch?v=' + vid[1] : x.iframe;
      main.replaceChildren(el('h2', {textContent: x.title}), el('p', {textContent: x.description, style: 'text-align:center'}), el('div', {className: 'lecteur' + (x.g === 'articles' ? ' site' : '')}, frame),
        el('p', {className: 'dehors'}, el('a', {href: out, target: '_blank', rel: 'noopener', textContent: x.g === 'articles' ? 'Ouvrir l’article dans un nouvel onglet' : 'Ouvrir dans un nouvel onglet'})), neighbours('.mediaEntry', li));
      mark(li); document.title = `${x.title} - ${site}`;
    });
  }

  /* ---- carte des blogs 2018 et 2022 (la Corée a la sienne, voyage-coree/carte.js) : common/js/map.js pose les onclick sur les <li>, on ajoute l'état affiché et l'adresse ---- */
  let wait = 0, known = new Set();
  function carte() {
    main.classList.add('carte');
    for (const li of $$('li.itiLayer', menu)) { // l'itinéraire complet devient une entrée à part entière de son groupe
      const go = el('li', {className: 'itineraire'}, el('a', {href: '#', textContent: 'Itinéraire complet'})); go.onclick = () => { li.onclick.call(li); };
      li.dataset.iti = li.id; $(':scope > ul', li).prepend(go);
    }
    buildMenu('Itinéraires et randonnées');
    const leaves = $$('li.itineraire, li.kmlLayer, li.gpxLayer, li.baseLayer', menu), on = (li, v) => $(':scope > a', li).setAttribute('aria-pressed', v);
    for (const li of leaves) {
      const a = $(':scope > a', li); a.setAttribute('role', 'button'); on(li, li.id === 'OSM');
      a.addEventListener('click', e => e.preventDefault());
      li.addEventListener('click', () => {
        if (li.matches('.itineraire')) { leaves.forEach(x => x.matches('.baseLayer') || on(x, x === li)); }
        else if (li.matches('.baseLayer')) leaves.forEach(x => x.matches('.baseLayer') && on(x, x.id === li.id));
        else on(li, a.getAttribute('aria-pressed') !== 'true');
        if (!li.matches('.baseLayer') && a.getAttribute('aria-pressed') === 'true') frame();
        close();
      });
    }
    known = new Set();
    menu.addEventListener('click', () => { known = new Set(vectors()); }, true); // avant que map.js n'ajoute le tracé
    function frame() { // cadre le tracé entier avec une marge, dès qu'il est chargé
      clearInterval(wait); let left = 40;
      wait = setInterval(() => {
        const last = vectors().filter(s => !known.has(s)).pop();
        if (last && last.getFeatures().length) { clearInterval(wait); paint(last); setTimeout(() => map.getLibMap().getView().fit(last.getExtent(), {padding: [60, 40, 40, 40], maxZoom: 15}), 150); }
        else if (!--left) clearInterval(wait);
      }, 200);
    }
    function paint(src) { // les traces GPS sortent bleu nuit, peu visibles : on les passe en rouge, comme les itinéraires
      const layer = map.getLibMap().getLayers().getArray().find(l => l.getSource?.() === src);
      for (const f of src.getFeatures()) for (const x of [layer.getStyle(), f.getStyle()]) {
        const st = typeof x === 'function' ? x.call(f, f, 1) : x;
        for (const y of [st].flat()) { const k = y?.getStroke?.(); if (k && String(k.getColor()).startsWith('rgba(0, 42, 80')) { k.setColor('#e3001b'); k.setWidth(4); } }
      }
      layer.changed();
    }
    const vectors = () => map.getLibMap().getLayers().getArray().map(l => l.getSource?.()).filter(s => s?.getFeatures);
    return () => { // une fois la carte prête : le tracé demandé par l'adresse, sinon l'itinéraire du voyage
      const li = location.hash.length > 1 && entry(location.hash.slice(1)); const all = $('li.itineraire', menu), target = li && leaves.includes(li) ? li : all;
      if (target) { reveal(target); $(':scope > a', target).click(); }
    };
  }

  /* ---- infos : tri et recherche ---- */
  function infos() {
    main.classList.add('infos');
    const table = $('table', main), body = table.tBodies[0], rows = [...body.rows], heads = [...table.tHead.rows[0].cells], names = heads.map(h => h.textContent.trim());
    rows.forEach(r => [...r.cells].forEach((c, k) => { c.textContent = c.textContent.trim(); c.dataset.t = names[k]; }));
    const count = el('p', {role: 'status', style: 'margin:0'}), q = el('input', {type: 'search', id: 'filtre', autocomplete: 'off'});
    table.before(el('div', {className: 'outils'}, el('label', {}, 'Rechercher un évènement, un lieu, un pays', q), count));
    const filter = () => { const w = plain(q.value).split(' '); let n = 0; for (const r of rows) { const ok = w.every(x => plain(r.textContent).includes(x)); r.hidden = !ok; n += ok; } count.textContent = n ? `${n} évènement${n > 1 ? 's' : ''}` : 'Aucun évènement trouvé'; };
    q.oninput = filter; filter();
    const val = (r, k) => { const t = r.cells[k].textContent, d = t.match(/^(\d\d)\/(\d\d)\/(\d{4})/); return d ? d[3] + d[2] + d[1] : plain(t); };
    const sort = (k, dir) => { rows.sort((a, b) => dir * val(a, k).localeCompare(val(b, k), 'fr')); body.append(...rows); heads.forEach((h, j) => h.setAttribute('aria-sort', j === k ? (dir > 0 ? 'ascending' : 'descending') : 'none')); };
    heads.forEach((h, k) => { if (k === heads.length - 1) return h.replaceChildren(el('span', {textContent: names[k]})); const b = el('button', {type: 'button', textContent: names[k]}); h.replaceChildren(b); b.onclick = () => sort(k, h.getAttribute('aria-sort') === 'ascending' ? -1 : 1); });
    sort(names.indexOf('Date'), 1);
  }

  /* ---- blog alimenté par le back-office ---- */
  let data;
  const short = iso => iso.slice(8, 10) + '/' + iso.slice(5, 7), byDate = (a, b) => (a.date || a.datedebut).localeCompare(b.date || b.datedebut);
  async function remplir(page) {
    try { const r = await fetch('contenu.json', {cache: 'no-cache'}); if (!r.ok) throw 0; data = await r.json(); } catch { failed(); throw Error('contenu'); }
    const ul = menu && $(':scope > ul', menu), item = (id, cls, text, extra = {}) => { const li = el('li', {id, className: cls}, el('a', {href: '#' + id, textContent: text})); Object.assign(li.dataset, extra); return li; };
    if (page === 'articles') ul.append(...[...data.articles].sort(byDate).map(x => item(x.id, 'articleEntry', `${short(x.date)} - ${x.lieu || x.titre}`)));
    if (page === 'photos') ul.append(...[...data.diaporamas].sort(byDate).map(x => item(x.id, 'diapoEntry', x.titre)));
    if (ul && page !== 'carte' && !ul.children.length) menu.hidden = true;
    const none = page === 'articles' && !data.articles.length ? 'Le premier article arrive bientôt.' : page === 'photos' && !data.diaporamas.length ? 'Les premières photos arrivent bientôt.' : '';
    if (none) main.replaceChildren(el('p', {className: 'cherche', textContent: none}));
    return data;
  }
  async function accueil() {
    const d = await remplir('accueil').catch(() => null); if (!d) return;
    $('#titre').textContent = d.titre; $('#intro').replaceChildren(...d.intro.split(/\n+/).filter(t => t.trim()).map(t => el('p', {textContent: t.trim()})));
    if (d.couverture) $('#background1').style.backgroundImage = `url("${encodeURI(d.couverture)}")`;
    const last = [...d.articles].sort(byDate).reverse().slice(0, 4), shots = [...d.diaporamas].sort(byDate).reverse().slice(0, 2), step = d.etapes.filter(x => x.trace && x.genre !== 'balade').sort(byDate).pop(), how = {pied: 'à pied', velo: 'à vélo', voiture: 'en voiture', bus: 'en bus', train: 'en train', bateau: 'en bateau', avion: 'en avion'};
    const card = (href, small, text, img) => el('a', {href, className: 'carton'}, ...(img ? [el('img', {src: img, alt: '', loading: 'lazy'})] : []), el('span', {}, el('small', {textContent: small}), text));
    const cards = [...(step ? [card(`itineraire.html#${step.id}`, `Dernière étape, ${day(step.date)}, ${step.km < 10 ? String(step.km).replace('.', ',') : Math.round(step.km)} km ${how[step.transport] || ''}`, step.nom)] : []), ...last.map(x => card(`articles.html#${x.id}`, `Carnet, ${day(x.date)}${x.auteur ? ', par ' + x.auteur : ''}`, x.titre, x.vignette)), ...shots.map(x => card(`photos.html#${x.id}`, `Diaporama, ${x.n} photo${x.n > 1 ? 's' : ''}`, x.titre, x.vignette))];
    $('#nouvelles').hidden = !cards.length; $('#nouvelles div').replaceChildren(...cards);
  }

  return {
    remplir, accueil, el, short, day, byDate,
    articles() { buildMenu('Choisir un article'); route('.articleEntry', openArticle); },
    photos() { buildMenu('Choisir un diaporama'); route('.diapoEntry', openSlides); },
    medias, carte, infos
  };
})();
