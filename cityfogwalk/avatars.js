// Personnages : dix silhouettes, au masculin et au féminin. L'écharpe et l'anneau au sol portent la couleur du joueur.
"use strict";
const METIERS=[['Le promeneur','La promeneuse'],['Le policier','La policière'],['Le manifestant','La manifestante'],['L’éboueur','L’éboueuse'],['Le boulanger','La boulangère'],['L’homme d’affaires','La femme d’affaires'],['Le tennisman','La tenniswoman'],['Le boucher','La bouchère'],['Le joueur d’accordéon','La joueuse d’accordéon'],['Le pizzaïolo','La pizzaïola']];
const AVATARS=METIERS.length*2, nomAvatar=a=>METIERS[a>>1][a&1]; // numéro pair : masculin, impair : féminin
// bas, chaussures, haut, manches, cheveux, peau ; nu : jambes nues sous un short ou une jupe
const TENUES=[
  {bas:'#22314f',haut:'#fff',man:'#fff',ch:['#4a2f1c','#7a3f1d']},
  {bas:'#1a2440',haut:'#263a6b',man:'#263a6b',ch:['#2a1c12','#c08a3e']},
  {bas:'#3d5a80',haut:'#7a3b8f',man:'#7a3b8f',ch:['#1d1512','#b5432a'],peau:'#c98f62'},
  {bas:'#1f7a45',haut:'#23935a',man:'#23935a',ch:['#3a2a1c','#2a1c12'],peau:'#8d5a3a'},
  {bas:'#8b93a5',haut:'#fdfdfb',man:'#fdfdfb',ch:['#6b4423','#d9a441']},
  {bas:'#2b2f38',haut:'#2b2f38',man:'#2b2f38',ch:['#2a1c12','#3b2416']},
  {bas:'#ffffff',haut:'#ffffff',man:'#ffffff',ch:['#8a5a2b','#e0b45c'],nu:1,sem:'#ffffff'},
  {bas:'#33415c',haut:'#fdfdfb',man:'#fdfdfb',ch:['#8c3f1f','#4a2f1c']},
  {bas:'#2d2a26',haut:'#f2ead8',man:'#f2ead8',ch:['#6e6a66','#1d1512']},
  {bas:'#3a3a3a',haut:'#fdfdfb',man:'#fdfdfb',ch:['#1d1512','#2a1c12'],peau:'#dca577'}];
