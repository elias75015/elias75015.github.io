## Site/Blog de voyage ##

### Licence ###
- Le jeu `deux-maillots/` est sous licence GNU AGPL v3 ou ultérieure : voir [LICENSE](deux-maillots/LICENSE), et [THIRD-PARTY.txt](deux-maillots/THIRD-PARTY.txt) pour les composants et données tiers.
- Les jeux `cityfogwalk/`, `compomine/` et `piapia-finder/` sont sous licence GNU AGPL v3 ou ultérieure, © 2026 elias75015 : voir le fichier `LICENSE` de chaque dossier, et son `THIRD-PARTY.txt` pour les composants, données, photos et sons tiers, qui gardent leur propre licence.
- Le jeu `globetrotters/` est sous licence propriétaire, tous droits réservés, © 2022-2026 Elias Couppé : voir [LICENSE.txt](globetrotters/LICENSE.txt), et [THIRD-PARTY.txt](globetrotters/THIRD-PARTY.txt) pour les composants tiers. Ce n'est pas un logiciel libre.
- Les plans des villes de `cityfogwalk/data/` sont une base dérivée d'OpenStreetMap, sous licence ODbL 1.0 : voir [THIRD-PARTY.txt](cityfogwalk/THIRD-PARTY.txt).
- Le reste du dépôt n'est couvert par aucune de ces licences.

### TODO ###
- ajout automatique snippet javascript pour lien ESP/FR fin article
- correction image FR à la place de ESP dans le BO
- API traduction automatique article

## Compteur de visites

Chaque page publique charge `common/js/compteur.js` (GoatCounter, sans cookie). Toute nouvelle page, ou toute page de jeu republiée depuis une autre source, doit garder :

- `<script src="../common/js/compteur.js" defer></script>` dans `<head>` ;
- `https://elias75015.goatcounter.com/count` et l'adresse de l'appli, par exemple `https://elias-compomine.goatcounter.com/count`, dans `connect-src` (Content-Security-Policy). La liste des noms est en tête de `compteur.js` ; une nouvelle appli est à y ajouter.

Exceptions : `admin/` n'est pas compté, `deux-maillots/index.html` a son propre `compteur.js`.

Pour ne pas compter ses propres visites : ouvrir une fois `https://elias75015.github.io/#sans-moi` dans chaque navigateur utilisé (`#avec-moi` pour revenir en arrière).
