// CityFogWalk. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Personnages : trente-six silhouettes, au masculin et au féminin. L'écharpe et l'anneau au sol portent la couleur du joueur.
"use strict";
const METIERS=[['Le promeneur','La promeneuse'],['Le policier','La policière'],['Le manifestant','La manifestante'],['L’éboueur','L’éboueuse'],['Le boulanger','La boulangère'],['L’homme d’affaires','La femme d’affaires'],['Le tennisman','La tenniswoman'],['Le boucher','La bouchère'],['Le joueur d’accordéon','La joueuse d’accordéon'],['Le pizzaïolo','La pizzaïola'],['Le cow-boy','La cow-girl'],['Le danseur de flamenco','La danseuse de flamenco'],['Le serveur','La serveuse'],['Le baigneur','La baigneuse'],['Le maire','La maire'],['Le supporter','La supportrice'],['L’ouvrier de chantier','L’ouvrière de chantier'],
  ['Le journaliste','La journaliste'],['Le chevalier','La chevalière'],['Le soldat','La soldate'],['Le hippie','La hippie'],['Le hipster','La hipster'],['Le punk','La punk'],['Le pirate','La pirate'],['Le cambrioleur','La cambrioleuse'],['Le robot','La robote'],['Le chef étoilé','La cheffe étoilée'],['Le peintre','La peintre'],['Le chanteur','La chanteuse'],['Le danseur de french cancan','La danseuse de french cancan'],['L’itamae, maître sushi','L’itamae, maître sushi'],['Le matelot','La matelot'],['Le pilote de Formule 1','La pilote de Formule 1'],['Le médecin','La médecin'],['Le pompier','La pompière'],['Le philosophe','La philosophe']];
const AVATARS=METIERS.length*2, nomAvatar=a=>METIERS[a>>1][a&1]; // numéro pair : masculin, impair : féminin
const hautAvatar=a=>({2:72,4:58,9:58,11:56,12:56,15:70,18:60,22:58,25:58,26:66,28:58,29:60,35:60})[a>>1]||52; // hauteur, pour placer le nom et cadrer le portrait
// Six teintes de peau, de la plus claire à la plus foncée, réparties à parts proches ; une par personnage [masculin, féminin]
const PEAUX=['#f7d3b5','#eab98f','#d39a6a','#b0764a','#8a5535','#5f3a26'],TEINTES=[[1,4],[4,1],[2,0],[0,3],[5,0],[3,5],[5,2],[1,3],[2,4],[1,5],[4,1],[2,3],[0,5],[3,1],[0,4],[4,2],[2,4],
  [3,0],[1,4],[5,2],[0,3],[1,5],[0,2],[3,1],[2,4],[0,0],[4,1],[0,5],[5,3],[2,0],[1,2],[4,3],[3,5],[5,1],[2,4],[1,3]];
// bas, haut, manches, cheveux ; nu : jambes nues sous un short ou une jupe ; pied : chaussures
const TENUES=[
  {bas:'#22314f',haut:'#fff',man:'#fff',ch:['#4a2f1c','#1d1512']},
  {bas:'#1a2440',haut:'#263a6b',man:'#263a6b',ch:['#2a1c12','#c08a3e']},
  {bas:'#3d5a80',haut:'#7a3b8f',man:'#7a3b8f',ch:['#1d1512','#b5432a']},
  {bas:'#1f7a45',haut:'#23935a',man:'#23935a',ch:['#a5622e','#2a1c12']},
  {bas:'#8b93a5',haut:'#fdfdfb',man:'#fdfdfb',ch:['#1d1512','#d9a441']},
  {bas:'#2b2f38',haut:'#2b2f38',man:'#2b2f38',ch:['#2a1c12','#3b2416']},
  {bas:'#ffffff',haut:'#ffffff',man:'#ffffff',ch:['#1d1512','#5a3a20'],nu:1,sem:'#ffffff'},
  {bas:'#33415c',haut:'#fdfdfb',man:'#fdfdfb',ch:['#8c3f1f','#4a2f1c']},
  {bas:'#2d2a26',haut:'#f2ead8',man:'#f2ead8',ch:['#6e6a66','#1d1512']},
  {bas:'#3a3a3a',haut:'#fdfdfb',man:'#fdfdfb',ch:['#1d1512','#2a1c12']},
  {bas:'#3f5f8f',haut:'#c9503a',man:'#c9503a',ch:['#1d1512','#d9a441'],pied:'#6b3f1f'},
  {bas:'#1b1b1f',haut:'#1b1b1f',man:'#fdfdfb',ch:['#1d1512','#1d1512']},
  {bas:'#1f2126',haut:'#fdfdfb',man:'#fdfdfb',ch:['#c08a3e','#1d1512']},
  {bas:'#1f7fc4',haut:'#e2543f',ch:['#1d1512','#7a3f1d'],nu:1,pieds:1},
  {bas:'#24304f',haut:'#24304f',man:'#24304f',ch:['#b9b6b0','#2a1c12']},
  {bas:'#2b3350',haut:'#f4c430',man:'#f4c430',ch:['#1d1512','#4a2f1c'],pied:'#f4f4f4'},
  {bas:'#3a5276',haut:'#f0701e',man:'#d9d2c0',ch:['#4a2f1c','#1d1512'],pied:'#8a5a2b'},
  {bas:'#3b4252',haut:'#cfae7c',man:'#cfae7c',ch:['#1d1512','#b5432a'],pied:'#5a3416'},
  {bas:'#8d98a5',haut:'#2f4f9e',man:'#b4bec9',ch:['#4a2f1c','#1d1512'],pied:'#6f7a87'},
  {bas:'#5d6b3a',haut:'#6b7a43',man:'#6b7a43',ch:['#1d1512','#4a2f1c'],pied:'#2a2118'},
  {bas:'#4f78b0',haut:'#f2a33a',man:'#e8743b',ch:['#a5622e','#2a1c12'],pied:'#8a5a2b'},
  {bas:'#26324d',haut:'#b23a35',man:'#b23a35',ch:['#6b3a1c','#1d1512'],pied:'#a8642e'},
  {bas:'#8f2433',haut:'#1d1d22',man:'#1d1d22',ch:['#39c24a','#f03f9a']},
  {bas:'#3a2c28',haut:'#8e1f2b',man:'#fdf6e3',ch:['#1d1512','#8c3f1f'],pied:'#2a1a12'},
  {bas:'#26282e',haut:'#f4f4f0',man:'#f4f4f0',ch:['#2a1c12','#1d1512']},
  {bas:'#7b8896',haut:'#aebac6',man:'#8d9aa8',ch:['#7b8896','#7b8896'],pied:'#4d5864'},
  {bas:'#26282e',haut:'#fdfdfb',man:'#fdfdfb',ch:['#1d1512','#d9a441']},
  {bas:'#5b5148',haut:'#5d8fc0',man:'#5d8fc0',ch:['#c4622a','#1d1512'],pied:'#5a3416'},
  {bas:'#17171c',haut:'#d9a520',man:'#d9a520',ch:['#1d1512','#2a1c12'],pied:'#f4f4f4'},
  {bas:'#1b1b1f',haut:'#c9202e',man:'#1b1b1f',ch:['#1d1512','#b5432a']},
  {bas:'#26324d',haut:'#fdfdfb',man:'#fdfdfb',ch:['#1d1512','#1d1512'],pied:'#8a5a2b'},
  {bas:'#fdfdfb',haut:'#fdfdfb',man:'#fdfdfb',ch:['#2a1c12','#1d1512']},
  {bas:'#d3202c',haut:'#d3202c',man:'#d3202c',ch:['#1d1512','#4a2f1c'],pied:'#f4f4f4'},
  {bas:'#3f9fb5',haut:'#fdfdfb',man:'#fdfdfb',ch:['#1d1512','#c08a3e'],pied:'#f4f4f4'},
  {bas:'#1d2740',haut:'#1d2740',man:'#1d2740',ch:['#4a2f1c','#1d1512']},
  {bas:'#f3ecdb',haut:'#f3ecdb',ch:['#b9b6b0','#4a2f1c'],nu:1,pieds:1}];
