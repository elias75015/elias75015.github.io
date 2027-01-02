// CityFogWalk. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Dessin : fond de carte vectoriel, brouillard, lumières, plaques.
"use strict";
const COUL={sol:'#e9dcc0',g:'#b9cf8e',f:'#9dbf7c',s:'#d5c08c',p:'#f4ead3',w:'#7fb7c9',b:'#c6ac85',bb:'#8d7350',r:'#fffaf0',l:'#8b8478',t:'#6f9e58',brume:'#143b34'};
let BASE='data/paris/'; // dossier de la ville affichée
const Blocs=new Map(); // un fichier par bloc de 2 km, chargé une seule fois
function bloc(i,j){const k=Math.floor(i/2)+'_'+Math.floor(j/2);let b=Blocs.get(k);if(!b){b=fetch(BASE+'b_'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()});b.catch(()=>Blocs.delete(k));Blocs.set(k,b)}return b}
const Dalles={m:new Map(),dispo:new Set(),v:0,att:0,ville(base,l){BASE=base;Blocs.clear();this.m=new Map();this.dispo=new Set(l);this.v++}};
// tracés d'une dalle, prêts à dessiner
function tracer(d,o){
  for(const l of'gfspwb')if(o[l]){let P=new Path2D();d[l]=[P];for(const pol of o[l]){if(l==='w')d.w.push(P=new Path2D()); /* eau : un tracé par étendue, car la mer et ses baies se recouvrent */ for(const a of pol){let x=0,y=0;for(let n=0;n<a.length;n+=2){x+=a[n];y+=a[n+1];n?P.lineTo(x/2,y/2):P.moveTo(x/2,y/2)}P.closePath()}}if(l!=='w')d[l]=P}
  for(const l of'rl')if(o[l]){const m=new Map();for(const[w,a]of o[l]){let P=m.get(w);if(!P)m.set(w,P=new Path2D());let x=0,y=0;for(let n=0;n<a.length;n+=2){x+=a[n];y+=a[n+1];n?P.lineTo(x/2,y/2):P.moveTo(x/2,y/2)}}d[l]=[...m].sort((a,b)=>a[0]-b[0])}
  if(o.t){const P=d.t=new Path2D();let x=0,y=0;for(let n=0;n<o.t.length;n+=2){x+=o.t[n];y+=o.t[n+1];P.moveTo(x/2+2.6,y/2);P.arc(x/2,y/2,2.6,0,7)}}
  return d}
function dalle(i,j){const k=i+'_'+j;if(!Dalles.dispo.has(k))return null;const M=Dalles.m;let d=M.get(k);
  if(!d){M.set(k,d={});Dalles.att++;bloc(i,j).then(b=>{const o=b[k];
    tracer(d,o);
    d.ok=true;Dalles.v++}).catch(()=>{setTimeout(()=>M.delete(k),4000)}).finally(()=>Dalles.att--)}
  return d.ok?d:null}
// dalles D sur g, déjà réglé en mètres ; s px css par m, z px réels par m
function peindreDalles(g,D,s,z){
  g.lineJoin='round';g.lineCap='round';
  for(const l of'gfspw')for(const d of D)if(d[l]){g.fillStyle=COUL[l];for(const P of l==='w'?d.w:[d[l]])g.fill(P,'evenodd')}
  for(const d of D)for(const[wd,P]of d.r||[]){g.strokeStyle='#cdbb95';g.lineWidth=wd+1.6;if(wd>3)g.stroke(P)}
  for(const d of D)for(const[wd,P]of d.r||[]){g.strokeStyle=COUL.r;g.lineWidth=Math.max(wd,1/z);if(wd>3||s>.4)g.stroke(P)}
  for(const d of D)for(const[,P]of d.l||[]){g.strokeStyle=COUL.l;g.lineWidth=1.2;g.stroke(P)}
  if(s>.5){g.save();g.translate(1.6,2.2);g.fillStyle='#5b472a45';for(const d of D)if(d.b)g.fill(d.b,'evenodd');g.restore()}
  for(const d of D)if(d.b){g.fillStyle=COUL.b;g.fill(d.b,'evenodd');if(s>.5){g.strokeStyle=COUL.bb;g.lineWidth=.45;g.stroke(d.b)}}
  if(s>.45)for(const d of D)if(d.t){g.fillStyle=COUL.t+'c0';g.fill(d.t)}}
