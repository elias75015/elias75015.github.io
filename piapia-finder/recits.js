// Piapia Finder. Copyright (C) 2026 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Narration des expéditions. {lieu}, {ville} et {n} sont remplacés par le jeu.
window.RECITS={
// phrases générales, seulement pour les lieux qui n'ont pas leur propre texte
milieu:{
F:['{lieu}. Après cent mètres, on n’entend plus la route. Vous marchez lentement, en posant le pied à plat pour ne pas casser de bois.','Vous entrez sous les arbres. {lieu}, le silence, et il faut quelques minutes pour que les yeux s’habituent.'],
R:['{lieu}. Le courant glisse sans bruit contre la berge, et vous le suivez vers l’aval.'],
E:['{lieu}. Vous vous installez en retrait de la rive, derrière un écran de branches, et vous attendez.','L’eau est plate comme une vitre. {lieu} s’étend devant vous, et vos bottes font plus de bruit que tout le reste.'],
L:['{lieu}. Vous remontez votre col et marchez le long de la laisse de mer.','Le vent vous pousse dans le dos. {lieu} : vous avancez sur le sable mouillé, l’œil au ras des vagues.'],
S:['{lieu}. L’air est salé. Entre les salicornes, l’eau n’a pas vingt centimètres de profondeur.','Vous suivez la digue, le soleil dans les yeux. {lieu} tremble au loin, et des formes claires y marchent.'],
K:['{lieu}. De la roche, puis la mer. Vous vous arrêtez à bonne distance du bord.','Le vent vous coupe les mots. {lieu} : vous balayez les rochers aux jumelles, un par un.'],
M:['Deux heures de montée. {lieu} : des éboulis, de l’herbe rase, du vide. Vous reprenez votre souffle et posez le sac.','Les derniers arbres sont loin derrière. {lieu} s’ouvre devant vous, immense.'],
G:['{lieu}. La paroi monte d’un seul jet. Vous installez la longue-vue et balayez les corniches.','Le sentier passe sous la falaise. {lieu} : les pierres gardent encore le froid de la nuit. Là-haut, quelque chose a bougé.']},
compte:{
1:['Vous ouvrez votre carnet. Un seul de vos oiseaux vit ici en cette saison. Il ne faudra pas le manquer.','Vous relisez vos notes : un oiseau de votre carnet peut se trouver ici.'],
n:['Vous ouvrez votre carnet, et le crayon s’arrête {n} fois. {n} de vos oiseaux peuvent se trouver ici.','En relisant vos notes, vous souriez : {n} oiseaux de votre carnet fréquentent cet endroit en cette saison.']},
rate:['Vous attendez une heure. Puis deux. Des oiseaux passent, mais aucun ne figure dans votre carnet. Vous rangez les jumelles : pour cette fois, c’est une expédition gâchée.','Le thermos est vide et le carnet aussi. Ce n’était pas le bon endroit, ou pas la bonne saison. Vous rentrez bredouille.'],
indice:{
nid:['Vous balayez les environs aux jumelles et repérez quatre nids. Vous gardez vos distances.','Quatre nids, à quelques minutes de marche les uns des autres. Vous les observez de loin, sans vous attarder.'],
cri:['Vous fermez les yeux. Quatre voix se détachent du fond sonore, chacune dans une direction.','Vous vous arrêtez net. Autour de vous, quatre oiseaux se font entendre tour à tour.'],
vol:['Le soleil est en face. De ce qui passe au-dessus de vous, vous ne voyez que des ombres découpées. Quatre silhouettes, quatre façons de voler.','À contre-jour, plus de couleurs. Il reste les formes : vous en comptez quatre.'],
comportement:['Vous restez de l’aube à la nuit, sans bouger. Dans votre calepin, à la fin, quatre scènes.','Vous revenez au même endroit à plusieurs heures du jour et du soir. À chaque fois, une scène à noter.'],
plume:['Au sol, des plumes. Vous vous accroupissez pour les regarder sans les ramasser. Il y en a quatre différentes.','Quatre plumes, éparpillées sur quelques mètres. Vous les photographiez une à une.'],
oeuf:['Au sol, un fragment de coquille vide. Vous le comparez à une planche du Muséum glissée dans votre sac : quatre œufs s’en approchent.','Une coquille éclose est tombée là. Votre planche d’œufs du Muséum de Toulouse vous propose quatre candidats.'],
trace:['Personne en vue, mais on est passé par ici. Vous relevez quatre indices laissés sur place.','Vous baissez les yeux. Quatre traces, quatre passages différents.']},
guide:{
nid:['Aux jumelles, vous repérez un nid et gardez vos distances. Dans votre guide, quatre photos lui ressemblent plus ou moins.'],
cri:['Une voix, une seule, et elle s’arrête. Dans votre guide sonore, vous réécoutez quatre enregistrements.'],
vol:['Une ombre passe à contre-jour et disparaît. Votre guide des silhouettes vous propose quatre candidats.'],
plume:['Une plume au sol. Vous la regardez sans la ramasser. Votre guide vous propose quatre candidates.'],
trace:['Personne en vue, mais quelqu’un est passé par ici. Votre guide des traces vous propose quatre pistes.']},
question:{nid:'Lequel de ces nids est celui d’un oiseau de votre carnet ?',cri:'Laquelle de ces voix est celle d’un oiseau de votre carnet ?',vol:'Quelle silhouette est celle d’un oiseau de votre carnet ?',comportement:'Quelle scène correspond à un oiseau de votre carnet ?',plume:'Laquelle de ces plumes vient d’un oiseau de votre carnet ?',oeuf:'Lequel de ces œufs est celui d’un oiseau de votre carnet ?',trace:'Lequel de ces indices vient d’un oiseau de votre carnet ?'},
piste:['Bonne piste. Vous avancez de quelques pas, courbé. Quatre oiseaux sont dans le viseur, un seul est le vôtre.','C’est bien ça. Vous armez l’appareil, sans geste brusque. Devant vous, quatre oiseaux, et vous n’aurez qu’une photo.','Vous l’avez reconnu. Reste à le trouver dans l’objectif : quatre oiseaux se montrent presque en même temps.'],
encore:['Un doute vous arrête avant de bouger. L’oiseau, lui, est toujours là.','Vous relisez vos notes : quelque chose ne colle pas. Par chance, l’oiseau n’a pas bougé.'],
fuite:['Vous suivez cette piste pendant dix minutes. Quand vous comprenez votre erreur, votre oiseau est parti.','Un geste trop brusque, et tout le monde se tait. Votre oiseau, lui, était ailleurs.'],
flou:['Clic. Trop vite. Vous regardez l’écran : ce n’est pas ce que dit le carnet. L’oiseau a déjà disparu.','Le déclencheur claque, l’oiseau s’envole. En relisant vos notes, quelque chose ne colle pas.'],
bravo:['Clic. L’image est nette. Vous restez un moment immobile, puis vous collez la photo dans le carnet.','Une seule prise, et c’est la bonne. L’oiseau ne vous a même pas remarqué.','Clic. Il tourne la tête vers vous, un instant, puis reprend sa vie. Vous cochez la page.'],
suite:['Vous reprenez la marche. La journée n’est pas finie.','Un peu plus loin, un autre signe attire votre attention.','Vous buvez une gorgée de thé et vous repartez.'],
retour:{tout:['Vous refermez le carnet. Tout ce que ce lieu pouvait vous donner est dans le carnet.'],peu:['Le carnet s’est étoffé, même si certains se sont envolés. Ils reviendront.'],rien:['Vous rentrez sans photo. Ils étaient là, pourtant. Vous notez la date et le lieu : ça servira.']},
soir:{V:'Les réverbères s’allument et les rues se vident.',C:'Le soir tombe quand vous refermez la barrière.',F:'La lumière baisse vite sous les arbres. Vous reprenez le sentier.',R:'La brume se lève sur la rivière quand vous quittez la berge.',E:'Le soleil descend sur l’eau. Vos bottes pèsent lourd.',L:'La marée est remontée et recouvre vos traces.',Lm:'Le soleil se couche et la plage se vide.',S:'La lagune devient rose, puis grise. Vous rentrez par la digue.',K:'La lumière baisse sur la mer. Vous rangez la longue-vue et rebroussez chemin.',M:'Les sommets s’allument une dernière fois. Il est temps de redescendre.',G:'L’ombre a gagné toute la paroi. Vous repliez le trépied.'},
finale:{complet:'Dix pages, dix photos. Vous refermez le carnet avec l’élastique et vous le rangez à côté des jumelles.',bon:'Le carnet n’est pas plein, mais il est bien vivant. Il y a des pages que vous relirez cet hiver.',faible:'Beaucoup de pages sont restées sans photo. Les oiseaux, eux, seront encore là au prochain départ.'}
};
