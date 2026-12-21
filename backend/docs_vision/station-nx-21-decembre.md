# Le soir du 21 décembre — Mannequin, Salle de jeux, fonds, Gothique, et la Station NX

Ce qui a été construit après la validation de Brichel (« d'accord pour tout, à part les coulisses »). Rien n'est encore poussé.

## Dans la vraie Station

**Le Mannequin** (artefact, rangé dans l'espace Images). Un modèle 3D à poser pour dessiner.
- Deux corps : un mannequin de bois (dessiné en code, pour tout le monde) et le squelette du pack acheté (allégé de 475 000 à 40 000 triangles, découpé en 15 parties articulées). Le squelette ne s'affiche que dans la Station : le fichier ne va jamais dans le dépôt public.
- Neuf poses de départ (Debout, Marche, Course, Assis, Garde, Penseur, Saut, Envol, Accroupi), « Miroir », « Remettre droit ».
- On touche une partie pour la plier (au doigt ou avec trois curseurs : plier, tourner, écarter). Le mannequin reste au sol.
- Lumière réglable (côté, hauteur), ombre portée, objectif de 18 à 135 mm, vues face, profil, dos, plongée, contre-plongée.
- « Garder cette pose » : les poses restent sur la Station (40 au plus). « Image » enregistre la vue en PNG.
- Moteur : three.js r128 (licence MIT), posé dans `public/modules/_nx/three.min.js` (pas de dépendance à un site extérieur).

**La Salle de jeux** (artefact, rangée avec le Salon, à côté de Détente à plusieurs). « Un peu comme Plateau » : huit jeux, à deux sur le même écran ou contre la Station.
- Échecs (règles complètes : roque, prise en passant, promotion ; la Station en trois forces), sur le plateau Wenrexa avec les pièces du pack CC0.
- Dames 8 × 8 : prise obligatoire, rafles, pions qui prennent en arrière, dames volantes.
- Duel de sorts : six éléments (Feu, Nature, Foudre, Eau, Ombre, Arcane), chacun en bat deux ; un élément qui bat l'autre double sa puissance. Les icônes viennent du pack de sorts.
- Mémoire des sorts : 12 paires de sorts.
- Puissance 4, Huit américain (cartes en pixel), Yams jusqu'à quatre joueurs, morpion (la Station ne perd jamais).
- Les sorts suivent le thème : l'élément le plus proche de la couleur de la Station revient plus souvent (thème rouge → plus de Feu).
- Le jeu en ligne entre deux Stations n'est pas fait : il faudra un serveur de parties.

**Fonds et thème.**
- Deux familles de fonds réservés : Espace (15, Wenrexa Space 10k) et Chaordic (11).
- Cinq thèmes, cinq décors au plus chacun : **Apogée** (昇, la Terre vue d'orbite, bleu, habillage Holo), **Nébuleuse** (雲, violet et turquoise, Verre), **Astre ardent** (陽, planètes en feu, orange), **Samhain** (灯, lanternes, crâne cornu, forêt rouge, Grimoire) et **Les Veilleurs** (影, l'orbe bleu et les ronces, avec le nouvel habillage Gothique : laque noire, double filet d'argent, capitales Cinzel, tout en CSS).
- Un seul fond n'est dans aucun thème : Chaordic 04 (gris presque vide). Il reste au choix dans les fonds.
- Les boules de Noël et les astéroïdes : retirés, comme demandé.

**Les sorts des récompenses.** Chaque récompense de quête reçoit son icône de sort (toujours la même pour une même récompense ; l'arcane pour un artefact, le feu pour un thème, la nature pour un fond, les spirales pour un album). On la voit sur la fiche de récompense, dans le journal, et elle tourne derrière le sceau des Sentinelles à la fin d'une quête.

**Les packs réservés.** Tout est dans `frontend/src/assets/prives/` (ignoré par git, seul le README est public) et passe aux artefacts par `window.NX_PRIVES`. Sans ces fichiers, chaque artefact garde un dessin à lui (pièces en caractères, runes pour les sorts, mannequin de bois).

**Installés une fois.** Le Mannequin et la Salle de jeux arrivent installés sur la Station (réglage `modules_dec21`, une seule fois ; on peut ensuite les masquer).

## La Station NX (artefact à part)

Une vraie copie de la Station (un artefact à part), avec la touche NX allumée partout. Dans la vraie Station, la touche est dans le code mais ne s'allume jamais : seule la Station NX l'allume (décision de Brichel, 21 décembre : « pour l'instant, c'est que dans l'artefact »).

« La magie n'est jamais seule, elle est toujours mécanisée. » Trois matières reviennent partout : le laiton, le verre du cristal, la lumière dedans.
- **Chaque artefact est alimenté** : un cristal NX dans sa barre de titre (toujours le même pour un même artefact), qui bat plus vite quand la fenêtre est devant ; une veine d'énergie qui court le long du cadre ; une lumière qui respire à l'intérieur, montant du bas ; deux rivets de laiton.
- **Les objets s'éveillent au toucher** : un anneau mécanique et quelques runes partent du doigt.
- **Les moments scellés** : la publication et le premier achat au Nexus Shop font frapper un sceau (roues dentées, anneau de runes, pistons, le cristal au centre, les lueurs GlareFlare, le mot « Scellé »). La quête accomplie garde sa cérémonie : la lumière NX passe derrière.
- **Le Cœur NX** dans la tour de contrôle : le réacteur d'Élise, un cristal tenu par trois anneaux de laiton ; son pouls suit ce qui vit sur la Station (comptes, œuvres).
- **Les incursions** : un champ de confinement hexagonal s'allume aux bords pendant que la couleur revient, la barre devient laiton et lumière. **Les lancements** : un cercle de runes tourne derrière l'objet qui s'ouvre. **L'Équipe** : portraits cerclés de laiton.
- Pas de coulisses (refusées). Le mode économe et « moins d'animations » calment tout.

## Ce qui reste
- Les archives arrivées abîmées à renvoyer : Crystal Signs V2, Skill Icon Pack 3, UI Medieval Interface, Chaordic Nature, UI Anime Backgrounds.
- Les ornements Dark Templar / Werdanta / Nesia ne sont pas encore dans l'habillage Gothique (il est tout en CSS pour l'instant).
- Le jeu en ligne entre Stations.
