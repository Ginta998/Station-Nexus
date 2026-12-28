# Le planning et le compte à rebours (28 décembre 2026)

Demande de Brichel : le compte à rebours ne s'affichait pas pour « LC II », il ne se réglait pas depuis l'accueil, pas d'heure possible, page Planning laide, rien à supprimer.

## Une seule liste
`frontend/src/lib/sorties.js` : `useDates` réunit les œuvres datées, la suite des œuvres en ligne et les évènements écrits à la main. Le compte à rebours de l'accueil (`useProchaine`) et la page `/planning` lisent cette même liste.
- Un évènement lié à une œuvre datée ne s'affiche pas deux fois.
- Une date que le public ne voit pas se montre à l'artiste seul, avec le geste pour la montrer.

## Régler
`components/nexus/ReglerSortie.js` s'ouvre sur l'accueil et sur le planning : ce qui sort, le jour, l'heure, ce que voit le public (oui par défaut), l'âge s'il manque, puis Garder. Enlever la date ou supprimer demande deux touches.
La date d'un chapitre se change mais ne s'enlève pas ici : l'enlever le publierait.

## Un évènement avec une heure
`release_date` garde soit un jour (`2026-12-31`), soit un moment complet (ISO). Le rappel de la veille accepte les deux.

## La page
La prochaine en grand, puis les suivantes par mois. Les dates passées : l'artiste seul les voit, repliées, avec de quoi les supprimer.

Tests : `tools/ensemble/planning.py`, `planning2.py`.
