// CityFogWalk. Copyright (C) 2027 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Souvenirs : un objet typique caché dans chaque ville, ramassé en passant à moins de PRISE mètres, dans n'importe quelle partie. Gardés sur l'appareil (clé cfw-souvenirs).
"use strict";
// Pour chaque ville : continent, nom, texte de la fiche, indice (montré tant que le souvenir manque), rue de la cachette, place dans le plan en mètres (un carrefour, à plus de 150 m des lieux de départ et d'arrivée) et raison de la cachette.
// Nouvelle ville : ajouter sa ligne ici ET son dessin dans D, plus bas. Ne jamais afficher la rue ni la raison avant la découverte.
const SOUVENIRS={
  paris:{cont:'Europe',nom:'La boule à neige',texte:'Secouez-la : il neige sur la tour Eiffel. Le cadeau que tout le monde rapporte de Paris.',
    indice:'Dans une vieille rue de marché en pente, au sud du Panthéon.',rue:'rue Mouffetard',x:9212,y:6908.5,
    pourquoi:'C’est l’une des plus vieilles rues de Paris, et l’une des plus visitées. Entre les étals du marché et les boutiques, une boule à neige de plus passe inaperçue.'},
  lyon:{cont:'Europe',nom:'La marionnette de Guignol',texte:'Né à Lyon vers 1808 des mains de Laurent Mourguet, ancien ouvrier de la soie.',
    indice:'Sur la pente que les canuts montaient chaque jour.',rue:'montée de la Grande Côte',x:4659.5,y:3988,
    pourquoi:'Elle relie la Presqu’île à la Croix-Rousse, la colline des canuts. Guignol est l’un des leurs : il parle comme eux et se moque des patrons.'},
  marseille:{cont:'Europe',nom:'Le savon de Marseille',texte:'Un cube cuit au chaudron, avec 72 % d’huile.',
    indice:'Sur une place du plus vieux quartier, au-dessus du port.',rue:'place de Lenche',x:11113.5,y:10434.5,
    pourquoi:'Elle est au cœur du Panier, le plus vieux quartier de Marseille, où les boutiques de savon se suivent de rue en rue.'},
  bordeaux:{cont:'Europe',nom:'Le cannelé',texte:'Croûte caramélisée, cœur tendre, rhum et vanille. Sa forme vient de son moule en cuivre.',
    indice:'Autour d’une croix ancienne, sur la grande rue commerçante.',rue:'place Saint-Projet',x:5103.5,y:8592.5,
    pourquoi:'La rue Sainte-Catherine la traverse. C’est là qu’on fait une pause, un cannelé à la main.'},
  nice:{cont:'Europe',nom:'La chaise bleue',texte:'Elle regarde la mer depuis la promenade des Anglais.',
    indice:'Face à la mer, là où la promenade change de nom.',rue:'quai des États-Unis',x:7060.5,y:7299,
    pourquoi:'Il prolonge la promenade des Anglais vers la vieille ville. Une chaise bleue y a la même vue, avec un peu plus de calme.'},
  rennes:{cont:'Europe',nom:'La galette-saucisse',texte:'Une saucisse grillée, une galette de sarrasin froide, et rien d’autre.',
    indice:'Là où le marché s’installe le samedi matin.',rue:'place des Lices',x:5130.5,y:4657.5,
    pourquoi:'Le marché des Lices s’y tient chaque samedi. On y fait la queue pour une galette-saucisse, à manger debout.'},
  caen:{cont:'Europe',nom:'Le casque normand',texte:'Celui des hommes de Guillaume le Conquérant, enterré à l’abbaye aux Hommes.',
    indice:'Dans une vieille rue de restaurants, au pied du château.',rue:'rue du Vaugueux',x:3919,y:3135.5,
    pourquoi:'Le château qui la domine a été fondé par Guillaume vers 1060. Un de ses hommes a pu y perdre son casque.'},
  orleans:{cont:'Europe',nom:'L’étendard de Jeanne d’Arc',texte:'Blanc, semé de fleurs de lys, il entra dans Orléans assiégée en 1429.',
    indice:'Dans la longue rue par où Jeanne entra dans la ville.',rue:'rue de Bourgogne',x:4681,y:3689.5,
    pourquoi:'Jeanne d’Arc est entrée par la porte de Bourgogne, au bout de cette rue, le soir du 29 avril 1429.'},
  londres:{cont:'Europe',nom:'La cabine téléphonique',texte:'Rouge pour être vue de loin. Giles Gilbert Scott l’a dessinée dans les années 1920.',
    indice:'Dans une petite cour de toutes les couleurs, près de Covent Garden.',rue:'Neal’s Yard',x:7080,y:6788,
    pourquoi:'Une cour si bien cachée qu’on la cherche souvent. Il fallait du rouge pour s’y faire remarquer.'},
  edimbourg:{cont:'Europe',nom:'La cornemuse',texte:'Une poche de tartan, trois bourdons, et tout le quartier est prévenu.',
    indice:'Sur la moitié basse du Royal Mile.',rue:'Canongate',x:6657.5,y:4519,
    pourquoi:'C’est la partie basse du Royal Mile, entre le château et le palais. Les joueurs de cornemuse s’installent tout le long.'},
  belfast:{cont:'Europe',nom:'La maquette du Titanic',texte:'Le paquebot a été construit ici et lancé en 1911.',
    indice:'Près de la cale d’où il est parti.',rue:'Titanic Boulevard',x:5815.5,y:5555.5,
    pourquoi:'Le boulevard longe les anciens chantiers Harland & Wolff et les cales où le Titanic a été construit.'},
  madrid:{cont:'Europe',nom:'Le chocolat et ses churros',texte:'À tremper très tôt le matin ou très tard le soir.',
    indice:'Sur une place en pente du vieux Madrid, au nom de paille.',rue:'plaza de la Paja',x:10728,y:7960.5,
    pourquoi:'C’était la grande place du marché au Moyen Âge. Ses terrasses sont parfaites pour tremper un churro.'},
  seville:{cont:'Europe',nom:'L’éventail',texte:'Rouge, à pois, indispensable en août comme au flamenco.',
    indice:'Sur l’autre rive, dans la rue qui longe le fleuve.',rue:'calle Betis',x:2764,y:7577,
    pourquoi:'Elle borde le fleuve à Triana, l’un des berceaux du flamenco. L’éventail y a toujours servi, sur scène et dehors.'},
  santander:{cont:'Europe',nom:'La boîte d’anchois',texte:'Pêchés au printemps en Cantabrie, puis préparés à la main, surtout à Santoña.',
    indice:'Face au petit port des pêcheurs d’autrefois.',rue:'calle de Castelar',x:7838,y:3569.5,
    pourquoi:'Elle longe Puertochico, le petit port où débarquaient les pêcheurs de Santander avant d’être déplacés plus loin.'},
  rome:{cont:'Europe',nom:'La couronne de laurier',texte:'Pour les généraux vainqueurs, et pour qui arrive jusqu’ici.',
    indice:'Sur une petite place à fontaine, dans le quartier de Monti.',rue:'piazza della Madonna dei Monti',x:4278,y:5332,
    pourquoi:'Monti occupe l’ancienne Subure, juste derrière les forums. Les triomphes passaient tout près.'},
  naples:{cont:'Europe',nom:'Le cornicello',texte:'Une corne rouge contre le mauvais œil. Il faut se la faire offrir, ou la trouver.',
    indice:'Dans une rue droite et étroite, tracée par les Grecs.',rue:'via dei Tribunali',x:10964.5,y:7060.5,
    pourquoi:'Cette rue suit encore le tracé de la ville grecque. Les échoppes du quartier vendent des cornes rouges de toutes les tailles.'},
  sarajevo:{cont:'Europe',nom:'La džezva',texte:'La cafetière en cuivre martelé du café bosnien.',
    indice:'Dans la montée des forgerons, au-dessus du bazar.',rue:'rue Kovači',x:8691.5,y:3216.5,
    pourquoi:'Kovači veut dire « les forgerons ». Juste en dessous, dans le bazar, on martèle encore le cuivre.'},
  alger:{cont:'Afrique',nom:'La khamsa',texte:'Une main d’argent et d’émail qui protège la maison.',
    indice:'Sous les arcades, au pied de la Casbah.',rue:'rue Bab Azzoun',x:9580,y:4214,
    pourquoi:'Ses arcades longent le bas de la Casbah. On y fait ses achats depuis des siècles, bijoux compris.'},
  casablanca:{cont:'Afrique',nom:'La théière',texte:'Pour verser le thé à la menthe de très haut, avec de la mousse.',
    indice:'Sur un boulevard tout près du quartier des Habous.',rue:'boulevard Victor-Hugo',x:13009.5,y:6936.5,
    pourquoi:'Il mène au quartier des Habous, où l’on vient acheter ses théières, ses plateaux et ses verres à thé.'},
  lecaire:{cont:'Afrique',nom:'Le scarabée',texte:'L’amulette des anciens Égyptiens, en faïence bleue. Il pousse le soleil devant lui, et le jour recommence.',
    indice:'Dans une longue rue commerçante, au bord du grand bazar.',rue:'rue Al-Mouski',x:14504.5,y:2998,
    pourquoi:'On la remonte pour aller au Khan el-Khalili, le grand bazar du Caire. Des scarabées, on y en vend par paniers entiers.'},
  praia:{cont:'Afrique',nom:'Le cavaquinho',texte:'La petite guitare à quatre cordes qui accompagne la morna.',
    indice:'Sur l’avenue du grand marché.',rue:'avenida Cidade de Lisboa',x:4462,y:7189,
    pourquoi:'C’est l’avenue du marché de Sucupira, le plus animé de la ville. On y trouve de tout.'},
  newyork:{cont:'Amérique',nom:'Le taxi jaune',texte:'Il en passe toujours un, sauf quand il pleut.',
    indice:'Sur la plus célèbre des avenues en biais, au sud de Central Park.',rue:'Broadway',x:5503.5,y:12368.5,
    pourquoi:'Broadway traverse tout Manhattan en biais. Près des théâtres, à la sortie des spectacles, tout le monde cherche un taxi.'},
  nouvelleorleans:{cont:'Amérique',nom:'La trompette de jazz',texte:'Louis Armstrong a grandi ici. Elle porte un collier de Mardi gras.',
    indice:'Dans la rue des antiquaires du Vieux Carré.',rue:'Royal Street',x:6923.5,y:6264,
    pourquoi:'Des musiciens y jouent en pleine rue, devant les antiquaires. L’un d’eux a dû oublier sa trompette.'},
  rio:{cont:'Amérique',nom:'La noix de coco glacée',texte:'Ouverte à la machette, bue à la paille, face aux vagues.',
    indice:'Le long de la plus célèbre des plages.',rue:'avenida Atlântica',x:10305,y:12192,
    pourquoi:'Elle suit toute la plage de Copacabana. Ses kiosques servent les noix de coco bien fraîches.'},
  dubai:{cont:'Asie',nom:'La perle',texte:'Avant le pétrole, Dubaï vivait des perles. Les plongeurs les cherchaient en apnée, un pince-nez sur le nez.',
    indice:'Au bord de la crique, du côté de Deira.',rue:'Baniyas Road',x:20827,y:3328.5,
    pourquoi:'Elle longe la crique, le vieux port de Dubaï. Les bateaux des pêcheurs de perles en partaient pour tout l’été.'},
  seoul:{cont:'Asie',nom:'La lanterne de lotus',texte:'Des milliers s’allument au printemps pour l’anniversaire du Bouddha.',
    indice:'Dans une ruelle du quartier des pinceaux, du papier et du thé.',rue:'Insadong 11-gil',x:11511.5,y:6576.5,
    pourquoi:'Insadong touche au temple Jogyesa, qui se couvre de lanternes de lotus chaque printemps.'},
  tokyo:{cont:'Asie',nom:'Le chat porte-bonheur',texte:'Le maneki-neko serait né à Tokyo, à l’époque d’Edo. Patte levée, il appelle la chance.',
    indice:'À deux pas de la porte du Tonnerre.',rue:'Kaminarimon',x:12239,y:4027.5,
    pourquoi:'Le quartier tient son nom de la porte du Tonnerre, l’entrée du temple Sensō. Un sanctuaire voisin se dit le berceau du chat.'}};
