# L'affiche, dans la publication (24 décembre)

Décision de Brichel, le 24 décembre : l'affiche n'est pas un artefact à installer. C'est une étape de la publication, pour tout le monde. On met une image, ou on va plus loin et on compose une affiche, qui bouge en 16/9 à la une. L'atelier d'essai « Affiche » du 23 décembre a servi de prototype.

## Le parcours
- **Nouvelle création**, cinquième étape, « L'affiche » : Composer une affiche, Mettre une image, Chercher une image. On peut la passer.
- **Composer** : un modèle, un style, et l'affiche est prête, montrée à la une et debout. « Modifier » ouvre les réglages à part : Texte, Image, Couleur, Vie.
- Six modèles d'abord, choisis selon l'image (personnage détouré, image pleine, ou rien). « Voir tout » montre les autres.
- **Page de l'œuvre**, L'identité : « Composer » ou « Retoucher », et « Image ». Si le titre a changé depuis, une ligne propose de la refaire.

## Une composition, quatre usages
- **L'étagère et partout ailleurs** : l'image debout, qui devient l'affiche de l'œuvre.
- **La une** : l'image 16/9 et sa vidéo. L'écran passe en 16/9 dès qu'une œuvre à la une a son affiche. Dans Régler la une : son affiche, son image, ou une bande-annonce.
- **La page de l'œuvre** : l'affiche debout s'anime une fois à l'arrivée, puis vit doucement. Derrière le monde, le même univers sans un mot, couché ou debout selon l'écran, parce que le monde écrit déjà le titre.
- **Partager** : « En mouvement ». L'artiste a trois formats, fabriqués sur son appareil ; un visiteur partage la vidéo de la page.

## Choisir une image
Un seul écran partout (création, page de l'œuvre, La vitrine › Identité, atelier de l'affiche, fonds, moodboard) : Ma galerie, Pinterest, Tout (huit sources d'un coup), chaque source, une adresse collée, ou l'appareil.
- **Pinterest** n'ouvre pas sa recherche aux autres sites. On cherche chez lui, on copie le lien d'une épingle ou d'un tableau public, on le colle : la Station montre ses images (50 au plus pour un tableau). Les huit derniers tableaux sont gardés sur l'appareil.
- Une image prise ailleurs est rapportée sur la Station (réduite à 2000 px, réécrite), sinon l'affiche ne pourrait pas la relire.
- Les droits restent à l'artiste : une image trouvée n'est pas forcément libre.

## Les lettrages
Cinquante-neuf, tous libres (OFL ou Apache) et accentués, en sept familles : Affiche, Manga, Élégant, Fantastique, Futur, Rétro, À la main. Chacun se charge seulement quand on s'en sert.

## Régler la une
- La liste, « Ajouter des créations », puis une page par création : ce qu'on voit, son temps, sa phrase, son bouton, son titre montré ou caché, ses dates. L'affiche se compose aussi depuis là.
- Pour toute la une : présentation, passage, ordre. On la fait défiler du doigt.
- Sur une affiche, rien ne se pose : ni numéro, ni points, ni lampe.
- Rangé dans `settings.une`, vérifié par `_clean_une`. Avant le 24 décembre, le serveur refusait ces réglages.

## L'emporter
Bouton « Enregistrer » de l'atelier : debout, 16/9, fond de téléphone fixe ou animé, ou fichier modifiable (`.json` : réglages et images d'origine). « Ouvrir » le reprend, décor compris. Le signe s'écrit librement (un à quatre caractères) et le titre peut être vide.

## Les règles
- Rien n'attend la vidéo : les images partent d'abord, les quatre films se fabriquent derrière. Page fermée trop tôt : ils se refont quand l'artiste rouvre l'œuvre.
- La bande-annonce reste à part.
- Léger : environ 3 Mo pour la une et pour l'affiche debout, 1,4 Mo pour le fond. Une vidéo ne se charge ni en mode Calme, ni en mode économe, ni si l'appareil demande moins de mouvement ou de données.
- Mettre une simple image à la place retire les vidéos de l'ancienne affiche.
- On n'anime pas les couvertures de livres ni de codex.
- Les mondes au fond flou gardent une image fixe.

