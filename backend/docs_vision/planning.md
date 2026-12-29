# Le planning et le compte à rebours (28 et 29 décembre 2026)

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

## La page (refaite le 29 décembre)
Brichel : « si j'ai dix sorties, comment on fait ? » et « il faut clairement une section planning en haut ».
- Le calendrier en haut, une affiche par jour. Il montre quatre semaines à partir de celle-ci ; les flèches vont aux mois entiers. L'artiste touche un jour vide pour programmer ; toucher un jour rempli montre sa sortie en grand.
- La prochaine en grand : affiche, mots, compte à rebours, « Préviens-moi » pour le visiteur, l'agenda.
- Ensuite, toutes les autres en liste. Les dates passées : l'artiste seul les voit, repliées, avec de quoi les supprimer.

## Les mots et le rappel
`components/nexus/Prevenir.js` est le même choix partout où une date se règle : planning, accueil, page de l'œuvre, Atelier.
`backend/rappels.py` envoie, toutes les minutes, à ceux qui reçoivent « Tout » et à ceux qui ont touché « Préviens-moi » pour cette sortie : une semaine avant, la veille, une heure avant, à la sortie. Une date réglée avant le 29 décembre n'envoie rien tant que l'artiste n'a pas touché « Garder » (la fiche le dit), sauf la veille des évènements, comme avant.
- Un rappel ne part qu'une fois par date, et jamais trop tard pour rester vrai. Un moment déjà passé quand la date est choisie n'envoie rien.
- Une sortie que le public ne voit pas ne s'annonce qu'à la sortie.
- Un évènement sans heure se rappelle à 18 h les jours d'avant, à 9 h le jour même.
- À la sortie, ceux qui suivent l'œuvre reçoivent leur notification habituelle, pas deux.

## « Préviens-moi »
`components/nexus/Previens.js` : le même bouton sur l'accueil, le planning et dans le monde d'une œuvre. Il vaut pour la prochaine sortie, puis s'arrête (`release_watch`, `pour: sortie`, `fini`) ; « Et la suite aussi » le prolonge. Une œuvre publiée à la main prévient aussi ceux qui l'attendaient (`sorti_main`). Avec un compte : une notification si l'appareil en reçoit, sinon un mail. Sans compte : un mail ; si la Station n'envoie pas de mails, on propose un compte. Sans notification ni mail possible, rien n'est noté et on le dit. Le planning demande toutes les cloches en une fois (`/watch/miennes`). Un nouvel appareil est réglé sur « Mes messages », jamais sur « Tout » : le Salon ne lui écrit pas.

## La date perdue du 31
« Tout publier » mettait en ligne une œuvre programmée sans effacer sa date : l'Atelier disait le 31, le planning rien. Le bouton laisse maintenant les œuvres programmées ; le serveur efface la date d'une œuvre mise en ligne ; le planning dit « déjà ouverte à ton public » s'il en reste une.

Tests : `tools/ensemble/planning.py`, `planning2.py`, `dix.py`, `annonce.py`, `deja.py`, `test_rappels.py`.
