/* Compteur de visites commun à tout le site (GoatCounter). Aucun script externe, aucun cookie, rien d'enregistré sur l'appareil.
   Chaque visite part vers « elias75015 », la vue d'ensemble, et vers le tableau de bord de l'appli quand elle en a un.
   Seuls partent le nom de la page et son titre : jamais ce qui suit # ou ? dans l'adresse (codes de partie, invitations).
   Pas sur /admin/. Le jeu Deux maillots a son propre compteur, qui compte aussi les parties. Les deux adresses sont à autoriser dans connect-src de chaque page. */
{
  const APPLIS = {'globetrotters': 'elias-globetrotters', 'cityfogwalk': 'elias-cityfogwalk', 'geopainter': 'elias-geopainter', 'compomine': 'elias-compomine', 'deux-maillots': 'deux-maillots',
    'voyage-2018': 'elias-voyage-2018', 'voyage-2022': 'elias-voyage-2022', 'voyage-coree': 'elias-voyage-coree'};
  const on = location.hostname === 'elias75015.github.io' && !navigator.webdriver && top === self; // ni essais en local, ni aperçu du carnet de bord
  const sites = ['elias75015', APPLIS[location.pathname.split('/')[1]]].filter(Boolean);
  const envoyer = (p, t) => { if (on) for (const s of sites) try { navigator.sendBeacon(`https://${s}.goatcounter.com/count?` + new URLSearchParams({p, t, rnd: Math.random().toString(36).slice(2, 8)})); } catch {} };
  const page = location.pathname.replace(/index\.html$/, '');
  envoyer(page, document.title);
  self.compteVue = (id, titre) => envoyer(page.replace(/\.html$/, '/') + id, titre); // un article ou un diaporama ouvert dans un blog
}
