# Un geste a toujours une réponse, et trois vraies choses de plus (25 décembre 2026)

Brichel, 1 h 52 : « des fois j'appuie sur un bouton et rien ne se passe c'est assez catastrophique parfois ».

## Ce qui causait les pannes
- **Les affiches réduites bloquaient tout le serveur.** Mesuré : 24 grandes affiches demandées d'un coup, 9,3 s sans aucune réponse ; 0,2 s maintenant. Une affiche se réduit une seule fois, dans un fil à part, et se garde en base (`vignettes`).
- **Ouvrir un artefact gelait la Station** : sa page lisait le serveur de façon bloquante (`_nx/pont.js`). `ModuleFrame` lit tout avant, sans rien bloquer. Si les données n'arrivent pas, l'artefact ne s'ouvre pas vide (il aurait écrasé le travail gardé).
- Les images d'une page comptaient comme des « pages aspirées » : un accueil bien rempli pouvait fermer la Station à un visiteur.
- Stripe était appelé en bloquant le serveur.
- « Ma bibliothèque » (proposée après un paiement) n'avait plus d'adresse. Une page inconnue ramène à l'accueil.
- Les cartouches attendaient les polices sans limite : étiquettes blanches. 1,8 s au plus, et le nom s'affiche en attendant.
- Le cadre d'une autre couleur autour des artefacts : fond opaque du navigateur (color-scheme différent).

## La règle
`lib/reponse.js` : un geste qui tarde montre une ligne en haut ; un geste qui échoue sans que la page le dise affiche un message ; un formulaire vide ouvre son champ. `tools/boutons/muets.py` touche tous les boutons d'une page et relève ceux qui ne font rien.

## Rien d'inventé dans l'Atelier
Commandes, Candidatures, Stand, Podcasts et Comptes commencent vides. Le bouton SumUp du Stand, qui inventait deux ventes, est caché. « Le plus choisi » est retiré du Soutien. Sorties ouvre Publier : une œuvre n'a qu'une date.

## Travailler avec moi (`offres.py`, `/travailler`, Commandes)
Une page publique : une offre, son prix écrit par l'artiste, et le projet du client. Sans compte. La demande est une discussion ; son lien (`/demande/…`) ne donne accès qu'à elle, jamais à l'Atelier ni aux invités. Le travail part par les livraisons. Si le client a laissé son mail, il est prévenu des réponses (une fois par heure au plus). **Le paiement ne passe pas encore par la Station.**

## Crédits vivants (`credits_vivants.py`)
On relie une personne créditée à sa Station. La demande part quand l'œuvre est en ligne. Elle accepte dans Publier : son nom mène chez elle, et l'œuvre apparaît sur sa Station (« Avec d'autres artistes »). Le serveur seul pose le lien. Retirer l'œuvre ou le crédit retire tout.

## Soutenir une fois
Il n'existait pas : seul l'abonnement était construit. 3, 5, 10, 20 € ou un montant de 1 à 500 €, et un mot. Pas testé avec un vrai paiement Stripe.

## Mes comptes : un seul endroit (25 décembre, 10 h 27)
Brichel : « toujours simplifier et fusionner au maximum pour qu'un dyslexique qui déteste la technologie puisse bien se repérer ».
- Trois grandes portes, un mot d'état sur chacune : **Soutien** (une fois, chaque mois, tes formules), **Travailler avec moi** (ta page, tes demandes), **Recevoir l'argent** (prêt, à faire, mode essai).
- Une seule chose par écran, des phrases courtes, de grandes lettres. L'état s'écrit en mots (Ouvert, Fermé), jamais par la couleur seule.
- Le mode « Modifier » de la page Soutien n'existe plus : « Régler » ouvre Mes comptes. Paramètres y renvoie aussi. Commandes n'est plus un artefact à installer.
- `GET/PUT /admin/soutien` : chaque réglage part seul. Une formule que quelqu'un paie encore ne peut pas être retirée. « Mode essai » se dit clairement tant que la vraie clé Stripe manque.
- Les soutiens « une fois » comptent dans les revenus.

## Comptes et services (25 décembre, 10 h 39)
Brichel : « il faut que la personne gère tout », « tout le monde ne fait pas des portraits », « compte et services », « fusionner avec l'artefact de simulateur, un truc de base que tout le monde a ».
- **Quatre portes** : Mes services, Soutien, Recevoir l'argent, Simulateur. Commandes et Simulateur quittent le Shop et la liste des applis ; Créations et Sorties aussi, puisqu'elles ouvraient Publier.
- **Mes services** : « Que sais-tu faire ? » (dessin, musique, voix, écriture, vidéo, photo, design, jeu, scène, cours, autre). Un nom proposé, jamais un prix ni un texte inventé. L'artiste choisit son image, son prix (fixe, à partir de, à voir ensemble), son délai, ce qu'il doit savoir, et ses œuvres en exemple.
- **Sur la Station** : `/services`, une grande image par service, et la demande sur la page du service. Trois services se montrent aussi sur l'accueil, avant les Stations amies.
- **Simulateur** : les vrais prix de l'artiste. On bouge un trait, on voit ce qui reste. L'ancien calcul libre est derrière « Faire mon propre calcul ».
- Une notification mène au bon écran (`/atelier?etape=comptes/services`).
- Bug ancien corrigé : les images envoyées par un artiste hébergé ne s'affichaient pas (`mediaUrl`).

## Reste
Le paiement des commandes ; « Je cherche, je propose » ; Google (titres, plan du site) ; tester sur le vrai serveur.
