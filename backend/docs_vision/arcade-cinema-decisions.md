# Arcade et Cinéma — décisions (Nexus OS)

17 décembre 2026, 03h20. Version 2 : les deux salles reprennent l'Arcade et le Cinéma de la Station (`ArcadeView`, `ArcadeCart`, `ArcadePlayer`, `CinemaView`, `VhsShelf`, `Cinema`) au lieu de les réinventer.

## Ce que Brichel a tranché
- Le plus important, ce sont les cartouches et le fait de reprendre sa partie. Les bornes sont jolies mais secondaires.
- Plus de style années 80 multicolore : tout passe en noir et papier avec l'accent rouge Nexus, et la couleur vient des jaquettes.
- Pas d'autocollant « Prêté à Max ». La série « mots perso » (Noël 98, À finir…) est retirée.
- Technologie avant l'analogie, et jamais de rideau de fer (règle déjà posée).

## L'Arcade, ta ludothèque
- **Hero « Ta ludothèque »** avec un compteur de jeux et de consoles, et « ＋ Ajouter des jeux » : tes fichiers, ou un jeu que tu possèdes rangé sans fichier.
- **Une barre compacte** pour la recherche, le filtre (Tout, Favoris, En cours, Terminés, Sans fichier) et le tri (A→Z, joués récemment, temps de jeu, derniers ajoutés). Les consoles sont des onglets texte, sans pastilles.
- **Reprendre** : les dernières parties, avec la capture de l'écran au moment où on a quitté et ▶▶ pour reprendre là où on en était.
- **Une étagère par console**, en carrousel (doigt, souris, flèches, Entrée). Le jeu au centre s'avance et sa barre apparaît : ⋯, Jouer (ou Ajouter mon fichier), ▶▶ Reprendre, Sauvegardes, Fiche.
- **La boîte en volume** (face, tranche, dessus), selon la console : carton portable, grand carton de salon, boîtier plastique. Elle s'use avec le temps de jeu, reste sous blister tant que le jeu n'a pas été lancé, et peut avoir un coin plié et un autocollant (prix, Occasion, Version française, Club Nexus).
- **La fiche en carte de collection** : #NX-0001, tampon (Nouveau, En cours, Terminé, En pause, À faire, Culte, Sans fichier), temps de jeu, parties, dernière partie, fichier, statut, notes.
- **Les sauvegardes** : la sauvegarde du jeu (SRAM) et les états Auto, 1, 2 et 3, chacun avec sa capture et sa date.
- **La partie** : la cartouche entre dans la console dessinée pour sa famille (portable horizontale, portable verticale, salon avec sa télé), puis le jeu démarre, avec Sauver, Charger, Redémarrer, Plein écran, et Quitter qui sauvegarde tout seul. La SRAM est relevée toutes les 15 s si elle a changé, l'état Auto toutes les 3 min et en quittant.
- **Clic droit / appui long** : lancer, reprendre, sauvegardes, fiche, artwork, renommer, favori, statut, console, retirer.
- **Stockage dans l'essai** : IndexedDB sur l'appareil (jeux, SRAM, états). Sur la Station, ce sera le serveur, ce qui permet de reprendre sur n'importe quel appareil.
- **Moteur** : EmulatorJS 4.2.3 (GPL-3.0), embarqué en local. Il ne figure pas dans l'artefact, où la console affiche que le moteur n'est pas dans l'aperçu. Aucune ROM commerciale n'est fournie.

