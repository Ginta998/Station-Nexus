# Décors réservés

Ces décors sont utilisables dans la Station, mais leur licence interdit de redistribuer les fichiers.
Ils ne vont donc jamais dans le dépôt public : seul ce README y est.

- Les images restent sur la machine qui construit le site. `tools/publier_site.py` les retire de la version envoyée (la branche `site` est publique) et prépare `images-reservees.zip`, à déposer dans la tour de contrôle ; le serveur les sert par `/api/prives`.
- La liste est dans `prives.json` (ignoré par git), lue par `lib/decors.js`.
- Si le dossier est vide, les modèles qui en dépendent sont simplement masqués.

Packs : Personal Rooms Pack 1 (Potat0Master), Magical School (Lornn). (Le Classroom de SakuraSprites est écarté : ses fonds sont faits avec l'aide de l'IA.)
