// Piapia Finder. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
{
const {SP,CRED,MED}=window.DATA,G=window.GEO,R=window.RECITS,TX=window.TEXTES,$=s=>document.querySelector(s);
SP.forEach(s=>s.fr=s.fr.replace(/'/g,'’'));
const E=Object.fromEntries(SP.map(s=>[s.id,s]));
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const hasard=a=>a[Math.floor(Math.random()*a.length)];
const melange=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const SAISONS={P:['Printemps','mars à mai'],E:['Été','juin à août'],A:['Automne','sept. à nov.'],H:['Hiver','déc. à fév.']};
const MILIEUX={V:'Ville',C:'Champs et villages',F:'Forêt',R:'Bord de rivière',E:'Étang, lac ou marais',L:'Côte et estuaire',S:'Lagune',K:'Falaise marine',M:'Haute montagne',G:'Gorges et falaises'};
const RUB={d:'Je le reconnais à',t:'Taille',h:'Où il vit',q:'Où et quand en France',r:'Ce qu’il mange',n:'Son nid',o:'Ses œufs',v:'Sa voix',w:'En vol',b:'Ses habitudes',pl:'Sa plume',tr:'Ses traces',fx:'À ne pas confondre'};
const RUBTYPE={nid:'n',oeuf:'o',cri:'v',vol:'w',comportement:'b',plume:'pl',trace:'tr'};
const NOMTYPE={nid:'Ce nid est celui',oeuf:'Cet œuf est celui',cri:'Cette voix est celle',vol:'Cette silhouette est celle',comportement:'Cette scène décrit le comportement',plume:'Cette plume est celle',trace:'Cet indice vient'};
const STATUT={LC:'Préoccupation mineure',NT:'Quasi menacé',VU:'Vulnérable',EN:'En danger',CR:'En danger critique',NA:'Non évalué (espèce introduite)',HI:'Ne niche pas en France, oiseau de passage et d’hiver'};
const NIV=[{n:'Débutant',t:'Des oiseaux surtout communs. Le carnet est complet et donne leur nom. Trois choix par question, et un deuxième essai par oiseau.',q:[5,3,2],cache:0,leurres:2,essai:true},{n:'Amateur',t:'Plus d’espèces localisées. Les noms sont masqués et deux notes illisibles par page.',q:[3,3,4],cache:2},{n:'Expert',t:'Beaucoup d’oiseaux rares. Noms masqués, quatre notes illisibles par page.',q:[1,3,6],cache:4}];
// Indices qu'aucune description ne permet de départager : jamais proposés ensemble
const PAREILS={oeuf:['pouillot_veloce serin_cini linotte tarin chardonneret verdier pinson roitelet_huppe bouvreuil mesange_bleue mesange_charbonniere mesange_huppee troglodyte sittelle grimpereau hirondelle_rustique','traquet_motteux rougequeue_blanc tarier_pres tarier_patre accenteur etourneau grive_musicienne','petit_duc tourterelle_bois tourterelle pigeon_ramier hulotte cheveche effraie moyen_duc grand_duc pic_vert pic_noir pic_epeiche perruche guepier martin_pecheur rollier','becassine chevalier_guignette petit_gravelot vanneau echasse avocette','rousserolle moineau bergeronnette fauvette_tete_noire gorgebleue alouette','milan_noir milan_royal buse balbuzard circaete epervier busard_roseaux','caille perdrix_rouge','chevalier_guignette petit_gravelot vanneau echasse avocette huitrier mouette_rieuse sterne courlis engoulevent goeland_argente gallinule foulque','chocard crave choucas corneille pie geai grosbec merle','tarin chardonneret verdier pinson roitelet_huppe bouvreuil mesange_bleue mesange_charbonniere mesange_huppee troglodyte sittelle tichodrome grimpereau hirondelle_rustique tarier_patre moineau','niverolle martinet_ventre_blanc martinet cincle rougequeue_noir martin_pecheur guepier hirondelle_fenetre hirondelle_rivage pic_vert pic_noir pic_epeiche moyen_duc perruche hulotte cheveche effraie grand_duc tichodrome','grive_litorne merle pie corneille geai grive_musicienne choucas etourneau crave chocard','guillemot pingouin','gorgebleue butor outarde roitelet_huppe avocette rossignol perdrix_rouge','engoulevent choucas crave grosbec fauvette_tete_noire','cincle rougequeue_noir moyen_duc circaete grande_aigrette','epervier faucon_crecerelle faucon_pelerin grimpereau bruant_jaune pie_grieche','cincle rougequeue_noir moyen_duc perruche circaete tichodrome hirondelle_rivage rollier epervier martin_pecheur guepier hirondelle_fenetre martinet hulotte effraie grand_duc vautour_fauve pic_vert pic_noir aigle_royal cigogne busard_roseaux tadorne cygne cormoran mesange_longue_queue','grande_aigrette garde_boeufs aigrette spatule cormoran cygne heron etourneau accenteur merle butor colvert tadorne grebe_huppe fou','roitelet_huppe grimpereau mesange_huppee mesange_longue_queue sittelle troglodyte mesange_bleue mesange_charbonniere hirondelle_rustique chardonneret verdier tichodrome gorgebleue bergeronnette spatule bouvreuil','fauvette_tete_noire moineau bergeronnette alouette pie_grieche gorgebleue bruant_jaune pinson','bouvreuil tarier_patre chardonneret verdier etourneau accenteur grive_musicienne pinson','grosbec bruant_jaune loriot pinson merle corneille pie choucas crave geai','avocette huitrier echasse courlis vanneau mouette_rieuse goeland_argente outarde engoulevent grue','butor gallinule foulque perdrix_rouge tadorne colvert grue outarde grand_tetras cygne cormoran','engoulevent grue grand_tetras perdrix_rouge','pingouin goeland_argente courlis avocette huitrier corneille crave','epervier buse milan_royal balbuzard busard_roseaux circaete','martin_pecheur guepier hirondelle_fenetre martinet hulotte effraie grand_duc vautour_fauve','troglodyte sittelle mesange_bleue mesange_charbonniere hirondelle_rustique milan_royal loriot verdier chardonneret gallinule foulque moineau aigle_royal buse','merle pie corneille geai','chardonneret verdier pinson','mouette_rieuse goeland_argente vanneau','buse milan_royal aigle_royal balbuzard','faucon_crecerelle faucon_pelerin','etourneau accenteur grive_musicienne','moineau bergeronnette alouette grue','fou aigle_royal','effraie hulotte grand_duc colvert'],nid:['tourterelle_bois tourterelle pigeon_ramier','milan_noir milan_royal buse aigle_royal balbuzard corneille','linotte fauvette_tete_noire merle accenteur','serin_cini chardonneret verdier pinson','grive_litorne merle grive_musicienne','hirondelle_rochers hirondelle_fenetre hirondelle_rustique','hirondelle_rivage martin_pecheur guepier','huitrier vanneau mouette_rieuse echasse','fauvette_tete_noire merle rougegorge','engoulevent vanneau huitrier echasse','cygne foulque grue','rougequeue_noir rougegorge','perruche pic_epeiche sittelle pic_vert','mesange_bleue mesange_charbonniere','sittelle pic_epeiche','tourterelle pigeon_ramier','balbuzard aigle_royal cigogne','merle grive_musicienne','faucon_pelerin faucon_crecerelle grand_duc vautour_fauve','foulque grebe_huppe','corneille pigeon_ramier','vanneau mouette_rieuse lagopede alouette'],cri:['serin_cini linotte tarin chardonneret verdier pinson','tourterelle_bois tourterelle pigeon_ramier moyen_duc','petit_duc cheveche moyen_duc','tarier_pres traquet_motteux tarier_patre rougequeue_noir rougequeue_blanc','milan_noir milan_royal buse','rousserolle gorgebleue rossignol alouette fauvette_tete_noire','becassine chevalier_guignette','mouette_tridactyle goeland_argente mouette_rieuse','fulmar guillemot pingouin cormoran_huppe cormoran fou garde_boeufs spatule','chocard crave choucas','cassenoix geai corneille','hirondelle_rochers hirondelle_rivage hirondelle_fenetre hirondelle_rustique','martinet_ventre_blanc martinet','petit_gravelot chevalier_guignette huitrier avocette echasse','harle_bievre colvert cormoran tadorne sarcelle grebe_huppe bernache_cravant cygne','tarin chardonneret verdier pinson pinson_nord bouvreuil grosbec','grive_litorne merle pie','accenteur_alpin alouette accenteur','bernache_cravant grue','mesange_huppee mesange_longue_queue roitelet_huppe','roitelet_huppe grimpereau mesange_longue_queue','butor cygne','engoulevent hirondelle_rivage','bouvreuil grosbec pinson','choucas corneille crave','crave choucas geai','cincle bergeronnette_ruisseaux','grande_aigrette aigrette garde_boeufs heron','garde_boeufs cormoran spatule pingouin','cormoran pingouin fou','epervier faucon_crecerelle faucon_pelerin','avocette huitrier echasse','huitrier pic_vert','courlis huitrier','tadorne colvert cygne','moyen_duc grand_duc hulotte butor tourterelle','fauvette_tete_noire merle rossignol rougegorge gorgebleue','gorgebleue rossignol grive_musicienne','bruant_jaune verdier pinson','tarier_patre rougequeue_noir pie_grieche fauvette_tete_noire','cincle troglodyte accenteur','mouette_rieuse goeland_argente','pic_epeiche sittelle','geai corneille aigrette heron','heron cigogne','fou grebe_huppe corneille geai','rougegorge accenteur chardonneret verdier alouette troglodyte','merle rossignol grive_musicienne loriot','rougegorge merle rossignol alouette'],vol:['milan_noir milan_royal buse busard_roseaux circaete aigle_royal','tourterelle_bois tourterelle pigeon_ramier coucou faucon_crecerelle','caille perdrix_rouge','becassine chevalier_guignette courlis','mouette_tridactyle mouette_rieuse goeland_argente fulmar','chocard crave choucas corneille','hirondelle_rochers hirondelle_rivage hirondelle_rustique hirondelle_fenetre martinet guepier','martinet_ventre_blanc martinet hirondelle_rustique faucon_pelerin faucon_crecerelle guepier','harle_bievre bernache_cravant spatule cigogne grue flamant','grande_aigrette aigrette heron butor','hirondelle_rivage hirondelle_rustique hirondelle_fenetre martinet','crave corneille choucas','busard_roseaux buse circaete milan_royal aigle_royal','epervier faucon_crecerelle','spatule cigogne grue flamant','cormoran grue cigogne cygne','avocette echasse','buse aigle_royal','grue flamant','faucon_pelerin faucon_crecerelle','goeland_argente mouette_rieuse','aigrette heron','vautour_fauve gypaete aigle_royal','buse corneille crave rollier','balbuzard mouette_rieuse','hirondelle_rustique guepier','faucon_pelerin guepier'],comportement:['milan_noir milan_royal','tarier_pres tarier_patre pie_grieche rollier rougequeue_blanc traquet_motteux','traquet_motteux rougequeue_noir','petit_duc moyen_duc','linotte serin_cini chardonneret tarin pinson','serin_cini verdier','pouillot_veloce roitelet_huppe mesange_bleue','tourterelle_bois tourterelle pigeon_ramier','caille perdrix_rouge','becassine courlis','mouette_tridactyle mouette_rieuse fulmar','guillemot pingouin macareux fou harle_bievre grebe_huppe','cormoran_huppe cormoran','chocard crave choucas','hirondelle_rochers hirondelle_fenetre hirondelle_rivage hirondelle_rustique martinet_ventre_blanc martinet','tarin mesange_bleue chardonneret','cassenoix geai corneille','accenteur_alpin accenteur niverolle','pinson_nord pinson','hulotte grand_duc','aigrette heron grande_aigrette garde_boeufs','spatule avocette flamant tadorne','faucon_crecerelle circaete','martin_pecheur balbuzard sterne','pic_noir pic_epeiche','crave choucas','hirondelle_fenetre hirondelle_rivage','perruche moineau','roitelet_huppe mesange_huppee mesange_bleue','grosbec bouvreuil','alouette bruant_jaune','fauvette_tete_noire rossignol','tarier_patre pie_grieche rollier','pingouin macareux fou','epervier faucon_pelerin'],plume:['becassine courlis perdrix_rouge','circaete buse'],trace:['effraie hulotte grand_duc cheveche','cassenoix pic_noir pic_epeiche']};
const pareils=(t,a,b)=>a===b||(PAREILS[t]||[]).some(g=>{g=g.split(' ');return g.includes(a)&&g.includes(b)});
const PROPRE=new Set('V'.split(''));

/* ---------- présence ---------- */
function present(id,s,b,dep,nom){
  return E[id].p.some(([ss,bb,dd])=>{
    if(!ss.includes(s)||!bb.includes(b))return false;
    if(dd[0]==='@')return dd.split(' ').some(x=>nom.includes(x.slice(1).replace(/'/g,'’')));
    if(dd[0]==='='&&!dd.slice(1).split(' ').includes(dep))return false;
    const g=E[id].g?.[s];
    if(g===undefined)return !dd||(dd[0]==='-'?!dd.slice(1).split(' ').includes(dep):dd.split(' ').includes(dep));
    return !g||(g[0]==='-'?!g.slice(1).split(' ').includes(dep):g.split(' ').includes(dep));
  });
}
const LX=G.lieux.map(([nom,type,b,x,y,dep])=>({nom:nom.replace(/'/g,'’'),type,b,x,y,dep}));
const RV=G.rivieres.map(([nom,x,y,dep])=>({nom:/^[AEIOUY]/.test(nom)?'Bords de l’'+nom:({Rhône:1,Rhin:1,Doubs:1,Lot:1,Tarn:1,Cher:1,'Gave de Pau':1}[nom]?'Bords du ':'Bords de la ')+nom,type:'riviere',riv:nom,b:'R',x,y,dep}));
const km=(a,x,y)=>Math.hypot((a.x-x)*G.K,a.y-y)*111.2;
const RAYON={V:55,F:45,E:45,L:35,S:40,K:45,M:40,G:45,R:30};
const SANSCHAMPS=new Set(['75','92','93','94']);
function sorties(x,y,dep){
  const out=[],pris=new Set();
  // la ville la plus proche, du même département si possible ; pas de champs à Paris ni en petite couronne
  const v=LX.filter(l=>l.type==='ville').sort((a,b)=>km(a,x,y)+(a.dep===dep?0:200)-km(b,x,y)-(b.dep===dep?0:200))[0];
  const add=l=>{if(l&&!pris.has(l.nom)){pris.add(l.nom);out.push({...l,km:Math.round(km(l,x,y))})}};
  for(const b of 'VRFESLKMG'){
    const c=(b==='R'?RV:LX.filter(l=>l.b===b&&l.type!=='parc')).map(l=>[km(l,x,y),l]).filter(a=>a[0]<RAYON[b]).sort((a,b)=>a[0]-b[0])[0];
    if(c)add(c[1]);
  }
  if(v&&!SANSCHAMPS.has(dep))out.splice(1,0,{nom:'Champs autour '+deLieu(v.nom),type:'champs',ville:v.nom,b:'C',x,y,dep,km:0});
  LX.filter(l=>l.type==='parc').map(l=>[km(l,x,y),l]).filter(a=>a[0]<60).sort((a,b)=>a[0]-b[0]).slice(0,2).forEach(a=>add(a[1]));
  return out;
}
const deLieu=n=>/^Le /.test(n)?'du '+n.slice(3):/^La /.test(n)?'de '+n:/^[AEIOUYÉÈ]/.test(n)?'d’'+n:'de '+n;
const dansDep=(x,y)=>{const px=(x-G.X0)*G.K*G.S,py=(G.Y1-y)*G.S;let m=null;for(const el of document.querySelectorAll('#carte path.d')){const pt=$('#carte').createSVGPoint();pt.x=px;pt.y=py;if(el.isPointInFill(pt))return el.dataset.c}return m};

/* ---------- difficulté ---------- */
// Part des couples lieu + saison où l'espèce peut être rencontrée
const TOUS=[...LX,...RV.filter((_,i)=>i%6===0),...LX.filter(l=>l.type==='ville'&&!SANSCHAMPS.has(l.dep)).map(l=>({...l,b:'C',type:'champs',ville:l.nom,nom:'Champs autour '+deLieu(l.nom)}))];
// Oiseaux qu'on peut rencontrer dans un milieu à une saison, hors espèces cantonnées à un ou deux sites
const VU={};for(const l of TOUS)for(const k of 'PEAH')for(const e of SP)if(present(e.id,k,l.b,l.dep,l.nom)){const c=VU[k+l.b]||(VU[k+l.b]={});c[e.id]=(c[e.id]||0)+1}
const plausible=(id,s,b)=>(VU[s+b]?.[id]||0)>2;
for(const s of SP){let n=0;for(const l of TOUS)for(const k of 'PEAH')if(present(s.id,k,l.b,l.dep,l.nom))n++;s.cov=n/TOUS.length/4;s.rare=s.cov>.22?1:s.cov>.09?2:s.cov>.03?3:4}
const etoiles=c=>Math.min(6,E[c.id].rare+(E[c.id].f.length>1?1:0)+(c.cache.length>2?1:0));
const points=c=>etoiles(c)*(c.es?5:10); // es : trouvé au deuxième essai, points divisés par deux
const sosie=(a,b)=>E[a].f.includes(b)||E[b].f.includes(a);

/* ---------- partie ---------- */
const CLE='piapia-v1';let S=null,vue='accueil',carte={s:'P',x:null,y:null,dep:null,v:[0,0,1000]};
const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(S))}catch(e){}};
function tirage(niv){
  const cfg=NIV[niv];
  for(let k=0;k<300;k++){
    const ids=[...melange(SP.filter(s=>s.rare===1)).slice(0,cfg.q[0]),...melange(SP.filter(s=>s.rare===2)).slice(0,cfg.q[1]),...melange(SP.filter(s=>s.rare>2)).slice(0,cfg.q[2])].map(s=>s.id);
    if(ids.length<10)continue;
    if(couverture(ids)<=7&&ids.every(id=>types(id,ids).length))return melange(ids).map(id=>{
      const vis=types(id,ids).map(t=>RUBTYPE[t]),garde=new Set(melange(vis).slice(0,cfg.cache>2?2:3));
      const c=melange('t h q r n o v w b pl tr fx'.split(' ').filter(r=>E[id][r]&&!garde.has(r)&&r!=='h')).slice(0,cfg.cache);
      return{id,cache:c,ok:false}});
  }
}
function couverture(ids){let reste=new Set(ids),n=0;while(reste.size&&n<11){let best=[];for(const l of TOUS)for(const k of 'PEAH'){const t=[...reste].filter(i=>present(i,k,l.b,l.dep,l.nom));if(t.length>best.length)best=t}if(!best.length)return 99;best.forEach(i=>reste.delete(i));n++}return n}
// scène adaptée à la saison et au milieu de l'expédition
const scene=(id,s,b)=>(E[id].sc.find(x=>(!s||x[0].includes(s))&&(!b||!x[1]||x[1].includes(b)))||[])[2];
const a=(t,id,s,b)=>t==='comportement'?!!scene(id,s,b):!!(MED[id]&&MED[id][t==='cri'?'son':t]);
function leurres(t,id,ids,s,b){return SP.map(s=>s.id).filter(o=>!ids.includes(o)&&a(t,o,s,b)&&(t!=='comportement'||!b||plausible(o,s,b))&&!pareils(t,o,id)&&!ids.some(c=>pareils(t,o,c)))}
// indices que le texte du carnet ne suffit pas à reconnaître : jamais à deviner, seulement en leurre
const LEURRESEUL={oeuf:'fou mesange_charbonniere mesange_bleue moineau pic_vert pic_noir martin_pecheur coucou flamant grue buse gypaete vautour_fauve loriot lagopede mesange_huppee mesange_longue_queue perruche grand_tetras choucas bergeronnette_ruisseaux hirondelle_rivage crave pingouin epervier busard_roseaux spatule echasse tadorne outarde perdrix_rouge rollier cygne cormoran grande_aigrette butor martinet_ventre_blanc petit_gravelot'.split(' '),vol:['corneille','mouette_rieuse','rollier','faucon_crecerelle'],cri:['mesange_bleue','foulque','gallinule'],nid:['rougegorge'],plume:['goeland_argente']};
function types(id,ids,s,b){return Object.keys(RUBTYPE).filter(t=>!(LEURRESEUL[t]||[]).includes(id)&&a(t,id,s,b)&&E[id][RUBTYPE[t]]&&leurres(t,id,ids,s,b).length>=3)}
const ids=()=>S.carnet.map(c=>c.id),page=id=>S.carnet.findIndex(c=>c.id===id);
const score=(S)=>{const b=S.carnet.filter(c=>c.ok).reduce((t,c)=>t+points(c),0),eco=S.carnet.every(c=>c.ok)?10-S.exp.length:0;return{b,eco,t:Math.round(b*(1+eco/10))}};
function recit(l,s){
  const zone=l.b==='M'?'mont':TX.zc[l.dep]||'oc',propre=l.riv?TX.riv[l.riv]:TX.lieu[l.nom],P=[hasard(TX.climat[zone][s])];
  if(l.b==='C')P.push(l.type==='parc'&&propre?propre+' '+{P:'Les talus sont en fleurs et les insectes de retour.',E:'Les foins sont faits, et l’herbe coupée attire du monde.',A:'Les premiers labours commencent et les baies mûrissent dans les haies.',H:'Les parcelles sont vides, et l’on voit loin entre les arbres nus.'}[s]:(!l.ville?`Le chemin file entre deux haies, dans le ${l.nom.replace(/^P/,'p')}. `:hasard([`Vous quittez ${l.ville} à vélo. Après les dernières maisons, les champs commencent.`,`À la sortie ${deLieu(l.ville)}, vous laissez la route pour un chemin entre deux parcelles.`])+' ')+TX.pays[TX.zp[l.dep]||'openfield'][s]);
  else{
    P.push(propre?propre:hasard(R.milieu[l.b]).replace('{lieu}',l.nom));
    P.push(l.b==='F'?TX.bois[TX.bl[l.nom]||TX.zb[l.dep]||'ouest'][s]:TX.msais[l.b==='L'&&zone==='med'?'Lm':l.b][s]);
  }
  return P.map(maj);
}
function partir(l){
  const s=carte.s,f=melange(S.carnet.filter(c=>!c.ok&&present(c.id,s,l.b,l.dep,l.nom)).map(c=>c.id)),n=f.length;
  const compte=x=>maj(x.replaceAll('{n}',['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix'][n]));
  S.exp.push({lieu:l.nom,b:l.b,s,dep:l.dep,res:[],n,ids:f});
  S.cur={file:f,k:0,etape:n?'intro':'rate',txt:[...recit(l,s),n?compte(hasard(R.compte[n===1?1:'n'])):hasard(R.rate)]};
  vue='exp';garder();rendre(true);
}
const maj=t=>t.replace(/(^|[.!?] )([a-zàéèêô])/g,(m,p,c)=>p+c.toUpperCase());
function proches(liste,id,exp){ // d'abord les oiseaux présents ici, ou au moins dans ce milieu à cette saison ; parmi eux, les faux amis
  const n=o=>(present(o,exp.s,exp.b,exp.dep,exp.lieu)?3.6:plausible(o,exp.s,exp.b)?3:0)+(E[id].f.includes(o)||E[o].f.includes(id)?1.5:0)+Math.random();
  return liste.map(o=>[n(o),o]).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);
}
// trois leurres ; deux seulement en Débutant, sans sosie d'un oiseau du carnet
function tirerLeurres(liste,id,e){
  const n=NIV[S.niv].leurres;if(!n)return proches(liste,id,e).slice(0,3);
  const a=liste.filter(o=>!ids().some(c=>sosie(o,c))),b=liste.filter(o=>!sosie(o,id));
  return proches(a.length>=n?a:b.length>=n?b:liste,id,e).slice(0,n);
}
const compter=t=>NIV[S.niv].leurres?t.replace(', et vous n’aurez qu’une photo','').replace(/quatre/g,'trois').replace(/Quatre/g,'Trois'):t;
function lancerIndice(){
  const c=S.cur,e=S.exp.at(-1),id=c.file[c.k],p=S.carnet[page(id)];
  let T=types(id,ids(),e.s,e.b).filter(t=>!p.cache.includes(RUBTYPE[t]));if(!T.length)T=types(id,ids(),e.s,e.b);if(!T.length)T=types(id,ids());
  if('AH'.includes(e.s)&&T.some(t=>!'nid oeuf'.includes(t)))T=T.filter(t=>t!=='nid'&&t!=='oeuf');
  const vus=(p.vus||[]);const neufs=T.filter(t=>!vus.includes(t)&&t!==c.type);c.type=hasard(neufs.length?neufs:T);p.vus=[...vus,c.type];
  c.choix=melange([id,...tirerLeurres(leurres(c.type,id,ids(),e.s,e.b),id,e)]);c.sel=null;c.essai=null;c.non=null;c.etape='indice';
  // si un candidat ne peut pas vivre ici, le récit parle d'un guide que l'on consulte, pas de quatre oiseaux sur place
  const ici=c.choix.every(o=>o===id||plausible(o,e.s,e.b)||present(o,e.s,e.b,e.dep,e.lieu));c.txt=[compter(hasard(!ici&&R.guide[c.type]||R.indice[c.type]))];nt().r=null;
  garder();rendre(true);
}
function valider(){
  const c=S.cur,e=S.exp.at(-1),id=c.file[c.k],ind=c.etape==='indice',p=S.carnet[page(id)];
  c.juste=c.sel===id&&(ind||c.pg===page(id));
  if(!c.juste&&NIV[S.niv].essai&&!c.essai){c.essai={t:ind?c.type:'photo',sel:c.sel,pg:c.pg};c.etape='essai';c.txt=[hasard(R.encore)];garder();rendre(true);return}
  const es=c.essai?{es:true}:{};
  if(!c.juste)e.res.push({id,ok:false,t:ind?c.type:'photo',sel:c.sel,...(ind?{}:{pg:c.pg}),...es});
  else if(!ind){e.res.push({id,ok:true,...es});p.ok=true;p.exp=S.exp.length;if(c.essai)p.es=true}
  c.etape=ind?'rindice':'rphoto';c.txt=[compter(hasard(ind?(c.juste?R.piste:R.fuite):c.juste?R.bravo:R.flou))];
  garder();rendre(true);
}
// Deuxième essai : la mauvaise réponse est retirée, ce qui était juste est gardé
function reessayer(){
  const c=S.cur,id=c.file[c.k],ph=c.essai.t==='photo';
  if(c.sel!==id){c.choix=c.choix.filter(o=>o!==c.sel);c.sel=null}
  if(ph&&c.pg!==page(id)){c.non=c.pg;c.pg=null}
  c.etape=ph?'photo':'indice';c.txt=['Deuxième essai, le dernier pour cet oiseau. La mauvaise réponse est retirée.'];garder();rendre(true);
}
function lancerPhoto(){
  const c=S.cur,e=S.exp.at(-1),id=c.file[c.k];
  c.choix=melange([id,...tirerLeurres(SP.map(s=>s.id).filter(o=>!ids().includes(o)&&MED[o]?.photo),id,e)]);c.sel=null;c.pg=null;c.etape='photo';nt().r=null;garder();rendre(true);
}
function suivant(){
  const c=S.cur;
  if(c.k+1<c.file.length){c.k++;lancerIndice();return}
  const e=S.exp.at(-1),n=e.res.filter(r=>r.ok).length;
  c.etape='retour';c.txt=[R.soir[e.b==='L'&&TX.zc[e.dep]==='med'?'Lm':e.b]+' '+hasard(n===e.res.length?R.retour.tout:n?R.retour.peu:R.retour.rien)];garder();rendre(true);
}
function rentrer(){S.cur=null;if(S.vis)finVisite();vue=S.exp.length>=10||S.carnet.every(c=>c.ok)?'bilan':'camp';if(vue==='bilan'){S.fin=true;archiver()}garder();rendre(true)}
/* ---------- anciennes parties et records (gardés sur l'appareil) ---------- */
const CLEH='piapia-parties-v1';let H=[],ouverte=null;
const lireH=()=>{try{H=JSON.parse(localStorage.getItem(CLEH))||[]}catch(e){H=[]}H=H.filter(p=>p&&p.carnet&&p.carnet.every(c=>E[c.id]))};
const meilleur=n=>Math.max(0,...H.filter(p=>p.niv===n).map(p=>p.pts));
function archiver(){
  if(S.arch||!S.exp.length)return;
  const sc=score(S).t,avant=H.some(p=>p.niv===S.niv)?meilleur(S.niv):null;
  S.arch=true;S.rec=sc>0&&sc>(avant??0);S.avant=avant;
  H.unshift({d:Date.now(),niv:S.niv,pts:sc,ab:!S.carnet.every(c=>c.ok)&&S.exp.length<10,exp:S.exp,carnet:S.carnet.map(({id,ok,exp,cache,es})=>({id,ok,exp,cache,es}))});
  H=H.slice(0,200);
  for(;;)try{localStorage.setItem(CLEH,JSON.stringify(H));break}catch(e){if(H.length<2)break;H.pop()} // mémoire pleine : on retire la plus ancienne
}

/* ---------- dessins ---------- */
const TEINTE={P:['#f9dcc0','#bfe0dc','#6ba36b','#3f7d55'],E:['#ffe3a1','#a8dbe6','#a8a24a','#5f7f3a'],A:['#f3c9a5','#d5d9d6','#c77b3b','#7c4a2c'],H:['#e9e4ea','#c5d8e4','#dfe9ee','#7c98a6']};
function decor(b,s,cl='decor',w=800,h=260){
  const [c0,c1,c2,c3]=TEINTE[s],id='g'+b+s+w;let f='';
  const colline=(y,c,d=0)=>`<path d="M0 ${y}Q${w*.2} ${y-40+d} ${w*.42} ${y}T${w*.8} ${y-10}T${w} ${y-16}V${h}H0Z" fill="${c}"/>`;
  const arbre=(x,y,r,c)=>`<path d="M${x} ${y}v${-r*.9}" stroke="#4a3527" stroke-width="${r*.13}"/>`+(s==='H'&&c!=='p'?`<path d="M${x} ${y-r*.7}l${-r*.5} ${-r*.7}M${x} ${y-r*.8}l${r*.5} ${-r*.8}M${x} ${y-r*.8}v${-r}" stroke="#4a3527" stroke-width="${r*.07}"/>`:`<path d="M${x-r*.75} ${y-r*.9}q${-r*.2} ${-r*.9} ${r*.75} ${-r}q${r*.95} ${r*.1} ${r*.75} ${r}q${-r*.75} ${r*.45} ${-r*1.5} 0Z" fill="${c==='p'?'#2c5b4a':c}"/>`);
  const sapin=(x,y,r)=>`<path d="M${x} ${y-r*2.2}l${r*.7} ${r*2.2}h${-r*1.4}Z" fill="#23493f"/>`;
  const eau=(y)=>`<path d="M0 ${y}H${w}V${h}H0Z" fill="#4d98ab"/><path d="M${w*.1} ${y+22}h${w*.22}M${w*.5} ${y+38}h${w*.3}M${w*.25} ${y+62}h${w*.2}" stroke="#d9f0f2" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
  const roseaux=(x0,n)=>Array.from({length:n},(_,i)=>`<path d="M${x0+i*11} ${h}q${i%2?5:-4} -60 ${i%3*4} ${-90-i%4*14}" stroke="${s==='H'?'#a58a5c':c3}" stroke-width="4" fill="none"/><path d="M${x0+i*11+i%3*4} ${h-88-i%4*14}v-20" stroke="#6b4428" stroke-width="8" stroke-linecap="round"/>`).join('');
  if(b==='V')f=colline(190,c2)+`<path d="M0 ${h}V150h70v-30l45-34 45 34v50h60v-60h90v40h40l0-84 24-44 24 44v84h60v-50l55-38 55 38v50h70v-80h80v60h62v106Z" fill="#35525c"/><path d="M95 150h16v22H95zM255 128h16v22h-16zM300 128h16v22h-16zM560 140h16v22h-16zM690 110h16v22h-16z" fill="#ffd27a"/>`+arbre(60,h,46,c3)+arbre(440,h,54,c3);
  if(b==='C')f=colline(170,c2)+colline(205,c3)+`<path d="M0 ${h}L330 200h40L210 ${h}ZM420 ${h}L400 200h34L620 ${h}Z" fill="${s==='H'?'#fff':c2}" opacity=".75"/><path d="M560 200v-42l38-26 38 26v42Z" fill="#e9dfcf"/><path d="M552 160l46-32 46 32Z" fill="#8d4433"/>`+arbre(690,214,44,c3)+arbre(120,206,34,c3);
  if(b==='F')f=colline(150,c2)+[40,130,230,330,450,540,650,750].map((x,i)=>arbre(x,210+i%3*14,70+i%2*18,i%3?c3:c2)).join('')+`<path d="M0 226Q400 196 ${w} 230V${h}H0Z" fill="${c3}"/>`;
  if(b==='R')f=colline(160,c2)+arbre(90,190,60,c3)+arbre(180,186,46,c2)+arbre(700,186,64,c3)+eau(182)+`<path d="M0 ${h}V226q120 -24 240 ${h-226}Z" fill="${c3}"/>`+`<path d="M420 206q90 -14 190 0q-90 16 -190 0Z" fill="#e9d29a"/>`;
  if(b==='E')f=colline(160,c2)+arbre(610,172,40,c3)+eau(168)+roseaux(10,16)+roseaux(660,13);
  if(b==='L')f=`<path d="M0 150H${w}V${h}H0Z" fill="#5a9fb3"/><path d="M0 186Q260 160 480 196T${w} 190V${h}H0Z" fill="#dcc08a"/><path d="M60 222q140 -18 260 4M430 236q120 -14 250 0" stroke="#8fbcc4" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M600 150v-52l10-8 10 8v52Z" fill="#fff"/><path d="M600 112h20v14h-20z" fill="#c8432b"/>`;
  if(b==='S')f=`<path d="M0 158H${w}V${h}H0Z" fill="#8cc3c4"/><path d="M0 158h${w}v8H0Z" fill="${c2}"/><path d="M90 204q150 -16 300 0q-150 18 -300 0ZM480 226q130 -14 270 0q-140 18 -270 0Z" fill="#efe9dc"/><path d="M650 158l34-34 34 34Z" fill="#fff"/>`+roseaux(8,6);
  if(b==='K')f=`<path d="M0 150H${w}V${h}H0Z" fill="#3f8ca4"/><path d="M0 74Q140 60 250 84L300 110 286 170 330 196 318 ${h}H0Z" fill="#d9d2c3"/><path d="M0 74Q140 60 250 84L300 110 260 116 0 96Z" fill="${s==='H'?'#9aa77b':c3}"/><path d="M470 190l34-58 30 14 26 44Z" fill="#b9b1a2"/><path d="M110 120v60M190 130l-10 76M250 140v50" stroke="#aba28f" stroke-width="5"/>`;
  if(b==='M')f=`<path d="M0 190L150 60l90 70L390 20l130 118 90-62L${w} 190V${h}H0Z" fill="#7f95a5"/><path d="M390 20l60 54-34 10-26-18-30 24-30-16ZM150 60l38 30-30 12-36-8ZM610 76l38 24-30 10-34-10Z" fill="#fff"/><path d="M0 200Q300 160 ${w} 206V${h}H0Z" fill="${s==='H'?'#f3f8fa':c2}"/>`+(s==='H'?'':'<path d="M120 226l26-20 30 20ZM560 232l34-26 30 26Z" fill="#8d989c"/>');
  if(b==='G')f=`<path d="M0 30H190L230 90 214 150 268 190 250 ${h}H0ZM${w} 20H590L556 84 580 140 530 186 548 ${h}H${w}Z" fill="#d8c3a0"/><path d="M0 30H190L230 90 90 84 0 92ZM${w} 20H590L556 84 680 76 ${w} 90Z" fill="${c3}"/><path d="M60 110h120M40 160h150M630 110h130M610 160h170" stroke="#b39a74" stroke-width="6" stroke-linecap="round"/><path d="M250 ${h}Q400 190 300 176H480Q560 200 548 ${h}Z" fill="#4d98ab"/>`;
  const neige=s==='H'?`<g fill="#fff" opacity=".85">${Array.from({length:26},(_,i)=>`<circle cx="${i*137%w}" cy="${i*71%h}" r="${2+i%3}"/>`).join('')}</g>`:'';
  return `<svg class="${cl}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${c1}"/><stop offset=".75" stop-color="${c0}"/></linearGradient><path d="M0 0H${w}V${h}H0Z" fill="url(#${id})"/><circle cx="${w*.68}" cy="76" r="26" fill="#fff6dc"/>${f}${neige}</svg>`;
}
const affiche=`<svg viewBox="0 0 800 560" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs><linearGradient id="ac" x2="0" y2="1"><stop stop-color="#8ec5cf"/><stop offset=".55" stop-color="#f8dcb2"/><stop offset=".7" stop-color="#f6b67d"/></linearGradient><linearGradient id="ae" x2="0" y2="1"><stop stop-color="#f3bd8c"/><stop offset=".35" stop-color="#4d98a8"/><stop offset="1" stop-color="#0c3f4d"/></linearGradient><linearGradient id="ad" x2=".3" y2="1"><stop stop-color="#33b4d8"/><stop offset="1" stop-color="#0d6f9f"/></linearGradient></defs>
<path d="M0 0H800V560H0Z" fill="url(#ac)"/><circle cx="330" cy="318" r="44" fill="#fff3d6"/><path d="M0 330Q130 280 270 322T560 306 800 326V400H0Z" fill="#a9b9a4"/><path d="M0 356Q160 318 300 350T800 340V410H0Z" fill="#5f8f86"/><path class="pres" d="M30 352c-26-50 14-82 46-70 20-34 76-18 70 20 34 10 30 46 6 52Z" fill="#2f6b62"/><path d="M640 346c-30-60 22-110 70-92 40-30 100 0 90 50v46Z" fill="#2f6b62"/>
<path d="M0 372H800V560H0Z" fill="url(#ae)"/><path d="M290 388h80M276 408h110M300 430h64M310 452h42" stroke="#fff0d0" stroke-width="5" stroke-linecap="round" opacity=".85"/><path d="M150 392q110 -16 230 0q-110 20 -230 0Z" fill="#ead39f" opacity=".9"/>
<g class="pres"><path d="M60 560q-10-120 14-190M92 560q6-110-10-170M126 560q-4-90 16-150" stroke="#0b3a3f" stroke-width="7" fill="none"/><path d="M75 366v-44M82 388v-40M143 408v-36" stroke="#5b3723" stroke-width="15" stroke-linecap="round"/></g>
<g class="perche"><path d="M800 250Q660 300 470 470" stroke="#3a281f" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M640 342q-20 40-64 52" stroke="#3a281f" stroke-width="9" fill="none" stroke-linecap="round"/>
<g transform="translate(560 150) rotate(-6)"><path d="M92 190l34 66-26 8-34-58Z" fill="#0b5d88"/><path d="M6 78C2 24 54 6 88 26c26 16 30 44 44 72 18 40 6 98-38 112-46 10-76-34-78-74Z" fill="#e8743a"/><path d="M34 30C66 2 112 22 118 62c26 34 34 92 4 144-20-20-34-60-34-92C70 108 36 76 34 30Z" fill="url(#ad)"/><path d="M14 62C18 20 60 2 92 22c16 12 18 30 12 44C80 46 46 44 14 62Z" fill="#1487b5"/><path d="M12 64L-86 84 14 88Z" fill="#1d2529"/><path d="M14 88L-70 86 16 92Z" fill="#a34a2a"/><path d="M18 92q24 14 52 2q-10 24-46 16Z" fill="#fff8ea"/><path d="M84 66q20 8 14 30q-18-2-22-18Z" fill="#fff8ea"/><path d="M26 66q26-14 50 2q-24 18-50 8Z" fill="#e8743a"/><circle cx="34" cy="62" r="8" fill="#10191c"/><circle cx="31" cy="59" r="2.6" fill="#fff"/><path d="M52 30l6 4M68 26l6 5M84 32l5 5M62 42l6 4M80 46l6 4" stroke="#8fe2f4" stroke-width="4" stroke-linecap="round"/><path d="M100 88c12 30 16 58 8 88" stroke="#7fdcf2" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M66 208l-6 22M84 210l2 20" stroke="#c6412a" stroke-width="7" stroke-linecap="round"/></g></g></svg>`;

const ICONES={d:'<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>',t:'<path d="M2 15L15 2l7 7L9 22ZM7 10l3 3M10 7l2 2M13 4l3 3M4 13l2 2"/>',h:'<path d="M12 22v-8M12 14C5 15 4 8 8 7c0-6 8-6 8 0 4 1 3 8-4 7ZM5 22h14"/>',q:'<path d="M12 21c-4-5-6-8-6-11a6 6 0 0 1 12 0c0 3-2 6-6 11Z"/><circle cx="12" cy="10" r="2"/>',r:'<path d="M3 16c3-5 5-5 7 0s5 3 5-2-2-7 1-9 5 1 4 3M18 7h.1"/>',n:'<path d="M2 12c1 6 5 8 10 8s9-2 10-8M2 12c6 3 14 3 20 0M5 16c5 2 9 2 14 0M7 11c0-5 5-5 5 1M12 12c0-5 5-5 5-1"/>',o:'<path d="M12 3c4 0 7 6 7 10a7 7 0 0 1-14 0c0-4 3-10 7-10Z"/>',v:'<path d="M4 10v4h3l5 4V6L7 10ZM15 9c2 2 2 4 0 6M18 6c4 4 4 8 0 12"/>',w:'<path d="M2 8c5-2 8 0 10 5 2-5 5-7 10-5-4 1-6 4-7 8l-3 3-3-3C8 12 6 9 2 8Z"/>',b:'<path d="M2 12c5-8 15-8 20 0-5 8-15 8-20 0Z"/><circle cx="12" cy="12" r="3"/>',pl:'<path d="M5 21L17 7M7 18C4 9 11 3 20 3c1 9-4 16-13 15ZM10 15l6-1M13 11l5-1"/>',tr:'<path d="M12 21V9M12 12L6 5M12 12l6-7M12 12V3M12 17l-3 3"/>',fx:'<path d="M3 9h18M3 15h18M17 4L7 20"/>',st:'<path d="M5 21V4h12l-2 4 2 4H5"/>',carnet:'<path d="M6 3h13v18H6ZM6 7H3M6 12H3M6 17H3M10 8h5M10 12h5"/>'};

/* ---------- écrans ---------- */
const etNom=(c,i)=>c.ok||S.niv===0?E[c.id].fr:`Oiseau n° ${i+1}`;
const noteP=c=>`<span class="pts" aria-label="difficulté ${etoiles(c)} sur 6">${'★'.repeat(etoiles(c))} ${points(c)} pts</span>`;
const credit=(id,k)=>{const c=CRED[id+'/'+k];return c?`<a href="${esc(c.p)}" target="_blank" rel="noopener">${esc(c.a)}</a>, ${esc(c.l)}`:''};
const ic=(k,t=24)=>`<svg class="ic" viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true">${ICONES[k]}</svg>`;
const mm=e=>e.oz?` Environ ${e.oz[0]} × ${e.oz[1]} mm${e.oz[2]?', mesuré sur la photo':''}.`:'';
const note=(e,k)=>esc(e[k])+(k==='o'?mm(e):'');
const cachee=(c,k)=>!c.ok&&c.cache.includes(k);
const efface=k=>`<span class="tache" role="img" aria-label="note effacée par l’eau">${{t:'plus grand qu’un',q:'de mars à octobre dans'}[k]||'quelques mots illisibles ici'}</span>`;
// Œuf dessiné à la même échelle sur toutes les pages : 1 mm = 1,15 px
function oeufEchelle(e){
  if(!e.oz)return '';const k=1.15,l=e.oz[0]*k,w=e.oz[1]*k,L=Math.max(l,40),h=w+26;
  return `<svg class="ech" viewBox="-3 -3 ${L+6} ${h}" width="${L+6}" height="${h}" role="img" aria-label="Œuf de ${e.oz[0]} sur ${e.oz[1]} millimètres, dessiné à l’échelle"><path d="M0 ${w/2}C0 ${w*.13} ${l*.2} 0 ${l*.42} 0C${l*.74} 0 ${l} ${w*.24} ${l} ${w/2}S${l*.74} ${w} ${l*.42} ${w}C${l*.2} ${w} 0 ${w*.87} 0 ${w/2}Z"/><path class="r" d="M0 ${w+8}v5h${10*k}v-5"/><text x="${10*k+5}" y="${w+15}">1 cm</text></svg>`;
}
const epingle=(c,i,k)=>{const o=(c.ep||[]).includes(k);return `<button class="ep" data-ep="${i}.${k}" aria-pressed="${o}" aria-label="${o?'Détacher':'Épingler'} : ${RUB[k]}, page ${i+1}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 3h6l-1 6 4 4v2H6v-2l4-4ZM12 15v6"/></svg></button>`};
// trois notes d'abord, pour préparer une expédition ; les autres se déplient, et le restent d'une page à l'autre
const UNE=['d','h','q'];let deplie=false;
function fiche(c,i,libre){
  const e=E[c.id],nom=libre||c.ok||S.niv===0,x=c.ok&&c.exp?S.exp[c.exp-1]:null;
  const f=(c.ok||libre)&&MED[c.id]?.photo?`<figure><img src="${MED[c.id].photo}" alt="${esc(e.fr)}"><figcaption>${x?`Observé : ${SAISONS[x.s][0].toLowerCase()}, ${esc(x.lieu)}`:esc(e.fr)}</figcaption></figure>`:'';
  const obs=l=>l.filter(k=>e[k]).map(k=>{const m=!libre&&cachee(c,k);return `<div class="obs">${ic(k)}<dt>${RUB[k]}</dt>${libre||c.ok||m?'':epingle(c,i,k)}<dd>${m?efface(k):(k==='o'?oeufEchelle(e):'')+note(e,k)}</dd></div>`}).join(''),reste=Object.keys(RUB).filter(k=>!UNE.includes(k)&&e[k]);
  return `<article class="planche entre"><header><p class="num-pl">${libre?'Guide des oiseaux':`Planche ${i+1}`}<span>${'★'.repeat(libre?e.rare:etoiles(c))}</span></p><h2>${nom?esc(e.fr):'Espèce à déterminer'}</h2><p class="lat">${nom?esc(e.la):'Nom et photo à compléter sur le terrain'}</p></header>${f}<dl>${obs(UNE)}</dl><details class="suite"${deplie?' open':''}><summary>${reste.length} autres notes</summary><dl>${obs(reste)}${nom?`<div class="obs">${ic('st')}<dt>Statut des nicheurs en France</dt><dd class="imp">${STATUT[e.st]}${e.st==='HI'?'':' (UICN, 2016)'}</dd></div>`:''}</dl></details></article>`+(nom?`<p class="credit">Sources : ${e.src.map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(', ')}.${f?' Photo : '+credit(c.id,'photo')+'.':''}</p>`:'');
}
/* ---------- notes sous la main ---------- */
// Pendant les indices : la rubrique utile de toutes les pages restantes, côte à côte, et les notes épinglées
const nt=()=>S.nt||(S.nt={o:true,r:null});
const COURT={d:'Signes distinctifs',t:'Taille',h:'Milieu',q:'Où et quand',r:'Régime',n:'Nid',o:'Œufs',v:'Voix',w:'En vol',b:'Habitudes',pl:'Plume',tr:'Traces',fx:'Sosies'};
function notes(){
  const c=S.cur,N=nt(),photo=c.etape==='photo',auto=photo?'d':RUBTYPE[c.type],r=N.r||auto,P=S.carnet.map((x,i)=>[x,i]).filter(([x])=>!x.ok),nb=P.reduce((t,[x])=>t+(x.ep||[]).length,0);
  const ligne=(x,i,k,titre)=>`<li class="${photo&&c.pg===i?'pris':''}"><button class="pg" ${photo&&c.non===i?'disabled':''} ${photo?`data-page="${i}" aria-label="Choisir la page ${i+1}" aria-pressed="${c.pg===i}"`:`data-fiche="${i}" aria-label="Ouvrir la page ${i+1}"`}>${i+1}</button><p>${S.niv===0?`<b>${esc(E[x.id].fr)}</b> `:''}${titre?`<em>${COURT[k]}.</em> `:''}${cachee(x,k)?efface(k):note(E[x.id],k)}</p>${cachee(x,k)?'':epingle(x,i,k)}</li>`;
  const l=r==='ep'?P.flatMap(([x,i])=>(x.ep||[]).map(k=>ligne(x,i,k,true))):P.filter(([x])=>E[x.id][r]).map(([x,i])=>ligne(x,i,r));
  const ordre=[auto,...Object.keys(RUB).filter(k=>k!==auto&&P.some(([x])=>E[x.id][k]))];
  const fl='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg>';
  return N.o?`<section id="notes" class="ouvert" aria-label="Vos notes"><div class="onglets"><button data-notes="ep" aria-pressed="${r==='ep'}">Épinglées${nb?` (${nb})`:''}</button>${ordre.map(k=>`<button data-notes="${k}" aria-pressed="${r===k}">${COURT[k]}</button>`).join('')}</div><button class="tir" data-notes="plier" aria-expanded="true" aria-label="Replier les notes">${fl}</button><ul class="nliste">${l.join('')||'<li><p>Rien d’épinglé pour l’instant. Touchez la punaise à côté d’une note pour la garder ici.</p></li>'}</ul></section>`:`<section id="notes"><button class="tir" data-notes="plier" aria-expanded="false"><span>${ic('carnet',22)} Vos notes : ${r==='ep'?'épinglées':COURT[r].toLowerCase()}</span>${fl}</button></section>`;
}
function majNotes(haut){const n=$('#notes');if(!n)return;const y=haut?0:n.querySelector('.nliste')?.scrollTop||0,x=haut===2?0:n.querySelector('.onglets')?.scrollLeft||0;n.outerHTML=notes();const m=$('#notes');if(m.querySelector('.nliste')){m.querySelector('.nliste').scrollTop=y;m.querySelector('.onglets').scrollLeft=x}place()}
const place=()=>{const b=$('#jeu .bas'),p=$('#jeu .page');if(b&&p)p.style.paddingBottom=b.offsetHeight+24+'px'};
const index=()=>`<ol class="liste">${S.carnet.map((c,i)=>`<li><button data-fiche="${i}" class="${c.ok?'fait':''}"><b>${i+1}</b><span>${c.ok?'✓ ':''}${esc(c.ok||S.niv===0?E[c.id].fr:resume(E[c.id].d))}</span>${noteP(c)}</button></li>`).join('')}</ol>`;
const resume=t=>{t=t.split(/[.]/)[0];return t.length>70?t.slice(0,68).replace(/[ ,]+\S*$/,'')+'…':t};
function feuille(h){$('#contenu').innerHTML=h;const d=$('#feuille');if(!d.open)d.showModal();d.scrollTop=0}
const ouvrirCarnet=()=>feuille(`<h2>Votre carnet</h2>${index()}<p class="credit">Dans une page, balayez vers la gauche ou la droite pour passer à la suivante ou à la précédente.</p>`);
function ouvrirFiche(i){feuille(`<button class="nu" data-a="carnet">← Toutes les pages</button><div id="livre"><div id="pg" class="feuillet" data-n="${i}">${fiche(S.carnet[i],i)}</div></div><div class="rang" id="rang" style="margin-top:12px">${voisines(i)}</div>`);preparer()}
const voisines=i=>`<button data-fiche="${(i+9)%10}">← Page ${(i+9)%10+1}</button><button data-fiche="${(i+1)%10}">Page ${(i+1)%10+1} →</button>`;
const regles=()=>feuille(`<h2>Comment on joue</h2><p><b>1. Partir.</b> Lisez votre carnet, puis choisissez une saison et un lieu où vit au moins un de vos dix oiseaux.</p><p><b>2. Repérer.</b> Un seul des indices proposés vient d’un oiseau de votre carnet. Comparez-les avec vos notes.</p><p><b>3. Photographier.</b> Choisissez la photo de l’oiseau et sa page dans le carnet.</p><p>Vous avez dix expéditions au plus. En cas d’erreur, l’oiseau s’échappe, mais vous pourrez le retrouver plus tard. En Débutant, vous avez d’abord un deuxième essai.</p><p><button class="fort" data-a="guidee">${S&&!S.fin?'Être guidé pas à pas':'Jouer une expédition guidée'}</button></p>
<details class="regle-plus"><summary>Lire et épingler ses notes</summary><p>Pendant les indices, les notes utiles s’affichent en bas de l’écran. La punaise garde une note dans l’onglet « Épinglées », et le numéro ouvre la page entière. Dans le carnet, balayez une page vers la gauche ou la droite pour la tourner.</p></details>
<details class="regle-plus"><summary>Le score</summary><p>Chaque oiseau rapporte 10 points par étoile, ou 5 s’il est trouvé au deuxième essai. Les étoiles comptent sa rareté dans l’espace et l’année, ses sosies et les notes illisibles. Carnet complet : 10 % de plus par expédition économisée.</p><p>À la fin, ou si vous arrêtez avant, le jeu donne toutes les solutions. Vos scores et vos journaux sont gardés dans « Mes parties ».</p></details>
<details class="regle-plus"><summary>La carte et la présence des oiseaux</summary><p>Écartez deux doigts sur la carte pour l’agrandir : les points de couleur sont des lieux précis.</p><p>Un oiseau compte comme présent s’il séjourne au moins un mois entier de la saison et s’il est régulièrement observé dans le département. Le jeu simplifie : il raisonne par département et par milieu, pas au kilomètre près.</p></details>
<p>Dans la nature, on n’approche pas d’un nid et on ne touche pas aux œufs.</p>`);
function sources(){
  const n=Object.keys(CRED).length;
  feuille(`<h2>Sources et crédits</h2><p>Logiciel libre sous licence AGPL v3, hors photos, sons et données. <a href="https://github.com/elias75015/elias75015.github.io/tree/master/piapia-finder" target="_blank" rel="noopener">Voir le code source</a></p><p>Les textes des fiches sont rédigés pour le jeu d’après les fiches d’<a href="https://www.oiseaux.net" target="_blank" rel="noopener">Oiseaux.net</a>, les cahiers d’habitats de l’INPN (Muséum national d’Histoire naturelle) des plans d’action publics et des livrets naturalistes sur les traces et les pelotes. Les plumes sont décrites d’après la photo créditée, de même que la forme des ailes quand la fiche source n’en parle pas. Les œufs photographiés viennent presque tous de la collection du Muséum de Toulouse.</p><p>Tailles des œufs : valeurs typiques publiées par le British Trust for Ornithology (<a href="https://www.bto.org/understanding-birds/birdfacts" target="_blank" rel="noopener">BTO BirdFacts</a>). Le trait de 1 cm affiché sur les photos reprend l’échelle gravée par le Muséum. Il est posé au niveau du support : l’œuf, plus proche de l’objectif, paraît un peu trop grand, jusqu’à 20 % pour les plus gros. Il sert à comparer des ordres de grandeur. Six espèces sans valeur publiée par le BTO ont été mesurées sur la photo, et la fiche le signale.</p><p>Récits de voyage : textes écrits pour le jeu. Les cours d’eau des préfectures ont été contrôlés avec Wikidata.</p><p> Chaque fiche donne ses liens.</p><p>Statuts : <a href="https://uicn.fr/wp-content/uploads/2016/09/Tableau-Liste-rouge-Oiseaux-de-France-métropolitaine.pdf" target="_blank" rel="noopener">liste rouge UICN des oiseaux de France métropolitaine, 2016</a>, catégorie des nicheurs.</p><p>Carte : IGN Admin Express (Licence ouverte) via <a href="https://github.com/gregoiredavid/france-geojson" target="_blank" rel="noopener">france-geojson</a>. Fleuves : Natural Earth, domaine public. Parcs, forêts et lacs : coordonnées Wikidata, CC0.</p><p>Présence : saisons et milieux viennent des fiches. Les départements sont corrigés par les totaux d’observations de <a href="https://www.gbif.org" target="_blank" rel="noopener">GBIF</a> (interrogé le 1er janvier 2027, 39 millions d’observations d’oiseaux en France de 2014 à 2025, sous licence CC0 ou CC BY), rapportés au nombre total d’observations du département et de la saison. Principaux jeux : <a href="https://doi.org/10.15468/aomfnb" target="_blank" rel="noopener">eBird</a>, <a href="https://doi.org/10.15468/db5mw8" target="_blank" rel="noopener">Oiseaux des Jardins</a>, <a href="https://doi.org/10.15468/2pbhz4" target="_blank" rel="noopener">Faune Occitanie</a>, <a href="https://doi.org/10.15468/mag1qr" target="_blank" rel="noopener">Sigogne</a>, <a href="https://doi.org/10.15468/ocucid" target="_blank" rel="noopener">STOC-EPS</a>, <a href="https://doi.org/10.15468/sp9mjx" target="_blank" rel="noopener">Faune-France</a>. Le milieu ne figure pas dans ces totaux.</p><h3>${n} photos et sons, tous sous licence libre</h3><p>Fichiers de Wikimedia Commons et d’iNaturalist, recadrés ou raccourcis. Le bruit de fond de quelques sons a été filtré. Les silhouettes sont tirées des photos indiquées. Chaque fichier garde sa licence d’origine.</p>${['photo','son','nid','oeuf','plume','vol','trace'].map(k=>{const l=SP.filter(s=>CRED[s.id+'/'+k]);return l.length?`<details><summary style="min-height:44px;padding:10px 0">${{photo:'Photos',son:'Cris et chants',nid:'Nids',oeuf:'Œufs',plume:'Plumes',vol:'Silhouettes en vol',trace:'Traces'}[k]} (${l.length})</summary><ul class="sources">${l.map(s=>`<li>${esc(s.fr)} : ${credit(s.id,k)}</li>`).join('')}</ul></details>`:''}).join('')}`);
}
// Guide : recherche sur les noms et le signe distinctif, filtres calculés avec les règles de présence du jeu
const RARETE={1:'Courant',2:'Assez courant',3:'Localisé',4:'Rare'};
const FG={q:'',b:'',s:'',r:'',y:0};
const plat=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim();
const ALPHA=SP.map(s=>({s,nom:' '+plat(s.fr+' '+s.la),tout:' '+plat(s.fr+' '+s.la+' '+s.d)})).sort((a,b)=>a.s.fr.localeCompare(b.s.fr,'fr'));
function filtrer(){
  const M=plat(FG.q).split(' ').filter(Boolean),L=FG.b||FG.s?PARTOUT.filter(l=>!FG.b||l.b===FG.b):null,K=FG.s||'PEAH';
  const l=ALPHA.filter(o=>M.every(m=>o.tout.includes(' '+m))&&(!FG.r||o.s.rare===+FG.r)&&(!L||L.some(l=>[...K].some(k=>present(o.s.id,k,l.b,l.dep,l.nom)))));
  const n=o=>M.every(m=>o.nom.includes(' '+m))?0:o.tout.includes(' '+M.join(' '))?1:2; // les noms, puis l'expression exacte, puis les mots séparés
  return M.length?[0,1,2].flatMap(i=>l.filter(o=>n(o)===i)):l;
}
function majGuide(){
  const l=filtrer(),actif=plat(FG.q)||FG.b||FG.s||FG.r;
  $('#g-n').textContent=l.length?`${l.length} oiseau${l.length>1?'x':''}`:'Aucun oiseau ne correspond. Essayez un autre mot ou retirez un filtre.';
  $('#g-efface').hidden=!actif;
  $('#g-liste').innerHTML=l.map(({s})=>`<li><button data-guide="${s.id}"><span>${esc(s.fr)}<small><i>${esc(s.la)}</i></small></span><span class="rar"><b>${'★'.repeat(s.rare)}</b>${RARETE[s.rare]}</span></button></li>`).join('');
}
function guide(){
  const sel=(k,nom,tous,O)=>`<label>${nom}<select data-filtre="${k}"><option value="">${tous}</option>${O.map(([v,t])=>`<option value="${v}"${FG[k]===v?' selected':''}>${t}</option>`).join('')}</select></label>`;
  feuille(`<h2>Tous les oiseaux</h2><p>Attention, ce guide donne les réponses.</p><div class="cherche" role="search"><label>Rechercher<input id="g-q" type="search" placeholder="Nom ou signe, comme « bec rouge »" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></label><div class="filtres">${sel('b','Milieu','Tous',Object.entries(MILIEUX))}${sel('s','Saison','Toutes',Object.entries(SAISONS).map(([k,v])=>[k,v[0]]))}${sel('r','Rareté','Toutes',Object.entries(RARETE))}</div></div><div class="g-etat"><p id="g-n" role="status"></p><button class="nu" id="g-efface" data-a="effacer" hidden>Tout effacer</button></div><ol class="liste guide" id="g-liste"></ol>`);
  $('#g-q').value=FG.q;majGuide();$('#feuille').scrollTop=FG.y;
}
document.addEventListener('input',e=>{if(e.target.id==='g-q'){FG.q=e.target.value;majGuide()}else if(e.target.dataset.filtre){FG[e.target.dataset.filtre]=e.target.value;majGuide()}});
document.addEventListener('keydown',e=>{if(e.target.id==='g-q'&&e.key==='Enter')e.target.blur()}); // ferme le clavier du téléphone

/* ---------- carte : zoom et étiquettes ---------- */
const departs=()=>{const l=sorties(carte.x,carte.y,carte.dep);return carte.lieu?[...l.filter(o=>o.nom===carte.lieu),...l.filter(o=>o.nom!==carte.lieu)]:l};
const PROP=G.H/G.W,vb=()=>`${carte.v[0].toFixed(1)} ${carte.v[1].toFixed(1)} ${carte.v[2].toFixed(1)} ${(carte.v[2]*PROP).toFixed(1)}`;
const pos=l=>[(l.x-G.X0)*G.K*G.S,(G.Y1-l.y)*G.S];
const GRANDES='Paris Lyon Marseille Toulouse Bordeaux Nantes Lille Strasbourg Rennes Nice Dijon Limoges Clermont-Ferrand Montpellier Tours Ajaccio Brest Caen Reims Grenoble'.split(' ');
const PTS=LX.map(l=>({l,p:pos(l),r:l.type==='ville'?(GRANDES.indexOf(l.nom)+1||40):l.type==='parc'?60:50})).sort((a,b)=>a.r-b.r);
const TEINTEB={V:'#1d2b2e',C:'#8a7400',F:'#1f7a3a',R:'#0b82bd',E:'#0d8f82',L:'#1b3f9c',S:'#c23b80',K:'#7a3fb0',M:'#7a4a2a',G:'#cc5512'};
const legende=()=>`<div class="legende"><b>Couleur des pastilles</b><ul>${Object.entries(TEINTEB).filter(([k])=>PTS.some(p=>p.l.b===k)).map(([k,c])=>`<li><i style="background:${c}"></i>${MILIEUX[k]}</li>`).join('')}</ul><small>Les pastilles des villes sont plus petites. Agrandissez la carte pour voir les autres lieux.</small></div>`;
function etiquettes(){
  const g=$('#etiq'),sv=$('#carte');if(!g)return;
  const [x,y,w]=carte.v,u=w/(sv.clientWidth||360),z=G.W/w,pris=[],out=[];
  for(const {l,p:[a,b],r} of PTS){
    if(a<x||a>x+w||b<y||b>y+w*PROP)continue;
    const ville=l.type==='ville';if(ville?(z<1.6&&r>20):z<1.9)continue;
    const nom=z>=(ville?1:2.6),f=(ville&&r<=20?13:12.5)*u,long=l.nom.length*f*.5;
    let X,bo,libre=false;
    for(X of [a+8*u,a-8*u-long]){bo=[X-2*u,b-f*.7,X+long+2*u,b+f*.55];libre=bo[0]>x&&bo[2]<x+w&&!pris.some(q=>bo[0]<q[2]&&bo[2]>q[0]&&bo[1]<q[3]&&bo[3]>q[1]);if(libre)break}
    if(ville&&!libre)continue;
    const choisi=l.nom===carte.lieu;
    out.push(ville?`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${3*u}" fill="#1d2b2e" stroke="#fff" stroke-width="${u}"/>`:`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(choisi?8:5.5)*u}" fill="${TEINTEB[l.b]}" stroke="#fff" stroke-width="${1.6*u}"/>`);
    pris.push([a-5*u,b-5*u,a+5*u,b+5*u]);if(nom&&libre){pris.push(bo);out.push(`<text x="${X.toFixed(1)}" y="${(b+f*.33).toFixed(1)}" font-size="${f.toFixed(2)}" stroke-width="${(3*u).toFixed(2)}"${ville?'':` fill="${TEINTEB[l.b]}"`}>${esc(l.nom)}</text>`)}
  }
  if(carte.x!=null){const [a,b]=pos(carte);out.push(`<g transform="translate(${a} ${b}) scale(${.42*u})"><path d="M0 0C-8-22-26-34-26-56A26 26 0 0 1 26-56C26-34 8-22 0 0Z" fill="#b93a16" stroke="#fff" stroke-width="5"/><circle cy="-56" r="9" fill="#fff"/></g>`)}
  g.innerHTML=out.join('');
}
let prevu=0;
function cadrer(x,y,w){
  w=Math.min(G.W,Math.max(G.W/9,w));const h=w*PROP;
  carte.v=[Math.min(G.W-w,Math.max(0,x)),Math.min(G.H-h,Math.max(0,y)),w];
  const sv=$('#carte');if(!sv)return;sv.setAttribute('viewBox',vb());sv.classList.toggle('zoome',w<G.W-1);
  cancelAnimationFrame(prevu);prevu=requestAnimationFrame(etiquettes);
}
// fx, fy : point de la carte (0 à 1) qui doit rester en place
function zoomer(k,fx=.5,fy=.5){
  if(!k)return cadrer(0,0,G.W);
  const [x,y,w]=carte.v,n=Math.min(G.W,Math.max(G.W/9,w/k));cadrer(x+(w-n)*fx,y+(w-n)*PROP*fy,n);
}
let glisse=false;
function brancherCarte(){
  const sv=$('#carte');if(!sv)return;etiquettes();
  let d=null;const rel=t=>{const r=sv.getBoundingClientRect();return[(t.clientX-r.left)/r.width,(t.clientY-r.top)/r.height]};
  const prise=T=>{const a=rel(T[0]),b=T[1]?rel(T[1]):a;d={n:T.length,m:[(a[0]+b[0])/2,(a[1]+b[1])/2],e:Math.hypot(a[0]-b[0],a[1]-b[1]),v:[...carte.v]}};
  const bouge=(T)=>{
    const a=rel(T[0]),b=T[1]?rel(T[1]):a,m=[(a[0]+b[0])/2,(a[1]+b[1])/2],e=Math.hypot(a[0]-b[0],a[1]-b[1]),[x,y,w]=d.v;
    if(!d.parti&&d.n===1&&Math.hypot(m[0]-d.m[0],m[1]-d.m[1])*sv.clientWidth<7)return;d.parti=true;glisse=true;
    const n=d.n>1&&d.e?Math.min(G.W,Math.max(G.W/9,w*d.e/e)):w;
    cadrer(x+d.m[0]*w-m[0]*n,y+(d.m[1]*w-m[1]*n)*PROP,n);
  };
  sv.addEventListener('touchstart',e=>{const T=[...e.touches].slice(0,2);if(T.length>1)e.preventDefault();if(T.length===1)glisse=false;prise(T)},{passive:false});
  sv.addEventListener('touchmove',e=>{const T=[...e.touches].slice(0,2);if(!d||T.length!==d.n)prise(T);if(T.length>1||carte.v[2]<G.W-1){if(e.cancelable)e.preventDefault();bouge(T)}},{passive:false});
  sv.addEventListener('touchend',e=>{const T=[...e.touches].slice(0,2);if(T.length)prise(T);else{if(glisse&&e.cancelable)e.preventDefault();d=null;setTimeout(()=>glisse=false,60)}},{passive:false});
  sv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;glisse=false;if(carte.v[2]>=G.W-1)return;prise([e]);const mv=q=>bouge([q]),up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);d=null;setTimeout(()=>glisse=false,60)};addEventListener('pointermove',mv);addEventListener('pointerup',up)});
  sv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoomer(Math.exp(-e.deltaY*.01),...rel(e))},{passive:false});
  // Safari : empêche l'agrandissement de la page
  sv.addEventListener('gesturestart',e=>e.preventDefault());
}
addEventListener('resize',()=>{etiquettes();place()});

