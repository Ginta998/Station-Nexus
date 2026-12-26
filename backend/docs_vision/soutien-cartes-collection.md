# Soutenir, les cartes et Ma collection (26 décembre 2026)

## Décidé par Brichel
- **Une fois = un coupon** : reflet holographique, le mot de la personne dessus, le talon se déchire. **Chaque mois = une carte** : d'un seul tenant, jamais un coupon.
- **Pas de multicolore** : une seule teinte par carte, et un reflet blanc.
- **Chaque palier est à l'artiste** : nom, prix, avantages (s'il veut), image et couleur. Des modèles tout prêts selon les goûts, modifiables ensuite.
- **Bunny** gravé ton sur ton, discret. Un tampon = une encre, le nom, Bunny, la date, et de l'air.
- **Pas d'ombres portées** autour des œuvres et des cartes : elles se coupent et gênent la lecture. Pas d'image triste dans les modèles.

## La page Soutenir (`/soutien`)
Une fois : 3, 5, 10, 20 € ou « Autre » (1 à 500 €), et « Ton mot » (70 caractères) qui s'écrit sur le coupon. Bunny est plus content quand le geste est grand. Chaque mois : la carte du palier choisi et ses avantages. Seul ce qui est ouvert se montre.

## Régler (C.S.C › Soutien)
Un palier : sa carte devant soi, un modèle (25, en cinq univers) ou son image, sa couleur, son nom, son prix, ses avantages un par un. Des idées à toucher, jamais remplies d'office. Sans image, la carte prend la dernière œuvre.
**Avantages automatiques**, comptés par le serveur : œuvres payantes comprises dans l'abonnement, et suites en avance (réglage d'un chapitre ou d'un épisode, avec son palier). Les autres avantages, c'est l'artiste qui les tient.
Les images d'espace achetées ne sont proposées que sur la Station de Brichel.

## Ma collection (`/bibliotheque`)
L'œuvre en cours en grand, puis Terminé, Vu, À toi (achats), Tes soutiens, À découvrir. Appui long ou clic droit : ouvrir, marquer comme finie. Une carte terminée reste, éteinte, avec ses dates.

## Arrêter un abonnement
Toucher sa carte, elle se retourne : prochain paiement, « Arrêter », une confirmation. Ensuite « Jusqu'au… » et « Reprendre ». Un mail avec une référence. Le lien « Résilier votre contrat » en bas de page reste : la loi le demande.
Corrigé : la date de fin n'était jamais lue chez Stripe ; un abonnement arrêté restait « actif » à l'écran et pouvait s'arrêter deux fois ; après un don, la fête annonçait un accès à tout.

## Code
`backend/server.py` (`_abonnement`, `_offerts`, `/membership/cancel`, `/membership/reprendre`, `/admin/soutien`), niveau serveur 10. `pages/SupportPage.js`, `pages/Shelf.js`, `components/CarteSoutien.js`, `MaCarte.js`, `TamponBunny.js`, `lib/soutien.js` (modèles), `nexusos/Palier.js`. Tests : `tools/ensemble/acte24.py`, `attaque.py` (691).

## Reste
Un vrai paiement Stripe : un don, une carte, l'arrêter, la reprendre. Le banc d'essai utilise un faux Stripe.
