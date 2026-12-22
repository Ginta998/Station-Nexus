# Ressources réservées

Packs achetés par Brichel : leur licence interdit de redistribuer les fichiers. Ils sont dans le dépôt depuis le 22 décembre (décision de Brichel : la version construite par Emergent en a besoin) ; le dépôt doit passer en privé.

- `sorts.webp` : icônes de sorts (Skill Icon Pack Wenrexa #1 et #2), planche de 10 colonnes.
- `cristaux.webp` : cristaux (AssetsUIResourceIcons Crystal, Wenrexa).
- `cartes.webp` : cartes (Pixel Fantasy Playing Cards).
- `planche-*.webp`, `pions.webp` : seize planches et six jeux de pions (Wenrexa Chess Board), faits par `tools/jeux/planches.py`.
- `armee-*.webp` : trente-deux armées d'échecs (Chess Piece Mega Pack, Out of Tokens Studio), 6 colonnes (roi, dame, fou, cavalier, tour, pion) sur 2 lignes (blancs, noirs), faites par `tools/jeux/armees.py`. Les croix des rois sont remplacées par un losange.
- `couv-echecs.webp`, `couv-echecs-large.webp` (la couverture du jeu) et `affiche-tournoi.webp` (le mode Tournoi) : assemblées par `tools/jeux/couverture_echecs.py`.
- `glare-*.webp` : lueurs (GlareFlare) ; `glare-etoile` et `glare-trainee` servent aux splashs NX.
- `squelette.bin` : le squelette du Mannequin (Full Human Skeleton), allégé et découpé en 15 parties.
- `index.json` : la grille de chaque planche.

Lu par `lib/prives.js`, qui les expose aux artefacts (`window.NX_PRIVES`). Si le dossier est vide, chaque artefact garde son dessin à lui.
Aucun de ces packs n'est fait avec l'IA (vérifié le 21 décembre), sauf les armées d'échecs : leur auteur l'annonce, et Brichel les a acceptées pour ce jeu seulement (22 décembre).

Dans la version en ligne, ces fichiers partent avec l'interface sur la branche `site` (décision de Brichel, 22 décembre ; le dépôt doit passer en privé). `tools/publier_site.py --sans-reservees` les retire et les fait servir par `/api/prives` à la place.