// Fond mis en cache dans un canevas plus grand que la vue, redessiné seulement quand on en sort
function Fond(){this.c=document.createElement('canvas');this.k=null;this.m=null}
Fond.prototype.dessiner=function(x,cx,cy,w,h,s,dpr,vu,pince,groupe){ // cx,cy centre en m ; w,h en px css ; s px css par m ; pince : zoom aux doigts en cours, la netteté attend la fin du geste ; groupe : attendre toutes les dalles demandées plutôt que redessiner à chacune
  const k=this.k,M=1.35;
  const sale=!k||this.m!==Dalles.m||Math.abs(k.s/s-1)>.25||k.w!==w||k.h!==h||k.dpr!==dpr||Math.abs(cx-k.cx)*k.s>w*(M-1)/2||Math.abs(cy-k.cy)*k.s>h*(M-1)/2||(k.v!==Dalles.v&&!(groupe&&Dalles.att)||k.s!==s&&!pince)&&performance.now()-k.t>250;
  if(sale){
    const c=this.c,W=Math.ceil(w*M*dpr),H=Math.ceil(h*M*dpr);if(c.width!==W||c.height!==H){c.width=W;c.height=H}
    const g=c.getContext('2d',{alpha:false}),z=s*dpr,X0=cx-W/z/2,Y0=cy-H/z/2,X1=cx+W/z/2,Y1=cy+H/z/2,D=[];
    const v=Dalles.v;
    for(let i=Math.floor(X0/1000);i<=X1/1000;i++)for(let j=Math.floor(Y0/1000);j<=Y1/1000;j++)if(vu(i,j)){const d=dalle(i,j);if(d)D.push(d)}
    g.setTransform(1,0,0,1,0,0);g.fillStyle=COUL.sol;g.fillRect(0,0,W,H);g.setTransform(z,0,0,z,-X0*z,-Y0*z);g.lineJoin='round';g.lineCap='round';
    peindreDalles(g,D,s,z);
    g.strokeStyle='#a03a2a';g.lineWidth=2.5;g.setLineDash([12,8]);g.beginPath();for(const c of G.bord){for(let i=0;i<c.length;i+=2)i?g.lineTo(c[i],c[i+1]):g.moveTo(c[i],c[i+1]);g.closePath()}g.stroke();g.setLineDash([]);
    this.m=Dalles.m;this.k={cx,cy,s,w,h,dpr,v,t:performance.now(),X0,Y0}}
  const q=this.k,f=s/q.s;x.drawImage(this.c,w/2+(q.X0-cx)*s,h/2+(q.Y0-cy)*s,this.c.width/dpr*f,this.c.height/dpr*f)}
// ---------- brouillard
const Trou=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=g.createRadialGradient(128,128,0,128,128,128);
  r.addColorStop(0,'#000');r.addColorStop(.8,'#000');r.addColorStop(.92,'#0008');r.addColorStop(1,'#0000');g.fillStyle=r;g.fillRect(0,0,256,256);return c})();
const Volutes=(()=>{const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let a=7;const rnd=()=>(a=(a*16807)%2147483647)/2147483647;
  for(let i=0;i<70;i++){const x=rnd()*N,y=rnd()*N,r=50+rnd()*110,cl=rnd()<.6?'150,196,180':'4,22,18';
    for(const dx of[-N,0,N])for(const dy of[-N,0,N]){const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);q.addColorStop(0,`rgba(${cl},.11)`);q.addColorStop(1,`rgba(${cl},0)`);g.fillStyle=q;g.fillRect(x+dx-r,y+dy-r,2*r,2*r)}}return c})();
const Brume=document.createElement('canvas');
function brouillard(x,centres,cx,cy,w,h,s,t,alpha){
  const c=Brume;if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h)}
  const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.fillStyle=COUL.brume;g.fillRect(0,0,w,h);
  const N=512,ox=-(((cx*s*.9+t*9)%N)+N)%N,oy=-(((cy*s*.9+t*4)%N)+N)%N;for(let i=ox;i<w;i+=N)for(let j=oy;j<h;j+=N)g.drawImage(Volutes,i,j);
  g.globalCompositeOperation='destination-out';const r=RAYON*s;
  for(const p of centres){const X=w/2+(p.x-cx)*s,Y=h/2+(p.y-cy)*s;if(X>-r&&Y>-r&&X<w+r&&Y<h+r)g.drawImage(Trou,X-r,Y-r,2*r,2*r)}
  x.globalAlpha=alpha;x.drawImage(c,0,0,w,h,0,0,w,h);x.globalAlpha=1}
