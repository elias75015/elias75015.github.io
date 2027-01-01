// CityFogWalk. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Graphe piéton : chargement, itinéraires, déplacement du personnage. Unités : mètres.
"use strict";
const V=20, RAYON=150;           // vitesse de marche de base (m/s), multipliée par p.vit, et rayon dévoilé
const VITESSES={1.5:'lente',2:'normale',2.5:'rapide'},vitesse=v=>VITESSES[v]?+v:2; // multiplicateurs proposés, normale par défaut
const G={};
function abs(d){const o=new Float32Array(d.length);let x=0,y=0;for(let i=0;i<d.length;i+=2){x+=d[i];y+=d[i+1];o[i]=x/2;o[i+1]=y/2}return o}
// Une voie. Son tracé `p` et ses distances cumulées `c` ne sont calculés qu'au premier besoin : une ville compte jusqu'à 115 000 voies.
class Voie{
  constructor(u,v,cl,nm,z,a,o,k,len){this.u=u;this.v=v;this.cl=cl;this.nm=nm;this.z=z;this.a=a;this.o=o;this.k=k;this.len=len;this._p=this._c=null}
  get p(){if(this._p)return this._p;const k=this.k,p=this._p=new Float32Array(2*k+4),D=G.d;let x=G.x[this.u],y=G.y[this.u],o=this.o;p[0]=x;p[1]=y;
    for(let i=2;i<2*k+2;i+=2){x+=D[o++]/2;y+=D[o++]/2;p[i]=x;p[i+1]=y}p[2*k+2]=G.x[this.v];p[2*k+3]=G.y[this.v];return p}
  get c(){if(this._c)return this._c;const p=this.p,c=this._c=new Float32Array(p.length/2);
    for(let k=1;k<c.length;k++)c[k]=c[k-1]+Math.hypot(p[2*k]-p[2*k-2],p[2*k+1]-p[2*k-1]);
    if(c[c.length-1]<.01)c[c.length-1]=.01; // une voie de longueur nulle ne se franchissait jamais
    return c}
}
function initGraphe(j){ // j : plan.json, produit par compacter.js
  const n=j.n.length/2,E=j.e,D=j.e.d,m=E.u.length,hyp=(a,b)=>Math.hypot(a,b);G.n=n;G.names=j.names;G.d=D;const X=G.x=new Float32Array(n),Y=G.y=new Float32Array(n);
  for(let i=0,x=0,y=0;i<n;i++){X[i]=(x+=j.n[2*i])/2;Y[i]=(y+=j.n[2*i+1])/2}
  G.adj=Array.from({length:n},()=>[]);G.e=new Array(m);
  for(let i=0,u=0,o=0;i<m;i++){u+=E.u[i];const v=u+E.v[i],k=E.k[i],x0=o;let l=0,x=X[u],y=Y[u]; // longueur arrondie comme dans `c`
    for(let q=0;q<k;q++){const dx=D[o++]/2,dy=D[o++]/2;x+=dx;y+=dy;l=Math.fround(l+hyp(dx,dy))}
    l=Math.fround(l+hyp(X[v]-x,Y[v]-y));G.adj[u].push(i);if(v!==u)G.adj[v].push(i);
    G.e[i]=new Voie(u,v,E.cl[i],E.nm[i],E.z[i],E.a[i],x0,k,l<.01?Math.fround(.01):l)}
  G.poi=j.poi.map(([nom,x,y,s,z])=>({nom,x:x/2,y:y/2,s,z:abs(z)}));
  G.metro=j.metro.map(([nom,x,y])=>({nom,x:x/2,y:y/2}));
  G.sites=j.sites.map(([nom,x,y,c])=>({nom,x:x/2,y:y/2,c})); // points touristiques : c = catégorie (voir carte.js)
  G.bord=j.bord.map(abs)}
function ptAt(e,t){ // point et tangente (sens u→v) à t mètres
  const c=e.c,p=e.p;let k=1;while(k<c.length-1&&c[k]<t)k++;
  const l=c[k]-c[k-1]||1,f=Math.max(0,Math.min(1,(t-c[k-1])/l)),dx=p[2*k]-p[2*k-2],dy=p[2*k+1]-p[2*k-1];
  return{x:p[2*k-2]+dx*f,y:p[2*k-1]+dy*f,tx:dx/l,ty:dy/l}}
