# Sécurité de la Station — règles pour l'agent (Emergent ou autre)

> À lire **avant toute modification du backend, de la connexion, de la lecture des œuvres ou des médias.**
> Ce fichier dit **où** sont les défenses et **ce qu'il ne faut jamais casser**. Il ne décrit volontairement pas le détail
> des pièges (adresses, seuils) : c'est dans le code, et ça ne se recopie nulle part ailleurs (pas dans un message, pas dans un doc).

## Où vit la sécurité (backend)

| Fichier | Rôle |
|---|---|
| `backend/server.py` | `require_admin`, `rate_limit`, `_client_ip`, contrôles d'accès des œuvres (payant, 18+, mineurs), `_filigrane`, liens éphémères des films (`/creations/{id}/video/link`, paramètre `l`), validateur `_no_team_portrait`. |
| `backend/sentinelle.py` | La Sentinelle (Sayuri) : adresses pièges notées avec un niveau (Curieux / Fouille / Attaque) ; **quarantaine automatique seulement au niveau Attaque ou pour une énumération de routes**, levée uniquement par l'admin ; alerte rouge (`defense_alertes`) ; message de déblocage `/api/quarantaine/message` (gardé par Punk). |
| `backend/garde.py` | Punk, la garde anti-robot : preuve de travail signée, difficulté qui monte pour une adresse qui réclame trop de défis, champ piège. |
| `backend/remparts.py` | En-têtes du navigateur, détection d'aspiration, journal des actions admin et des connexions, double clé (TOTP + codes de secours, alerte nouvel appareil), signature des liens éphémères, filigrane invisible. |
| `backend/tour.py` | Tour de contrôle (admin) : tableau de bord, comptes, suppression totale **avec délai de grâce de 7 jours**. |
| `tools/securite/attaque.py` | La passe d'attaque (base simulée, aucune donnée réelle). **Doit rester à 100 %.** |

Côté frontend : `components/atelier/SecuriteView.js` (page Sécurité), `components/atelier/SecuriteOutils.js` (double clé, journal, filigrane),
`pages/TourControle.js` (la tour), `components/DoubleCle.js` (code demandé à la connexion), `lib/useVideoLink.js` (films par lien éphémère),
`lib/defense.js` (signature), `craco.config.js` (pas de source maps en production).

## Ce qu'il ne faut jamais faire

1. **Ne jamais retirer ni contourner** un middleware de `sentinelle.py` ou `remparts.py`, ni `require_admin` sur une route d'administration.
2. **Blocage automatique limité aux vraies attaques** (niveau Attaque, énumération, ou trois mauvaises réponses à la question de secours) : quarantaine jusqu'à décision de l'admin, jamais levée seule. Un curieux n'est jamais bloqué automatiquement. Ne pas élargir ce blocage, ne pas le retirer.
2 bis. **Question de secours** (`backend/remparts.py`) : réponse jamais en clair (PBKDF2 salé, champ `users.secours`, exclu de la sauvegarde) ; posée à une connexion suspecte (nouvel appareil, 3 échecs dans l'heure, adresse repérée) ; 3 erreurs = `users.quarantaine` + adresse en quarantaine. L'admin (double clé) n'est pas concerné.
3. **Ne jamais remettre un jeton de compte dans une adresse** (`?t=...`) pour les nouveaux lecteurs vidéo : utiliser `/video/link` (lien signé, expirant).
4. **Ne jamais renvoyer** `password_hash`, `totp_secret`, `totp_backup`, `totp_pending`, `verify_token` dans une réponse.
5. **Ne jamais donner le jeton de connexion** à un compte qui a la double clé tant que le code n'est pas vérifié (`/auth/2fa/verify`).
6. **Ne jamais servir d'œuvre 18+ à un compte mineur**, même partiellement (texte, film, lien).
7. **Ne jamais retirer le filigrane** des textes servis aux lecteurs (`_filigrane`) : il ne change rien à l'affichage.
8. **Ne jamais raccourcir** le délai de grâce de la suppression totale, ni retirer la vérification du nom, de la phrase et de la double clé.
9. **Ne jamais écrire une clé ou un secret** dans le code, un doc, un commit ou un message : tout passe par les variables d'environnement.
10. **Ne jamais réactiver les source maps** en production.

## Variables d'environnement utiles (valeurs jamais dans le dépôt)

`JWT_SECRET` (signe aussi les liens éphémères, les tickets de double clé et les codes de secours : le changer déconnecte tout le monde et invalide les liens),
`CORS_ORIGINS`, `MONGO_URL`, `DB_NAME`, les clés du stockage (R2) et des e-mails. `STEAMGRIDDB_API_KEY` reste dans l'environnement.

## Collections MongoDB liées à la sécurité

`defense_hits`, `defense_blocks`, `defense_alertes` (Sentinelle) · `admin_journal`, `admin_devices` (journal, appareils) · `filigranes` (codes du filigrane → lecteur)
· `station_nuke` (suppression programmée). Champs de `users` : `totp_on`, `totp_secret`, `totp_backup`, `totp_last`, `totp_pending`.

## Avant de dire « c'est fini »

```
pip install mongomock-motor
python3 tools/securite/attaque.py      # doit afficher N / N
```
Si un test échoue après ta modification, **c'est ta modification qu'il faut corriger**, pas le test.
Ajouter un test dans `attaque.py` pour toute nouvelle route sensible (admin, paiement, contenu réservé).
