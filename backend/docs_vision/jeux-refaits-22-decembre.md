# Les jeux de la Station refaits, et les applis ouvertes au téléphone (22 décembre)

## Ce que Brichel a demandé
Les jeux dans une rangée qui glisse sur le côté ; plus de cristaux (« ça fait cheap ») ; des jeux qui marchent et qui sont beaux ; ses planches au choix pour les échecs et les dames ; des onglets d'applis qu'on peut fermer au téléphone.

## Les règles à garder
- Un jeu, un écran : ce qui se passe, le plateau, les gestes. Les options sont derrière « Réglages », les règles derrière leur bouton.
- Ni cristaux, ni cadres de laiton, ni lueurs : la beauté vient du matériel (planche, pièces, cartes, dés).
- Le jeu prend les couleurs et les polices du thème ; seul le matériel garde les siennes.
- Une seule barre de défilement : le jeu prend la hauteur de son contenu.
- La Station réfléchit toujours à part. Si cela échoue ou tarde, elle calcule plus court sur place : elle ne reste jamais bloquée.
- Une partie relancée pendant le tour de la Station annule ce tour.

## Le matériel
- Échecs : pièces ivoire et ébène de la Station, sculptées et éclairées par du code (`tools/jeux/pieces.html`, `rendre.py`). Le roi porte un losange, pas une croix.
- Planches et pions : pack Wenrexa acheté, réglés par `tools/jeux/planches.py`, jamais dans le dépôt public. Seize planches, six jeux de pions. Chaque jeu retient la sienne.
- Cartes : dessin net par défaut, les cartes en pixels restent au choix.

## Duel de sorts
Le mana remonte de 2 par manche (1 avant) : on se retrouvait trop souvent sans rien pouvoir jouer.

## Applis ouvertes (téléphone)
La bande d'icônes sans nom est remplacée par un bouton en haut à droite, avec le nombre d'applis ouvertes. Il ouvre la liste : toucher un nom pour y aller, la croix pour fermer, « Tout fermer » pour revenir au bureau.
