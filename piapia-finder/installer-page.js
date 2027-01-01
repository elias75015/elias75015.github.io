// Piapia Finder. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Page d'installation. Elle s'affiche toujours, même dans la fenêtre d'une autre appli installée du site
// (la page des jeux, par exemple) : dans ce cas le navigateur dit « standalone » alors que Piapia Finder n'est pas installé.
{
const el = id => document.getElementById(id), ua = navigator.userAgent, LIEN = location.origin + location.pathname;
const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = !ios && /Android/.test(ua);
// « ?chrome » : on vient du bouton « Ouvrir dans Chrome », inutile de le montrer à nouveau
let invite = null, fait = false, chrome = /[?&]chrome\b/.test(location.search);
const texte = (id, t) => { el(id).textContent = t; el(id).hidden = !t; };
function peindre() {
  const [titre, etapes, note] = fait ? ['C’est installé', [], 'L’icône Piapia Finder apparaît sur votre écran d’accueil en quelques secondes.']
    : invite ? ['', [], '']
    : ios ? ['Sur iPhone ou iPad', ['Touchez Partager (le carré avec une flèche vers le haut)', 'Choisissez « Sur l’écran d’accueil »', 'Touchez « Ajouter »'], 'Si vous ne voyez pas ce choix, ouvrez ce lien dans Safari.']
    : android && chrome ? ['Installer depuis le menu de Chrome', ['Touchez le menu ⋮, en haut à droite', 'Touchez « Ajouter à l’écran d’accueil » (ou « Installer l’application »)', 'Touchez « Installer »'], 'Chrome peut aussi afficher un bouton « Installer » ici, mais seulement après au moins 30 secondes sur la page. Si le menu propose « Ouvrir Piapia Finder », le jeu est déjà installé.']
    : android ? ['Comment faire ?', ['Touchez « Ouvrir dans Chrome pour installer »', 'Suivez les trois étapes qui s’affichent'], '']
    : ['Sur ordinateur', ['Dans Chrome ou Edge, cliquez sur l’icône d’installation dans la barre d’adresse', 'Dans Safari sur Mac : menu Fichier, puis « Ajouter au Dock »'], 'Pour l’avoir sur votre téléphone, ouvrez ce lien dessus.'];
  el('installer').hidden = !invite || fait; el('chrome').hidden = !android || chrome || !!invite || fait;
  texte('titre', titre); texte('note', note);
  el('etapes').replaceChildren(...etapes.map(t => { const li = document.createElement('li'); li.textContent = t; return li; })); el('etapes').hidden = !etapes.length;
}
// sort des fenêtres intégrées (messagerie, autre appli installée) vers un vrai onglet Chrome
el('chrome').href = `intent://${location.host + location.pathname}?chrome#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(LIEN + '?chrome')};end`;
// déjà dans Chrome, ce lien ne fait rien : si la page est toujours là, on montre les étapes du menu
el('chrome').addEventListener('click', () => setTimeout(() => { if (document.visibilityState === 'visible') { chrome = true; peindre(); } }, 1200));
el('installer').addEventListener('click', async () => {
  const d = invite; invite = null; if (d) { try { await d.prompt(); if ((await d.userChoice).outcome === 'accepted') fait = true; } catch {} } peindre();
});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; peindre(); });
addEventListener('appinstalled', () => { fait = true; peindre(); navigator.serviceWorker?.ready.then(r => r.active?.postMessage('tout-garder')).catch(() => {}); });
el('partager').addEventListener('click', async e => {
  const b = e.currentTarget, dire = t => { b.textContent = t; setTimeout(() => { b.textContent = 'Partager ce lien'; }, 2500); };
  if (navigator.share) { try { await navigator.share({title:'Piapia Finder', text:'Un jeu d’observation des oiseaux de France, à installer sur votre téléphone', url:LIEN}); return; } catch (x) { if (x.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(LIEN); dire('Lien copié'); } catch { dire(LIEN.replace('https://', '')); }
});
peindre();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
