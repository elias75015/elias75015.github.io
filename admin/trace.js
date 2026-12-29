/* Géométrie des étapes : distances, allègement, lecture des fichiers GPX / GeoJSON / KML, calcul d'itinéraire. Un point = [lat, lon]. */
const TRACE = (() => {
  const rad = x => x * Math.PI / 180, bon = ([a, b]) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180 && !!(a || b);
  const dist = (p, q) => 12742 * Math.asin(Math.min(1, Math.sqrt(Math.sin(rad(p[0] - q[0]) / 2) ** 2 + Math.cos(rad(p[0])) * Math.cos(rad(q[0])) * Math.sin(rad(p[1] - q[1]) / 2) ** 2)));
  const longueur = lignes => lignes.reduce((n, l) => n + l.reduce((m, p, k) => k ? m + dist(l[k - 1], p) : 0, 0), 0);
  function simplifier(l, tol) { // Douglas-Peucker, tolérance en kilomètres
    if (l.length < 3) return l; const garde = new Uint8Array(l.length), pile = [[0, l.length - 1]], kx = 111.32 * Math.cos(rad(l[0][0])), ky = 110.57; garde[0] = garde[l.length - 1] = 1;
    while (pile.length) {
      const [a, b] = pile.pop(), ax = l[a][1] * kx, ay = l[a][0] * ky, dx = l[b][1] * kx - ax, dy = l[b][0] * ky - ay, d2 = dx * dx + dy * dy; let max = 0, i = 0;
      for (let k = a + 1; k < b; k++) { const px = l[k][1] * kx - ax, py = l[k][0] * ky - ay, t = d2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / d2)) : 0, d = Math.hypot(px - t * dx, py - t * dy); if (d > max) { max = d; i = k; } }
      if (max > tol) { garde[i] = 1; pile.push([a, i], [i, b]); }
    }
    return l.filter((p, k) => garde[k]);
  }
  function alleger(lignes, max = 400) { let r = lignes, tol = .002; while (r.reduce((n, l) => n + l.length, 0) > max) { r = r.map(l => simplifier(l, tol)); if (lignes.length * 2 >= max && tol > 5) break; tol *= 1.5; } return r; }
  const cadre = lignes => { let a = 90, b = 180, c = -90, d = -180; for (const l of lignes) for (const [x, y] of l) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [b, a, d, c].map(x => +x.toFixed(5)); };

  // écriture compacte (« encoded polyline », 5 décimales, soit 1 m)
  function coder(l) { let s = '', a = 0, b = 0; const un = v => { v = v < 0 ? ~(v << 1) : v << 1; while (v >= 32) { s += String.fromCharCode((32 | v & 31) + 63); v >>= 5; } s += String.fromCharCode(v + 63); }; for (const p of l) { const x = Math.round(p[0] * 1e5), y = Math.round(p[1] * 1e5); un(x - a); un(y - b); a = x; b = y; } return s; }
  function decoder(s) { const l = []; let k = 0, a = 0, b = 0; const un = () => { let r = 0, d = 0, c; do { c = s.charCodeAt(k++) - 63; r |= (c & 31) << d; d += 5; } while (c >= 32); return r & 1 ? ~(r >> 1) : r >> 1; }; while (k < s.length) { a += un(); b += un(); l.push([a / 1e5, b / 1e5]); } return l; }

  // ne garde que les points : ni heures, ni fréquence cardiaque, ni nom d'appareil
  function lireFichier(txt) {
    txt = txt.replace(/^\uFEFF/, '').trim(); let lignes = [], nom = '';
    if (txt[0] === '{' || txt[0] === '[') {
      let j; try { j = JSON.parse(txt); } catch { return null; }
      const l = c => { if (Array.isArray(c)) lignes.push(c.map(p => [+p?.[1], +p?.[0]])); }, geo = g => { if (!g) return; if (g.type === 'LineString') l(g.coordinates); else if (g.type === 'MultiLineString' || g.type === 'Polygon') g.coordinates?.forEach(l); else if (g.type === 'GeometryCollection') g.geometries?.forEach(geo); else if (g.type === 'Feature') { if (!nom && typeof g.properties?.name === 'string') nom = g.properties.name; geo(g.geometry); } else if (g.type === 'FeatureCollection') g.features?.forEach(geo); };
      geo(j);
    } else {
      const d = new DOMParser().parseFromString(txt, 'text/xml'), all = (n, r = d) => [...r.getElementsByTagNameNS('*', n)], pt = p => [+(p.getAttribute('lat') ?? NaN), +(p.getAttribute('lon') ?? NaN)];
      lignes = all('trkseg').map(s => all('trkpt', s).map(pt)); if (!lignes.some(x => x.length > 1)) lignes = all('rte').map(s => all('rtept', s).map(pt));
      if (!lignes.some(x => x.length > 1)) lignes = all('LineString').map(s => (all('coordinates', s)[0]?.textContent || '').trim().split(/\s+/).map(c => { const [x, y] = c.split(','); return [parseFloat(y), parseFloat(x)]; }));
      const t = all('trk')[0] || all('rte')[0] || all('Placemark')[0], n = t && [...t.children].find(x => x.localName === 'name'); nom = n?.textContent || '';
    }
    lignes = lignes.map(x => x.filter(bon)).filter(x => x.length > 1); if (!lignes.length) return null;
    return {lignes: alleger(lignes), km: longueur(lignes), nom: nom.trim().slice(0, 80)};
  }

  /* itinéraire guidé : à pied, à vélo et par la route avec OpenStreetMap (serveur FOSSGIS) ; train par les grandes gares ; avion et bateau en ligne directe */
  const GARES = {seo: [37.5547, 126.9707], gwm: [37.4165, 126.8849], cho: [36.7945, 127.1045], oso: [36.6201, 127.3273], dae: [36.3322, 127.4341], gim: [36.1136, 128.1809], tae: [35.8797, 128.6285], gye: [35.7983, 129.139], uls: [35.5514, 129.1386], bus: [35.1152, 129.0415],
    iks: [35.9404, 126.9463], jeu: [35.5765, 126.8421], gwj: [35.1378, 126.791], mok: [34.7911, 126.3868], jje: [35.8497, 127.1617], nam: [35.4113, 127.3611], sun: [34.9457, 127.5035], yeo: [34.7531, 127.7489],
    ilg: [37.5801, 127.047], yan: [37.4926, 127.4918], pye: [37.5626, 128.4297], jin: [37.6427, 128.5747], gan: [37.7643, 128.8994], and: [36.5762, 128.6783], won: [37.3157, 127.9203], jec: [37.1271, 128.206], chj: [36.9759, 127.909]};
  const VOIES = 'seo-gwm gwm-cho cho-oso oso-dae dae-gim gim-tae tae-gye gye-uls uls-bus oso-iks iks-jeu jeu-gwj gwj-mok iks-jje jje-nam nam-sun sun-yeo seo-ilg ilg-yan yan-pye pye-jin jin-gan yan-won won-jec jec-and and-gye jec-chj chj-oso'.split(' ').map(x => x.split('-'));
  function rail(p, q) {
    const proche = x => Object.entries(GARES).map(([k, g]) => [dist(x, g), k]).sort((a, b) => a[0] - b[0])[0], [da, a] = proche(p), [db, b] = proche(q); if (a === b || da > 25 || db > 25) return [p, q];
    const cout = {[a]: 0}, avant = {}, reste = new Set(Object.keys(GARES));
    while (reste.size) { const u = [...reste].filter(k => k in cout).sort((x, y) => cout[x] - cout[y])[0]; if (!u || u === b) break; reste.delete(u); for (const [x, y] of VOIES) { const v = x === u ? y : y === u ? x : null; if (!v) continue; const c = cout[u] + dist(GARES[u], GARES[v]); if (!(v in cout) || c < cout[v]) { cout[v] = c; avant[v] = u; } } }
    if (!(b in cout)) return [p, q]; const via = [b]; while (via[0] !== a) via.unshift(avant[via[0]]); return [p, ...via.map(k => GARES[k]), q];
  }
  function arc(p, q) { // plus court chemin sur le globe
    const v = ([a, b]) => [Math.cos(rad(a)) * Math.cos(rad(b)), Math.cos(rad(a)) * Math.sin(rad(b)), Math.sin(rad(a))], u = v(p), w = v(q), o = Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1] + u[2] * w[2]))); if (o < .003) return [p, q];
    return Array.from({length: 41}, (_, k) => { const t = k / 40, x = Math.sin((1 - t) * o) / Math.sin(o), y = Math.sin(t * o) / Math.sin(o), r = u.map((c, j) => c * x + w[j] * y); return [Math.atan2(r[2], Math.hypot(r[0], r[1])) * 180 / Math.PI, Math.atan2(r[1], r[0]) * 180 / Math.PI]; });
  }
  const RESEAU = {pied: 'foot', velo: 'bike', voiture: 'car', bus: 'car'};
  const deja = new Map();
  async function itineraire(points, transport) { const k = transport + JSON.stringify(points); if (deja.has(k)) return deja.get(k); const r = await calculer(points, transport); if (!r.approx) { if (deja.size > 20) deja.clear(); deja.set(k, r); } return r; }
  async function calculer(points, transport) { // rend {lignes, km, approx} ; approx dit pourquoi le tracé est une simple ligne droite
    const relier = f => { const l = points.slice(1).flatMap((q, k) => f(points[k], q).slice(k ? 1 : 0)); return {lignes: alleger([l]), km: longueur([l]), approx: ''}; };
    if (transport === 'train') return relier(rail); if (transport === 'avion') return relier(arc); if (!RESEAU[transport]) return relier((p, q) => [p, q]);
    let approx = 'reseau';
    if (navigator.onLine) try {
      const r = await fetch(`https://routing.openstreetmap.de/routed-${RESEAU[transport]}/route/v1/driving/${points.map(([a, b]) => `${b},${a}`).join(';')}?overview=full&geometries=polyline`, {signal: AbortSignal.timeout(15000)}), j = await r.json().catch(() => ({}));
      if (j.code === 'Ok' && j.routes?.[0]) { const l = decoder(j.routes[0].geometry); if (l.length > 1) return {lignes: alleger([l]), km: j.routes[0].distance / 1000, approx: ''}; }
      if (r.status < 500 && r.status !== 429) approx = 'chemin';
    } catch {}
    return {...relier((p, q) => [p, q]), approx};
  }
  return {dist, longueur, simplifier, alleger, cadre, coder, decoder, lireFichier, itineraire};
})();
