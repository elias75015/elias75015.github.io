// Compomine : installation sur l'écran d'accueil et partage.
// Le lien à partager finit par #installer : il ouvre directement l'écran d'installation, adapté à l'appareil.
{
const ua = navigator.userAgent, installee = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
const integre = /FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|Line\/|; wv\)/.test(ua); // navigateur intégré à une autre appli : pas d'installation possible
const LIEN = location.origin + location.pathname + '#installer';
let demande = null, fait = false;
const el = id => document.getElementById(id);
const guide = () => fait ? ['C’est installé', [], 'Ouvrez le jeu depuis votre écran d’accueil.']
  : integre ? ['Ouvrez d’abord votre navigateur', ['Touchez le menu de cette page (••• ou ⋮)', `Choisissez « Ouvrir dans ${ios ? 'Safari' : 'Chrome'} » ou « Ouvrir dans le navigateur »`], 'L’installation n’est pas possible depuis cette appli.']
  : demande ? ['', [], '']
  : ios ? ['Sur iPhone ou iPad', ['Touchez Partager (le carré avec une flèche vers le haut)', 'Choisissez « Sur l’écran d’accueil »', 'Touchez « Ajouter »'], 'Partager est parfois dans le menu ••• du navigateur.']
  : android ? ['Sur Android', ['Ouvrez le menu ⋮ du navigateur', 'Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil »', 'Confirmez'], 'Déjà installé ? Ouvrez le jeu depuis votre écran d’accueil.']
  : ['Sur ordinateur', ['Dans Chrome ou Edge, cliquez sur l’icône d’installation dans la barre d’adresse', 'Dans Safari sur Mac : menu Fichier, puis « Ajouter au Dock »'], 'Pour l’avoir sur votre téléphone, ouvrez ce lien dessus.'];
function peindreAppli() {
  const [titre, etapes, note] = guide();
  el('appGo').hidden = !demande || fait; el('appH').textContent = titre; el('appH').hidden = !titre; el('appHint').textContent = note;
  el('appSteps').replaceChildren(...etapes.map(t => { const li = document.createElement('li'); li.textContent = t; return li; })); el('appSteps').hidden = !etapes.length;
  el('appX').textContent = fait ? 'Fermer' : 'Jouer sans installer';
  if (el('instGo')) el('instGo').hidden = installee || fait;
}
async function installer() {
  const d = demande; if (!d) return ouvrirAppli();
  demande = null; await d.prompt(); if ((await d.userChoice).outcome === 'accepted') fait = true; peindreAppli();
}
function ouvrirAppli() { peindreAppli(); el('appli').hidden = false; el('appli').scrollTop = 0; el('appX').focus({preventScroll:true}); }
function fermerAppli() { el('appli').hidden = true; if (location.hash === '#installer') history.replaceState(null, '', location.pathname + location.search); }
const depuisLien = () => { if (location.hash === '#installer') installee ? fermerAppli() : ouvrirAppli(); };
async function partager(e) {
  const b = e.currentTarget, avant = b.dataset.t || (b.dataset.t = b.textContent), dire = t => { b.textContent = t; setTimeout(() => { b.textContent = avant; }, 2500); };
  if (navigator.share) { try { await navigator.share({title:'Compomine', text:'Un jeu de géologie minière, à installer sur votre téléphone', url:LIEN}); return; } catch (x) { if (x.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(LIEN); dire('Lien copié'); } catch { dire(LIEN.replace('https://', '')); }
}
// Appelé par jeu.js à chaque affichage de l'accueil : ajoute les deux boutons sous les niveaux.
window.installation = boite => {
  const d = document.createElement('div'); d.className = 'act';
  d.innerHTML = '<button id="instGo" type="button">Installer l’appli</button><button id="instShare" type="button">Partager l’appli</button>';
  boite.querySelector('.niv').after(d); el('instGo').onclick = installer; el('instShare').onclick = partager; peindreAppli();
};
addEventListener('beforeinstallprompt', e => { e.preventDefault(); demande = e; peindreAppli(); });
addEventListener('appinstalled', () => { demande = null; fait = true; peindreAppli(); });
addEventListener('hashchange', depuisLien);
el('appGo').onclick = installer; el('appX').onclick = fermerAppli; el('appShare').onclick = partager;
el('appli').addEventListener('keydown', e => { if (e.key === 'Escape') fermerAppli(); });
depuisLien();
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