function dansPoly(z,x,y){let r=false;for(let i=0,j=z.length-2;i<z.length;j=i,i+=2)
  if((z[i+1]>y)!==(z[j+1]>y)&&x<(z[j]-z[i])*(y-z[i+1])/(z[j+1]-z[i+1])+z[i])r=!r;return r}
function proches(x,y,max){ // point le plus proche sur chaque arête à moins de `max` mètres, du plus près au plus loin
  const l=[],X=G.x,Y=G.y;
  for(let ei=0;ei<G.e.length;ei++){const e=G.e[ei],r=e.len+max;if(Math.abs(X[e.u]-x)>r||Math.abs(Y[e.u]-y)>r)continue; // trop loin, quel que soit son tracé
    const p=e.p;let b=null;
    for(let k=1;k<e.c.length;k++){const ax=p[2*k-2],ay=p[2*k-1],dx=p[2*k]-ax,dy=p[2*k+1]-ay,l=dx*dx+dy*dy||1,f=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l)),d=Math.hypot(ax+dx*f-x,ay+dy*f-y);
      if(d<(b?b.d:max))b={d,e:ei,t:e.c[k-1]+f*Math.sqrt(l)}}
    if(b)l.push(b)}
  return l.sort((a,b)=>a.d-b.d)}
// Dijkstra. src : [[nœud, distance]…]. Rend {d, n, l:[[arête,sens]…], src} vers le premier nœud accepté par `but`, ou null.
// Sans `but`, rend une fonction qui donne ce même résultat pour n'importe quel nœud.
function chemin(src,but,ok){
  const D=new Float64Array(G.n).fill(Infinity),P=new Int32Array(G.n).fill(-1),fait=new Uint8Array(G.n),h=[];
  const push=(d,n)=>{let i=h.length;h.push([d,n]);while(i){const q=(i-1)>>1;if(h[q][0]<=h[i][0])break;[h[q],h[i]]=[h[i],h[q]];i=q}};
  const pop=()=>{const r=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let a=2*i+1;if(a>=h.length)break;if(a+1<h.length&&h[a+1][0]<h[a][0])a++;if(h[a][0]>=h[i][0])break;[h[a],h[i]]=[h[i],h[a]];i=a}}return r};
  for(const[n,d]of src)if(d<D[n]){D[n]=d;push(d,n)}
  const vers=n=>{if(!fait[n])return null;const l=[];let m=n;while(P[m]>=0){const e=G.e[P[m]],s=e.v===m?1:-1;l.push([P[m],s]);m=s>0?e.u:e.v}return{d:D[n],n,l:l.reverse(),src:m}};
  while(h.length){const[d,n]=pop();if(fait[n])continue;fait[n]=1;
    if(but&&but(n))return vers(n);
    for(const ei of G.adj[n]){const e=G.e[ei],m=e.u===n?e.v:e.u;if(fait[m]||ok&&!ok(m))continue;const nd=d+e.len;if(nd<D[m]){D[m]=nd;P[m]=ei;push(nd,m)}}}
  return but?null:vers}
// ---------- déplacement
function placer(n){const ei=G.adj[n][0],e=G.e[ei],p={e:ei,t:e.u===n?0:e.len,s:0,inp:null,auto:null,dist:0,h:1,hx:0,hy:1,bouge:false,trace:[]};maj(p);return p}
function maj(p){const q=ptAt(G.e[p.e],p.t);p.x=q.x;p.y=q.y;if(p.s){p.hx=q.tx*p.s;p.hy=q.ty*p.s;if(Math.abs(p.hx)>.2)p.h=Math.sign(p.hx)}}
// intérêt d'une arête depuis un nœud : alignement du déplacement après ~18 m avec la direction voulue
// `vus` : carrefours déjà traversés ; sans lui, une petite boucle semblait mener partout et on y tournait en rond
function attrait(n,ei,inp,reste=18,x0=G.x[n],y0=G.y[n],vus=[n]){
  const e=G.e[ei],av=e.u===n;
  if(e.len>=reste||vus.length>4){const l=Math.min(reste,e.len),q=ptAt(e,av?l:e.len-l),dx=q.x-x0,dy=q.y-y0,d=Math.hypot(dx,dy)||1;return(dx*inp[0]+dy*inp[1])/d}
  const m=av?e.v:e.u;let b=-1;
  if(!vus.includes(m)){const w=[...vus,m];for(const f of G.adj[m])if(f!==ei&&!w.includes(G.e[f].u===m?G.e[f].v:G.e[f].u))b=Math.max(b,attrait(m,f,inp,reste-e.len,x0,y0,w))}
  if(b===-1){const dx=G.x[m]-x0,dy=G.y[m]-y0,d=Math.hypot(dx,dy)||1;b=(dx*inp[0]+dy*inp[1])/d-.6}
  return b}
