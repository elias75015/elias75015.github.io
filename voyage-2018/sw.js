// Lecture sans réseau : la logique est dans common/js/sw-blog.js
self.BLOG = {nom: '2018', donnees: false,
  polices: 'https://fonts.googleapis.com/css2?family=Gloria+Hallelujah&family=Lato:wght@400;700&family=Source+Serif+Pro:wght@400;600;700&display=swap',
  pages: ['./index.html', './articles.html', './infos.html', './itineraire.html', './photos.html', './css/theme.css', './manifest.webmanifest', './appli/icone-192.png', './img/americaSite.webp', './img/backgroundIndex.webp', './img/backgroundIndex2.webp', './img/backgroundIndex3.webp']};
importScripts('../common/js/sw-blog.js');
