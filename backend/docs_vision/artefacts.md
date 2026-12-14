# Station Nexus — Artefacts : le tri

Mis à jour le 8 décembre 2026 (après-midi), avec les règles de Brichel :
- **Fonction de base** = **vendre** et **lire / regarder / écouter** ce qu'on a acheté. Publier une œuvre (livre, BD, film, série, album…), son prix, son lancement, sa bibliothèque. Rien d'autre.
- **Tout le reste est un artefact** : un outil qu'on installe depuis le Nexus Shop.
- **Salon** et **Bureau** ne sont pas des artefacts : ce sont des **assemblages** de plusieurs artefacts (le Salon réunit Radio, Cinéma, Vidéothèque…, le Bureau réunit Focus, Cockpit…).
- Un artefact n'a pas de décor propre : il **suit le thème de la Station**. Chacun a sa fiche, son artefact de préparation testé et un vrai essai à part.
- **Nouveau (8 décembre, midi)** : les essais ne prennent plus le style du Nexus Shop. Ils seront intégrés à l'Atelier ou à la Station, donc ils suivent les sept thèmes de la Station (Ville néon, Lanterne, Grand Large, Akatsuki, Cozy, Holo, Hotaru) avec un décor vivant, et doivent être beaucoup plus beaux et immersifs. Chaque essai v2 a un sélecteur de thème en bas à gauche pour le vérifier.

## Dans le Nexus Shop (1.14.0, 10 décembre 2026)
Décision de Brichel : les artefacts arrivés à maturité vont tous dans le Nexus Shop, prêts à être installés et expliqués.
- **Chaque fiche** : Élise (qui l'a fabriqué) et Rei (qui l'installe) l'expliquent ; on voit ce que c'est (**un artefact**, **une façon de voir** comme Galerie ou Avant / après, ou **une mise à jour** d'un artefact, comme les calques du Carnet) et **où il vit** (Atelier, Station, les deux).
- **Installables** : tous ceux d'avant, plus **Comptes** et **Simulateur**. Ce sont des modules en page à part (`public/modules/<id>`), branchés sur la Station par `public/modules/_nx/pont.js` : ils prennent le thème (couleurs, polices, rayon, clair ou sombre), sans fond à eux ni chrome d'essai, et gardent leurs données sur le serveur (`/api/atelier/modules-data/<id>`, le créateur seul, 300 ko).
- **Tous installables depuis la 1.15.0** : Commandes et services, Stand, Sorties, Dossier de presse, Kit de promotion, Candidatures, Podcasts, Galerie, Avant / après, Gribouille du jour, Détente à plusieurs. Le pont garde leur état (listes, réglages) et leur donne les vraies œuvres de la Station ; à la première ouverture, des exemples montrent comment ça marche. Ils vivent dans l'Atelier ; ce que voit le public sur la Station arrive ensuite. La mise à jour du Carnet (calques et storyboard) suit en 1.16.0.
- **Les cinématiques** sont dans la tour (Vision › Les cinématiques), sans rien de privé.
- **L'état** : dans Shop › Gérer, l'admin met un artefact en maintenance ou le rend indisponible, avec un mot pour le public. On ne peut plus l'installer ; dans l'Atelier, sa page montre Rei et ce mot, les données restent à l'abri.
- **Le registre des mises à jour** : chaque artefact a le sien (version, date, une phrase), celui livré avec le Shop plus ce que l'admin ajoute. Tout le monde le voit sur la fiche.
- **L'intégration au thème** reste la règle : pas de fond à part (comme l'ancienne Arcade), lisible, propre, Nexus.

## Fonctions de base (pas des artefacts)
- Publier et vendre toute œuvre : livres, BD, films, séries, **albums** (numérique, CD, vinyle, avec bonus acheteurs et code de déblocage), précommandes.
- Lire, regarder, écouter : le lecteur livre / VHS / vinyle, la lecture manga/BD case par case, la bibliothèque de l'acheteur.
- Licences et droits d'auteur, téléchargement EPUB/PDF au choix de l'artiste, paroles et sous-titres des œuvres vendues.