/* ---------- première expédition guidée ---------- */
const CLEV='piapia-visite-v1';
const visiteFaite=()=>{try{return !!localStorage.getItem(CLEV)}catch(e){return true}};
function finVisite(){if(S)S.vis=false;try{localStorage.setItem(CLEV,'1')}catch(e){}}
// un lieu et une saison où vivent le plus d'oiseaux du carnet, avec une page lisible en exemple
let conseil=null;
function conseiller(){
  const cle=S.carnet.map(c=>c.id+c.ok).join();if(conseil?.cle===cle)return conseil;
  const r=S.carnet.filter(c=>!c.ok);let m={n:0};
  for(const s of 'PEAH')for(const l of LX){const t=r.filter(c=>present(c.id,s,l.b,l.dep,l.nom));if(t.length>m.n&&t.some(c=>!c.cache.includes('q')))m={n:t.length,s,l,c:t.find(c=>!c.cache.includes('q'))}}
  return conseil=m.n?{...m,cle}:{cle};
}
function visite(){
  if(!S?.vis)return'';
  const c=S.cur,deb=NIV[S.niv].essai,K=vue==='carte'?conseiller():null;let n,t,b='';
  if(vue==='camp'){n=1;t='Ce carnet décrit dix oiseaux, à trouver en dix expéditions au plus. Touchez une page pour lire où vit l’oiseau, et quand. Puis préparez votre première expédition.'}
  else if(vue==='carte'&&carte.x==null){n=2;
    t='Choisissez une saison, puis un lieu où vit au moins un de vos oiseaux.';
    if(K.l){const i=page(K.c.id),e=E[K.c.id];t+=`</p><p>Par exemple, la page ${i+1}${S.niv===0?' ('+esc(e.fr)+')':''} indique : « ${esc(e.h)} » et « ${esc(e.q)} » Essayez donc : ${esc(K.l.nom)}, ${QUAND[K.s]}.`;b='<button data-a="montrer">Montrer sur la carte</button>'}}
  else if(vue==='carte'){n=3;t='Voici les milieux à portée. Vous n’en visitez qu’un par expédition : touchez celui où vivent vos oiseaux pour partir.'+(K.l&&carte.lieu===K.l.nom&&carte.s===K.s?` Ici, c’est ${esc(K.l.nom)}, entouré en orange.`:'')}
  else if(vue==='exp'&&c.etape==='intro'){n=4;t='Le récit vous dit combien d’oiseaux de votre carnet vivent ici. Vous allez les chercher l’un après l’autre.'}
  else if(vue==='exp'&&c.etape==='rate'){n=4;t='Aucun de vos oiseaux ne vit ici à cette saison. Avant le prochain départ, relisez « Où il vit » et « Où et quand en France ».'}
  else if(vue==='exp'&&c.etape==='indice'&&!c.k&&!c.essai){n=5;t=`Un seul de ces ${deb?'trois':'quatre'} indices vient d’un oiseau de votre carnet. Comparez-les avec vos notes, en bas de l’écran. Choisissez, puis suivez la piste.`}
  else if(vue==='exp'&&c.etape==='photo'&&!c.k&&!c.essai){n=6;t='Choisissez la photo de votre oiseau, puis le numéro de sa page dans le carnet. Il faut les deux pour réussir.'}
  else if(vue==='exp'&&c.etape==='retour'){n=7;t='Un oiseau échappé peut être retrouvé lors d’une autre expédition. Moins vous utilisez de départs pour remplir le carnet, plus le score monte. La visite s’arrête ici, à vous de jouer.'}
  else return'';
  return `<aside class="visite"><p class="et">Visite guidée, étape ${n} sur 7</p><p>${t}</p><div class="rang">${b}${n<7?'<button class="nu" data-a="passer">Quitter la visite</button>':''}</div></aside>`;
}
const V={
accueil(){return `<section class="affiche">${affiche}<div><h1>Piapia Finder</h1><p>Dix oiseaux, dix expéditions, un carnet.</p></div></section><div class="page">${S&&!S.fin?`<p><button class="fort" data-a="reprendre">Reprendre la partie (${S.carnet.filter(c=>c.ok).length} trouvés, ${10-S.exp.length} départs restants)</button></p>`:''}<h2>${S&&!S.fin?'Ou commencer un nouveau carnet':'Choisissez votre carnet'}</h2>${visiteFaite()?'':'<p>La première expédition est guidée, pas à pas.</p>'}<div class="niveaux">${NIV.map((n,i)=>`<button data-niv="${i}"><b>${n.n}</b>${n.t}${H.some(p=>p.niv===i)?`<small class="record">Record : ${meilleur(i)} points</small>`:''}</button>`).join('')}</div><div class="rang">${H.length?`<button class="nu" data-a="parties">Mes parties (${H.length})</button>`:''}<button class="nu" data-a="regles">Comment on joue</button><button class="nu" data-a="guide">Guide des oiseaux</button><button class="nu" data-a="sources">Sources et crédits</button>${window.LIENS||''}</div></div>`},
camp(){const t=S.carnet.filter(c=>c.ok).length;return `<div class="page entre"><div class="barre"><button class="nu" data-a="accueil">← Accueil</button><span>${NIV[S.niv].n}</span></div>${visite()}<h2>Votre carnet</h2><p>${t} ${t>1?'oiseaux trouvés':'oiseau trouvé'} sur 10. Il vous reste ${10-S.exp.length} expédition${10-S.exp.length>1?'s':''}. Touchez une page pour lire vos notes.</p>${index()}${S.exp.length?`<h3>Journal</h3>${journal()}`:''}<p><button class="nu" data-a="finir">Terminer la partie maintenant</button></p></div><div class="bas"><div><button class="fort" data-a="carte">Préparer une expédition</button></div></div>`},
carte(){
  const t=TEINTE[carte.s],pt=carte.x!=null?[(carte.x-G.X0)*G.K*G.S,(G.Y1-carte.y)*G.S]:null;
  const l=pt?departs():[];
  return `<div class="page"><div class="barre"><button class="nu" data-a="camp">← Carnet</button><span>Expédition ${S.exp.length+1} sur 10</span></div><h2>Où et quand partir ?</h2>${pt?'':visite()}<div class="saisons">${Object.entries(SAISONS).map(([k,[n,m]])=>`<button data-saison="${k}" aria-pressed="${k===carte.s}">${n}<small>${m}</small></button>`).join('')}</div><div class="cadre"><svg id="carte" class="${carte.v[2]<G.W?'zoome':''}" viewBox="${vb()}" role="img" aria-label="Carte de France. Touchez un point pour choisir un lieu. Écartez deux doigts pour agrandir.">${Object.entries(G.dep).map(([c,[n,d]])=>`<path class="d" data-c="${c}" d="${d}" fill="${c===carte.dep?'#ffd27a':carte.s==='H'?'#eef3f4':t[2]}"/>`).join('')}<path class="riv" d="${G.riv}"/><g id="etiq" pointer-events="none"></g></svg><div class="zoom"><button data-zoom="1.8" aria-label="Agrandir la carte">+</button><button data-zoom=".55" aria-label="Réduire la carte">−</button><button data-zoom="0" aria-label="Voir toute la France" class="tout">${'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>'}</button></div></div>${legende()}<div id="sorties">${pt?`${visite()}<h3 style="margin-top:16px">${esc(G.dep[carte.dep][0])} (${carte.dep})</h3><p>Choisissez un seul milieu. Le départ est définitif.</p><div class="sorties">${l.map((o,i)=>`<button data-sortie="${i}" class="${o.nom===carte.lieu?'choisi':''}">${decor(o.b,carte.s,'',260,260)}<span><b>${esc(o.nom)}</b><small>${MILIEUX[o.b]}${o.km?`, à ${o.km} km`:''}</small></span></button>`).join('')}</div>`:'<p>Touchez la carte pour choisir votre point de départ. Écartez deux doigts pour l’agrandir et voir les noms des lieux.</p>'}</div></div><div class="bas"><div><button data-a="ouvrir">Relire le carnet</button></div></div>`},
exp(){
  const c=S.cur,e=S.exp.at(-1),id=c.file[c.k],n=c.file.length,rec=`<div class="recit entre">${c.txt.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`;
  const tete=`${decor(e.b,e.s,'intro rate retour'.includes(c.etape)?'decor':'decor bande')}<div class="page"><div class="barre"><span>${esc(e.lieu)}, ${SAISONS[e.s][0].toLowerCase()}${'intro rate retour'.includes(c.etape)?'':`<small>Oiseau ${c.k+1} sur ${n}</small>`}</span>${'rate retour'.includes(c.etape)||(c.k+1===n&&(c.etape==='rphoto'||c.etape==='rindice'&&!c.juste))?'':'<button class="nu" data-a="abandon">Abandonner</button>'}</div>${visite()}`;
  const bas=(h,lire=true)=>`</div><div class="bas">${lire===2?notes():''}<div>${lire?'<button data-a="ouvrir">Carnet</button>':''}${h}</div></div>`;
  if(c.etape==='intro')return tete+rec+bas('<button class="fort" data-a="indice">Ouvrir l’œil</button>');
  if(c.etape==='rate')return tete+rec+bas('<button class="fort" data-a="rentrer">Rentrer</button>');
  if(c.etape==='retour')return tete+rec+`<ul class="journal">${e.res.map(r=>`<li>${r.ok?'✓ '+esc(E[r.id].fr)+' photographié':'Un oiseau s’est échappé'}</li>`).join('')}</ul>`+bas(`<button class="fort" data-a="rentrer">${S.carnet.every(x=>x.ok)||S.exp.length>=10?'Faire le bilan':'Rentrer au camp'}</button>`,false);
  if(c.etape==='indice')return tete+rec+`<h3>${R.question[c.type]}</h3>${c.type==='vol'?'<p class="aide">Regardez les ailes, leur bout, la queue et le cou. Les images ne sont pas à la même échelle.</p>':''}${choix(c.type,c.choix,c.sel)}`+bas(`<button class="fort" data-a="valider" ${c.sel?'':'disabled'}>Suivre cette piste</button>`,2);
  if(c.etape==='rindice'){
    const s=E[c.sel],k=c.type==='cri'?'son':c.type,cr=credit(c.sel,k);
    return tete+`<div class="verdict ${c.juste?'oui':''}"><h3>${c.juste?'C’est un oiseau de votre carnet':'Mauvaise piste'}</h3>${c.juste?'':`<p>${NOMTYPE[c.type]} ${duNom(s)}, qui n’est pas dans votre carnet.</p><p>${esc(s[RUBTYPE[c.type]]||'')}</p>`}${cr?`<p class="credit">${c.type==='cri'?'Enregistrement':'Image'} : ${c.juste?'auteur affiché une fois l’oiseau trouvé':cr}</p>`:''}</div>${c.juste?'':vignette(c.type,c.sel)}`+rec+bas(c.juste?'<button class="fort" data-a="photo">Lever l’appareil</button>':`<button class="fort" data-a="suivant">${c.k+1<n?'Oiseau suivant':'Finir la journée'}</button>`);
  }
  if(c.etape==='essai'){
    const s=E[c.sel],ph=c.essai.t==='photo',pg=S.carnet[c.pg],bp=ph&&c.pg===page(id),t=[];
    if(ph&&c.sel===id)t.push('La photo est la bonne, mais pas la page.');
    else t.push(ph?`Cette photo montre ${leNom(s)}, qui n’est pas dans votre carnet. ${esc(s.d)}`:`${NOMTYPE[c.type]} ${duNom(s)}, qui n’est pas dans votre carnet.`);
    if(!ph&&s[RUBTYPE[c.type]])t.push(`<b>${esc(s.fr)}.</b> ${esc(s[RUBTYPE[c.type]])}`);
    if(ph)t.push(bp?`La page ${c.pg+1}, elle, est la bonne. Relisez-la et comparez avec les photos.`:`La page ${c.pg+1}${c.sel===id?'':' ne convient pas non plus : elle'} décrit ${leNom(E[pg.id])}. ${esc(E[pg.id].d)}`);
    return tete+`<div class="verdict"><h3>Pas tout à fait</h3>${t.map(x=>`<p>${x}</p>`).join('')}</div>${ph?(c.sel===id?vignette('photo',id):vignette('photo',c.sel)):vignette(c.type,c.sel)}`+rec+`<p>Vous pouvez réessayer une fois. L’oiseau rapportera deux fois moins de points.</p>`+bas('<button class="fort" data-a="reessayer">Réessayer</button>');
  }
  if(c.etape==='photo')return tete+rec+`<h3>1. Lequel photographiez-vous ?</h3>${choix('photo',c.choix,c.sel)}<h3>2. À quelle page du carnet correspond-il ?</h3><div class="num">${S.carnet.map((x,i)=>`<button data-page="${i}" ${x.ok||c.non===i?'disabled':''} class="${c.pg===i?'choisi':''}" aria-pressed="${c.pg===i}" aria-label="page ${i+1}">${i+1}</button>`).join('')}</div>`+bas(`<button class="fort" data-a="valider" ${c.sel&&c.pg!=null?'':'disabled'}>Déclencher</button>`,2);
  if(c.etape==='rphoto'){
    const s=E[c.sel],bon=c.sel===id;
    return tete+`<div class="verdict ${c.juste?'oui':''}"><h3>${c.juste?esc(s.fr)+', +'+points(S.carnet[page(id)])+' points'+(c.essai?' au deuxième essai':''):'L’oiseau s’est échappé'}</h3><p>${c.juste?esc(s.d)+(s.fx?'</p><p><b>À ne pas confondre.</b> '+esc(s.fx):''):bon?'La photo était la bonne, mais pas la page du carnet.':`Cette photo montre ${leNom(s)}, qui n’est pas dans votre carnet. ${esc(s.d)}`}</p></div>${c.juste||!bon?`<div class="planche photo"><figure><img src="${MED[c.sel].photo}" alt="${esc(s.fr)}"><figcaption>${esc(s.fr)}, <i>${esc(s.la)}</i></figcaption></figure></div><p class="credit">Photo : ${credit(c.sel,'photo')}${c.juste&&credit(id,c.type==='cri'?'son':c.type)?`. ${c.type==='cri'?'Son':'Indice'} : ${credit(id,c.type==='cri'?'son':c.type)}`:''}</p>`:''}`+rec+bas(`<button class="fort" data-a="suivant">${c.k+1<n?'Oiseau suivant':'Finir la journée'}</button>`);
  }
},
bilan(){return bilan(S,false)},
archive(){return bilan(ouverte,true)},
parties(){return `<div class="page entre"><div class="barre"><button class="nu" data-a="accueil">← Accueil</button></div><h2>Mes parties</h2><h3>Meilleurs scores</h3><div class="records">${NIV.map((n,i)=>{const l=H.filter(p=>p.niv===i).sort((a,b)=>b.pts-a.pts).slice(0,3);return `<section><h4>${n.n}</h4>${l.length?`<ol>${l.map(p=>`<li><b>${p.pts} points</b><small>${date(p.d)}</small></li>`).join('')}</ol>`:'<p>Aucune partie</p>'}</section>`}).join('')}</div><h3>Historique</h3><ol class="liste">${H.map((p,i)=>{const t=p.carnet.filter(c=>c.ok).length;return `<li><button data-partie="${i}"><b>${t}/10</b><span>${NIV[p.niv].n}, ${p.exp.length} expédition${p.exp.length>1?'s':''}${p.ab?', arrêtée avant la fin':''}<small>${date(p.d)}</small></span><span class="pts">${p.pts} pts</span></button></li>`}).join('')}</ol><p class="credit">Vos parties sont gardées sur cet appareil, dans ce navigateur. Effacer les données du site les supprime.</p></div>`}
};
const F=new Set('mesange_charbonniere mesange_bleue corneille grive_musicienne sittelle huppe hirondelle_rustique hirondelle_fenetre tourterelle buse effraie hulotte cheveche aigrette cigogne grue foulque gallinule mouette_rieuse sterne alouette bergeronnette pie mesange_huppee mesange_longue_queue fauvette_tete_noire perruche bergeronnette_ruisseaux hirondelle_rivage grande_aigrette spatule echasse avocette outarde perdrix_rouge pie_grieche gorgebleue mouette_tridactyle niverolle hirondelle_rochers grive_litorne bernache_cravant sarcelle rousserolle linotte caille tourterelle_bois becassine'.split(' '));
const duNom=s=>F.has(s.id)?'de la '+esc(s.fr):/^[AEIOUÉH]/.test(s.fr)&&!['heron','moyen_duc','harle_bievre'].includes(s.id)?'de l’'+esc(s.fr):'du '+esc(s.fr);
const leNom=s=>(F.has(s.id)?'une ':'un ')+esc(s.fr);
const regle=id=>E[id].ech?`<span class="regle" style="width:${E[id].ech*100}%"><i>1 cm</i></span>`:'';
const vignette=(t,id)=>t==='comportement'||t==='cri'?'':`<div class="grille"><div class="carte ${t==='vol'?'ombre':t==='photo'?'':'entier'}"><img src="${MED[id][t]}" alt="">${t==='oeuf'?regle(id):''}</div></div>`;
function choix(t,l,sel){
  const L='ABCD';
  if(t==='cri')return `<div class="grille texte">${l.map((o,i)=>`<div class="son ${sel===o?'choisi':''}"><button class="ecoute" data-son="${o}" aria-label="Écouter la voix ${L[i]}"><svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9Z" fill="#fff"/></svg></button><div class="onde"><i></i></div><button data-choix="${o}" aria-pressed="${sel===o}">Voix ${L[i]}</button></div>`).join('')}</div>`;
  if(t==='comportement')return `<div class="grille texte">${l.map((o,i)=>`<button class="carte mot ${sel===o?'choisi':''}" data-choix="${o}" aria-pressed="${sel===o}"><span class="l">${L[i]}</span>${esc(scene(o,S.exp.at(-1).s,S.exp.at(-1).b)||scene(o,S.exp.at(-1).s)||scene(o))}</button>`).join('')}</div>`;
  return `<div class="grille">${l.map((o,i)=>`<button class="carte ${t==='vol'?'ombre':t==='photo'||t==='nid'||t==='trace'?'':t==='oeuf'?'entier noir':'entier'} ${sel===o?'choisi':''}" data-choix="${o}" aria-pressed="${sel===o}" aria-label="Choix ${L[i]}"><img src="${MED[o][t]}" alt="" loading="eager">${t==='oeuf'?regle(o):''}<span class="l">${L[i]}</span></button>`).join('')}</div>`;
}
const journal=()=>`<ol class="journal">${S.exp.map((e,i)=>`<li><b>${i+1}. ${esc(e.lieu)}</b>, ${SAISONS[e.s][0].toLowerCase()}. ${e.n?`${e.res.filter(r=>r.ok).length} trouvé${e.res.filter(r=>r.ok).length>1?'s':''} sur ${e.n} présent${e.n>1?'s':''}.${e.ab?' Abandonnée.':''}`:'Expédition gâchée.'}</li>`).join('')}</ol>`;
/* ---------- bilan et solutions ---------- */
const date=d=>new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}).replace(/^1 /,'1er ');
const QUAND={P:'au printemps',E:'en été',A:'en automne',H:'en hiver'};
const quand=s=>{const l=[...'PEAH'].filter(k=>s.includes(k)).map(k=>QUAND[k]);return l.length===4?'toute l’année':l.length>1?l.slice(0,-1).join(', ')+' et '+l.at(-1):l[0]};
const PARTOUT=[...new Map([...TOUS.filter(l=>l.type!=='riviere'),...RV].map(l=>[l.nom+l.dep,l])).values()];
// Où et quand trouver un oiseau : par milieu, les saisons et trois lieux du jeu
function ou(id){
  const M={};for(const l of PARTOUT){const t=M[l.b]||(M[l.b]={n:0,g:{}});t.n++;const k=[...'PEAH'].filter(k=>present(id,k,l.b,l.dep,l.nom)).join('');if(k)(t.g[k]||(t.g[k]=[])).push(l)}
  return Object.entries(M).map(([b,{n,g}])=>{const x=Object.entries(g).sort((a,b)=>b[1].length-a[1].length)[0];return x&&{b,s:x[0],l:x[1],part:x[1].length/n}}).filter(Boolean).sort((a,b)=>b.l.length*b.s.length-a.l.length*a.s.length).slice(0,3).map(({b,s,l,part})=>{
    const noms=[...new Map(l.map(x=>[x.nom,x])).values()],ex=noms.length<4?noms:[0,.4,.8].map(f=>noms[Math.floor(f*noms.length)]);
    return `<li><b>${MILIEUX[b]}</b>, ${quand(s)}${part>.7?', presque partout':''} : ${ex.map(x=>esc(x.nom)+` (${x.dep})`).join(', ')}${noms.length>3?'…':'.'}</li>`}).join('');
}
// Itinéraire qui couvre le plus d'oiseaux manquants à chaque départ
function itineraire(l){
  let r=new Set(l),out=[];
  while(r.size&&out.length<10){let m=null;for(const x of PARTOUT)for(const k of 'PEAH'){const t=[...r].filter(i=>present(i,k,x.b,x.dep,x.nom));if(t.length>(m?.t.length||0))m={x,k,t}}if(!m)break;m.t.forEach(i=>r.delete(i));out.push(m)}
  return out;
}
const QUOI={nid:'le nid',oeuf:'l’œuf',cri:'la voix',vol:'la silhouette',comportement:'le comportement',plume:'la plume',trace:'la trace'};
const vig=id=>`<img src="${MED[id].photo}" alt="" loading="lazy">`;
function solution(J,e,i){
  const pres=e.ids||J.carnet.filter(c=>!(c.ok&&c.exp<=i)&&present(c.id,e.s,e.b,e.dep,e.lieu)).map(c=>c.id),n=e.res.filter(r=>r.ok).length;
  const l=pres.map(id=>{const r=e.res.find(r=>r.id===id),pg=J.carnet.findIndex(c=>c.id===id)+1;
    const t=r?.ok?(r.es?'Trouvé au deuxième essai.':'Trouvé.'):!r?(e.ab?'Expédition abandonnée avant de le photographier.':'Vous êtes parti avant de le chercher.'):!r.t?'Il s’est échappé.':r.t!=='photo'?`Échappé sur l’indice : vous avez choisi ${QUOI[r.t]} ${duNom(E[r.sel])}.`:r.sel===id?`Bonne photo, mais associée à la page ${r.pg+1}.`:`Échappé sur la photo : vous avez photographié ${leNom(E[r.sel])}.`;
    return `<li><button data-guide="${id}">${vig(id)}<span><b>${r?.ok?'✓ ':''}${esc(E[id].fr)}</b> (page ${pg})<small>${t}</small></span></button></li>`}).join('');
  return `<section class="sol"><h4>${i+1}. ${esc(e.lieu)}, ${SAISONS[e.s][0].toLowerCase()}</h4><p>${MILIEUX[e.b]}. ${pres.length?`${n} trouvé${n>1?'s':''} sur ${pres.length} présent${pres.length>1?'s':''}.`:'Aucun oiseau restant de votre carnet n’y était à cette saison.'}</p>${l?`<ul>${l}</ul>`:''}</section>`;
}
function bilan(J,ancienne){
  const s=score(J),t=J.carnet.filter(c=>c.ok).length,pts=ancienne?J.pts:s.t,m=J.carnet.filter(c=>!c.ok),vu=id=>J.exp.some(e=>(e.ids||[]).includes(id)||e.res.some(r=>r.id===id)),it=itineraire(m.map(c=>c.id));
  return `${decor('R',J.exp.at(-1)?.s||'P')}<div class="page entre">${ancienne?'<div class="barre"><button class="nu" data-a="parties">← Mes parties</button></div>':''}<h2>${ancienne?'Partie du '+date(J.d):t===10?'Carnet complet':'Fin de la partie'}</h2><p class="bilan">${pts} <span style="font-size:.35em">points</span></p>${!ancienne&&J.arch?`<p class="rec">${J.rec?(J.avant==null?'Premier score':'Nouveau record')+` en ${NIV[J.niv].n}${J.avant?`, devant ${J.avant} points`:''}.`:`Record en ${NIV[J.niv].n} : ${meilleur(J.niv)} points.`}</p>`:''}<p>${t} oiseau${t>1?'x':''} sur 10 en ${J.exp.length} expédition${J.exp.length>1?'s':''}, carnet ${NIV[J.niv].n.toLowerCase()}.${s.eco?` ${s.b} points d’oiseaux, plus ${s.eco*10} % pour ${s.eco} expédition${s.eco>1?'s':''} économisée${s.eco>1?'s':''}.`:''}</p>${ancienne?'':`<p class="recit">${R.finale[t===10?'complet':t>=5?'bon':'faible']}</p>`}${J.exp.length?`<h3>Vos expéditions, avec les solutions</h3>${J.exp.map((e,i)=>solution(J,e,i)).join('')}`:''}${m.length?`<h3>Où trouver les oiseaux manquants</h3>${m.map(c=>`<section class="sol"><ul><li><button data-guide="${c.id}">${vig(c.id)}<span><b>${esc(E[c.id].fr)}</b> (page ${J.carnet.indexOf(c)+1})<small>${vu(c.id)?'Présent lors d’une expédition, mais échappé ou non cherché.':'Jamais présent lors de vos expéditions.'}</small></span></button></li></ul><ul class="ou">${ou(c.id)}</ul></section>`).join('')}<section class="sol"><h4>Un itinéraire possible</h4><p>${it.length>1?`${it.length} expéditions suffisaient`:'Une expédition suffisait'} pour ${m.length>1?`ces ${m.length} oiseaux`:'cet oiseau'} :</p><ol class="ou">${it.map(o=>`<li><b>${esc(o.x.nom)}</b> (${o.x.dep}), ${QUAND[o.k]} : ${o.t.map(i=>esc(E[i].fr)).join(', ')}.</li>`).join('')}</ol></section>`:''}<h3>Le carnet</h3><ol class="liste">${J.carnet.map((c,i)=>`<li><button data-guide="${c.id}" class="${c.ok?'fait':''}"><b>${i+1}</b><span>${c.ok?'✓ ':''}${esc(E[c.id].fr)}</span>${noteP(c)}</button></li>`).join('')}</ol></div><div class="bas"><div>${ancienne?'<button data-a="parties">Mes parties</button>':'<button data-a="parties">Mes parties</button><button class="fort" data-a="accueil">Nouveau carnet</button>'}</div></div>`;
}

