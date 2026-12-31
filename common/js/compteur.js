/* Compteur de visites commun à tout le site (GoatCounter, compte « deux-maillots »). Aucun script externe, aucun cookie, rien d'enregistré sur l'appareil.
   Seuls partent le nom de la page et son titre : jamais ce qui suit # ou ? dans l'adresse (codes de partie, invitations).
   Pas sur /admin/. Le jeu Deux maillots a son propre compteur, qui compte aussi les parties. L'adresse est à autoriser dans connect-src de chaque page. */
{
  const on = location.hostname === 'elias75015.github.io' && !navigator.webdriver && top === self; // ni essais en local, ni aperçu du carnet de bord
  const envoyer = (p, t) => { if (on) try { navigator.sendBeacon('https://deux-maillots.goatcounter.com/count?' + new URLSearchParams({p, t, rnd: Math.random().toString(36).slice(2, 8)})); } catch {} };
  const page = location.pathname.replace(/index\.html$/, '');
  envoyer(page, document.title);
  self.compteVue = (id, titre) => envoyer(page.replace(/\.html$/, '/') + id, titre); // un article ou un diaporama ouvert dans un blog
}
