// Piapia Finder. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Piapia Finder : lien d'installation de l'accueil (affiché par jeu.js) et fonctionnement sans réseau
window.LIENS='<a class="nu" href="installer.html">Installer l’appli</a><a class="nu" href="../jeux/">Les autres jeux</a>';
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
