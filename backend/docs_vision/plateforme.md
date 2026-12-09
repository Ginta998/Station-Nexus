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

## Fait en 1.7.5 : le Voyage entre Stations
- **Décision de Brichel (9 décembre 2026)** : au lancement, pas de Marketplace, seulement les Stations. Le Voyage est le seul chemin d'une Station à l'autre pour un créateur : aller voir la Station d'un ami, ou en découvrir. Ce n'est pas un artefact : il fait partie du menu de la Station, visible par son créateur seul (le public ne le voit pas). Inès tient le guichet (l'hôtesse en uniforme ; Rei est la mécano de l'atelier). Le Marketplace viendra plus tard, quand il sera bien construit.
- **Réservé aux créateurs** : demander un visa, le passeport, les départs (celui qui possède une Station, ou l'administrateur de la plateforme).
- **Un compte = un passeport** : la collection `passeports` est commune à la plateforme (photo, couverture, matière). Les sceaux sont les visas reçus, dans toutes les Stations.
- **Le visa vise une Station** : les routes du voyageur prennent `?station=slug` (vérifiée au registre) et tout se passe dans le cloisonnement de cette Station. Le voyageur demande, attend, visite depuis n'importe quelle Station.
- **Les départs** (`/api/voyage/destinations`) : les Stations ouvertes, leur guichet, leur animation d'arrivée, et « chez toi » (sans jamais montrer les propriétaires).
- **L'hôte** : journal des visiteurs, blocage, animation d'arrivée.
- **La visite se fait dans le terminal** tant que les adresses par Station ne répondent pas (DNS en joker). Ensuite : la carte d'embarquement deviendra un billet à usage unique (deux minutes, une seule Station) qui ouvre la vraie Station visitée, à sa propre adresse, sans se reconnecter.

## Fait en 1.7.6 : le goût du voyage
- **Validé par Brichel (9 décembre 2026)** : la Station publique d'un autre créateur se visite sans visa ; le visa sert à aller plus loin. Les « Stations amies » (trois, choisies par l'artiste) donnent aux lecteurs un chemin d'une Station à l'autre, tant qu'il n'y a pas de Marketplace.
- **L'affiche au registre** : bannière (collection commune `bannieres`, réécrite en JPEG, servie à part), accroche, Stations amies, réglées par l'artiste (Voyage › Arrivées › Ton affiche).
- **Le billet d'embarquement** (collection commune `billets`) : signé avec une clé à part (jamais une session), une seule fois, deux minutes, pour une seule Station ; échangé à l'arrivée contre une session. Il attend le DNS en joker pour ouvrir la vraie Station.

