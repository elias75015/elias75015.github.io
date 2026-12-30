// Deux maillots, un joueur. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Installation sur l'écran d'accueil. Fichier à part : le script du jeu et son empreinte de sécurité ne changent pas.
// Le lien à partager finit par #installer : il ouvre directement l'écran d'installation, adapté au téléphone.
{
const ua = navigator.userAgent, standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
const inApp = /FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|Line\/|; wv\)/.test(ua); // navigateur intégré à une autre appli : pas d'installation possible
const LINK = location.origin + location.pathname + '#installer';
let ask = null, done = false;
const el = id => document.getElementById(id);
const guide = () => done ? ['C’est installé', [], 'Ouvre le jeu depuis ton écran d’accueil.']
  : inApp ? ['Ouvre d’abord ton navigateur', ['Touche le menu de cette page (••• ou ⋮)', `Choisis « Ouvrir dans ${ios ? 'Safari' : 'Chrome'} » ou « Ouvrir dans le navigateur »`], 'L’installation n’est pas possible depuis cette appli.']
  : ios ? ['Sur iPhone ou iPad', ['Touche Partager (le carré avec une flèche vers le haut)', 'Choisis « Sur l’écran d’accueil »', 'Touche « Ajouter »'], 'Tu ne vois pas Partager ? Il est peut-être dans le menu ••• du navigateur.']
  : ask ? ['', [], '']
  : android ? ['Sur Android', ['Ouvre le menu ⋮ du navigateur', 'Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil »', 'Confirme'], 'Déjà installé ? Ouvre le jeu depuis ton écran d’accueil.']
  : ['Sur ordinateur', ['Dans Chrome ou Edge, clique sur l’icône d’installation dans la barre d’adresse', 'Dans Safari sur Mac : menu Fichier, puis « Ajouter au Dock »'], 'Pour l’avoir sur ton téléphone, ouvre ce lien dessus.'];
function paintInstall(){
  if (!el('appli') || !el('inst')) return;
  el('instGo').hidden = standalone || done || !(ask || ios || android);
  const [title, steps, hint] = guide();
  el('appGo').hidden = !ask || done; el('appH').textContent = title; el('appH').hidden = !title; el('appHint').textContent = hint;
  el('appSteps').replaceChildren(...steps.map(t => { const li = document.createElement('li'), s = document.createElement('span'); s.textContent = t; li.append(s); return li; }));
  el('appX').textContent = done ? 'Fermer' : 'Jouer sans installer';
}
async function install(){
  const p = ask; if (!p) return openApp();
  ask = null; await p.prompt(); const r = await p.userChoice; if (r.outcome === 'accepted') done = true; paintInstall();
}
function openApp(){ paintInstall(); el('appli').hidden = false; el('appli').scrollTop = 0; el('appX').focus({preventScroll:true}); }
function closeApp(){ el('appli').hidden = true; if (location.hash === '#installer') history.replaceState(null, '', location.pathname + location.search); }
const fromLink = () => { if (location.hash === '#installer') standalone ? closeApp() : openApp(); };
async function shareApp(e){
  const b = e.currentTarget, say = t => { b.textContent = t; setTimeout(() => { b.textContent = 'Partager l’appli'; }, 2500); };
  if (navigator.share) { try { await navigator.share({title:'Deux maillots, un joueur', text:'Installe le jeu sur ton téléphone', url:LINK}); return; } catch (x) { if (x.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(LINK); say('Lien copié'); } catch { say(LINK.replace('https://', '')); }
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; paintInstall(); });
addEventListener('appinstalled', () => { ask = null; done = true; paintInstall(); });
addEventListener('hashchange', () => { if (location.hash === '#installer') fromLink(); else if (el('appli')) closeApp(); }); // un lien de partie passe devant l'écran d'installation
addEventListener('DOMContentLoaded', () => {
  if (!el('appli')) return;
  paintInstall(); fromLink();
  el('instGo').addEventListener('click', install); el('appGo').addEventListener('click', install); el('appX').addEventListener('click', closeApp);
  for (const id of ['instShare', 'appShare']) el(id).addEventListener('click', shareApp);
  el('appli').addEventListener('keydown', e => { if (e.key === 'Escape') closeApp(); });
});
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
