# Affiche, l'artefact (prototype, 23 décembre)

Demande de Brichel : faire des affiches qui claquent pour ses œuvres, en vertical, en 16/9 et ainsi de suite, sans IA, avec la vidéo.

## Le parcours
L'œuvre, le modèle, le style, puis l'affiche. Régler se fait à part : Texte, Image, Couleur, Vie. On change de format sur l'affiche finie, et elle se recompose.

## Les dix modèles
Le signe, Le titre géant, Les rayons, Les échos, L'épure, Les volets, La sérigraphie, Le livre, L'image entière, La lame. Un modèle n'apparaît que s'il marche avec l'image : personnage découpé, image entière, ou aucun visuel (cinq modèles marchent avec le titre seul).

## Les huit styles
D'origine (la couleur de l'image), Nuit, Papier, Rouge, Neige, Soleil, Fête, Printemps. Un style règle le fond, la police et ce qui passe dans l'air.

## Enregistrer
Image (JPEG), vidéo avec entrée, vidéo en boucle : 8 secondes, 30 images par seconde, fabriquées sur l'appareil. La boucle n'a pas de couture : tout y tourne un nombre entier de fois.

## Technique
Une affiche est une fonction du temps (`peindre(x, W, H, S, t)`), la même pour l'image, l'aperçu et la vidéo. Le personnage respire grâce à un petit shader : ses bords flottent, son corps non. Encodage par WebCodecs, sinon par enregistrement direct. Polices libres (OFL), icônes Ionicons (MIT), mp4-muxer (MIT).

## La suite
- Partager : une affiche rapide avec le même moteur.
- Deck : les cartes ; l'animation pour les cartes rares.
- Autocollants : un export du personnage découpé, plus tard.
- Brancher les vraies œuvres de la Station, leurs couvertures et la galerie.

## Limites
La découpe automatique demande un fond uni. Sur un décor chargé, l'artefact propose les modèles qui gardent l'image entière.