## Les modèles
Vingt et un, chacun avec ses styles.
- **Cinéma** : Orbite, Contre-jour, La brèche, Le silence.
- **Imprimé** : La photocopie, La planche, Papier déchiré, Le billet, La planche-contact.
- **Graphique** : Le refrain, La console. Puis les dix premiers.

Vingt décors des packs achetés. À vérifier avant d'ouvrir aux autres créateurs : la licence des packs leur permet-elle de les mettre dans leurs propres affiches ?

## Technique
- Serveur : `affiche_api.py`, niveau 5. `creations.affiche` ne porte que ce que les visiteurs doivent savoir. Les réglages et les images d'origine sont dans la collection `affiches`, lus par l'artiste seul. Une vidéo ne se pose que sur la version pour laquelle elle a été faite.
- Station : `lib/affiche/` (`moteur.js` peint une affiche comme une fonction du temps, `atelier.js` prépare et exporte, `fabrique.js` fait les films derrière), `components/affiche/` (l'atelier, la vidéo posée sur l'image, le monde vivant). Le moteur ne se charge que quand on compose.
- Un serveur pas encore à jour garde l'image debout, sans mouvement.
- Polices libres (OFL), Ionicons (MIT), mp4-muxer (MIT).

## Limites
- La découpe automatique demande un fond uni ou transparent.
- Pas encore essayé sur un vrai téléphone : le temps de fabrication et la fluidité restent à mesurer.

## La suite
- Deck : les cartes ; l'animation pour les cartes rares.
- Autocollants : un export du personnage découpé, plus tard.


## 28 décembre : l'affiche a sa section
- Brichel ne trouvait pas l'éditeur : il était dans « L'identité », repliée. L'affiche a maintenant sa section en haut de la page de l'œuvre (`OeuvreAffiche.js`) : l'image, une phrase qui dit ce qu'elle est, « Créer l'affiche » ou « Retoucher », et « Mettre une image ».
- Toucher l'affiche ouvre l'éditeur. Une image choisie se montre d'abord ; rien ne part sans « Garder ».
- « L'identité » ne garde que le texte. Rei, les choses à faire et le Contrôle mènent à cette section. L'écran « L'objet » a aussi « Changer l'affiche ».
- Test : `tools/ensemble/affiche_section.py`.
- Six tuiles sur la page de l'œuvre, dans l'ordre choisi par Brichel : Contenu, Affiche, Objet, Vitrine, Sortie, Partager. La barre du bas des réglages suit le même ordre. Partager ouvre `ShareCardDialog`, le menu du bouton Partager de l'œuvre ; un brouillon ne se partage pas (son lien serait mort). Test : `tools/ensemble/six_tuiles.py`.

