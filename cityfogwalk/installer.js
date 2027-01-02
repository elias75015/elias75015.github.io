// CityFogWalk. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// CityFogWalk : boutons d'installation et de partage de l'accueil. La marche à suivre est dans installer.html.
{
const PAGE = new URL('installer.html', location.href).href.split('#')[0], bouton = document.getElementById('instGo');
let demande = null;
const versPage = () => { if (location.hash === '#installer') location.replace(PAGE); }; // anciens liens
versPage(); addEventListener('hashchange', versPage);
const toutGarder = () => navigator.serviceWorker?.ready.then(r => r.active?.postMessage({garder:self.CFW?.ville || 'paris'})).catch(() => {});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); demande = e; });
addEventListener('appinstalled', () => { bouton.hidden = true; toutGarder(); });
bouton.onclick = async () => { const d = demande; demande = null; if (d) await d.prompt(); else location.href = PAGE; };
document.getElementById('instShare').onclick = async e => {
  const b = e.currentTarget, dire = t => { b.textContent = t; setTimeout(() => { b.textContent = 'Partager l’appli'; }, 2500); };
  if (navigator.share) { try { await navigator.share({title:'CityFogWalk', text:'Vingt-sept villes à traverser à pied, dans le brouillard', url:PAGE}); return; } catch (x) { if (x.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(PAGE); dire('Lien copié'); } catch { dire(PAGE.replace('https://', '')); }
};
// Le service worker télécharge tout le jeu : il attend que le premier plan soit prêt (ou 15 s) pour ne pas le ralentir.
// Il garde ensuite les plans que cette première visite vient de lire sans lui.
if ('serviceWorker' in navigator) {
  let fait = false;
  const inscrire = async () => {
    if (fait) return; fait = true;
    const seul = !navigator.serviceWorker.controller;
    try { const e = await navigator.serviceWorker.register('sw.js'); if (!seul) return void await e.update();
      const r = await navigator.serviceWorker.ready; r.active.postMessage({lus:performance.getEntriesByType('resource').map(e => e.name).filter(u => u.includes('/cityfogwalk/data/'))}); } catch {}
  };
  addEventListener('plan-pret', () => setTimeout(inscrire, 1500), {once:true}); setTimeout(inscrire, 15000);
}
}
