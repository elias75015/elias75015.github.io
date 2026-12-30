// Lecture sans réseau : la logique est dans common/js/sw-blog.js
self.BLOG = {nom: 'coree', donnees: true,
  polices: 'https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=Gowun+Dodum&family=Lato:wght@400;700&display=swap',
  pages: ['./index.html', './articles.html', './itineraire.html', './photos.html', './css/theme.css', './manifest.webmanifest', './appli/icone-192.png', './img/paysage.svg', './contenu.json', './css/carte.css', './carte.js', '../admin/leaflet.css', '../admin/leaflet.js', '../admin/trace.js']};
importScripts('../common/js/sw-blog.js');
