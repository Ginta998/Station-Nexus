# La bulle, le Voyage, Mina et Inès, Envoyer à quelqu'un (25 décembre, soir)

Décisions de Brichel, et ce qui est en place.

## La bulle : deux modes
Équipe (on choisit d'abord à qui parler, rien ne démarre seul) et Messages (les discussions, inviter). La bulle rouvre sur le dernier mode. Un message qui arrive met une pastille sur Messages, sans changer de mode.
Un visiteur qui arrive : Mina dit bonjour et se présente. Les histoires de l'Équipe ne commencent qu'à partir de la quatrième conversation.

## Le Voyage : une seule page
La même dans la barre et dans le menu : Partir, Inviter, Visiteurs, Passeport. « Où veux-tu voyager ? », la carte d'embarquement, l'embarquement et le passeport restent.

## Mina et Inès
Mina, toujours la cheffe, accueille dans les Stations et au Voyage ; elle répond simplement. Inès tient le Marketplace, les prix, les ventes et les comptes ; Rei l'appelle pour ça. Aucune n'est conservatrice. Caractères, secrets, quêtes et liens inchangés.

## La barre
Créer, Publier, P.P | Applis | C.S.C, Voyage, Équipe. P.P : Promouvoir et partager.

## Écrire, envoyer, inviter : un endroit pour chacun
- **Écrire à quelqu'un pour la première fois** : « À qui veux-tu écrire ? », un prénom, ou un membre. Un prénom crée une discussion et un lien à lui envoyer. C'est le même écran depuis Messages, P.P et le widget.
- **Envoyer** : P.P, Envoyer à quelqu'un. On choisit d'abord la personne (jamais d'office), puis un message ou la grille des fichiers, tous métiers ensemble. Dessous, « Déjà envoyé » : Vu, Pas encore ouvert, ou le nombre de retours.
- **Inviter dans l'Atelier** : Voyage, Inviter.
- **Livraisons** n'est plus une appli : elles sont dans Discussion.

## Membres
La page montre qui a un compte sur la Station (Brichel, 25 décembre). « Écrire » sur chacun : une seule discussion par personne. Le membre la retrouve dans la bulle, connecté, ou par le lien du mail. Les membres ne s'écrivent pas entre eux.

## Prévenir quelqu'un qui n'est pas là (`backend/joindre.py`)
Message, fichier, retour sur un fichier, coup de sonnette, demande de visa, mot laissé, invitation, visa accepté.
- Sur le téléphone (si les notifications sont acceptées) et par mail, un par heure au plus. Jamais à quelqu'un qui a la discussion sous les yeux.
- L'artiste règle ses mails dans Paramètres. Un membre les coupe par le lien au bas du mail.
- Quelqu'un venu par un lien, sans compte ni mail : personne ne peut le prévenir. L'artiste lui envoie son lien. En arrivant, il voit d'abord ce qu'il a reçu.

## Voyage : l'embarquement une seule fois
La première visite joue l'embarquement en entier. Ensuite, seulement l'arrivée (deux secondes, un toucher la passe), puis sa porte (Brichel, 26 décembre : le voyage rapide garde sa cinématique). C'est pareil depuis le widget, une discussion ou une Station amie. L'arrivée montre l'image de la porte. « Mon visa » garde la carte et permet de revoir l'embarquement.

## Retirés le 25 décembre
Le menu sur le côté et la une en « Affiche ».

## Le Salon et les discussions : un seul endroit (26 décembre)
« Les deux sont liés, il ne faut pas les séparer. » Le Salon (tous les membres) est une conversation de la liste, avec les autres : dans la bulle, en grand, dans le widget et par le menu, « Messages » (`backend/salon.py`).
- Réactions sur tous les messages, les six du Salon d'avant : une par personne, la même l'enlève. Sur ordinateur, une grille d'emojis à côté du champ.
- Les anciens messages, réactions et sondages du Salon sont là. Les anciens messages privés avec l'artiste rejoignent sa discussion avec la personne ; ceux entre deux membres se relisent.
- L'artiste efface et met en sourdine, un membre signale. Le téléphone : les membres quand l'artiste écrit au Salon, l'artiste quand un membre y écrit.
- « Tous ensemble » s'appelle « Les invités » : ceux qui ont un visa pour l'Atelier.

## La sonnette : deux réponses (26 décembre)
Ouvrir, ou Pas maintenant. « Montrer mon écran » se propose une fois la personne là.

## Une Station plus légère (26 décembre)
La première page charge environ 40 % de code en moins : l'historique des versions, le Manuscrit, l'éditeur du journal, la Radio et les quêtes ne partent plus chez chaque visiteur avant d'être utiles. 49 outils inutilisés retirés du projet, l'ancien chat supprimé.

## Essayé au plus près du réel (26 décembre)
`tools/ensemble/vrai.sh vrai` : la vraie bibliothèque de mail et de vraies notifications chiffrées, reçues et ouvertes par un « facteur » local, dans un vrai Chromium de téléphone. Trouvé et corrigé :
- Le service qui reçoit les notifications ne s'installait pas sur un appareil neuf (la Station se charge en deux temps).
- Toucher une notification, Station ouverte, ramenait à l'accueil dans les Stations autres que la première.
- Une réponse dans les 40 secondes ne prévenait pas. La page dit maintenant quand elle se cache (`/salle/ferme`).
- Le chiffre sur l'icône ne redescendait plus ; un message reçu téléphone rangé était marqué comme lu.
- Le mail débordait sur téléphone et portait l'adresse postale de Brichel, pour toutes les Stations.
- Un mail refusé par le service bloquait les suivants pendant une heure.
Temps mesurés, 4G moyenne et téléphone moyen : la Station en 6 s, les messages en 4 à 5 s, l'Atelier en 10 s.
Reste à faire avec de vraies personnes : la vraie boîte mail, un vrai téléphone, le micro, un paiement.
