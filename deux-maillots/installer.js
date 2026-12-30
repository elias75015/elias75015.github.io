// Installation sur l'écran d'accueil. Fichier à part : le script du jeu et son empreinte de sécurité ne changent pas.
{
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let ask = null;
const el = id => document.getElementById(id);
function paintInstall(){
  if (!el('inst')) return;
  el('inst').hidden = standalone || !(ask || ios);
  el('instGo').hidden = !ask; el('instIos').hidden = !!ask || !ios;
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; paintInstall(); });
addEventListener('appinstalled', () => { ask = null; paintInstall(); });
addEventListener('DOMContentLoaded', () => {
  paintInstall();
  el('instGo').addEventListener('click', async () => { const p = ask; if (!p) return; ask = null; await p.prompt(); await p.userChoice; paintInstall(); });
});
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
