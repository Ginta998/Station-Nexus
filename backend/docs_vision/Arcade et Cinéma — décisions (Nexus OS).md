# Arcade et Cinéma — décisions (Nexus OS)

17 décembre 2026, 02h30. Deux nouvelles salles dans le prototype Nexus OS, avec la même direction artistique que la Station. Le cadre : Néo-Tokyo en 4046, la dernière salle d'arcade et le dernier vidéoclub.

## Le principe
- **Technologie avant l'analogie.** Il n'y a jamais de rideau de fer. À l'entrée de l'arcade, l'enseigne se matérialise en hologramme (ゲーセン / NEXUS ARCADE), entourée d'une grille néon au sol et au plafond, de piliers de lumière et d'une ligne de scan.
- L'objectif : immersion maximale, beaucoup d'air, rien d'illisible.

## L'Arcade
- **L'allée des bornes.** Une borne holographique par console : NES, SNES, Game Boy, Game Boy Color, GBA et Mega Drive. Chaque borne a son fronton, son écran cathodique « INSERT COIN », son panneau et sa fente à pièces. On les parcourt au doigt, à la souris ou au clavier.
- **Une console, à la manière de la PC Engine mini.** Une bande de miniatures en haut, les boîtes en carrousel encadrées par des crochets lumineux, un bandeau avec le titre, et les commandes ◀ ▶ / Fiche / RUN ▶ Jouer.
- **Les boîtes** sont générées pour chaque jeu : diagonale à la couleur de la console, kanji, titre et bande de la console. L'usure augmente avec le temps de jeu. Un jeu jamais lancé reste sous blister. Il existe aussi une édition collector, avec liseré holographique et sceau.
- **La fiche** se présente comme une affiche technique : référence NX-xxxx, grille de données, code-barres, radar. Elle propose Jouer, Statut, Jaquette, Collector et Retirer.
- **La partie.** La cartouche entre dans la machine, puis l'écran cathodique s'allume. Un chrono tourne, avec Plein écran et Quitter. Le temps de jeu, le nombre de parties et la date de la dernière partie sont comptés.
- **Le hall** affiche aussi les Dernières parties et le Palmarès (top 5 du temps de jeu).
- On peut ajouter un jeu par le bouton ＋ Jeu ou en glissant le fichier sur la salle. Les jeux sont gardés sur l'appareil (IndexedDB), jusqu'à 64 Mo chacun.
- **Moteur : EmulatorJS 4.2.3**, sous licence GPL-3.0, avec les cœurs fceumm, snes9x, gambatte, mgba et genesis_plus_gx. Il est embarqué en local, sans aucun appel externe : la vérification de mise à jour et le CDN de secours sont coupés. Il fonctionne en local, mais **il n'est pas dans l'artefact**, parce qu'on ne publie pas de binaires qu'on ne peut pas relire. Dans l'artefact, la salle affiche « Moteur hors ligne ». Il sera branché à l'intégration dans la Station.
- **Aucune ROM commerciale.** On ne joue qu'aux fichiers de Brichel ou aux homebrews libres qu'il fournit.

## Le Cinéma
- **La façade.** Une marquise lumineuse « CE SOIR » annonce le film du jour (séance 21:00), sans texte qui défile tout seul, à côté d'une affiche holographique.
- **Le billet.** « Prendre un billet » imprime un billet avec salle, rang, place, date et code-barres, puis on clique « Entrer en salle ».
- **La vidéothèque.** Des rayons par type (films, séries, documentaires, courts métrages, clips). Chaque tranche de VHS porte NX VIDEO, le titre, le type, une pastille holographique et une étiquette « À RENDRE ». La mention VIERGE apparaît quand la cassette n'a ni lien ni fichier.
- **Le comptoir.** La boîte se retourne pour montrer le dos : résumé, « UN FILM DE Brichel » et « SOYEZ SYMPA, REMBOBINEZ ». Les actions sont Insérer, Le dos, Modifier, Jaquette et Retirer.
- **Pré-remplies :** S.A.M, Katana Kid, Liberty's Chroma et Blue Flower.
- **La salle.** Le noir se fait, la cassette entre dans le magnétoscope NX-4046 (compteur, PLAY, rembobinage, avance, stop, plein écran, éjecter), avec OSD et lignes de tracking.
- **Les sources vidéo :**
  - un fichier vidéo, gardé sur l'appareil, jusqu'à 1,5 Go ;
  - un lien https, qui s'ouvre hors de l'artefact (« Regarder sur YouTube »). On ne lit jamais YouTube avec un lecteur caché.

## Les widgets
- **Arcade** (S/M) : le dernier jeu lancé.
- **La séance du soir** (M/L) : une mini marquise, avec l'affiche en taille L.

## À l'intégration dans la Station
- Rapprocher l'Arcade de `ArcadeView.js` et `lib/arcade.js` (PLATFORMS, homebrews de test), et le Cinéma de `VhsShelf.js` et `StationCinema.js`.
- Héberger EmulatorJS et ses cœurs nous-mêmes. Le crédit GPL est dans `LICENSE.txt`.
- Les ROMs et les vidéos ne vont jamais sur GitHub.
