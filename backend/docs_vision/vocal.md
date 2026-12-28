# Le vocal (28 décembre)

**Décidé par Brichel le 28 décembre, 09:03**
- On garde pour l'instant la main donnée et la seconde souris. La balade libre dans l'Atelier d'un autre attend (l'image est faite, rien n'est construit).
- Le vocal, à deux ou en groupe, commence sans Cloudflare (sans relais).

**Comment ça marche**
- Un téléphone à côté des visages, dans la barre du haut de l'Atelier. On touche, les autres présents voient « Brichel t'appelle en vocal » et touchent « Rejoindre ».
- Pendant l'appel : le micro et raccrocher. Le visage de celui qui parle s'éclaire. Si on quitte l'Atelier, une petite barre suit en bas à gauche.
- Jusqu'à huit personnes. Un visa « Une seule œuvre » n'y a pas droit.
- Le micro ne s'ouvre jamais tout seul. Un visa retiré coupe la voix tout de suite.
- La voix va directement d'un appareil à l'autre. Rien n'est enregistré, rien ne passe par la Station. Pour se trouver, les appareils demandent leur adresse à un serveur public de Cloudflare, sans compte ni clé. En contact direct, les appareils connaissent l'adresse internet l'un de l'autre.

**Si une voix ne passe pas**
- La Station le dit au bout d'une trentaine de secondes. En Wi-Fi, ça passe le plus souvent.
- Le relais est déjà prévu : créer une clé TURN chez Cloudflare, puis mettre TURN_KEY_ID et TURN_KEY_TOKEN dans Emergent, jamais ailleurs. Rien d'autre à refaire.

**Testé** : 2, 3 et 4 personnes avec un micro d'essai, la voix mesurée à l'arrivée. Pas encore testé : de vrais téléphones, l'écho, la 4G, l'iPhone.

**Fichiers** : backend/salle.py, frontend/src/components/compagnie/moteurVocal.js et Vocal.js ; essais tools/ensemble/vocal.py, vocal2.py, vocal3.py (https.py devant le banc).
