# Héberger toutes les Stations — le plan

Décision de Brichel (8 décembre 2026) : une seule plateforme qui héberge toutes les Stations, comme Steam héberge toutes les pages de jeux. Un compte unique sert de passeport partout.

## Où on en est
Aujourd'hui, le code est fait pour **une** Station : une base de données, un réglage du site (`settings`), un admin (l'artiste), et toutes les collections (œuvres, Atelier, journal, membres…) appartiennent à cette Station.

**Déjà fait (1.7.1)**
- **Le registre des Stations** (`backend/stations.py`, collection `stations`) : une fiche publique par Station (nom, artiste, thème par défaut, couleurs, emblème, accroche, genres). Recherche publique `GET /api/stations?q=` ; fiche `GET /api/stations/{slug}`. Rien de privé n'y entre.
- Cette Station peut s'y inscrire (`PUT /api/admin/stations/ici`), et cinq Stations d'essai servent au banc d'essai du Voyage.
- Le Voyage (visas, niveaux, endroits masqués) est écrit pour qu'un visa vise une Station précise : il suffira d'y ajouter l'identifiant de la Station hôte.

## Fait en 1.7.2 : le cloisonnement
- **La Station de chaque requête** vient de son adresse (`mira-okonkwo.stationexus.store`) ; une Station inconnue ou fermée ne répond pas. La première Station (`brichel`) répond aussi à toutes les autres adresses, comme avant.
- **La base cloisonnée** (`backend/tenancy.py`) : chaque collection propre à une Station ne voit que ses documents (filtres, insertions, agrégations, identifiants fixes préfixés). Aucune route n'a à y penser. Communes à toute la plateforme : comptes, registre, défense, licences, documents de la Vision.
- **La migration** rattache au démarrage les données d'avant à la Station `brichel`, sans rien effacer, et recommence sans risque à chaque démarrage.
- **Les rôles par Station** : « admin » veut dire propriétaire de la Station où l'on est (inscrit au registre) ; « plateforme » désigne l'administrateur de toutes. La tour de contrôle, la défense, les licences, le registre et les documents sont réservés à la plateforme. L'admin de la plateforme n'écrit pas chez un artiste à sa place.
- **Les fichiers** d'une Station autre que la première sont rangés sous `stations/<slug>/` dans le stockage.
- **Ouvrir une Station** : `POST /api/admin/stations` (fiche + adresses des propriétaires, qui doivent avoir un compte).
- **Les tests de fuite** : 16 attaques simulées entre deux Stations (lecture, écriture, rôles, tour, configuration d'Atelier, Station inconnue).

## Ce qu'il reste à faire, dans l'ordre
1. ~~**L'identifiant de Station partout.**~~ Fait (voir plus haut). Reste : les tâches de fond (envois programmés, rappels) tournent pour la première Station seulement ; il faudra les faire passer sur chaque Station.
0. **L'identifiant de Station partout.** Chaque document des collections propres à une Station reçoit un champ `station` (œuvres, Atelier, journal, réglages, membres, visas, notes, quêtes de l'Équipe côté serveur…). Une migration l'ajoute aux données de la première Station (Brichel), sans rien perdre. Chaque requête filtre sur la Station courante, dans une seule fonction partagée, pour qu'aucune route ne l'oublie.
2. ~~**Trouver la Station courante.**~~ Fait côté serveur. Reste : le DNS en joker (`*.stationexus.store`) et le certificat, chez l'hébergeur.
0. **Trouver la Station courante.** Par l'adresse : `brichel.stationexus.store` (sous-domaine) ou `stationexus.store/s/brichel`. Le serveur en déduit `station` à chaque appel, avant tout le reste.
3. **Les comptes deviennent communs.** Fait pour les comptes et les rôles. Reste : le passeport visible (sur quelles Stations on est membre, abonné, invité).
0. **Les comptes deviennent communs.** Un compte = un passeport, valable dans toutes les Stations. Les rôles deviennent par Station : propriétaire, invité (visa), membre (abonné). L'admin de la plateforme (Brichel) reste à part, avec la tour de contrôle.
4. **Les paiements par Station** : chaque artiste reçoit ce qui lui revient (Stripe Connect ou équivalent), la plateforme prend sa part.
5. **Le stockage des fichiers par Station** : un préfixe par Station dans le stockage (R2), et des quotas.
6. **La sécurité** : l'outil d'attaque simulée (`tools/securite/attaque.py`) gagne une batterie « fuite entre Stations » : un artiste ne doit jamais lire, même par erreur, l'Atelier ou les données d'un autre sans visa.
7. **L'ouverture** : d'abord sur invitation (Tengoku Dōjō, conventions), puis plus large quand le tri est prêt (voir « L'IA et Station Nexus »).

## Ce que ça change pour le Voyage
- Le spatioport cherche dans le registre central, et la destination affiche le thème par défaut et le nom de la Station.
- Un visa est délivré par une Station à un compte : il marche dès qu'on arrive, sans recréer de compte.
- Inès et Rei reconnaissent le voyageur partout, parce que la mémoire de l'Équipe suit le compte.

## Le stockage local et le chiffrement (décidés le même jour)
- Au choix de l'artiste : « Mon Atelier reste sur cet appareil » pour le travail en cours, avec une sauvegarde en fichier.
- Le chiffrement de bout en bout, réglé dans Sécurité : les données en ligne chiffrées avec une clé que seul l'artiste possède.
- Ce qui est publié, vendu ou partagé (visas, table commune) reste en ligne.
