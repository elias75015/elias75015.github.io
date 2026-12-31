// Graphe piéton : chargement, itinéraires, déplacement du personnage. Unités : mètres.
"use strict";
const V=20, RAYON=150;           // vitesse de marche x1 (m/s), multipliée par p.vit, et rayon dévoilé
const G={};
function abs(d){const o=new Float32Array(d.length);let x=0,y=0;for(let i=0;i<d.length;i+=2){x+=d[i];y+=d[i+1];o[i]=x/2;o[i+1]=y/2}return o}
function initGraphe(j){
  const n=j.nodes.length/2;G.n=n;G.names=j.names;G.x=new Float32Array(n);G.y=new Float32Array(n);
  for(let i=0;i<n;i++){G.x[i]=j.nodes[2*i]/2;G.y[i]=j.nodes[2*i+1]/2}
  G.adj=Array.from({length:n},()=>[]);
  G.e=j.edges.map(([u,v,cl,nm,z,a,d],i)=>{
    const p=abs(d),c=new Float32Array(p.length/2);
    for(let k=1;k<c.length;k++)c[k]=c[k-1]+Math.hypot(p[2*k]-p[2*k-2],p[2*k+1]-p[2*k-1]);
    G.adj[u].push(i);if(v!==u)G.adj[v].push(i);
    return{u,v,cl,nm,z,a,p,c,len:c[c.length-1]}});
  G.poi=j.poi.map(([nom,x,y,s,z])=>({nom,x:x/2,y:y/2,s,z:abs(z)}));
  G.metro=j.metro.map(([nom,x,y])=>({nom,x:x/2,y:y/2}));
  G.bord=j.paris.map(abs);
  // index spatial des arêtes, mailles de 100 m
  G.grid=new Map();
  G.e.forEach((e,i)=>{const s=new Set();for(let d=0;;d+=40){const q=ptAt(e,Math.min(d,e.len));s.add(key(q.x,q.y));if(d>=e.len)break}
    for(const k of s){let a=G.grid.get(k);if(!a)G.grid.set(k,a=[]);a.push(i)}});
}
const key=(x,y)=>Math.floor(x/100)*1000+Math.floor(y/100);
function ptAt(e,t){ // point et tangente (sens u→v) à t mètres
  const c=e.c,p=e.p;let k=1;while(k<c.length-1&&c[k]<t)k++;
  const l=c[k]-c[k-1]||1,f=Math.max(0,Math.min(1,(t-c[k-1])/l)),dx=p[2*k]-p[2*k-2],dy=p[2*k+1]-p[2*k-1];
  return{x:p[2*k-2]+dx*f,y:p[2*k-1]+dy*f,tx:dx/l,ty:dy/l}}
function dansPoly(z,x,y){let r=false;for(let i=0,j=z.length-2;i<z.length;j=i,i+=2)
  if((z[i+1]>y)!==(z[j+1]>y)&&x<(z[j]-z[i])*(y-z[i+1])/(z[j+1]-z[i+1])+z[i])r=!r;return r}
function proche(x,y,max){ // arête la plus proche d'un point
  let b=null;const vu=new Set();
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const ei of G.grid.get(key(x+i*100,y+j*100))||[]){
    if(vu.has(ei))continue;vu.add(ei);const e=G.e[ei],p=e.p;
    for(let k=1;k<e.c.length;k++){const ax=p[2*k-2],ay=p[2*k-1],dx=p[2*k]-ax,dy=p[2*k+1]-ay,l=dx*dx+dy*dy||1,f=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l)),d=Math.hypot(ax+dx*f-x,ay+dy*f-y);
      if(d<(b?b.d:max))b={d,e:ei,t:e.c[k-1]+f*Math.sqrt(l)}}}
  return b}
