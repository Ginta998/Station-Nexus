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
