# Le journal de bord : article, livret, présentation (23 décembre)

Demande de Brichel : un article s'ouvrait comme un livre d'Alexandrie, avec « À compléter » dessus. Le journal n'est pas Alexandrie.

## Les règles
- **Article** : toujours de haut en bas, au défilement. Titres, textes et images arrivent doucement. Jamais en forme de livre.
- **Galerie** : la même lecture, avec les images en premier.
- **Livret** : il se feuillette. Il se fait dans l'artefact Livret.
- **Présentation** : elle se projette, diapo par diapo. Elle se fait dans l'artefact Présentation (ex « Dossier de presse »).
- **Cassette** : elle s'écoute, rien n'a changé.
- Livret et Présentation sont ouverts à ceux qui ont l'artefact. Les autres sont menés au Nexus Shop. Plus jamais « Bientôt ».

## Comment ça marche
- Dans l'éditeur du journal, on choisit « Livret » ou « Présentation » : l'artefact s'ouvre, on prend un document ou on le crée, puis « Utiliser ».
- Depuis l'artefact, « Mettre dans le journal » ouvre une nouvelle entrée avec le document dedans.
- L'entrée garde une copie : changer l'original dans l'Atelier ne change pas ce qui est publié. « Modifier le livret », puis « Utiliser », remplace la copie.
- Les visiteurs lisent sans compte et sans l'artefact.

## L'artefact Livret
Tiré du prototype P04 : dix modèles (album, dossier, personnages, artbook, jeu, magazine, spectacle, bible d'univers, bestiaire, guide des lieux), dix-huit styles, papier ou codex, import et export PDF. Les images des modèles sont les œuvres de la Station ; les exemples privés du prototype n'y sont pas.

## L'artefact Présentation
Vingt et un modèles, et neuf versions sombres. Corrigé au passage :
- l'export PDF n'était qu'un message, il produit maintenant un vrai fichier ;
- les images ajoutées se perdaient au rechargement, elles sont gardées ;
- les exemples supprimés ne reviennent plus ;
- sur un téléphone tenu debout, un bouton tourne l'image pour remplir l'écran.
Retiré, car ce n'était pas branché : l'export PowerPoint, Google Slides, le lien à partager, Pinterest.

## Mes vinyles
Un widget, trois styles : **Carte** (la pochette, le disque, le titre), **Posé** (le vinyle sur un petit socle, sans aucun fond, comme chez soi) et **Disque** (le disque seul sur son socle). Le socle se choisit : chêne, noyer, bois noir, verre, verre fumé, acier, laiton, marbre, béton, la couleur du thème, ou aucun. Un album à la fois. Toucher passe au suivant, glisser à droite revient. On cherche un album (la pochette arrive avec) ou on l'ajoute à la main. Cent albums au plus, partagés entre tous les widgets du même nom.

## Sécurité
Le document d'une entrée est nettoyé par le serveur (`backend/journal_doc.py`) : ni balise, ni guillemet, ni lien « javascript: ». 120 pages et 3 Mo au plus. Les brouillons restent privés.