// Dijkstra. src : [[nœud, distance]…]. Rend {d, n, arêtes:[[e,sens]…]} ou null.
function chemin(src,but,ok){
  const D=new Float64Array(G.n).fill(Infinity),P=new Int32Array(G.n).fill(-1),fait=new Uint8Array(G.n),h=[];
  const push=(d,n)=>{let i=h.length;h.push([d,n]);while(i){const q=(i-1)>>1;if(h[q][0]<=h[i][0])break;[h[q],h[i]]=[h[i],h[q]];i=q}};
  const pop=()=>{const r=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let a=2*i+1;if(a>=h.length)break;if(a+1<h.length&&h[a+1][0]<h[a][0])a++;if(h[a][0]>=h[i][0])break;[h[a],h[i]]=[h[i],h[a]];i=a}}return r};
  for(const[n,d]of src)if(d<D[n]){D[n]=d;push(d,n)}
  while(h.length){const[d,n]=pop();if(fait[n])continue;fait[n]=1;
    if(but(n)){const l=[];let m=n;while(P[m]>=0){const e=G.e[P[m]],s=e.v===m?1:-1;l.push([P[m],s]);m=s>0?e.u:e.v}return{d,n,l:l.reverse(),src:m}}
    for(const ei of G.adj[n]){const e=G.e[ei],m=e.u===n?e.v:e.u;if(fait[m]||ok&&!ok(m))continue;const nd=d+e.len;if(nd<D[m]){D[m]=nd;P[m]=ei;push(nd,m)}}}
  return null}
// ---------- déplacement
function placer(n){const ei=G.adj[n][0],e=G.e[ei],p={e:ei,t:e.u===n?0:e.len,s:0,inp:null,auto:null,dist:0,h:1,hx:0,hy:1,bouge:false,trace:[]};maj(p);return p}
function maj(p){const q=ptAt(G.e[p.e],p.t);p.x=q.x;p.y=q.y;if(p.s){p.hx=q.tx*p.s;p.hy=q.ty*p.s;if(Math.abs(p.hx)>.2)p.h=Math.sign(p.hx)}}
// intérêt d'une arête depuis un nœud : alignement du déplacement après ~18 m avec la direction voulue
function attrait(n,ei,inp,reste=18,x0=G.x[n],y0=G.y[n],prof=0){
  const e=G.e[ei],av=e.u===n;
  if(e.len>=reste||prof>3){const l=Math.min(reste,e.len),q=ptAt(e,av?l:e.len-l),dx=q.x-x0,dy=q.y-y0,d=Math.hypot(dx,dy)||1;return(dx*inp[0]+dy*inp[1])/d}
  const m=av?e.v:e.u;let b=-1;
  for(const f of G.adj[m])if(f!==ei)b=Math.max(b,attrait(m,f,inp,reste-e.len,x0,y0,prof+1));
  if(b===-1){const dx=G.x[m]-x0,dy=G.y[m]-y0,d=Math.hypot(dx,dy)||1;b=(dx*inp[0]+dy*inp[1])/d-.6}
  return b}
function choisir(n,p){let b=null;const cur=G.e[p.e];
  for(const ei of G.adj[n]){const e=G.e[ei];let s=attrait(n,ei,p.inp);if(ei===p.e){if(p.ent&&p.ent[0]*p.inp[0]+p.ent[1]*p.inp[1]>.8)s-=.55}else if(e.nm&&e.nm===cur.nm)s+=.12;if(!b||s>b.s)b={s,ei}}
  return b}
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
      if(!b||b.s<.12)break;
      const f=G.e[b.ei];p.e=b.ei;p.t=f.u===n?.002:f.len-.002;p.s=f.u===n?1:-1;p.ent=p.inp;
    }else{
      // demi-tour seulement si le joueur a changé de direction depuis son entrée dans la voie, sinon une voie courbe le ferait osciller
      const change=!p.ent||p.ent[0]*p.inp[0]+p.ent[1]*p.inp[1]<.8;
      if(!p.s){p.s=dot>=0?1:-1;p.ent=p.inp}else if(change&&dot*p.s<-.5){p.s=-p.s;p.ent=p.inp}
      else if(change&&dot*p.s<.3){ // direction de travers : carrefour juste derrière, ou bientôt devant ?
        const dv=p.s>0?e.len-p.t:p.t,dr=e.len-dv,nr=p.s>0?e.u:e.v;
        if(dr<14&&dv>dr){const c=choisir(nr,p);if(c&&c.ei!==p.e&&c.s>.7){p.s=-p.s;p.ent=p.inp}else if(dv>40&&dot*p.s<.12)break}
        else if(dv>40&&dot*p.s<.12)break;
      }
    }
    const f=G.e[p.e],m=Math.min(r,p.s>0?f.len-p.t:p.t);p.t+=p.s*m;r-=m;p.dist+=m;if(m)p.bouge=true;
  }
  maj(p)}
