# Musique de la Station (albums)

Les fichiers audio ne vont **jamais** dans GitHub. Le code ne contient que la liste des albums
(`frontend/src/data/albums.json` : titres, durées, crédits, thèmes liés) et leurs pochettes.

## Où vivent les fichiers

Le serveur choisit tout seul :

1. **Cloudflare R2**, si les quatre variables ci-dessous sont réglées dans Emergent.
   L'espace reste **privé** : le serveur signe des liens d'écoute de 3 heures (`POST /api/music/urls`).
2. **Sinon, le stockage d'objets d'Emergent** (comme les vidéos). Le serveur diffuse lui-même les morceaux
   (`GET /api/music/file/<album>/<morceau>.mp3`, lecture par morceaux).

| Variable | Valeur |
| --- | --- |
| `R2_ACCOUNT_ID` | `a540521a931b536bb7f3e00403001376` |
| `R2_BUCKET` | `stationexus` |
| `R2_ACCESS_KEY_ID` | la clé créée dans Cloudflare (R2 › Manage API tokens › Object Read & Write, limitée à `stationexus`) |
| `R2_SECRET_ACCESS_KEY` | le secret de cette clé (affiché une seule fois) |
| `R2_PREFIX` | facultatif, `musique/` par défaut |

`boto3` est déjà dans `backend/requirements.txt`. Après avoir réglé les variables : republier le serveur.
Vérifier : `GET /api/music/status` doit répondre `"r2": true`.

## Importer les albums

Paramètres › Son › Albums (admin) : glisser des dossiers, des zips ou des MP3.
La Station reconnaît chaque morceau (archives préparées `musique-<album>.zip`, ou packs d'origine) et l'envoie
à l'endroit actif (R2 ou serveur). Les morceaux déjà présents sont sautés ; « Tout remplacer » les renvoie.

Avec R2, on peut aussi déposer les dossiers directement dans l'espace, sous `musique/`
(ex. `musique/cosmos/01-abandoned-outpost.mp3`).

## Préparer de nouveaux albums

`tools/build_albums.py` (tri, conversion MP3 128 kbps, manifeste) et `tools/build_covers.py` (pochettes).
Pour ajouter un album : l'ajouter à la liste `ALBUMS` du script, relancer, copier `albums.json` dans
`frontend/src/data/`, refaire les pochettes, importer les fichiers.

## Licences

AlkaKrab : usage commercial permis, **pas de redistribution des fichiers** (d'où : jamais dans GitHub, écoute en flux).
Purrple Cat : crédit « Purrple Cat ». Towball : CC BY. Helton Yan (Weather Elements) : CC BY 4.0.
Tous sont crédités dans Paramètres › Son › Crédits.
