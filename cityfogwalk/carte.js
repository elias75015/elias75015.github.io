// Dessin : fond de carte vectoriel, brouillard, lumières, plaques.
"use strict";
const COUL={sol:'#e9dcc0',g:'#b9cf8e',f:'#9dbf7c',s:'#d5c08c',p:'#f4ead3',w:'#7fb7c9',b:'#c6ac85',bb:'#8d7350',r:'#fffaf0',l:'#8b8478',t:'#6f9e58',brume:'#143b34'};
let BASE='data/paris/'; // dossier de la ville affichée
const Blocs=new Map(); // un fichier par bloc de 2 km, chargé une seule fois
function bloc(i,j){const k=Math.floor(i/2)+'_'+Math.floor(j/2);let b=Blocs.get(k);if(!b){b=fetch(BASE+'b_'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()});b.catch(()=>Blocs.delete(k));Blocs.set(k,b)}return b}
const Dalles={m:new Map(),dispo:new Set(),v:0,ville(base,l){BASE=base;Blocs.clear();this.m=new Map();this.dispo=new Set(l);this.v++}};
function dalle(i,j){const k=i+'_'+j;if(!Dalles.dispo.has(k))return null;const M=Dalles.m;let d=M.get(k);
  if(!d){M.set(k,d={});bloc(i,j).then(b=>{const o=b[k];
    for(const l of'gfspwb')if(o[l]){const P=d[l]=new Path2D();for(const pol of o[l])for(const a of pol){let x=0,y=0;for(let n=0;n<a.length;n+=2){x+=a[n];y+=a[n+1];n?P.lineTo(x/2,y/2):P.moveTo(x/2,y/2)}P.closePath()}}
    for(const l of'rl')if(o[l]){const m=new Map();for(const[w,a]of o[l]){let P=m.get(w);if(!P)m.set(w,P=new Path2D());let x=0,y=0;for(let n=0;n<a.length;n+=2){x+=a[n];y+=a[n+1];n?P.lineTo(x/2,y/2):P.moveTo(x/2,y/2)}}d[l]=[...m].sort((a,b)=>a[0]-b[0])}
    if(o.t){const P=d.t=new Path2D();let x=0,y=0;for(let n=0;n<o.t.length;n+=2){x+=o.t[n];y+=o.t[n+1];P.moveTo(x/2+2.6,y/2);P.arc(x/2,y/2,2.6,0,7)}}
    d.ok=true;Dalles.v++}).catch(()=>{setTimeout(()=>M.delete(k),4000)})}
  return d.ok?d:null}
