// Le jeu (jeu.bin) est chiffré : le mot de passe sert de clé et n'est écrit nulle part ici.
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
  const j=JSON.parse(await new Response(new Blob([clair]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  self.GG_CLES={cle:await cle(bits.slice(32,64)),sujet:'globegrotters/1/'+[...bits.slice(64)].map(x=>x.toString(16).padStart(2,'0')).join('')};
  self.GG_PLATEAU=URL.createObjectURL(new Blob([un64(j.plateau)],{type:'image/webp'}));
  document.querySelector('style').textContent=j.css;document.body.innerHTML=j.corps;
  const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.body.append(s)});
  await script('mqtt.min.js').catch(()=>{});
  for(const t of j.js)await script(URL.createObjectURL(new Blob([t],{type:'text/javascript'})));
  return true}
const vu=lis();if(vu&&vu.length===80){try{if(await ouvre(vu))return;garde(null)}catch{}}
$('porte').hidden=false;$('mdp').focus();
$('porte').addEventListener('submit',async e=>{e.preventDefault();const b=$('porte').querySelector('button');b.disabled=true;$('etat').textContent='';
  try{const bits=await derive($('mdp').value.trim());garde(bits);if(await ouvre(bits))return;garde(null);$('etat').textContent='Mot de passe incorrect.'}
  catch{$('etat').textContent='Le jeu ne se charge pas. Vérifiez la connexion.'}
  b.disabled=false})
})();
