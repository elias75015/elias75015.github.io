// Globetrotters. Copyright (c) 2022-2026 Elias Couppé. Tous droits réservés. SPDX-License-Identifier: LicenseRef-Proprietary. Licence : LICENSE.txt
// Garde une copie du jeu pour l'ouvrir sans réseau, et affiche les notifications de fin de tour.
const COPIE='gg-1',FICHIERS=['./','installer.html','installer.js','entree.js','jeu.bin','mqtt.min.js','manifest.json','icone.png','icone-192.png','LICENSE.txt','THIRD-PARTY.txt'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(COPIE).then(c=>c.addAll(FICHIERS.map(f=>new Request(f,{cache:'no-cache'})))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>k.startsWith('gg-')&&k!==COPIE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// toujours la version en ligne d'abord ; la copie sert si le réseau manque ou tarde
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),P=self.registration.scope;if(q.method!=='GET'||!u.href.startsWith(P))return;
  const cle=P+u.pathname.slice(new URL(P).pathname.length).replace(/^index\.html$/,'');
  const reseau=fetch(u.href.split('#')[0],{cache:'no-cache',credentials:'same-origin'}).then(async r=>{if(r.ok){const c=await caches.open(COPIE);await c.put(cle,r.clone())}return r});
  e.waitUntil(reseau.catch(()=>{}));
  e.respondWith((async()=>{const copie=()=>caches.match(cle,{cacheName:COPIE});
    try{const r=await Promise.race([reseau,new Promise(ok=>setTimeout(ok,6000))]);return r&&r.ok?r:await copie()||r||await reseau}catch(x){const c=await copie();if(c)return c;throw x}})())});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
  // message du tchat : inutile si le jeu est déjà à l'écran (Safari exige toujours une notification)
  const montre=()=>self.registration.showNotification('Globetrotters',{body:String(d.b||'').slice(0,200),icon:'icone.png',tag:d.n?'gg-retour-'+d.n:'gg-'+(d.g||'')+(d.t?'-t':''),renotify:true,data:{g:d.g,r:d.r,t:d.t,n:d.n}});
  e.waitUntil(d.t&&!/iPhone|iPad|Macintosh/.test(navigator.userAgent)?self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>L.some(c=>c.focused&&c.url.startsWith(self.registration.scope))?0:montre()):montre())});
self.addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{},u=d.n?'./#retours':'./#p='+encodeURIComponent(d.g||'')+'&r='+(+d.r||0)+(d.t?'&t=1':'');
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async L=>{const c=L.find(c=>c.url.startsWith(self.registration.scope));
    if(c){c.postMessage(d.n?{n:1}:{p:d.g,r:+d.r||0,t:d.t?1:0});try{return await c.focus()}catch{}}return self.clients.openWindow(u)}))});