## Le Cinéma
- **À la une**, une grande affiche floutée : « Reprendre la séance », Coup de cœur ou À l'affiche, avec Regarder ou Reprendre, La fiche, À voir.
- **Les onglets** À l'affiche, Films, Séries, À voir et Mes notes, avec la recherche et ＋ Ajouter.
- **Les rangées** Reprendre (en large, avec le temps restant ou l'épisode), À voir (待), Coups de cœur (愛), Films (映) et Séries (連). Chaque œuvre est une cassette en volume avec ses repères (♥, vu, notes) et sa progression.
- **La fiche** : la cassette, le résumé, Regarder ou « Reprendre l'épisode N », À voir, Vu, Coup de cœur, Modifier, les épisodes avec leur progression, ma note sur 5, « Ce qui m'inspire », et en dessous **la galerie d'affiches**. Un clic ouvre une affiche en grand, un clic droit la met sur la cassette ou en affiche du Cinéma, ou la retire.
- **L'ajout d'une œuvre** : un film (lien ou fichier vidéo), ou une série épisode par épisode (on colle plusieurs liens d'un coup, puis on monte, descend ou retire) ou par playlist. S'y ajoutent la jaquette (générée ou ton image), le genre, l'affiche, l'année, la réalisation, la durée et le résumé.
- **La séance** : la cassette glisse dans le lecteur (« ▶ PLAY », touche pour passer), puis la salle s'ouvre : salle de cinéma avec rideaux et fauteuils, ambiance, ou écran seul, et lumière allumée, tamisée ou noire. Un fichier vidéo se lit sur place, avec la reprise là où on s'était arrêté. Un lien YouTube s'ouvre à côté, parce que l'artefact ne peut pas afficher ce lecteur.
- **Pré-remplies** : S.A.M, Katana Kid, Liberty's Chroma et Blue Flower, avec Brichel comme réalisateur.

## Les widgets
- **Arcade** : la dernière partie (capture ou boîte) et Reprendre.
- **Cinéma** : la séance à reprendre ou l'œuvre à l'affiche.

## Corrections après l'autocritique (03h50)
- **Icônes** : celles de Nexus OS partout (ajout, ambiance, sauver, charger, fiche, jouer, reprendre, redémarrer, plein écran, fermer, à voir, vu, coup de cœur, modifier, salle, étoile, épisode suivant, retirer, recherche), au lieu des symboles en texte.
- **Phrases d'aide retirées** (galerie, épisodes, jaquette, salle vide, sauvegardes) : c'est Rei qui explique.
- **Jaquettes de jeu générées** : quatre compositions (horizon, mosaïque, tunnel, diagonale rouge). **Affiches de film** : six compositions, réparties selon la place sur l'étagère, pour que deux œuvres voisines ne se ressemblent pas.
- **La boîte du jeu au centre** est tournée pour montrer sa tranche, sur une étagère de verre.
- **Étagères adaptatives** : les consoles à un ou deux jeux partagent une rangée. Le titre est plus discret sur téléphone.
- **Consoles du lancement redessinées** : portables horizontale et verticale avec vitre et grille de haut-parleur. La console de salon projette son écran en hologramme (plus de télévision). La cartouche est bien visible avec son étiquette.
- **Salle de cinéma** : les rideaux deviennent des colonnes de lumière, avec une grille au sol.
- **Fond de l'affiche à la une** sans image : l'affiche générée, inclinée, en fondu (plus de tache floue).
- **Accueil du Cinéma** : quand il y a peu d'œuvres, celle à la une n'est pas répétée dans les rangées.
- **Console de démonstration** (« Nexus Run », flèches ou doigt) quand le moteur n'est pas là (l'aperçu). Elle répond aux mêmes commandes : sauver dans un emplacement avec capture, charger, sauvegarde du jeu (le meilleur score), reprendre depuis l'accueil. Cela permet de tester toute la boucle de reprise dans l'artefact.
- **Pas fait** : la recherche d'artworks. L'artefact bloque les images venues d'autres sites et n'a pas accès au serveur. Elle arrive à l'intégration (ArtSearch de la Station).

## Version 3 (04h15) : les vrais objets de la Station
Brichel a jugé la version 2 « ultra moche, ultra limitée ». Ce n'étaient ni les VHS ni les boîtes de la Station, il manquait le tri par console, il y avait un soleil raté sur le cinéma, et les deux salles avaient la même mise en page.

**Ce qui est repris tel quel de la Station**
- **Arcade** : `arcade.css` en entier, et le balisage de `GameBox`, `Cartridge`, `ConsoleArt` (portable, verticale, salon et télé), de la fiche-carte de collection, des sauvegardes et du joueur. La boîte en volume a ses vraies bandes de console, la tranche colorée, le sceau NX, l'usure, le blister, le coin écrasé et les autocollants (sans « Prêté à Max »). Les onglets par console ont leur pastille de couleur. Les étagères en carrousel 3D sont dans leur panneau.
- **Cinéma** : `cinemaPage.css` en entier, la jaquette VHS d'Alexandrie (bandeau VHS, titre, emblème, rayures) et `Box3D` en VHS : face, tranche, dos avec résumé, et l'ouverture au lancement sur la cassette T-120. On retrouve aussi les rangées, la fiche avec la cassette qui tourne, les épisodes, la note, ce qui m'inspire et la galerie d'affiches.

**Ajouté pour donner à chaque salle sa propre tête**
- **Arcade, la vitrine** (d'après la scène Arcade de la Station publique) : le jeu en grand sur sa scène, « là où tu en es » avec la capture, « Reprendre ma partie », et la rangée de tes jeux pour changer de vitrine.
- **Cinéma, la scène « À l'affiche »** : les cassettes défilent toutes seules (toutes les 6,5 s, en pause au survol, à l'ouverture d'une fiche ou si l'animation est réduite), on peut les faire glisser au doigt ou avec les flèches, et un mur de jaquettes glisse en arrière-plan.

**Les règles Nexus gardées par-dessus** : boutons à coins coupés, sans pilules ni cadres, et les icônes de Nexus OS.

## Version 4 (17 déc., 11h30) : l'Arcade façon console de salon, les écrans et les affiches
**Ce que Brichel a demandé**
- Une Arcade « exactement comme la Switch », mélangeant boîtes et cartouches.
- De belles images, une page Consoles et une page d'accueil magnifique.
- Un Shop chaleureux, comme le Nintendo eShop, pour chercher des jeux.
- Au Cinéma comme à l'Arcade (« comme chez Micromania ») : un écran qui fait tourner une playlist de bandes-annonces (« la clé USB »), et un mur d'affiches de toutes tailles, dans un style holographique entre VHS et technologie.
- Alexandrie : dans un rayon, le premier livre est déjà retourné.

**Ce qui est fait**
- **L'accueil de l'Arcade** :
  - en haut, le profil, l'heure et l'ambiance ;
  - une grande rangée de jeux : le plus récent en grand, le jeu choisi monte, sa cartouche sort de la boîte, « EN COURS » s'affiche s'il y a une partie à reprendre, et une tuile mène à toute la ludothèque ;
  - l'image du jeu (image de fond, jaquette ou capture) devient le fond de l'écran ;
  - sous la rangée : le titre, puis Reprendre, Nouvelle partie, Sauvegardes, Fiche, ⋯ ;
  - la barre d'icônes Shop, Consoles, Ludothèque, Album, Ajouter ;
  - plus bas, l'écran et les affiches du magasin.
- **Les autres pages de l'Arcade** :
  - **Consoles** : une carte par console avec son nombre de jeux, son temps de jeu et ses cartouches. Un clic mène à ses étagères.
  - **Album** : toutes les captures de partie. Un clic reprend la partie à cet endroit.
  - **Ludothèque** : la page de la v3 (recherche, filtres, tri, onglets par console, étagères 3D).
- **Image de fond d'un jeu** : par le menu (clic droit) « Image de fond de l'accueil… ». Elle est stockée dans IndexedDB.
- **Le Shop** :
  - en papier chaud ; trois bannières à la une ; les rangées « Jeux libres à télécharger », « Les incontournables » et une par console ; une recherche ;
  - une fiche par jeu : boîte et cartouche, studio, genre, « Ajouter à ma ludothèque », « J'ai le fichier du jeu » ;
  - le catalogue d'exemple compte 91 jeux officiels (fiches seulement) et 7 jeux libres ;
  - « Nexus Run » se télécharge et se joue même dans l'aperçu. Les jeux libres de Homebrew Hub se téléchargent sur la Station ;
  - la vraie recherche (SteamGridDB, Wikipédia, Homebrew Hub) passe par le serveur de la Station.
- **L'écran** (Cinéma et Arcade) :
  - un cadre holographique avec OSD VHS (« ▶ PLAY » et compteur, « HOLO-VHS · SP »), lignes de balayage et de tracking ;
  - on y colle le lien d'une playlist YouTube et on peut lui donner un titre ;
  - sur la Station, la playlist tourne en boucle (vidéo visible, en sourdine, rien par-dessus). Dans l'aperçu, le lecteur est bloqué : l'écran fait défiler les affiches et les jaquettes, et « Lancer la playlist » l'ouvre à côté.
- **Le mur d'affiches** :
  - des images de tous formats ; le format est détecté à l'envoi (portrait, carré, paysage, bannière) et se change par clic droit ;
  - caissons lumineux holographiques avec un reflet qui passe ;
  - stockage dans IndexedDB ;
  - au Cinéma, tant que le mur est vide, les jaquettes des films l'habillent.
- **Alexandrie** : le livre au centre du rayon est toujours retourné, couverture visible. Un toucher ouvre sa fiche. La couverture ne disparaît plus.

## Version 5 (17 déc., 12h10) : les salles prennent le thème, la colonne holographique, les widgets réparés
**Ce que Brichel a dit** : l'Arcade restait « moche, toute vieille », loin de la Switch, et ni l'Arcade ni le Cinéma ne prenaient le thème comme les autres salles. Des widgets avaient disparu. Il voulait les affiches dans une colonne holographique où elles se dématérialisent et se matérialisent, pour prendre moins de place, et il a envoyé des images pour les deux salles.

**Ce qui est fait**
- **Le thème partout** : les deux salles prennent maintenant le fond, l'encre, la police, l'accent et les arrondis du thème (`--fen`, `--ink`, `--fu`, `--ft`, `--acc`, `--r`), comme la Radio et le Drive. Le noir fixe, la police Anton et le grain VHS ne s'appliquent plus à l'interface. Les objets de la Station (boîtes, cassettes, cartouches) restent.
- **L'accueil de l'Arcade, épuré façon Switch** :
  - en haut, l'avatar, l'ambiance et l'heure ;
  - le titre du jeu choisi en couleur d'accent, avec ses actions ;
  - une rangée de vignettes carrées : le jeu choisi s'entoure de la couleur d'accent et sa cartouche dépasse de la vignette ;
  - la barre d'icônes Shop, Consoles, Ludothèque, Album, Ajouter ;
  - plus bas, le hall (l'écran et la colonne).
- **La vignette d'un jeu** : ton image si tu en as mis une ; sinon une affiche générée aux couleurs de la console (motif, sigle, kanji, titre dans la police du thème). Les autocollants et l'usure n'apparaissent plus dans le Shop.
- **Une ludothèque d'exemple, la première fois** : Nexus Run (jouable) et 8 classiques « sans fichier ». Street Fighter II Turbo a pour image une des illustrations envoyées.
- **Le Shop dans le thème** : trois bannières illustrées avec les images envoyées (Nexus Run ; « Les combattantes » qui ouvre le genre Combat ; « Au bout du monde » qui ouvre le genre Action), vignettes carrées, fiche avec boîte neuve et cartouche.
- **Le hall (Cinéma et Arcade)** :
  - l'écran des bandes-annonces et, à côté, la **colonne holographique** : un projecteur au sol, un cône de lumière, l'affiche qui flotte ;
  - toutes les 5 s, l'affiche se dématérialise (déchirures, décalage de couleurs, elle se replie vers le projecteur), un balayage passe, puis la suivante se matérialise ;
  - le survol met en pause, un toucher agrandit l'affiche, et le clic droit propose ajouter, mettre sur l'écran ou dans la colonne, mettre en premier, retirer ;
  - les images larges vont sur l'écran, les verticales dans la colonne ;
  - le mur d'affiches est supprimé ;
  - sur téléphone, la colonne passe sous l'écran, en format affiche.
- **Les images envoyées** : 13 pour le Cinéma, 7 pour l'Arcade. Elles servent d'exemple, uniquement dans l'aperçu privé (`nexus-os/hall/*.webp`), **jamais dans le dépôt public**.
- **Le Cinéma** : les onglets passent en haut, puis le hall, puis la scène des cassettes, désormais aux couleurs du thème.
- **Les widgets** : la grille déplaçait définitivement vers les pages suivantes tout widget qui ne tenait plus (fenêtre réduite, rotation, autre écran), et rien ne revenait. Désormais :
  - le rangement est calculé ;
  - un widget repoussé revient dès qu'il y a de la place ;
  - un bureau déjà éparpillé se regroupe à l'ouverture ;
  - un widget en erreur n'empêche plus les autres de s'afficher.

## Version 6 (17 déc., 12h40) : la Watchlist, la ludothèque en accueil, la jaquette et l'image de fond, le Shop refait
**Ce que Brichel a demandé**
- Alexandrie : enlever la lumière et le tampon « archives », qui font cheap, et supprimer le vide à droite de la salle.
- Le Cinéma : une Watchlist (modèle : l'appli Watchlist, avec le soin de Letterboxd) et une navigation entre onglets moins moche.
- Le hall : l'écran seul, sans affiches en hologramme, une transition qui ne fasse plus « zap », et un appui long sur l'écran pour changer le lien.
- L'Arcade : la ludothèque en page d'accueil, un Shop refait sans rien qui se chevauche, encore plus Switch (inspirations : Big Picture de Steam, PS5).
- Pour chaque jeu, une jaquette et une image de fond, comme sur SteamGridDB, avec le même rendu pour les livres d'Alexandrie (surtout Lore et mondes).
- Des animations et des transitions soignées partout, et un rendu parfait sur PC.

**Ce qui est fait**
- **Alexandrie**
  - Le faisceau de lumière, les poussières et le tampon « 史料 · ARCHIVES Nº » sont retirés.
  - Le vide à droite venait d'un bug de largeur (marges négatives avec une largeur à 100 %). La salle prend maintenant toute la largeur, sur téléphone comme sur PC.
- **L'image de fond d'un livre**
  - Elle se met depuis la notice (bouton image) ou par le clic droit sur le livre (« Image de fond… »).
  - Quand la notice s'ouvre, l'image couvre toute la fenêtre derrière, et un bandeau reprend l'image en haut de la notice, sous la couverture.
  - Sur PC comme sur téléphone, le texte reste sur le fond uni de la notice : la lisibilité est garantie.
- **L'écran du hall (Cinéma et Arcade)**
  - La colonne holographique est retirée : il reste l'écran seul, en 21:9 (16:10 sur téléphone).
  - Chaque image reste 8 s. La transition est un fondu lent qui part d'un léger zoom, l'image sortante s'efface en grandissant un peu, et l'image avance doucement à l'écran. Une barre de progression court en bas de l'écran.
  - Un appui long ou un clic droit sur l'écran (et le crayon) ouvre : le lien de la playlist, le titre, débrancher, ajouter des images, voir l'image en grand, retirer cette image.
- **Le Cinéma**
  - La barre de sections est un sélecteur segmenté : l'onglet actif est un bloc plein qui glisse d'un onglet à l'autre. Elle reste collée en haut, et le contenu arrive en fondu montant, les cartes l'une après l'autre.
  - L'onglet « À voir » devient **Watchlist** :
    - un sélecteur Films / Séries avec leur nombre, une recherche « n'importe quel film » et des listes en cartes (affiche, NOM, nombre, genres) ;
    - les listes de départ : Film, C-Movie, J-Movie, K-Movie, Anime pour les films ; Anime, K-Série, Série, Documentaire, Sitcom pour les séries ;
    - une liste ouverte s'affiche en grille d'affiches, avec : vu, ranger aussi dans, mettre une affiche, retirer ;
    - « À découvrir » propose des titres à ajouter en un toucher ;
    - une liste se crée, se renomme, se supprime ;
    - un titre absent du catalogue s'ajoute à la main.
  - Le catalogue d'exemple compte environ 130 films et séries. Sur la Station, la recherche passera par TMDB, avec une clé côté serveur, et chaque titre arrivera avec son affiche.
- **L'Arcade**
  - **L'accueil est la ludothèque** : l'image de fond du jeu choisi couvre le haut de l'écran (fondu enchaîné quand on change de jeu), puis viennent le titre et les actions, la rangée façon Switch, les icônes (Shop, Consoles, Album, Ajouter), la ludothèque complète (recherche, filtres, consoles, étagères), puis l'écran.
  - **Jaquette et image de fond** :
    - la jaquette va sur les vignettes, l'image de fond derrière l'accueil et la fiche ;
    - à l'ajout d'un jeu, sa fiche s'ouvre avec les deux emplacements à remplir ;
    - sur la Station, SteamGridDB proposera les deux.
  - **La fiche du jeu** passe en plein écran, avec l'image de fond, la jaquette et la cartouche qui glisse.
  - **Le Shop refait** :
    - une barre de rayons (Tout, Gratuits, GBA…) ;
    - un grand carrousel à la une, qui se balaie, avec flèches et points ;
    - des rangées aérées avec « Tout voir », des vignettes sans titre en double ;
    - une fiche plein écran façon PlayStation Store, avec « Sur la même console ».
  - Les jeux sans fichier ne sont plus grisés : une petite étiquette « SANS FICHIER » suffit.
  - **Les animations** : à l'ouverture et à chaque changement de page, les vignettes arrivent l'une après l'autre, puis les icônes, puis les étagères. Les boîtes se posent sur l'étagère en basculant. Le carrousel fait un fondu avec un zoom lent.
  - Tout respecte le réglage « animations réduites ».

## Version 7 (17 déc., 13h) : de vraies boîtes, le meuble, le dock, les dossiers, le Manuscrit
**Ce que Brichel a demandé**
- Dans l'Arcade, le « carré » d'où sortait une petite cartouche ne ressemblait pas à une boîte de jeu : « on dirait que le truc tire la langue ».
- Une vue Meuble optionnelle pour la ludothèque, comme Alexandrie : plusieurs rangées par console, la lumière de la console au-dessus, les boîtes qu'on tire du doigt pour les sortir.
- Un dock personnalisable, avec Toutes les applis au centre, isolé, en 4 carrés.
- Des cartouches et des dossiers de cartouches en éventail sur le bureau et dans Toutes les applis.
- Le Nexus Shop accessible partout, en reprenant **exactement celui de la Station** (Élise, la matérialisation, les cartouches qui tournent). Brichel aime la une illustrée.
- Le Manuscrit avec la touche Nexus, ses 3 modes, et un clic droit pour insérer musique, image ou vidéo YouTube.

**Ce qui est fait**
- **Arcade : de vraies boîtes**
  - La rangée de l'accueil, le Shop et la fiche montrent maintenant les boîtes de la Station (proportions de chaque console, bandeau, jaquette), neuves et sans autocollant.
  - La boîte choisie se soulève, avec un trait d'accent dessous. Plus de cartouche qui dépasse d'un carré.
  - « ✓ Ludothèque » est écrit sous la boîte du Shop, et non plus sur une pastille qui flotte.
- **Le meuble**, à côté de la vue Étagères (choix gardé) :
  - une armoire par console, avec une barre de lumière de la couleur de la console qui respire ;
  - des rangées de 14 tranches sur des planches, chaque tranche avec le bandeau de sa console et le titre à la verticale ;
  - les boîtes arrivent l'une après l'autre ;
  - tirer une tranche vers le haut la sort, et un geste plus long ouvre la fiche. Un toucher sort la boîte devant l'armoire (elle pivote), avec Jouer, Fiche et Ranger.
- **Le dock**
  - Toutes les applis est au centre, sur un carré plein avec 4 carrés, séparé des autres applis par deux traits. Les autres applis se répartissent à gauche et à droite.
  - Le clic droit ou l'appui long sur le dock permet : déplacer à gauche ou à droite, retirer, ajouter une appli, « Modifier le dock… ».
  - Le panneau « Le dock » sert à ajouter, retirer et ranger les applis. On le trouve aussi dans Réglages › Le dock.
  - Au départ : Créations, Manuscrit, Carnets, Alexandrie, Drive à gauche ; Arcade, Cinéma, Nexus Shop, Ma Station, Réglages à droite. La Radio n'y est plus par défaut, mais s'ajoute en un geste.
  - Le téléphone a son propre dock.
  - **Ma Station** est une nouvelle cartouche qui mène à la Station publique.
- **Les dossiers de cartouches**
  - Dans Toutes les applis, le clic droit sur une cartouche permet : ajouter au dock, mettre sur le bureau, ranger dans un dossier, nouveau dossier.
  - Un dossier s'affiche en éventail avec son titre. Au toucher, il s'ouvre et les cartouches en sortent l'une après l'autre.
  - Sur le bureau, la cartouche et le dossier sont deux nouveaux widgets (aussi dans la galerie « + Widget »). Ils se posent sur la première page qui a de la place.
- **Le Nexus Shop** : la version refaite est supprimée. Le bouton (dock, Toutes les applis) mène au vrai Shop de la Station (`/shop` dans la Station ; dans l'essai, il s'ouvre dans un onglet).
  - Idée retenue : une une illustrée en plus des cartouches qui tournent. Elle reste à ajouter **dans le Shop de la Station**.
- **Le Manuscrit**
  - **Le chemin** : l'étagère de tes manuscrits (couvertures avec image d'ambiance), puis le type (Livre, Feuilleton, Scénario), puis le titre, puis le chapitre 1.
  - **L'éditeur** : la colonne des chapitres (ajouter ; monter, descendre ou supprimer au clic droit), le titre modifiable sur la page, le kanji du chapitre, le compteur de mots, l'enregistrement automatique.
  - **Les 3 modes** :
    - Flux : une page continue ;
    - Livre : deux pages qui se tournent (flèches, clavier, balayage d'ombre), une seule page sur téléphone ;
    - Immersion : toute la fenêtre, l'image d'ambiance qui respire, et le paragraphe en cours en pleine lumière.
  - **Clic droit partout dans le texte** (appui long sur téléphone) : Musique, Image, Vidéo YouTube, Séparateur de scène. Un scénario ajoute Séquence, Action et Personnage.
    - Image : importer, coller un lien ou choisir parmi tes images. La recherche sur internet se fera sur la Station.
    - YouTube : coller le lien (la recherche se fera sur la Station). Une carte vidéo s'insère.
    - Musique : importer ton fichier ou coller un lien YouTube. Une barre de lecture s'intègre au texte : lecture, onde animée, progression. Une seule musique à la fois : la Radio se met en pause.
  - Le scénario est en Courier Prime aux normes ; le livre, en Literata avec une lettrine.
  - **Ce qui reste à reprendre de la Station** : les jaquettes et les modèles d'objet, l'impression et l'export, les versions, les fiches en marge, le panneau Texte.

## Version 8 (17 déc., 13h20) : corrections après l'autocritique
**Règle redite par Brichel pour l'intégration finale** : ne rien appauvrir. Toutes les fonctions déjà travaillées sur la Station (Manuscrit, Arcade, Cinéma…) doivent être gardées.

**Arcade**
- L'icône Shop n'est plus allumée en permanence : on croyait être sur le Shop.
- **Les boîtes sont redessinées** : finis le « soleil » et la grosse bande.
  - Une jaquette dessinée, propre à chaque jeu : dégradé à deux teintes, halo de lumière, un motif parmi quatre, une bande lumineuse en biais, le grand kanji de la console, le titre en bas à gauche dans la police du thème.
  - « SANS FICHIER » devient une petite étiquette dans le coin.
  - Nexus Run a une vraie jaquette, tirée de son image de fond.
- **Le meuble**
  - Les tranches sont celles des vraies boîtes de la Station (bandeau de la console, titre vertical, code-barres), aux couleurs du jeu.
  - Un serre-livres ferme chaque rangée.
  - Les armoires se rangent en grille et prennent la taille de leur contenu, au lieu d'une armoire vide en pleine largeur.

**Manuscrit** (fonctions reprises de la Station)
- **Aa · Le texte** :
  - la police (Littéraire, Classique, Moderne, Machine à écrire), la taille (4), l'interligne (3) ;
  - paragraphes espacés ou avec alinéa ;
  - le son des touches (machine à écrire).
- **En marge** : la note du chapitre, et les fiches (personnages, lieux, objets) avec « 3× ici » quand le nom apparaît dans le chapitre.
- **Les versions** : garder une version (12 au plus par chapitre) et y revenir. Avant chaque retour, l'état actuel est gardé à son tour (« Avant le retour »).
- **L'objet** : la couleur de la couverture (8), l'image d'ambiance (choisie ou importée) ou aucune, avec l'aperçu de l'objet.
- **Le mode Livre est fiabilisé** : la page suit le curseur pendant qu'on écrit. Vérifié en tapant 14 paragraphes : la page passe seule à 3 / 3.
- **Restent à reprendre de la Station** : les modèles d'objet et de reliure, l'impression et ses formats, l'export (EPUB, Word), la comparaison mot à mot des versions, les Templates (fiche personnage, 3 actes…), les registres d'immersion, la publication.
  - Dans l'essai, les téléchargements sont bloqués par le navigateur de l'artefact.

**Bureau**
- Les applis se rangent en les glissant dans le dock.
- Le widget cartouche est plus petit.

**Nettoyage** : du code et du CSS morts sont retirés (l'ancienne vitrine, l'ancienne page de la ludothèque, d'anciennes règles du Shop et du hall).

## Version 9 (17 déc., 13h50) : post-it, dock glissé, téléphone, nettoyage
- **Post-it dans le Manuscrit**
  - Clic droit (ou appui long), puis « Post-it ici » pose une note manuscrite (police Caveat) à l'endroit du clic. Les couleurs alternent : jaune, rose, bleu, vert.
  - On la déplace par sa bande du haut, on y écrit directement, et ✕ la retire.
  - Les post-it sont rangés par chapitre. Ils sont cachés en Immersion.
- **Le mode Création** (on ne peut rien effacer) a été essayé puis **retiré à la demande de Brichel** : il faut que ce soit utile et pas contraignant, et l'Immersion existe déjà. Mon avis est dans la réponse du jour.
- **Le dock se range en glissant, avec un aperçu en direct** : les autres icônes s'écartent pendant le geste (animation FLIP), et l'ordre est gardé au lâcher. Testé à la souris.
- **Le Manuscrit sur téléphone**
  - La barre tient sur une ligne qui défile.
  - Les panneaux s'ouvrent sous la barre (hauteur mesurée), sur un fond opaque.
- **Mémoire pleine** : un message prévient quand la mémoire de l'appareil est pleine et que les changements ne sont plus gardés. Les versions sont limitées à 8 par chapitre.
- **Nettoyage du CSS** : 12 Ko de règles mortes sont retirés, vérifiés par captures avant/après sur 13 écrans, sur téléphone et sur PC (seule l'horloge diffère).
  - Une première tentative trop large (100 Ko) cassait les classes construites dynamiquement. Elle a été annulée.

## Version 10 (17 déc., 14h40) : le Manuscrit retrouve les objets de la Station
**Le reproche de Brichel** : « Manuscrit n'a rien à voir avec la version de la Station, il n'y a même pas les objets ! »

**Ce qui est fait**
- **L'étagère est celle de la Station** :
  - « // MANUSCRIT · N LIVRES · N SCÉNARIOS », « Tes manuscrits », « Nouveau manuscrit » ;
  - le rayon « EN COURS D'ÉCRITURE », avec les vraies tranches et couvertures d'Alexandrie (livre relié ou codex) : le manuscrit choisi sort en couverture, un second toucher ouvre l'écriture ;
  - la rangée SCÉNARIOS, avec la page de titre (feuille 8,5 × 11, Courier, attaches laiton) ;
  - la notice : type, chapitres, mots, puis Écrire, « Relier : livre et papier » et Supprimer.
- **L'objet** (« Relier », ou le bouton L'objet dans l'éditeur) :
  - l'aperçu de l'objet, qui pivote doucement ;
  - Livre relié ou Codex ;
  - les 9 reliures d'Alexandrie (Grimoire, Toile, Gaufré, Doré, Cuir de nuit, Cathédrale, Astral, Art déco, Japonais), ou les 7 matières du codex, chacune avec son petit aperçu ;
  - la teinte (8), l'emblème (10 kanji), l'image de couverture et d'ambiance.
- **La page d'écriture** prend le papier et l'encre de l'objet choisi, comme dans le lecteur d'Alexandrie, et la couleur de la teinte pour la lettrine et le numéro de chapitre.
- **Les exemples** : Born X Burn en cuir de nuit (emblème 火), USF en codex holo, S.A.M en scénario.
- Technique : les fonctions d'objet d'Alexandrie acceptent maintenant des réglages imposés (format, reliure, matière, image), sans rien changer pour les livres d'Alexandrie.

**Reste différent de la Station** : l'atelier complet de l'objet (modèles rapides, papier et textures, âge, réglure), le studio d'impression, l'éditeur (bulle de mise en forme, plan, musiques par repères, publication).
- **À l'intégration finale, on prend le vrai Manuscrit de la Station, pas cette copie** (règle de Brichel : ne rien appauvrir).

## v11 — Le Manuscrit : la copie de celui de la Station (17 décembre)
- Moteur des pages de la Station copié tel quel (lib/ecriture.js, impression.js, scenario.js, manuscrit.js) dans `MSX`.
- CSS de la Station copié tel quel (manuscrit.css, manuscritFocus.css, et la part d'Alexandrie et du Codex qu'il utilise), limité à `.msx`. Variables `--lab-*` prises au thème de la fenêtre. Pas de cadres autour des boutons ni des champs.
- Étagère (Shelf), bureau (Writer : entête, onglets des chapitres, bords, rail Plan/Papier/Texte/Musique/Fiches/Retours/Médias/Publier, barre de mise en forme), ModeChip avec le registre des immersions, VersionChip (V1, V2… et les copies du chapitre), session Immersion, atelier du livre (BookAtelier) : même balisage, mêmes classes.
- Ce qu'on garde de l'essai : les post-its (accrochés à un paragraphe), le clic droit (et l'appui long) pour insérer, les musiques et images de l'appareil.
- Bug trouvé dans la Station (à corriger là-bas aussi) : revenir au chapitre précédent appelle `setPg(1e6)` sans borne, et la page reste blanche. Corrigé dans l'essai.