## Décidé le 9 décembre 2026 : une adresse par Station, en page
- **`stationexus.store/<nom>`** (le nom personnalisé choisi par l'artiste), comme Steam (`store.steampowered.com/developer/…`) : un seul site, une seule connexion. Pas de DNS en joker à attendre.
- **Technique** : l'app lit la Station dans le chemin, le routeur garde le préfixe dans tous les liens, et parle au serveur par `/api/~<nom>/…` (images, sons, modules compris). Les mots des pages de l'app sont réservés (`RESERVES` dans `tenancy.py` et `lib/station.js`). Le sous-domaine reste possible plus tard (et le domaine de l'artiste).
- **Le Marketplace, plus tard** : sous son propre mot, la fiche d'un créateur à `stationexus.store/marketplace/<nom>` (la vitrine : affiche, œuvres en rayon, « Entrer dans sa Station »). Le jour de son ouverture, il prendra la racine ; la Station de Brichel répond déjà à `/brichel` pour que les liens partagés ne cassent pas.
- **À faire ensuite** : l'aperçu des liens partagés (l'image et le titre que montrent Instagram ou WhatsApp) est encore celui de la première Station ; il faudra que le serveur serve une page par Station pour les robots des réseaux.

## Ce qu'il reste à faire, dans l'ordre
1. **Les tâches de fond par Station** : envois programmés, rappels et nettoyages tournent aujourd'hui pour la première Station seulement.
2. **Le DNS en joker** (`*.stationexus.store`) et son certificat, chez l'hébergeur ; puis l'ouverture d'une Station depuis la tour. Plus nécessaire pour la bêta (les Stations sont en pages) ; utile plus tard pour les sous-domaines.
3. **Le passeport visible** : sur quelles Stations on est membre, abonné ou invité, depuis son compte.
4. **Les paiements par Station** : Stripe Connect (validé), voir le schéma plus bas.
5. **Les quotas de stockage** par Station, calés sur la pesée (voir plus bas).
6. **L'ouverture** : d'abord sur invitation (Tengoku Dōjō, conventions), puis plus large quand le tri est prêt (voir « L'IA et Station Nexus »).

## Le schéma économique (décidé le 8 décembre 2026, soir)

### Payer les artistes : Stripe Connect
- **Validé par Brichel.** Chaque artiste ouvre son compte de paiement depuis son Atelier (« Recevoir mes paiements ») : Stripe lui demande son identité et son IBAN dans son propre formulaire. La plateforme ne voit jamais ses papiers ni sa banque.
- **À chaque vente**, l'argent se partage tout seul : la part de l'artiste sur son compte, la commission sur celui de la plateforme.
- **Les virements** partent automatiquement vers l'artiste (par exemple chaque semaine).
- **La commission** : pas encore décidée.

### La TVA, et pourquoi elle retombe sur la plateforme
- **L'artiste auto-entrepreneur** reste tranquille : sous 37 500 € de chiffre d'affaires (41 250 € en seuil majoré) pour les services, il est en franchise de TVA. La baisse à 25 000 € prévue en 2025 a été abandonnée.
- **La plateforme, elle, est « présumée vendeuse »** des contenus numériques vendus chez elle (article 9 bis du règlement européen 282/2011, confirmé par la Cour de justice de l'Union européenne dans l'affaire OnlyFans, 2023). Pour le fisc, c'est Station Nexus qui vend au lecteur ; l'artiste vend à Station Nexus.
- **La conséquence** : tout le prix de vente compte dans le chiffre d'affaires de la plateforme, pas seulement la commission. 10 artistes à 4 000 € de ventes, c'est 40 000 € pour la plateforme : le seuil de TVA est dépassé, et le plafond de la micro-entreprise (83 600 € pour les services) vite approché.
- **Donc** : démarrer petit en micro-entreprise, puis passer en société (SASU) avec un expert-comptable dès que les ventes décollent. Stripe peut calculer la TVA du pays de chaque acheteur. À faire valider par un expert-comptable avant d'ouvrir les ventes des autres artistes.

### Le stockage
- **Pas de vidéos envoyées** : les films et bandes-annonces passent par des liens YouTube, que le lecteur sait déjà lire.
- **Les formules proposées** : Découverte 500 Mo, Artiste 2 Go, Studio 10 Go (musique, gros catalogue). Un manga de 200 pages bien compressé pèse environ 60 Mo, un album environ 100 Mo.
- **La pesée** : la tour de contrôle (onglet Données) montre ce que la Station pèse vraiment, ligne par ligne, et où elle se situe par rapport à chaque formule. Les chiffres seront recalés sur cette pesée.

### Les tâches automatiques
- Aujourd'hui, une boucle fait les rappels, les sorties programmées et le ménage pour la première Station. Il suffit qu'elle fasse le tour de toutes les Stations, une par une, dans le cloisonnement existant. Petit changement, quelques secondes la nuit même avec des centaines de Stations. Le vrai travail est de le tester, avec les tests d'isolement déjà en place.

## Ce qu'on pourra faire, une fois tout ça en place
- **Le Marketplace, plus tard** (pas au lancement) : la bibliothèque façon Steam, les artistes qu'on suit, avec leurs nouveautés visibles.
- **Le Voyage entre Stations** (fait en 1.7.5, Inès au guichet) : la suite, c'est le goût du voyage dès le terminal (les affiches des destinations, avec leur bannière ; banc d'essai en cours) et le billet qui ouvre la vraie Station visitée.
- **La lecture des planches** (faite en 1.7.4) : l'artiste envoie le PDF, le CBZ ou les images d'un chapitre ; mangas de droite à gauche, BD de gauche à droite, webtoons en défilement, double page sur grand écran.
- **Les ventes croisées** : un lecteur d'une Station découvre les œuvres d'une autre, et l'artiste qui l'a amené peut toucher une part (à décider).
- **Un seul compte, un seul passeport** : abonnements, achats et visas réunis, quelle que soit la Station.
- **Les collaborations payées** : une œuvre créée à plusieurs partage automatiquement ses ventes entre ses auteurs (Stripe Connect le permet).
- **L'ouverture par vagues** : sur invitation d'abord (Tengoku Dōjō, conventions), puis plus largement.

## Ce que ça change pour le Voyage
- Le spatioport cherche dans le registre central, et la destination affiche le thème par défaut et le nom de la Station.
- Un visa est délivré par une Station à un compte : il marche dès qu'on arrive, sans recréer de compte.
- Inès reconnaît le voyageur partout, parce que la mémoire de l'Équipe suit le compte (déjà au terminal : elle salue les habitués).

## Le stockage local et le chiffrement (décidés le même jour)
- Au choix de l'artiste : « Mon Atelier reste sur cet appareil » pour le travail en cours, avec une sauvegarde en fichier.
- Le chiffrement de bout en bout, réglé dans Sécurité : les données en ligne chiffrées avec une clé que seul l'artiste possède.
- Ce qui est publié, vendu ou partagé (visas, table commune) reste en ligne.
