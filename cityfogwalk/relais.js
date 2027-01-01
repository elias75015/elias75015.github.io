// CityFogWalk. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Salon : jusqu'à cinq joueurs reliés par des relais MQTT publics, en WebSocket chiffré.
// Les relais sont publics : tout y passe chiffré (AES-GCM). La clé et l'adresse du salon viennent du code, qui n'est jamais envoyé.
// Débit volontairement faible (3 messages par seconde au plus par joueur), sur un seul relais dès que tous l'ont en commun.
"use strict";
const RELAIS=self.RELAIS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
async function ouvrirRelais(code,moi){
  if(!self.mqtt)await new Promise((ok,non)=>{const s=document.createElement('script');s.src='mqtt.min.js';s.onload=ok;s.onerror=()=>non(Error('script'));document.head.append(s)});
  const enc=new TextEncoder(),hex=b=>[...b].map(v=>v.toString(16).padStart(2,'0')).join(''),alea=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
  const base=await crypto.subtle.importKey('raw',enc.encode('cityfogwalk:'+code),'PBKDF2',false,['deriveBits']);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('cityfogwalk-salon-1'),iterations:150000},base,384));
  const cle=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),sujet='cityfogwalk/2/'+hex(bits.slice(32));
  const etat={},pairs=new Map(),partis=new Map();let n=Date.now(),cb=null,perdu=null,sale=false,ferme=false,dernier=0,partout=0,battement=Date.now(),enCours=false;
  const dire=()=>cb&&cb({peers:[{peer:moi,presence:etat,sameTab:true,kind:'viewer'},...[...pairs].map(([peer,p])=>({peer,presence:p.o,sameTab:false,kind:'viewer'}))]});
  // r : relais où l'on écoute. On écrit sur le premier que tous partagent, et sur tous les relais au moins toutes les 6 s.
  const ecoute=()=>liens.reduce((r,c,i)=>r|(c.connected&&c.pret?1<<i:0),0);
  async function emettre(o){o.r=ecoute();const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},cle,enc.encode(JSON.stringify(o)))),m=new Uint8Array(12+c.length);m.set(iv);m.set(c,12);
    let c0=o.r;for(const p of pairs.values())c0&=p.r;const t=Date.now(),un=c0&&pairs.size&&!o.fin&&t-partout<6000;if(!un)partout=t;
    for(let i=0;i<liens.length;i++)if(liens[i].connected&&(!un||i===31-Math.clz32(c0&-c0)))liens[i].publish(sujet,m)}
  const liens=RELAIS.map(u=>{const c=self.mqtt.connect(u,{clientId:'cfw-'+alea(8),clean:true,keepalive:30,connectTimeout:8000,reconnectPeriod:4000});
    c.on('error',()=>{});c.on('close',()=>c.pret=false);c.on('connect',()=>c.subscribe(sujet,()=>{c.pret=true;sale=true;dernier=0;partout=0}));
    c.on('message',async(_,brut)=>{if(ferme||brut.length<30||brut.length>4096)return;let m;
      try{const b=new Uint8Array(brut);m=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},cle,b.slice(12))))}catch{return}
      if(!m||typeof m.p!=='string'||m.p===moi||!Number.isInteger(m.n))return;const q=pairs.get(m.p);if(q&&m.n<=q.n||m.n<=partis.get(m.p))return;
      if(m.fin){partis.set(m.p,m.n);if(pairs.delete(m.p))dire();return}
      if(!m.o||typeof m.o!=='object'||!q&&pairs.size>11)return;
      pairs.set(m.p,{o:m.o,n:m.n,t:Date.now(),r:Number.isInteger(m.r)?m.r:7});if(!q){sale=true;dernier=0;partout=0}dire()});
    return c});
  const horloge=setInterval(async()=>{const t=Date.now();let parti=false;
    if(t-battement>3000)for(const p of pairs.values())p.t=t;battement=t; // page restée en veille : on laisse aux autres le temps de se manifester
    for(const[k,p]of pairs)if(t-p.t>12000){pairs.delete(k);parti=true}if(parti)dire();
    if(enCours||t-dernier<(sale?300:2500))return;enCours=true;dernier=t;sale=false;try{await emettre({p:moi,n:++n,o:etat})}finally{enCours=false}},100);
  const fermer=()=>{clearInterval(horloge);liens.forEach(c=>c.end(true))};
  try{await new Promise((ok,non)=>{const t=setTimeout(()=>non(Error('relais')),12000);liens.forEach(c=>c.on('connect',()=>{clearTimeout(t);ok()}))})}catch(e){ferme=true;fermer();throw e}
  return{connecte:()=>!!ecoute(),onPeers(f,e){cb=f;perdu=e;dire()},
    async presence(o){for(const k in o)if(o[k]===null)delete etat[k];else etat[k]=o[k];sale=true},
    async leave(){if(ferme)return;ferme=true;await emettre({p:moi,n:++n,fin:1});setTimeout(fermer,300)}}}
