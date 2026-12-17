# Sons privés et gamme Hiver (1.47.0)

17 décembre 2026.

## Les sons privés (seulement sur la Station de Brichel)
- **Ce que c'est :** 12 packs de sons d'interface de jeux (format Steam Deck « Audio Loader »), 3 musiques de menu, 2 claviers enregistrés (Lavender, Cozy Candy).
- **Où sont les fichiers :** jamais dans le dépôt. Brichel importe une fois l'archive `sons-prives-station.zip` dans Paramètres › Son › Albums ; les fichiers vont sur le serveur ou sur R2, et la Station demande des liens d'écoute signés. Une autre Station n'a pas ces fichiers : ces sons y restent muets.
- **Manifeste :** `frontend/src/data/sonsPrives.json` (noms, auteurs, quel fichier pour quel moment). Outil : `tools/build_sons_prives.py`.
- **Dans les branchements :** un son privé s'écrit `p:<dossier>/<fichier>.mp3`. Un toucher sur un pack le pose sur tous les moments qu'il sait jouer.
- **Clavier :** choix de chacun dans ce navigateur (`nx-clavier`), avant celui du thème. Les thèmes Cozy ont Lavender ; le thème « bulle » est passé à Cozy Candy ; Néo a Cozy Candy. Sans le fichier, une frappe feutrée.
- **Musiques de menu :** album privé `menus-consoles` (`prive: true`), visible seulement par l'admin.
- **Droits :** sons et musiques de jeux = usage privé, jamais diffusés. Cozy Candy : permis dans l'appli, interdit en téléchargement et dans un dépôt public. Lavender : licence inconnue, à garder dans l'appli.

## Les thèmes
- **Gamme Hiver** (tableaux du domaine public, collection « hiver ») : Première neige, Crépuscule d'hiver, Clair de lune, Villes sous la neige.
- **Walter Licinio** (CC BY 4.0, collections « licinio-chaud » et « licinio-froid ») : Terres lointaines, Mondes de brume.
- **Néo** et l'habillage **Relief** (soft UI, inspiré des kits Freepik, rien repris tel quel).
- Outil des décors : `tools/build_hiver_licinio.py`. Crédits ajoutés dans `data/credits.js`.

## Arcade et Shop (idées des thèmes Steam Deck)
Reflets des jaquettes, couleur du jeu sur l'accueil, art du jeu en grand sur sa page, dates des envies.
