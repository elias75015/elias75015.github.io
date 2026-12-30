/* Installation d'un blog sur l'écran d'accueil et lecture sans réseau. Chargé par chaque page des blogs, avec leur manifeste et leur sw.js. */
if (top === self) { // pas dans l'aperçu du back-office
  const installe = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let boite, invite = null;
  const peindre = () => {
    if (!boite) return;
    boite.hidden = installe || !(invite || ios);
    boite.firstChild.hidden = !invite; boite.lastChild.hidden = !!invite || !ios;
  };
  addEventListener('beforeinstallprompt', e => { invite = e; if (boite) e.preventDefault(); peindre(); });
  addEventListener('appinstalled', () => { invite = null; peindre(); });
  if (document.currentScript.hasAttribute('data-accueil')) { // le bouton n'est que sur la page d'accueil du blog
    boite = document.createElement('div'); boite.className = 'installer'; boite.hidden = true;
    const b = document.createElement('button'), p = document.createElement('p');
    b.type = 'button'; b.textContent = 'Installer sur l’écran d’accueil'; p.textContent = 'Pour installer ce blog : ouvre le menu Partager, puis « Sur l’écran d’accueil ».';
    b.onclick = async () => { const i = invite; if (!i) return; invite = null; await i.prompt(); await i.userChoice; peindre(); };
    boite.append(b, p); peindre();
    addEventListener('DOMContentLoaded', () => document.querySelector('main').append(boite));
  }
  if ('serviceWorker' in navigator) addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./sw.js');
      if (installe) (await navigator.serviceWorker.ready).active.postMessage('articles'); // une fois installé, tout le carnet se lit sans réseau
    } catch {}
  });
}
