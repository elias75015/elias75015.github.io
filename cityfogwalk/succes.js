// CityFogWalk. Copyright (C) 2027 elias75015. SPDX-License-Identifier: AGPL-3.0-or-later
// Succès, appelés « missions » à l'écran (les noms du code et la clé gardée restent « succès ») : la liste, ce qui les valide, ce qu'ils débloquent, et leur page. Tout est gardé sur l'appareil (clé cfw-succes).
"use strict";
// Identifiant (mémorisé : ne jamais le changer), lot, type (V ville, A avatar, G général), nom, ville, avatar (rang dans METIERS, -1 : au choix),
// condition ({t} : le temps maximum), départ, arrivée, temps maximum en secondes en vitesse lente (voir tempsMax), récompense (texte : ville, nombre : avatar, -1 : rien).
// Les lots vont du plus facile au plus dur, et dans un lot l'ordre de la liste est celui de l'écran : du plus facile au plus dur aussi.
// Ajout d'une ville ou d'un avatar : placer ses succès dans les lots selon leur difficulté, après le lot qui débloque ce qu'ils demandent, puis lancer le contrôle des lots (README du projet, t/lots.js).
const SUCCES=[
["premiers-pas",1,"G","Premiers pas",0,-1,"finir un trajet",0,0,0,-1],
["saut-de-puce",1,"G","Saut de puce",0,-1,"finir un trajet dont le plus court chemin fait moins de 600 m",0,0,0,-1],
["flaneur",1,"A","Flâneur",0,0,"marcher au moins deux fois la distance la plus courte",0,0,0,-1],
["eclair",1,"G","Éclair",0,-1,"finir un trajet en moins de {t}",0,0,60,-1],
["aller-retour",1,"G","Aller-retour",0,-1,"faire un trajet dans les deux sens",0,0,0,-1],
["carnet-de-voyage",1,"G","Carnet de voyage",0,-1,"finir un trajet dans 3 villes",0,0,0,-1],
["dix-bornes",1,"G","Dix bornes",0,-1,"marcher 10 km en cumulé",0,0,0,-1],
["course-des-cafes",1,"A","La course des cafés","paris",12,"de l’Hôtel de Ville à la place des Vosges, à 900 points ou plus","Hôtel de Ville","Place des Vosges",0,8],
["nuit-au-musee",1,"G","Nuit au musée",0,-1,"relier deux musées de la même ville",0,0,0,24],
["chef-de-gare",1,"G","Chef de gare",0,-1,"relier deux gares de la même ville",0,0,0,"bordeaux"],
["sans-plaques",1,"G","Sans plaques",0,-1,"finir un trajet avec les plaques de rues désactivées",0,0,0,-1],
["supporter",1,"A","Supporter",0,15,"relier deux stades de la même ville",0,0,0,"madrid"],
["canebiere",1,"V","La Canebière","marseille",-1,"du quai des Belges au palais Longchamp","Quai des Belges","Palais Longchamp",0,31],
["bonne-trotte",1,"G","Bonne trotte",0,-1,"finir un trajet de 3 km ou plus",0,0,0,-1],
["ave-cesar",1,"V","Ave César","rome",-1,"du Colisée au Panthéon","Colisée","Panthéon",0,"naples"],
["balle-de-match",1,"A","Balle de match","paris",6,"arriver à Roland-Garros",0,0,0,-1],
["d-un-chateau-a-l-autre",2,"V","D’un château à l’autre","naples",-1,"du Castel Nuovo au château de l’Œuf","Castel Nuovo","Castel dell'Ovo",0,-1],
["bal-musette",2,"A","Bal musette","paris",8,"de la place de la République à l’Opéra Bastille","Place de la République","Opéra Bastille",0,29],
["guide-touristique",2,"G","Guide touristique",0,-1,"dévoiler 25 points touristiques en cumulé",0,0,0,-1],
["ville-qui-ne-dort-jamais",2,"V","La ville qui ne dort jamais","newyork",-1,"arriver à Times Square entre 22 h et 6 h",0,0,0,-1],
["vacances-romaines",2,"V","Vacances romaines","rome",-1,"de la piazza di Spagna à la Bocca della Verità","Piazza di Spagna","Bocca della Verità",0,9],
["montee",2,"V","La montée","lyon",-1,"de la place Bellecour à la basilique de Fourvière","Place Bellecour","Basilique Notre-Dame de Fourvière",0,3],
["casse",2,"A","Le casse","paris",24,"du Louvre à la colonne Vendôme en moins de {t}","Musée du Louvre","Colonne Vendôme",60,-1],
["en-bande",2,"G","En bande",0,-1,"finir une partie à plusieurs",0,0,0,-1],
["joue-la-encore",2,"G","Joue-la encore",0,-1,"refaire un trajet et battre son propre record",0,0,0,-1],
["bon-eleve",2,"G","Bon élève",0,-1,"obtenir 900 points",0,0,0,-1],
["trois-chefs-d-oeuvre",2,"V","Trois chefs-d’œuvre","madrid",-1,"passer devant le Prado, le Thyssen et le Reina Sofía en un seul trajet",0,0,0,11],
["bonne-mere",2,"V","Bonne Mère","marseille",-1,"du stade Vélodrome à Notre-Dame-de-la-Garde","Stade Vélodrome","Basilique Notre-Dame-de-la-Garde",0,"nice"],
["king-kong",2,"V","King Kong","newyork",-1,"de Central Park à l’Empire State Building","Central Park","Empire State Building",0,"tokyo"],
["fidele-hachiko",3,"V","Le fidèle Hachikō","tokyo",-1,"de la statue de Hachikō au sanctuaire Meiji","Statue de Hachikō","Sanctuaire Meiji",0,30],
["promenade",3,"V","Promenade","nice",-1,"du Negresco à la colline du château","Hôtel Negresco","Colline du château",0,13],
["ole",3,"V","Olé","madrid",11,"de la plaza de Santa Ana au temple d’Amon","Plaza de Santa Ana","Temple d'Amon",0,"seville"],
["grand-cru",3,"V","Grand cru","bordeaux",-1,"de la place de la Bourse à la Cité du Vin","Place de la Bourse","Cité du Vin",0,26],
["baguette-encore-chaude",3,"A","Baguette encore chaude",0,4,"livrer à 2 km ou plus en moins de {t}",0,0,120,7],
["jambes-en-l-air",3,"A","Jambes en l’air","paris",29,"des Folies Bergère au Moulin Rouge, avec moins de 10 % de détour","Folies Bergère","Moulin Rouge",0,-1],
["ville-propre",3,"A","Ville propre",0,3,"marcher 15 km en cumulé",0,0,0,33],
["fete-a-cibeles",3,"V","Fête à Cibeles","madrid",15,"du stade Santiago-Bernabéu à la place de Cibeles","Stade Santiago-Bernabéu","Place de Cibeles",0,"rio"],
["appel-du-nil",3,"V","L’appel du Nil","paris",-1,"du Louvre à l’obélisque de Louxor, avec moins de 10 % de détour","Musée du Louvre","Obélisque de Louxor",0,"lecaire"],
["bossu",3,"V","Le Bossu","paris",-1,"de Notre-Dame au Sacré-Cœur","Cathédrale Notre-Dame de Paris","Basilique du Sacré-Cœur",0,27],
["corniche",3,"V","La corniche","marseille",31,"du palais du Pharo aux plages du Prado","Palais du Pharo","Plages du Prado",0,"santander"],
["presque-parfait",3,"G","Presque parfait",0,-1,"obtenir 950 points",0,0,0,"rennes"],
["sur-broadway",3,"V","Sur Broadway","newyork",-1,"du taureau de Wall Street à Times Square","Taureau de Wall Street","Times Square",0,"nouvelleorleans"],
["galette-saucisse",4,"V","Galette-saucisse","rennes",15,"de la place de la Mairie au Roazhon Park","Place de la Mairie","Roazhon Park",0,-1],
["atelier",4,"A","L’atelier","paris",27,"du Louvre à la place du Tertre","Musée du Louvre","Place du Tertre",0,-1],
["trois-pyramides",4,"V","Trois pyramides","lecaire",-1,"passer devant Khéops, Khéphren et Mykérinos en un seul trajet",0,0,0,40],
["giralda",4,"V","La Giralda","seville",-1,"de la cathédrale à la place d’Espagne, avec moins de 10 % de détour","Cathédrale (Giralda)","Place d'Espagne",0,-1],
["hermine",4,"V","L’Hermine","rennes",-1,"de la porte Mordelaise au parc du Thabor, à 900 points ou plus","Porte Mordelaise","Parc du Thabor",0,14],
["deux-maitres",4,"V","Deux maîtres","nice",27,"du musée Chagall au musée Matisse, avec moins de 10 % de détour","Musée Marc-Chagall","Musée Matisse",0,-1],
["jazz",4,"V","Jazz","nouvelleorleans",-1,"du Carver Theater, à Tremé, au Preservation Hall, à 900 points ou plus","Carver Theater","Preservation Hall",0,28],
["omakase",4,"V","Omakase","tokyo",30,"de la gare de Tokyo au temple Hongan de Tsukiji","Gare de Tokyo","Temple Hongan de Tsukiji",0,37],
["garde-de-nuit",4,"A","Garde de nuit",0,33,"finir un trajet de 3 km ou plus entre minuit et 6 h",0,0,0,2],
["serviette-sous-le-bras",4,"V","Serviette sous le bras","santander",13,"de la plage de Los Peligros à celle du Sardinero en moins de {t}","Playa de los Peligros","Playa del Sardinero",65,-1],
["triana",4,"V","Triana","seville",11,"du Metropol Parasol à l’église Santa Ana, avec moins de 10 % de détour","Metropol Parasol","Église Santa Ana de Triana",0,-1],
["bouchon-lyonnais",4,"V","Bouchon lyonnais","lyon",7,"de la halle Tony-Garnier, anciens abattoirs, à la place Saint-Jean","Halle Tony-Garnier","Place Saint-Jean",0,39],
["mardi-gras",4,"V","Mardi gras","nouvelleorleans",8,"de Mardi Gras World à Jackson Square, avec moins de 10 % de détour","Mardi Gras World","Jackson Square",0,-1],
["vraie-pizza",5,"A","Vraie pizza","naples",9,"partir d’une pizzeria et livrer à 2 km ou plus en moins de {t}",0,0,120,-1],
["maillot-sec",5,"A","Maillot sec",0,13,"arriver sur une plage à Marseille et à Rio de Janeiro",0,0,0,-1],
["canneles",5,"V","Cannelés","bordeaux",4,"de la Grosse cloche au Jardin public en moins de {t}","Grosse cloche","Jardin public",90,-1],
["beignets-tout-chauds",5,"V","Beignets tout chauds","nouvelleorleans",4,"du Superdome au Café du Monde en moins de {t}","Superdome","Café du Monde",150,-1],
["elementaire",5,"V","Élémentaire","londres",-1,"du musée Sherlock Holmes à Big Ben","Sherlock Holmes Museum","Big Ben",0,"edimbourg"],
["joyaux-de-la-couronne",5,"V","Joyaux de la Couronne","londres",-1,"du palais de Buckingham à la tour de Londres","Palais de Buckingham","Tour de Londres",0,1],
["champ-de-fouilles",5,"A","Champ de fouilles","rome",40,"du Forum romain aux thermes de Caracalla, avec moins de 10 % de détour","Forum Romain","Thermes de Caracalla",0,-1],
["cortege",5,"A","Le cortège","paris",2,"de la place de la République à la place de la Nation, avec moins de 10 % de détour","Place de la République","Place de la Nation",0,-1],
["grand-chelem",5,"A","Grand Chelem",0,6,"obtenir 900 points à Paris, à Londres et à New York",0,0,0,"seoul"],
["globe-trotteur",5,"G","Globe-trotteur",0,-1,"finir un trajet dans 12 villes",0,0,0,17],
["barbier-de-seville",5,"V","Le barbier de Séville","seville",28,"de la basilique de la Macarena au théâtre de la Maestranza en moins de {t}","Basilique de la Macarena","Théâtre de la Maestranza",125,-1],
["retour-de-peche",5,"V","Retour de pêche","santander",37,"du Musée maritime au marché de la Esperanza en moins de {t}","Museo Marítimo del Cantábrico","Mercado de la Esperanza",115,-1],
["carte-postale",5,"V","Carte postale","rio",-1,"de la plage de Copacabana au Pain de Sucre","Plage de Copacabana","Mont du Pain de Sucre",0,"praia"],
["course-poursuite",6,"A","Course-poursuite",0,1,"refaire plus vite un trajet déjà fini avec le cambrioleur, à la même vitesse de marche",0,0,0,32],
["bobby-en-patrouille",6,"V","Bobby en patrouille","londres",1,"de Trafalgar Square à Tower Bridge","Trafalgar Square","Tower Bridge",0,22],
["saint-patron",6,"V","Saint patron","naples",-1,"de la cathédrale aux catacombes de San Gennaro","Cathédrale (Duomo)","Catacombes de San Gennaro",0,-1],
["premier-magistrat",6,"A","Premier magistrat",0,14,"arriver dans 3 hôtels de ville de villes différentes",0,0,0,5],
["morna",6,"V","Morna","praia",28,"de l’Assemblée nationale au palais de la culture Ildo Lobo, à 900 points ou plus","Assemblée nationale","Palais de la culture Ildo Lobo",0,-1],
["droit-au-but",6,"G","Droit au but",0,-1,"finir un trajet de 1 km ou plus avec moins de 2 % de détour",0,0,0,-1],
["au-bout-du-cap",6,"V","Au bout du cap","praia",-1,"de la place Alexandre-Albuquerque au phare de Dona Maria Pia, avec moins de 10 % de détour","Place Alexandre Albuquerque","Phare de Dona Maria Pia",0,-1],
["toujours-plus-haut",6,"V","Toujours plus haut","newyork",-1,"de l’Empire State Building au One World Trade Center","Empire State Building","One World Trade Center",0,"dubai"],
["fidele",6,"V","Fidèle","edimbourg",-1,"de la statue de Bobby à Arthur’s Seat","Statue de Greyfriars Bobby","Arthur's Seat",0,"belfast"],
["pieds-dans-l-eau",6,"V","Les pieds dans l’eau","praia",-1,"du marché de Sucupira à la plage de Quebra Canela, avec moins de 10 % de détour","Marché de Sucupira","Plage de Quebra Canela",0,-1],
["royal-mile",6,"V","Royal Mile","edimbourg",-1,"du château au palais de Holyrood, avec moins de 5 % de détour","Château d'Édimbourg","Palais de Holyrood",0,18],
["portes-de-la-ville",6,"V","Les portes de la ville","lecaire",-1,"de la porte Bab el-Foutouh à la porte Bab Zouweila, avec moins de 5 % de détour","Porte Bab el-Foutouh","Porte Bab Zouweila",0,-1],
["plus-belle-avenue",6,"V","La plus belle avenue","paris",-1,"de l’Arc de triomphe à l’obélisque de Louxor, avec moins de 5 % de détour","Arc de Triomphe","Obélisque de Louxor",0,19],
["vie-de-chateau",7,"A","Vie de château",0,18,"arriver dans 3 châteaux différents",0,0,0,-1],
["vue-sur-la-baie",7,"V","Vue sur la baie","nice",-1,"de la place Masséna au fort du mont Alban","Place Masséna","Fort du mont Alban",0,-1],
["arrivee-du-train",7,"V","L’arrivée du train","lyon",-1,"de l’Institut Lumière à la gare de la Part-Dieu en moins de {t}","Institut Lumière","Gare de Lyon-Part-Dieu",120,-1],
["legionnaire",7,"V","Légionnaire","rome",19,"du pont Milvius à l’arc de Constantin","Pont Milvius","Arc de Constantin",0,"orleans"],
["d-une-plage-a-l-autre",7,"V","D’une plage à l’autre","rio",13,"de la plage Rouge à la plage de Copacabana","Plage Rouge","Plage de Copacabana",0,-1],
["teenage-kicks",7,"V","Teenage Kicks","belfast",22,"de l’université Queen’s à l’Ulster Hall, à 950 points ou plus","Université Queen's","Ulster Hall",0,-1],
["cinq-palais",7,"V","Cinq palais","seoul",-1,"arriver dans chacun des cinq grands palais royaux, en plusieurs trajets",0,0,0,25],
["insubmersible",7,"V","Insubmersible","belfast",-1,"de l’hôtel de ville au Titanic Belfast, avec moins de 5 % de détour","Hôtel de ville","Titanic Belfast",0,16],
["forteresses",7,"V","Forteresses","edimbourg",18,"du château d’Édimbourg au château de Craigmillar","Château d'Édimbourg","Château de Craigmillar",0,"sarajevo"],
["a-l-aveugle",7,"G","À l’aveugle",0,-1,"finir un trajet avec toutes les aides désactivées",0,0,0,35],
["route-des-epices",7,"V","La route des épices","dubai",-1,"du souk aux épices au musée du Café, avec moins de 10 % de détour","Souk aux épices","Musée du Café",0,41],
["port-de-la-lune",7,"V","Port de la Lune","bordeaux",31,"du pont Saint-Jean à la Cité du Vin en moins de {t}","Pont Saint-Jean","Cité du Vin",210,"casablanca"],
["d-une-rive-a-l-autre",8,"V","D’une rive à l’autre","sarajevo",-1,"du pont latin au Fort jaune, avec moins de 5 % de détour","Pont latin","Fort jaune (Žuta tabija)",0,-1],
["face-a-l-ocean",8,"V","Face à l’océan","casablanca",-1,"de la mosquée Hassan-II au phare d’El Hank, à 900 points ou plus","Mosquée Hassan-II","Phare d'El Hank",0,"alger"],
["tournee-des-operas",8,"A","Tournée des opéras",0,28,"arriver dans 4 opéras différents",0,0,0,-1],
["pucelle",8,"V","La Pucelle","orleans",18,"de la maison de Jeanne d’Arc à la cathédrale, à 950 points ou plus","Maison de Jeanne d'Arc","Cathédrale Sainte-Croix",0,"caen"],
["jour-de-marche",8,"V","Jour de marché","casablanca",39,"du parc de la Ligue arabe au Marché central en moins de {t}","Parc de la Ligue Arabe","Marché Central",75,-1],
["ville-du-futur",8,"V","Ville du futur","seoul",25,"de la N Seoul Tower au Dongdaemun Design Plaza, à 900 points ou plus","N Seoul Tower","Dongdaemun Design Plaza",0,-1],
["mille-minarets",8,"V","La ville aux mille minarets","lecaire",-1,"passer devant 8 mosquées en un seul trajet",0,0,0,-1],
["bord-de-loire",8,"V","Bord de Loire","orleans",-1,"du pont Joffre au pont René-Thinat, à 950 points ou plus","Pont Joffre","Pont René-Thinat",0,-1],
["chantier-naval",8,"V","Chantier naval","belfast",16,"du Thompson Dock à l’Albert Clock en moins de {t}","Thompson Dock","Albert Clock",110,-1],
["jeux-d-hiver",8,"V","Jeux d’hiver","sarajevo",17,"de la fontaine Sebilj au palais olympique Zetra en moins de {t}","Fontaine Sebilj","Palais olympique Zetra",125,10],
["au-sommet",8,"V","Au sommet","dubai",-1,"du Cadre de Dubaï au Burj Khalifa, avec moins de 10 % de détour","Cadre de Dubaï (Dubai Frame)","Burj Khalifa",0,-1],
["je-pense-donc-je-marche",8,"A","Je pense, donc je marche","paris",35,"du Panthéon à la bibliothèque François-Mitterrand, à 950 points ou plus","Panthéon","Bibliothèque François-Mitterrand",0,-1],
["macadam-cow-boy",9,"A","Macadam cow-boy","newyork",10,"de l’hôtel Chelsea à Times Square en moins de {t}","Hotel Chelsea","Times Square",65,-1],
["marathon",9,"G","Marathon",0,-1,"marcher 42 km en cumulé",0,0,0,-1],
["guillaume-et-mathilde",9,"V","Guillaume et Mathilde","caen",-1,"de l’abbaye aux Hommes à l’abbaye aux Dames, avec moins de 5 % de détour","Abbaye Royale aux Hommes","Abbaye aux Dames",0,-1],
["garde-robe",9,"G","Garde-robe",0,-1,"finir un trajet avec 15 avatars",0,0,0,-1],
["casbah",9,"V","La Casbah","alger",-1,"de la place des Martyrs à la Citadelle, à 950 points ou plus","Place des Martyrs","Citadelle d'Alger",0,23],
["pole-position",9,"A","Pole position",0,32,"finir 3 km ou plus en vitesse rapide, avec moins de 5 % de détour",0,0,0,34],
["blanche",9,"V","La Blanche","alger",-1,"de la mosquée Ketchaoua à Notre-Dame-d’Afrique, avec moins de 5 % de détour","Mosquée Ketchaoua","Basilique Notre-Dame-d'Afrique",0,20],
["devoir-de-memoire",9,"V","Devoir de mémoire","caen",19,"de la gare au Mémorial, avec moins de 10 % de détour","Gare de Caen","Mémorial de Caen",0,-1],
["traversee-du-desert",9,"A","Traversée du désert",0,41,"marcher 20 km en cumulé",0,0,0,-1],
["mirage",9,"V","Mirage","dubai",41,"du musée du Chameau à la mosquée de Jumeirah, à 900 points ou plus","Musée du Chameau","Mosquée de Jumeirah",0,-1],
["plein-phare",9,"V","Plein phare","santander",-1,"du Centre Botín au phare de Cabo Mayor, avec moins de 10 % de détour","Centre Botín","Phare de Cabo Mayor",0,36],
["main-de-dieu",9,"V","La main de Dieu","naples",15,"du Castel Nuovo au stade Diego-Armando-Maradona, à 900 points ou plus","Castel Nuovo","Stade Diego-Armando-Maradona",0,-1],
["grande-traversee",10,"G","Grande traversée",0,-1,"finir un trajet de 8 km ou plus",0,0,0,38],
["quatre-cultes",10,"V","Quatre cultes","sarajevo",-1,"passer devant la mosquée de Gazi Husrev-bey, la vieille synagogue et les deux cathédrales en un seul trajet",0,0,0,-1],
["trois-etoiles",10,"A","Trois étoiles",0,26,"finir trois trajets de suite à 900 points ou plus",0,0,0,-1],
["parlement-en-flammes",10,"V","Parlement en flammes","rennes",34,"de la gare au palais du parlement de Bretagne en moins de {t}, avec moins de 10 % de détour","Gare de Rennes","Palais du parlement de Bretagne",75,-1],
["quartier-d-affaires",10,"V","Quartier d’affaires","casablanca",5,"de la gare de Casa-Port à la tour CFC First","Gare de Casa-Port","Tour CFC First",0,-1],
["rais",10,"V","Les raïs","alger",23,"du palais des Raïs aux rochers de la Pointe Pescade, à 900 points ou plus","Palais de Rais","Rochers de la Pointe Pescade",0,-1],
["ville-aux-cent-clochers",10,"V","La ville aux cent clochers","caen",-1,"passer devant 10 églises en un seul trajet",0,0,0,-1],
["flower-power",10,"V","Flower power","orleans",20,"de la cathédrale au parc floral de la Source","Cathédrale Sainte-Croix","Parc floral de la Source",0,21],
["voile-et-palmier",10,"V","La voile et le palmier","dubai",-1,"du Burj Al Arab à l’hôtel Atlantis","Burj Al Arab","Hôtel Atlantis",0,-1],
["city",10,"A","La City","londres",36,"du Lloyd’s of London à One Canada Square, à 900 points ou plus","Lloyd's of London","One Canada Square",0,-1],
["cafe-filtre",11,"A","Café filtre","newyork",21,"d’Union Square au pont de Williamsburg, à 950 points ou plus","Union Square","Pont de Williamsburg",0,-1],
["en-serie",11,"G","En série",0,-1,"finir cinq trajets de suite à 900 points ou plus",0,0,0,-1],
["sans-faute",11,"G","Sans faute",0,-1,"obtenir 990 points, avec le score « temps et distance »",0,0,0,-1],
["gangnam-style",11,"V","Gangnam Style","seoul",28,"de la gare de Séoul au COEX","Gare de Séoul","COEX",0,-1],
["tour-contre-tour",11,"V","Tour contre tour","tokyo",-1,"de la tour de Tokyo à la Tokyo Skytree","Tour de Tokyo","Tokyo Skytree",0,-1],
["tour-du-monde",11,"G","Tour du monde",0,-1,"finir un trajet dans toutes les villes du jeu",0,0,0,-1],
["d-un-bois-a-l-autre",11,"V","D’un bois à l’autre","paris",38,"du parc zoologique au jardin d’Acclimatation","Parc zoologique de Paris","Jardin d'Acclimatation",0,-1],
["troupe-au-complet",11,"G","Troupe au complet",0,-1,"finir un trajet avec tous les avatars du jeu",0,0,0,-1],
["grand-demenagement",11,"V","Le grand déménagement","lecaire",40,"du Musée égyptien au Grand Musée égyptien","Musée égyptien","Grand Musée égyptien",0,-1],
["redempteur",11,"V","Rédempteur","rio",-1,"du stade Maracanã à la statue du Christ","Stade Maracanã","Statue du Christ Rédempteur",0,-1],
// lot 0 : les souvenirs (souvenirs.js), toujours ouvert
["premier-souvenir",0,"G","Premier souvenir",0,-1,"ramasser un souvenir",0,0,0,-1],
["petite-collection",0,"G","Petite collection",0,-1,"réunir 5 souvenirs",0,0,0,-1],
["detour-payant",0,"G","Détour payant",0,-1,"prendre un souvenir au passage, même déjà trouvé, et finir le trajet à 900 points ou plus",0,0,0,-1],
["quatre-continents",0,"G","Quatre continents",0,-1,"trouver un souvenir en Europe, en Afrique, en Amérique et en Asie",0,0,0,-1],
["valise-pleine",0,"G","Valise pleine",0,-1,"réunir 10 souvenirs",0,0,0,-1],
["porte-bonheur",0,"G","Porte-bonheur",0,-1,"réunir le cornicello, la khamsa, le scarabée et le chat porte-bonheur",0,0,0,-1],
["petit-orchestre",0,"G","Petit orchestre",0,-1,"réunir la cornemuse, la trompette et le cavaquinho",0,0,0,-1],
["malle-aux-tresors",0,"G","Malle aux trésors",0,-1,"réunir 15 souvenirs",0,0,0,-1],
["pique-nique",0,"G","Pique-nique",0,-1,"réunir tous les souvenirs qui se mangent ou se boivent",0,0,0,-1],
["tour-de-france",0,"G","Tour de France",0,-1,"réunir les souvenirs de toutes les villes françaises",0,0,0,-1],
["cabinet-de-curiosites",0,"G","Cabinet de curiosités",0,-1,"réunir 20 souvenirs",0,0,0,-1],
["rien-oublie",0,"G","Rien oublié",0,-1,"réunir tous les souvenirs",0,0,0,-1]
].map(([id,lot,type,nom,ville,av,texte,a,b,max,gain])=>({id,lot,type,nom,ville,av,texte,a,b,max,gain}));
const SEUILS=[0,0,5,11,18,26,35,45,56,68,81,95]; // succès à réussir pour ouvrir chaque lot, à partir du lot 1 : chaque lot en demande un de plus que le précédent
const NIVEAUX=['','très facile','facile','facile','moyen','moyen','corsé','corsé','difficile','difficile','très difficile','expert'];
const LOTS_2026=[0,8,16,24,32,40,50,60,70,80]; // anciens seuils : un lot déjà ouvert avant le classement par difficulté (2/1/2027) ne se referme pas
const DEPART={avatars:[0,4,12,6,15],villes:['paris','lyon','marseille','londres','rome','newyork']};
const Succes=(()=>{
const C=()=>self.CFW,el=i=>document.getElementById(i);
const STADE=/Stade |Stadium|Parc des Princes|Roazhon Park|Windsor Park|Allianz Riviera|Superdome|Vélodrome de|Estádio|Tokyo Dome/,GARE=/^Gare (?!maritime|routière)|^Roma Termini/,MUSEE=/mus[ée]+e|muséum|museum|museo|museu|gallery|^Tate |Centre Pompidou/i,
  CHATEAU=/^(Château(?! d'eau)|Castel )/,OPERA=/^(?!Place )(.*[^\p{L}])?op[ée]ra(?! City)/iu,MAIRIE=/hôtel de ville|Palais Rohan/i,PLAGE=/^(Plages?|Playa|Praia) /,EGLISE=/[ée]glise|abbaye|abbatiale|chapelle|collégiale|cathédrale|basilique/i;
// ---------- ce qui est mémorisé
// f : succès réussis {id: date} ; g : récompenses obtenues, jamais retirées ; d : mètres marchés ; da : mètres par avatar ; v, av : villes et avatars des trajets finis ;
// l : lots ouverts d'office (joueurs d'avant le classement) ; m : meilleur score de chaque succès réussi ; si : points touristiques dévoilés ; se, sc : trajets de suite à 900 points, en tout et avec le chef ; tr : trajets finis ; cb : meilleurs temps du cambrioleur ; e : lieux distincts par succès
const VIDE=()=>({f:{},g:[],d:0,da:{},v:[],av:[],si:[],se:0,sc:0,tr:[],cb:{},e:{},m:{},l:0});
let E=VIDE();
const objet=o=>o&&typeof o==='object'&&!Array.isArray(o);
function lire(){const s=C().mem.get('succes',null),n=VIDE();if(objet(s))for(const k in n){const v=s[k];if(Array.isArray(n[k])?Array.isArray(v):objet(n[k])?objet(v):Number.isFinite(v))n[k]=v}
  for(const s of SUCCES)if(n.f[s.id]&&s.gain!==-1)ajouter(n.g,s.gain); // une récompense déplacée profite aussi à ceux qui avaient déjà réussi
  if(!n.l){const k=SUCCES.filter(s=>n.f[s.id]).length;n.l=LOTS_2026.filter(v=>k>=v).length}E=n}
const ecrire=()=>C().mem.set('succes',E);
const total=()=>SUCCES.reduce((n,s)=>n+(E.f[s.id]?1:0),0),lotOuvert=l=>l<=E.l||total()>=SEUILS[l],tout=()=>C().mem.get('toutouvert',false)===true;
const avatarOuvert=k=>tout()||DEPART.avatars.includes(k)||E.g.includes(k),villeOuverte=v=>tout()||DEPART.villes.includes(v)||E.g.includes(v);
const ajouter=(l,v,max=1e4)=>{if(v!=null&&!l.includes(v)){l.push(v);if(l.length>max)l.shift()}};
// Temps maximum selon la vitesse de marche : la liste le donne en vitesse lente, il baisse d'autant que l'on marche plus vite, arrondi aux 5 s du dessus.
const tempsMax=(s,vit)=>Math.ceil(s.max*1.5/vit/5)*5;
// ---------- conditions. q : le trajet qui vient de se finir
const proche=(q,m)=>{const T=q.trace;for(let i=0;i<T.length;i+=2)if((T[i]-m.x)**2+(T[i+1]-m.y)**2<150*150)return true;return false};
const lieux=()=>[...G.poi,...G.sites];
const deux=(q,r)=>r.test(q.A)&&r.test(q.B),cle=q=>`${q.ville}|${q.A}|${q.B}`,cleV=q=>cle(q)+'|'+q.vit; // les temps du cambrioleur sont gardés par vitesse, les plus anciens sans vitesse
// succès comptés sur plusieurs trajets : [valeur, objectif, unité]. Missions de complétude (tout réunir) : l'objectif suit les ajouts au jeu, le texte ne donne donc pas de nombre ; une mission déjà réussie (E.f) n'est jamais retirée.
const COMPTE={
  'dix-bornes':()=>[E.d/1000,10,'km'],marathon:()=>[E.d/1000,42,'km'],'ville-propre':()=>[(E.da[3]||0)/1000,15,'km'],'traversee-du-desert':()=>[(E.da[41]||0)/1000,20,'km'],'guide-touristique':()=>[E.si.length,25],
  'carnet-de-voyage':()=>[E.v.length,3],'globe-trotteur':()=>[E.v.length,12],'tour-du-monde':()=>[VILLES.filter(v=>E.v.includes(v[0])).length,VILLES.length],'garde-robe':()=>[E.av.length,15],'troupe-au-complet':()=>[METIERS.filter((_,k)=>E.av.includes(k)).length,METIERS.length],
  'en-serie':()=>[E.se,5],'trois-etoiles':()=>[E.sc,3],'grand-chelem':()=>lot('grand-chelem',3),'maillot-sec':()=>lot('maillot-sec',2),'vie-de-chateau':()=>lot('vie-de-chateau',3),
  'tournee-des-operas':()=>lot('tournee-des-operas',4),'cinq-palais':()=>lot('cinq-palais',5),'premier-magistrat':()=>lot('premier-magistrat',3),
  'premier-souvenir':()=>reunis(1),'petite-collection':()=>reunis(5),'valise-pleine':()=>reunis(10),'malle-aux-tresors':()=>reunis(15),'cabinet-de-curiosites':()=>reunis(20),'rien-oublie':()=>reunis(Souvenirs.total()),
  'tour-de-france':()=>serie(VILLES.filter(v=>v[2]==='France').map(v=>v[0])),'pique-nique':()=>serie(['bordeaux','rennes','madrid','santander','rio']),'petit-orchestre':()=>serie(['edimbourg','nouvelleorleans','praia']),'porte-bonheur':()=>serie(['naples','alger','lecaire','tokyo']),'quatre-continents':()=>[Souvenirs.continents(),4]};
const reunis=n=>[Souvenirs.combien(),n],serie=l=>[Souvenirs.parmi(l),l.length];
const lot=(id,n)=>[E.e[id]?.length||0,n];
// lieux distincts retenus à l'arrivée, pour les succès ci-dessus
const LIEUX={
  'grand-chelem':q=>q.av===6&&q.s>=900&&['paris','londres','newyork'].includes(q.ville)&&q.ville,'maillot-sec':q=>q.av===13&&['marseille','rio'].includes(q.ville)&&PLAGE.test(q.B)&&q.ville,
  'vie-de-chateau':q=>q.av===18&&CHATEAU.test(q.B)&&q.ville+q.B,'tournee-des-operas':q=>q.av===28&&OPERA.test(q.B)&&q.ville+q.B,
  'cinq-palais':q=>q.ville==='seoul'&&/^Palais (Gyeongbokgung|Changdeokgung|Changgyeonggung|Deoksugung|Gyeonghuigung)$/.test(q.B)&&q.B,'premier-magistrat':q=>q.av===14&&MAIRIE.test(q.B)&&q.ville};
// missions à étapes : lieux devant lesquels passer en un seul trajet (noms exacts ou modèle) et nombre demandé. Sert à les valider et à les signaler sur la carte.
const ETAPES={
  'trois-pyramides':[['Pyramide de Khéops','Pyramide de Khéphren','Pyramide de Mykérinos'],3],'mille-minarets':[/^Mosquée/,8],'ville-aux-cent-clochers':[EGLISE,10],
  'trois-chefs-d-oeuvre':[['Musée du Prado','Musée Thyssen-Bornemisza',"Musée national centre d'art Reina Sofía"],3],
  'quatre-cultes':[['Mosquée de Gazi Husrev-bey','Vieille synagogue','Cathédrale du Cœur-de-Jésus','Cathédrale orthodoxe'],4]};
const etape=(id,m)=>{const q=ETAPES[id][0];return Array.isArray(q)?q.includes(m.nom):q.test(m.nom)};
// ce qu'un trajet doit remplir en plus de la ville, de l'avatar, du départ, de l'arrivée et du temps
const TEST={
  'jambes-en-l-air':q=>q.detour<.1,'appel-du-nil':q=>q.detour<.1,'champ-de-fouilles':q=>q.detour<.1,'portes-de-la-ville':q=>q.detour<.05,'route-des-epices':q=>q.detour<.1,'au-sommet':q=>q.detour<.1,mirage:q=>q.s>=900,
  'deux-maitres':q=>q.detour<.1,hermine:q=>q.s>=900,giralda:q=>q.detour<.1,triana:q=>q.detour<.1,jazz:q=>q.s>=900,cortege:q=>q.detour<.1,'mardi-gras':q=>q.detour<.1,morna:q=>q.s>=900,'au-bout-du-cap':q=>q.detour<.1,'pieds-dans-l-eau':q=>q.detour<.1,'teenage-kicks':q=>q.s>=950,'face-a-l-ocean':q=>q.s>=900,insubmersible:q=>q.detour<.05,'ville-du-futur':q=>q.s>=900,pucelle:q=>q.s>=950,casbah:q=>q.s>=950,'d-une-rive-a-l-autre':q=>q.detour<.05,'bord-de-loire':q=>q.s>=950,blanche:q=>q.detour<.05,'guillaume-et-mathilde':q=>q.detour<.05,'je-pense-donc-je-marche':q=>q.s>=950,'parlement-en-flammes':q=>q.detour<.1,rais:q=>q.s>=900,'devoir-de-memoire':q=>q.detour<.1,'cafe-filtre':q=>q.s>=950,'plein-phare':q=>q.detour<.1,'main-de-dieu':q=>q.s>=900,city:q=>q.s>=900,
  'plus-belle-avenue':q=>q.detour<.05,'royal-mile':q=>q.detour<.05,'course-des-cafes':q=>q.s>=900,supporter:q=>deux(q,STADE),'balle-de-match':q=>q.B==='Stade Roland-Garros',
  'baguette-encore-chaude':q=>q.par>=2000,flaneur:q=>q.d>=2*q.par,'premiers-pas':()=>true,'saut-de-puce':q=>q.par<600,'bonne-trotte':q=>q.par>=3000,eclair:()=>true,
  'droit-au-but':q=>q.par>=1000&&q.detour<.02,'bon-eleve':q=>q.s>=900,'chef-de-gare':q=>deux(q,GARE),'nuit-au-musee':q=>deux(q,MUSEE),'aller-retour':q=>E.tr.includes(`${q.ville}|${q.B}|${q.A}`),
  'sans-plaques':q=>!q.o.plaque,'vraie-pizza':q=>/^Pizzeria /.test(q.A)&&q.par>=2000,
  'en-bande':q=>q.n>1,'ville-qui-ne-dort-jamais':q=>q.B==='Times Square'&&(q.h>=22||q.h<6),'course-poursuite':q=>q.t<(E.cb[cleV(q)]??E.cb[cle(q)]),'presque-parfait':q=>q.s>=950,'grande-traversee':q=>q.par>=8000,
  'joue-la-encore':q=>q.record>0&&q.s>q.record,'pole-position':q=>q.vit===2.5&&q.par>=3000&&q.detour<.05,'a-l-aveugle':q=>!q.o.plaque&&!q.o.croise&&!q.o.repere&&q.o.tour===false&&!q.chaud,
  'garde-de-nuit':q=>q.par>=3000&&q.h<6,'sans-faute':q=>q.o.score==='mix'&&q.s>=990,'detour-payant':q=>!!q.souvenir&&q.s>=900};
function reussi(s,q){
  if(COMPTE[s.id]){const[n,but]=COMPTE[s.id]();return n>=but}
  if(!q.fini||s.ville&&q.ville!==s.ville||s.av>=0&&q.av!==s.av||s.a&&(q.A!==s.a||q.B!==s.b)||s.max&&!(q.t<tempsMax(s,q.vit)))return false;
  if(ETAPES[s.id])return new Set(lieux().filter(m=>etape(s.id,m)&&proche(q,m)).map(m=>m.nom)).size>=ETAPES[s.id][1];
  return TEST[s.id]?TEST[s.id](q):!!s.a}
// ---------- étapes signalées en jeu. Appelé à chaque pas : note dans J.et.l les lieux de la mission lancée devant lesquels on vient de passer ;
// sans mission à étapes, ce sont les points touristiques nouveaux, tant que « Guide touristique » n'est pas réussie.
function suivre(J,ville,T){
  if(!J.et){const s=J.mission&&ETAPES[J.mission.id]?J.mission:null,g=SUCCES.find(q=>q.id==='guide-touristique');lire();
    J.et=s?{s,c:lieux().filter(m=>etape(s.id,m)),but:ETAPES[s.id][1],n:0,k:0,l:[],a:[]}:{s:g,c:E.f[g.id]||!lotOuvert(g.lot)?[]:G.sites.filter(m=>!E.si.includes(ville+':'+m.nom)),but:COMPTE[g.id]()[1],n:E.si.length,k:0,l:[],a:[],guide:true}}
  const q=J.et,e=el('spris');
  // message du pas précédent : il attend la fin d'une annonce de souvenir, et ne s'affiche plus une fois la partie finie
  if(q.a.length&&(e.hidden||e.className==='etape')){const fin=q.n>=q.but;
    e.className='etape';e.replaceChildren(cree('span','ecoche','✓'),cree('div','',q.a.length>2?`${q.a.length} lieux`:q.a.join(' et '),cree('small','',`${q.s.nom}, ${Math.min(q.n,q.but)} sur ${q.but}${fin?q.guide?'':'. Rejoignez l’arrivée !':''}`)));
    q.a=[];e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,fin?4500:3000)}
  for(;q.k<T.length;q.k+=2)for(const m of q.c){if(q.guide&&q.n>=q.but)break;if(q.l.some(z=>z.m.nom===m.nom)||!proche({trace:[T[q.k],T[q.k+1]]},m))continue;
    if(q.n<q.but)q.a.push(m.nom);q.n++;q.l.push({m,t:performance.now()})}}
// fin de partie : retire le message, et rend « 2 sur 3 » pour une mission à étapes
function etapes(J){const e=el('spris'),q=J.et;if(e.className==='etape')e.hidden=true;return q&&!q.guide?`${Math.min(q.n,q.but)} sur ${q.but}`:''}
// Fin d'un trajet, arrivé ou abandonné : met les compteurs à jour et rend {s: succès gagnés, l: lots ouverts, ok: succès dont ce trajet remplit la condition}.
// q.bloque : chaud-froid illimité allumé. Seules avancent les missions à cumuler, celles que l'on ne rejoue pas ; rien n'est retenu qui servirait à une autre mission.
const cumul=s=>!!COMPTE[s.id]&&!LIEUX[s.id];
function trajet(q){
  lire();Souvenirs.lire();E.d+=q.d;E.da[q.av]=(E.da[q.av]||0)+q.d;for(const m of G.sites)if(proche(q,m))ajouter(E.si,q.ville+':'+m.nom,500);
  if(q.fini){q.detour=q.d/q.par-1;ajouter(E.v,q.ville);ajouter(E.av,q.av);E.se=q.s>=900?E.se+1:0;E.sc=q.s>=900&&q.av===26?E.sc+1:0;
    if(!q.bloque)for(const id in LIEUX){const v=LIEUX[id](q);if(v)ajouter(E.e[id]=E.e[id]||[],v)}}
  else if(q.d>0)E.se=E.sc=0;
  const ok=q.fini&&!q.bloque?SUCCES.filter(s=>LIEUX[s.id]?LIEUX[s.id](q):!COMPTE[s.id]&&reussi(s,q)).map(s=>s.id):[];
  const gagnes=[],avant=SEUILS.filter((_,l)=>l&&lotOuvert(l)).length;
  for(let n=-1;n!==gagnes.length;){n=gagnes.length;for(const s of SUCCES)if(!E.f[s.id]&&(!q.bloque||cumul(s))&&lotOuvert(s.lot)&&reussi(s,q)){E.f[s.id]=Date.now();if(s.gain!==-1)ajouter(E.g,s.gain);gagnes.push(s)}}
  for(const id of ok)if(E.f[id])E.m[id]=Math.max(q.s,E.m[id]||0);
  if(q.fini&&!q.bloque){ajouter(E.tr,cle(q),400);if(q.av===24)E.cb[cleV(q)]=Math.min(q.t,E.cb[cleV(q)]??1e9)}
  ecrire();return{s:gagnes,l:SEUILS.map((_,l)=>l).slice(avant+1).filter(lotOuvert),ok,bloque:!!q.bloque}}
// meilleur score d'une mission réussie, ou 0. Avant le 2/1/2027 il n'était pas gardé : on le retrouve dans les records quand finir le trajet suffisait à réussir.
function meilleur(s){let m=E.m[s.id]||0;if(E.f[s.id]&&s.a&&s.av<0&&!s.max&&!TEST[s.id])for(const a of['mix','temps','dist'])for(const v of[1,1.5,2,2.5])m=Math.max(m,C().mem.get(`rec-${s.ville}-${s.a}-${s.b}-${a}-${v}`,0)||0);return m}

// ---------- bouton « Jouer » : une ville et un trajet qui permettent vraiment de réussir la mission
// v : villes possibles et nombre de lieux utiles dans chacune ; a, b : départ et arrivée ; min, max : plus court chemin en mètres. Sans entrée ici : trajet au hasard.
const PLAN={
  supporter:{v:{paris:1,marseille:1,alger:1,belfast:1,bordeaux:1,caen:1,casablanca:1,edimbourg:1,naples:1,nice:1,nouvelleorleans:1,rennes:1,rio:1,sarajevo:1,seville:1,tokyo:1,lecaire:1,dubai:1},a:STADE,b:STADE},
  'chef-de-gare':{v:{paris:1,londres:1,lyon:1,marseille:1,tokyo:1,naples:1,nice:1,belfast:1,casablanca:1,edimbourg:1,madrid:1,seoul:1},a:GARE,b:GARE},
  'nuit-au-musee':{v:{paris:1,londres:1,newyork:1,lyon:1,marseille:1,rome:1,madrid:1,tokyo:1,nice:1,rio:1,edimbourg:1,seoul:1,alger:1,bordeaux:1,naples:1,seville:1,nouvelleorleans:1,santander:1,rennes:1,belfast:1,casablanca:1,orleans:1,sarajevo:1,lecaire:1,dubai:1},a:MUSEE,b:MUSEE},
  'grande-traversee':{v:{paris:1,londres:1,newyork:1,lyon:1,marseille:1,alger:1,belfast:1,bordeaux:1,casablanca:1,edimbourg:1,madrid:1,naples:1,nice:1,nouvelleorleans:1,orleans:1,rio:1,santander:1,sarajevo:1,seoul:1,seville:1,tokyo:1,lecaire:1,dubai:1},min:8000,max:10000},
  'saut-de-puce':{max:599},'bonne-trotte':{min:3000,max:5000},eclair:{max:1100},'droit-au-but':{min:1000,max:2500},
  'balle-de-match':{b:/^Stade Roland-Garros$/},'baguette-encore-chaude':{min:2000,max:2800},'vraie-pizza':{a:/^Pizzeria /,min:2000,max:2800},flaneur:{max:1600},
  'trois-chefs-d-oeuvre':{a:/Reina Sofía/,b:/Thyssen/},'ville-qui-ne-dort-jamais':{b:/^Times Square$/},'pole-position':{min:3000,max:5000},'garde-de-nuit':{min:3000,max:5000},
  'ville-aux-cent-clochers':{a:/^Abbaye Royale aux Hommes$/,b:/^Abbaye aux Dames$/},'quatre-cultes':{a:/^Pont latin$/,b:/^Palais de la Présidence$/},'cinq-palais':{b:/^Palais /},
  'trois-pyramides':{a:/^Pyramide de Khéops$/,b:/^Pyramide de Mykérinos$/},'mille-minarets':{a:/^Porte Bab el-Foutouh$/,b:/^Mosquée Ibn Touloun$/},
  'grand-chelem':{v:{paris:1,londres:1,newyork:1}},'maillot-sec':{v:{marseille:1,rio:1},b:PLAGE},
  'vie-de-chateau':{v:{marseille:1,rome:1,edimbourg:3,naples:5,caen:1,belfast:1,nice:1,orleans:1,seville:1},b:CHATEAU},
  'tournee-des-operas':{v:{paris:2,lyon:1,newyork:1,londres:1,marseille:1,rome:1,belfast:1,nice:1,rennes:1,lecaire:1,dubai:1},b:OPERA},
  'premier-magistrat':{v:{paris:1,londres:1,bordeaux:1,edimbourg:1,belfast:1,rennes:1,praia:1,sarajevo:1,seoul:1},b:MAIRIE}};
const dejaFini=()=>{const l=Object.keys(E.cb).map(k=>k.split('|')).filter(k=>villeOuverte(k[0]));return l.find(k=>k[0]===C().demandee)||l[0]}; // trajet à refaire avec le cambrioleur
// trajet déjà fait dont la mission a besoin, ou rien : [ville, départ, arrivée, vitesse]
function modele(s){const ici=C().demandee,tr=()=>E.tr.map(k=>k.split('|')).filter(k=>villeOuverte(k[0])).reverse(),pres=l=>l.find(k=>k[0]===ici)||l[0];
  if(s.id==='course-poursuite')return dejaFini();if(s.id==='aller-retour'){const k=pres(tr());return k&&[k[0],k[2],k[1]]}
  if(s.id==='joue-la-encore'){const o=C().opts();return pres(tr().filter(k=>{const r=C().mem.get(`rec-${k[0]}-${k[1]}-${k[2]}-${o.score}-${o.vit}`,0);return r>0&&r<1000}))}}
// réglages imposés par la mission
const reglages=s=>({'pole-position':{vit:2.5},'sans-plaques':{plaque:false},'sans-faute':{score:'mix'},'a-l-aveugle':{plaque:false,croise:false,repere:false,tour:false,chaud:'non'}}[s.id]||(s.id==='course-poursuite'&&+dejaFini()?.[3]?{vit:+dejaFini()[3]}:{}));
// missions que « Jouer » sait lancer : pas celles à plusieurs ; une fois réussies, pas non plus celles qui cumulent des kilomètres, des villes ou une série de trajets
const lancable=s=>s.id!=='en-bande'&&(s.ville||s.av>=0||!COMPTE[s.id])&&(s.av<0||avatarOuvert(s.av))&&!(E.f[s.id]&&cumul(s))&&!!villePour(s);
// ville à charger, ou rien si toutes celles qui conviennent sont encore secrètes
function villePour(s){const ici=C().demandee;if(s.ville)return villeOuverte(s.ville)?s.ville:null;const k=modele(s);if(k)return k[0];const v=PLAN[s.id]?.v;if(!v)return ici;
  const l=Object.keys(v).filter(k=>villeOuverte(k)&&(E.f[s.id]||(E.e[s.id]||[]).filter(x=>x.startsWith(k)).length<v[k]));return l.includes(ici)?ici:l[0]||null}
// trajet au hasard où passer par le souvenir de la ville n'allonge presque pas le chemin : 900 points restent possibles
function parSouvenir(){const P=G.poi,S=SOUVENIRS[C().ville];if(!S)return null;let n=0,m=1e9;for(let i=0;i<G.n;i++){const d=Math.hypot(G.x[i]-S.x,G.y[i]-S.y);if(d<m){m=d;n=i}}
  const de=chemin([[n,0]]),D=P.map(p=>de(p.s)?.d??1e9),l=[];for(let a=0;a<P.length;a++)for(let b=0;b<P.length;b++){if(a===b)continue;const d=C().ecart(a,b),v=D[a]+D[b];if(d>=800&&v<=5000)l.push([a,b,v/d+Math.random()*.15,v])}
  l.sort((p,q)=>p[2]-q[2]);let r=null;for(const q of l.slice(0,30)){const k=q[3]/(C().plusCourt(q[0],q[1])?.d||1);if(k<1.08)return q.slice(0,2);if(!r||k<r[2])r=[q[0],q[1],k]}return r&&r.slice(0,2)}
// [départ, arrivée] dans la ville chargée, ou rien : au hasard
function trajetPour(s){const P=G.poi,rang=n=>P.findIndex(p=>p.nom===n),paire=(a,b)=>a>=0&&b>=0?[a,b]:null;
  if(s.a)return paire(rang(s.a),rang(s.b));const k=modele(s);if(k)return paire(rang(k[1]),rang(k[2]));if(s.id==='detour-payant')return parSouvenir();
  const R=PLAN[s.id];if(!R)return null;const fait=E.e[s.id]||[],val=LIEUX[s.id],tous=P.map((_,i)=>i),A=tous.filter(i=>!R.a||R.a.test(P[i].nom));let B=tous.filter(i=>!R.b||R.b.test(P[i].nom));
  if(val&&R.b)B=B.filter(i=>{const x=val({ville:C().ville,B:P[i].nom,av:s.av,s:1000});return x&&(E.f[s.id]||!fait.includes(x))});
  const min=R.min||0,max=R.max||1e9,l=[];for(const a of A)for(const b of B)if(a!==b){const d=C().ecart(a,b);if(d>=500&&d<=max&&d>=min*.7)l.push([a,b,d,Math.random()])}
  l.sort((p,q)=>p[3]-q[3]);if(!R.min&&!R.max){const q=l.find(p=>p[2]>=1000&&p[2]<=5000)||l[0];return q?q.slice(0,2):null}
  for(const q of l.slice(0,150)){const d=C().plusCourt(q[0],q[1])?.d;if(d>=min&&d<=max)return q.slice(0,2)}return null}

// ---------- affichage
const cree=(t,c,...q)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...q);return e};
const nomAv=k=>nomAvatar(k*2+(C().avatar&1)).split(',')[0],petit=s=>s[0].toLowerCase()+s.slice(1),grand=s=>s[0].toUpperCase()+s.slice(1),nomVille=v=>C().fiche(v)[1];
const estOuvert=g=>typeof g==='string'?villeOuverte(g):avatarOuvert(g),nomGain=g=>typeof g==='string'?nomVille(g):nomAv(g);
// condition en toutes lettres ; une ville ou un avatar encore secret n'est pas nommé
const duree=t=>t<60?t+' s':`${t/60|0} min${t%60?' '+String(t%60).padStart(2,'0'):''}`;
function phrase(s,vit=+C().radio('vit')){if(s.ville&&!villeOuverte(s.ville))return'Dans une ville encore secrète.';
  return grand([s.ville&&nomVille(s.ville),s.av>=0&&(avatarOuvert(s.av)?'avec '+petit(nomAv(s.av)):'avec un avatar encore secret'),s.texte.replace('{t}',()=>`${duree(tempsMax(s,vit))} en vitesse ${VITESSES[vit]}`)].filter(Boolean).join(', '))+'.'}
function dessinGain(g,taille=46){const c=cree('canvas');c.dataset.w=typeof g==='string'?taille*1.3:taille;c.dataset.h=taille*1.15;c.style.width=c.dataset.w+'px';c.style.height=(typeof g==='string'?taille*1.3*.625:taille*1.15)+'px';
  if(typeof g==='string')vignette(c,g);else C().portrait(c,g*2+(C().avatar&1),C().COULEURS[0]);return c}
// panneau final : ce que le trajet vient de débloquer
function annoncer(r,e){e.replaceChildren();e.hidden=!r||!r.s.length;e.parentNode.classList.toggle('gagne',!e.hidden);if(e.hidden)return;
  e.append(cree('h3','',r.s.length>1?`${r.s.length} missions réussies`:'Mission réussie'));
  for(const s of r.s){const t=cree('div','',cree('b','',s.nom));t.append(cree('small','',s.gain===-1?phrase(s,C().J.vit):`${typeof s.gain==='string'?'Nouvelle ville':'Nouvel avatar'} : ${nomGain(s.gain)}`));const l=cree('div','sgagne',t);l.prepend(s.gain===-1?cree('i','medaille'):dessinGain(s.gain));e.append(l)}
  for(const l of r.l)e.append(cree('p','slot',`Le lot ${l} est ouvert : ${SUCCES.filter(s=>s.lot===l).length} nouvelles missions à tenter.`));e.scrollTop=0}
let filtre='faire',mots=[],avantRecherche='';
// recherche : sans accents ni majuscules, seulement dans ce que la page montre, pour ne pas trahir un secret
const simple=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim();
const texteGain=s=>s.gain===-1?'':E.f[s.id]||estOuvert(s.gain)?`${E.f[s.id]?'A débloqué':'Débloque'} : ${nomGain(s.gain)}`:typeof s.gain==='string'?'Débloque une ville secrète':'Débloque un avatar secret';
const trouve=s=>{if(!mots.length)return true;const t=' '+simple(`${s.nom} ${phrase(s)} ${texteGain(s)}`);return mots.every(m=>t.includes(' '+m))};
// une recherche porte d'abord sur tous les succès ; le filtre d'avant revient quand elle est effacée
function chercher(v){const m=simple(v).split(' ').filter(Boolean);if(m.length&&!mots.length){avantRecherche=filtre;filtre='tous'}else if(!m.length&&mots.length)filtre=avantRecherche;mots=m;page()}
function ligne(s){const fait=!!E.f[s.id],li=cree('li',fait?'fait':''),t=cree('div','',cree('b','',s.nom),cree('span','',phrase(s)));
  li.append(cree('i','medaille'),t);
  if(!fait&&COMPTE[s.id]){const[n,but,u]=COMPTE[s.id](),p=cree('progress');p.max=but;p.value=Math.min(n,but);const v=u?String(Math.floor(n*10)/10).replace('.',','):n;p.setAttribute('aria-label','Progression');t.append(cree('span','savance',p,`${v} sur ${but}${u?' '+u:''}`))}
  if(s.gain!==-1)t.append(cree('span','sgain',texteGain(s)));
  const m=fait&&meilleur(s);if(m)t.append(cree('span','smeil','Meilleur score : ',cree('b','',`${m} pts`)));
  if(lancable(s)){const mot=fait?'Rejouer':'Jouer',b=cree('button','',mot);b.type='button';b.setAttribute('aria-label',mot+' : '+s.nom);b.onclick=()=>C().mission(s);li.append(b)}
  return li}
// lots repliés, retenus d'une visite à l'autre ; une recherche montre tout
const replies=()=>{const l=C().mem.get('lotsplies',[]);return Array.isArray(l)?l:[]};
function plier(b,r){b.setAttribute('aria-expanded',!r);b.parentNode.nextSibling.hidden=r}
function majPlier(){const t=[...el('sliste').querySelectorAll('h3 button')],b=el('splier');b.hidden=t.length<2;b.textContent=t.some(x=>x.getAttribute('aria-expanded')==='true')?'Tout replier':'Tout déplier'}
function toutPlier(){const t=[...el('sliste').querySelectorAll('h3 button')],r=t.some(x=>x.getAttribute('aria-expanded')==='true'),l=new Set(replies());for(const b of t){plier(b,r);if(r)l.add(+b.value);else l.delete(+b.value)}C().mem.set('lotsplies',[...l]);majPlier()}
function enTete(k,...q){if(mots.length)return cree('h3','',...q);const b=cree('button','',...q);b.type='button';b.value=k;
  b.onclick=()=>{const r=b.getAttribute('aria-expanded')==='true',l=new Set(replies());plier(b,r);if(r)l.add(k);else l.delete(k);C().mem.set('lotsplies',[...l]);majPlier()};return cree('h3','',b)}
function page(){lire();Souvenirs.lire();const n=total(),max=SUCCES.length,suiv=SEUILS.findIndex((v,l)=>!lotOuvert(l)),l=el('sliste');
  el('stotal').textContent=`${n} sur ${max}`;el('sbarre').max=max;el('sbarre').value=n;el('sreste').textContent=suiv<0?'Tous les lots sont ouverts.':`Encore ${SEUILS[suiv]-n} mission${SEUILS[suiv]-n>1?'s':''} pour ouvrir le lot ${suiv}.`;
  l.replaceChildren();l.classList.toggle('cherche',!!mots.length);const plis=replies();
  for(let k=0;k<SEUILS.length;k++){const S=SUCCES.filter(s=>s.lot===k),f=S.filter(s=>E.f[s.id]).length;
    const ouvert=lotOuvert(k),titre=()=>enTete(k,cree('span','',k?`Lot ${k}`:'Souvenirs',cree('small','',NIVEAUX[k]?` · ${NIVEAUX[k]}`:'')),cree('small','',`${f} sur ${S.length}`));
    // lot fermé : ses missions restent secrètes, sauf celles déjà réussies
    if(!ouvert&&filtre!=='faits'&&!mots.length)l.append(cree('div','sferme',cree('b','',`Lot ${k}`,cree('small','',NIVEAUX[k]?` · ${NIVEAUX[k]}`:'')),cree('span','',`${S.length-f} missions secrètes, à partir de ${SEUILS[k]} réussies`)));
    const V=S.filter(s=>(ouvert||E.f[s.id])&&(filtre==='tous'||!!E.f[s.id]===(filtre==='faits'))).filter(trouve);if(!V.length)continue;
    const u=cree('ul','',...V.map(ligne));if(ouvert||filtre==='faits'||mots.length){const t=titre(),b=t.querySelector('button');l.append(t,u);if(b)plier(b,plis.includes(k))}else l.append(u)}
  majPlier();
  if(!l.children.length)l.append(cree('p','note',mots.length?(filtre==='tous'?'Aucune mission trouvée.':filtre==='faits'?'Aucune mission trouvée parmi les réussies.':'Aucune mission trouvée parmi celles à faire.')+(suiv<0?'':' Les lots secrets ne sont pas fouillés.'):(filtre==='faits'?'Aucune mission réussie pour l’instant. Finissez un premier trajet pour commencer.':'Toutes les missions ouvertes sont réussies.')));
  for(const b of document.querySelectorAll('input[name=sfiltre]'))b.checked=b.value===filtre}
// accueil : total, et chemin restant jusqu'au prochain lot
function resume(){lire();const n=total(),max=SUCCES.length,k=SEUILS.findIndex((v,l)=>!lotOuvert(l)),r=SEUILS[k]-n;el('bstotal').textContent=`${n} sur ${max}`;el('bsbarre').max=max;el('bsbarre').value=n;
  el('bsreste').textContent=n===max?'Toutes réussies, bravo !':!n?'Débloquez des villes et des avatars secrets.':k<0?'Tous les lots sont ouverts.':`Encore ${r} pour ouvrir le lot ${k}.`}
function villes(){lire();Souvenirs.lire();const g=el('vgrille');g.replaceChildren();
  // les villes ouvertes d'abord, puis les secrètes, sans ordre parlant
  const V=VILLES.map(v=>v[0]),o=V.filter(villeOuverte).sort((a,b)=>nomVille(a).localeCompare(nomVille(b),'fr')),s=V.filter(v=>!villeOuverte(v)).sort((a,b)=>SUCCES.findIndex(q=>q.gain===a)-SUCCES.findIndex(q=>q.gain===b));
  for(const v of[...o,...s]){const ok=villeOuverte(v),c=cree('canvas'),S=SUCCES.filter(q=>q.ville===v&&q.type==='V'),b=cree('button','',c,cree('b','',ok?nomVille(v):'Ville secrète'),cree('small','',ok?C().fiche(v)[2]:'À débloquer'));b.type='button';
    if(ok)b.append(cree('span','vmed',...S.map(q=>cree('i',E.f[q.id]?'medaille fait':'medaille'))));if(ok){b.lastChild.setAttribute('aria-label',`${S.filter(q=>E.f[q.id]).length} missions réussies sur ${S.length}`);b.lastChild.setAttribute('role','img');b.onclick=()=>C().choisirVille(v)}else b.disabled=true;const so=ok&&Souvenirs.pastille(v);if(so)b.append(so);
    b.setAttribute('aria-pressed',v===C().demandee);g.append(b);vignette(c,v,!ok)}}
addEventListener('DOMContentLoaded',()=>{for(const b of document.querySelectorAll('input[name=sfiltre]'))b.onchange=()=>{filtre=b.value;page()};el('splier').onclick=toutPlier;const r=el('scherche');r.oninput=()=>chercher(r.value);r.onkeydown=e=>{if(e.key==='Enter')r.blur()}});
return{get E(){return E},lire,trajet,total,lotOuvert,avatarOuvert,villeOuverte,tout,annoncer,page,resume,villePour,trajetPour,reglages,lancable,meilleur,tempsMax,villes,phrase,suivre,etapes}})();
