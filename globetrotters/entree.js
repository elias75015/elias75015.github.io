// Globetrotters. Copyright (c) 2022-2026 Elias Couppé. Tous droits réservés. SPDX-License-Identifier: LicenseRef-Proprietary. Licence : LICENSE.txt
// Le jeu (jeu.bin) est chiffré : le mot de passe sert de clé et n'est écrit nulle part ici.
// installation comme application : le navigateur donne la main une seule fois, on la garde pour le bouton du jeu
addEventListener('beforeinstallprompt',e=>{e.preventDefault();self.GG_INSTALL=e;dispatchEvent(new Event('gg-install'))});
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
(async()=>{
const $=i=>document.getElementById(i),te=new TextEncoder(),MEM='gg-cle';
const b64=u=>btoa(String.fromCharCode(...u)),un64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
const lis=()=>{try{const t=localStorage.getItem(MEM);return t&&un64(t)}catch{return null}},garde=v=>{try{v?localStorage.setItem(MEM,b64(v)):localStorage.removeItem(MEM)}catch{}};
async function derive(mot){const k=await crypto.subtle.importKey('raw',te.encode(mot),'PBKDF2',false,['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('globegrotters/1'),iterations:600000},k,640))}
const cle=u=>crypto.subtle.importKey('raw',u,'AES-GCM',false,['encrypt','decrypt']);
let paquet;const charge=()=>paquet||=fetch('jeu.bin',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('reseau');return r.arrayBuffer()}).catch(e=>{paquet=null;throw Error('reseau')});
async function ouvre(bits){const b=new Uint8Array(await charge());let clair;
  try{clair=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await cle(bits.slice(0,32)),b.slice(12))}catch{return false}
  self.GG_LANGUE=langue;const j=JSON.parse(await new Response(new Blob([clair]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  self.GG_CLES={cle:await cle(bits.slice(32,64)),sujet:'globegrotters/1/'+[...bits.slice(64)].map(x=>x.toString(16).padStart(2,'0')).join('')};
  self.GG_PLATEAU=URL.createObjectURL(new Blob([un64(j.plateau)],{type:'image/webp'}));
  document.querySelector('style').textContent=j.css;document.body.innerHTML=j.corps;
  const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.body.append(s)});
  await script('mqtt.min.js').catch(()=>{});
  for(const t of[...j.js.slice(0,3),...(langue==='es'?j.es:[]),...j.js.slice(3)])await script(URL.createObjectURL(new Blob([t],{type:'text/javascript'})));
  return true}
// langue : choisie à l'entrée, retenue sur l'appareil, modifiable ensuite dans le jeu
const TX={fr:['Mot de passe','Entrer','Mot de passe incorrect.','Le jeu ne se charge pas. Vérifiez la connexion.','Tous droits réservés.','Installer sur votre téléphone','Visites comptées de façon anonyme avec GoatCounter, sans cookie.','Les autres jeux d’Elias'],es:['Contraseña','Entrar','Contraseña incorrecta.','El juego no se carga. Comprueba la conexión.','Todos los derechos reservados.','Instalar en tu teléfono','Las visitas se cuentan de forma anónima con GoatCounter, sin cookies.','Los otros juegos de Elias']};
let langue=null;try{langue=localStorage.getItem('gg-langue')}catch{}
const choisie=TX[langue]?langue:null;langue=choisie||(/^(es|ca|gl|eu)/i.test(navigator.language)?'es':'fr');
const retient=()=>{try{localStorage.setItem('gg-langue',langue)}catch{}};
const vu=lis(),connu=vu&&vu.length===80,essai=async()=>{try{if(await ouvre(vu))return true;garde(null)}catch{}return false};
if(connu&&choisie&&await essai())return;
let msg=0,direct=connu&&!choisie; // appareil déjà connu : il ne reste qu'à choisir la langue
const peint=()=>{const t=TX[langue];document.documentElement.lang=langue;$('lib').textContent=t[0];$('entrer').textContent=t[1];$('droits').textContent=t[4];$('inst').textContent=t[5];$('cpt').textContent=t[6];if($('jeux'))$('jeux').textContent=t[7];$('lic').textContent=langue==='es'?'Licencia':'Licence';$('etat').textContent=msg?t[msg]:'';for(const b of document.querySelectorAll('[data-l]'))b.setAttribute('aria-pressed',b.dataset.l===langue&&!direct);$('acces').hidden=direct;$('mdp').required=!direct};
$('pinst').hidden=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
peint();$('porte').hidden=false;if(!direct)$('mdp').focus();
for(const b of document.querySelectorAll('[data-l]'))b.addEventListener('click',async()=>{langue=b.dataset.l;retient();if(direct){if(await essai())return;direct=false}msg=0;peint();$('mdp').focus()});
$('porte').addEventListener('submit',async e=>{e.preventDefault();if(direct)return;const b=$('entrer');b.disabled=true;msg=0;peint();
  try{const bits=await derive($('mdp').value.trim());garde(bits);retient();if(await ouvre(bits))return;garde(null);msg=2}catch{msg=3}
  peint();b.disabled=false})
})();
