// Grands lieux de Corée du Sud, utilisables sans réseau : nom, latitude, longitude (position approchée), autres noms
const LIEUX = [
['Séoul',37.566,126.978,'seoul'],['Séoul, Gyeongbokgung',37.580,126.977,'gyeongbokgung palais'],['Séoul, Bukchon',37.583,126.984,'bukchon hanok'],['Séoul, Myeongdong',37.564,126.985,'myeongdong'],['Séoul, Hongdae',37.557,126.924,'hongdae hongik'],['Séoul, Gangnam',37.498,127.028,'gangnam'],['Séoul, Itaewon',37.534,126.994,'itaewon'],['Séoul, Insadong',37.574,126.985,'insadong'],['Séoul, N Seoul Tower',37.551,126.988,'namsan tour'],['Parc national de Bukhansan',37.659,126.978,'bukhansan'],
['Aéroport d’Incheon',37.460,126.441,'incheon airport icn'],['Incheon',37.456,126.705,'incheon'],['Suwon, forteresse Hwaseong',37.288,127.014,'suwon hwaseong'],['Paju, DMZ',37.890,126.740,'dmz paju imjingak'],['Panmunjom',37.956,126.677,'jsa panmunjom'],['Île de Nami',37.791,127.526,'namiseom nami'],['Chuncheon',37.881,127.730,'chuncheon'],['Sokcho',38.207,128.592,'sokcho'],['Parc national de Seoraksan',38.119,128.465,'seoraksan'],['Gangneung',37.752,128.876,'gangneung'],['Pyeongchang',37.371,128.390,'pyeongchang'],['Donghae',37.525,129.114,'donghae'],['Samcheok',37.450,129.165,'samcheok'],
['Andong',36.568,128.730,'andong'],['Andong, village de Hahoe',36.539,128.518,'hahoe'],['Danyang',36.985,128.366,'danyang'],['Parc national de Sobaeksan',36.957,128.485,'sobaeksan'],['Daejeon',36.351,127.385,'daejeon'],['Gongju',36.447,127.119,'gongju'],['Buyeo',36.276,126.910,'buyeo'],['Boryeong',36.333,126.613,'boryeong daecheon'],['Parc national de Songnisan',36.543,127.871,'songnisan beopjusa'],
['Jeonju',35.824,127.148,'jeonju'],['Jeonju, village hanok',35.815,127.153,'jeonju hanok'],['Parc national de Naejangsan',35.483,126.889,'naejangsan'],['Gwangju',35.160,126.851,'gwangju'],['Mokpo',34.812,126.392,'mokpo'],['Damyang, forêt de bambous',35.326,126.986,'damyang juknokwon'],['Boseong, champs de thé',34.715,127.081,'boseong the'],['Suncheon',34.951,127.487,'suncheon'],['Baie de Suncheon',34.886,127.509,'suncheonman'],['Yeosu',34.760,127.662,'yeosu'],['Parc national de Jirisan',35.337,127.731,'jirisan'],
['Daegu',35.871,128.601,'daegu'],['Temple de Haeinsa',35.801,128.098,'haeinsa gayasan'],['Gyeongju',35.856,129.225,'gyeongju'],['Gyeongju, temple de Bulguksa',35.790,129.332,'bulguksa'],['Gyeongju, grotte de Seokguram',35.795,129.349,'seokguram'],['Pohang',36.019,129.343,'pohang'],['Ulsan',35.539,129.311,'ulsan'],
['Busan',35.180,129.075,'busan pusan'],['Busan, Haeundae',35.159,129.160,'haeundae'],['Busan, Gamcheon',35.097,129.011,'gamcheon'],['Busan, Jagalchi',35.097,129.031,'jagalchi'],['Busan, temple Haedong Yonggungsa',35.188,129.223,'yonggungsa'],['Busan, temple de Beomeosa',35.284,129.068,'beomeosa'],['Tongyeong',34.854,128.433,'tongyeong'],['Geoje',34.880,128.621,'geoje oedo'],['Jinju',35.180,128.108,'jinju'],['Namhae',34.838,127.892,'namhae'],
['Île de Jeju',33.380,126.550,'jeju jejudo'],['Jeju-si',33.500,126.531,'jeju ville'],['Seogwipo',33.254,126.560,'seogwipo'],['Parc national de Hallasan',33.362,126.529,'hallasan'],['Seongsan Ilchulbong',33.458,126.942,'seongsan'],['Manjanggul',33.528,126.771,'manjanggul'],['Île d’Udo',33.504,126.955,'udo'],['Île d’Ulleungdo',37.506,130.857,'ulleungdo'],['Île de Ganghwa',37.747,126.488,'ganghwa'],
['Gare de Séoul',37.5547,126.9707,'seoul station'],['Gare de Yongsan (Séoul)',37.5299,126.9648,'yongsan station seoul'],['Gare de Cheongnyangni (Séoul)',37.5801,127.047,'cheongnyangni station seoul'],['Gare de Suseo (Séoul)',37.4874,127.1018,'suseo station srt seoul'],
['Gare de Cheonan-Asan',36.7945,127.1045,'cheonan asan station'],['Gare d’Osong',36.6201,127.3273,'osong station'],['Gare de Daejeon',36.3322,127.4341,'daejeon station'],['Gare de Dongdaegu (Daegu)',35.8797,128.6285,'dongdaegu station daegu'],
['Gare de Gyeongju',35.7983,129.139,'gyeongju station singyeongju'],['Gare d’Ulsan',35.5514,129.1386,'ulsan station'],['Gare de Busan',35.1152,129.0415,'busan station pusan'],['Gare de Jeonju',35.8497,127.1617,'jeonju station'],
['Gare d’Iksan',35.9404,126.9463,'iksan station'],['Gare de Gwangju-Songjeong',35.1378,126.791,'gwangju songjeong station'],['Gare de Mokpo',34.7911,126.3868,'mokpo station'],['Gare de Suncheon',34.9457,127.5035,'suncheon station'],
['Gare de Yeosu-Expo',34.7531,127.7489,'yeosu expo station'],['Gare de Jecheon',37.1271,128.206,'jecheon station'],['Gare de Chungju',36.9759,127.909,'chungju station'],['Gare d’Andong',36.5762,128.6783,'andong station'],
['Gare de Gangneung',37.7643,128.8994,'gangneung station'],['Aéroport de Gimpo (Séoul)',37.5587,126.7945,'gimpo airport seoul'],['Aéroport de Jeju',33.5071,126.4931,'jeju airport'],['Aéroport de Gimhae (Busan)',35.1795,128.9382,'gimhae airport busan']
];

