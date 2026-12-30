// Lecture sans réseau : la logique est dans common/js/sw-blog.js
self.BLOG = {nom: '2022', donnees: false,
  polices: 'https://fonts.googleapis.com/css2?family=Chivo:wght@400;700&family=Courier+Prime:wght@400;700&family=Lato:wght@400;700&display=swap',
  pages: ['./index.html', './articles.html', './itineraire.html', './medias.html', './photos.html', './css/theme.css', './manifest.webmanifest', './appli/icone-192.png', './img/americaSite.webp', './img/backgroundIndex.webp', './img/backgroundIndex2.webp', './img/backgroundIndex3.webp', './medias/medias.json']};
importScripts('../common/js/sw-blog.js');
