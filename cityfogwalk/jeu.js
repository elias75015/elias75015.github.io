// Partie : menus, commandes, score, duel.
"use strict";
{
const $=i=>document.getElementById(i),cv=$('c'),x=cv.getContext('2d');
const COULEURS=['#d8322f','#2f7fe0'],km=m=>m<1000?Math.round(m)+' m':(m/1000).toFixed(2).replace('.',',')+' km',mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
let J=null,W=0,H=0,dpr=1,zoom=1,vueCarte=false,pret=false,fonds=[new Fond(),new Fond()],hit=[[],[]],last=0;
const mem={get(k,d){try{return JSON.parse(localStorage.getItem('cfw-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('cfw-'+k,JSON.stringify(v))}catch{}}};
const radio=n=>document.querySelector(`input[name=${n}]:checked`).value;
const opts=()=>({plaque:$('oplaque').checked,croise:$('ocroise').checked,repere:$('orepere').checked,bous:$('obous').checked,score:radio('score')});
const appliquer=o=>{$('oplaque').checked=!!o.plaque;$('ocroise').checked=!!o.croise;$('orepere').checked=!!o.repere;$('obous').checked=!!o.bous;const r=document.querySelector(`input[name=score][value="${o.score==='temps'||o.score==='dist'?o.score:'mix'}"]`);r.checked=true};
{const o=mem.get('opts');if(o)appliquer(o)}

// ---------- chargement avec progression réelle
async function lire(u,cb){const r=await fetch(u);if(!r.ok)throw Error(u);const rd=r.body.getReader(),l=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;l.push(value);n+=value.length;cb(n)}return JSON.parse(await new Blob(l).text())}
(async()=>{try{
  const[g,d]=await Promise.all([lire('data/graphe.json',n=>{$('bar').value=Math.min(99,n/35500);$('chtxt').textContent=`Chargement du plan de Paris… ${(n/1e6).toFixed(1).replace('.',',')} Mo`}),fetch('data/dalles.json').then(r=>r.json())]);
  Dalles.dispo=new Set(d);initGraphe(g);pret=true;$('charge').hidden=true;$('bgo').disabled=false;
  const o=G.poi.map((p,i)=>[p.nom,i]).sort((a,b)=>a[0].localeCompare(b[0],'fr'));for(const s of[$('sa'),$('sb')])for(const[n,i]of o)s.add(new Option(n,i));
  $('sa').value=G.poi.findIndex(p=>p.nom==='Opéra Garnier');$('sb').value=G.poi.findIndex(p=>p.nom.startsWith('Grande Halle'));
  invitation();
}catch(e){$('chtxt').textContent='Le plan n\'a pas pu être chargé. Vérifiez la connexion puis rechargez la page.';$('bar').hidden=true}})();

const ecart=(a,b)=>Math.hypot(G.poi[a].x-G.poi[b].x,G.poi[a].y-G.poi[b].y);
$('bmix').onclick=()=>{if(!pret)return;let a,b,d,n=0;do{a=Math.random()*G.poi.length|0;b=Math.random()*G.poi.length|0;d=ecart(a,b)}while((d<1500||d>5000)&&n++<500);$('sa').value=a;$('sb').value=b};
function mode(){const m=radio('mode');$('ligne').hidden=m!=='ligne';$('bgo').textContent=m==='ligne'?'Créer un duel':'Partir';
  $('aide').textContent={solo:'Glissez le doigt pour marcher, ou touchez un endroit dévoilé pour y aller. Au clavier : flèches.',local:'Chacun glisse le doigt dans sa moitié d\'écran. Au clavier : ZQSD et flèches. Le brouillard levé profite aux deux.',ligne:'Le brouillard levé profite aux deux. Créez un duel puis envoyez l\'invitation, ou entrez le code reçu.'}[m]}
document.querySelectorAll('input[name=mode]').forEach(r=>r.onchange=mode);mode();

// ---------- partie
function nouvelle(a,b,o,type){
  const A=G.poi[a],B=G.poi[b],r=chemin([[A.s,0]],n=>dansPoly(B.z,G.x[n],G.y[n]));
  J={a,b,A,B,o,type,par:r.d,ideal:r.l,t0:0,phase:type==='solo'?'attente':'compte',fc:performance.now(),centres:[],mailles:new Set(),cel:new Set(),J:[placer(A.s)],fini:[null,null],bout:false,tc:0};
  if(type!=='solo')J.J.push(placer(A.s));
  for(const p of J.J)p.cam={x:p.x,y:p.y};
  devoiler(A.s>=0?G.x[A.s]:0,G.y[A.s]);
  zoom=1;vueCarte=false;for(const i of['menu','fin','salon'])$(i).hidden=true;$('hud').hidden=false;$('v1').hidden=type!=='local';
  $('compte').textContent='';msg(type==='solo'?`Rejoignez : ${B.nom}. Le chrono part à votre premier pas.`:'',6000);taille()}
function devoiler(X,Y){J.centres.push({x:X,y:Y});for(let i=Math.floor((X-150)/1000);i<=(X+150)/1000;i++)for(let j=Math.floor((Y-150)/1000);j<=(Y+150)/1000;j++)J.cel.add(i+'_'+j)}
const vu=(X,Y)=>J.centres.some(c=>(c.x-X)**2+(c.y-Y)**2<140*140);
const temps=i=>J.fini[i]?J.fini[i].t:J.t0?(performance.now()-J.t0)/1000:0;
// 1000 points = le plus court chemin, sans hésiter (25 % de marge sur le temps)
function points(d,t){const rd=Math.min(1,J.par/Math.max(d,1)),rt=Math.min(1,J.par/V*1.25/Math.max(t,.1)),s=J.o.score;return Math.round(1000*(s==='temps'?rt:s==='dist'?rd:(rd+rt)/2))}
let tm=0;function msg(s,ms=3500){$('msg').textContent=s;clearTimeout(tm);if(s)tm=setTimeout(()=>$('msg').textContent='',ms)}
function arrivee(i,d,t){if(J.fini[i])return;J.fini[i]={d,t,s:points(d,t)};J.J[i].inp=null;J.J[i].auto=null;
  if(J.type==='solo'||J.fini.every(Boolean))bilan();else msg(i===0?(J.type==='ligne'?'Arrivé ! En attente de votre adversaire…':'Joueur 1 est arrivé !'):J.type==='ligne'?'Votre adversaire est arrivé !':'Joueur 2 est arrivé !',6000)}
function bilan(){
  if(J.bout)return;J.bout=true;if(J.type==='ligne'&&J.fini[0]){Net.t=0;Net.envoyer(performance.now())}vueCarte=true;$('hud').hidden=true;$('fin').hidden=false;const f=J.fini,duo=J.type!=='solo',n=J.type==='ligne'?['Vous','Adversaire']:['Joueur 1','Joueur 2'];
  const tb=$('ftab');tb.replaceChildren();const lig=(...c)=>{const r=tb.insertRow();c.forEach((v,i)=>{const e=document.createElement(i?'td':'th');e.textContent=v;r.append(e)})};
  if(duo){const s=f.map(q=>q?q.s:-1);$('ftitre').textContent=s[0]===s[1]?'Égalité !':J.type==='ligne'?(s[0]>s[1]?'Vous gagnez le duel':'Votre adversaire gagne'):`${n[s[0]>s[1]?0:1]} gagne le duel`;$('pts').hidden=true;
    lig('',...n);lig('Score',...f.map(q=>q?q.s:'abandon'));lig('Temps',...f.map(q=>q?mmss(q.t):'–'));lig('Distance',...f.map(q=>q?km(q.d):'–'));lig('Plus court chemin',km(J.par),'')}
  else{const q=f[0];$('pts').hidden=!q;$('ftitre').textContent=q?`Arrivé : ${J.B.nom}`:'Partie abandonnée';
    if(q){$('pts').textContent=q.s+' pts';const k=`rec-${J.A.nom}-${J.B.nom}-${J.o.score}`,r=mem.get(k,0);if(q.s>r)mem.set(k,q.s);lig('Temps',mmss(q.t));lig('Distance parcourue',km(q.d));lig('Plus court chemin',km(J.par));lig('Votre record',Math.max(r,q.s)+' pts')}
    else{lig('Distance parcourue',km(J.J[0].dist));lig('Plus court chemin',km(J.par))}}
  $('fnote').textContent='Sur la carte : votre trace en couleur, le plus court chemin en pointillés dorés.';
  $('bre').hidden=J.type==='ligne'&&!Net.hote;$('bre').textContent=J.type==='ligne'?'Revanche':'Rejouer ce trajet'}
$('bgo').onclick=()=>{const a=+$('sa').value,b=+$('sb').value,o=opts();if(a===b||ecart(a,b)<500){$('aide').textContent='Ces deux lieux sont trop proches, choisissez-en un autre.';return}mem.set('opts',o);const m=radio('mode');if(m==='ligne')Net.creer(a,b,o);else nouvelle(a,b,o,m)};
$('bre').onclick=()=>{if(J.type==='ligne')Net.lancer();else nouvelle(J.a,J.b,J.o,J.type)};
const menu=()=>{Net.quitter();J=null;$('fin').hidden=$('salon').hidden=$('hud').hidden=true;$('menu').hidden=false};
$('bmenu').onclick=()=>{menu();$('bmix').click()};
let sur=0;$('bquit').onclick=()=>{if(Date.now()-sur>3000){sur=Date.now();msg('Touchez encore « Fin » pour arrêter la partie.',3000);return}sur=0;if(J.type==='ligne')Net.dire({st:'fin',sc:J.fini[0]?.s??-1,ab:!J.fini[0]});bilan()};
$('bcarte').onclick=()=>vueCarte=!vueCarte;$('bplus').onclick=()=>{vueCarte=false;zoom=Math.min(2.2,zoom*1.3)};$('bmoins').onclick=()=>{zoom=Math.max(.4,zoom/1.3)};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.4,Math.min(2.2,zoom*Math.exp(-e.deltaY/600)))},{passive:false});

// ---------- commandes
const doigts=new Map(),touches=new Set();
const vueDe=y=>J&&J.type==='local'&&y>H/2?1:0;
const hv=()=>J&&J.type==='local'?H/2:H;
cv.addEventListener('pointerdown',e=>{if(!J||J.bout)return;cv.setPointerCapture?.(e.pointerId);const v=vueDe(e.clientY);if([...doigts.values()].some(d=>d.v===v))return;doigts.set(e.pointerId,{v,x:e.clientX,y:e.clientY,X:e.clientX,Y:e.clientY,g:false})});
cv.addEventListener('pointermove',e=>{const d=doigts.get(e.pointerId);if(!d)return;d.X=e.clientX;d.Y=e.clientY;const l=Math.hypot(d.X-d.x,d.Y-d.y);if(l>14)d.g=true;if(l>70){d.x=d.X-(d.X-d.x)/l*70;d.y=d.Y-(d.Y-d.y)/l*70}});
const lache=(e,tap)=>{const d=doigts.get(e.pointerId);doigts.delete(e.pointerId);if(tap&&d&&!d.g&&J&&!J.bout&&jouable(d.v))toucher(d)};
cv.addEventListener('pointerup',e=>lache(e,true));cv.addEventListener('pointercancel',e=>lache(e,false));
const jouable=i=>(J.phase==='jeu'||J.phase==='attente')&&!J.fini[i];
function toucher(d){const p=J.J[d.v],y=d.Y-d.v*hv(),b=hit[d.v].find(q=>d.X>=q.x-6&&d.X<=q.x+q.w+6&&y>=q.y-8&&y<=q.y+q.h+8),c=p.vue;if(!c)return;
  if(b){if(allerA(p,b.v.x,b.v.y,vu))prolonger(p,b.v.i);partir();return}
  const X=c.x+(d.X-W/2)/c.s,Y=c.y+(y-hv()/2)/c.s;if(vu(X,Y)&&allerA(p,X,Y,vu))partir();else msg('Touchez un endroit déjà dévoilé.',1800)}
const partir=()=>{if(J.phase==='attente'){J.phase='jeu';J.t0=performance.now();msg('')}};
const DIR={KeyW:[0,0,-1],KeyA:[0,-1,0],KeyS:[0,0,1],KeyD:[0,1,0],ArrowUp:[1,0,-1],ArrowLeft:[1,-1,0],ArrowDown:[1,0,1],ArrowRight:[1,1,0]};
addEventListener('keydown',e=>{if(DIR[e.code]&&J&&!J.bout){touches.add(e.code);e.preventDefault()}});addEventListener('keyup',e=>touches.delete(e.code));addEventListener('blur',()=>{touches.clear();doigts.clear()});
function lireCommandes(){const N=J.type==='local'?2:1;for(let i=0;i<N;i++){let dx=0,dy=0;
  for(const k of touches){const d=DIR[k];if(N===1||d[0]===i){dx+=d[1];dy+=d[2]}}
  for(const d of doigts.values())if(d.v===i&&d.g){dx=d.X-d.x;dy=d.Y-d.y}
  const l=Math.hypot(dx,dy);J.J[i].inp=l>.01&&jouable(i)?[dx/l,dy/l]:null;if(J.J[i].inp)partir()}}

// ---------- duel à distance : relais.js, un salon par code
const Net={room:null,hote:false,gid:0,moi:null,adv:null,vs:null,t:0,
  async ouvrir(code){this.quitter();const k=this.essai,r=await ouvrirRelais(code);if(k!==this.essai){r.leave();return}this.room=r;r.onPeers(c=>{if(this.room===r)this.pairs(c.peers)})},
  salon(t,c){$('menu').hidden=true;$('fin').hidden=true;$('salon').hidden=false;$('stxt').textContent=t;$('code').textContent=c||''},
  async creer(a,b,o){const L='ABCDEFGHJKLMNPQRSTUVWXYZ',code=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>L[v%L.length]).join('');this.hote=true;$('binv').hidden=true;this.conf={a,b,o};this.salon('Ouverture du salon…');$('bstart').hidden=false;$('bstart').disabled=true;
    try{await this.ouvrir(code);if(!this.room)return;this.dire({h:1,st:'salon'});this.salon('Envoyez l\'invitation, ou dictez ce code à votre adversaire.',code);$('binv').hidden=false}catch{this.indispo()}},
  async joindre(code){this.hote=false;$('binv').hidden=true;this.salon('Connexion au salon…',code);$('bstart').hidden=true;try{await this.ouvrir(code);if(!this.room)return;this.dire({h:0,st:'salon'});$('stxt').textContent='Salon rejoint. La partie commence quand votre adversaire la lance.'}catch{this.indispo()}},
  indispo(){if($('salon').hidden)return;this.quitter();this.salon('Le serveur de duel ne répond pas. Vérifiez la connexion et réessayez. Le duel sur le même écran fonctionne sans réseau.');$('bstart').hidden=true},
  dire(o){this.room?.presence(o).catch(()=>{})},
  pairs(l){const moi=l.find(p=>p.sameTab);if(moi)this.moi=moi.peer;const autres=l.filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence.h===(this.hote?0:1));
    const adv=autres.find(p=>p.peer===this.vs)||(!J||J.bout?autres[0]:null);
    if(this.hote){$('bstart').disabled=!adv;if(!J&&this.room&&adv)$('stxt').textContent='Votre adversaire est là.'}
    if(!adv){if(this.vs&&J&&J.type==='ligne'&&!J.bout&&!J.parti){J.parti=true;msg('Votre adversaire a quitté le duel.',6000);if(J.fini[0])bilan()}this.adv=null;return}
    this.adv=adv;const q=adv.presence;
    if(!this.hote&&q.vs===this.moi&&Number.isInteger(q.g)&&q.g>this.gid&&G.poi[q.a]&&G.poi[q.b]&&q.a!==q.b){this.gid=q.g;this.vs=adv.peer;this.demarrer(q.a,q.b,q.o||{})}
    if(J&&J.type==='ligne'&&q.g===this.gid&&adv.peer===this.vs)this.recevoir(q)},
  lancer(){if(!this.adv){msg('');return}this.vs=this.adv.peer;this.gid++;const{a,b,o}=this.conf;this.demarrer(a,b,o)},
  demarrer(a,b,o){nouvelle(a,b,o,'ligne');J.J[1].cible={x:J.J[1].x,y:J.J[1].y};this.dire({g:this.gid,vs:this.vs,a,b,o,st:'jeu',x:J.J[0].x|0,y:J.J[0].y|0,d:0,t:0,f:[],sc:null,ab:null})},
  recevoir(q){const p=J.J[1],n=v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<1e5;if(n(q.x)&&n(q.y))p.cible={x:q.x,y:q.y};if(n(q.d))p.dist=q.d;
    if(Array.isArray(q.f))for(let i=0;i+1<q.f.length&&i<80;i+=2){const X=q.f[i],Y=q.f[i+1],k=X+'_'+Y;if(n(X)&&n(Y)&&!J.mailles.has(k)){J.mailles.add(k);devoiler(X,Y);p.trace.push(X,Y)}}
    if(q.st==='fin'&&!J.fini[1]){if(q.ab){J.parti=true;msg('Votre adversaire abandonne.',5000);if(J.fini[0])bilan()}else if(n(q.t)&&n(q.d))arrivee(1,q.d,q.t)}},
  envoyer(t){if(t-this.t<90)return;this.t=t;const p=J.J[0],f=J.J[0].trace.slice(-60).map(Math.round),z=J.fini[0];this.dire({x:Math.round(p.x),y:Math.round(p.y),d:Math.round(z?z.d:p.dist),t:+temps(0).toFixed(2),f,st:z?'fin':'jeu'})},
  quitter(){this.essai=(this.essai||0)+1;const r=this.room;this.room=null;this.adv=this.vs=null;this.gid=0;r?.leave().catch(()=>{})}};
