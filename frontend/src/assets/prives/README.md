# Ressources réservées

Packs achetés par Brichel : leur licence interdit de redistribuer les fichiers. Ils ne vont jamais dans le dépôt public : seul ce README y est.

- `sorts.webp` : icônes de sorts (Skill Icon Pack Wenrexa #1 et #2), planche de 10 colonnes.
- `cristaux.webp` : cristaux (AssetsUIResourceIcons Crystal, Wenrexa).
- `cartes.webp` : cartes (Pixel Fantasy Playing Cards).
- `planche-*.webp`, `pions.webp` : seize planches et six jeux de pions (Wenrexa Chess Board), faits par `tools/jeux/planches.py`.
- `glare-*.webp` : lueurs (GlareFlare) ; `glare-etoile` et `glare-trainee` servent aux splashs NX.
- `squelette.bin` : le squelette du Mannequin (Full Human Skeleton), allégé et découpé en 15 parties.
- `index.json` : la grille de chaque planche.

Lu par `lib/prives.js`, qui les expose aux artefacts (`window.NX_PRIVES`). Si le dossier est vide, chaque artefact garde son dessin à lui.
Aucun de ces packs n'est fait avec l'IA (vérifié le 21 décembre).
