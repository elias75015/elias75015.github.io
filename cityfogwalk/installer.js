// CityFogWalk : boutons d'installation et de partage de l'accueil. La marche à suivre est dans installer.html.
{
const PAGE = new URL('installer.html', location.href).href.split('#')[0], bouton = document.getElementById('instGo');
const fenetre = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let demande = null;
const versPage = () => { if (location.hash === '#installer') location.replace(PAGE); }; // anciens liens
versPage(); addEventListener('hashchange', versPage);
// Appli installée : tout le plan est gardé sur l'appareil (quelques Mo). Un simple visiteur ne télécharge que les quartiers traversés.
const toutGarder = () => navigator.serviceWorker?.ready.then(r => r.active?.postMessage('tout-garder')).catch(() => {});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); demande = e; });
addEventListener('appinstalled', () => { bouton.hidden = true; toutGarder(); });
bouton.onclick = async () => { const d = demande; demande = null; if (d) await d.prompt(); else location.href = PAGE; };
document.getElementById('instShare').onclick = async e => {
  const b = e.currentTarget, dire = t => { b.textContent = t; setTimeout(() => { b.textContent = 'Partager l’appli'; }, 2500); };
  if (navigator.share) { try { await navigator.share({title:'CityFogWalk', text:'Traversez Paris à pied, dans le brouillard', url:PAGE}); return; } catch (x) { if (x.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(PAGE); dire('Lien copié'); } catch { dire(PAGE.replace('https://', '')); }
};
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(() => { if (fenetre) toutGarder(); }).catch(() => {}));
}