// ---------- dessins originaux, dans un cadre de 64 sur 64, cernés de blanc comme des autocollants
const souvenir=(()=>{
let x;
const R=(c,a,b,l,h,r=0)=>{x.fillStyle=c;x.beginPath();x.roundRect(a,b,l,h,r);x.fill()},
  O=(c,a,b,r,s=r,i=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,r,s,i,0,7);x.fill()},
  S=(c,d)=>{x.fillStyle=c;x.fill(new Path2D(d))},T=(c,w,d)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke(new Path2D(d))},
  F=(n,f)=>{for(let i=0;i<n;i++)f(i)},
  tourne=(a,b,r,f)=>{x.save();x.translate(a,b);x.rotate(r);f();x.restore()};
const D={
paris(){O('#bfe3f5',32,27,22);S('#eaf7fd','M10 27a22 22 0 0 1 44 0q-22-9-44 0z');S('#6b4a38','M31 9h2l1 12 3 10 6 13h-6q-1-6-5-6t-5 6h-6l6-13 3-10z');R('#4e3527',26,31,12,2);R('#4e3527',28.5,22,7,1.8);S('#fff','M12 37q20-5 40 0a22 22 0 0 1-40 0z');S('#6b4a38','M21 44l3.5-7h4l-2 7zM43 44l-3.5-7h-4l2 7z');for(const[a,b]of[[17,22],[23,14],[44,17],[47,28],[41,31],[19,32],[24,26],[40,9]])O('#fff',a,b,1.7);T('#ffffffc0',2.6,'M15 20q3-7 9-10');S('#c9303c','M13 46h38l4 12H9z');S('#9c1f2a','M10.5 54h43l1.5 4H9z');R('#ffd77a',23,48.5,18,4,2)},
lyon(){S('#7a4a24','M8 40q8-8 16-8h16q8 0 16 8l-3 18H11z');S('#5f3718','M11 58l1-9h40l1 9z');S('#8a5a30','M8 40l-4 6 6 4 6-8zM56 40l4 6-6 4-6-8z');O('#f3c9a3',5,48,4);O('#f3c9a3',59,48,4);R('#e8b93a',30.5,38,3,18);for(const b of[42,48,54])O('#ffe08a',32,b,2);S('#c9303c','M22 33q10 8 20 0l2 5q-12 8-24 0z');O('#f6d2ae',32,23,12,13);S('#1d1b22','M17 17q0-13 15-13t15 13q-15-4-30 0z');R('#1d1b22',15,15,34,4.5,2);S('#1d1b22','M46 17q8 2 7 14l-3 5-3-5q1-8-3-12z');O('#c9303c',50,31,2.6);O('#1d1b22',27.5,22,1.8,2.2);O('#1d1b22',36.5,22,1.8,2.2);T('#1d1b22',1.6,'M24.5 18.5q3-2 5 0M34.5 18.5q3-2 5 0');O('#eda88a',32,26,2.4);O('#f0a58c',24,27.5,2.6,2);O('#f0a58c',40,27.5,2.6,2);T('#a33b32',1.8,'M27.5 30q4.5 4 9 0')},
marseille(){S('#a9b96a','M8 22l24-11 24 11-24 12z');S('#8a9c4c','M8 22l24 12v24L8 45z');S('#74863c','M56 22L32 34v24l24-13z');T('#c9d68e',1.6,'M9 22l23 12 23-12');x.save();x.transform(1,.5,0,1,10,27);x.fillStyle='#dfe8b0';x.font='700 8px "Barlow Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.fillText('SAVON',10,10,18);x.fillText('72 %',10,19,18);x.restore();T('#8a9c4c',1.5,'M36 39l16-8.500v13L36 52z');for(const[a,b,r]of[[12,52,5],[20,58,4],[51,53,5],[43,58,3.5]]){O('#d5f0fa',a,b,r);O('#fff',a-r*.3,b-r*.3,r*.35)}},
bordeaux(){S('#8a4314','M14 18h36l5 34q-23 12-46 0z');F(7,i=>S(i%2?'#6b300c':'#a9571d',`M${14+i*5.14} 18h5.2l${.7} 38q-3 1.5-${5.9} 0z`));S('#b8672a','M9 50q23 12 46 0l1 5q-24 12-48 0z');O('#a9571d',32,18,18,6.5);O('#5a260a',32,18,12,4);O('#7a3a10',32,19.5,8,2.4);T('#e39a50',2.4,'M18 25l-2 20M28.5 27l-1 24');T('#e6a35c',1.8,'M17 15q7-4 15-4')},
nice(){const b='#2f7fd0',d='#1c5a9c';T(d,4,'M15 58l5-22M49 58l-5-22M22 50l-2-13M42 50l2-13');S(b,'M12 34h40l3 7H9z');S(d,'M9 41h46v3H9z');T(b,4.4,'M16 35L13 8M48 35l3-27');F(4,i=>R(i%2?'#4b97e2':b,14-i*.4+.6,8+i*6.3,36+i*.1,4.6,1.6));T(b,4,'M9 42V28M55 42V28');R('#4b97e2',4,25,12,4.5,2);R('#4b97e2',48,25,12,4.5,2);O('#d9d2c0',20,60,5,2);O('#bfb7a4',46,60,6,2.2)},
rennes(){tourne(32,32,-.5,()=>{S('#b5552c','M-29-4q-3 8 4 9h50q7-1 4-9-3-5-8-4h-42q-5-1-8 4z');T('#e08a58',2.6,'M-23-3h46');T('#8a3a1c',1.6,'M-16 1l4-5M-4 1l4-5M8 1l4-5');S('#d9a24a','M-19-9q19-7 38 0l3 19q-22 11-44 0z');S('#c08432','M-22 10l3-19 6-2 2 23q-7 0-11-2z');S('#eec27a','M-10-11q12-3 24 0l-9 23q-9 1-16 0z');for(const[a,b]of[[-2,-5],[5,0],[-5,4],[3,7],[9,-7],[-16,2],[17,4]])O('#a86a24',a,b,1.5,1)})},
caen(){S('#8f9aa6','M10 42Q12 14 32 4q20 10 22 38z');S('#aab5c0','M10 42Q12 14 32 4v38z');S('#c9d2da','M16 36q2-16 12-25-3 12-3 25z');R('#7a6234',8,40,48,7,2);R('#c9a04a',8,40,48,4,2);T('#c9a04a',3.4,'M32 5v36');S('#c9a04a','M28.5 42h7l1.5 17q-5 4-10 0z');S('#9a7630','M32 42h3.5l1.5 17q-2.5 2-5 2z');for(const a of[13,21,43,51])O('#6b5122',a,43.5,1.7);O('#ffe6a0',32,7,3)},
orleans(){T('#7a4f2a',3.6,'M12 62V6');S('#d9a441','M12 1l3.4 6L12 11 8.6 7z');S('#f7f3e6','M14 10q14-4 25 1t21-1l-9 10 9 11q-11 6-21 1t-25 2z');S('#e2dac2','M14 28q14-4 25 0t19 0l2 3q-11 6-21 1t-25 2z');const lys=(a,b,s)=>{x.save();x.translate(a,b);x.scale(s,s);S('#d9a441','M0-7q3.5 4 1.5 8h-3q-2-4 1.5-8zM-2 1q-1-5-5-4.500Q-9-1-6 2q2-2 4-1zM2 1q1-5 5-4.500Q9-1 6 2q-2-2-4-1zM-4 2h8v1.500h-8zM-1.5 3.500h3l1.5 3.500h-6z');x.restore()};lys(23,17,.75);lys(36,24,.75);lys(46,17,.75);T('#3f6fb5',1.8,'M15 12q13-4 24 1t18 0M15 32q13-4 24 0t18 0');T('#d9a441',1.6,'M14 36q5 4 2 11')},
londres(){const c='#cf1f2b',d='#96121c';R(d,14,58,36,4,1);R(c,16,12,32,47);S(c,'M14 12q0-3 4-4 6-5 14-5t14 5q4 1 4 4z');R('#fbf4e4',19,10.5,26,4.5,1);x.fillStyle='#1d1512';x.font='700 4.600px "Barlow Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.fillText('TELEPHONE',32,14.4);R('#cfe6ef',20,18,24,33);S('#eef8fb','M20 18h13L20 38z');F(2,i=>R(c,27.2+i*8,18,1.8,33));F(5,i=>R(c,20,23.2+i*5.5,24,1.6));R(d,16,18,1.5,41);R(d,46.5,18,1.5,41);O('#ffd77a',32,6.8,1.8);R('#ffd77a',42.5,35,2,5,1)},
edimbourg(){T('#2a1c12',4,'M30 32L20 5M36 31L33 3M41 31L46 5');T('#f2e7cf',4.4,'M22.5 11l1 3M33.7 10l.3 3M44.7 11l-.6 3M19.8 5l.4 1M33 3v1M46 5l-.3 1');T('#2a1c12',3.6,'M14 33Q8 26 4 18');T('#f2e7cf',4,'M4 18l1 2');S('#b3202e','M12 34q6-9 22-7 20 0 19 14-2 14-18 13Q16 53 12 34z');x.save();x.clip(new Path2D('M12 34q6-9 22-7 20 0 19 14-2 14-18 13Q16 53 12 34z'));F(5,i=>{R('#1d5a3a',13+i*9,24,3.4,34);R('#1d5a3ac0',10,28+i*7,46,2.8);R('#ffd77a',18.5+i*9,24,1,34);R('#ffd77a',10,33+i*7,46,1)});x.restore();T('#2a1c12',4,'M19 46L10 60');T('#f2e7cf',4.6,'M10 60l.6-1');for(const[a,b]of[[17,49],[15,52],[13,55]])O('#f2e7cf',a,b,.9);T('#c9a04a',1.7,'M21 8q12 7 25 0')},
belfast(){S('#1d1b22','M3 36h56l-6 15H10z');S('#9c2a2a','M8.5 47h46L53 51H10z');T('#ffd77a',1.4,'M5 38.500h52');R('#fbf7ea',12,29,38,7,1);R('#fbf7ea',17,23.5,28,6,1);F(9,i=>O('#4b5a6a',15.5+i*4,32.5,1.2));F(6,i=>O('#4b5a6a',20.5+i*4.3,26.5,1.1));F(4,i=>{x.save();x.transform(1,0,-.14,1,0,0);R('#d98a2c',22+i*7.2,10,4.6,14);R('#1d1b22',22+i*7.2,8,4.6,4);x.restore()});T('#6b4a2c',1.5,'M9 36L7 10M54 36l1-26');T('#6b7a86',.8,'M7 11l14-3M55 11L44 8M7 11L4 36M55 11l4 25');S('#5fb0d8','M0 52q5-4 10 0t10 0 10 0 10 0 10 0 14 0v5q-5 4-10 0t-10 0-10 0-10 0-10 0-14 0z')},
madrid(){for(const[a,b,r]of[[20,26,-.32],[30,23,-.08],[40,25,.2]])tourne(a,b,r,()=>{R('#c9822e',-3.8,-21,7.6,38,3.5);R('#e8ad5a',-2.6,-21,1.7,37,1);R('#e8ad5a',.9,-21,1.7,37,1);for(const q of[-15,-7,0])O('#fff3d6',0,q,.8)});S('#fbf7ef','M9 32h42l-4 22q-17 8-34 0z');S('#e0d8c8','M42 32h9l-4 22q-4 2-9 3z');O('#e6dfd0',30,32,21,5.6);O('#4a2414',30,32.5,18,4.2);S('#6b3820','M16 33q10-4 22-1-8 3-22 1z');T('#fbf7ef',4,'M50 36q10 0 8 8t-11 5');O('#fbf7ef',30,58.5,24,3.6);S('#c9303c','M11.5 41q18 7 37 0l-.6 3.400q-18 7-35.8 0z')},
seville(){x.translate(32,32);x.scale(.88,.88);x.translate(-32,-31);S('#8a1622','M32 56L4 30Q10 8 32 7t28 23z');F(8,i=>{const a=Math.PI*(1.14+i*.103),b=a+.054*Math.PI;S(i%2?'#d8313f':'#b81f2d',`M32 56L${32+Math.cos(a)*41} ${52+Math.sin(a)*43}L${32+Math.cos(a+.33)*41} ${52+Math.sin(a+.33)*43}z`)});T('#ffd77a',2,'M5 31Q12 9 32 8t27 23');F(7,i=>{const a=Math.PI*(1.17+i*.11);O('#fff3d6',32+Math.cos(a)*33,53+Math.sin(a)*35,2.7);O('#ffc94d',32+Math.cos(a)*33,53+Math.sin(a)*35,1.1)});F(9,i=>{const a=Math.PI*(1.14+i*.09);T('#3a1a10',1.6,`M32 56L${32+Math.cos(a)*19} ${55+Math.sin(a)*21}`)});O('#ffd77a',32,55,3.4);T('#c9303c',2,'M32 58q-6 2-3 5')},
santander(){S('#1f5f9c','M6 30h52v18q0 6-6 6H12q-6 0-6-6z');S('#17497a','M6 44h52v4q0 6-6 6H12q-6 0-6-6z');R('#ffd77a',14,39,36,8,2);x.fillStyle='#17497a';x.font='700 7.500px "Barlow Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.fillText('ANCHOAS',32,45.8);R('#e3e9ee',5,22,54,13,6);R('#d9a24a',8.5,24.5,47,8,4);F(4,i=>{S('#7a4a34',`M${11+i*11} 28.500q5-4 10 0-5 4-10 0z`);T('#c98a66',.9,`M${13+i*11} 28.200h6`)});S('#c3ccd4','M8 22q-2-14 8-16h34q9 1 7 16-3-7-9-7H17q-6 0-9 7z');S('#e8eef2','M12 14q2-6 8-6h26q-22 0-28 6z');T('#9aa7b2',2,'M28 7q0-5 4-5t4 5')},
rome(){T('#4f6b2c',2.6,'M32 58Q8 52 9 30 10 14 22 6M32 58q24-6 23-28Q54 14 42 6');const f=(a,b,r,c)=>tourne(a,b,r,()=>{S(c,'M0 0q-6-6 0-15 6 9 0 15z');T('#3d5a22',.8,'M0-1v-10')});for(const[a,b,r]of[[22,55,-1.6],[14,48,-1.1],[10,39,-.75],[9,30,-.45],[11,21,-.1],[16,13,.3]]){f(a,b,r,'#7fa043');f(a+1,b,r+1.150,'#5f8230');f(64-a,b,-r,'#6f9138');f(63-a,b,-r-1.150,'#527327')}S('#c9303c','M26 55h12l-2 4 7 4h-8l-3-3-3 3h-8l7-4z');for(const[a,b]of[[17,42],[48,40],[16,27],[49,26]])O('#3a2350',a,b,1.8)},
naples(){O('#d9a441',40,7,4.5);O('#9a6e1f',40,7,2);S('#d9a441','M29 10h21l2 8H27z');S('#f4cf73','M31 11h8l-1 6h-9z');S('#d8202c','M27 18h25q3 15-9 26Q31 55 11 60q-3 0-2-2 13-8 16-18 3-10 2-22z');S('#8f0f1a','M46 18h6q3 15-9 26Q31 55 11 60q-2 0-2-1 20-4 29-16 8-10 8-25z');T('#ff8f8f',3.2,'M32 23q1 13-5 21')},
sarajevo(){S('#8f4a1f','M18 20h22l2 7q9 8 9 20 0 9-4 11H11q-4-2-4-11 0-12 9-20z');S('#b8672f','M18 20h11v38H11q-4-2-4-11 0-12 9-20z');S('#e09a5c','M17 30q-6 7-5 19 2 2 4 0-1-11 4-19z');S('#b8672f','M17 20l-4-8q-1-3 3-3h26q4 0 2 3l-4 8z');O('#5a2a10',29,10.5,13,3);S('#b8672f','M14 9q-7 0-8 4l10 5z');T('#8f4a1f',5,'M42 23Q52 18 61 6');T('#e09a5c',1.6,'M43 21q8-5 15-13');T('#ffd9a8',1.3,'M12 41q17 6 36 0M12 45q17 6 36 0');F(6,i=>O('#ffd9a8',15+i*6,50.5+(i>0&&i<5?1:0),1.3));R('#8f4a1f',9,57,40,4,2)},
alger(){const p='M25 62q-9-4-11-15L6 36q-2-5 2-6 3-1 5 2l4 5V14q0-4 3.7-4t3.8 4v14l1-20q0-5 4.5-5t4.5 5l1 20V14q0-4 3.8-4t3.7 4v23l4-5q2-3 5-2 4 1 2 6l-8 11q-2 11-11 15z';S('#8fa3b5',p);x.save();x.clip(new Path2D(p));S('#c3d2de','M0 0h32v64H0z');x.restore();T('#eef5fa',1.5,'M20.5 14v20M29.5 8v20M36.5 27V9M43.5 34V15');O('#1f6fb5',32,45,10,7.5);O('#fff',32,45,7.5,5);O('#1f6fb5',32,45,4);O('#0d2a45',32,45,2);O('#fff',30.8,43.8,1);O('#d8313f',32,33,2.4);for(const[a,b]of[[23,35],[41,35],[26,55],[38,55]])O('#1f8f6a',a,b,1.9);O('#8fa3b5',32,1.5,3);O('#fff',32,1.5,1.2)},
lecaire(){const c='#1f8fa8',d='#14647a',l='#5fd0dc';for(const i of[-1,1]){x.save();x.translate(32,0);x.scale(i,1);T(d,3.4,'M13 26q8-3 8-12M17 37h10q3 1 3 5M14 48q8 2 8 11');x.restore()}O('#d9a441',32,8,7);O('#ffe08a',32,8,4.6);T(d,3,'M25 19q-5-6-1-11M39 19q5-6 1-11');S(d,'M20 23q0-8 12-8t12 8l2 3H18z');O(l,26.5,20,2);O(l,37.5,20,2);S(c,'M15 32q0-8 7-9h20q7 1 7 9z');T(l,1.6,'M19 28q13-4 26 0');S(c,'M14 33h36q2 28-18 29Q12 61 14 33z');S(l,'M17 35h6q-4 12 2 22-9-6-8-22z');T(d,2.2,'M14 33h36M32 33v28');T('#d9a441',1.4,'M37 38q7 6 6 16M27 38q-2 9 1 18')},
casablanca(){S('#8d99a5','M19 26h26q8 6 8 17 0 9-6 13H17q-6-4-6-13 0-11 8-17z');S('#c9d3dc','M19 26h12v30H17q-6-4-6-13 0-11 8-17z');S('#f1f6fa','M18 31q-4 6-3 15 2 2 3 0 0-9 4-15z');S('#a9b5c0','M17 26q2-10 15-10t15 10z');S('#dfe7ed','M20 24q3-6 11-6-5 2-6 6z');O('#c9d3dc',32,13,3.6);S('#c9d3dc','M30 11l2-8 2 8z');S('#a9b5c0','M50 36q6-2 7-12l-2-4 7-1-1 5q-1 18-11 21z');T('#a9b5c0',3.6,'M13 31Q1 30 3 41t12 9');T('#6b7884',1.3,'M14 40q18 6 37 0');F(5,i=>T('#6b7884',1.1,`M${18+i*7} 45l3.5 4 3.5-4`));R('#8d99a5',15,56,5,5,2);R('#8d99a5',44,56,5,5,2);S('#3f9a4f','M5 14q7-5 11 2-6 3-11-2zM9 8q7 0 7 8-7-1-7-8z')},
praia(){tourne(32,32,.62,()=>{R('#4a2a16',-2.8,-31,5.6,34,1);S('#2a170c','M-4.5-32h9l1 9h-11z');for(const b of[-30,-26]){O('#f2e7cf',-6,b,1.7);O('#f2e7cf',6,b,1.7)}S('#a85a22','M-8-4q8-4 16 0 4 5 1 10 7 6 5 14-3 9-14 9t-14-9q-2-8 5-14-3-5 1-10z');S('#d98f45','M-6.5-2.500q6.5-3 13 0 3 4 0 9 7 5 5 12-3 7-11.5 7T-11.5 18.500q-2-7 5-12-3-5 0-9z');O('#3a1a0c',0,8,4.4);T('#fbe6c2',1,'M0 8m-5.8 0a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0-11.6 0');R('#3a1a0c',-6,19,12,2.6,1);F(4,i=>T('#fff3d6',.7,`M${-2.1+i*1.4}-28V20`));F(4,i=>T('#d9c08a',.8,`M-2.8 ${-20+i*5}h5.6`))})},
newyork(){S('#f7c31d','M4 36q0-5 6-6l6-1 7-11q1-2 4-2h16q3 0 5 2l7 11 4 1q4 1 4 6v11H4z');S('#d99a0c','M4 42h59v5H4z');S('#2e4454','M20 29l6-9h7v9zM35.5 20h7q1 0 2 1l5 8h-14z');S('#9fc0d2','M22 28l5-7h3l-5 7zM37 28l3-7h2l-3 7z');R('#1d1b22',27,9.5,13,6.5,1.5);x.fillStyle='#ffd94d';x.font='700 6px "Barlow Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.fillText('TAXI',33.5,15);F(11,i=>{R(i%2?'#1d1b22':'#fff',6+i*5,35,5,2.4);R(i%2?'#fff':'#1d1b22',6+i*5,37.4,5,2.4)});for(const a of[17,49]){O('#1d1b22',a,47,7.5);O('#c3ccd4',a,47,3.6);O('#6b7884',a,47,1.4)}R('#fff6cf',60,37,3,4,1);R('#d8313f',4,37,2.5,4,1);R('#1d1b22',38,33,5,1.3,.6)},
nouvelleorleans(){tourne(32,34,-.28,()=>{T('#c9922a',3.6,'M-27-6H12');S('#e8b53e','M8-8q12-1 20-11 4 13 0 26-8-10-20-11z');S('#fbdc86','M9-7q11-1 18-9l1 4Q20-5 9-5z');O('#9a6a14',28,-6,3,13);O('#5a3a08',28.5,-6,1.6,9.5);T('#c9922a',3.6,'M-16-6q-9 0-9 9t9 9H6q9 0 9-9T6-6');T('#fbdc86',1.2,'M-16-7.200H6M-15 10.800H6');F(3,i=>{R('#e8b53e',-11+i*7.5,-11,5.2,25,2);R('#fbdc86',-10+i*7.5,-10,1.5,23,1);R('#c9922a',-9.5+i*7.5,-16,2.2,5);O('#fff3d6',-8.4+i*7.5,-17,2.7,1.7)});R('#c9922a',-31,-8.5,4.5,5,1.5)});T('#7a3b9f',2.4,'M14 50q6 12 16 8');T('#2f9a55',2.4,'M30 58q8-2 8-9');for(const[a,b,c]of[[14,50,'#7a3b9f'],[17,55,'#ffc94d'],[22,59,'#2f9a55'],[28,59.5,'#7a3b9f'],[34,57,'#ffc94d'],[38,52,'#2f9a55']])O(c,a,b,2.5)},
rio(){T('#e2543f',3.6,'M40 24L49 4l8-1');T('#fff',1.4,'M42 20l3 1M45 13l3 1');O('#3f8f3a',31,39,23,21);S('#5fb04c','M9 36q2-18 22-18 9 0 15 5-20-2-28 9-4 6-3 14-7-3-6-10z');O('#eef6e2',31,24.5,17,6.5);O('#d3e6ee',31,25.2,13.5,4.6);O('#f7fbfd',27,24.2,6,1.5);T('#2c6b2a',1.4,'M20 52q-4-8-2-15M31 57V42M43 52q4-8 2-15');tourne(17,16,-.5,()=>{S('#ff7fa8','M-12 4Q-12-8 0-9T12 4z');S('#ffd94d','M-4 4q-1-9 4-13 5 4 4 13z');T('#8a5a34',1.6,'M0 4v10')})},
seoul(){T('#6b4a2c',2,'M32 2v10');const c=['#f58fb2','#e8618f','#ffb9cf'];for(const[a,r,k]of[[10,-1.050,1],[54,1.050,1],[16,-.66,0],[48,.66,0],[24,-.3,1],[40,.3,1],[32,0,0]])tourne(32,44,r,()=>{S(c[k],'M-8 0q-4-20 8-33 12 13 8 33z');S('#ffd7e3a0','M-3-2q-3-15 3-27 1 14 0 27z')});for(const[a,r]of[[0,-.85],[0,.85],[0,-.42],[0,.42],[0,0]])tourne(32,47,r,()=>{S('#ffb9cf','M-7 1q-3-13 7-22 10 9 7 22z');S('#fff0c2','M-3 0q-1-8 3-14 4 6 3 14z')});S('#3f9a5f','M10 46q11-3 22 2 11-5 22-2-5 10-22 10T10 46z');T('#ffc94d',1.8,'M32 56v3');for(const a of[29,32,35])T('#ffc94d',1.3,`M${a} 59l${(a-32)*.3} 4`)},
dubai(){const k=['#8fa6b8','#b9cbd8'];S('#5f7688','M5 30Q8 5 32 4t27 26q-12 10-27 10T5 30z');F(7,i=>S(k[i%2],`M32 38L${9+i*6.6} ${20-Math.sin((i+.5)*Math.PI/7)*13}L${15.6+i*6.6} ${20-Math.sin((i+1.5)*Math.PI/7)*13}z`));S('#f6e7ee','M11 31q3-16 21-17t21 17q-10 7-21 7t-21-7z');S('#e7c9dc','M17 31q4-10 15-11t15 11q-7 4-15 4t-15-4z');S('#5f7688','M4 38q12-5 28-5t28 5q-3 21-28 22Q7 59 4 38z');F(6,i=>T('#8fa6b8',1.6,`M${12+i*8} 42q${(2.5-i)*-1.2} 8 ${(2.5-i)*2} 14`));S('#f6e7ee','M8 38q11-4 24-4t24 4q-8 8-24 8T8 38z');O('#d9b9cf',32,40,17,4);O('#e9e4ee',32,33,10.5);O('#fffdfb',30.5,31.5,8);O('#f3d9e6',35,37,4.5,3);O('#fff',28,28.5,2.8)},
tokyo(){S('#fdfbf5','M14 60q-4-16 6-24h24q10 8 6 24z');S('#e6e0d2','M42 36h2q10 8 6 24h-7q4-12-1-24z');S('#fdfbf5','M46 40q-2-14 2-26 1-4 5-4t6 4q1 10-4 26z');for(const a of[50,53,56])T('#d9cfbb',1,`M${a} 11v4`);S('#fdfbf5','M10 24L11 5l11 7h13l11-7 1 19q0 15-18.5 15T10 24z');S('#e8618f','M13 9.500l6 4-6 5zM44 9.500l-6 4 6 5z');T('#1d1512',2,'M17.5 23q3-4 6 0M33.5 23q3-4 6 0');S('#e8618f','M26.5 26.500h4l-2 2.600z');T('#1d1512',1.4,'M28.5 29q-2 4-5 2M28.5 29q2 4 5 2M9 25l6 1M9 30l6-1M48 25l-6 1M48 30l-6-1');S('#d8202c','M14 36q15 7 30 0l.6 4q-15.6 7-31.2 0z');O('#ffc94d',29,43,4);T('#9a6e1f',1.3,'M25.5 43h7M29 44v2.5');O('#f4cf57',26,54,8,6.5);T('#9a6e1f',1.5,'M26 50v8M23.5 52h5M23.5 55h5');O('#fdfbf5',17,54,5,4)}
};
// image avec cerne blanc, gardée en mémoire par ville et taille
const cache=new Map();
function image(id,px,secret){const k=id+px+(secret?'s':'');let c=cache.get(k);if(c)return c;c=document.createElement('canvas');c.width=c.height=px;const s=px/72,n=document.createElement('canvas');n.width=n.height=px;
  x=n.getContext('2d');x.setTransform(s,0,0,s,4*s,4*s);D[id]();x.setTransform(1,0,0,1,0,0);
  const g=c.getContext('2d'),m=document.createElement('canvas');m.width=m.height=px;const h=m.getContext('2d');h.drawImage(n,0,0);h.globalCompositeOperation='source-in';h.fillStyle=secret?'#06110e':'#fffaf0';h.fillRect(0,0,px,px);
  if(secret)g.drawImage(m,0,0);else{const r=2.6*s;for(let i=0;i<20;i++)g.drawImage(m,Math.cos(i*Math.PI/10)*r,Math.sin(i*Math.PI/10)*r);g.drawImage(n,0,0)}
  cache.set(k,c);return c}
return{image,connu:id=>!!D[id]}})();
const Souvenirs=(()=>{
const PRISE=40,LUEUR=300,C=()=>self.CFW,el=i=>document.getElementById(i),cree=(t,c,...q)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...q);return e};
// trouvés : {ville: {d: date, a: départ, b: arrivée}}
let T={};
function lire(){const s=C().mem.get('souvenirs',null);T=s&&typeof s==='object'&&!Array.isArray(s)?s:{}}
const existe=v=>!!SOUVENIRS[v]&&souvenir.connu(v),villes=()=>VILLES.map(v=>v[0]).filter(existe),trouve=v=>!!T[v]&&existe(v);
const combien=()=>villes().filter(trouve).length,total=()=>villes().length,parmi=l=>l.filter(trouve).length,continents=()=>new Set(villes().filter(trouve).map(v=>SOUVENIRS[v].cont)).size;
const nomVille=v=>C().fiche(v)[1];
function canevas(v,w,secret){const c=document.createElement('canvas'),e=Math.min(3,devicePixelRatio||1);c.width=c.height=Math.round(w*e);c.style.cssText=`width:${w}px;height:${w}px`;c.className='sdes';c.getContext('2d').drawImage(souvenir.image(v,c.width,secret),0,0);return c}
const mystere=(v,w)=>{const d=cree('span','sq',canevas(v,w,true));d.style.setProperty('--sq',Math.round(w*.42)+'px');return d};
// ---------- en jeu
// appelé à chaque pas du joueur : ramasse le souvenir de la ville s'il est à portée
function passer(J,ville,p){const s=SOUVENIRS[ville];if(!s||J.souvenir||!existe(ville)||Math.hypot(s.x-p.x,s.y-p.y)>PRISE)return;
  lire();J.souvenir=trouve(ville)?'deja':'neuf';if(J.souvenir==='deja')return; // « Détour payant » compte aussi un souvenir déjà trouvé
  T[ville]={d:Date.now(),a:J.A.nom,b:J.B.nom};C().mem.set('souvenirs',T);C().msg('');
  const e=el('spris');e.className='';e.replaceChildren(canevas(ville,58),cree('div','',s.nom,cree('small','',`Souvenir trouvé, ${combien()} sur ${total()}`)));e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,4500)}
// Lueur rose à travers le brouillard, puis l'objet dans ses rayons. Déjà trouvé : plus petit, sans lueur. Après la partie, seulement s'il est trouvé. Rend la boîte dessinée, que les plaques évitent.
function dessiner(x,J,ville,p,px,py,vu,T0,petit){const s=SOUVENIRS[ville];if(!s||!existe(ville))return null;const ok=trouve(ville),X=px(s.x),Y=py(s.y),d=Math.hypot(s.x-p.x,s.y-p.y),visible=vu(s.x,s.y);
  if(ok){if(!visible&&!J.bout)return null;const w=petit?30:40;x.drawImage(souvenir.image(ville,160),X-w/2,Y-w*.8,w,w);return{x:X-w/2,y:Y-w*.8,w,h:w}}
  const f=Math.max(0,Math.min(1,(LUEUR-d)/110)),k=petit?.55:1;if(J.bout||!visible&&!f)return null;const g=Math.max(f,visible?.6:0);
  x.save();x.translate(X,Y);x.scale(k,k);if(visible)x.translate(0,-20);
  for(const[r,a]of[[120,.55],[56,.95]]){const q=x.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,`rgba(255,95,147,${a*g})`);q.addColorStop(.5,`rgba(255,95,147,${a*g*.38})`);q.addColorStop(1,'rgba(255,95,147,0)');x.fillStyle=q;x.fillRect(-r,-r,2*r,2*r)}
  if(visible){x.save();x.rotate(T0*.3);x.fillStyle='#fff6fab0';for(let i=0;i<12;i++){x.rotate(Math.PI/6);const l=i%2?-40:-52;x.beginPath();x.moveTo(0,0);x.lineTo(-5,l);x.lineTo(5,l);x.fill()}x.restore();
    x.fillStyle='#0004';x.beginPath();x.ellipse(0,21,15,5,0,0,7);x.fill();x.drawImage(souvenir.image(ville,192),-32,-46+Math.sin(T0*3)*3,64,64)}
  else{x.globalAlpha=f;x.fillStyle='#ffe3ee';x.strokeStyle='#8f1f4a';x.lineWidth=5;x.lineJoin='round';x.font='700 34px "Barlow Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.strokeText('?',0,11);x.fillText('?',0,11)}
  x.restore();return visible?{x:X-32*k,y:Y-66*k,w:64*k,h:68*k}:null}
// panneau final : rappel du souvenir trouvé pendant la partie
function annoncer(J,ville){const e=el('fsouv'),ok=J.souvenir==='neuf';e.hidden=!ok;e.replaceChildren();if(ok)e.append(canevas(ville,54),cree('div','',cree('b','',SOUVENIRS[ville].nom),cree('small','',`Souvenir trouvé, ${combien()} sur ${total()}`)))}
// ---------- menu, page et fiche
function resume(){lire();const n=combien(),l=villes().filter(trouve).sort((a,b)=>T[b].d-T[a].d).slice(0,2),e=el('bsimg');e.replaceChildren(...(l.length?l.reverse().map(v=>canevas(v,42)):[mystere('paris',42)]));el('bsnb').textContent=`${n} sur ${total()}`}
function page(){lire();const g=el('sogr'),n=combien(),k=v=>trouve(v)?0:Succes.villeOuverte(v)?1:2;el('sonb').textContent=`${n} sur ${total()}`;el('sobarre').max=total();el('sobarre').value=n;
  const l=villes().sort((a,b)=>k(a)-k(b)||(k(a)<2?nomVille(a).localeCompare(nomVille(b),'fr'):SUCCES.findIndex(s=>s.gain===a)-SUCCES.findIndex(s=>s.gain===b)));
  g.replaceChildren(...l.map(v=>{const q=k(v),b=q?cree('button','',mystere(v,84),cree('b','',q<2?nomVille(v):'Ville secrète'),cree('small','',q<2?'À trouver':'À débloquer')):cree('button','ok',canevas(v,84),cree('b','',SOUVENIRS[v].nom),cree('small','',nomVille(v)));b.type='button';if(q<2)b.onclick=()=>fiche(v);else b.disabled=true;return b}))}
function fiche(v){const ok=trouve(v),s=SOUVENIRS[v],e=el('fisou'),q=T[v],n=nomVille(v),haut=cree('div','haut'+(ok?'':' non'),ok?canevas(v,170):mystere(v,170)),l=[haut,cree('h2','',ok?s.nom:'Souvenir à trouver')];
  if(ok){const c=cree('canvas','plan');c.setAttribute('role','img');c.setAttribute('aria-label',`Plan de la cachette, ${s.rue}`);
    l.push(cree('p','',s.texte),cree('h3','','Où il était caché'),cree('p','',`${n}, ${s.rue}.`),c,cree('h3','','Pourquoi ici'),cree('p','',s.pourquoi));
    const d=new Date(q.d);l.push(cree('p','note',(isNaN(d)?'Trouvé':`Trouvé le ${d.toLocaleDateString('fr',{day:'numeric',month:'long',year:'numeric'})}`)+(typeof q.a==='string'&&typeof q.b==='string'?`, entre ${q.a} et ${q.b}.`:'.')));planCachette(c,v)}
  else l.push(cree('p','',cree('b','','Indice : '),s.indice),cree('p','note',`${n}. Il brille en rose dès que vous êtes à moins de ${LUEUR} m.`));
  const go=cree('button','go',ok?`Jouer à ${n}`:`Le chercher à ${n}`),r=cree('button','','Retour');go.type=r.type='button';r.onclick=()=>{el('fiche').hidden=true};
  go.onclick=async()=>{for(const i of['fiche','souvenirs','villes'])el(i).hidden=true;el('menu').scrollTop=0;if(await C().choisirVille(v)&&!ok)el('aide').textContent=`Souvenir à ${n}. ${s.indice}`};
  e.replaceChildren(...l,cree('div','rang colle',go,r));el('fiche').hidden=false;el('fiche').scrollTop=0}
// petit plan de la cachette, lu dans les données de sa ville sans la charger en entier
async function planCachette(c,v){const s=SOUVENIRS[v],w=Math.min(440,innerWidth-68),h=200,e=Math.min(2.5,devicePixelRatio||1),z=.95;c.width=w*e;c.height=h*e;c.style.height=h+'px';
  const X0=s.x-w/2/z,Y0=s.y-h/2/z,X1=s.x+w/2/z,Y1=s.y+h/2/z,D=[];
  try{const B=new Map();for(let i=Math.floor(X0/1000);i<=X1/1000;i++)for(let j=Math.floor(Y0/1000);j<=Y1/1000;j++){const k=Math.floor(i/2)+'_'+Math.floor(j/2);if(!B.has(k))B.set(k,fetch(`data/${v}/b_${k}.json`).then(r=>r.ok?r.json():{}));const o=(await B.get(k))[i+'_'+j];if(o)D.push(tracer({},o))}if(!D.length)throw 0}
  catch{c.hidden=true;return}
  const g=c.getContext('2d');g.scale(e,e);g.fillStyle=COUL.sol;g.fillRect(0,0,w,h);g.save();g.scale(z,z);g.translate(-X0,-Y0);peindreDalles(g,D,z,z*e);g.restore();
  const q=g.createRadialGradient(w/2,h/2,0,w/2,h/2,60);q.addColorStop(0,'#ff5f93d0');q.addColorStop(1,'#ff5f9300');g.fillStyle=q;g.fillRect(0,0,w,h);g.drawImage(souvenir.image(v,160),w/2-25,h/2-42,50,50)}
// pastille de la page des villes
function pastille(v){if(!existe(v))return null;const ok=trouve(v),e=cree('span','vsou'+(ok?'':' non'),ok?canevas(v,38):mystere(v,34));e.setAttribute('role','img');e.setAttribute('aria-label',ok?'Souvenir trouvé':'Souvenir à trouver');return e}
addEventListener('DOMContentLoaded',()=>{el('bsouv').onclick=()=>{el('souvenirs').hidden=false;page();el('souvenirs').scrollTop=0};el('bsoretour').onclick=()=>{el('souvenirs').hidden=true}});
return{PRISE,lire,villes,trouve,combien,total,parmi,continents,passer,dessiner,annoncer,resume,page,fiche,pastille}})();