## 28 décembre, soir : l'image entière d'abord
Brichel : « tous les modèles ne marchent qu'en détourant mal les images, on ne peut jamais avoir un modèle avec son image ». Deux causes : dès que le bord d'une image était à peu près uni, elle était détourée de force ; et sept modèles proposés avec une photo ne la montraient pas, ou l'assombrissaient.
- Une nouvelle affiche part de l'image entière (`entier: 1`). Une image transparente reste un personnage. Les affiches déjà faites (sans `entier`) ne changent pas.
- Six modèles « Image » dans `moteur.js` (`IMAGE`) : cinema, seule, marge, haut, bandeau, geante. L'image n'est jamais détourée ni assombrie ; quand son format ne va pas, ses propres bords se prolongent. Leurs couleurs viennent de l'image.
- Avec une image entière, un modèle marqué `muet` (il ne montre pas l'image) n'est pas proposé.
- « Image entière / Détourée » : proposé seulement si le bord du détourage est franc (`franc()`).
- Premier écran : « Changer l'image » ouvre les fonds et les portraits de la Station ; « Mettre un fond » quand il y a un personnage ou pas d'image. L'auteur d'une image CC BY est nommé, comme celui d'un fond (`creditI`, `creditF`).
- Tests : `tools/ensemble/image_entiere.py`, `affiche_fond.py`.
- Le même soir, quatre modèles de plus demandés par Brichel, « plus moderne et élégant » (`FINS` dans `moteur.js`) : murmure (le titre s'étire d'un bord à l'autre), relief (« Le passage » : le titre passe de la page à l'image et change de couleur), revue (filets, petites lettres, grand titre fin), colonne (le titre debout). Lettrages fins, chacun ouvre sur son style. Un titre jusqu'à douze mots et plus s'écrit en entier (il était coupé après neuf).
- Vers 21 h, cinq modèles « tome » (`TOMES`), d'après des couvertures de manga envoyées par Brichel. On n'en garde que des principes, aucun dessin ni aucune mise en page copiée : contraste (le titre change de couleur sur le personnage), monument (le titre fait tout le haut), ceinture (une bande franche, le signe de l'œuvre en damier derrière un personnage), elan (le titre en biais), tome (tout rangé sur le côté). Ils marchent avec l'image entière et avec un personnage. Champ « Numéro » (`tome`).
- **Le logo du titre** (`logo`, `logoT`, `logoTeinte`) : une image à la place du titre, dans tous les modèles, parce que `lignes()` rend le logo quand on lui demande le titre. `logoDe()` enlève un fond uni partout, même dans le creux des lettres. Un logo gris ou noir prend d'office la couleur du titre. « Le refrain » ne se propose pas avec un logo. Test : `tools/ensemble/logo_tomes.py`.

## Le parcours et les règles du 29 décembre 2026

Demande de Brichel : « tu choisis d'abord une image, tu veux la détourer ou pas, à partir de cette image tu as différents modèles, puis ainsi de suite. Tous les modèles doivent être parfaitement utilisables. »

- **Six étapes, toujours visibles en haut** : Image, Modèle, Style, Texte, Mouvement, Valider. Le logo se choisit au Texte, avec le titre.
- **Entière, détourée ou sans image** : un réglage de l'image, jamais une catégorie de modèles. Les 36 modèles se proposent dans les deux premiers cas, dans le même ordre ; 13 tiennent avec le titre seul.
- **L'image entière s'intègre** à chaque composition (`INTEGRES`, `lib/affiche/moteur.js`) : jusqu'aux bords ou dans une forme du modèle, jamais une vignette collée. « Les volets » reste tel que Brichel l'aime.
- **Aucun filtre imposé** : noir et blanc, impression, lumière du décor (`tirage`) et grain (`grain`) sont des choix dans Style. Seule La photocopie ouvre avec son effet, qui s'enlève.
- **Le signe** ne se met que si l'artiste le choisit ; il ne couvre jamais l'image.
- **Détourer** (`lib/affiche/detourer.js`, `components/affiche/decoupe.js`) : un calcul sur l'appareil, sans IA et sans rien envoyer. Le doigt corrige, deux doigts zooment.
- **Mouvement** : neuf pour l'image, six effets pour le titre, onze airs, ou une affiche fixe (aucune vidéo n'est alors fabriquée).
- Un réglage de couleur ou un signe qui ne changerait rien au modèle ne se propose pas.

Tests : `tools/ensemble/etapes.py`, `etapes2.py`.
- **Taille et place de l'image** : réglées dans Style, de 0,35 à 1,8, pour les 36 modèles (`cadrer`). Plus petite, l'image se prolonge avec la couleur de ses propres bords, sans raccord. Un emblème sur un fond calme arrive avec un peu d'air autour.
