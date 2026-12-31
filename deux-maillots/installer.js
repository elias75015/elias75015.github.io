// Deux maillots, un joueur. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Deux maillots : boutons d'installation et de partage de l'accueil. La marche à suivre est dans installer.html.
{
const PAGE = new URL('installer.html', location.href).href.split('#')[0], el = id => document.getElementById(id);
let demande = null, fait = false;
const versPage = () => { if (location.hash === '#installer') location.replace(PAGE); }; // anciens liens
versPage(); addEventListener('hashchange', versPage);
const cacher = () => { if (el('instGo')) el('instGo').hidden = fait; };
async function installer() { const d = demande; demande = null; if (d) await d.prompt(); else location.href = PAGE; }
async function partager(e) {
  const b = e.currentTarget, dire = t => { b.textContent = t; setTimeout(() => { b.textContent = 'Partager l’appli'; }, 2500); };
  if (navigator.share) { try { await navigator.share({title:'Deux maillots, un joueur', text:'Installe le jeu sur ton téléphone', url:PAGE}); return; } catch (x) { if (x.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(PAGE); dire('Lien copié'); } catch { dire(PAGE.replace('https://', '')); }
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); demande = e; });
addEventListener('appinstalled', () => { demande = null; fait = true; cacher(); });
addEventListener('DOMContentLoaded', () => { el('instGo').addEventListener('click', installer); el('instShare').addEventListener('click', partager); });
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