function perso(x,X,Y,p,t,coul,nom,av=0){
  const k=(av>>1)%METIERS.length,f=av&1,T=TENUES[k],peau=T.peau||'#f0c39c',ch=T.ch[f],m=p.bouge?Math.sin(t*15):0,R=(c,a,b,l,h,r=0)=>{x.fillStyle=c;x.beginPath();x.roundRect(a,b,l,h,r);x.fill()},
    L=(c,w,...q)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let i=0;i<q.length;i+=2)x.lineTo(q[i],q[i+1]);x.stroke()},
    P=(c,...q)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<q.length;i+=2)x.lineTo(q[i],q[i+1]);x.fill()},
    O=(c,a,b,r,s=r,i=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,r,s,i,0,7);x.fill()},
    mot=(s,a,b,c,z,l)=>{x.save();x.translate(a,b);x.scale(p.h,1);x.fillStyle=c;x.font=`700 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(s,0,0,l);x.restore()};
  x.save();x.translate(X,Y);O('#0004',0,1,12,5);x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.ellipse(0,1,13,5.5,0,0,7);x.stroke();x.strokeStyle=coul;x.lineWidth=2.6;x.stroke();
  x.save();x.scale(p.h,1);x.translate(0,-Math.abs(m)*2);x.lineCap='round';x.lineJoin='round';
  // ce qui passe derrière le corps
  if(k===2){const b=m*.06+Math.sin(t*2)*.03;x.save();x.translate(9,-20);x.rotate(b);L('#8a5a2b',2.2,0,6,0,-28);R('#fffdf2',-13,-47,26,19,1.5);x.strokeStyle='#1b1b1b';x.lineWidth=.8;x.strokeRect(-13,-47,26,19);mot(f?'ENSEMBLE':'NON !',0,-37,'#c4302b',f?7.6:12,23);x.restore()}
  if(k===3){L('#8a5a2b',2,-11-m*2,-34,-9-m*2,-6);P('#3fbf6a',-14-m*2,-6,-4-m*2,-6,-2-m*2,1,-17-m*2,1)}
  if(f&&k!==5&&k!==4){O(ch,-6.5,-30,4.2,7.5,.25);if(k===6||k===1)O(ch,-10.5-m,-29,2.8,6.5,.5)}
  // jambes
  const jb=T.nu?peau:T.bas;L(jb,T.nu?4:5,-2.5,-11,-3+m*5,-1);L(jb,T.nu?4:5,2.5,-11,3-m*5,-1);
  if(T.nu){L('#fff',4,-2.9+m*4.4,-3.5,-3+m*5,-1.5);L('#fff',4,2.9-m*4.4,-3.5,3-m*5,-1.5)}
  L(T.nu?'#e8eef5':'#1b1b1b',3.5,-3+m*5,-.5,m*5,-.5);L(T.nu?'#e8eef5':'#1b1b1b',3.5,3-m*5,-.5,6-m*5,-.5);
  // buste
  L(T.man,4.4,-6,-22,-8-m*4,-14);O(peau,-8.3-m*4,-12.4,2);
  R(T.haut,-7.5,-26,15,17,5);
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
  R('#0002',-8,-27,4.5,20);x.restore();
  if(f&&k===6){P('#fff',-7,-11.5,7,-11.5,9.5,-5.5,-9.5,-5.5);L('#1f8a5b',1,-9,-6.3,9,-6.3)}else if(k===6)R('#fff',-6.5,-12,13,5,1.5);
  if(f&&k===5){P(T.bas,-6.5,-11,6.5,-11,6.8,-5.5,-6.8,-5.5)}
  // écharpe : la couleur du joueur
  P(coul,-6.5,-27.4,7,-27.4,6,-22.5,-7,-23);P(coul,-6,-25,-14-m*2,-21+m,-12,-17.5,-5,-22);
  // tête et cheveux
  O(peau,0,-33,7.5);x.fillStyle=ch;x.beginPath();x.arc(-1,-34,7.9,f?2:2.2,f?5.1:4.6);x.fill();if(f){O(ch,-1,-38.3,7,3.6);O(ch,5,-37,2.6,2,.6)}else if(k===5||k===6||k===2)O(ch,-.5,-39,7,2.8);
  O('#1b1b1b',4,-33,1.2);if(f){L('#1b1b1b',.9,2.6,-35.6,4.2,-36.2,5.8,-35.5);O('#d9675c88',3.6,-30,1.6,1)}x.strokeStyle='#8a4a35';x.lineWidth=.9;x.beginPath();x.arc(4.6,-30.4,1.8,.2,2.2);x.stroke();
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
  // bras avant et accessoire
  const main=(a,b)=>{L(T.man,4.4,5.5,-22,(5.5+a)/2+1,(b-22)/2+2,a,b);O(peau,a,b,2.1)};
  if(k===2)main(9.5,-24);
  else if(k===4){x.save();x.translate(8,-16);x.rotate(-.75+m*.05);R('#c98a3c',-9,-2.3,22,4.8,2.4);for(let i=0;i<4;i++)L('#f3d08a',1.2,-5+i*5,-1.4,-3+i*5,1.4);x.restore();main(8,-14)}
  else if(k===5){main(9+m*3,-13);R('#7a4a22',4+m*3,-11,12,8.5,1.4);R('#5a3416',8+m*3,-12.6,4,1.8);R('#e8c14a',9.2+m*3,-8,1.8,1.8)}
  else if(k===6){main(10,-17-m*2);x.save();x.translate(11,-19-m*2);x.rotate(.5);L('#8a2f2f',2,0,1,0,-6);x.lineWidth=1.8;x.strokeStyle='#d8432f';x.fillStyle='#ffffffb0';x.beginPath();x.ellipse(0,-13,5.2,7,0,0,7);x.fill();x.stroke();x.lineWidth=.5;x.strokeStyle='#8899';for(const i of[-2.5,0,2.5]){L('#77889a',.5,i,-18.5,i,-7.5);L('#77889a',.5,-4.5,-13+i*1.6,4.5,-13+i*1.6)}x.restore()}
  else if(k===7){main(9,-17-m);for(let i=0;i<4;i++)O(i%2?'#b5462f':'#c9573c',10+Math.sin(i*1.2+t*(p.bouge?6:1.5))*1.4,-14-m+i*4.6,1.9,2.9)}
  else if(k===8){const o=3+2.4*Math.sin(t*4);L(T.man,4,-6,-22,-7-o/2,-16);R('#8f1f2b',-9-o/2,-22,4.6,12,1.2);R('#fff',-8.4-o/2,-20,1.4,8);for(let i=0;i<4;i++)R(i%2?'#d9cfb8':'#3a3a3a',-4.4-o/2+i*(8+o)/4,-21.4,(8+o)/4+.3,10.8);R('#8f1f2b',3.8+o/2,-22,4.6,12,1.2);for(let i=0;i<4;i++)O('#f2ead8',6+o/2,-20+i*2.7,.8);main(9.5+o/2,-14)}
  else if(k===9){const h=6*Math.abs(Math.sin(t*3));main(10,-25);x.save();x.translate(11,-30-h);x.rotate(Math.sin(t*3)*.18);O('#d9a050',0,0,9,3.2);O('#d8432f',0,-.6,7.4,2.3);for(const[a,b]of[[-4,-.8],[0,.2],[4,-1]])O('#fff3cf',a,b,1.5,.8);O('#2f8f4e',2,-1.4,1,.5);x.restore()}
  else main(8+m*4,-13.5);
  x.restore();
  if(nom){x.font='600 14px "Barlow Condensed",sans-serif';x.textAlign='center';x.lineWidth=4;x.lineJoin='round';const y=k===2?-72:k===4||k===9?-58:-52;x.strokeStyle='#0d2a25';x.strokeText(nom,0,y);x.fillStyle='#fff';x.fillText(nom,0,y)}
  x.restore()}