addEventListener('pagehide',()=>Net.quitter());
$('binv').onclick=async e=>{const b=e.currentTarget,code=$('code').textContent,url=location.origin+location.pathname+'#duel-'+code;
  if(navigator.share){try{await navigator.share({title:'CityFogWalk',text:'Je vous défie dans Paris, sous le brouillard. Code : '+code,url});return}catch(x){if(x.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);b.textContent='Lien copié';setTimeout(()=>b.textContent='Envoyer l\'invitation',2500)}catch{$('stxt').textContent=url}};
function invitation(){const m=/^#duel-([A-Z]{6})$/.exec(location.hash);if(!m||!pret||J)return;history.replaceState(null,'',location.pathname);$('salon').hidden||Net.quitter();document.querySelector('[value=ligne]').checked=true;mode();Net.joindre(m[1])}
addEventListener('hashchange',invitation);
$('bjoin').onclick=()=>{const c=$('ecode').value.trim().toUpperCase();if(pret&&/^[A-Z]{6}$/.test(c))Net.joindre(c);else $('aide').textContent='Le code comporte 6 lettres.'};
$('bstart').onclick=()=>Net.lancer();$('bleave').onclick=menu;

// ---------- boucle
function taille(){W=innerWidth;H=innerHeight;dpr=Math.min(2.5,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;const d=J&&J.type==='local';$('v0').style.top='0';$('v1').style.top='50%';$('outils').style.bottom=d?'calc(50% - 108px)':'34px'}
addEventListener('resize',taille);taille();
function simuler(dt,t){
  if(J.phase==='compte'){const r=3-(t-J.fc)/1000;$('compte').textContent=r>0?Math.ceil(r):'';if(r<=0){J.phase='jeu';J.t0=t;msg(`Rejoignez : ${J.B.nom}`,4000)}}
  lireCommandes();
  J.J.forEach((p,i)=>{
    if(p.cible){const d=Math.hypot(p.cible.x-p.x,p.cible.y-p.y);p.bouge=d>1.5;if(d>200){p.x=p.cible.x;p.y=p.cible.y}else if(d>.1){const m=Math.min(d,Math.max(V,d*4)*dt);if(Math.abs(p.cible.x-p.x)>1)p.h=Math.sign(p.cible.x-p.x);p.x+=(p.cible.x-p.x)/d*m;p.y+=(p.cible.y-p.y)/d*m}return}
    if(!jouable(i)){p.bouge=false;return}
    avancer(p,dt);const T=p.trace,n=T.length;
    if(!n||Math.hypot(T[n-2]-p.x,T[n-1]-p.y)>18){T.push(p.x,p.y);devoiler(p.x,p.y)}
    if(dansPoly(J.B.z,p.x,p.y)){T.push(p.x,p.y);arrivee(i,p.dist,temps(i))}});
  if(J&&J.type==='ligne'&&Net.room)Net.envoyer(t)}
function plaque(i,p){const e=G.e[p.e],nom=J.o.plaque?lieu(e)||'Passage sans nom':'',k=nom+e.a,el=$('pl'+i);if(p.pk===k)return;p.pk=k;el.hidden=!nom;if(!nom)return;
  const[s,b,z]=el.children;s.textContent=(e.a===1?'1er':e.a+'e')+' arrondissement';b.textContent=nom;z.textContent=e.nm&&e.z&&e.z!==e.nm?G.names[e.z]:'';el.classList.remove('neuf');void el.offsetWidth;el.classList.add('neuf')}
function info(i,p){const d=Math.hypot(J.B.x-p.x,J.B.y-p.y);$('in'+i).textContent=(J.type==='local'?`J${i+1}   `:'')+`Vers ${J.B.nom}   ${mmss(temps(i))}   ${km(J.fini[i]?J.fini[i].d:p.dist)}`+(J.fini[i]?`   ${J.fini[i].s} pts`:'')+(J.o.bous?`   à ${km(d)}`:'')}
function vue(i,oy,h,t,dt){
  const p=J.J[i],bas=J.bout?$('fin').firstElementChild.offsetHeight+16:0;let cx=p.x,cy=p.y,s=Math.max(.8,Math.min(2.4,Math.min(W,h)/320))*zoom;
  if(vueCarte){let a=1e9,b=1e9,c=-1e9,d=-1e9;const pr=J.bout?[J.A,J.B,...J.centres]:J.centres;for(const q of pr){a=Math.min(a,q.x);b=Math.min(b,q.y);c=Math.max(c,q.x);d=Math.max(d,q.y)}
    const hh=Math.max(120,h-bas-(J.bout?20:130));s=J.bout?Math.min((W-130)/(c-a+60),(hh-90)/(d-b+60),s):Math.min(W/(c-a+360),hh/(d-b+360),s);cx=(a+c)/2;cy=(b+d)/2+(J.bout?bas/2:-35)/s}
  const c=p.cam,f=1-Math.exp(-dt*(vueCarte!==c.vc&&(c.vc=vueCarte,c.tr=t+700)||t<c.tr?7:14));c.s=c.s?c.s*Math.pow(s/c.s,f):s;if(Math.abs(c.s/s-1)<.004)c.s=s;c.x+=(cx-c.x)*f;c.y+=(cy-c.y)*f;cx=c.x;cy=c.y;s=c.s;p.vue={x:cx,y:cy,s};
  x.save();x.setTransform(dpr,0,0,dpr,0,oy*dpr);x.beginPath();x.rect(0,0,W,h);x.clip();
  const T=t/1000,px=X=>W/2+(X-cx)*s,py=Y=>h/2+(Y-cy)*s,dans=(X,Y)=>X>-60&&Y>-60&&X<W+60&&Y<h+60;
  fonds[i].dessiner(x,cx,cy,W,h,s,dpr,J.bout?()=>true:(a,b)=>J.cel.has(a+'_'+b));
  if(J.o.repere&&s>.45){for(const m of G.metro){const X=px(m.x),Y=py(m.y);if(dans(X,Y)&&vu(m.x,m.y))repere(x,m.nom,X,Y,true)}
    for(const m of G.poi){const X=px(m.x),Y=py(m.y);if(m!==J.A&&m!==J.B&&dans(X,Y)&&vu(m.x,m.y))repere(x,m.nom,X,Y,false)}}
  brouillard(x,J.centres,cx,cy,W,Math.ceil(h),s,T,J.bout?.6:1);
  if(J.bout||vueCarte)J.J.forEach((q,k)=>{const Z=q.trace;x.strokeStyle=COULEURS[k];x.lineWidth=4;x.lineJoin='round';x.beginPath();for(let n=0;n<Z.length;n+=2)x.lineTo(px(Z[n]),py(Z[n+1]));x.stroke()});
  if(J.bout){x.strokeStyle='#ffc94d';x.lineWidth=3;x.setLineDash([7,6]);x.beginPath();for(const[ei,sg]of J.ideal){const P=G.e[ei].p,n=P.length/2;for(let k=0;k<n;k++){const m=sg>0?k:n-1-k;x.lineTo(px(P[2*m]),py(P[2*m+1]))}}x.stroke();x.setLineDash([])}
  for(const[q,rgb]of[[J.A,'191,243,224'],[J.B,'255,201,77']]){const d=J.bout?0:Math.hypot(q.x-p.x,q.y-p.y),X=px(q.x),Y=py(q.y);lumiere(x,X,Y,d,T,rgb);if(J.bout||d<PORTEE&&vu(q.x,q.y))repere(x,q.nom,X,Y+18,false)}
  hit[i]=[];
  if(!J.bout){
    if(J.o.croise&&!vueCarte){if(t-(p.tc||0)>120){p.tc=t;p.cr=croisees(p,38)}const haut=$('v'+i).offsetHeight,pl=[{x:px(p.x)-13,y:py(p.y)-48,w:26,h:52}];
      for(const v of p.cr||[]){const X=px(v.x)+Math.cos(v.ang)*34,Y=py(v.y)+Math.sin(v.ang)*22,b=plaquette(x,v.nom,X,Y,pl,W,h,haut);b.v=v;hit[i].push(b)}}
    if(p.auto&&p.auto.length){const a=p.auto[p.auto.length-1],q=ptAt(G.e[a.e],a.a);x.strokeStyle=COULEURS[i];x.lineWidth=3;x.beginPath();x.arc(px(q.x),py(q.y),7+2*Math.sin(T*6),0,7);x.stroke()}
    J.J.map((q,k)=>[q,k]).sort((a,b)=>a[0].y-b[0].y).forEach(([q,k])=>perso(x,px(q.x),py(q.y),q,T,COULEURS[k],J.type==='solo'||k===i?'':J.type==='ligne'?'Adversaire':'J'+(k+1)));
    if(J.o.bous&&!vueCarte){const a=Math.atan2(J.B.y-p.y,J.B.x-p.x);x.save();x.translate(px(p.x)+Math.cos(a)*62,py(p.y)-20+Math.sin(a)*62);x.rotate(a);x.fillStyle='#ffc94d';x.strokeStyle='#0d2a25';x.lineWidth=2;x.beginPath();x.moveTo(13,0);x.lineTo(-7,9);x.lineTo(-3,0);x.lineTo(-7,-9);x.closePath();x.fill();x.stroke();x.restore()}
    for(const d of doigts.values())if(d.v===i&&d.g){x.fillStyle='#0d2a2555';x.strokeStyle='#ffffffb0';x.lineWidth=2;x.beginPath();x.arc(d.x,d.y-oy,46,0,7);x.fill();x.stroke();x.fillStyle='#ffffffd0';const l=Math.hypot(d.X-d.x,d.Y-d.y),m=Math.min(1,46/l);x.beginPath();x.arc(d.x+(d.X-d.x)*m,d.y-oy+(d.Y-d.y)*m,20,0,7);x.fill()}
  }
  x.restore()}
let demo=null;
function accueil(t){ // derrière le menu : une clairière dans le brouillard
  x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle=COUL.brume;x.fillRect(0,0,W,H);if(!pret)return;
  demo=demo||{f:new Fond(),c:[{x:0,y:0}]};const p=G.poi[+$('sa').value],s=Math.max(1,Math.max(W,H)/700),T=t/1000;
  const X=p.x+Math.cos(T*.05)*30,Y=p.y+Math.sin(T*.05)*30;demo.c=[-1.5,0,1.5].flatMap(a=>[-1,1].map(b=>({x:p.x+a*150,y:p.y+b*150})));
  demo.f.dessiner(x,X,Y,W,H,s,dpr,()=>true);brouillard(x,demo.c,X,Y,W,H,s,T,1);lumiere(x,W/2+(p.x-X)*s,H/2+(p.y-Y)*s,0,T,'191,243,224')}
function boucle(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;
  if(!J)accueil(t);
  else{if(!J.bout)simuler(dt,t);const d=J.type==='local'&&!J.bout,h=d?H/2:H;
    for(let i=0;i<(d?2:1);i++){vue(i,i*h,h,t,dt);if(!J.bout){plaque(i,J.J[i]);info(i,J.J[i])}}
    if(d){x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle=COUL.brume;x.fillRect(0,H/2-2,W,4)}}
  requestAnimationFrame(boucle)}
requestAnimationFrame(boucle);
self.CFW={get J(){return J},Net,nouvelle,points}; // point d'accès pour les tests
}
