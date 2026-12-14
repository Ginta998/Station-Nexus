# Le son de la Station — Candy et inspirations (13 décembre 2026)

- Candy (Ocular Sounds) devient l'identité sonore de la Station ; Next-Gen UI Archive 1, 2, 3 (Ocular Sounds) pour les clics, écrans et alertes.
- But : retirer tous les sons fabriqués par le code, puis les anciens packs.
- Licence Ocular Sounds : usage commercial inclus à l'achat ; ne jamais remettre les fichiers à disposition tels quels.
- Harmonie : identité en do majeur et voisins (Cmaj7, Cmaj9, Fmaj7, Gmaj) ; côté sombre en do mineur.
- Tri en cours dans une page privée (98 sons, Garder / Non / Ailleurs).
- Splash Bunny proposé : ligne rouge qui monte, Bunny en cadre coupé, « STATION NEXUS » qui se verrouille sur l'accord signature, souffle de verre.
- Inspirations (images hors GitHub) : sélection façon NieR (vinyle + liste), boîtiers de CD façon jeu, sélection façon jeu de rythme. À réutiliser pour l'album, la Radio et le tri.

## Le tri fait (13 décembre) : 60 gardés, 35 non, 3 ailleurs
- Signature : 001, 002, 003, 004 (accords en do). Montées, souffles, cloches et impacts du splash : non. Les sons des mondes peuvent aussi servir de signatures.
- Quêtes 7, Équipe 9, Interface 9 (ouvrir, fermer, revenir, erreur : tous refusés, à remplacer), Mondes 10, Transitions 9, Effaceurs 12.
- Ailleurs : 015 → signature ou ouverture de jeux ; 018 et 020 → Effaceurs.
- Mise en page préférée : Boîtiers (boîtier de jeu PS1). Vinyle à finir. La page de tri est gardée pour les créations musique et la Radio.

## Le deuxième tri (13 décembre) : 25 gardés sur 44
- Gestes (4) : 099 Soft Snap 01 (Candy), 105 Engaged, 106 Stand By, 112 No Key Code (Next Gen UI). Il manque encore un son « revenir ».
- Démarrage (6, Next Gen UI) : 115 Ignition, 116 Online System, 118 Power Surge, 121 Initiate, 122 System Go, 123 Sequence Start.
- Jingles (11, Candy) : 124 à 135 sauf 133. Ils peuvent aussi servir de signature, de démarrage et de sons de mondes.
- Écrans (4, Next Gen UI) : 136 Maps, 137 Screen Stats, 140 Clearance, 141 Diagnostics Screen.
- Total des deux tris : 85 sons gardés (51 Candy, 34 Next Gen UI), plus 3 « ailleurs ».

## Les deux packs, bien séparés
- Candy (Ocular Sounds) : l'identité et la musique (signatures, jingles, mondes, Équipe, quêtes).
- Next Gen UI (Ocular Sounds) : l'interface et les machines (clics, écrans, démarrage, alertes).
- Ils restent séparés partout : dans la page de tri (filtre « Pack » et étiquette rose ou bleue sur chaque son), et plus tard dans la Station (un dossier par pack, crédits séparés).

## Le troisième tri (revenir) : 2 gardés
- 143 Hand Held Screen et 144 Heavy Device Screen (Next Gen UI). Les 10 autres ne sont pas retenus.
- 037 Soft Snap 02 : finalement non (le clic qui faisait mal à la tête).
- Bilan des trois tris : 86 sons gardés (50 Candy, 36 Next Gen UI), plus 3 « ailleurs ».

## Branchements (1.36.0)
- Chaque moment de la Station a son son : 53 moments en 8 familles (grands moments, quêtes, Équipe, Effaceurs, tour et Nexus OS, gestes, transitions, Radio). Liste : `frontend/src/data/branchements.js`.
- L'admin choisit dans Réglages › Son › Sons de la Station (champ `branchements` des réglages du site, validé côté serveur). Sans choix, la proposition joue.
- Les fichiers sont dans `frontend/public/sons/` : `candy/`, `nextgen/`, `compositions/` ; la liste est `frontend/src/data/sons.json`.
- Dix compositions (2 à 4 sons superposés : nappe qui monte, vrille, point) : trois splash (Aube, Surtension, Velours), matérialisation, quête accomplie, artefact gagné, Effaceurs, incursion, lancer un jeu, entrer dans la tour. En do majeur pour la lumière, en do mineur pour les Effaceurs.
- « Auto » joue désormais Nexus (Candy et Next Gen UI). Les packs fabriqués par code ne sont plus proposés ; les anciens packs enregistrés restent tous.
- Pluie, orage et vent fabriqués par code : remplacés par les enregistrements Weather Elements.
- Le splash de Bunny est en prototype (P13), trois versions, son au choix.
