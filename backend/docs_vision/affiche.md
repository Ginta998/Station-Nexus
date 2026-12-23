# Affiche, l'artefact (prototype, 23 décembre)

Demande de Brichel : faire des affiches qui claquent pour ses œuvres, en vertical, en 16/9 et ainsi de suite, sans IA, avec la vidéo. Puis : de bien meilleurs modèles, inspirés de sa planche, de meilleures animations et une meilleure présentation.

## Le parcours
L'œuvre, le modèle, le style, puis l'affiche. À chaque étape, une salle : une grande affiche vivante au milieu, on fait glisser, les petites en dessous y mènent. Régler se fait à part : Texte, Image, Couleur, Vie. On change de format sur l'affiche finie, et elle se recompose.

## Les onze grands modèles
Chacun reprend un principe du métier, jamais une affiche existante.
- **Cinéma** : Orbite (le titre passe derrière le personnage, la lumière du décor le découpe), Contre-jour, La brèche (une porte s'ouvre dans l'aplat), Le silence.
- **Imprimé** : La photocopie (trois tirages qui alternent, image par image), La planche (manga), Papier déchiré, Le billet, La planche-contact.
- **Graphique** : Le refrain (le titre défile devant et derrière), La console (le langage Nexus).

Six styles composés pour chacun. Les dix premiers modèles restent, rangés à la suite.

## Ce qui est écrit
Tout vient de la fiche de l'œuvre : titre, sous-titre, phrase d'accroche, genre, générique. Rien d'inventé.

## Les décors
Vingt images des packs achetés (espace, matières). Depuis le 24 décembre, un décor choisi marche sur les 21 modèles : il remplace le fond uni, le texte passe au clair pour rester lisible, et on le garde en changeant de modèle. Seule exception : une image entière qui couvre toute la case le cache. Elles donnent aussi la couleur et la direction de la lumière sur le personnage. À vérifier avant d'ouvrir aux autres créateurs : la licence des packs autorise-t-elle qu'ils les mettent dans leurs propres affiches ?

## Enregistrer
Image (JPEG), vidéo avec entrée, vidéo en boucle : 8 secondes, 30 images par seconde, fabriquées sur l'appareil. La boucle n'a pas de couture (vérifié sur les 21 modèles).

## Technique
Une affiche est une fonction du temps (`peindre(x, W, H, S, t)`), la même pour l'image, l'aperçu et la vidéo. `moteur.js` (couleurs, découpe, titre, shader), `modeles.js` (les onze), `film.js`, `affiche.js` (l'écran). Polices libres (OFL), icônes Ionicons (MIT), mp4-muxer (MIT). La qualité de l'aperçu baisse toute seule si l'appareil peine.

## La suite
- Partager : une affiche rapide avec le même moteur.
- Deck : les cartes ; l'animation pour les cartes rares.
- Autocollants : un export du personnage découpé, plus tard.
- Brancher les vraies œuvres de la Station, leurs couvertures et la galerie.

## Limites
La découpe automatique demande un fond uni. Sur un décor chargé, l'artefact propose les modèles qui gardent l'image entière.
