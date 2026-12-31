# La Chronologie — l'évolution de la Station

14 décembre 2026. Une page qui montre toutes les grandes étapes de Station Nexus, dans l'ordre, avec ce qu'on voyait à l'écran.

## Où la voir
- **Public** : À propos de la Station, sous la vision et le créateur.
- **Tour de contrôle** : Projet › Vision › La Chronologie.

## Comment elle se lit
- **La frise** : à l'horizontale, on la fait glisser (au doigt, à la molette ou aux flèches). La salle au centre s'éclaire, les autres restent dans la pénombre.
- **Le récit** : de haut en bas. Sur grand écran, les salles sont en quinconce sur deux colonnes.
- **Les chapitres** : chacun a sa couleur d'ambiance, qui change en avançant. Les raccourcis en haut mènent à chaque chapitre.
- **Les captures** : posées comme de vrais téléphones ou écrans, qui flottent. Un appui les agrandit, on glisse pour passer à la suivante.

## Les dix chapitres (37 étapes)
1. La première Station (juillet – octobre) : le launcher rouge, Cosmic Bunny, les fiches, l'abonnement, le Salon, les membres, le planning, Big Picture. Musique arcade, façon PlayStation.
2. Le cosmos (octobre) : seize thèmes cosmiques, Rails, Carte, Arcade. Musique futuriste.
3. L'Atelier (fin octobre – novembre) : le Pont, la Radio, la direction Laboratoire, Alexandrie.
4. Les objets (novembre) : les œuvres en livres, VHS, cassettes ; le lecteur unique et les mondes.
5. Nexus OS (fin novembre – début décembre) : composer sa Station, les thèmes pixel et les tableaux (musique en albums itch.io), le lapin Stationexus.
6. Le Shop et les artefacts (décembre) : le Nexus Shop, le Manuscrit et le Codex, tous les artefacts.
7. L'Équipe et le monde (décembre) : l'Équipe Nexus, le monde de l'Effacement, le Voyage.
8. La voix et les gardiennes (mi-décembre) : les mondes refaits, Candy et Next Gen UI, les trois navigations, Sayuri qui garde les portes.
9. L'Atelier devient Nexus OS (16 – 18 décembre) : la fin des mises en page imposées, un bureau vierge avec widgets, dock et fenêtres, les artefacts devenus des applis ; un bureau qu'on habite (widgets à plusieurs formes, habiller en direct, Calme, veille, le grand test) ; le Navigateur, Ma galerie et les livres-journaux d'Alexandrie.
10. L'accueil qu'on compose (30 – 31 décembre) : les anciens rayons, la Station fictive des essais, Composer mon accueil, les deux menus (Composer et Thème).

## Ajouter une étape
- Une entrée de plus dans `frontend/src/data/chronologie.js` (date, titre, texte, points, et la bande-son si elle a changé).
- Les captures vont dans `frontend/src/assets/chronologie/` (importées en haut de chronologie.js : elles partent avec la version, sans mise à jour du serveur ; les anciennes restent dans `backend/docs_vision/chronologie/`) en .webp (environ 560 px de large pour un téléphone, 1120 pour un ordinateur).
- Avant d'ajouter une capture : flouter les affiches d'autres œuvres, les photos qui ne sont pas à nous, les visages et noms des membres, et toute adresse privée.
