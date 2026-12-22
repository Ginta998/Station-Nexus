# Les échecs de la Station (22 décembre)

Demande de Brichel : « le meilleur jeu d'échecs possible » : s'amuser, un vrai défi, en prendre plein les yeux, et apprendre. On ne joue plus contre « la Station », mais contre des personnes.

## Ce qu'il contient

- **Le Tournoi des Légendes** : l'histoire et l'ascension, vingt étages en cinq actes (L'arrivée, Les quais, La grande salle, La nuit des légendes, Le Black Gate). Une leçon avant chaque duel, jusqu'à trois étoiles (gagner, sans aide, sans grosse erreur). Après deux défaites, l'adversaire propose de jouer sans un cavalier.
- **Les filles** : Mina (étage 2), Rei (5), Élise (9), Inès (13), Sayuri (17). Elles sont aussi les professeures de l'école et les partenaires de l'Arcade.
- **Le sommet** : Nemor, Vesper, puis Blanc-Seing. Vaincue, elle prononce « Sayuri… Rei… » sans savoir pourquoi. Sayuri et Rei ne l'apprennent pas : Rei demande, le joueur ne dit rien.
- **Arcade** : sept duels de cinq minutes, trois cœurs, une partenaire avec un don (Rei reprend un coup, Élise montre le meilleur, Sayuri arrête un faux pas, Inès montre la menace, Mina donne du temps), un choix à double tranchant après chaque victoire, un record.
- **Blitz** : 3 minutes + 2 secondes, contre quelqu'un de proche de ta cote. **Duel libre** : adversaire, couleur, pendule, pièces en moins de chaque côté, ou à deux sur le même écran.
- **École** : vingt leçons. **Problèmes** : 1 441 (Lichess, CC0), à ton niveau, par thème, Tempête de trois minutes, « À revoir ». **Livre** : neuf parties célèbres, neuf ouvertures, à lire ou à deviner.
- **Armurerie** : trente-deux armées (plus l'ivoire et ébène), gagnées en battant leur propriétaire ; seize échiquiers ; vue à plat ou en relief.

## Pourquoi c'est fait ainsi

- Une étude sur 44 213 joueurs (Psychological Science, 2026) associe la pratique (relire ses parties, leçons, problèmes) à une progression bien plus efficace que jouer seulement. Elle observe, elle ne prouve pas la cause. D'où le bilan immédiat et « À revoir ».
- « À revoir » espace les rappels : 1, 3, 7, 16, puis 35 jours. Les erreurs de tes propres parties y entrent toutes seules.
- « Que veut-il ? » n'enlève pas d'étoile : nommer la menace est l'habitude la plus utile à prendre.

## La force des adversaires

Onze niveaux. Mesurés contre Stockfish bridé et entre eux, sur de petits nombres de parties : ce sont des ordres de grandeur, pas un classement officiel. De 400 (Punk) à environ 2 500 (Blanc-Seing). Les niveaux faibles voient moins loin et oublient parfois la réponse d'en face ; ils ne jouent pas au hasard. Chacun a un style (Kuroda aime les cavaliers, Barbe-Rousse prend tout, Aldric se défend).

Correction : l'ancien moteur, en Facile et en Moyen, jouait souvent un coup au hasard à cause d'une erreur. Il ne choisit plus les coups.

## Les fichiers

`frontend/public/modules/jeux/` : `echecs-moteur.js` (règles), `echecs-cerveau.js` (réflexion), `echecs-niveaux.js`, `echecs-monde.js` (personnages, histoire, leçons), `echecs-livre.js` et `echecs-problemes.js` (faits par `tools/jeux`), `echecs-plateau.js`, `echecs-jeu.js`, `echecs.css`. La progression est gardée sur la Station (mémoire « jeux », clé `echecs`). `lib/jeuxPont.js` prête les sons et les albums publics.

Stockfish a servi à mesurer les niveaux, il n'est pas dans la Station. Les armées sont dans `assets/prives`, jamais sur GitHub.

## La dalle Pixel (même jour)

Widget Hologramme : troisième forme, « Pixel », une dalle lumineuse qui fait tourner de petites boucles. Sept boucles de la Station, et l'onglet « Boucles » de Ma galerie pour les vidéos et GIF de l'artiste (60 au plus, 2 Mo chacun).

## La mise en scène, l'affiche et les widgets (22 décembre, 22 h 30)

- **La couverture du jeu** : les pièces seules, l'armée de glace contre l'armée de feu, et le mot « Échecs ». Brichel : la couverture représente les échecs, jamais un mode du jeu.
- **L'affiche du Tournoi** : les cinq filles en lames. Elle ne sert qu'à l'entrée du Tournoi, dans le jeu.
- **« Nexus Games »** : deux secondes avant chaque jeu de la Station, toujours sombre, un toucher le passe.
- **Les cinématiques** (`echecs-cine.js`) : l'ouverture en cinq plans, à revoir depuis la tour ; l'entrée de chaque acte ; le sommet, où deux noms reviennent à Blanc-Seing puis s'effacent. En partie : les armées descendent sur l'échiquier, une réplique traverse le plateau aux grands moments (quatre au plus), la caméra va chercher le roi au mat. Pas de réplique en Blitz. Réglage « Mise en scène ».
- **Les polices** : Brichel ne veut pas de police générique. Kusanagi pour « Nexus Games » (la marque), Cinzel pour les grands moments des échecs, le thème pour le reste.
- **Le widget Arcade, huit styles** : Reprendre, Vitrine, Étagère, Jeux de la Station, Tournoi des Légendes, Problème du jour, À quoi jouer ?, Temps de jeu.
