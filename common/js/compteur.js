/* Compteur de visites commun à tout le site (GoatCounter). Aucun script externe, aucun cookie, rien d'enregistré sur l'appareil du visiteur.
   Chaque visite part vers « elias75015 », la vue d'ensemble, et vers le tableau de bord de l'appli quand elle en a un.
   Seuls partent le nom de la page et son titre : jamais ce qui suit # ou ? dans l'adresse (codes de partie, invitations).
   Pour ne pas compter son propre navigateur : ouvrir une fois https://elias75015.github.io/#sans-moi (#avec-moi pour revenir). Vaut pour tout le site ; deux-maillots/compteur.js lit la même clé.
   Pas sur /admin/. Le jeu Deux maillots a son propre compteur, qui compte aussi les parties. Les deux adresses sont à autoriser dans connect-src de chaque page. */
{
  const APPLIS = {'globetrotters': 'elias-globetrotters', 'cityfogwalk': 'elias-cityfogwalk', 'geopainter': 'elias-geopainter', 'compomine': 'elias-compomine', 'deux-maillots': 'deux-maillots',
    'voyage-2018': 'elias-voyage-2018', 'voyage-2022': 'elias-voyage-2022', 'voyage-coree': 'elias-voyage-coree'};
  const reglage = () => { // seuls ces deux mots exacts, sur la page d'accueil du site
    const sans = {'#sans-moi': true, '#avec-moi': false}[location.hash];
    if (sans === undefined || !/^\/(index\.html)?$/.test(location.pathname)) return;
    let ok = true; try { if (sans) localStorage.setItem('sans-compteur', '1'); else localStorage.removeItem('sans-compteur'); } catch { ok = false; }
    history.replaceState(null, '', location.pathname);
    setTimeout(() => alert(!ok ? 'Réglage impossible : ce navigateur refuse de le garder.' : sans ? 'C’est fait : les visites de ce navigateur ne sont plus comptées.' : 'Les visites de ce navigateur sont de nouveau comptées.'), 300);
  };
  const exclu = () => { try { return localStorage.getItem('sans-compteur') === '1'; } catch { return false; } };
  reglage(); addEventListener('hashchange', reglage);
  const on = location.hostname === 'elias75015.github.io' && !navigator.webdriver && top === self; // ni essais en local, ni aperçu du carnet de bord
  const sites = ['elias75015', APPLIS[location.pathname.split('/')[1]]].filter(Boolean);
  const envoyer = (p, t) => { if (on && !exclu()) for (const s of sites) try { navigator.sendBeacon(`https://${s}.goatcounter.com/count?` + new URLSearchParams({p, t, rnd: Math.random().toString(36).slice(2, 8)})); } catch {} };
  const page = location.pathname.replace(/index\.html$/, '');
  envoyer(page, document.title);
  self.compteVue = (id, titre) => envoyer(page.replace(/\.html$/, '/') + id, titre); // un article ou un diaporama ouvert dans un blog
}