/* Recherche en ligne. La carte connaît les lieux coréens en coréen et en anglais, presque jamais en français :
   on traduit donc la demande (« gare de Séoul » → « Seoul station »), et on rend des noms lisibles. */
const CHERCHE = (() => {
  const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
  const MOTS = [['gare routiere', 'bus terminal'], ['gare', 'station'], ['station de metro', 'station'], ['metro', 'station'], ['aeroport', 'airport'], ['parc national', 'national park'], ['parc', 'park'], ['marche', 'market'], ['palais', 'palace'], ['temple', 'temple'], ['musee', 'museum'], ['plage', 'beach'], ['ile', 'island'], ['forteresse', 'fortress'], ['village', 'village'], ['pont', 'bridge'], ['mont', 'mountain'], ['montagne', 'mountain'], ['grotte', 'cave'], ['cascade', 'waterfall'], ['chutes?', 'falls'], ['universite', 'university'], ['tour', 'tower'], ['port', 'port'], ['hopital', 'hospital'], ['jardin', 'garden'], ['quartier', '']];
  const coeur = q => { const t = plat(q).toLowerCase(); for (const [fr] of MOTS) { const m = t.match(new RegExp(`^(?:la |le |les |l )?${fr}(?: de la | de l | du | des | de | d | )(.+)$`)); if (m) return m[1]; } return t; }; // sans le mot commun
  function anglais(q) {
    let t = plat(q).toLowerCase();
    for (const [fr, en] of MOTS) { const m = t.match(new RegExp(`^(?:la |le |les |l )?${fr}(?: de la | de l | du | des | de | d | )(.+)$`)); if (m) { t = `${m[1]} ${en}`; break; } }
    return t.replace(/\bcoree\b/g, 'korea').replace(/\bla gare\b/g, 'station').replace(/\bgare\b/g, 'station').trim();
  }
  const I = 'g kk n d tt r m b pp s ss  j jj ch k t p h'.split(' '), V = 'a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i'.split(' '), F = ' k k k n n n t l k m l l l p l m p p t t ng t t k t p t'.split(' ');
  const latin = s => s.replace(/[가-힣]+/g, m => { const r = [...m].map(c => { const n = c.charCodeAt(0) - 0xAC00; return I[Math.floor(n / 588)] + V[Math.floor(n % 588 / 28)] + F[n % 28]; }).join(''); return r[0].toUpperCase() + r.slice(1); });
  const de = n => /^[aeiouyéèêh]/i.test(n) ? 'd’' + n : 'de ' + n, fr = s => s.replace(/\bSeoul\b/g, 'Séoul');
  const RAIL = ['station', 'train_station', 'halt', 'stop'], GENRES = {marketplace: 'Marché', place_of_worship: 'Temple ou lieu de culte', museum: 'Musée', attraction: 'À voir', viewpoint: 'Point de vue', beach: 'Plage', peak: 'Sommet', island: 'Île', aerodrome: 'Aéroport', hotel: 'Hôtel', guest_house: 'Hôtel', hostel: 'Auberge', restaurant: 'Restaurant', cafe: 'Café', park: 'Parc', national_park: 'Parc national', bus_station: 'Gare routière', bus_stop: 'Arrêt de bus', city: 'Ville', town: 'Ville', village: 'Village', theme_park: 'Parc d’attractions', university: 'Université', waterfall: 'Cascade'};
  function nommer(nom, type, gare) { // « Seoul Station » → « Gare de Séoul »
    nom = fr(nom).replace(/역$/, ' Station'); nom = latin(nom).trim(); const m = nom.match(/^(.+?)(?: Station)?$/i); return gare && m ? `Gare ${de(m[1])}` : nom;
  }
  const nb = x => +(+x).toFixed(5), propre = l => l.map(x => fr(x || '').trim()).filter((x, k, a) => x && !/[가-힣\d]/.test(x) && x !== 'Corée du Sud' && a.indexOf(x) === k);
  function ranger(l) { // un seul résultat par lieu : la gare plutôt que ses arrêts de bus
    if (l.some(x => x.type !== 'bus_stop')) l = l.filter(x => x.type !== 'bus_stop'); const out = [];
    for (const x of l) if (!out.some(y => plat(y.nom).toLowerCase() === plat(x.nom).toLowerCase() && TRACE.dist([x.lat, x.lon], [y.lat, y.lon]) < 1.5)) out.push(x);
    return out.slice(0, 6).map(x => [x.nom, x.lat, x.lon, [GENRES[x.type], ...x.ou].filter(Boolean).join(', ')]);
  }
  const attendre = ms => new Promise(ok => setTimeout(ok, ms));
  async function nominatim(q) {
    const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=10&countrycodes=kr&accept-language=fr,en&q=' + encodeURIComponent(q), {signal: AbortSignal.timeout(9000)}); if (!r.ok) throw Error('nominatim');
    return (await r.json()).map(x => { const gare = (x.category === 'railway' || x.category === 'building') && RAIL.includes(x.type), bouts = x.display_name.split(', '); return {nom: nommer(x.name || q, x.type, gare), type: x.type, lat: nb(x.lat), lon: nb(x.lon), ou: propre(bouts.slice(1)).slice(-2)}; });
  }
  async function photon(q) {
    const r = await fetch('https://photon.komoot.io/api/?limit=10&lang=en&bbox=124.5,33,131,38.700&q=' + encodeURIComponent(q), {signal: AbortSignal.timeout(9000)}); if (!r.ok) throw Error('photon');
    return (await r.json()).features.map(({geometry: g, properties: p}) => ({nom: nommer(p.name || q, p.osm_value, p.osm_key === 'railway' && RAIL.includes(p.osm_value)), type: p.osm_value, lat: nb(g.coordinates[1]), lon: nb(g.coordinates[0]), ou: propre([p.city || p.county, p.state])}));
  }
  async function trouver(q) { // Nominatim demande au plus une requête par seconde
    const en = anglais(q), essais = [() => nominatim(en), ...(coeur(q) !== en ? [async () => { await attendre(1100); return nominatim(coeur(q)); }] : []), () => photon(en)]; let souci, repondu = false;
    for (const f of essais) try { const l = ranger(await f()); repondu = true; if (l.length) return l; } catch (e) { souci = e; }
    if (!repondu) throw souci; return [];
  }
  return {trouver, anglais, latin, nommer};
})();
