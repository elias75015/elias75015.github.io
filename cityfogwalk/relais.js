// Duel à distance : deux joueurs reliés par des relais MQTT publics, en WebSocket chiffré.
// Les relais sont publics : tout y passe chiffré (AES-GCM). La clé et l'adresse du salon viennent du code, qui n'est jamais envoyé.
// Débit volontairement faible (3 messages par seconde au plus), sur un seul relais dès que l'adversaire y a répondu.
"use strict";
const RELAIS=self.RELAIS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
async function ouvrirRelais(code){
  if(!self.mqtt)await new Promise((ok,non)=>{const s=document.createElement('script');s.src='mqtt.min.js';s.onload=ok;s.onerror=()=>non(Error('script'));document.head.append(s)});
  const enc=new TextEncoder(),hex=b=>[...b].map(v=>v.toString(16).padStart(2,'0')).join(''),alea=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
  const base=await crypto.subtle.importKey('raw',enc.encode('cityfogwalk:'+code),'PBKDF2',false,['deriveBits']);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('cityfogwalk-duel-1'),iterations:150000},base,384));
  const cle=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),sujet='cityfogwalk/1/'+hex(bits.slice(32));
  const moi=alea(8),etat={},pairs=new Map();let n=0,cb=null,perdu=null,sale=false,ferme=false,dernier=0,bon=null,bonT=0,enCours=false;
  const dire=()=>cb&&cb({peers:[{peer:moi,presence:etat,sameTab:true,kind:'viewer'},...[...pairs].map(([peer,p])=>({peer,presence:p.o,sameTab:false,kind:'viewer'}))]});
  async function emettre(o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},cle,enc.encode(JSON.stringify(o)))),m=new Uint8Array(12+c.length);m.set(iv);m.set(c,12);
    const l=bon&&bon.connected&&Date.now()-bonT<5000?[bon]:liens;for(const k of l)if(k.connected)k.publish(sujet,m)}
  const liens=RELAIS.map(u=>{const c=self.mqtt.connect(u,{clientId:'cfw-'+alea(8),clean:true,keepalive:30,connectTimeout:8000,reconnectPeriod:4000});
    c.on('error',()=>{});c.on('connect',()=>c.subscribe(sujet,()=>{sale=true;dernier=0}));
    c.on('message',async(_,brut)=>{if(ferme||brut.length<30||brut.length>4096)return;let m;
      try{const b=new Uint8Array(brut);m=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},cle,b.slice(12))))}catch{return}
      if(!m||typeof m.p!=='string'||m.p===moi||!Number.isInteger(m.n))return;const q=pairs.get(m.p);if(q&&m.n<=q.n)return;
      if(m.fin){if(pairs.delete(m.p))dire();return}
      if(!m.o||typeof m.o!=='object'||!q&&pairs.size>7)return;
      bon=c;bonT=Date.now();pairs.set(m.p,{o:m.o,n:m.n,t:Date.now()});if(!q){sale=true;dernier=0}dire()});
    return c});
  const horloge=setInterval(async()=>{const t=Date.now();let parti=false;for(const[k,p]of pairs)if(t-p.t>12000){pairs.delete(k);parti=true}if(parti)dire();
    if(enCours||t-dernier<(sale?300:2500))return;enCours=true;dernier=t;sale=false;try{await emettre({p:moi,n:++n,o:etat})}finally{enCours=false}},100);
  const fermer=()=>{clearInterval(horloge);liens.forEach(c=>c.end(true))};
  try{await new Promise((ok,non)=>{const t=setTimeout(()=>non(Error('relais')),12000);liens.forEach(c=>c.on('connect',()=>{clearTimeout(t);ok()}))})}catch(e){ferme=true;fermer();throw e}
  return{onPeers(f,e){cb=f;perdu=e;dire()},
    async presence(o){for(const k in o)if(o[k]===null)delete etat[k];else etat[k]=o[k];sale=true},
    async leave(){if(ferme)return;ferme=true;await emettre({p:moi,n:++n,fin:1});setTimeout(fermer,300)}}}
