# Nexus OS dans l'Atelier — l'intégration (1.43.0)

17 décembre 2026. Brichel a validé Nexus OS comme la seule façon de naviguer dans l'Atelier de la vraie Station. Le travail a suivi ses cinq étapes : la fusion, les applis et les widgets, les tests, le design, puis la finition.

## Ce qui est en place
- **L'Atelier s'ouvre sur Nexus OS.** On y trouve le bureau de widgets, le dock, Toutes les applis et des fenêtres (en plein écran sur téléphone). Les anciennes mises en page (rails, hub, menus) sont retirées.
  - Les pages restent celles de la Station, avec le même code et toutes leurs fonctions : le Manuscrit et ses livres en volume, l'Arcade, le Cinéma, Alexandrie, le Drive, etc.
- **Chaque artefact du Nexus Shop est une appli.**
  - Sa cartouche est celle du Shop : même étiquette noir et blanc, même rond rouge.
  - L'image se change au clic droit ou par un appui long ; « Image d'origine (Nexus Shop) » la remet.
  - Les pages de base (Pont, Créations, Manuscrit, Journal, Publication, Réglages, Sécurité, Bureau, Ma Station, Shop) ont leur propre étiquette tramée.
  - La Vision ouvre la tour de contrôle.
- **Toutes les applis :**
  - le panneau défile jusqu'en bas ;
  - glisser une cartouche sur une autre crée un dossier en éventail ;
  - les artefacts pas encore installés attendent sous la grille, en gris avec un « + », et s'installent d'un toucher ;
  - « Désinstaller » se trouve au clic droit. Les données restent sur la Station.
- **Créer**, dans la barre du haut et au clic droit sur le bureau, propose : une œuvre, un univers, un manuscrit, un scénario, un document, une idée pour l'Inbox, une entrée du journal. On y trouve aussi « Gérer mes créations » et « Mes publications ».
- **Quatre mises en page**, dans Réglages › Nexus OS :
  - Bureau : les widgets ;
  - Épurée : l'heure en points et « Créer » ;
  - Grille d'applis : toutes les cartouches sur le bureau ;
  - Studio : le dock à gauche, en colonne, sur ordinateur.
- **Entrée plus rapide.** Avec Nexus OS, l'Atelier s'ouvre dès que le chargement est réel (0,7 s si déjà en mémoire), sans voyage minimum. « Retour à ma Station » est immédiat.
- **Le travail de l'essai, branché sur les vraies données :**
  - Arcade :
    - l'accueil façon console de salon : l'image de fond du jeu, le titre, Reprendre, Nouvelle partie, Sauvegardes, Fiche, la rangée de boîtes neuves ;
    - les pages Consoles et Album, et la vue Meuble ;
    - une image de fond par jeu, choisie dans les bannières SteamGridDB (« Image de fond de l'accueil… ») ;
    - les jaquettes dessinées : deux teintes, halo, motif, bande de lumière, kanji de la console.
    - Plus d'autocollants « mots perso ».
  - Cinéma : la Watchlist (listes Film, C-, J-, K-Movie, Anime ; Anime, K-Série, Série, Documentaire, Sitcom ; « À découvrir », ajout à la main, affiches) et la barre de sections au bloc qui glisse.
  - L'écran du hall (Cinéma et Arcade) : la playlist YouTube tourne en boucle, en sourdine, avec la vidéo visible. Sans playlist, les images défilent toutes les 8 s. Le clic droit ou l'appui long ouvre ses réglages.
  - Radio : l'appareil à disque (baie, plaque, ligne d'infos et ses voyants, écran holographique), les touches tactiles, le rack (Tout, Vinyles, CD gravés) et le chargeur des favoris en carrousel.
  - Drive : l'accueil « À la une » (Reprendre, puis ce qui est épinglé), sans défilement automatique, avec Favoris, 界 Univers en affiches et 新 Récents.
  - Alexandrie : le grand carrousel des vrais volumes. Celui du centre est de face ; on le fait tourner au doigt, à la molette ou au clavier.
  - Manuscrit : le clic droit dans le texte (post-it, musique, image, vidéo YouTube, pause, nouvelle page, éléments du scénario) et les post-its accrochés à un paragraphe.