// Fond mis en cache dans un canevas plus grand que la vue, redessiné seulement quand on en sort
function Fond(){this.c=document.createElement('canvas');this.k=null;this.m=null}
Fond.prototype.dessiner=function(x,cx,cy,w,h,s,dpr,vu){ // cx,cy centre en m ; w,h en px css ; s px css par m
  const k=this.k,M=1.35;
  const sale=!k||this.m!==Dalles.m||Math.abs(k.s/s-1)>.25||k.w!==w||k.h!==h||k.dpr!==dpr||Math.abs(cx-k.cx)*k.s>w*(M-1)/2||Math.abs(cy-k.cy)*k.s>h*(M-1)/2||(k.v!==Dalles.v||k.s!==s)&&performance.now()-k.t>250;
  if(sale){
    const c=this.c,W=Math.ceil(w*M*dpr),H=Math.ceil(h*M*dpr);if(c.width!==W||c.height!==H){c.width=W;c.height=H}
    const g=c.getContext('2d',{alpha:false}),z=s*dpr,X0=cx-W/z/2,Y0=cy-H/z/2,X1=cx+W/z/2,Y1=cy+H/z/2,D=[];
    const v=Dalles.v;
    for(let i=Math.floor(X0/1000);i<=X1/1000;i++)for(let j=Math.floor(Y0/1000);j<=Y1/1000;j++)if(vu(i,j)){const d=dalle(i,j);if(d)D.push(d)}
    g.setTransform(1,0,0,1,0,0);g.fillStyle=COUL.sol;g.fillRect(0,0,W,H);g.setTransform(z,0,0,z,-X0*z,-Y0*z);g.lineJoin='round';g.lineCap='round';
    for(const l of'gfspw')for(const d of D)if(d[l]){g.fillStyle=COUL[l];g.fill(d[l],'evenodd')}
    for(const d of D)for(const[wd,P]of d.r||[]){g.strokeStyle='#cdbb95';g.lineWidth=wd+1.6;if(wd>3)g.stroke(P)}
    for(const d of D)for(const[wd,P]of d.r||[]){g.strokeStyle=COUL.r;g.lineWidth=Math.max(wd,1/z);if(wd>3||s>.4)g.stroke(P)}
    for(const d of D)for(const[,P]of d.l||[]){g.strokeStyle=COUL.l;g.lineWidth=1.2;g.stroke(P)}
    if(s>.5){g.save();g.translate(1.6,2.2);g.fillStyle='#5b472a45';for(const d of D)if(d.b)g.fill(d.b,'evenodd');g.restore()}
    for(const d of D)if(d.b){g.fillStyle=COUL.b;g.fill(d.b,'evenodd');if(s>.5){g.strokeStyle=COUL.bb;g.lineWidth=.45;g.stroke(d.b)}}
    if(s>.45)for(const d of D)if(d.t){g.fillStyle=COUL.t+'c0';g.fill(d.t)}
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
const PLAQUES={londres:['#1b1b1b','#fbfbf7','#1b1b1b','#1b1b1b80'],rome:['#8d877b','#f1ece0','#2a2622','#2a262280']},EMAIL=['#0c5a3c','#12439b','#fff','#ffffffc0']; // bord, fond, texte, filet
// Ligne d'arrivée : contour à damier du lieu, bande à damier en travers de chaque rue qui y entre, et portique sur la plus proche.
function ligneArrivee(x,z,l,px,py,s,p){
  x.save();x.lineJoin='round';const tr=()=>{x.beginPath();for(let i=0;i<z.length;i+=2)x.lineTo(px(z[i]),py(z[i+1]));x.closePath()};
  tr();x.fillStyle='#ffc94d30';x.fill();x.setLineDash([]);x.strokeStyle='#fff';x.lineWidth=6;x.stroke();x.strokeStyle='#1b1b1b';x.setLineDash([7,7]);x.lineWidth=6;x.stroke();x.setLineDash([]);
  const c=Math.max(4,3.2*s),n=8;let pres=null,dm=1e9;
  for(const q of l){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<dm){dm=d;pres=q}
    x.save();x.translate(px(q.x),py(q.y));x.rotate(q.a);x.fillStyle='#fff';x.fillRect(-1.5*c-1.5,-n/2*c-1.5,3*c+3,n*c+3);x.fillStyle='#1b1b1b';for(let i=0;i<3;i++)for(let j=0;j<n;j++)if((i+j)%2)x.fillRect((i-1.5)*c,(j-n/2)*c,c+.2,c+.2);x.restore()}
  x.restore();return pres}
function portique(x,X,Y){x.save();x.lineCap='round';x.strokeStyle='#1b1b1b';x.lineWidth=4;x.beginPath();x.moveTo(X-38,Y);x.lineTo(X-38,Y-62);x.moveTo(X+38,Y);x.lineTo(X+38,Y-62);x.stroke();
  x.fillStyle='#ffc94d';x.fillRect(X-42,Y-84,84,24);x.fillStyle='#1b1b1b';for(let i=0;i<14;i++){x.fillRect(X-42+i*6,i%2?Y-84:Y-88,6,4);x.fillRect(X-42+i*6,i%2?Y-60:Y-64,6,4)}
  x.font='700 18px "Barlow Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('ARRIVÉE',X,Y-71.5);x.restore()}
function plaquette(x,txt,X,Y,places,W,H,haut,ville){const c=PLAQUES[ville]||EMAIL; // petite plaque de rue sur la carte ; rend sa boîte
  x.font='600 16px "Barlow Condensed","Arial Narrow",sans-serif';const T=txt.toUpperCase(),w=x.measureText(T).width+16,h=26;
  let bx=Math.max(4,Math.min(W-w-4,X-w/2)),by=Math.max(haut,Math.min(H-h-30,Y-h/2));
  const y0=by,libre=y=>y>=haut&&y+h<H-26&&!places.some(b=>bx<b.x+b.w+5&&b.x<bx+w+5&&y<b.y+b.h+5&&b.y<y+h+5);
  for(let i=0;i<=24;i++){const y=y0+(i%2?1:-1)*Math.ceil(i/2)*9;if(libre(y)){by=y;break}}
  x.fillStyle=c[0];x.beginPath();x.roundRect(bx-2,by-2,w+4,h+4,4);x.fill();x.fillStyle=c[1];x.fillRect(bx,by,w,h);x.strokeStyle=c[3];x.lineWidth=1;x.strokeRect(bx+1.5,by+1.5,w-3,h-3);
  x.fillStyle=c[2];x.textAlign='center';x.textBaseline='middle';x.fillText(T,bx+w/2,by+h/2+1);x.textBaseline='alphabetic';
  const b={x:bx,y:by,w,h};places.push(b);return b}
function repere(x,txt,X,Y,metro){x.font=(metro?'500':'700')+' 14px "Barlow Condensed",sans-serif';x.textAlign='center';
  if(metro){x.fillStyle='#f6c945';x.beginPath();x.arc(X,Y,8,0,7);x.fill();x.fillStyle='#22314f';x.font='700 12px "Barlow Condensed",sans-serif';x.fillText('M',X,Y+4);x.font='500 14px "Barlow Condensed",sans-serif';Y+=21}
  x.lineWidth=3.5;x.strokeStyle='#fff8e6';x.lineJoin='round';x.strokeText(txt,X,Y);x.fillStyle=metro?'#22314f':'#7a2a17';x.fillText(txt,X,Y)}