function rendre(haut){arret();$('#jeu').innerHTML=V[vue]();brancherCarte();place();if(haut)scrollTo(0,0)}
// même écran : on garde la position de la page et des notes
function rafraichir(){const y=scrollY,a=$('.nliste')?.scrollTop||0,b=$('.onglets')?.scrollLeft||0;rendre();if($('.nliste')){$('.nliste').scrollTop=a;$('.onglets').scrollLeft=b}scrollTo(0,y)}
/* ---------- sons ---------- */
let son=null;
function arret(){if(son){son.pause();son=null}document.querySelectorAll('.onde i').forEach(i=>i.style.width=0)}
function jouer(b){
  const id=b.dataset.son,meme=son&&son.dataset.id===id&&!son.paused;arret();if(meme)return;
  son=new Audio(MED[id].son);son.dataset.id=id;const i=b.parentNode.querySelector('i'),moi=son;
  son.ontimeupdate=()=>{if(moi.duration)i.style.width=100*moi.currentTime/moi.duration+'%'};
  son.play().catch(()=>{i.parentNode.textContent='Son indisponible ici'});
}
/* ---------- actions ---------- */
const A={reprendre(){const c=S.cur;if(c?.etape==='indice'&&c.type==='vol'&&c.choix.some(o=>!MED[o]?.vol))return vue='exp',lancerIndice(); // silhouette retirée depuis la sauvegarde
  vue=S.cur?'exp':S.fin?'bilan':'camp';rendre(true)},regles,guide(){guide()},effacer(){Object.assign(FG,{q:'',b:'',s:'',r:'',y:0});guide()},sources,parties(){vue='parties';rendre(true)},accueil(){vue='accueil';rendre(true)},camp(){vue='camp';rendre(true)},carte(){vue='carte';rendre(true)},ouvrir:ouvrirCarnet,carnet:ouvrirCarnet,indice:lancerIndice,valider,reessayer,abandon(){const r=10-S.exp.length;feuille(`<h2>Abandonner cette expédition ?</h2><p>Elle compte parmi vos dix expéditions. Les oiseaux déjà photographiés restent dans le carnet.</p><p>${r?`Les autres pourront être retrouvés plus tard. Il vous restera ${r} départ${r>1?'s':''}.`:'C’était votre dernière expédition : la partie se terminera, avec toutes les solutions.'}</p><div class="rang"><button class="fort" data-a="abandonOui">Abandonner l’expédition</button><button data-a="fermer">Continuer</button></div>`)},abandonOui(){$('#feuille').close();if(!S.cur)return;S.exp.at(-1).ab=true;rentrer()},passer(){finVisite();garder();rafraichir()},montrer(){const {l,s}=conseiller();Object.assign(carte,{s,x:l.x,y:l.y,dep:l.dep,lieu:l.nom});rafraichir();voirSorties()},guidee(){try{localStorage.removeItem(CLEV)}catch(e){}$('#feuille').close();if(S&&!S.fin){S.vis=true;garder();vue=S.cur?'exp':'camp'}else vue='accueil';rendre(true)},photo:lancerPhoto,suivant,rentrer,finir(){feuille('<h2>Terminer maintenant ?</h2><p>Le score sera calculé avec les oiseaux déjà trouvés, puis le jeu vous donnera toutes les solutions.</p><div class="rang"><button class="fort" data-a="finirOui">Terminer</button><button data-a="fermer">Continuer à jouer</button></div>')},finirOui(){$('#feuille').close();S.fin=true;S.cur=null;archiver();vue='bilan';garder();rendre(true)},fermer(){$('#feuille').close()}};