function choisir(n,p){let b=null;const cur=G.e[p.e];
  for(const ei of G.adj[n]){const e=G.e[ei];let s=attrait(n,ei,p.inp);if(ei===p.e){if(p.ent&&p.ent[0]*p.inp[0]+p.ent[1]*p.inp[1]>.8)s-=.55}else if(e.cl===8)s-=cur.cl===8&&s<.6?2:.2;else if(e.nm&&e.nm===cur.nm)s+=.12;if(!b||s>b.s)b={s,ei}}
  return b}
// En pleine voie : le sens qui rapproche le plus de la direction voulue, virages compris (vus à 6 m puis à 18 m, carrefour suivant inclus).
// 0 si aucun des deux ne va par là : le personnage attend, mais il n'est jamais retenu quand un des deux côtés convient.
function sens(p,dot){
  const e=G.e[p.e],vers=(s,l)=>{const dv=s>0?e.len-p.t:p.t;
    if(dv>=l){const q=ptAt(e,p.t+s*l),dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1;return(dx*p.inp[0]+dy*p.inp[1])/d}
    const n=s>0?e.v:e.u;let b=-1;for(const f of G.adj[n])if(f!==p.e)b=Math.max(b,attrait(n,f,p.inp,l-dv,p.x,p.y,[e.u,e.v]));
    if(G.adj[n].length<2){const dx=G.x[n]-p.x,dy=G.y[n]-p.y,d=Math.hypot(dx,dy)||1;b=(dx*p.inp[0]+dy*p.inp[1])/d-.3}
    return b};
  if(Math.abs(dot)>.7)return Math.sign(dot);
  const note=s=>Math.max(vers(s,6),vers(s,18))+(s===p.s?.1:0),a=note(1),b=note(-1);
  return Math.max(a,b)<.12?0:a>=b?1:-1}
function avancer(p,dt){
  let r=V*(p.vit||1)*dt,g=0;p.bouge=false;if(p.inp)p.auto=null;if(!p.inp){p.ent=null;if(!p.auto){p.s=0;return}}
  while(r>1e-4&&g++<60){
    if(p.auto){const a=p.auto[0];if(!a){p.auto=null;break}
      if(p.e!==a.e){p.e=a.e;p.t=a.de}
      const d=a.a-p.t,m=Math.min(r,Math.abs(d));if(d)p.s=Math.sign(d);p.t+=p.s*m;r-=m;p.dist+=m;if(m)p.bouge=true;if(m>=Math.abs(d)){p.t=a.a;p.auto.shift()}
      continue}
    const e=G.e[p.e],q=ptAt(e,p.t),dot=q.tx*p.inp[0]+q.ty*p.inp[1];
    if(p.t<=1e-3||p.t>=e.len-1e-3){ // à un nœud
      const n=p.t<=1e-3?e.u:e.v,b=choisir(n,p);
      if(!b||b.s<.12&&(G.adj[n].length>1||p.ent&&p.ent[0]*p.inp[0]+p.ent[1]*p.inp[1]>.5))break; // au bout d'une impasse, toute nouvelle direction fait repartir
      const f=G.e[b.ei];p.e=b.ei;p.t=f.u===n?.002:f.len-.002;p.s=f.u===n?1:-1;p.ent=p.inp;
    }else{
      // on ne rechoisit le sens que si le joueur a changé de direction depuis son entrée dans la voie, sinon une voie courbe le ferait osciller
      if(!p.s||!p.ent||p.ent[0]*p.inp[0]+p.ent[1]*p.inp[1]<.8){
        const s=sens(p,dot);if(!s){p.s=0;p.ent=null;break}
        p.s=s;p.ent=p.inp}
    }
    const f=G.e[p.e],m=Math.min(r,p.s>0?f.len-p.t:p.t);p.t+=p.s*m;r-=m;p.dist+=m;if(m)p.bouge=true;
  }
  maj(p)}