## Artefacts déjà construits
Depuis la 1.3.7, ce sont de vrais artefacts : ils s'installent et se retirent depuis le Nexus Shop, et les Stations existantes les gardent installés. Quand un artefact est installé, Élise le confie à Rei, qui l'annonce dans l'Atelier et propose de l'essayer.
- **Manuscrit** (Écriture, 1.4.0). Lot 1 et encadrés « À retenir » faits. En 1.5.2 :
  - livre 3D à l'échelle ;
  - images PNG (3D, 1re, 4e, à plat, couverture d'ebook 1600 × 2560) ;
  - « Prêt pour l'imprimeur » (KDP, IngramSpark, France).
- **Alexandrie** (Détente) : bibliothèque de connaissances ; l'œuvre du jour s'y fusionne.
- **Carnet** (Image) : en place.
- **Réseau narratif**, **Templates** (Écriture), **Radio** (Musique), **Cinéma**, **Vidéothèque YouTube**, **Émulateur** (Détente), **Newsletter**, **Chiffres** (Public), **Drive**, **Inbox**, **Cockpit**, **Vision**, **Focus** (Organisation).
- **Comptes** et **Simulateur** (Organisation, 1.14.0).

## Essais v2 (8 décembre, après-midi) — suivent le thème, à valider
Chaque essai est testé sur téléphone et ordinateur et dans plusieurs thèmes. Rien n'y est gardé. Les affiches de démonstration sont celles des œuvres de Brichel ; aucune image générée.

- **Commandes et services** (Vente) — https://claude.ai/artifact/KXSCvJHHfhfxNBn1guoxdA — refait parce qu'il était « trop moche et pas clair ». Deux vues :
  - « Ce que voit ton client » : la bannière de l'artiste, les offres avec leurs places, une demande en 4 étapes, le paiement gardé jusqu'à la livraison, et le suivi avec croquis en filigrane et messages ;
  - « Ton tableau de bord » : « À faire maintenant », un tableau en 4 colonnes et tes offres à ouvrir ou fermer.
- **Comptes** (Organisation) — https://claude.ai/artifact/XCHhd6doAuhF4fC661RJrt — installable depuis la 1.14.0 :
  - la prochaine échéance en grand ;
  - **l'almanach Urssaf de 2026 à 2030**, mensuel ou trimestriel, reporté au jour ouvré (week-ends et jours fériés calculés, Pâques compris) ;
  - l'exception connue du 31 octobre 2026, non reportée selon l'Urssaf ;
  - la CFE au 15 décembre ;
  - les encaissements et les seuils.
- **Sorties** (Public) — https://claude.ai/artifact/VC68vjZm2hXG2gDJmpKxUo :
  - « Ce que voit ton public » : l'affiche en grand avec compte à rebours, l'avance des soutiens, une salle de cinéma qui se remplit (sièges, réactions) et un lever de rideau ;
  - « Ton planning » : tes œuvres, un calendrier (sorties et avances des soutiens), « Programmer », le rythme conseillé et la porte de la Station.
- **Stand** (Vente) — https://claude.ai/artifact/6y3ur14x6ZQ1VSeECXpJSQ :
  - le badge d'exposant et l'objectif du jour ;
  - des tuiles-affiches, le ticket de caisse, les lots ;
  - le rendu de monnaie en billets et pièces, un QR.
  - **SumUp, simulé** : le montant part sur le lecteur, et les ventes faites dans l'appli SumUp sont « à ranger » pour que le stock reste juste.
  - Le stock, « À prévoir pour la suite » (ce qu'il faut réimprimer), le comptage du soir avec les écarts.
  - **Le bilan du salon** : frais de table, transport, repas ; commission de 1,75 % (tarif SumUp France à l'usage).
- **Galerie** (Image) — https://claude.ai/artifact/NM66vUjZyqLvfETNSaMq7u :
  - **une vraie salle en 3D** où l'on marche, avec la lumière sur chaque œuvre, les cartels et une visite guidée (la caméra marche seule) ;
  - la loupe protégée (canevas, filigrane, pas de fichier) ;
  - l'accrochage : ambiance nuit, musée ou béton, cadres, ordre de la visite, cartels.
  - Rien d'inventé sur les œuvres (année, technique et dimensions restent à remplir).
- **Dossier de presse** (Public) — https://claude.ai/artifact/5KcCWdWWziL8EYxmh8E9kk :
  - **huit mises en page**, avec de vraies miniatures : Éditorial, Affiche, Manga, Cinéma, Suisse, Carnet, Ta Station (suit le thème), Fanzine ;
  - trois pages A4 ;
  - la liste de ce qu'attend chaque destinataire.
- **Candidatures** (Organisation) — https://claude.ai/artifact/XStdvooTqHgqmbBPif9xsS :
  - l'enveloppe de la prochaine échéance ;
  - le ruban des trois prochains mois ;
  - un tableau en 4 colonnes et l'anneau des pièces ;
  - un mot pour les refus et pour les acceptations.
  - Exemples fictifs.
- **Voyage** (Marketplace) — https://claude.ai/artifact/UreLKg3gvrXUBoqPQgCj7S :
  - deux portes : **une Station inconnue** (au hasard, qui favorise les petites) ou **chez un ami** (qui est en ligne, ce qui est nouveau) ;
  - un tunnel d'étoiles avec Mina au micro ;
  - l'arrivée, le livre d'or, le passeport à tampons.
- **Salon** (Public) — https://claude.ai/artifact/ToHLF4PVendxWidaTXy96q — **parti du salon existant de l'app** :
  - les mêmes fonctions : salles, épinglé, réactions, sondages, images, messages privés, modération ;
  - dans un vrai lieu : la salle prend l'affiche de l'œuvre, l'artiste a un badge doré, les soutiens ont un badge ;
  - spoilers, réponses, « … écrit », mode lent, mots masqués, liste de qui est là.
- **Podcasts** (Station) — https://claude.ai/artifact/1C3YFnaTZgarJERArkzLVJ :
  - le studio « À l'antenne » (onde, chapitres, vitesse, minuterie de sommeil) ;
  - le podcast de l'artiste d'abord ;
  - **une bibliothèque en trois rayons selon la licence** (voir plus bas).
- **Carte du Nexus** (remplace le Cartographe) — https://claude.ai/artifact/PKuP9B3inprTXcKhH1a873 :
  - le plan des lieux (Marketplace, ta Station, l'Atelier, le Nexus Shop, la tour de contrôle, Alexandrie, les Soutes fermées), avec qui y vit et ce qu'on y fait ;
  - les parcours « Je visite » et « Je crée » ;
  - **ta carte** : les lieux visités s'allument.

### La bibliothèque de podcasts
- **Libres** (la Station peut héberger et citer un extrait) :
  - Libre à vous ! (April, licences libres, à vérifier par émission) ;
  - RdGP (CC BY-SA 4.0) ;
  - Projets Libres (à confirmer).
- **Partage non commercial** : ARTE Radio (Creative Commons historiquement BY-NC-ND, à vérifier). On l'écoute et on le partage, on ne le vend pas, on ne le coupe pas.
- **Depuis leur flux** (tous droits réservés) : France Culture, France Inter. On les lit depuis leur RSS public, sur leurs serveurs, sans les copier ni les mettre derrière un paiement.
- La licence de chaque émission se vérifie avant de l'ajouter.

## En pause
- **Quiz de l'univers** — https://claude.ai/artifact/McehxYCoGMtHuPneLA2imi : pas pour l'instant.

## Essais v1 restants (style Nexus Shop)
- **Kit de promotion** — https://claude.ai/artifact/KqDKLi13UL1W4by2DKScLV
- **Gribouille du jour** — https://claude.ai/artifact/VquvmrsvaKCuS4Lw8mJdeH
- **Avant / après** — https://claude.ai/artifact/Mxhue1kTXdbZyPjeAZGxMD
- **Détente à plusieurs** — https://claude.ai/artifact/Xc4qCJb7quFBntemV6J7MV

## Manuscrit : la suite (lot 3)
- Fiches à portée : un personnage ou un lieu cité s'ouvre en marge (avec le Réseau narratif) ; notes en marge.
- Versions d'une scène et comparaison.
- Export EPUB, Word, et « Publier dans ma Station » (fonction de base).
- Les Templates du roman intégrés.

## Assemblages
- **Salon** : Radio + Cinéma + Vidéothèque YouTube + Salon de discussion (+ Émulateur, + Détente à plusieurs, + Podcasts).
- **Bureau** : Focus + Cockpit + Comptes (+ Candidatures).
- **Boutique** : Commandes et services + Stand + Sorties.
- Les assemblages sont aussi la base des **configurations** proposées à la création d'une Station (BD, roman, musique…).

## Ordre proposé pour l'intégration
1. Valider les essais v2 (retours de Brichel).
2. Commandes, Stand (SumUp : API Cloud pour le lecteur, historique des transactions par OAuth), Comptes (fait en 1.14.0, avec le Simulateur). Commandes et Stand demandent le vrai paiement et les vrais encaissements.
3. Sorties, puis le Salon refait (dans le Chat existant).
4. Galerie, Dossier de presse, Candidatures.
5. Voyage (Marketplace), Podcasts, Carte du Nexus.
6. Kit de promotion, Gribouille du jour, Avant / après, Détente à plusieurs (à repasser en v2).

## État au 10 décembre 2026 (1.16.0)
- Dans la Station et installables depuis le Nexus Shop : Comptes, Simulateur, Candidatures, Commandes et services, Stand, Sorties, Dossier de presse, Kit de promotion, Podcasts, Galerie, Avant / après, Gribouille du jour, Détente à plusieurs, et la mise à jour du Carnet (calques et storyboard, offerte, page Storyboard dans le groupe Carnets).
- Chaque artefact s'essaie depuis sa fiche du Shop avant l'installation : l'essai prend les couleurs du Shop, ne garde rien, et propose Fermer ou Installer.
- Données : une boîte par artefact et par Station sur le serveur (300 Ko ; 4 Mo pour le storyboard, qui garde des dessins).
- Un artefact privé, « Ma Station · essai », rejoue la Station de bout en bout (Shop → installation → Atelier → données gardées dans le navigateur), avec sept thèmes, pour tout vérifier.
- Reste à faire : exemples génériques (plus de noms de Brichel dans les exemples), ce que voit le public de chaque artefact, vrai paiement (SumUp) pour Commandes et Stand.

## Observations et idées d'Élise (13 décembre 2026, 1.35.0)
- L'admin note ses observations sur chaque artefact et prototype : « Noter » sur la fiche, sur la carte du prototype, ou la languette rouge pendant un essai. Une note = Correctif ou Amélioration, un texte, une date.
- Tout se retrouve dans l'atelier d'Élise, onglet Observations : rangé par artefact, filtres, « Fait », « Retirer » (en deux temps), « Copier la liste » (pour la donner à corriger).
- Élise propose des pistes pour les prototypes et rappelle les idées de Brichel (écrites à la main, sans IA, à renouveler). Une proposition par visite des Prototypes et après chaque essai : « Je garde » (dans les observations, « proposé par Élise ») ou « Pas maintenant » (revient au bout d'une semaine).
- Stockage : réglages de l'Atelier (`observations`, `elise`), admin seulement, nettoyés par le serveur (shop.clean_observations, shop.clean_elise).
