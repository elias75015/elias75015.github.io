// Affiche les notifications de fin de tour, même quand le jeu est fermé.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
  e.waitUntil(self.registration.showNotification('Globegrotters',{body:String(d.b||'').slice(0,200),icon:'icone.png',tag:'gg-'+(d.g||''),renotify:true,data:{g:d.g,r:d.r}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{},u='./#p='+encodeURIComponent(d.g||'')+'&r='+(+d.r||0);
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async L=>{const c=L.find(c=>c.url.startsWith(self.registration.scope));
    if(c){c.postMessage({p:d.g,r:+d.r||0});try{return await c.focus()}catch{}}return self.clients.openWindow(u)}))});
