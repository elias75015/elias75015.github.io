/* Cartes du back-office : vignette d'une étape, et plein écran pour poser des points ou dessiner. */
const CARTE = (() => {
  const COREE = [[33.1, 125.6], [38.5, 129.6]], ROUGE = '#e3001b';
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const fond = m => L.tileLayer('https://{s}.tile.thunderforest.com/landscape/{z}/{x}/{y}.png?apikey=39cfa021a92541bdbcac02cf76e3a2ce', {maxZoom: 20, attribution: '© OpenStreetMap, Thunderforest'}).addTo(m);
  const creer = (boite, o = {}) => { const m = L.map(boite, {zoomControl: false, attributionControl: true, bounceAtZoomLimits: false, ...o}); m.attributionControl.setPrefix(''); fond(m); return m; };
  const puce = (texte, cls) => L.divIcon({className: 'puce ' + cls, html: el('span', {textContent: texte}), iconSize: [44, 44]});
  const cadrer = (m, pts, vers) => pts.length > 1 ? m.fitBounds(pts, {padding: [36, 36], maxZoom: 16, animate: false}) : pts.length || vers ? m.setView(pts[0] || vers, 13, {animate: false}) : m.fitBounds(COREE, {animate: false});

  function vignette(boite) { // carte fixe, dans la fiche
    const m = creer(boite, {dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, tap: false}), g = L.layerGroup().addTo(m);
    return {montrer(lignes, points = []) { g.clearLayers(); for (const l of lignes) { L.polyline(l, {color: ROUGE, weight: 4}).addTo(g); if (!points.length) for (const p of [l[0], l[l.length - 1]]) L.circleMarker(p, {radius: 6, color: ROUGE, fillColor: '#fff', fillOpacity: 1, weight: 3}).addTo(g); }
      points.forEach((p, k) => L.marker(p, {icon: puce(k + 1, k === points.length - 1 && k ? 'fin' : ''), interactive: false}).addTo(g)); m.invalidateSize(); cadrer(m, [...lignes.flat(), ...points]); }, fermer: () => m.remove()};
  }

  /* plein écran. genre « guide » : points à relier, l'itinéraire vient de calculer(points). genre « dessin » : une ligne à main levée ou point par point.
     Rend null si on annule, sinon la liste des points ({i, ll} pour le guide, [lat, lon] pour le dessin). */
  function editer({genre, titre, points, vers, calculer}) {
    return new Promise(fini => {
      const boite = el('div', {className: 'carte'}), etat = el('p', {}), rang = el('div', {className: 'rangee'}), b = (t, f, cls = '') => el('button', {type: 'button', className: 'bouton ' + cls, textContent: t, onclick: f});
      const v = el('div', {className: 'apercu plan'}, el('div', {className: 'tete'}, b('Annuler', () => fermer(null)), el('b', {textContent: titre}), b('Valider', () => fermer(pts), 'fort')), boite, el('div', {className: 'pied'}, etat, rang)); etat.setAttribute('role', 'status'); document.body.append(v);
      const m = creer(boite), calque = L.layerGroup().addTo(m), trait = L.polyline([], {color: ROUGE, weight: 5}).addTo(m), guide = genre === 'guide';
      let pts = points.map(p => guide ? {...p} : p), histo = [], choisi = -1, doigt = false, tour = 0; const ll = p => guide ? p.ll : p;
      const fermer = r => { tour = -1; m.remove(); v.remove(); fini(r); }, avant = () => { histo.push(pts.slice()); if (histo.length > 60) histo.shift(); };
      L.control.zoom({position: 'topright', zoomInTitle: 'Zoomer', zoomOutTitle: 'Dézoomer'}).addTo(m); L.control.scale({imperial: false, position: 'bottomright'}).addTo(m);
      const annuler = b('Annuler le dernier geste', () => { if (histo.length) { pts = histo.pop(); choisi = -1; dessiner(); } }), retirer = b('Retirer ce point', () => { avant(); pts.splice(choisi, 1); choisi = -1; dessiner(); }, 'danger');
      const modes = el('div', {className: 'bascule'}, ...['Point par point', 'Au doigt'].map((t, k) => el('button', {type: 'button', textContent: t, onclick: () => { doigt = !!k; choisi = -1; m.dragging[doigt ? 'disable' : 'enable'](); boite.classList.toggle('crayon', doigt); dessiner(); }}))); rang.append(...(guide ? [] : [modes]), annuler, retirer);
      const km = x => (x < 10 ? x.toFixed(1).replace('.', ',') : Math.round(x)) + ' km';
      async function dessiner() {
        const moi = ++tour; calque.clearLayers(); annuler.disabled = !histo.length; retirer.hidden = choisi < 0; [...modes.children].forEach((x, k) => x.setAttribute('aria-pressed', doigt === !!k));
        const nus = !guide && (doigt || pts.length > 80); // trop de points pour les montrer tous : seulement les bouts
        pts.forEach((p, k) => { const bout = !k || k === pts.length - 1; if (nus && !bout) return;
          const x = L.marker(ll(p), {icon: puce(guide ? k + 1 : '', (guide ? '' : 'petite ') + (k && k === pts.length - 1 ? 'fin ' : '') + (k === choisi ? 'choisi' : '')), draggable: !doigt, autoPan: true, keyboard: false, zIndexOffset: k === choisi ? 1e4 : bout ? 100 : 0}).addTo(calque);
          x.on('click', () => { if (doigt) return; choisi = choisi === k ? -1 : k; dessiner(); }); x.on('dragstart', avant); x.on('drag', () => { if (!guide) { const c = pts.slice(); c[k] = lire(x.getLatLng()); trait.setLatLngs(c); } }); x.on('dragend', () => { pts[k] = guide ? {i: null, ll: lire(x.getLatLng())} : lire(x.getLatLng()); choisi = -1; dessiner(); }); });
        const aide = guide ? 'Touche la carte pour placer le départ, puis l’arrivée.' : doigt ? 'Trace avec un doigt. Deux doigts pour déplacer la carte.' : 'Touche la carte pour avancer point par point.';
        if (pts.length < 2) { trait.setLatLngs([]); etat.textContent = pts.length ? guide ? 'Touche maintenant l’arrivée.' : aide : aide; return; }
        if (!guide) { trait.setLatLngs(pts); etat.textContent = `${km(TRACE.longueur([pts]))}. ${choisi < 0 ? aide : 'Glisse le point pour le déplacer.'}`; return; }
        trait.setLatLngs(pts.map(ll)); trait.setStyle({dashArray: '4 8'}); etat.textContent = 'Calcul de l’itinéraire…'; await new Promise(ok => setTimeout(ok, 350)); if (moi !== tour) return; const r = await calculer(pts.map(ll)); if (moi !== tour) return;
        trait.setLatLngs(r.lignes); trait.setStyle({dashArray: r.approx ? '4 8' : null}); etat.textContent = `${km(r.km)}. ${r.approx === 'reseau' ? 'Pas de réponse du calcul, ligne droite en attendant.' : r.approx ? 'Aucun chemin trouvé, ligne droite.' : choisi < 0 ? 'Touche plus loin pour continuer, glisse un point pour le déplacer.' : 'Glisse le point pour le déplacer.'}`;
      }
      const lire = x => [+x.lat.toFixed(5), +x.wrap().lng.toFixed(5)];
      m.on('click', e => { if (doigt) return; if (choisi >= 0) { choisi = -1; return dessiner(); } if (guide && pts.length >= 25) return; avant(); pts.push(guide ? {i: null, ll: lire(e.latlng)} : lire(e.latlng)); dessiner(); });
      // tracé au doigt : un second doigt abandonne le trait et rend la main à la carte
      let trace = null, id = null; const pos = e => m.containerPointToLatLng(m.mouseEventToContainerPoint(e));
      boite.addEventListener('pointerdown', e => { if (!doigt || e.target.closest('.leaflet-control')) return; if (trace) { trace = null; trait.setLatLngs(pts); return; } if (!e.isPrimary) return; id = e.pointerId; trace = [lire(pos(e))]; });
      boite.addEventListener('pointermove', e => { if (!trace || e.pointerId !== id) return; trace.push(lire(pos(e))); trait.setLatLngs([...pts, ...trace]); });
      const lever = e => { if (!trace || e.pointerId !== id) return; const t = trace; trace = null; if (e.type === 'pointercancel' || t.length < 3) { trait.setLatLngs(pts); return; } const pas = TRACE.dist(lire(m.containerPointToLatLng([0, 0])), lire(m.containerPointToLatLng([3, 0]))); avant(); pts = [...pts, ...TRACE.simplifier(t, pas)]; dessiner(); };
      addEventListener('pointerup', lever, {signal: fin()}); addEventListener('pointercancel', lever, {signal: fin()});
      function fin() { fin.c ??= new AbortController(); m.on('unload', () => fin.c.abort()); return fin.c.signal; }
      cadrer(m, pts.map(ll), vers); dessiner();
    });
  }
  return {vignette, editer};
})();
