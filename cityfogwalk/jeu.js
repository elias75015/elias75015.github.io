// CityFogWalk. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Partie : ville, trajet, commandes, score, affichage. Le salon à plusieurs est dans salon.js.
"use strict";
{
const $=i=>document.getElementById(i),cv=$('c'),x=cv.getContext('2d');
const COULEURS=['#d8322f','#2f7fe0','#f08a1c','#9b4fd0','#16b3a3'],km=m=>m<1000?Math.round(m)+' m':(m/1000).toFixed(2).replace('.',',')+' km',mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
let J=null,peint=-99,W=0,H=0,dpr=1,zoom=1,vueCarte=false,pret=false,fond=new Fond(),hit=[],last=0;
const mem={get(k,d){try{return JSON.parse(localStorage.getItem('cfw-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('cfw-'+k,JSON.stringify(v))}catch{}}};
self.CFW={mem};Succes.lire();Souvenirs.lire();
const radio=n=>document.querySelector(`input[name=${n}]:checked`).value;
// aide chaud-froid : 'non', 'lim' (limitée, d'office) ou 'ill' (illimitée). Avant le 2/1/2027 : vrai ou faux.
const modeChaud=v=>v===false||v==='non'?'non':v==='ill'?'ill':'lim';
const NOTECHAUD={non:'Aucune aide en jeu. Les missions se débloquent.',lim:'Allumez et éteignez l’aide quand vous voulez, pendant un quart du temps minimum du trajet, 10 secondes au moins. Elle coûte peu à peu jusqu’à 100 points. Les missions se débloquent.',ill:'Aide sans limite de durée, pour 100 points. Si vous l’allumez, les missions ne se débloquent pas, sauf celles à cumuler (kilomètres, villes, avatars, séries).'};
const noterChaud=()=>$('nchaud').textContent=NOTECHAUD[radio('chaud')];
const opts=()=>({plaque:$('oplaque').checked,croise:$('ocroise').checked,repere:$('orepere').checked,tour:$('otour').checked,chaud:radio('chaud'),score:radio('score'),vit:+radio('vit')});
const appliquer=o=>{$('oplaque').checked=!!o.plaque;$('ocroise').checked=!!o.croise;$('orepere').checked=!!o.repere;$('otour').checked=o.tour!==false;document.querySelector(`input[name=chaud][value=${modeChaud(o.chaud)}]`).checked=true;noterChaud();const r=document.querySelector(`input[name=score][value="${o.score==='temps'||o.score==='dist'?o.score:'mix'}"]`);r.checked=true;document.querySelector(`input[name=vit][value="${vitesse(o.vit)}"]`).checked=true};
// Anciennes vitesses x1, x1,5 (d'office) et x2 : une seule fois, x1 devient lente et x1,5 passe à normale, la nouvelle vitesse d'office.
{const o=mem.get('opts');if(o&&!mem.get('vitesses')){o.vit=o.vit===1?1.5:2;mem.set('opts',o)}mem.set('vitesses',1);if(o)appliquer(o);noterChaud()}

// ---------- chargement avec progression réelle
async function lire(u,cb){const r=await fetch(u);if(!r.ok)throw Error(u);const rd=r.body.getReader(),l=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;l.push(value);n+=value.length;cb(n)}return JSON.parse(await new Blob(l).text())}
// Une seule ville en mémoire à la fois. `charger` rend vrai quand la ville demandée est prête, faux si une autre a été demandée entre-temps.
let ville=null,demande=0,enCours=null;
const fiche=id=>VILLES.find(v=>v[0]===id),maVille=()=>{const v=mem.get('ville');return fiche(v)&&Succes.villeOuverte(v)?v:'paris'};
let demandee=maVille(); // ville choisie, chargée ou en cours de chargement
function charger(id){
  if(ville===id&&pret&&!enCours)return Promise.resolve(true);if(enCours&&enCours.id===id)return enCours.p;
  const n=++demande,F=fiche(id),base=`data/${id}/`;pret=false;for(const b of['bgo','bmix'])$(b).disabled=true;
  $('charge').hidden=$('bar').hidden=false;$('bar').value=0;$('chtxt').textContent=`Chargement du plan : ${F[1]}…`;demandee=id;$('hville').textContent=$('vnom').textContent=F[1];vignette($('vmini'),id);document.body.dataset.ville=id;habillerPlaque(id);
  const p=(async()=>{try{
    const[g,d]=await Promise.all([lire(base+'plan.json',o=>{if(n===demande){$('bar').value=Math.min(99,o/F[4]/1e4);$('chtxt').textContent=`Chargement du plan : ${F[1]}… ${(o/1e6).toFixed(1).replace('.',',')} Mo`}}),fetch(base+'dalles.json').then(r=>{if(!r.ok)throw 0;return r.json()})]);
    if(n!==demande)return false;
    Dalles.ville(base,d);initGraphe(g);ville=id;enCours=null;pret=true;demo=null;$('charge').hidden=true;for(const b of['bgo','bmix'])$(b).disabled=false;
    const o=G.poi.map((p,i)=>[p.nom,i]).sort((a,b)=>a[0].localeCompare(b[0],'fr'));for(const s of[$('sa'),$('sb')])s.replaceChildren(...o.map(([n,i])=>new Option(n,i)));
    hasard();garder();dispatchEvent(new Event('plan-pret'));return true;
  }catch(e){if(n===demande){enCours=null;$('chtxt').textContent=`Le plan n’a pas pu être chargé. Vérifiez la connexion, puis touchez « ${$('bmix').textContent} ».`;$('bar').hidden=true;$('bmix').disabled=false}return false}})();
  enCours={id,p};return p}
// Appli installée : le plan entier de la ville choisie est gardé pour jouer sans réseau. Un visiteur ne garde que les quartiers traversés.
const garder=()=>{if((matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)&&ville)navigator.serviceWorker?.ready.then(r=>r.active?.postMessage({garder:ville})).catch(()=>{})};
const ecart=(a,b)=>Math.hypot(G.poi[a].x-G.poi[b].x,G.poi[a].y-G.poi[b].y);
function hasard(){let a,b,d,n=0;const N=G.poi.length,avant=$('sa').value+'-'+$('sb').value;do{a=Math.random()*N|0;b=Math.random()*N|0;d=a===b?0:ecart(a,b)}while((d<1500||d>5000||a+'-'+b===avant)&&n++<800||d<500);$('sa').value=a;$('sb').value=b}
$('bmix').onclick=async()=>{if(pret)hasard();else await charger(demandee);Salon.reglage()};
async function choisirVille(id){$('villes').hidden=true;if(!await charger(id))return false;mem.set('ville',id);Salon.reglage();return true}
$('bville').onclick=()=>{$('villes').hidden=false;Succes.villes();$('villes').scrollTop=0};$('bvretour').onclick=()=>{$('villes').hidden=true};
// après un salon joué dans une ville encore secrète, retour à une ville ouverte
const retour=()=>{if(!pret||!Succes.villeOuverte(ville))charger(maVille())};
$('sa').onchange=$('sb').onchange=()=>Salon.reglage();
for(const i of['oplaque','ocroise','orepere','otour'])$(i).addEventListener('change',()=>Salon.reglage());document.querySelectorAll('input[name=score],input[name=vit],input[name=chaud]').forEach(r=>r.addEventListener('change',()=>{noterChaud();Salon.reglage()}));

// ---------- avatar : tiré au sort à la première visite, puis retenu
let avatar=mem.get('avatar',null);const ancien=avatar!==null&&mem.get('succes',null)===null&&!Succes.tout();const avatarValable=()=>Number.isInteger(avatar)&&avatar>=0&&avatar<AVATARS&&Succes.avatarOuvert(avatar>>1);
const tirer=()=>{if(!avatarValable()){avatar=DEPART.avatars[Math.random()*DEPART.avatars.length|0]*2+(Math.random()*2|0);mem.set('avatar',avatar)}};tirer();
const portrait=(c,av,coul,t=0,bouge=false)=>{const d=Math.min(3,devicePixelRatio||1),w=c.clientWidth||+c.dataset.w,h=c.clientHeight||+c.dataset.h;if(c.width!==Math.round(w*d)){c.width=w*d;c.height=h*d}const g=c.getContext('2d'),s=h/(hautAvatar(av)+8)*d;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(s,0,0,s,c.width/2,h*d-8*s);perso(g,0,0,{h:1,bouge},t,coul,'',av)};
$('galerie').append(...METIERS.map((_,k)=>{const b=document.createElement('button'),c=document.createElement('canvas'),n=document.createElement('span');b.type='button';b.append(c,n);b.onclick=()=>{if(Succes.avatarOuvert(k))choisirAvatar(k*2+(radio('genre')==='f'?1:0))};return b}));
function choisirAvatar(a){avatar=a;mem.set('avatar',a);peindreAvatar();Salon.identite()}
const maCouleur=()=>COULEURS[Math.max(0,Salon.place())];
function peindreAvatar(){for(const e of document.querySelectorAll('.avnom'))e.textContent=nomAvatar(avatar);for(const c of document.querySelectorAll('.avpetit'))portrait(c,avatar,maCouleur());
  if($('avatars').hidden)return;const f=radio('genre')==='f'?1:0;[...$('galerie').children].forEach((b,k)=>{const ok=Succes.avatarOuvert(k);b.disabled=!ok;b.style.order=ok?0:1;b.lastChild.textContent=ok?nomAvatar(k*2+f):'Avatar secret';b.setAttribute('aria-pressed',avatar>>1===k);portrait(b.firstChild,k*2+f,maCouleur());if(!ok)masquer(b.firstChild)})}
// avatar secret : sa silhouette noire et un point d'interrogation
function masquer(c){const g=c.getContext('2d'),w=c.width,h=c.height;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#06110e';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';g.font=`700 ${h*.46}px "Barlow Condensed","Arial Narrow",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=h*.06;g.strokeStyle='#06110e';g.strokeText('?',w/2,h*.56);g.fillStyle='#ffc94d';g.fillText('?',w/2,h*.56)}
for(const b of document.querySelectorAll('.bavatar'))b.onclick=()=>{document.querySelector(`input[name=genre][value=${avatar&1?'f':'m'}]`).checked=true;$('avatars').hidden=false;peindreAvatar();$('avatars').scrollTop=0};
document.querySelectorAll('input[name=genre]').forEach(r=>r.onchange=()=>choisirAvatar(avatar>>1<<1|(radio('genre')==='f'?1:0)));
$('bavok').onclick=()=>{$('avatars').hidden=true;peindreAvatar()};
// ---------- succès et déblocages (succes.js)
$('bsucces').onclick=()=>{$('succes').hidden=false;Succes.page();$('succes').scrollTop=0};$('bsretour').onclick=()=>{$('succes').hidden=true};
$('otout').checked=Succes.tout();
$('otout').onchange=async()=>{mem.set('toutouvert',$('otout').checked);tirer();peindreAvatar();Salon.identite();if(!Succes.villeOuverte(demandee)&&await charger(maVille()))Salon.reglage()};
// bouton « Jouer » d'une mission : ville, avatar et trajet sont choisis, puis la partie commence aussitôt
let appel=0;
async function mission(s){const n=++appel,v=Succes.villePour(s);if(!v)return;$('succes').hidden=true;$('menu').scrollTop=0;if(s.av>=0&&avatar>>1!==s.av)choisirAvatar(s.av*2+(avatar&1));
  $('aide').textContent=`${s.nom} : ${Succes.phrase(s)}`;if(!await choisirVille(v)||n!==appel||J||Salon.z)return;
  const o=opts();mem.set('opts',o);Object.assign(o,Succes.reglages(s));o.vit=vitesse(o.vit);const t=Succes.trajetPour(s);if(t){$('sa').value=t[0];$('sb').value=t[1]}else hasard();mode();lancer(+$('sa').value,+$('sb').value,o,s)}
function lancer(a,b,o,s){nouvelle(a,b,o,'solo');if(!s)return;J.mission=s;msg(`${s.nom} : ${Succes.phrase(s,J.vit)}${s.a?'':` Rejoignez : ${J.B.nom}.`} Le chrono part à votre premier pas.`,9000)}
// mission abandonnée : l'itinéraire idéal reste caché, et l'arrivée aussi si elle n'a pas été dévoilée en chemin
const cachee=()=>!!(J.mission&&J.abandon[0]),arriveeCachee=()=>cachee()&&!vu(J.B.x,J.B.y);
function compter(fini){const p=J.J[0],q=J.fini[0],o=J.o;return Succes.trajet({fini,ville,A:J.A.nom,B:J.B.nom,av:p.av>>1,d:q?q.d:p.dist,t:q?.t,s:q?.s,par:J.par,vit:J.vit,o,chaud:!!p.chaud,bloque:bloque(),n:J.J.length,trace:p.trace,souvenir:!!J.souvenir,h:new Date().getHours(),record:J.type==='solo'?mem.get(`rec-${ville}-${J.A.nom}-${J.B.nom}-${o.score}-${J.vit}`,0):0})}
// Temps minimum du trajet choisi : le plus court chemin, marché sans arrêt à la vitesse choisie. Le chemin n'est recalculé que si le trajet change.
const plusCourt=(a,b)=>{const A=G.poi[a],B=G.poi[b];return chemin([[A.s,0]],n=>dansPoly(B.z,G.x[n],G.y[n]))};
let court={},affiche='';
function tempsMini(){
  const a=+$('sa').value,b=+$('sb').value,S=Salon.z?.S,v=S&&!Salon.hote()?vitesse(S.o.vit):+radio('vit');let t='';
  if(pret&&!enCours&&$('sa').value!==''&&G.poi[a]&&G.poi[b]&&a!==b){const k=ville+a+'-'+b;if(court.k!==k)court={k,d:plusCourt(a,b)?.d};if(court.d)t=mmss(Math.ceil(court.d/(V*v)))+'|'+km(court.d)+'|'+v}
  if(t===affiche)return;affiche=t;const[m,d,x]=t.split('|');
  for(const e of document.querySelectorAll('.tmin')){e.replaceChildren();if(t){const g=document.createElement('b'),[mi,se]=m.split(':');g.textContent=(+mi?+mi+' min ':'')+(+mi?se:+se)+' s';e.append('Temps minimum : ',g,` en vitesse ${VITESSES[x]} (${d})`)}}}
function mode(){const m=radio('mode');$('ligne').hidden=m!=='salon';$('bgo').textContent=m==='salon'?'Créer un salon':'Partir';
  $('aide').textContent=m==='salon'?'De 1 à 5 joueurs, chacun sur son écran. Le brouillard levé profite à tous. Créez un salon et envoyez l’invitation, ou entrez le code reçu.':'Glissez le doigt pour marcher, ou touchez un endroit dévoilé pour y aller. Au clavier : flèches ou ZQSD.'}
document.querySelectorAll('input[name=mode]').forEach(r=>r.onchange=mode);mode();
const trajetOk=()=>{if($('sa').value===$('sb').value||ecart(+$('sa').value,+$('sb').value)<500){$('aide').textContent=$('strajet').textContent='Ces deux lieux sont trop proches, choisissez-en un autre.';return false}return true};

// ---------- partie
// js : les joueurs, soi-même en premier [{pid,nom,av,coul}] ; reprise : partie retrouvée après un rechargement de la page
function nouvelle(a,b,o,type,js=[{nom:'',av:avatar,coul:COULEURS[0]}],reprise){
  const A=G.poi[a],B=G.poi[b],r=plusCourt(a,b)||{d:ecart(a,b),l:[]};
  J={a,b,A,B,o,type,par:r.d,ideal:r.l,t0:0,phase:type==='solo'?'attente':'compte',fc:performance.now(),centres:[],mailles:new Set(),cel:new Set(),J:js.map(q=>Object.assign(placer(A.s),q)),fini:js.map(()=>null),abandon:js.map(()=>false),bout:false,tc:0};
  J.vit=vitesse(o.vit);J.J[0].vit=J.vit;devoiler(G.x[A.s],G.y[A.s]);
  if(reprise){const p=J.J[0],q=reprise;if(q.so)J.souvenir=q.so;if(G.e[q.e]){p.e=q.e;p.t=Math.max(0,Math.min(G.e[q.e].len,q.t));p.dist=q.d;p.trace=q.f;for(let i=0;i<q.f.length;i+=2)devoiler(q.f[i],q.f[i+1]);maj(p)}J.J[0].chaud=!!q.ch;J.J[0].chaudOn=!!q.on;J.J[0].util=+q.ut||0;J.phase='jeu';J.t0=performance.now()-(Date.now()-q.t0)}
  for(const p of J.J)p.cam={x:p.x,y:p.y};
  J.chaud=modeChaud(o.chaud);J.budget=Math.max(MINI,PART*J.par/(V*J.vit));J.portee=porteeVille(B);habillerChaud();
  zoom=1;vueCarte=false;for(const i of['menu','fin','salon','avatars','succes','villes','souvenirs','fiche','spris'])$(i).hidden=true;$('hud').hidden=false;
  $('compte').textContent='';msg(type==='solo'?`Rejoignez : ${B.nom}. Le chrono part à votre premier pas.`:'',6000);taille();
  if(reprise?.fini){J.fini[0]=reprise.fini;bilan()}else if(reprise?.ab){J.abandon[0]=true;bilan()}}
function devoiler(X,Y){J.centres.push({x:X,y:Y});for(let i=Math.floor((X-150)/1000);i<=(X+150)/1000;i++)for(let j=Math.floor((Y-150)/1000);j<=(Y+150)/1000;j++)J.cel.add(i+'_'+j)}
const vu=(X,Y)=>J.centres.some(c=>(c.x-X)**2+(c.y-Y)**2<140*140);
const temps=i=>J.fini[i]?J.fini[i].t:J.t0?(performance.now()-J.t0)/1000:0;
// 1000 points = le plus court chemin, sans hésiter (25 % de marge sur le temps)
function points(d,t,perdus=0){const rd=Math.min(1,J.par/Math.max(d,1)),rt=Math.min(1,J.par/(V*J.vit)*1.25/Math.max(t,.1)),s=J.o.score;return Math.max(0,Math.round(1000*(s==='temps'?rt:s==='dist'?rd:(rd+rt)/2))-perdus)}
let tm=0;function msg(s,ms=3500){$('msg').textContent=s;clearTimeout(tm);if(s)tm=setTimeout(()=>$('msg').textContent='',ms)}
function arrivee(i,d,t){if(J.fini[i])return;J.fini[i]={d,t,s:points(d,t,perte(J.J[i]))};J.J[i].inp=null;J.J[i].auto=null;
  if(i===0){J.gains=compter(true);bilan();if(J.type==='salon')Salon.envoyer()}else if(!J.bout)msg(`${J.J[i].nom} est arrivé !`.replace(' est arrivé !',J.J[i].av&1?' est arrivée !':' est arrivé !'),5000);tableau()}
// l'état d'un joueur : arrivé, abandon, parti (plus de nouvelles), en route
const etatJ=i=>J.fini[i]?'arrivé':J.abandon[i]?'abandon':i&&Salon.absent(J.J[i].pid)?'parti':'route';
const tousFinis=()=>J.J.every((_,i)=>etatJ(i)!=='route');
// panneau final réduit à son titre, pour laisser la place à la carte
function plier(r){$('fin').firstElementChild.classList.toggle('reduit',r);$('fplier').setAttribute('aria-expanded',!r);$('fplier').setAttribute('aria-label',r?'Rouvrir le panneau':'Réduire le panneau')}
$('fplier').onclick=()=>plier($('fplier').getAttribute('aria-expanded')==='true');
function bilan(){if(J.bout)return;J.bout=true;vueCarte=true;$('hud').hidden=true;$('fin').hidden=false;plier(false);tableau();Succes.annoncer(J.gains,$('fsucces'));Souvenirs.annoncer(J,ville)}
function tableau(){
  if(!J||!J.bout)return;const f=J.fini,seul=J.J.length===1,tb=$('ftab');
  const cle=J.J.map((_,i)=>etatJ(i)+(f[i]?.s??'')).join()+Salon.hote();if(J.cle===cle)return;J.cle=cle;
  tb.replaceChildren();const lig=(c,coul,th)=>{const r=tb.insertRow();c.forEach((v,i)=>{const e=document.createElement(i&&!th?'td':'th');if(i===0&&coul){const s=document.createElement('i');s.className='rond';s.style.background=coul;e.append(s)}e.append(v);r.append(e)})};
  const q=f[0];$('pts').hidden=!q||!seul;if(q)$('pts').textContent=q.s+' pts';
  if(seul){$('ftitre').textContent=q?`Arrivé : ${J.B.nom}`:J.mission?'Mission abandonnée':'Partie abandonnée';
    if(q){const k=`rec-${ville}-${J.A.nom}-${J.B.nom}-${J.o.score}-${J.vit}`,r=mem.get(k,0);if(q.s>r)mem.set(k,q.s);lig(['Temps',mmss(q.t)]);lig(['Distance parcourue',km(q.d)]);lig(['Plus court chemin',km(J.par)]);if(J.J[0].chaud)lig(['Aide chaud-froid',`−${perte(J.J[0])} pts`]);lig(['Votre record',Math.max(r,q.s)+' pts']);
      // mission rejouée ou manquée : le dire ici, une mission gagnée a déjà son annonce
      const s=J.mission;if(s&&J.gains&&!J.gains.s.includes(s)){const ok=J.gains.ok.includes(s.id),m=Succes.meilleur(s);lig([`Mission « ${s.nom} »`,J.gains.bloque?'non comptée':ok?Succes.E.f[s.id]?'réussie':'une étape de plus':'pas réussie']);if(m)lig(['Meilleur score de la mission',m+' pts'])}}
    else{lig(['Distance parcourue',km(J.J[0].dist)]);if(!cachee())lig(['Plus court chemin',km(J.par)])}
    const et=Succes.etapes(J);if(et)lig(['Étapes validées',et])}
  else{const l=J.J.map((p,i)=>({p,i,q:f[i],e:etatJ(i)})).sort((a,b)=>(b.q?b.q.s:-1)-(a.q?a.q.s:-1)||(a.q&&b.q?a.q.t-b.q.t:0)),reste=l.filter(z=>z.e==='route').length;
    const t=l[0].q,ex=l.filter(z=>z.q&&z.q.s===t?.s&&z.q.t===t.t);
    $('ftitre').textContent=reste?(reste===1?'Encore un joueur en route':`Encore ${reste} joueurs en route`):!t?'Personne n’est arrivé':ex.length>1?'Égalité en tête !':l[0].i===0?'Vous gagnez !':`${l[0].p.nom} gagne`;
    lig(['Joueur','Score','Temps','Distance'],null,true);for(const z of l)lig([z.i?z.p.nom:z.p.nom+' (vous)',...(z.q?[z.q.s,mmss(z.q.t),km(z.q.d)]:[{abandon:'abandon',parti:'parti',route:'en route'}[z.e],'–','–'])],z.p.coul);
    lig(['Plus court chemin','','',km(J.par)]);const c=l.filter(z=>z.q&&z.p.chaud).map(z=>`${z.i?z.p.nom:'vous'} −${perte(z.p)} pts`);if(c.length){lig([`Aide chaud-froid : ${c.join(', ')}`]);tb.rows[tb.rows.length-1].cells[0].colSpan=4}}
  $('fnote').textContent=cachee()?'L’itinéraire idéal reste caché'+(arriveeCachee()?', l’arrivée aussi':'')+'. À vous de trouver !':J.type==='salon'&&!Salon.hote()?'La personne qui a créé le salon ouvre la partie suivante.':seul?'Sur la carte : votre trace en couleur, le plus court chemin en pointillés dorés.':'Sur la carte : les traces de chacun, le plus court chemin en pointillés dorés.';
  if(q&&bloque())$('fnote').textContent='Chaud-froid illimité allumé : ce trajet ne compte que pour les missions à cumuler. '+$('fnote').textContent;
  $('bre').hidden=J.type==='salon'&&!Salon.hote();$('bre').textContent=J.type==='salon'?(tousFinis()?'Nouvelle partie':'Arrêter pour tous'):cachee()?'Réessayer':'Rejouer ce trajet';$('bmenu').textContent=J.type==='salon'?'Quitter le salon':'Nouveau trajet'}
$('bgo').onclick=()=>{if(!pret||!trajetOk())return;const o=opts();mem.set('opts',o);if(radio('mode')==='salon')Salon.creer();else nouvelle(+$('sa').value,+$('sb').value,o,'solo')};
// ---------- aide chaud-froid. Illimitée : le premier allumage coûte COUT points et bloque les missions, sauf celles à cumuler.
// Limitée : PART du temps minimum du trajet, MINI secondes au moins, en autant de fois que l'on veut ; les points partent à mesure, COUT quand tout est utilisé.
// p.chaud : allumée au moins une fois (compte comme une aide pour « À l'aveugle ») ; p.chaudOn : allumée en ce moment ; p.util : secondes utilisées ; p.perdus : points perdus par un autre joueur, reçus par le salon
const COUT=100,PART=.25,MINI=10,perte=p=>p.perdus??(!p.chaud?0:J.chaud==='ill'?COUT:Math.min(COUT,Math.ceil(COUT*(p.util||0)/J.budget)));
const bloque=()=>J.chaud==='ill'&&!!J.J[0].chaud,reste=p=>Math.max(0,J.budget-(p.util||0));
const PALETTE=[[0,91,63,214],[.12,47,91,234],[.26,30,149,240],[.4,24,195,214],[.52,47,207,138],[.63,166,217,58],[.74,255,210,46],[.85,255,143,31],[.94,247,64,29],[1,212,0,42]]; // du plus froid au plus chaud
const teinte=c=>{let i=1;while(i<PALETTE.length-1&&c>PALETTE[i][0])i++;const a=PALETTE[i-1],b=PALETTE[i],f=(c-a[0])/(b[0]-a[0]);return`rgb(${[1,2,3].map(k=>Math.round(a[k]+(b[k]-a[k])*f)).join()})`};
$('hud').style.setProperty('--palette',`linear-gradient(90deg,${PALETTE.map(([q,...c])=>`rgb(${c}) ${q*100}%`).join()})`);
// distance à la zone d'arrivée, à vol d'oiseau
function versZone({z},X,Y){if(dansPoly(z,X,Y))return 0;let m=1e18;for(let i=0,n=z.length,j=n-2;i<n;j=i,i+=2){const a=z[j],b=z[j+1],u=z[i]-a,v=z[i+1]-b,f=Math.max(0,Math.min(1,((X-a)*u+(Y-b)*v)/(u*u+v*v||1)));m=Math.min(m,(a+u*f-X)**2+(b+v*f-Y)**2)}return Math.sqrt(m)}
// échelle de la ville : distance entre l'arrivée et ses quartiers les plus éloignés (98 % des carrefours sont plus près)
function porteeVille(B){const l=[];for(let n=0;n<G.n;n+=7)l.push(Math.hypot(G.x[n]-B.x,G.y[n]-B.y));l.sort((a,b)=>a-b);return Math.max(500,l[l.length*.98|0])}
// 0 au plus loin, 1 à l'arrivée ; la racine rend la couleur plus sensible à l'approche
const chaleur=p=>1-Math.sqrt(Math.min(1,versZone(J.B,p.x,p.y)/J.portee));
function habillerChaud(){const p=J.J[0],b=$('bchaud'),on=!!p.chaudOn,lim=J.chaud==='lim';p.ct=-1;p.cs=-1;b.hidden=J.chaud==='non';b.disabled=lim&&!reste(p);const c=$('hud').classList;c.toggle('chaud',on);c.toggle('lim',lim);b.setAttribute('aria-pressed',on);
  b.querySelector('small').hidden=!lim&&!!p.chaud;if(!lim)b.querySelector('small').textContent='−'+COUT;b.setAttribute('aria-label',lim?'Aide chaud-froid, durée limitée':p.chaud?'Aide chaud-froid':`Aide chaud-froid, coûte ${COUT} points et bloque les missions`);chauffer(p,0)}
function chauffer(p,dt){const s=$('hud').style;
  if(J.chaud==='lim'){if(p.chaudOn){p.util=Math.min(J.budget,(p.util||0)+dt);if(!reste(p)){p.chaudOn=false;habillerChaud();msg(`Chaud-froid épuisé, −${COUT} points.`,4000);return}}
    if(p.cs!==p.util){p.cs=p.util;s.setProperty('--cr',reste(p)/J.budget);const r=Math.ceil(reste(p))+' s';if($('creste').textContent!==r)$('creste').textContent=$('bchaud').querySelector('small').textContent=r}}
  if(!p.chaudOn)return;const c=chaleur(p);if(Math.abs(c-p.ct)<.0008)return;p.ct=c;s.setProperty('--ch',teinte(c));s.setProperty('--cp',c)}
$('bchaud').onclick=()=>{if(!J||J.bout)return;const p=J.J[0],neuf=!p.chaud,lim=J.chaud==='lim';if(J.chaud==='non'||lim&&!reste(p))return;
  if(neuf&&!lim&&!confirmer(null,`Touchez encore pour allumer le chaud-froid : −${COUT} points, et les missions ne se débloqueront pas.`))return;
  p.chaud=true;p.chaudOn=!p.chaudOn;habillerChaud();if(neuf)msg(lim?'Rouge : vous brûlez. Bleu : vous êtes loin. Chaque seconde coûte des points, éteignez dès que possible.':`Chaud-froid allumé, −${COUT} points. Rouge : vous brûlez. Bleu : vous êtes loin.`,5000)};
const sur={t:0,m:''};const confirmer=(b,t)=>{if(sur.m===t&&Date.now()-sur.t<3000){sur.t=0;return true}sur.t=Date.now();sur.m=t;if(b){const a=b.textContent;b.textContent=t;setTimeout(()=>{if(b.textContent===t)b.textContent=a},3000)}else msg(t,3000);return false};
$('bre').onclick=()=>{if(J.type==='salon'){if(tousFinis()||confirmer($('bre'),'Touchez encore pour arrêter'))Salon.rouvrir()}else lancer(J.a,J.b,J.o,J.mission)};
const menu=()=>{J=null;$('fin').hidden=$('salon').hidden=$('hud').hidden=true;$('menu').hidden=false;$('menu').scrollTop=0;peindreAvatar();Succes.resume();Souvenirs.resume()};
$('bmenu').onclick=()=>{if(J.type==='salon')Salon.quitter();menu();if(pret)hasard();retour()};
$('bquit').onclick=()=>{if(!confirmer(null,'Touchez encore « Fin » pour arrêter la partie.'))return;J.abandon[0]=true;J.gains=compter(false);bilan();if(J.type==='salon')Salon.envoyer()};
$('bcarte').onclick=()=>vueCarte=!vueCarte;$('bplus').onclick=()=>{vueCarte=false;zoom=Math.min(2.2,zoom*1.3)};$('bmoins').onclick=()=>{zoom=Math.max(.4,zoom/1.3)};
cv.addEventListener('wheel',e=>{e.preventDefault();if(J?.bout)return cadrer(e.clientX,e.clientY,e.clientX,e.clientY,Math.exp(-e.deltaY/400));zoom=Math.max(.4,Math.min(2.2,zoom*Math.exp(-e.deltaY/600)))},{passive:false});

// ---------- commandes
const doigts=new Map(),touches=new Set();
cv.addEventListener('pointerdown',e=>{if(!J||J.bout)return;cv.setPointerCapture?.(e.pointerId);if(doigts.size)return;doigts.set(e.pointerId,{x:e.clientX,y:e.clientY,X:e.clientX,Y:e.clientY,g:false})});
cv.addEventListener('pointermove',e=>{const d=doigts.get(e.pointerId);if(!d)return;d.X=e.clientX;d.Y=e.clientY;const l=Math.hypot(d.X-d.x,d.Y-d.y);if(l>14)d.g=true;if(l>70){d.x=d.X-(d.X-d.x)/l*70;d.y=d.Y-(d.Y-d.y)/l*70}});
const lache=(e,tap)=>{const d=doigts.get(e.pointerId);doigts.delete(e.pointerId);if(tap&&d&&!d.g&&J&&!J.bout&&jouable(0))toucher(d)};
cv.addEventListener('pointerup',e=>lache(e,true));cv.addEventListener('pointercancel',e=>lache(e,false));
const jouable=i=>(J.phase==='jeu'||J.phase==='attente')&&!J.fini[i]&&!J.abandon[i];
function toucher(d){const p=J.J[0],y=d.Y,b=hit.find(q=>d.X>=q.x-6&&d.X<=q.x+q.w+6&&y>=q.y-8&&y<=q.y+q.h+8),c=p.vue;if(!c)return;
  if(b){if(allerA(p,b.v.x,b.v.y,vu))prolonger(p,b.v.i);partir();return}
  const X=c.x+(d.X-W/2)/c.s,Y=c.y+(y-H/2)/c.s;if(vu(X,Y)&&allerA(p,X,Y,vu))partir();else msg('Touchez un endroit déjà dévoilé.',1800)}
const partir=()=>{if(J.phase==='attente'){J.phase='jeu';J.t0=performance.now();msg('')}};
const DIR={KeyW:[0,-1],KeyA:[-1,0],KeyS:[0,1],KeyD:[1,0],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowRight:[1,0]};
addEventListener('keydown',e=>{if(DIR[e.code]&&J&&!J.bout){touches.add(e.code);e.preventDefault()}});addEventListener('keyup',e=>touches.delete(e.code));addEventListener('blur',()=>{touches.clear();doigts.clear()});
function lireCommandes(){let dx=0,dy=0;
  for(const k of touches){dx+=DIR[k][0];dy+=DIR[k][1]}
  for(const d of doigts.values())if(d.g){dx=d.X-d.x;dy=d.Y-d.y}
  const l=Math.hypot(dx,dy);J.J[0].inp=l>.01&&jouable(0)?[dx/l,dy/l]:null;if(J.J[0].inp)partir()}

// ---------- carte de l'écran final : un doigt déplace, deux doigts ou un double toucher zooment
// J.cf : cadrage choisi {x,y,s} ; absent, tout le trajet est montré. J.cadre : zone et échelle de ce cadrage d'ensemble.
const pince=new Map();let tape=null;
const basFin=()=>$('fin').firstElementChild.offsetHeight+36;
// le point de la carte sous (X0,Y0) passe sous (X1,Y1), l'échelle est multipliée par k
function cadrer(X0,Y0,X1,Y1,k){const c=J.cf||J.J[0].vue,z=J.cadre;if(!c||!z)return;
  const s=Math.max(z.s*.7,Math.min(4,c.s*k)),bas=basFin(),borne=(v,a,b)=>Math.max(a,Math.min(b,v));
  // le milieu de la partie visible reste sur la zone du trajet
  J.cf={s,x:borne(c.x+(X0-W/2)/c.s-(X1-W/2)/s,z.a,z.c),y:borne(c.y+(Y0-H/2)/c.s-(Y1-H/2)/s-bas/2/s,z.b,z.d)+bas/2/s}}
const centrer=k=>{const Y=(H-basFin())/2;cadrer(W/2,Y,W/2,Y,k)};
$('fplus').onclick=()=>centrer(1.6);$('fmoins').onclick=()=>centrer(1/1.6);$('ftout').onclick=()=>{J.cf=null};
const milieu=()=>{const l=[...pince.values()],[a,b=a]=l;return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,e:Math.hypot(a.x-b.x,a.y-b.y)}};
cv.addEventListener('pointerdown',e=>{if(!J?.bout||pince.size>1||e.button)return;cv.setPointerCapture?.(e.pointerId);if(J.cf&&!pince.size)J.cf={...J.J[0].vue};
  pince.set(e.pointerId,{x:e.clientX,y:e.clientY,g:false});if(pince.size>1)for(const d of pince.values())d.g=true});
cv.addEventListener('pointermove',e=>{const d=pince.get(e.pointerId);if(!d||!J?.bout)return;
  if(!d.g){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;d.g=true;d.x=e.clientX;d.y=e.clientY;return}
  const a=milieu();d.x=e.clientX;d.y=e.clientY;const b=milieu();cadrer(a.x,a.y,b.x,b.y,a.e>10&&b.e>10?b.e/a.e:1)});
cv.addEventListener('pointerup',e=>{const d=pince.get(e.pointerId);pince.delete(e.pointerId);if(!d||d.g||!J?.bout)return;
  const t=performance.now();if(tape&&t-tape.t<350&&Math.hypot(tape.x-d.x,tape.y-d.y)<40){tape=null;cadrer(d.x,d.y,d.x,d.y,2)}else tape={t,x:d.x,y:d.y}});
cv.addEventListener('pointercancel',e=>pince.delete(e.pointerId));addEventListener('blur',()=>pince.clear());

// ---------- boucle
function taille(){W=innerWidth;H=innerHeight;dpr=Math.min(2.5,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;peint=-99}
addEventListener('resize',taille);taille();
function simuler(dt,t){
  if(J.phase==='compte'){const r=3-(t-J.fc)/1000;$('compte').textContent=r>0?Math.ceil(r):'';if(r<=0){J.phase='jeu';J.t0=t;msg(`Rejoignez : ${J.B.nom}`,4000)}}
  if(!J.bout)lireCommandes();
  J.J.forEach((p,i)=>{
    if(p.cible){const d=Math.hypot(p.cible.x-p.x,p.cible.y-p.y);p.bouge=d>1.5;if(d>200){p.x=p.cible.x;p.y=p.cible.y}else if(d>.1){const m=Math.min(d,Math.max(V*J.vit,d*4)*dt);if(Math.abs(p.cible.x-p.x)>1)p.h=Math.sign(p.cible.x-p.x);p.x+=(p.cible.x-p.x)/d*m;p.y+=(p.cible.y-p.y)/d*m}return}
    if(i||J.bout||!jouable(0)){p.bouge=false;return}
    avancer(p,dt);Souvenirs.passer(J,ville,p);const T=p.trace,n=T.length;
    if(!n||Math.hypot(T[n-2]-p.x,T[n-1]-p.y)>18){T.push(p.x,p.y);devoiler(p.x,p.y)}
    Succes.suivre(J,ville,T);if(dansPoly(J.B.z,p.x,p.y)){T.push(p.x,p.y);Succes.suivre(J,ville,T);arrivee(i,p.dist,temps(i))}});
  if(J.type==='salon'){Salon.envoyer(t);tableau()}}
function plaque(p){const e=G.e[p.e],nom=J.o.plaque?lieu(e)||'Passage sans nom':'',k=nom+e.a,el=$('pl0');if(p.pk===k)return;p.pk=k;el.hidden=!nom;if(!nom)return;
  const[s,b,z]=el.children;const ar=/^(\d+)(er|e) arrondissement$/.exec(G.names[e.a]);if(ar)s.innerHTML=`${ar[1]}<sup>${ar[2]}</sup> Arr${ville==='marseille'?'d':''}<sup>t</sup>`;else s.textContent=G.names[e.a]||fiche(ville)[1];
  if(PLAQUES[ville]?.k){b.innerHTML=LETTRES(nom);b.setAttribute('aria-label',nom)}else{b.textContent=nom;b.removeAttribute('aria-label')}z.textContent=e.nm&&e.z&&e.z!==e.nm?G.names[e.z]:'';el.classList.remove('neuf');void el.offsetWidth;el.classList.add('neuf')}
// itinéraire de chaque joueur, décalé de côté pour que des tracés communs restent tous visibles
function traces(px,py){const N=J.J.length;J.J.forEach((q,k)=>{const l=[],Z=q.trace;for(let n=0;n<Z.length;n+=2)if(Z[n]!==undefined){const X=px(Z[n]),Y=py(Z[n+1]),d=l[l.length-1];if(!d||Math.hypot(d[0]-X,d[1]-Y)>3)l.push([X,Y])}
  const o=(k-(N-1)/2)*4;x.lineJoin='round';x.beginPath();l.forEach(([X,Y],i)=>{const a=l[Math.max(0,i-2)],b=l[Math.min(l.length-1,i+2)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;x.lineTo(X-dy/m*o,Y+dx/m*o)});
  x.strokeStyle='#0d2a25a0';x.lineWidth=N>1?5:6;x.stroke();x.strokeStyle=q.coul;x.lineWidth=N>1?3.2:4;x.stroke()})}
// étape de mission validée : pastille cochée au-dessus du lieu, avec son nom s'il n'est pas déjà écrit, et un anneau qui s'élargit sur le moment
function coche({m,t},X,Y,s,dans){const r=s>.45?13:9,y=Y-(s>.45?20:9);if(dans(X,Y)){if(s>.45&&m!==J.A&&m!==J.B&&!(vu(m.x,m.y)&&(G.poi.includes(m)?J.o.repere:J.o.tour!==false)))repere(x,m.nom,X,Y,false);
  const a=(performance.now()-t)/1100;if(a<1&&!calme){x.strokeStyle=`rgba(121,230,168,${1-a})`;x.lineWidth=5;x.beginPath();x.arc(X,y,r+a*60,0,7);x.stroke()}
  x.fillStyle='#1f9d5c';x.strokeStyle='#fff';x.lineWidth=2.5;x.beginPath();x.arc(X,y,r,0,7);x.fill();x.stroke();x.lineJoin=x.lineCap='round';x.lineWidth=r*.24;x.beginPath();x.moveTo(X-r*.45,y+r*.02);x.lineTo(X-r*.1,y+r*.38);x.lineTo(X+r*.48,y-r*.36);x.stroke();x.lineCap='butt'}
  return{x:X-r,y:y-r,w:2*r,h:2*r}}
function info(p){$('in0').textContent=`Vers ${J.B.nom}   ${mmss(temps(0))}   ${km(p.dist)}`}
function vue(h,t,dt){
  const p=J.J[0],bas=J.bout?basFin():0,cache=J.bout&&cachee(),sansB=J.bout&&arriveeCachee();let cx=p.x,cy=p.y,s=Math.max(.8,Math.min(2.4,Math.min(W,h)/320))*zoom;
  if(vueCarte){let a=1e9,b=1e9,c=-1e9,d=-1e9;const pr=J.bout?[J.A,...(sansB?[]:[J.B]),...J.centres]:J.centres;for(const q of pr){a=Math.min(a,q.x);b=Math.min(b,q.y);c=Math.max(c,q.x);d=Math.max(d,q.y)}
    const hh=Math.max(120,h-bas-(J.bout?20:130));s=J.bout?Math.min((W-180)/(c-a+60),(hh-90)/(d-b+60),s):Math.min(W/(c-a+360),hh/(d-b+360),s);cx=(a+c)/2;cy=(b+d)/2+(J.bout?bas/2:-35)/s;
    if(J.bout){J.cadre={a,b,c,d,s};cx+=25/s; /* place des boutons de zoom, à droite */if(J.cf)({x:cx,y:cy,s}=J.cf);$('ftout').hidden=!J.cf}}
  const c=p.cam,f=J.bout&&pince.size&&J.cf?1:1-Math.exp(-dt*(vueCarte!==c.vc&&(c.vc=vueCarte,c.tr=t+700)||t<c.tr?7:14));c.s=c.s?c.s*Math.pow(s/c.s,f):s;if(Math.abs(c.s/s-1)<.004)c.s=s;c.x+=(cx-c.x)*f;c.y+=(cy-c.y)*f;cx=c.x;cy=c.y;s=c.s;p.vue={x:cx,y:cy,s};
  x.save();x.setTransform(dpr,0,0,dpr,0,0);
  const T=t/1000,px=X=>W/2+(X-cx)*s,py=Y=>h/2+(Y-cy)*s,dans=(X,Y)=>X>-60&&Y>-60&&X<W+60&&Y<h+60;
  fond.dessiner(x,cx,cy,W,h,s,dpr,J.bout&&!cache?()=>true:(a,b)=>J.cel.has(a+'_'+b),J.bout&&pince.size>1);
  const noms=[]; // boîtes des noms déjà écrits : un point touristique n'affiche le sien que s'il reste de la place
  if(J.o.repere&&s>.45){for(const m of G.metro){const X=px(m.x),Y=py(m.y);if(dans(X,Y)&&vu(m.x,m.y))noms.push(repere(x,m.nom,X,Y,true))}
    for(const m of G.poi){const X=px(m.x),Y=py(m.y);if(m!==J.A&&m!==J.B&&dans(X,Y)&&vu(m.x,m.y))noms.push(repere(x,m.nom,X,Y,false))}}
  if(J.o.tour!==false&&s>.45)touristiques(x,G.sites.filter(m=>dans(px(m.x),py(m.y))&&vu(m.x,m.y)),px,py,noms);
  if(!sansB&&(J.bout||Math.hypot(J.B.x-p.x,J.B.y-p.y)<1500)&&s>.12)ligneArrivee(x,J.B.z,px,py);
  brouillard(x,J.centres,cx,cy,W,Math.ceil(h),s,T,J.bout&&!cache?.6:1);
  if(vueCarte&&!J.bout||J.bout&&J.J.length===1)traces(px,py);
  if(J.bout&&!cache){x.strokeStyle='#ffc94d';x.lineWidth=J.J.length>1?9:3;x.setLineDash(J.J.length>1?[3,7]:[7,6]);x.beginPath();for(const[ei,sg]of J.ideal){const P=G.e[ei].p,n=P.length/2;for(let k=0;k<n;k++){const m=sg>0?k:n-1-k;x.lineTo(px(P[2*m]),py(P[2*m+1]))}}x.stroke();x.setLineDash([])}
  if(J.bout&&J.J.length>1)traces(px,py);
  for(const[q,rgb]of[[J.A,'191,243,224'],[J.B,'255,201,77']]){if(q===J.B&&sansB)continue;const d=J.bout?0:Math.hypot(q.x-p.x,q.y-p.y),X=px(q.x),Y=py(q.y);lumiere(x,X,Y,d,T,rgb);if(J.bout||d<PORTEE&&vu(q.x,q.y)){x.font='700 14px "Barlow Condensed",sans-serif';const m=x.measureText(q.nom).width/2+6;repere(x,q.nom,J.bout?Math.max(Math.min(X,0)+m,Math.min(Math.max(X,W-60)-m,X)):X,Y+18,false)}}
  const ets=(J.et?.l||[]).map(z=>coche(z,px(z.m.x),py(z.m.y),s,dans));
  hit=[];const so=Souvenirs.dessiner(x,J,ville,p,px,py,vu,calme?0:T,vueCarte);
  if(!J.bout){
    if(J.o.croise&&!vueCarte){if(t-(p.tc||0)>120){p.tc=t;p.cr=croisees(p,38)}const haut=$('v0').offsetHeight,pl=[{x:px(p.x)-13,y:py(p.y)-48,w:26,h:52},...(so?[so]:[]),...ets];
      for(const v of p.cr||[]){const X=px(v.x)+Math.cos(v.ang)*34,Y=py(v.y)+Math.sin(v.ang)*22,b=plaquette(x,v.nom,X,Y,pl,W,h,haut,ville);b.v=v;hit.push(b)}}
    if(p.auto&&p.auto.length){const a=p.auto[p.auto.length-1],q=ptAt(G.e[a.e],a.a);x.strokeStyle=p.coul;x.lineWidth=3;x.beginPath();x.arc(px(q.x),py(q.y),7+2*Math.sin(T*6),0,7);x.stroke()}
    [...J.J].sort((a,b)=>a===p?1:b===p?-1:a.y-b.y).forEach(q=>perso(x,px(q.x),py(q.y),q,T,q.coul,q===p?'':q.nom,q.av));
    for(const d of doigts.values())if(d.g){x.fillStyle='#0d2a2555';x.strokeStyle='#ffffffb0';x.lineWidth=2;x.beginPath();x.arc(d.x,d.y,46,0,7);x.fill();x.stroke();x.fillStyle='#ffffffd0';const l=Math.hypot(d.X-d.x,d.Y-d.y),m=Math.min(1,46/l);x.beginPath();x.arc(d.x+(d.X-d.x)*m,d.y+(d.Y-d.y)*m,20,0,7);x.fill()}
  }
  x.restore()}
let demo=null; // le décor du menu bouge lentement : 20 images par seconde suffisent et laissent le téléphone charger
function accueil(t){ // derrière le menu : une clairière dans le brouillard
  x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle=COUL.brume;x.fillRect(0,0,W,H);if(!pret||$('sa').value==='')return;
  demo=demo||{f:new Fond(),c:[{x:0,y:0}]};const p=G.poi[+$('sa').value],s=Math.max(1,Math.max(W,H)/700),T=t/1000;
  const X=p.x+Math.cos(T*.05)*30,Y=p.y+Math.sin(T*.05)*30;demo.c=[-1.5,0,1.5].flatMap(a=>[-1,1].map(b=>({x:p.x+a*150,y:p.y+b*150})));
  demo.f.dessiner(x,X,Y,W,H,s,dpr,()=>true,false,true);brouillard(x,demo.c,X,Y,W,H,s,T,1);lumiere(x,W/2+(p.x-X)*s,H/2+(p.y-Y)*s,0,T,'191,243,224')}
function boucle(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;
  if(!J)tempsMini();if(!J||!pret){if(t-peint>48){peint=t;accueil(t)}}else{if(!J.bout||J.type==='salon')simuler(dt,t);if(J)vue(H,t,dt);if(J&&!J.bout){plaque(J.J[0]);info(J.J[0]);chauffer(J.J[0],dt)}}
  if(!$('avatars').hidden){const c=$('galerie').children[avatar>>1]?.firstChild;if(c&&!calme)portrait(c,avatar,maCouleur(),t/1000,true)}
  requestAnimationFrame(boucle)}
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
self.CFW={get J(){return J},get pret(){return pret},get ville(){return ville},get charge(){return !!enCours},get demandee(){return demandee},maVille,choisirVille,mission,ecart,plusCourt,retour,get avatar(){return avatar},$,mem,radio,modeChaud,perte,opts,appliquer,charger,nouvelle,points,arrivee,devoiler,temps,tableau,tousFinis,menu,mode,portrait,peindreAvatar,trajetOk,COULEURS,msg,km,fiche}; // pour salon.js et les tests
addEventListener('DOMContentLoaded',async()=>{peindreAvatar();Succes.resume();Souvenirs.resume();if(ancien)$('aide').textContent='Nouveau : des missions débloquent les villes et les avatars, secrets au départ. Pour tout garder ouvert, cochez « Tout débloquer » dans « Vitesse, score et options ».';document.fonts?.ready.then(peindreAvatar);requestAnimationFrame(boucle);const v=Salon.reprendre();if(v!=='')await charger(v||maVille())});
}