// lumière visible seulement à proximité, y compris à travers le brouillard
const PORTEE=300;
function lumiere(x,X,Y,d,t,rgb){const f=Math.max(0,Math.min(1,(PORTEE-d)/130));if(!f)return;const R=(95+7*Math.sin(t*2.6))*(.6+.4*f);
  x.save();for(const[r,a]of[[R*1.7,.45],[R*.55,.9]]){const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(${rgb},${a*f})`);g.addColorStop(.45,`rgba(${rgb},${a*f*.4})`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)}
  x.globalAlpha=f;x.strokeStyle='#0c3027';x.fillStyle='#0c3027';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y-26);x.stroke();x.fillRect(X-6,Y-2,12,4);
  x.fillStyle='#fffbe6';x.beginPath();x.moveTo(X-6,Y-40);x.lineTo(X+6,Y-40);x.lineTo(X+4,Y-27);x.lineTo(X-4,Y-27);x.fill();x.fillStyle='#0c3027';x.beginPath();x.moveTo(X-8,Y-40);x.lineTo(X,Y-47);x.lineTo(X+8,Y-40);x.fill();x.restore()}
// Plaques de rue, d'après les vraies plaques de chaque ville : f fond, t texte, b bord, e épaisseur du bord, l filet, c coins du filet
// (droit, coupe, creux, rond), s empattements, k couleur des carreaux, un par lettre, m minuscules, i italique. Sert à la grande plaque (habillerPlaque) et aux petites (plaquette).
const PLAQUES={
  paris:{f:'#12439b',t:'#fff',b:'#0c5a3c',e:4,l:'#ffffffd0',c:'droit'},
  lyon:{f:'#1c2f74',t:'#fff',b:'#141f4d',e:2,l:'#fff',c:'creux'},
  marseille:{f:'#1d3766',t:'#fff',b:'#1d3766',e:2,l:'#fff',c:'coupe'},
  bordeaux:{f:'#001a4b',t:'#fff',b:'#00102f',e:2,l:'#fff',c:'creux'},
  rennes:{f:'#26349a',t:'#fff',b:'#1b256f',e:2,l:'#fff',c:'creux'},
  caen:{f:'#2a2f68',t:'#fff',b:'#1d2149',e:2,l:'#fff',c:'creux'},
  orleans:{f:'#22408c',t:'#fff',b:'#182d63',e:2,l:'#fff',c:'creux'},
  nice:{f:'#f7f8f6',t:'#1d2a63',b:'#d5d8da',e:2,s:1},
  alger:{f:'#1d2450',t:'#fff',b:'#a98a63',e:3,c:'droit'},
  casablanca:{f:'#fafafa',t:'#1b1b1b',b:'#d9d9d9',e:2,l:'#1b1b1b',c:'creux'},
  lecaire:{f:'#1f4fa0',t:'#fff',b:'#f4f6f8',e:3},
  dubai:{f:'#0b6fa8',t:'#fff',b:'#e9eef2',e:2,l:'#ffffff90',c:'rond'},
  madrid:{f:'#1e1a4f',t:'#fff',b:'#15123a',e:2},
  santander:{f:'#3f6eae',t:'#fff',b:'#2d5288',e:1,l:'#fff',c:'droit',s:1,i:1},
  seville:{f:'#e8bb63',t:'#2b2320',b:'#9c7a3c',e:2,s:1,k:'#f5eedd'},
  rome:{f:'#f1ece0',t:'#2a2622',b:'#8d877b',e:3,l:'#2a262270',c:'droit',s:1},
  naples:{f:'#eceae4',t:'#26262a',b:'#b5b2a9',e:2,s:1},
  sarajevo:{f:'#1f5f33',t:'#fff',b:'#f2f4f0',e:3},
  rio:{f:'#353a8c',t:'#fff',b:'#26296b',e:2,m:1},
  praia:{f:'#1f3c8c',t:'#fff',b:'#f4f6f8',e:2},
  londres:{f:'#fbfbf7',t:'#1b1b1b',b:'#1b1b1b',e:3},
  edimbourg:{f:'#1d1d1b',t:'#fff',b:'#f4f4f0',e:3},
  belfast:{f:'#fbfbf7',t:'#1b1b1b',b:'#1b1b1b',e:3},
  newyork:{f:'#0b6b3a',t:'#fff',b:'#d9e6dc',e:3},
  nouvelleorleans:{f:'#c9c6be',t:'#1c3f94',b:'#8f8c84',e:2,k:'#f7f6ef'},
  seoul:{f:'#1a5fb0',t:'#fff',b:'#f4f6f8',e:3},
  tokyo:{f:'#12439b',t:'#fff',b:'#f4f6f8',e:2}};
const SERIF='Georgia,"Times New Roman","Noto Serif",serif';
// contour du filet, coins de rayon r
function filet(x,X,Y,w,h,r,c){x.beginPath();if(c==='droit'||!r){x.rect(X,Y,w,h);return}if(c==='rond'){x.roundRect(X,Y,w,h,r);return}
  for(const[a,b,i,j,d]of[[X,Y,1,1,.5],[X+w,Y,-1,1,1],[X+w,Y+h,-1,-1,1.5],[X,Y+h,1,-1,0]]){ // dans le sens horaire, du bord précédent au suivant
    const v=i===j,p=[a,b+j*r],q=[a+i*r,b],[m,n]=v?[p,q]:[q,p];
    if(c==='coupe'){x.lineTo(...m);x.lineTo(...n)}else{const g=Math.atan2(m[1]-b,m[0]-a),k=Math.atan2(n[1]-b,n[0]-a);x.arc(a,b,r,g,k,true)}}
  x.closePath()}
const LETTRES=t=>t.split(/(?<=-)| /).map(m=>'<span>'+[...m].map(c=>'<u>'+c.replace(/[&<>]/g,m=>'&#'+m.charCodeAt()+';')+'</u>').join('')+'</span>').join(' ').replace(/(<u>-<\/u><\/span>) /g,'$1<wbr>');
// habille la grande plaque : couleurs et filet de la ville, portés par des variables CSS
function habillerPlaque(ville){const c=PLAQUES[ville]||PLAQUES.paris,R=document.documentElement.style,o={f:c.f,t:c.t,b:c.b,e:c.e+'px',p:c.s?SERIF:'var(--cond)'};
  for(const k in o)R.setProperty('--p'+k,o[k]);
  R.setProperty('--pl',c.l||'transparent');R.setProperty('--ps',c.i?'italic':'normal');R.setProperty('--pk',typeof c.k==='string'?c.k:'transparent');document.body.dataset.coin=c.l?c.c:''}
// Arrivée : le contour du lieu, en damier. Le franchir termine le trajet.
function ligneArrivee(x,z,px,py){
  x.save();x.lineJoin='round';x.beginPath();for(let i=0;i<z.length;i+=2)x.lineTo(px(z[i]),py(z[i+1]));x.closePath();
  x.strokeStyle='#1b1b1b';x.lineWidth=13;x.stroke();x.strokeStyle='#fff';x.lineWidth=11;x.stroke();
  // damier à deux rangs : tirets sur toute la largeur, puis couleurs inversées sur la moitié intérieure (découpe par le contour)
  const cases=d=>{x.lineWidth=11;x.setLineDash([]);x.strokeStyle='#fff';x.stroke();x.strokeStyle='#1b1b1b';x.setLineDash([5.5,5.5]);x.lineDashOffset=d;x.stroke()};
  cases(0);x.clip();cases(5.5);
  x.restore()}
function plaquette(x,txt,X,Y,places,W,H,haut,ville){const c=PLAQUES[ville]||PLAQUES.paris; // petite plaque de rue sur la carte ; rend sa boîte
  x.font=c.s?(c.i?'italic ':'')+'700 13px '+SERIF:'600 16px "Barlow Condensed","Arial Narrow",sans-serif';const T=c.m?txt:txt.toUpperCase(),L=c.k?[...T].map(l=>l===' '?5:Math.max(10,x.measureText(l).width+4)):0,w=L?L.reduce((a,b)=>a+b,0)+4:x.measureText(T).width+(c.c==='creux'||c.c==='coupe'?20:16),h=26;
  let bx=Math.max(4,Math.min(W-w-4,X-w/2)),by=Math.max(haut,Math.min(H-h-30,Y-h/2));
  const y0=by,libre=y=>y>=haut&&y+h<H-26&&!places.some(b=>bx<b.x+b.w+5&&b.x<bx+w+5&&y<b.y+b.h+5&&b.y<y+h+5);
  for(let i=0;i<=24;i++){const y=y0+(i%2?1:-1)*Math.ceil(i/2)*9;if(libre(y)){by=y;break}}
  x.fillStyle=c.b;x.beginPath();x.roundRect(bx-2,by-2,w+4,h+4,4);x.fill();x.fillStyle=c.f;x.beginPath();x.roundRect(bx,by,w,h,2);x.fill();
  if(c.l){x.strokeStyle=c.l;x.lineWidth=1;filet(x,bx+2,by+2,w-4,h-4,4,c.c);x.stroke()}
  x.fillStyle=c.t;x.textAlign='center';x.textBaseline='middle';
  if(L){let a=bx+2;x.strokeStyle=c.b;x.lineWidth=1;[...T].forEach((l,i)=>{if(l!==' '){x.fillStyle=c.k;x.fillRect(a+.5,by+2.5,L[i]-1,h-5);x.strokeRect(a+.5,by+2.5,L[i]-1,h-5);x.fillStyle=c.t;x.fillText(l,a+L[i]/2,by+h/2+1)}a+=L[i]})}else x.fillText(T,bx+w/2,by+h/2+1);
  x.textBaseline='alphabetic';
  const b={x:bx,y:by,w,h};places.push(b);return b}
function repere(x,txt,X,Y,metro){x.font=(metro?'500':'700')+' 14px "Barlow Condensed",sans-serif';x.textAlign='center';
  if(metro){x.fillStyle='#f6c945';x.beginPath();x.arc(X,Y,8,0,7);x.fill();x.fillStyle='#22314f';x.font='700 12px "Barlow Condensed",sans-serif';x.fillText('M',X,Y+4);x.font='500 14px "Barlow Condensed",sans-serif';Y+=21}
  x.lineWidth=3.5;x.strokeStyle='#fff8e6';x.lineJoin='round';x.strokeText(txt,X,Y);x.fillStyle=metro?'#22314f':'#7a2a17';x.fillText(txt,X,Y);
  const w=x.measureText(txt).width+6;return{x:X-w/2,y:Y-(metro?31:13),w,h:metro?36:18}}
// Points touristiques : pastille violette dont le dessin dit la catégorie (0 curiosité, 1 musée, 2 lieu de culte, 3 parc ou nature, 4 spectacle ou sport)
const PICTOS=[x=>{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?2.5:6;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}},
  x=>{x.moveTo(-6,-2);x.lineTo(0,-6);x.lineTo(6,-2);x.closePath();for(const a of[-4.5,-1,2.5])x.rect(a,-1,2,4.5);x.rect(-6,4,12,1.8)},
  x=>{x.moveTo(-4.5,5.5);x.lineTo(-4.5,0);x.arc(0,0,4.5,Math.PI,0);x.lineTo(4.5,5.5);x.closePath();x.rect(-.8,-7,1.6,3)},
  x=>{x.arc(0,-1.8,4.4,0,7);x.rect(-1,2,2,4.2)},
  x=>{x.rect(-5.5,-4,11,1.6);x.moveTo(-5.5,-2);x.lineTo(-1.5,-2);x.quadraticCurveTo(-2,3,-5.5,5);x.closePath();x.moveTo(5.5,-2);x.lineTo(1.5,-2);x.quadraticCurveTo(2,3,5.5,5);x.closePath()}];
function touristiques(x,L,px,py,noms){
  const P=L.map(m=>({m,X:px(m.x),Y:py(m.y)}));
  for(const{m,X,Y}of P){x.save();x.translate(X,Y);x.fillStyle='#6b3a8c';x.strokeStyle='#fff8e6';x.lineWidth=1.5;x.beginPath();x.arc(0,0,10,0,7);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();(PICTOS[m.c]||PICTOS[0])(x);x.fill();x.restore()}
  const B=[...noms,...P.map(({X,Y})=>({x:X-10,y:Y-10,w:20,h:20}))];x.font='600 14px "Barlow Condensed",sans-serif';x.textAlign='center';x.lineWidth=3.5;x.lineJoin='round';x.strokeStyle='#fff8e6';x.fillStyle='#532a70';
  for(const{m,X,Y}of P){const w=x.measureText(m.nom).width+6;
    for(const y of[Y+23,Y-15]){const b={x:X-w/2,y:y-12,w,h:16};if(B.some(o=>b.x<o.x+o.w&&o.x<b.x+b.w&&b.y<o.y+o.h&&o.y<b.y+b.h))continue;
      B.push(b);x.strokeText(m.nom,X,y);x.fillText(m.nom,X,y);break}}}
