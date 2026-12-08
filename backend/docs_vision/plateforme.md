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
1. **Les tâches de fond par Station** : envois programmés, rappels et nettoyages tournent aujourd'hui pour la première Station seulement.
2. **Le DNS en joker** (`*.stationexus.store`) et son certificat, chez l'hébergeur ; puis l'ouverture d'une Station depuis la tour.
3. **Le passeport visible** : sur quelles Stations on est membre, abonné ou invité, depuis son compte.
4. **Les paiements par Station** : chaque artiste reçoit ce qui lui revient (Stripe Connect ou équivalent), la plateforme prend sa part.
5. **Les quotas de stockage** par Station.
6. **L'ouverture** : d'abord sur invitation (Tengoku Dōjō, conventions), puis plus large quand le tri est prêt (voir « L'IA et Station Nexus »).

## Ce que ça change pour le Voyage
- Le spatioport cherche dans le registre central, et la destination affiche le thème par défaut et le nom de la Station.
- Un visa est délivré par une Station à un compte : il marche dès qu'on arrive, sans recréer de compte.
- Inès et Rei reconnaissent le voyageur partout, parce que la mémoire de l'Équipe suit le compte.

## Le stockage local et le chiffrement (décidés le même jour)
- Au choix de l'artiste : « Mon Atelier reste sur cet appareil » pour le travail en cours, avec une sauvegarde en fichier.
- Le chiffrement de bout en bout, réglé dans Sécurité : les données en ligne chiffrées avec une clé que seul l'artiste possède.
- Ce qui est publié, vendu ou partagé (visas, table commune) reste en ligne.