const voirSorties=()=>$('#sorties').scrollIntoView({behavior:'smooth',block:'nearest'});
document.addEventListener('click',ev=>{
  const sv=ev.target.closest('#carte');
  if(sv){
    if(glisse){glisse=false;return}
    const r=sv.getBoundingClientRect(),[vx,vy,vw]=carte.v,u=vw/r.width;let px=vx+(ev.clientX-r.left)*u,py=vy+(ev.clientY-r.top)*u,d=ev.target.dataset.c;carte.lieu=null;
    const q=G.W/vw>=1.9&&PTS.filter(o=>o.l.type!=='ville').map(o=>[Math.hypot(o.p[0]-px,o.p[1]-py)/u,o]).sort((a,b)=>a[0]-b[0])[0];
    if(q&&q[0]<20){const l=q[1].l;carte.lieu=l.nom;carte.dep=l.dep;carte.x=l.x;carte.y=l.y;rafraichir();voirSorties();return}
    if(!d){let m=45;for(const el of sv.querySelectorAll('path.d')){const b=el.getBBox(),q=Math.hypot(Math.max(b.x-px,0,px-b.x-b.width),Math.max(b.y-py,0,py-b.y-b.height));if(q<m){m=q;d=el.dataset.c}}}
    if(d){carte.dep=d;carte.x=px/(G.K*G.S)+G.X0;carte.y=G.Y1-py/G.S;rafraichir();voirSorties()}return}
  const b=ev.target.closest('button');if(!b)return;const D=b.dataset;
  if(b.id==='fermer')$('#feuille').close();
  else if(D.a)A[D.a]();
  else if(D.partie){ouverte=H[+D.partie];vue='archive';rendre(true)}
  else if(D.niv&&S&&!S.fin&&S.exp.length)feuille('<h2>Une partie est en cours</h2><p>Terminez-la avant d’ouvrir un nouveau carnet. Vous verrez votre score et toutes les solutions.</p><div class="rang"><button class="fort" data-a="finirOui">Terminer et voir les solutions</button><button data-a="fermer">Annuler</button></div>');
  else if(D.niv){S={niv:+D.niv,carnet:tirage(+D.niv),exp:[],cur:null,fin:false,vis:!visiteFaite()};vue='camp';carte={s:'P',x:null,y:null,dep:null,v:[0,0,1000]};garder();rendre(true)}
  else if(D.fiche)allerPage(+D.fiche);
  else if(D.guide){if($('#g-liste'))FG.y=$('#feuille').scrollTop;feuille(('bilan archive'.includes(vue)?'':'<button class="nu" data-a="guide">← Tous les oiseaux</button>')+fiche({id:D.guide,cache:[],ok:true},0,true))}
  else if(D.saison){carte.s=D.saison;rafraichir()}
  else if(D.zoom!==undefined)zoomer(+D.zoom);
  else if(D.notes){const N=nt();if(D.notes==='plier')N.o=!N.o;else N.r=D.notes;garder();majNotes(1)}
  else if(D.ep){const [i,k]=D.ep.split('.'),c=S.carnet[i],l=c.ep||[];c.ep=l.includes(k)?l.filter(x=>x!==k):[...l,k];garder();if(b.closest('#contenu'))b.outerHTML=epingle(c,+i,k);majNotes()}
  else if(D.sortie)partir(departs()[+D.sortie]);
  else if(D.son)jouer(b);
  else if(D.choix){S.cur.sel=D.choix;const k=son;if(S.cur.type==='cri'&&S.cur.etape==='indice'){document.querySelectorAll('[data-choix]').forEach(x=>{const o=x===b;x.setAttribute('aria-pressed',o);x.closest('.son').classList.toggle('choisi',o)});$('[data-a=valider]').disabled=false;garder()}else{garder();rafraichir()}}
  else if(D.page){S.cur.pg=+D.page;garder();const hors=!b.closest('#notes');rafraichir();const l=$('.nliste'),q=$('.nliste .pris');if(hors&&q)l.scrollTop=q.offsetTop-l.offsetTop-4}
});
// Tourner les pages du carnet, au doigt ou avec les boutons : le feuillet pivote sur son bord gauche.
// Seuls transform et opacity changent, pour que le téléphone anime des images déjà dessinées, sans refaire la page.
const calme=matchMedia('(prefers-reduced-motion:reduce)'),PERSP=1500;
let pret={};
document.addEventListener('toggle',e=>{if(e.target.matches?.('#contenu .suite')&&e.target.open!==deplie&&!$('#livre.tourne')){deplie=e.target.open;if($('#pg'))preparer()}},true);
function monter(n){const o=document.createElement('div');o.className='feuillet';o.dataset.n=n;o.innerHTML=fiche(S.carnet[n],n).replace('planche entre','planche')+'<i class="nuance"></i>';return o}
function preparer(){pret={};(window.requestIdleCallback||(f=>setTimeout(f,120)))(()=>{const pg=$('#pg');if(!pg||$('#livre.tourne'))return;for(const d of[1,9]){const n=(+pg.dataset.n+d)%10,o=pret[n]=monter(n);o.querySelectorAll('img').forEach(i=>i.decode?.().catch(()=>{}))}})}
// angle qui place le bord libre à d pixels du bord droit d'une page de largeur w
function angle(d,w){let a=0,b=90;for(let i=0;i<14;i++){const m=(a+b)/2,r=m*Math.PI/180;if(w*(1-Math.cos(r))*PERSP/(PERSP-w*Math.sin(r))<d)a=m;else b=m}return a}
function feuillet(v){ // v=1 : la page lue se lève et découvre la suivante ; v=-1 : la précédente se rabat dessus
  const pg=$('#pg'),livre=$('#livre'),f=$('#feuille'),n=(+pg.dataset.n+v+10)%10,y=f.scrollTop,H=f.clientHeight,w=livre.clientWidth,o=pret[n]||monter(n);
  if(!pg.querySelector('.nuance'))pg.insertAdjacentHTML('beforeend','<i class="nuance"></i>');
  pg.querySelector('.entre')?.classList.remove('entre');o.inert=true;o.style.marginTop=y+'px';o.style.maxHeight=H+'px';pg.style.maxHeight=y+H+'px'; // on n'anime que ce qui tient à l'écran
  const haut=v>0?pg:o,bas=v>0?o:pg,oh=haut.querySelector('.nuance'),ob=bas.querySelector('.nuance');haut.style.zIndex=2;
  const tr=p=>`rotateY(${-angle(p*w,w)}deg)`,leve=p=>v>0?p:1-p;let p=0;
  const pose=q=>{p=q;const a=leve(q);haut.style.transform=tr(a);oh.style.opacity=a*.35;ob.style.opacity=(1-a)*.3};
  pose(0);livre.style.perspectiveOrigin=`100% ${y+H/2-livre.offsetTop}px`;livre.classList.add('tourne');livre.append(o);
  const nettoie=e=>{e.style.cssText='';e.inert=false;e.querySelector('.nuance').style.opacity=''};
  const fin=()=>{livre.classList.remove('tourne');livre.style.perspectiveOrigin=''};
  const range=()=>{o.remove();nettoie(o);nettoie(pg);fin()};
  const garde=()=>{pg.remove();pg.id='';nettoie(pg);nettoie(o);o.id='pg';fin();$('#rang').innerHTML=voisines(n);f.scrollTop=0;preparer()};
  const va=(but,ms,apres)=>{const d=p,K=[...Array(17).keys()].map(i=>leve(d+(but-d)*(1-(1-i/16)**2.2))),opt={duration:ms,fill:'forwards'};
    const A=[haut.animate(K.map(a=>({transform:tr(a)})),opt),oh.animate(K.map(a=>({opacity:a*.35})),opt),ob.animate(K.map(a=>({opacity:(1-a)*.3})),opt)];
    A[0].onfinish=()=>{if(o.isConnected)apres();A.forEach(x=>x.cancel())}};
  return {v,pose,range,tourne:ms=>va(1,ms*(1-p)+120,garde),revient:()=>va(0,220,range)};
}
function allerPage(i){const pg=$('#pg'),v=pg?(i-pg.dataset.n+10)%10:0;
  if(calme.matches||(v!==1&&v!==9))return ouvrirFiche(i);
  if(!$('#livre.tourne'))feuillet(v===1?1:-1).tourne(450)}
{const f=$('#feuille');let g=null;
f.addEventListener('touchstart',e=>{const t=e.touches[0];if(g){cancelAnimationFrame(g.r);g.t?.range();g=null;return}
  g=$('#pg')&&!$('#livre.tourne')&&e.touches.length===1?{x:t.clientX,y:t.clientY,sens:0,dx:0,t:null}:null},{passive:true});
f.addEventListener('touchmove',e=>{if(!g)return;const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
  if(!g.sens&&Math.hypot(dx,dy)>9)g.sens=Math.abs(dx)>Math.abs(dy)*1.3?1:2;
  if(g.sens!==1)return;if(e.cancelable)e.preventDefault();g.dx=dx;if(calme.matches||!dx)return;
  const v=dx<0?1:-1;if(g.t?.v!==v){cancelAnimationFrame(g.r);g.r=0;g.t?.range();g.t=feuillet(v)}
  const G=g;G.p=Math.min(.97,Math.abs(dx)/f.clientWidth);if(!G.r)G.r=requestAnimationFrame(()=>{G.r=0;G.t.pose(G.p)})},{passive:false});
const fin=ev=>{if(!g)return;const {dx,sens,t,r,p}=g;if(r){cancelAnimationFrame(r);t.pose(p)}g=null;if(sens!==1)return;
  const ok=ev.type==='touchend'&&Math.abs(dx)>60;
  if(t)ok?t.tourne(380):t.revient();else if(ok)ouvrirFiche((+$('#pg').dataset.n+(dx<0?1:9))%10)};
f.addEventListener('touchend',fin);f.addEventListener('touchcancel',fin)}
$('#feuille').addEventListener('click',e=>{if(e.target.id==='feuille')e.target.close()});
function demarrer(h){
  try{S=h?.S??JSON.parse(localStorage.getItem(CLE))}catch(e){}
  if(S&&(!S.carnet||S.carnet.some(c=>!E[c.id])))S=null;
  if(h?.vue&&(S||h.vue==='accueil')){vue=h.vue;if(h.carte)carte={v:[0,0,1000],...h.carte}}
  lireH();if(S?.fin&&!S.arch){archiver();garder()}
  if(vue==='exp'&&!S?.cur||vue==='archive'&&!ouverte)vue='accueil';rendre();
}
demarrer();
window.PIAPIA={leurres,proches,plausible,ou,PARTOUT,get H(){return H},recit,RV,scene,SP,present,TOUS,tirage,types,couverture,get S(){return S},LX};
}