- **Widgets.** Ceux de l'essai, plus Watchlist, Journal de bord et Univers.
- **Design dans les fenêtres :**
  - plus de cadres ni de pilules sur les objets de la Station : coins coupés, et un fond léger pour les boutons secondaires ;
  - des commandes de fenêtre monochromes (la croix s'allume en rouge) ;
  - le clic droit sur la barre de titre.

## Testé
- Les 35 applis s'ouvrent sur ordinateur et sur téléphone, avec leur contenu, sans erreur ni défilement horizontal, en 390, 820, 1280 et 2560 de large.
- Ont aussi été vérifiés :
  - le dossier par glisser ;
  - la galerie de widgets ;
  - l'agrandissement d'une fenêtre ;
  - le post-it ;
  - la Watchlist ;
  - le menu de l'écran du hall ;
  - les pages de l'Arcade ;
  - l'image de fond ;
  - le chargeur ;
  - À la une ;
  - le carrousel d'Alexandrie ;
  - l'installation et la désinstallation ;
  - Créer ;
  - les quatre mises en page.
- `tools/securite/attaque.py` : 361 / 361.

## 1.44.0 (17 décembre, soir)
- **Simulateur :**
  - on enregistre ses simulations, avec un nom et des notes, puis on les rouvre, les renomme, les duplique, les met à jour ou les supprime (avec confirmation) ;
  - on exporte un calcul ou tout d'un coup : PDF (impression), CSV pour tableur, Markdown, texte ou JSON (réimportable) ;
  - le tout est gardé dans la Station.
- **Focus :**
  - le style de Nexus OS (coins coupés, l'heure en points Doto, une couronne de 60 repères), toujours sombre pour rester lisible ;
  - l'intention de séance, « Enchaîner », le bilan de fin (gardé dans l'Inbox ou l'univers de la cible), les 7 derniers jours ;
  - les raccourcis (Espace, Échap, F, H) et les œuvres comme cibles.
- **Alexandrie :**
  - la rotonde (lumière selon l'heure, portes des salles, avec en image la couverture d'un livre de la salle) ;
  - l'entrée de chaque salle (nom dans sa police, enseigne, faisceau et poussière, sol en perspective, salle précédente et suivante) ;
  - la carte de lecteur et les Commandes (Demandée, En cours, Livrée).
- **Cinéma :** la scène « À l'affiche » (défilé toutes les 6,5 s, en pause au survol). **Arcade :** la fiche sur l'image de fond.
- **Drive :** des dossiers en forme de dossier, avec couleur (8), couverture et reflet qui suit le doigt.
- **Téléphone :** la bande des applis ouvertes, et Rei rangée dans la barre du haut.
- **Recherche :** « + » pour créer, « > » pour aller dans une appli.
- **Bureau :**
  - deux widgets, Tes chiffres et Publication ;
  - des repères d'angle, et l'horloge en couverture (kanji du jour, numéro du jour) ;
  - une fenêtre au premier plan porte un trait d'accent.
- **Vitesse :** neuf grandes applis se chargent à la demande.

## 1.45.0 (17 décembre, nuit)
- **Arcade, le Shop façon eShop :** bannière « À la une » qui défile, rayons par console, recherche, fiche plein écran avec « Sur la même console ». Les jeux sont ceux du catalogue libre de la Station (gratuits, avec licence) ; « Tout le catalogue, avec les filtres » ouvre l'ancien menu. Un jeu sans capture a une affiche dessinée.
- **Alexandrie, une présentation par salle :** Lore en panneaux, Histoire en dos d'archives, Musique en bac à disques, Cinéma en projection 2.39, Philosophie un livre à la fois, Japon dans l'alcôve, Art sur la table lumineuse, Sciences sur un plan, Lettres en éventail. Un clic ouvre le livre ; les livres sans couverture ont une couverture dessinée.
- **Alexandrie, les ambiances :** synthétisées sur place, sans fichier son. Bouton « Ambiance » à l'entrée de la salle, éteint par défaut. Une musique à la fois : elles se taisent quand la Radio ou une vidéo joue.
- **Drive, les gestes :** appui long pour soulever, glisser vers un dossier, un univers, l'Inbox ou la corbeille (deux grandes cibles au-dessus du dock). Relâché sans bouger, l'appui long ouvre le menu.
- **Widgets :** YouTube et Carnets.
- **Cohérence des pages :** dans les fenêtres, plus de cadres sur les boutons et les cartes, coins coupés, pas de bloc d'aide ; même règle dans les artefacts (le pont retire les cadres des boutons).
- **Cinéma :** le choix de la salle existait déjà dans le lecteur (cinéma, ambiance, écran, lumière).

## Ce qui reste de l'essai, à reprendre
- **Drive :** la recherche « index des archives ».
- **Radio :** le clip dans l'hologramme. La vidéo passe par « Clip · plein écran », pour respecter la règle de YouTube : vidéo visible, jamais cachée.
