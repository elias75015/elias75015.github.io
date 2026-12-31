// Page des jeux : partage du lien et ajout à l'écran d'accueil.
const el = id => document.getElementById(id), LIEN = location.origin + location.pathname;
const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let demande = null;
const cacher = () => { el('installer').hidden = true; };
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) cacher();

function guide(titre, etapes) {
  el('guideTitre').textContent = titre;
  el('guideEtapes').replaceChildren(...etapes.map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
  el('guide').showModal();
}
el('guideFermer').addEventListener('click', () => el('guide').close());
addEventListener('beforeinstallprompt', e => { e.preventDefault(); demande = e; });
addEventListener('appinstalled', cacher);
el('installer').addEventListener('click', () => {
  if (demande) { demande.prompt(); demande = null; return; }
  if (ios) guide('Sur iPhone ou iPad', ['Touche Partager (le carré avec une flèche vers le haut)', 'Choisis « Sur l’écran d’accueil »', 'Touche « Ajouter »']);
  else if (/Android/.test(ua)) guide('Sur Android', ['Ouvre le menu ⋮ du navigateur', 'Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil »', 'Confirme']);
  else guide('Sur ordinateur', ['Dans Chrome ou Edge, clique sur l’icône d’installation dans la barre d’adresse', 'Dans Safari sur Mac, ouvre le menu Fichier puis « Ajouter au Dock »']);
});
el('partager').addEventListener('click', async e => {
  const b = e.currentTarget, dire = t => { b.textContent = t; setTimeout(() => { b.textContent = 'Partager'; }, 2500); };
  if (navigator.share) { try { await navigator.share({title: document.title, url: LIEN}); return; } catch (x) { if (x.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(LIEN); dire('Lien copié'); } catch { dire(LIEN.replace('https://', '')); }
});
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
