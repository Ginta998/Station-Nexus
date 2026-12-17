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