function perso(x,X,Y,p,t,coul,nom,av=0){
  const k=(av>>1)%METIERS.length,f=av&1,T=TENUES[k],te=TEINTES[k][f],peau=k===25?'#d3dbe3':PEAUX[te],manche=k===29&&f?peau:T.man||peau,ch=T.ch[f],m=p.bouge?Math.sin(t*15):0,R=(c,a,b,l,h,r=0)=>{x.fillStyle=c;x.beginPath();x.roundRect(a,b,l,h,r);x.fill()},
    L=(c,w,...q)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let i=0;i<q.length;i+=2)x.lineTo(q[i],q[i+1]);x.stroke()},
    P=(c,...q)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<q.length;i+=2)x.lineTo(q[i],q[i+1]);x.fill()},
    O=(c,a,b,r,s=r,i=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,r,s,i,0,7);x.fill()},
    mot=(s,a,b,c,z,l)=>{x.save();x.translate(a,b);x.scale(p.h,1);x.fillStyle=c;x.font=`700 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(s,0,0,l);x.restore()};
  x.save();x.translate(X,Y);O('#0004',0,1,12,5);x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.ellipse(0,1,13,5.5,0,0,7);x.stroke();x.strokeStyle=coul;x.lineWidth=2.6;x.stroke();
  x.save();x.scale(p.h,1);x.translate(0,-Math.abs(m)*2);x.lineCap='round';x.lineJoin='round';
  // ce qui passe derrière le corps
  if(k===2){const b=m*.06+Math.sin(t*2)*.03;x.save();x.translate(9,-20);x.rotate(b);L('#8a5a2b',2.2,0,6,0,-28);R('#fffdf2',-13,-47,26,19,1.5);x.strokeStyle='#1b1b1b';x.lineWidth=.8;x.strokeRect(-13,-47,26,19);mot(f?'ENSEMBLE':'NON !',0,-37,'#c4302b',f?7.6:12,23);x.restore()}
  if(k===3){L('#8a5a2b',2,-11-m*2,-34,-9-m*2,-6);P('#3fbf6a',-14-m*2,-6,-4-m*2,-6,-2-m*2,1,-17-m*2,1)}
  if(k===15){const b=Math.sin(t*3)*.12;x.save();x.translate(9,-20);x.rotate(.12+b*.5);L('#8a5a2b',2,0,5,0,-46);x.fillStyle=coul;x.beginPath();x.moveTo(0,-46);x.quadraticCurveTo(-8,-50+b*20,-13,-46);x.quadraticCurveTo(-19,-42-b*20,-25,-45);x.lineTo(-25,-31);x.quadraticCurveTo(-19,-28-b*20,-13,-32);x.quadraticCurveTo(-8,-36+b*20,0,-32);x.closePath();x.fill();x.strokeStyle='#fff';x.lineWidth=1;x.stroke();O('#fff',-13,-39,3.6);x.restore()}
  if(k===16){L('#8a5a2b',2.2,-11-m*2,-31,-9-m*2,-8);P('#9aa3ad',-13-m*2,-9,-5-m*2,-9,-5.5-m*2,-2,-9-m*2,1,-12.5-m*2,-2);L('#8a5a2b',2.2,-13.5-m*2,-31.5,-8.5-m*2,-30.7)}
  if(k===18){L('#7b8794',3,-9,-24,-12,-17);P('#e8edf2',-19,-25,-7,-25,-7,-14,-13,-7,-19,-14);P('#c9202e',-17.6,-23.6,-8.4,-23.6,-8.4,-14.5,-13,-9,-17.6,-14.5);R('#f2c230',-13.9,-23.6,1.8,13);R('#f2c230',-17.6,-19.4,9.2,1.8)}
  if(k===19){R('#4b5730',-14,-27,9,15,3);R('#3c4626',-14.6,-18,6,6,1.6);R('#8a8458',-13.6,-30,8.6,3.6,1.8)}
  if(k===20){O(ch,-5,-28,5,9,.2);if(f)O(ch,-6.5,-22,4,8,.15)}
  if(k===24){O('#b98d52',-13,-20+m,8,9.5,.25);P('#b98d52',-11,-27+m,-5,-30+m,-7,-24+m);L('#7a5426',1.6,-10.5,-26.4+m,-7,-25+m);mot('€',-14,-19+m,'#5a3c18',10)}
  if(k===29&&f){const b=Math.sin(t*5)*.8;for(const[c,q]of[['#c9202e',17],['#fff',14.6],['#f58fb0',11.8],['#fff',9]]){for(let i=0;i<=8;i++){const a=-.45+i*(Math.PI+.9)/8;O(c,Math.cos(a)*q,-12+Math.sin(a)*q*.62+(i%2?b:-b)*.5,3.1)}x.fillStyle=c;x.beginPath();x.ellipse(0,-12,q,q*.62,0,-.45,Math.PI+.45);x.fill()}}
  if(k===31){x.save();x.translate(-12,-17+m);x.rotate(.35);R('#2f4f7f',-5,-11,10,20,4);R('#fdfdfb',-5,-7,10,1.4);L('#e8dcc0',1.4,-3,-11,3,-11);x.restore()}
  if(f&&k!==5&&k!==4&&k!==11&&k!==12&&k!==13&&k!==14&&k!==20&&k!==21&&k!==22&&k!==25&&k!==26&&k!==29&&k!==30&&k!==35){O(ch,-6.5,-30,4.2,7.5,.25);if(k===6||k===1)O(ch,-10.5-m,-29,2.8,6.5,.5)}
  // jambes
  const jb=T.nu||k===11&&f?peau:T.bas;const jambeBois=k===23&&!f,leve=k===29;
  if(jambeBois){L(jb,5,-2.5,-11,-2.8+m*2.5,-7);L('#b07a40',2.4,-2.8+m*2.5,-6,-3+m*5,.3)}else L(jb,T.nu?4:5,-2.5,-11,-3+m*5,-1);
  if(leve){const a=-.5+Math.sin(t*5)*.35,c=Math.cos(a),s=Math.sin(a);L(jb,4.8,2.5,-11.5,3+c*14,-11.5+s*14);L(f?'#c9202e':'#1b1b1b',4,3+c*14,-11.5+s*14,3+c*15-s*4,-11.5+s*15+c*-4)}else L(jb,T.nu?4:5,2.5,-11,3-m*5,-1);
  if(T.nu&&!T.pieds){L('#fff',4,-2.9+m*4.4,-3.5,-3+m*5,-1.5);L('#fff',4,2.9-m*4.4,-3.5,3-m*5,-1.5)}
  const pied=T.pieds?peau:T.pied||(T.nu?'#e8eef5':'#1b1b1b');if(!jambeBois)L(pied,3.5,-3+m*5,-.5,m*5,-.5);if(!leve)L(pied,3.5,3-m*5,-.5,6-m*5,-.5);
  if(k===20)for(const a of[-3+m*5,3-m*5])P(T.bas,a-2,-7,a+2,-7,a+4.2,-.6,a-4,-.6);
  if(k===21)for(const a of[-3+m*5,3-m*5])R('#8fa3c4',a-2.7,-4.4,5.4,1.7,.6);
  if(k===22)for(const a of[-3+m*5,3-m*5]){L('#e8b23a',.7,a-1.8,-5,a+1.8,-5);L('#1b1b1b',.7,a,-8,a,-2)}
  if(k===34)for(const a of[-3+m*5,3-m*5]){R('#e6f23c',a*.9-2.7,-6,5.4,2.4);R('#dfe6ea',a*.9-2.7,-5.3,5.4,1)}
  if(k===35)for(const a of[-3+m*5,3-m*5]){L('#8a5a2b',1.3,a-1.5,1.2,a+4,1.2);L('#8a5a2b',1,a-1.6,-3.4,a+1.6,-3.4);L('#8a5a2b',1,a+1,-1.8,a+2.2,.8)}
  if(k===18)for(const a of[-3+m*5,3-m*5])O('#d3dbe3',a*.9,-5.6,2.6,2.2);
  if(k===32)for(const a of[-3+m*5,3-m*5])L('#fff',1.2,a*.85-1.6,-8,a-1.6,-3);
  // buste
  const bat=Math.sin(t*5)*1.2;
  if(k===11){L(manche,4.2,-6,-23,-12,-30,-9,-40+bat);O(peau,-9,-41+bat,2.1);R('#3a1f14',-11,-44.5+bat,4,3,1.4)}
  else if(k===29&&f){L(manche,3.6,-6,-22,-14,-18);O(peau,-15,-17.5,2)}
  else{L(manche,4.4,-6,-22,-8-m*4,-14);if(k===16)L('#f0701e',4.6,-6,-22,-6.8-m*1.6,-19);if(k===23&&!f){R('#3a3f47',-9.9-m*4,-14,3.2,2.4,.6);x.strokeStyle='#c3cad2';x.lineWidth=1.3;x.beginPath();x.arc(-8.9-m*4,-9.2,2.3,-1.5,2.8);x.stroke()}else O(k===32?'#fff':k===18?'#8d98a5':peau,-8.3-m*4,-12.4,2)}
  R(k===13&&!f?peau:k===11&&f?'#c9202e':T.haut,-7.5,-26,15,17,5);
  x.save();x.beginPath();x.roundRect(-7.5,-26,15,17,5);x.clip();
  if(k===0){for(let i=0;i<4;i++)R('#22314f',-8,-23.5+i*4.2,16,1.8)}
  if(k===1){R('#fff',-8,-19.5,16,4.6);mot('POLICE',.6,-17,'#1a2440',4.6,13);R('#11182c',-8,-11.6,16,2.4);R('#e8c14a',1,-11.6,3,2.4)}
  if(k===2){L('#5c2a6e',1,0,-26,0,-9);R('#5c2a6e',-5,-14,10,4,1)}
  if(k===3){R('#e6f23c',-8,-20,16,3.2);R('#dfe6ea',-8,-19,16,1.2);R('#e6f23c',-8,-14,16,3.2);R('#dfe6ea',-8,-13,16,1.2)}
  if(k===4){R('#e8e2d2',-5,-19,10.5,11,1);for(const y of[-22,-18.5])O('#9aa0ad',4,y,.8)}
  if(k===5){P('#fff',-1,-26,6.5,-26,3,-15.5);if(!f)P('#b3282d',2,-24,4,-24,4.2,-17,3,-15.5,1.9,-17);L('#4a505c',1,-1,-26,3,-15.5);L('#4a505c',1,6.5,-26,3,-15.5)}
  if(k===6){R('#1f8a5b',-8,-21,16,1.6)}
  if(k===7){R('#c4302b',-5,-20.5,11,12,1);for(let i=0;i<4;i++)R('#fff',-3.8+i*2.8,-20.5,1,12)}
  if(k===8){R('#8f1f2b',-8,-26,5.5,18);R('#8f1f2b',4,-26,5,18)}
  if(k===9){R('#2f8f4e',-8,-13.5,5.4,5);R('#fff',-2.6,-13.5,5.2,5);R('#c4302b',2.6,-13.5,6,5)}
  if(k===10){for(let i=0;i<4;i++){R('#7d2618',-6+i*4,-26,1,18);R('#f2d9b0',-8,-24.5+i*4,16,.8)}R('#6b3f1f',-8,-26,5.5,18);R('#6b3f1f',4.6,-26,4,18);R('#4a2a14',-8,-11.4,16,2.4);O('#e8c14a',1.6,-10.2,2.2,1.7)}
  if(k===11){if(f){for(const[a,b]of[[-4,-20],[1,-22],[4.5,-18],[-1,-16],[3,-13],[-5,-13]])O('#fff',a,b,.9)}else{P('#fdfdfb',-1,-26,6.5,-26,4,-13,0,-13);R('#c9202e',-8,-13,16,4)}}
  if(k===12){P('#1f2126',-8,-26,-2,-26,2.4,-15,2.4,-9,-8,-9);P('#1f2126',8,-26,6,-26,2.4,-15,2.4,-9,8,-9);P('#1b1b1b',.2,-22.6,2.4,-21.2,4.6,-22.6,4.6,-19.2,2.4,-20.6,.2,-19.2);for(const y of[-14,-11.5])O('#e8c14a',1,y,.6)}
  if(k===13){if(f){R('#fff',-8,-19,16,1.6);R('#fff',-8,-15,16,1.6)}else R(T.bas,-8,-12.5,16,5)}
  if(k===14){P('#fff',0,-26,6,-26,3,-18);if(!f)P('#8f1f2b',2.2,-25,3.8,-25,4,-19.5,3,-18,2,-19.5);for(const[c,o]of[['#1f3f8f',0],['#fff',2.3],['#d8322f',4.6]])P(c,-8+o,-24,-5.7+o,-24.6,8+o,-10,8+o,-7,5.6+o,-7)}
  if(k===15){R('#2b3350',-8,-26,3.4,18);R('#2b3350',5,-26,4,18);mot('10',.6,-16.2,'#2b3350',9)}
  if(k===16){R('#e9f1f4',-8,-19,16,2.4);R('#e9f1f4',-8,-13.6,16,2.4);L('#a9480c',.9,1.4,-26,1.4,-9)}
  if(k===17){P('#fff',-.5,-26,6.5,-26,3,-17);L('#a58452',1,3,-17,3,-9);R('#7a5426',-8,-13.2,16,2);R('#e8c14a',1.6,-13.6,2.8,2.8,.5);for(const y of[-19.5,-16.5])O('#7a5426',-.4,y,.7)}
  if(k===18){R('#f2c230',-.2,-22.5,2.4,11);R('#f2c230',-3.4,-19.6,8.8,2.4);R('#6b3f1f',-8,-11.6,16,2)}
  if(k===19){for(const[a,b,l]of[[-5,-21,3],[2,-19,2.6],[6,-14,2.6],[-2,-15,3],[4,-23,2]])O('#46522c',a,b,l,1.6,.3);for(const[a,b]of[[-1,-18],[5,-17],[-5,-13]])O('#a59a62',a,b,1.9,1.1,-.3);R('#2f3620',-8,-12,16,2.2);R('#4b5730',-3.5,-15.5,3.6,3.6,.6);R('#4b5730',2.4,-15.5,3.6,3.6,.6)}
  if(k===20){for(const[c,q]of[['#e8433f',10.5],['#ffd23f',8],['#2fb5a0',5.6],['#8a4fc8',3.2]])O(c,1,-16,q);x.strokeStyle='#fff';x.lineWidth=1;x.beginPath();x.arc(1.5,-16,2.9,0,7);x.stroke();L('#fff',.9,1.5,-19,1.5,-13);L('#fff',.9,-.5,-14,1.5,-16,3.5,-14)}
  if(k===21){for(let i=0;i<4;i++){R('#1b1b1b66',-6.6+i*4,-26,1.8,18);R('#1b1b1b66',-8,-23.6+i*4,16,1.8)}L('#e9dcc0',1.5,-4,-26,-4,-9);L('#e9dcc0',1.5,5,-26,5,-9)}
  if(k===22){P('#f4f4f0',-2,-26,6,-26,4,-9,0,-9);mot('X',2,-15.5,'#c9202e',7);P('#34343c',-3,-26,-.5,-26,1,-17,-3.5,-20);L('#c3cad2',.9,-8,-10.4,8,-10.4);for(const y of[-19,-16,-13])O('#dfe5ea',-3,y,.8);O('#dfe5ea',6,-19,.8);O('#dfe5ea',6,-16,.8)}
  if(k===23){P('#fdf6e3',0,-26,6,-26,4,-15,1.6,-15);L('#f2c230',.9,-.6,-26,1.4,-14);for(const y of[-20,-17,-14])O('#f2c230',-1.6,y,.9);R('#1b1410',-8,-13,16,3);R('#f2c230',.4,-13.4,4,3.8,.6);R('#8e1f2b',1.4,-12.4,2,1.8)}
  if(k===24)for(let i=0;i<4;i++)R('#1b1b1f',-8,-23.4+i*4.6,16,2.5);
  if(k===25){R('#3d4752',-3.5,-20.5,9.5,8,1.4);R('#8fe8ff',-2.4,-19.4,4,2.6,.5);for(const[c,i]of[['#e8433f',0],['#ffd23f',1],['#3fcf6a',2]])O((t*3|0)%3===i?c:c+'88',-1.4+i*3,-14.4,1.05);L('#8fe8ff',.8,2.6,-18,3.4,-19,4.2,-17.2,5.2,-18)}
  if(k===26){L('#d8dbe2',1,1,-26,1,-12);for(const y of[-20.6,-17.4,-14.2]){O('#1b1b1b',-1.6,y,.8);O('#1b1b1b',3.8,y,.8)}R('#26282e',-8,-11.4,16,3)}
  if(k===27)for(const[c,a,b,q]of[['#e8433f',-3,-19,1.7],['#ffd23f',3,-15,1.9],['#fff',-4,-13.5,1.3],['#3fa35a',4.8,-20,1.3],['#f58fb0',0,-11.6,1.4]]){O(c,a,b,q);O(c,a+1.6,b+1.4,q*.45)}
  if(k===28){if(!f)P('#17171c',0,-26,6.5,-26,3.4,-14);for(let i=0;i<22;i++){const a=-7+i*7%15,b=-22+(i*5+(i/3|0)*2)%13;if(f||a<-.6||a>5.4)O(Math.sin(t*6+i*2)>.2?'#fff8d0':'#f6d465',a,b,.75)}}
  if(k===29){if(f){P('#1b1b1f',-1,-22,5,-22,3.4,-10,.6,-10);for(const y of[-19.5,-16.5,-13.5])L('#f58fb0',.8,.8,y,3.6,y+1.4)}else{P('#1b1b1f',-8,-26,-1.6,-26,.6,-9,-8,-9);P('#1b1b1f',8,-26,6.4,-26,5,-9,8,-9);P('#fff',.2,-26,5.6,-26,3,-19);for(const y of[-17,-14,-11])O('#f2c230',2.8,y,.7)}}
  if(k===30){L('#26324d',1.7,-2,-26,3.6,-15);L('#26324d',1.7,6.5,-26,1.4,-17);R('#26324d',-8,-14.4,16,6);R('#e9dcc0',-8,-14.9,16,1)}
  if(k===31){for(let i=0;i<4;i++)R('#27427a',-.4,-24+i*2.5,5.6,1.1);P('#fdfdfb',-8,-26,-1,-26,2.4,-15,2.4,-9,-8,-9);P('#fdfdfb',8,-26,6,-26,2.4,-15,2.4,-9,8,-9);P('#27427a',-8,-26,-.6,-26,2.6,-14.6,.6,-14.6,-5,-19,-8,-19);P('#27427a',8,-26,5.6,-26,2.6,-14.6,4.4,-14.6,8,-19)}
  if(k===32){P('#fff',-8,-20,8,-17,8,-13.6,-8,-16.6);mot('1',4.6,-20,'#fff',5.5);R('#17171c',-8,-11.4,16,1.9);L('#fff',.8,1.4,-26,1.4,-20)}
  if(k===33){P('#3f9fb5',-1.6,-26,6.4,-26,3.6,-9,1,-9);L('#d8dbe2',1,-1.8,-26,1,-16,1,-9);L('#d8dbe2',1,6.6,-26,3.6,-16,3.6,-9);R('#e3e7ee',-6.4,-15,4.6,4,.6);L('#2f6fd0',1,-5,-16.2,-5,-13.6)}
  if(k===34){for(const y of[-19.6,-13.4]){R('#e6f23c',-8,y,16,3.4);R('#dfe6ea',-8,y+1,16,1.4)}L('#0f1628',.9,1.4,-26,1.4,-9)}
  if(k===35){P(peau,0,-26,8,-26,8,-18.5,4,-20);for(const q of[0,3.6,7.2])L('#d3c7a8',1,-7+q,-23,-2+q*1.4,-9);P('#7a3b8f',-8,-26,-4,-26,8,-13.4,8,-10)}
  R('#0002',-8,-27,4.5,20);x.restore();
  if(k===11&&f){P('#c9202e',-7,-12,7,-12,11+m,-2.5,-11+m,-2.5);for(const[y,l]of[[-7.4,9],[-3,11]]){for(let i=-2;i<=2;i++)O('#e8404c',i*l/2.3+m*.6,y,l/4,1.7)}}
  if(k===12)R('#fdfdfb',-5.5,-11.5,11.5,8.5,1);
  if(k===13){if(!f){R(T.bas,-6.8,-11.5,6.4,6,1.5);R(T.bas,.4,-11.5,6.4,6,1.5)}
    x.save();x.translate(0,-12);x.lineWidth=5.2;x.strokeStyle='#ffd23f';x.beginPath();x.ellipse(0,0,11.5,3.6,0,-.15,3.3);x.stroke();x.lineCap='butt';x.setLineDash([4,4.6]);x.strokeStyle='#fff';x.stroke();x.restore()}
  if(k===14&&f)P(T.bas,-6.5,-11,6.5,-11,6.8,-5.5,-6.8,-5.5);
  if(f&&k===6){P('#fff',-7,-11.5,7,-11.5,9.5,-5.5,-9.5,-5.5);L('#1f8a5b',1,-9,-6.3,9,-6.3)}else if(k===6)R('#fff',-6.5,-12,13,5,1.5);
  if(f&&k===5){P(T.bas,-6.5,-11,6.5,-11,6.8,-5.5,-6.8,-5.5)}
  if(k===17)P(T.haut,-7.3,-11,7.3,-11,8.4+m*.5,-4.8,1.8,-5.2,1.2,-9,.4,-5.2,-8.4+m*.5,-4.8);
  if(k===33)P(T.haut,-7.3,-11,-.2,-11,-1.4,-4.6,-8.6+m*.5,-4.6);if(k===33)P(T.haut,4,-11,7.3,-11,8.4+m*.5,-4.6,4.6,-4.8);
  if(k===34)P(T.haut,-7.3,-11,7.3,-11,7.6,-7.4,-7.6,-7.4);
  if(k===35){P(T.haut,-7.4,-11.5,7.4,-11.5,8.8+Math.abs(m),-3.2,-8.8-Math.abs(m),-3.2);for(const q of[-4,0,4])L('#d3c7a8',.9,q*.8,-11,q*1.25,-4);L('#7a3b8f',1.2,-8.4-Math.abs(m),-3.8,8.4+Math.abs(m),-3.8)}
  if(k===18)P('#2f4f9e',-7,-10.4,7,-10.4,7.6,-5,3.6,-6.4,0,-4.4,-3.6,-6.4,-7.6,-5);
  if(k===23)P('#8e1f2b',f?-7.3:-5.2,-10.4,-1,-10.4,-2.6,-4,(f?-9:-5.6)+m,-4.6);
  if(k===26)R('#fdfdfb',-6.6,-9.6,13,7,1);
  if(k===27)P('#5d8fc0',-7.3,-11,7.3,-11,8,-5.6,-8,-5.6);
  if(k===28&&f)P(T.haut,-6.8,-11,6.8,-11,8.5+m*.6,-4.4,-8.5+m*.6,-4.4);
  if(k===29&&!f)P('#1b1b1f',-7.4,-12,-2,-12,-7,-2.5-Math.abs(m),-11,-3.5-Math.abs(m));
  if(k===30)P('#26324d',-6.8,-10,6.8,-10,7,-3.8,-7,-3.8);
  // écharpe : la couleur du joueur
  P(coul,-6.5,-27.4,7,-27.4,6,-22.5,-7,-23);P(coul,-6,-25,-14-m*2,-21+m,-12,-17.5,-5,-22);
  if(k===33){x.strokeStyle='#2b3038';x.lineWidth=1.2;x.beginPath();x.moveTo(-2.6,-23.4);x.quadraticCurveTo(-2.4,-16.4,2.4,-16.4);x.quadraticCurveTo(6,-17,6,-23);x.stroke();L('#2b3038',1.2,2.4,-16.4,2.4,-13.4);O('#aeb8c2',2.4,-12.4,1.8);O('#eef2f5',2.4,-12.4,.9)}
  // tête et cheveux
  O(peau,0,-33,7.5);x.fillStyle=k===22?ch+'70':ch;x.beginPath();x.arc(-1,-34,7.9,f?2:2.2,f?5.1:4.6);x.fill();if(f&&k!==22){O(ch,-1,-38.3,7,3.6);O(ch,5,-37,2.6,2,.6)}else if(k===5||k===6||k===2||k===11||k===12||k===14||k===20||k===21||k===28||k===33)O(ch,-.5,-39,7,2.8);
  if(te>2)O('#fff',4.2,-33,1.65);O('#1b1b1b',4.3,-33,1.2);if(f){L('#1b1b1b',.9,2.6,-35.6,4.2,-36.2,5.8,-35.5);O(te>3?'#b5483c88':'#d9675c88',3.6,-30,1.6,1)}x.strokeStyle=te>3?'#2c120b':'#8a4a35';x.lineWidth=.9;x.beginPath();x.arc(4.6,-30.4,1.8,.2,2.2);x.stroke();
  if(!f&&(k===9||k===7))P(ch,1.6,-31,7.6,-31,8.4,-28.9,4.6,-30,1.2,-29);
  if(!f&&k===8){O(ch,4,-28,3.6,2.4)}
  // couvre-chefs
  if(k===0){O(coul,-1.5,-39.5,10,4.2,-.16);R(coul,-2,-45.5,2,3)}
  if(k===1){P('#1a2440',-8,-38,-9,-44,5,-46,8.5,-40.5,8,-38);R('#fff',-8,-39.6,16,1.6);P('#0c1222',6,-38,13,-36.5,12,-35.5,5,-36);O('#e8c14a',5,-42.2,1.5)}
  if(k===3){x.fillStyle='#1f7a45';x.beginPath();x.arc(0,-37,8,3.1,6.3);x.fill();P('#1f7a45',5,-38,13.5,-36.6,13,-35.2,4,-35.8);R('#e6f23c',-7.7,-39,15.4,1.6)}
  if(k===4){R('#fdfdfb',-7,-45,14,8.5,1);for(const[a,b,r]of[[-6,-47,4.6],[0,-49,5.4],[6,-47,4.6]])O('#fdfdfb',a,b,r);R('#d8dbe2',-7,-38.4,14,1.6);if(f)O(ch,-7.5,-29,3,3)}
  if(k===5&&f)O(ch,-8,-37,3.8);
  if(k===6){R('#1f8a5b',-8,-38.4,16,2.6,1)}
  if(k===7){P('#fdfdfb',-8,-38,-6.5,-45,7,-44,8,-38);R('#c4302b',-8,-39.8,16,2)}
  if(k===8){O('#1f1c19',0,-39,12,2.6,-.05);R('#1f1c19',-7,-46,14,7.5,2.5);R('#8f1f2b',-7,-41.5,14,1.9)}
  if(k===9){R('#fdfdfb',-7.5,-43,15,6,2);R('#c4302b',-7.5,-39,15,1.8);if(f)O(ch,-8.5,-31,3,5,.2)}
  if(k===10){O('#8a5a2b',0,-39,13.5,2.8,-.04);P('#8a5a2b',-7,-39,-6.5,-47,-2,-48.5,0,-47,2.5,-48.5,6.5,-46.5,7,-39);R('#4a2a14',-7,-41.6,14,1.9);O('#e8c14a',4.6,-40.6,1)}
  if(k===11&&f){O(ch,-7,-38,3.8);for(let i=0;i<5;i++)O('#e8404c',-4+Math.cos(i*1.26)*2.1,-41+Math.sin(i*1.26)*2.1,1.7);O('#ffd23f',-4,-41,1.1)}
  if(k===12){if(f)O(ch,-8,-36,3.6);else P(ch,2,-30.9,7.2,-30.9,7.6,-29.6,4.8,-30.2,1.8,-29.6)}
  if(k===13){x.fillStyle=f?'#e2543f':'#1f7fc4';x.beginPath();x.arc(0,-34.4,8.1,3.05,6.35);x.fill();R('#fff',-8,-35.6,16,1.2);R('#123',2,-39.8,5.6,3.2,1.6);R('#8fd8f0',2.7,-39.3,4.2,2.1,1)}
  if(k===14){if(f)O(ch,-7.6,-35,3.6,4.4);else{L('#3a3a3a',.8,7,-33.2,5.9,-33.2);x.strokeStyle='#3a3a3a';x.lineWidth=.8;x.beginPath();x.arc(4,-33,2.4,0,7);x.stroke();L('#3a3a3a',.8,1.6,-33.4,-3,-34)}}
  if(k===15){R('#2b3350',-7.8,-42.5,15.6,6.5,3);R('#f4c430',-8,-38.2,16,2.4,1);O('#f4c430',0,-43.5,2.8);L('#f4c430',1.2,2.4,-30.8,4.2,-30.4);L('#2b3350',1.2,2.4,-29.4,4.2,-29)}
  if(k===16){x.fillStyle='#ffd23f';x.beginPath();x.arc(0,-37.6,8.4,3.14,6.29);x.fill();R('#ffd23f',-9,-38.6,20,2.2,1.1);R('#e0ad10',-1.6,-46.6,3.4,8,1.4)}
  if(k===17){O('#6b5a45',0,-39,12,2.7,-.05);P('#6b5a45',-7,-39,-6.4,-45,-1,-46.6,1,-45.4,6,-46,7,-39);R('#3a2f24',-7,-41.5,14,2);x.save();x.translate(-3.6,-42.5);x.rotate(-.18);R('#fffdf2',-3.6,-3,7.4,4.6,.4);mot('PRESSE',.1,-.6,'#c4302b',2.7,6.6);x.restore()}
  if(k===18){x.fillStyle='#b4bec9';x.beginPath();x.arc(-.4,-34.4,9,1.75,6.15);x.lineTo(2.6,-37.4);x.lineTo(1.2,-27.6);x.closePath();x.fill();P('#d3dbe3',-1,-39.4,8,-38,10,-41.4,4,-44.2);for(let i=0;i<3;i++)L('#5d6874',.8,3+i*2,-41.6+i*.3,4+i*2,-39.9+i*.3);O('#7b8794',-1,-38.6,1.3);x.fillStyle=coul;x.beginPath();x.moveTo(-1,-43);x.quadraticCurveTo(-3,-54,-12-m,-50);x.quadraticCurveTo(-17-m*2,-46,-14-m*2,-37);x.quadraticCurveTo(-11,-43,-4,-42);x.fill()}
  if(k===19){x.fillStyle='#5d6b3a';x.beginPath();x.arc(0,-37.2,8.8,3.05,6.38);x.fill();R('#4b5730',-9.2,-38.4,18.6,2.2,1);for(const[a,b]of[[-4,-42],[2,-44],[5,-40.5]])O('#46522c',a,b,2.2,1.2,.3);O('#a59a62',-1,-40.4,1.8,1);L('#3c4626',.9,-3,-37,-1,-27.4,3,-26.2)}
  if(k===20){L('#8a5a2b',1.6,-8,-37.4,7.4,-38.2);for(const[c,a]of[['#ffd23f',-5],['#f58fb0',0],['#fff',5]]){for(let i=0;i<5;i++)O(c,a+Math.cos(i*1.26)*1.5,-38+Math.sin(i*1.26)*1.5,1.1);O(c==='#ffd23f'?'#e8743b':'#ffd23f',a,-38,.8)}O('#7a4fc8b0',4.4,-33.2,2.6);x.strokeStyle='#e8c14a';x.lineWidth=.8;x.beginPath();x.arc(4.4,-33.2,2.6,0,7);x.stroke();L('#e8c14a',.8,1.8,-33.4,-3,-34);if(!f){P(ch,0,-30.4,2.4,-29,7,-29.4,6,-24.6,3,-22.6,0,-25)}}
  if(k===21){if(f){x.fillStyle='#3d6b62';x.beginPath();x.arc(-.6,-37.2,8.4,3,6.3);x.fill();O('#3d6b62',-5,-43.4,4,2.8,-.4);R('#2c5049',-9,-38.8,17,2.6,1.2);O(ch,-7,-31,3.2,4.6)}else{O(ch,-3,-43,3.6,3.2);P(ch,-1,-32,2,-30.6,7.6,-31.2,7.6,-26,4,-21.6,0,-24);P('#4a2611',2,-31,5,-30,8.8,-31.6,7,-29,4.6,-29.3,2.6,-29);O('#8a3a2c',4.9,-28.3,1.3,.6)}x.strokeStyle='#1b1b1b';x.lineWidth=1.3;x.beginPath();x.roundRect(1.8,-35.8,5.4,4.8,1.6);x.stroke();L('#1b1b1b',1.1,1.8,-34,-4,-34.4)}
  if(k===22){for(let i=0;i<6;i++){const a=-2.95+i*.42,c=Math.cos(a),s=Math.sin(a),e=12.8+(i%2)*1.6+Math.sin(i+1)*1.4+2;P(ch,-.5+Math.cos(a-.26)*7,-34+Math.sin(a-.26)*7,-.5+c*e*1.06,-34+s*e*1.06,-.5+Math.cos(a+.26)*7,-34+Math.sin(a+.26)*7)}O('#dfe5ea',-1.6,-31,.8);O('#dfe5ea',-1.9,-33,.8);O('#dfe5ea',7.2,-31.2,.7);O('#dfe5ea',5.6,-36.6,.6);if(f)L('#1b1b1b',1,2.4,-34.8,6.4,-34.6)}
  if(k===23){if(!f){L('#1b1b1b',.9,-7,-35,7,-34.4);O('#1b1b1b',4.3,-33,2.5,2.3);P(ch,1,-30.6,7.4,-30.4,5.4,-25.4,3.6,-24,1.4,-26);O('#8a3a2c',4.6,-29.4,1.5,.5)}else{x.strokeStyle='#f2c230';x.lineWidth=1;x.beginPath();x.arc(-2,-28.4,1.7,0,7);x.stroke()}
    P('#1f1a1a',-13,-42,-9,-38,0,-37,9,-38,13,-42.6,7,-43,4.5,-48,-5,-48,-7,-43);L('#f2c230',1,-13,-42,-7,-39.8,0,-39,7,-39.8,13,-42.6);O('#fff',.6,-43.6,2.1,1.9);R('#fff',-.5,-42.6,2.2,1.9,.5);O('#1f1a1a',-.1,-43.6,.6);O('#1f1a1a',1.4,-43.6,.6)}
  if(k===24){x.fillStyle='#1b1b1f';x.beginPath();x.arc(-.4,-36.6,8.5,3,6.35);x.fill();R('#2e2f36',-9,-38,17.4,2.5,1.2);P('#1b1b1f',-7.6,-34.9,7.6,-35,7.2,-31,4.2,-30.8,2,-31.6,-7.6,-32.4);O('#fff',4.3,-33,1.6);O('#1b1b1b',4.6,-33,.95)}
  if(k===25){L('#5d6874',1.4,0,-41,0,-48);O(coul,0,-49.5,2.4);O('#fff9',-.7,-50.2,.8);R('#7b8896',-10,-36,20,5,1.6);R('#c3cdd7',-8.4,-42,16.8,15,f?6.5:2.4);R('#27313b',-3.4,-37.4,10.4,8.8,f?3.6:1.6);const o=Math.sin(t*2.3)>.97?.3:1.7;O('#8fe8ff',-.4,-34.2,1.5,o);O('#8fe8ff',4.4,-34.2,1.5,o);if(f){for(const a of[-.4,4.4]){L('#8fe8ff',.6,a-1,-35.9,a-1.6,-36.7);L('#8fe8ff',.6,a+1,-35.9,a+1.6,-36.7)}O('#f58fb0',-2,-31.6,.9,.6);O('#f58fb0',6,-31.6,.9,.6)}x.strokeStyle='#8fe8ff';x.lineWidth=.8;x.beginPath();x.arc(2,-32,1.8,.4,2.7);x.stroke();if(!f)R('#0002',-8.4,-42,3.8,15,2.4)}
  if(k===26){R('#fdfdfb',-7,-54,14,16,1.5);O('#fdfdfb',0,-54,8.4,3.2);for(const a of[-4,-1,2,5])L('#d8dbe2',.9,a,-53,a*.92,-41);R('#26324d',-7.4,-40.6,14.8,2.6);for(const a of[-3.8,0,3.8]){x.fillStyle='#f2b81e';x.beginPath();for(let i=0;i<10;i++){const q=i%2?.9:2.1,b=i*Math.PI/5-Math.PI/2;x.lineTo(a+Math.cos(b)*q,-45.6+Math.sin(b)*q)}x.fill()}if(f)O(ch,-7.6,-32,3.6);else P(ch,1.8,-31,7.4,-31,7,-29.8,4.6,-30.1,2,-29.8)}
  if(k===27){if(f){O('#1b1b1f',-2.4,-40,10.4,3.8,-.2);R('#1b1b1f',-3.4,-45.6,1.8,3)}else{P(ch,-1,-31,2,-30.4,7.4,-31,7,-27,4,-24.6,.6,-26);O('#8a3a2c',4.9,-29,1.4,.6);O('#e3b94f',0,-39,13,3,-.04);R('#e3b94f',-7,-45,14,6.6,3);R('#3f6fa8',-7,-41.4,14,1.8);for(let i=-2;i<3;i++)L('#c29a35',.6,i*4.6,-38.8,i*5,-37.4)}}
  if(k===28){if(!f){O(ch,2,-41.6,7,3.6,-.25);O(ch,6,-42.6,3.4,2.8)}P('#17171c',1,-35.2,7.8,-35.2,7.2,-31.6,4.4,-31,1.8,-31.8);L('#17171c',1,1,-34.8,-5,-34.8);L('#fff8',.8,3,-34.2,4.6,-32.8);if(f){O('#f2c230',-2,-28.6,1.3)}}
  if(k===29){if(f){O(ch,-4,-41.4,4.4);for(const[c,a]of[['#c9202e',-.9],['#f58fb0',-.35]]){x.save();x.translate(-3,-43);x.rotate(a+Math.sin(t*5)*.08);O(c,0,-7,2.6,7.4);L('#fff6',.6,0,0,0,-12);x.restore()}O('#f2c230',-3,-42.6,1.5)}else{O('#1b1b1f',0,-39.4,11,2.5,-.04);P('#1b1b1f',-6.4,-39.4,-7.4,-52,7.4,-52,6.4,-39.4);R('#c9202e',-6.7,-42.6,13.4,2.2);P(ch,1.6,-31,4.6,-30.3,8.8,-32,7,-29.5,4.6,-29.6,2,-29.6)}}
  if(k===30){if(f)O(ch,-6.4,-41.6,4);R('#fdfdfb',-8.4,-39.6,16.6,3.2,1);O('#d3202c',4,-38,1.35);P('#fdfdfb',-7.6,-38.4,-13,-41-m,-12,-38-m);P('#e8e6de',-7.6,-38,-13,-35.4+m,-10.6,-34.4+m)}
  if(k===31){R('#fdfdfb',-7.8,-43.4,15.6,4.6,2);R('#27427a',-8,-40,16,3,.6);O('#d3202c',0,-44.4,2.5);if(!f)O(ch,-7.2,-34,2,3)}
  if(k===32){x.fillStyle='#fdfdfb';x.beginPath();x.arc(0,-34.2,9.6,0,7);x.fill();x.save();x.beginPath();x.arc(0,-34.2,9.6,0,7);x.clip();R(coul,-10,-43,20,3.8);R(coul,-10,-28.4,20,2.4);x.restore();R('#17171c',-.6,-38.2,10.6,8,2.6);R(peau,.6,-36.6,8.2,5.2,1.8);O('#fff',4.9,-34,1.65);O('#1b1b1b',5.1,-34,1.15);if(f)L('#1b1b1b',.9,3.2,-36,5,-36.3,6.6,-35.8);L('#2e9bd6',2,1.4,-40,9,-38.4)}
  if(k===33){if(f){x.fillStyle='#3f9fb5';x.beginPath();x.arc(-.6,-36.8,8.5,2.95,6.3);x.fill();R('#2f8296',-8.8,-38.2,16.8,2.2,1);O('#2f8296',-8.8,-36.6,1.7)}else{L('#3d4752',1.5,-7.6,-38,6.6,-38.6);O('#aeb8c2',4.6,-40.4,3.3);O('#eef2f5',4.9,-40.5,2.3);O('#8d98a5',4.9,-40.5,.8);P('#1d1512',1.8,-31,7,-31,6.8,-29.9,4.4,-30.3,2,-29.9)}}
  if(k===34){x.fillStyle='#c3cdd7';x.beginPath();x.moveTo(-10.6,-30);x.quadraticCurveTo(-11,-46.4,0,-46.6);x.quadraticCurveTo(9,-46.4,9.4,-37.4);x.lineTo(-3.4,-37.4);x.lineTo(-4.6,-30);x.closePath();x.fill();x.strokeStyle='#eef2f5';x.lineWidth=1.6;x.beginPath();x.arc(-.6,-37,7.8,3.7,4.9);x.stroke();R('#d3202c',-9.9,-38.6,19,1.8,.6);P('#f2b81ecc',1.6,-44,9.4,-42.6,11,-37.8,1.4,-38);O('#8d98a5',-3.6,-37.8,1.5);L('#3d4752',1,-4,-30.6,1.4,-26.6)}
  if(k===35){if(f){O(ch,-8.4,-37.4,3.8);L('#e8c14a',1.3,-7.4,-40.6,7,-38.4)}else{O('#d8d5cf',4,-28,4.4,3.4);P('#d8d5cf',-.4,-29,7.9,-29.6,6.6,-23,3.6,-20.4,.8,-23.6);O('#8a3a2c',5,-29.2,1.4,.6);for(let i=0;i<5;i++){const a=3.5+i*.52;O('#3fa35a',-1+Math.cos(a)*8.2,-34+Math.sin(a)*8.2,2.2,1.1,a+1)}}
    const h=Math.sin(t*2)*.8;O('#fff',10,-41,1.1);O('#fff',12.4,-44+h*.5,1.7);O('#fff',17,-50.5+h,6.2,5.4);mot('?',17,-50+h,'#7a3b8f',9)}
  // bras avant et accessoire
  const main=(a,b)=>{L(manche,4.4,5.5,-22,(5.5+a)/2+1,(b-22)/2+2,a,b);O(peau,a,b,2.1)};
  if(k===2)main(9.5,-24);
  else if(k===4){x.save();x.translate(8,-16);x.rotate(-.75+m*.05);R('#c98a3c',-9,-2.3,22,4.8,2.4);for(let i=0;i<4;i++)L('#f3d08a',1.2,-5+i*5,-1.4,-3+i*5,1.4);x.restore();main(8,-14)}
  else if(k===5){main(9+m*3,-13);R('#7a4a22',4+m*3,-11,12,8.5,1.4);R('#5a3416',8+m*3,-12.6,4,1.8);R('#e8c14a',9.2+m*3,-8,1.8,1.8)}
  else if(k===6){main(10,-17-m*2);x.save();x.translate(11,-19-m*2);x.rotate(.5);L('#8a2f2f',2,0,1,0,-6);x.lineWidth=1.8;x.strokeStyle='#d8432f';x.fillStyle='#ffffffb0';x.beginPath();x.ellipse(0,-13,5.2,7,0,0,7);x.fill();x.stroke();x.lineWidth=.5;x.strokeStyle='#8899';for(const i of[-2.5,0,2.5]){L('#77889a',.5,i,-18.5,i,-7.5);L('#77889a',.5,-4.5,-13+i*1.6,4.5,-13+i*1.6)}x.restore()}
  else if(k===7){main(9,-17-m);for(let i=0;i<4;i++)O(i%2?'#b5462f':'#c9573c',10+Math.sin(i*1.2+t*(p.bouge?6:1.5))*1.4,-14-m+i*4.6,1.9,2.9)}
  else if(k===8){const o=3+2.4*Math.sin(t*4);L(manche,4,-6,-22,-7-o/2,-16);R('#8f1f2b',-9-o/2,-22,4.6,12,1.2);R('#fff',-8.4-o/2,-20,1.4,8);for(let i=0;i<4;i++)R(i%2?'#d9cfb8':'#3a3a3a',-4.4-o/2+i*(8+o)/4,-21.4,(8+o)/4+.3,10.8);R('#8f1f2b',3.8+o/2,-22,4.6,12,1.2);for(let i=0;i<4;i++)O('#f2ead8',6+o/2,-20+i*2.7,.8);main(9.5+o/2,-14)}
  else if(k===9){const h=6*Math.abs(Math.sin(t*3));main(10,-25);x.save();x.translate(11,-30-h);x.rotate(Math.sin(t*3)*.18);O('#d9a050',0,0,9,3.2);O('#d8432f',0,-.6,7.4,2.3);for(const[a,b]of[[-4,-.8],[0,.2],[4,-1]])O('#fff3cf',a,b,1.5,.8);O('#2f8f4e',2,-1.4,1,.5);x.restore()}
  else if(k===10){main(10,-17-m);x.strokeStyle='#d9b46a';x.lineWidth=1.3;for(let i=0;i<3;i++){x.beginPath();x.ellipse(11.5,-11-m,3.4+i*.7,5.4+i*.7,Math.sin(t*2)*.08,0,7);x.stroke()}}
  else if(k===11){L(manche,4.2,5.5,-23,12,-31,8.5,-41-bat);O(peau,8.5,-42-bat,2.1);if(f){x.save();x.translate(8.5,-43-bat);x.rotate(.35+bat*.08);x.fillStyle='#ffd23f';x.beginPath();x.moveTo(0,0);x.arc(0,0,9.5,-2.5,-.6);x.fill();for(let i=0;i<5;i++)L('#c9202e',.7,0,0,9.2*Math.cos(-2.35+i*.4),9.2*Math.sin(-2.35+i*.4));x.restore()}else R('#3a1f14',6.5,-45.5-bat,4,3,1.4)}
  else if(k===12){const h=Math.sin(t*3)*.5;L(manche,4.4,5.5,-22,14,-19,15,-27+h);O(peau,15,-28+h,2.1);x.save();x.translate(3.5,1.5);O('#c3cad2',12,-31.4+h,9.5,1.9);O('#eef2f5',12,-32+h,8.6,1.3);R('#8f1f2b',7,-40+h,3,8,1);R('#8f1f2b',7.9,-43+h,1.2,4);P('#cfeaf5c0',13,-38+h,17.5,-38+h,16.6,-32+h,13.9,-32+h);P('#f0a020',13.4,-36+h,17.1,-36+h,16.5,-32.4+h,14,-32.4+h);x.restore();R('#fdfdfb',3.8,-20,4,8,1)}
  else if(k===14){main(9+m*2,-16);x.save();x.translate(11+m*2,-18);x.rotate(.25);R('#fdf6df',-3.5,-7,8,10,.6);for(let i=0;i<3;i++)L('#8a8474',.7,-2,-4.6+i*2.2,3,-4.6+i*2.2);O('#d8322f',2.6,1.4,1.1);x.restore()}
  else if(k===15)main(9.5,-24);
  else if(k===17){main(11,-20-m);x.save();x.translate(11.5,-21-m);x.rotate(.2);R('#26282e',-1.1,-6,2.2,8,1);R('#c4302b',-2.2,-9,4.4,3.6,.6);O('#4d5864',0,-11,2.5,2.9);L('#8d98a5',.5,-2,-11.6,2,-11.6);x.restore()}
  else if(k===18){main(10,-18-m);O('#8d98a5',10,-18-m,2.3);x.save();x.translate(10.5,-18.5-m);x.rotate(.28);L('#6b3f1f',2.2,0,2.6,0,-2);R('#f2c230',-4.4,-4,8.8,2,.8);P('#e8edf2',-1.7,-4,1.7,-4,1.5,-23,0,-26,-1.5,-23);L('#a9b4bf',.7,0,-5,0,-22);O('#f2c230',0,3.6,1.4);x.restore()}
  else if(k===19){L(manche,4.4,5.5,-22,13.5,-27,9,-35);L(peau,2.6,9,-35.4,6,-37.4)}
  else if(k===20){main(13,-20-m);x.save();x.translate(3.4,1);L('#3fa35a',1.3,10.4,-21-m,11.4,-30-m);O('#3fa35a',12.6,-25-m,2,.9,-.5);for(let i=0;i<7;i++)O('#fff',11.5+Math.cos(i*.9)*3,-32.6-m+Math.sin(i*.9)*3,1.7);O('#ffd23f',11.5,-32.6-m,1.9);x.restore()}
  else if(k===21){main(10,-19-m);P('#fdfdfb',8.4,-26-m,14.2,-26-m,13.4,-17.4-m,9.2,-17.4-m);P('#a8642e',8.7,-23.6-m,13.9,-23.6-m,13.6,-20-m,9,-20-m);R('#3a2a20',7.9,-27.4-m,6.8,1.9,.8);const u=t*1.2%1;x.globalAlpha*=1-u;L('#fff',1,11,-29-u*5-m,12+Math.sin(t*3),-31-u*5-m,11,-33-u*5-m);x.globalAlpha/=Math.max(.001,1-u)}
  else if(k===22){const h=Math.sin(t*6)*1.2;L(manche,4.4,5.5,-22,12.5,-23,12,-33-h);L('#17171c',4.8,12,-31.4-h,12,-32.6-h);for(const a of[10,12,14])O('#dfe5ea',a,-32-h,.7);O(peau,12,-36-h,2.5);L(peau,1.5,10.4,-37-h,10.2,-41-h);L(peau,1.5,13.6,-37-h,13.9,-41-h)}
  else if(k===23){main(10,-17-m);x.save();x.translate(10.5,-18-m);x.rotate(.35);x.fillStyle='#dfe5ea';x.beginPath();x.moveTo(-1.4,-2);x.quadraticCurveTo(-1,-13,6,-21);x.quadraticCurveTo(4,-10,1.8,-2);x.fill();L('#6b3f1f',2.2,0,3,0,-1);R('#f2c230',-3,-3,6.4,1.8,.8);x.strokeStyle='#f2c230';x.lineWidth=1.2;x.beginPath();x.arc(1,0,3.2,-1.2,1.5);x.stroke();x.restore();
    if(f){const h=Math.sin(t*4)*.5;O('#2fa84f',-9.6,-30+h,2.9,4.4,.3);P('#2f6fd0',-12,-29+h,-9,-27+h,-14,-20+h);O('#2fa84f',-8.6,-35+h,2.7);P('#f2b81e',-6.8,-36.4+h,-3.8,-34.6+h,-6.6,-33.4+h);O('#fff',-8,-35.6+h,1);O('#1b1b1b',-7.8,-35.6+h,.55);O('#d3202c',-10.4,-30+h,1.4,2.8,.3)}}
  else if(k===24){main(10,-17-m);x.save();x.translate(11,-17-m);x.rotate(.12+Math.sin(t*1.6)*.12);const g=x.createLinearGradient(5,0,26,0);g.addColorStop(0,'#ffe98acc');g.addColorStop(1,'#ffe98a00');P(g,5,-1.8,26,-9,26,9,5,1.8);R('#3d4752',-3,-1.5,7,3,1);R('#ffd23f',3.6,-2.3,2.4,4.6,.6);x.restore()}
  else if(k===25){L(manche,3.6,5.5,-22,10.5,-18,12,-22-m);O('#5d6874',10.5,-18,1.7);x.strokeStyle='#5d6874';x.lineWidth=2;x.beginPath();x.arc(12.6,-25-m,2.8,-.7,3.9);x.stroke()}
  else if(k===26){const h=2.5+2.5*Math.sin(t*3);L(manche,4.4,5.5,-22,10,-17,14,-19);O(peau,14,-19.4,2.1);O('#c98a3c',14.5,-23.6,3.6,2);O('#3fa35a',13,-25,1.3,.8);O('#e8433f',15.8,-25,1.1);O('#aeb8c2',14.5,-21.6,9,1.8);O('#eef2f5',14.5,-22,8,1);x.fillStyle='#d3dbe3';x.beginPath();x.arc(14.5,-23.4-h,7,Math.PI,0);x.fill();L('#fff',1,10.4,-25.4-h,12.4,-28-h);O('#f2c230',14.5,-31.2-h,1.3)}
  else if(k===27){main(9,-17);x.save();x.translate(12,-16);x.rotate(-.2);O('#c99455',0,0,7.4,5);O('#7a5426',-3.6,1.6,1.2);for(const[c,a,b]of[['#e8433f',-3.6,-2],['#ffd23f',0,-3],['#3fa35a',3.6,-1.8],['#3f6fd0',4.4,1.2],['#fff',1,2.6]])O(c,a,b,1.3);x.restore();L('#8a5a2b',1.3,8,-13,16,-27);L('#c3cad2',1.7,15.2,-25.6,16,-27);L('#e8433f',2,16.2,-27.4,17,-29)}
  else if(k===28){L(manche,4.4,5.5,-22,13,-20,11,-27);O(peau,11,-27.4,2.1);L('#26282e',2,12,-25.6,9.6,-29);O('#8d98a5',9.2,-29.8,2);for(let i=0;i<2;i++){const u=(t*.5+i*.5)%1,a=14+i*3+Math.sin(t*2+i*2)*1.6,b=-32-u*13;x.save();x.globalAlpha*=Math.min(1,3*(1-u));O('#1b1b1b',a,b,1.9,1.4,-.3);L('#1b1b1b',1,a+1.6,b-.4,a+1.6,b-6.4,a+4,b-5);x.restore()}}
  else if(k===29){if(f){L(manche,3.6,5.5,-22,13,-20);O(peau,14,-19.4,2)}else{L(manche,4.4,5.5,-22,12,-26,12,-33);O('#fff',12,-34,2.2);L('#3a2418',1.6,7,-40,17,-28.6);O('#f2c230',7,-40,1.3)}}
  else if(k===30){main(9,-16);R('#b07a40',6,-20.4,17,2,.5);R('#8a5a2b',8,-18.4,1.8,1.8);R('#8a5a2b',19,-18.4,1.8,1.8);R('#fff',7.2,-23.2,6.2,3,1.4);P('#f5804a',6.8,-23,8,-25,12.6,-25,13.8,-23);L('#ffd0b0',.6,9,-24.6,9.6,-23.2);L('#ffd0b0',.6,11,-24.6,11.6,-23.2);R('#1c2b27',15,-25,6.6,4.8,1);O('#fff',18.3,-25,3.3,1.3);O('#e8433f',18.3,-25,1.3,.6)}
  else if(k===31){main(10,-20-m);x.save();x.translate(11,-19-m);x.rotate(Math.sin(t*3)*.08);x.strokeStyle='#4d5864';x.lineWidth=1.3;x.beginPath();x.arc(0,0,1.9,0,7);x.stroke();L('#4d5864',2.2,0,2,0,14);L('#4d5864',1.8,-3.4,4.4,3.4,4.4);x.lineWidth=2.2;x.beginPath();x.arc(0,8,6,.25,2.9);x.stroke();P('#4d5864',-8,10.6,-5.8,6,-3.4,10);P('#4d5864',8,10.6,5.8,6,3.4,10);x.restore()}
  else if(k===33){main(9.5+m*3,-14);R('#2f8296',5+m*3,-12,13,9,1.8);x.strokeStyle='#1f5f70';x.lineWidth=1.5;x.beginPath();x.arc(11.5+m*3,-12,2.6,3.14,6.28);x.stroke();R('#fff',10.5+m*3,-10.6,2,6.2,.4);R('#fff',8.4+m*3,-8.5,6.2,2,.4)}
  else if(k===34){x.strokeStyle='#d3202c';x.lineWidth=2.6;x.beginPath();x.moveTo(9,-16);x.quadraticCurveTo(1,-9,8,-4);x.quadraticCurveTo(13,-1,10,2);x.stroke();main(10,-17);L('#aeb8c2',2.8,10,-17.4,15,-20);L('#f2b81e',3.2,15,-20,16.4,-20.7);for(let i=0;i<9;i++){const u=(t*1.6+i/9)%1;x.save();x.globalAlpha*=.9*(1-u*u);O(i%3?'#5cb8f0':'#c8ecff',17.4+u*13,-21.4-u*9+u*u*15+(i%3-1)*u*2.4,1+u*1.3);x.restore()}}
  else if(k===35){main(10,-18-m);R('#fdf6df',7.4,-25-m,8,11,.4);for(let i=0;i<4;i++)L('#8a8474',.7,9,-22.4+i*2-m,13.6-i%2*1.4,-22.4+i*2-m);R('#e3cf9c',6.6,-26.6-m,9.6,2.4,1.2);R('#e3cf9c',6.6,-15-m,9.6,2.4,1.2);O(peau,8,-18-m,1.6)}
  else if(k===32){main(9.5,-17);x.save();x.translate(12,-17);x.rotate(Math.sin(t*3)*.3);R('#26282e',-5.6,-4.4,11.2,8.8,2.6);R('#4d5864',-3,-2.8,6,3,.6);R('#8fe8ff',-2.2,-2.2,4.4,1.6,.3);for(const[c,a]of[['#e8433f',-2.4],['#ffd23f',0],['#3fcf6a',2.4]])O(c,a,2,.8);R('#d3202c',-6.6,-3.6,2.2,7.2,1);R('#d3202c',4.4,-3.6,2.2,7.2,1);x.restore();O('#fff',7.4,-16,2)}
  else{main(8+m*4,-13.5);if(k===16)L('#f0701e',4.6,5.5,-22,6.4+m,-19)}
  x.restore();
  if(nom){x.font='600 14px "Barlow Condensed",sans-serif';x.textAlign='center';x.lineWidth=4;x.lineJoin='round';const y=-hautAvatar(av);x.strokeStyle='#0d2a25';x.strokeText(nom,0,y);x.fillStyle='#fff';x.fillText(nom,0,y)}
  x.restore()}
