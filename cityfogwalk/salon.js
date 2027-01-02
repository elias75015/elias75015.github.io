// CityFogWalk. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Salon : de 1 à 5 joueurs reliés par relais.js. La personne qui le crée règle la partie et la lance.
// Elle seule publie l'état commun S ; si elle s'en va, le premier joueur restant prend la suite.
"use strict";
const Salon=(()=>{
const C=()=>self.CFW,el=i=>document.getElementById(i),PLACES=5,L='ABCDEFGHJKMNPQRSTUVWXYZ23456789',NOMSESS='cfw-salon',ATTENTE=5000;
const alea=n=>{let s='';while(s.length<n)for(const v of crypto.getRandomValues(new Uint8Array(16)))if(v<L.length*8&&s.length<n)s+=L[v%L.length];return s};
const beau=c=>c.slice(0,4)+' '+c.slice(4),propre=s=>String(s??'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').trim().slice(0,16);
const num=v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<1e6;
// S : {v version, h créateur, ph 'salon'|'jeu', g numéro de partie, M places, P joueurs de la partie, ville, a, b, o}
let z=null,horloge=0;
const lireSess=()=>{try{return JSON.parse(sessionStorage.getItem(NOMSESS))}catch{return null}};
const ecrireSess=()=>{if(!z)return;const J=C().J;let jeu=z.jeu;if(J&&J.type==='salon'&&J.phase==='jeu'){const p=J.J[0];jeu=z.jeu={g:z.joue,e:p.e,t:p.t,d:p.dist,f:p.trace.map(Math.round),t0:Date.now()-(performance.now()-J.t0),fini:J.fini[0],ab:J.abandon[0],ch:!!p.chaud,on:!!p.chaudOn,ut:p.util||0,so:J.souvenir}}
  try{sessionStorage.setItem(NOMSESS,JSON.stringify({code:z.code,pid:z.pid,dep:z.dep,S:z.S,jeu}))}catch{}};
const valide=s=>s&&typeof s==='object'&&Number.isInteger(s.v)&&typeof s.h==='string'&&(s.ph==='salon'||s.ph==='jeu')&&Number.isInteger(s.g)&&Array.isArray(s.M)&&s.M.length===PLACES&&Array.isArray(s.P)&&s.P.length<=PLACES&&C().fiche(s.ville)&&Number.isInteger(s.a)&&Number.isInteger(s.b)&&s.o&&typeof s.o==='object';
const monNom=()=>propre(C().mem.get('nom',''));
const hote=()=>!!z&&!!z.S&&z.S.h===z.pid;
const dire=o=>z?.room?.presence(o).catch(()=>{});
const pres=pid=>z?.gens.get(pid);
const avDe=pid=>{const a=pid===z.pid?C().avatar:pres(pid)?.av;return Number.isInteger(a)&&a>=0&&a<AVATARS?a:0};
const nomDe=pid=>(pid===z.pid?monNom():propre(pres(pid)?.nom))||(pid!==z.pid&&!pres(pid)?'Joueur':nomAvatar(avDe(pid))); // sans nom : celui de l'avatar
const absent=pid=>!!z&&pid!==z.pid&&!z.gens.has(pid)&&Date.now()-(z.abs.get(pid)??z.debut)>ATTENTE;
const place=()=>z&&z.S?z.S.M.indexOf(z.pid):-1;
function diffuser(){z.S.v++;dire({s:z.S});ecrireSess();suivre()}

async function ouvrir(code,o){
  fermer();const moi=z={code,pid:o.pid||alea(12),dep:o.dep||Date.now(),S:o.S||null,jeu:o.jeu||null,joue:0,gens:new Map(),abs:new Map(),debut:Date.now(),relie:0,room:null,t:0,tour:0,panne:false};
  ecrireSess();montrer();dessiner();horloge=setInterval(tic,500);
  try{const r=await ouvrirRelais(code,moi.pid);if(z!==moi){r.leave();return}
    moi.room=r;moi.debut=Date.now();r.presence({nom:monNom(),av:C().avatar,dep:moi.dep,...(hote()?{s:moi.S}:{})});r.onPeers(c=>{if(z===moi)recevoir(c.peers)});suivre()}
  catch{if(z===moi){moi.panne=true;dessiner()}}}
function fermer(){clearInterval(horloge);const r=z?.room;z=null;r?.leave().catch(()=>{})}
function quitter(){fermer();try{sessionStorage.removeItem(NOMSESS)}catch{}reglagesVers('menu')}

function creer(){const $=C().$,pid=alea(12),M=Array(PLACES).fill(null);M[0]=pid;
  ouvrir(alea(8),{pid,S:{v:1,h:pid,ph:'salon',g:0,M,P:[],ville:C().ville,a:+$('sa').value,b:+$('sb').value,o:C().opts()}})}
function rejoindre(code){ouvrir(code,{})}

function recevoir(l){
  const vus=new Set();for(const p of l)if(!p.sameTab){vus.add(p.peer);z.gens.set(p.peer,p.presence);z.abs.delete(p.peer)}
  for(const k of[...z.gens.keys()])if(!vus.has(k)){z.gens.delete(k);z.abs.set(k,Date.now())}
  for(const[k,q]of z.gens){const s=q.s;if(valide(s)&&s.h===k&&(!z.S||s.v>z.S.v||s.v===z.S.v&&s.h<z.S.h)){const j=hote();z.S=JSON.parse(JSON.stringify(s));if(j)dire({s:null});ecrireSess();suivre()}}
  const J=C().J;if(J&&J.type==='salon')J.J.forEach((p,i)=>{if(i){const q=z.gens.get(p.pid);if(q&&q.g===z.joue)avance(J,p,i,q)}});
  dessiner()}
// position, trace et brouillard levé par un autre joueur
function avance(J,p,i,q){
  p.nom=nomDe(p.pid);p.av=avDe(p.pid);if(num(q.x)&&num(q.y))p.cible={x:q.x,y:q.y};if(num(q.d))p.dist=q.d;p.chaud=q.ch===1;p.perdus=!p.chaud?0:num(q.cp)?Math.max(0,Math.min(100,Math.round(q.cp))):100;
  for(const f of[q.f,q.fo])if(Array.isArray(f)&&Number.isInteger(f[0])&&f[0]>=0&&f[0]<20000)for(let k=1;k+1<f.length&&k<130;k+=2){const n=f[0]+k-1;if(num(f[k])&&num(f[k+1])&&p.trace[n]===undefined){p.trace[n]=f[k];p.trace[n+1]=f[k+1];C().devoiler(f[k],f[k+1])}}
  if(q.st==='fin'&&!J.fini[i]&&num(q.t)&&num(q.d)&&q.d>0)C().arrivee(i,q.d,q.t);if(q.st==='ab'&&!J.abandon[i]){J.abandon[i]=true;if(!J.bout)C().msg(`${p.nom} abandonne.`,4000)}}
function envoyer(t){
  const J=C().J;if(!z||!z.room||!J||J.type!=='salon'||t&&t-z.t<250)return;z.t=t||0;const p=J.J[0],n=p.trace.length,d=Math.max(0,n-60),f=[d,...p.trace.slice(d).map(Math.round)],fi=J.fini[0];
  // un morceau plus ancien de la trace à tour de rôle : qui revient ou a perdu un message retrouve tout
  let fo=null;if(d){z.tour=z.tour>=d?0:z.tour;fo=[z.tour,...p.trace.slice(z.tour,Math.min(d,z.tour+40)).map(Math.round)];if(t&&Date.now()-(z.tt||0)>300){z.tt=Date.now();z.tour+=40}}
  dire({g:z.joue,x:Math.round(p.x),y:Math.round(p.y),d:Math.round(fi?fi.d:p.dist),t:+C().temps(0).toFixed(2),f,fo,ch:p.chaud?1:0,cp:C().perte(p),st:fi?'fin':J.abandon[0]?'ab':'jeu'})}

function tic(){
  if(!z)return;const t=Date.now();if(t-(z.battement||t)>3000){z.debut=t;z.relie=0;for(const k of z.abs.keys())z.abs.set(k,t)}z.battement=t;ecrireSess();
  if(!z.room?.connecte()){z.relie=0;return dessiner()}z.relie=z.relie||t;
  if(z.S){
    if(!hote()){const h=z.S.h;if(absent(h)&&t-z.relie>8000){const ici=z.S.M.filter(p=>p&&(p===z.pid||z.gens.has(p)));if((ici[0]||[z.pid,...z.gens.keys()].sort()[0])===z.pid){z.S.h=z.pid;C().appliquer(z.S.o);C().msg('Vous dirigez maintenant le salon.',4000);diffuser();C().tableau()}}}
    else if(t-z.debut>2500||z.gens.size){let ch=false;const M=z.S.M,jeu=z.S.ph==='jeu';
      M.forEach((p,i)=>{if(p&&absent(p)&&!(jeu&&z.S.P.includes(p))){M[i]=null;ch=true}});
      for(const[k]of[...z.gens].sort((a,b)=>(a[1].dep||0)-(b[1].dep||0)))if(!M.includes(k)){const i=M.indexOf(null);if(i>=0){M[i]=k;ch=true}}
      if(ch)diffuser()}}
  if(z.S&&!(hote()&&z.synchro)&&!C().charge&&(C().ville!==z.S.ville||!C().pret)&&t-(z.essai||0)>5000){z.essai=t;suivre()}
  C().tableau();dessiner()}

// applique l'état commun : ville, départ d'une partie, retour au salon
async function suivre(){
  const moi=z,S=z?.S;if(!S)return dessiner();
  if(z.synchro&&hote()&&S.ph==='salon')return dessiner(); // c'est ici que se choisit la ville, rien à suivre
  if(C().ville!==S.ville||!C().pret){if(!await C().charger(S.ville)||z!==moi||z.S.ville!==S.ville)return;return suivre()}
  const $=C().$;if(G.poi[S.a]&&G.poi[S.b]&&(!hote()||S.ph==='jeu'||!z.synchro)){$('sa').value=S.a;$('sb').value=S.b;if(hote())C().appliquer(S.o)}z.synchro=true;
  if(S.ph==='jeu'&&S.P.includes(z.pid)&&S.g!==z.joue&&G.poi[S.a]&&G.poi[S.b]&&S.a!==S.b){
    z.joue=S.g;const rep=z.jeu&&z.jeu.g===S.g&&Array.isArray(z.jeu.f)?z.jeu:null;z.jeu=null;z.tour=0;
    const js=[z.pid,...S.P.filter(p=>p!==z.pid)].map(p=>({pid:p,nom:nomDe(p),av:avDe(p),coul:C().COULEURS[Math.max(0,S.M.indexOf(p))]}));
    C().nouvelle(S.a,S.b,S.o,'salon',js,rep);C().J.J.forEach((p,i)=>{if(i)p.cible={x:p.x,y:p.y}});envoyer()}
  else if(S.ph==='salon'&&(!el('menu').hidden||C().J)){montrer()}
  dessiner()}
function lancer(){if(!hote()||!C().pret||!C().trajetOk())return;reglage(true);C().mem.set('opts',C().opts());const S=z.S;S.ph='jeu';S.g=Math.max(S.g+1,Date.now());S.P=S.M.filter(p=>p&&(p===z.pid||z.gens.has(p)));diffuser()}
function rouvrir(){if(!hote())return;z.S.ph='salon';z.S.P=[];diffuser()}
// réglages changés par le créateur
function reglage(muet){if(!hote()||!C().pret||z.S.ph!=='salon')return;const $=C().$,S=z.S;S.ville=C().ville;S.a=+$('sa').value;S.b=+$('sb').value;S.o=C().opts();$('strajet').textContent='';if(muet!==true)diffuser()}
function identite(){if(z){dire({nom:monNom(),av:C().avatar});z.vue='';dessiner()}}

// ---------- affichage du salon
const reglagesVers=ou=>{const r=el('reglages'),c=el(ou==='menu'?'plMenu':'plSalon');if(r.parentNode!==c)c.append(r);r.hidden=false};
function montrer(){C().menu();el('menu').hidden=true;el('salon').hidden=false;el('salon').scrollTop=0;if(z)z.vue='';C().peindreAvatar();el('snom').value=C().mem.get('nom','');}
function dessiner(){
  if(!z||el('salon').hidden)return;const S=z.S,h=hote(),k=JSON.stringify([S,[...z.gens].map(([p,q])=>[p,q.nom,q.av]),!!z.room,z.panne,C().ville,C().pret,C().avatar,!S&&Date.now()-z.debut>9000]);if(z.vue===k)return;z.vue=k;
  el('code').textContent=beau(z.code);el('binv').hidden=z.panne;el('sreg').hidden=!S;
  const ma=place(),plein=S&&ma<0&&!S.M.includes(null),jeu=S&&S.ph==='jeu';
  el('stxt').textContent=z.panne?'Le serveur de jeu ne répond pas. Vérifiez la connexion, puis quittez et recommencez.':!z.room?'Connexion au salon…':!S?(Date.now()-z.debut>9000?'Personne ne répond dans ce salon. Vérifiez le code, ou attendez que la personne qui l’a créé revienne.':'Recherche des joueurs…'):plein?'Ce salon est complet : 5 joueurs au plus.':jeu?'Une partie est en cours. Vous jouerez la suivante.':h?'Envoyez l’invitation ou dictez le code. Vous pouvez lancer la partie dès que vous voulez, même en solo.':'Vous êtes dans le salon. La partie commence quand la personne qui l’a créé la lance.';
  const l=el('sgens');l.replaceChildren();
  if(S){S.M.forEach((p,i)=>{if(!p)return;const li=document.createElement('li'),c=document.createElement('canvas'),b=document.createElement('b'),s=document.createElement('span');c.dataset.w=44;c.dataset.h=52;b.textContent=nomDe(p);s.textContent=[p===z.pid?'vous':'',p===S.h?'dirige le salon':'',p!==z.pid&&!z.gens.has(p)?'déconnecté':''].filter(Boolean).join(', ');li.append(c,b,s);l.append(li);C().portrait(c,avDe(p),C().COULEURS[i])});
    const n=S.M.filter(p=>!p).length;if(n){const li=document.createElement('li');li.className='libre';li.textContent=n===1?'1 place libre':n+' places libres';l.append(li)}}
  C().peindreAvatar();
  if(h){reglagesVers('salon');el('sres').hidden=el('stmin').hidden=true}else{el('reglages').hidden=true;el('sres').hidden=el('stmin').hidden=!S;
    if(S){const o=S.o,ok=C().ville===S.ville&&C().pret&&G.poi[S.a]&&G.poi[S.b];el('sres').textContent=`${C().fiche(S.ville)[1]}${ok?` : de ${G.poi[S.a].nom} à ${G.poi[S.b].nom}`:', chargement du plan…'}. Vitesse ${VITESSES[vitesse(o.vit)]}, score au ${{temps:'temps',dist:'plus court'}[o.score]||'temps et à la distance'}, chaud-froid ${{non:'désactivé',lim:'limité',ill:'illimité'}[C().modeChaud(o.chaud)]}.`}}
  el('bstart').hidden=!h||jeu;el('bstart').disabled=!z.room||!C().pret||z.panne;const nb=S?S.M.filter(Boolean).length:1;el('bstart').textContent=nb>1?`Lancer la partie à ${nb}`:'Lancer la partie'}
const lien=()=>location.origin+location.pathname+'#salon-'+z.code;
const lireCode=s=>{const m=/([A-Z2-9]{8})$/.exec(String(s).toUpperCase().replace(/[\s-]/g,''));return m&&[...m[1]].every(c=>L.includes(c))?m[1]:null};
function invitation(){const m=/^#salon-(.+)$/.exec(location.hash);if(/^#duel-/.test(location.hash)){history.replaceState(null,'',location.pathname);el('aide').textContent='Cette invitation vient d’une ancienne version du jeu. Demandez un nouveau lien, ou créez un salon.';return false}
  if(!m)return false;const c=lireCode(m[1]);history.replaceState(null,'',location.pathname);if(!c)return false;if(z&&z.code===c)return true;const s=lireSess();if(s&&s.code===c&&valide(s.S))ouvrir(c,s);else rejoindre(c);return true}
// au chargement : lien d'invitation, ou salon quitté par un simple rechargement de la page
// Rend la ville à charger, '' s'il faut attendre de connaître celle du salon, null sans salon.
function reprendre(){if(!invitation()){const s=lireSess();if(!s||!s.code||!s.pid)return null;if(!valide(s.S))s.S=null;ouvrir(s.code,s)}return z.S?z.S.ville:''}
addEventListener('DOMContentLoaded',()=>{
  addEventListener('hashchange',invitation);addEventListener('pagehide',()=>{ecrireSess();z?.room?.leave().catch(()=>{})});addEventListener('pageshow',e=>{if(e.persisted&&z)location.reload()});
  el('bjoin').onclick=()=>{const c=lireCode(el('ecode').value);if(c)rejoindre(c);else el('aide').textContent='Le code comporte 8 caractères, sans I, L, O, 0 ni 1.'};el('ecode').onkeydown=e=>{if(e.key==='Enter')el('bjoin').click()};
  el('bstart').onclick=lancer;el('bleave').onclick=()=>{quitter();C().menu();C().retour()};
  el('snom').oninput=()=>{C().mem.set('nom',propre(el('snom').value));clearTimeout(el('snom').t);el('snom').t=setTimeout(identite,400)};
  el('binv').onclick=async()=>{const b=el('binv'),url=lien();if(navigator.share){try{await navigator.share({title:'CityFogWalk',text:'Rejoignez mon salon sur CityFogWalk. Code : '+beau(z.code),url});return}catch(x){if(x.name==='AbortError')return}}
    try{await navigator.clipboard.writeText(url);b.textContent='Lien copié';setTimeout(()=>b.textContent='Envoyer l’invitation',2500)}catch{el('stxt').textContent=url}}});
return{creer,rejoindre,quitter,lancer,rouvrir,reglage,identite,hote,place,absent,envoyer,reprendre,get z(){return z}}})();
