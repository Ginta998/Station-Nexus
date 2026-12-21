# Week-end du 20 décembre — entrée, fluidité publique, L'Art de la guerre

Demande de Brichel avant de partir : « la même fluidité partout, des transitions parfaites vers l'Atelier, Bunny lisible sur thème blanc,
plus de Station visible avant le splash, un livre sur l'art de la guerre avec une belle reliure ; puis pousse ».

## La première arrivée
- **Avant** : l'écran d'attente noir du HTML s'effaçait 0,12 s après le démarrage, mais l'intro n'arrivait qu'une fois les réglages reçus :
  on voyait la Station se monter, puis l'intro, puis la Station.
- **Maintenant** : l'écran d'attente reste jusqu'à ce que l'intro (accueil) ou le splash (Atelier) soit à l'écran ; c'est eux qui l'effacent
  (`window.__nxPreFin`). Hors intro, il s'efface après le premier dessin. Filet : 9 s. Une erreur affichée l'efface toujours.

## L'entrée dans l'Atelier
- **Le splash revenait 12 s après l'entrée** : le minuteur de secours lisait la phase figée à l'ouverture (« loading ») et rejouait la fin du splash
  par-dessus le bureau. Il lit maintenant la phase du moment, et une entrée terminée ne se rejoue jamais.
- **Le fondu gelait** (jusqu'à ~0,25 s sur un vrai téléphone) : le bureau se dévoile maintenant sous le splash encore opaque ; les 26 étiquettes
  des cartouches se dessinent une à une quand le navigateur est libre ; l'alerte de Sayuri attend la fin de l'entrée ; l'Atelier ne se redessine
  plus à chaque battement de la page d'entrée.
- **Thème clair** : les points de « NEXUS OS » relisent l'encre pendant l'animation et restent contrastés ; le fond change en fondu.

## Bunny sur thème blanc
- Dans les scènes de démarrage (`public/demarrage/index.html`), sur fond clair : visage sombre, trait d'accent assombri s'il est pâle,
  lettrage à l'encre du thème, version crème inversée (contour sombre).

## La Station publique et le reste
- Mesures au doigt, processeur ralenti ×4 : accueil, œuvres, univers, journal, étagère, planning, À propos, membres, soutien, partage, contact,
  Paramètres, Tour de contrôle, Vitrine, lecture (ouvrir, tourner les pages), Marketplace, Nexus Shop. Presque tout était déjà fluide
  grâce aux règles CSS réécrites le matin (voir « Gestes fluides — les règles »).
- **Nexus Shop** : 20 à 30 images lentes par geste → 3 à 8. Sections hors écran non dessinées (`content-visibility`), étiquette « Nouveau »
  en opacité, et partout (Station, Shop, Marketplace) **les animations décoratives en boucle se mettent en pause pendant le défilement**
  (API des animations, sans toucher aux styles) et repartent 0,24 s après l'arrêt du doigt.

## Alexandrie
- **L'Art de la guerre** (salle Philosophie, PH-013) : 16 chapitres, ~6 350 mots ; les treize chapitres du traité un par un, avec les citations
  traduites d'après Lionel Giles (1910, domaine public), l'épisode des femmes du palais (Sima Qian), les lamelles de Yinqueshan (1972),
  la postérité (Takeda Shingen, Amiot 1772, Giles 1910). Chaque chapitre finit par « Hors du champ de bataille ».
- **Reliure** : coffret velours laque `#4a1412`, motif « Plan » au fer doré `#d9b25a`, étui assorti ; intérieur washi, accent laque, ornement 兵.
- **Pagination** : un encadré qui passait à la page suivante laissait une boîte vide en bas de la page d'avant ; corrigé pour tous les livres
  (`lib/paginer.js`).