// Itinéraire automatique vers un point dévoilé. Le point touché peut tomber sur l'autre côté d'une rue tracée en deux voies :
// on compare toutes les voies voisines du doigt, longueur à marcher comprise, au lieu de prendre la plus proche à tout prix.
function allerA(p,x,y,vu){
  const e=G.e[p.e],l=proches(x,y,45).slice(0,16);if(!l.length)return false;
  const vers=chemin([[e.u,p.t],[e.v,e.len-p.t]],null,n=>vu(G.x[n],G.y[n]));let b=null;
  for(const c of l){const f=G.e[c.e];
    if(c.e===p.e){const m=Math.abs(c.t-p.t)+2.5*c.d;if(!b||m<b.m)b={m,c,r:null}}
    else for(const[n,reste]of[[f.u,c.t],[f.v,f.len-c.t]]){const r=vers(n);if(r){const m=r.d+reste+2.5*c.d;if(!b||m<b.m)b={m,c,r}}}}
  if(!b)return false;const{c,r}=b;
  if(!r){p.auto=[{e:p.e,de:p.t,a:c.t}];return true}
  const f=G.e[c.e],q=[{e:p.e,de:p.t,a:r.src===e.u?0:e.len}];for(const[ei,s]of r.l)q.push({e:ei,de:s>0?0:G.e[ei].len,a:s>0?G.e[ei].len:0});
  if(q.length>1&&q[q.length-1].e===c.e)q[q.length-1].a=c.t;else q.push({e:c.e,de:r.n===f.u?0:f.len,a:c.t});
  p.auto=q;return true}
// prolonge le trajet automatique dans la même voie jusqu'au carrefour suivant
function prolonger(p,nm){
  if(!p.auto||!p.auto.length)return;let a=p.auto[p.auto.length-1],e=G.e[a.e],av=a.a>=a.de,l=0;
  a.a=av?e.len:0;let n=av?e.v:e.u,ei=a.e;
  while(l<400){const q=ptAt(G.e[ei],av?G.e[ei].len:0),dir=av?[q.tx,q.ty]:[-q.tx,-q.ty];let b=null,autre=false;
    for(const f of G.adj[n]){if(f===ei||G.e[f].cl===8)continue;const k=G.e[f];if(k.nm!==nm){if(k.nm&&k.cl<6)autre=true;continue}const s=attrait(n,f,dir);if(s>.4&&(!b||s>b.s))b={s,f}}
    if(!b||autre&&l>25)break;ei=b.f;const k=G.e[ei];av=k.u===n;p.auto.push({e:ei,de:av?0:k.len,a:av?k.len:0});l+=k.len;n=av?k.v:k.u}}
const lieu=e=>G.names[e.nm||e.z];
// voies différentes de la voie courante atteignables à moins de `max` mètres
function croisees(p,max){
  const e0=G.e[p.e],out=new Map(),vu=new Map(),ici=lieu(e0),q=[[e0.u,p.t],[e0.v,e0.len-p.t]];
  while(q.length){q.sort((a,b)=>b[1]-a[1]);const[n,d]=q.pop();if(d>max||vu.has(n))continue;vu.set(n,d);
    for(const ei of G.adj[n]){const e=G.e[ei],l=lieu(e);if(ei===p.e)continue;
      if(l&&l!==ici&&e.len>=12){const a=e.u===n,m=ptAt(e,a?Math.min(26,e.len*.8):e.len-Math.min(26,e.len*.8)),o=out.get(l);if(!o||d<o.d-3)out.set(l,{nom:l,i:e.nm,d,x:m.x,y:m.y,ang:Math.atan2(m.y-G.y[n],m.x-G.x[n])})}
      q.push([e.u===n?e.v:e.u,d+e.len])}}
  return[...out.values()].sort((a,b)=>a.d-b.d).slice(0,5)}