// itinéraire automatique vers un point dévoilé
function allerA(p,x,y,vu){
  const c=proche(x,y,45);if(!c)return false;const e=G.e[p.e],f=G.e[c.e];
  if(c.e===p.e){p.auto=[{e:p.e,de:p.t,a:c.t}];return true}
  const r=chemin([[e.u,p.t],[e.v,e.len-p.t],],n=>n===f.u||n===f.v,n=>vu(G.x[n],G.y[n]));if(!r)return false;
  const l=[{e:p.e,de:p.t,a:r.src===e.u?0:e.len}];for(const[ei,s]of r.l)l.push({e:ei,de:s>0?0:G.e[ei].len,a:s>0?G.e[ei].len:0});
  if(l.length>1&&l[l.length-1].e===c.e){l[l.length-1].a=c.t}else l.push({e:c.e,de:r.n===f.u?0:f.len,a:c.t});
  p.auto=l;return true}
// prolonge le trajet automatique dans la même voie jusqu'au carrefour suivant
function prolonger(p,nm){
  if(!p.auto||!p.auto.length)return;let a=p.auto[p.auto.length-1],e=G.e[a.e],av=a.a>=a.de,l=0;
  a.a=av?e.len:0;let n=av?e.v:e.u,ei=a.e;
  while(l<400){const q=ptAt(G.e[ei],av?G.e[ei].len:0),dir=av?[q.tx,q.ty]:[-q.tx,-q.ty];let b=null,autre=false;
    for(const f of G.adj[n]){if(f===ei)continue;const k=G.e[f];if(k.nm!==nm){if(k.nm&&k.cl<6)autre=true;continue}const s=attrait(n,f,dir);if(s>.4&&(!b||s>b.s))b={s,f}}
    if(!b||autre&&l>25)break;ei=b.f;const k=G.e[ei];av=k.u===n;p.auto.push({e:ei,de:av?0:k.len,a:av?k.len:0});l+=k.len;n=av?k.v:k.u}}
// endroits où les rues franchissent le contour d'un lieu : c'est là que se trace la ligne d'arrivée
function franchissements(z){
  const l=[];let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<z.length;i+=2){a=Math.min(a,z[i]);c=Math.max(c,z[i]);b=Math.min(b,z[i+1]);d=Math.max(d,z[i+1])}
  const vus=new Set();for(let i=Math.floor(a/100)-1;i<=c/100+1;i++)for(let j=Math.floor(b/100)-1;j<=d/100+1;j++)for(const e of G.grid.get(key(i*100,j*100))||[])vus.add(e);
  for(const ei of vus){const e=G.e[ei];let q0=ptAt(e,0),d0=dansPoly(z,q0.x,q0.y);
    for(let t=0;t<e.len;){const u=Math.min(e.len,t+3),q=ptAt(e,u),dd=dansPoly(z,q.x,q.y);if(dd!==d0){const m=ptAt(e,(t+u)/2);if(!l.some(o=>Math.hypot(o.x-m.x,o.y-m.y)<12))l.push({x:m.x,y:m.y,a:Math.atan2(m.ty,m.tx)})}d0=dd;t=u}}
  return l}
const lieu=e=>G.names[e.nm||e.z];
// voies différentes de la voie courante atteignables à moins de `max` mètres
function croisees(p,max){
  const e0=G.e[p.e],out=new Map(),vu=new Map(),ici=lieu(e0),q=[[e0.u,p.t],[e0.v,e0.len-p.t]];
  while(q.length){q.sort((a,b)=>b[1]-a[1]);const[n,d]=q.pop();if(d>max||vu.has(n))continue;vu.set(n,d);
    for(const ei of G.adj[n]){const e=G.e[ei],l=lieu(e);if(ei===p.e)continue;
      if(l&&l!==ici&&e.len>=12){const a=e.u===n,m=ptAt(e,a?Math.min(26,e.len*.8):e.len-Math.min(26,e.len*.8)),o=out.get(l);if(!o||d<o.d-3)out.set(l,{nom:l,i:e.nm,d,x:m.x,y:m.y,ang:Math.atan2(m.y-G.y[n],m.x-G.x[n])})}
      q.push([e.u===n?e.v:e.u,d+e.len])}}
  return[...out.values()].sort((a,b)=>a.d-b.d).slice(0,5)}
