

## C.S.C, les chiffres et le planning (25 décembre, midi)

Demande de Brichel : « C.S.C » dans la barre, les commandes dedans, de quoi gérer son activité et ses chiffres de manière professionnelle, les artefacts comme Stand à l'intérieur, et le planning dans Publier.

- **C.S.C** (Comptes, services, commandes) est dans la barre partout, téléphone compris. Cinq portes : Commandes, Mes services, Soutien, Mes chiffres, Simulateur. Les artefacts Stand, Échéances et Urssaf, Candidatures y ajoutent leur porte une fois installés.
- **Commandes** (`Commandes.js`, `offres.py`) : à répondre, en discussion, en cours, livrée, terminée. Prix, date, paiements reçus, reste, retard, notes privées. Accepter envoie l'accord au client dans la discussion. Une commande venue d'ailleurs s'ajoute à la main et a aussi son lien. Le client voit où en est la sienne, jamais les notes.
- **Mes chiffres** (`Chiffres.js`, `affaires.py`) : œuvres, soutiens, commandes et stand réunis, mois par mois, avec ce qui reste à recevoir et un fichier CSV. L'ancienne page /revenus y mène. Échéances et Urssaf reprend ces montants sans les recopier (les ventes en mode essai n'y vont pas).
- **Planning** (`Planning.js`) : une porte en haut de Publier. Un mois, les sorties d'œuvres, de chapitres, les annonces et les commandes à rendre. « Programmer une sortie » : un jour, une œuvre. Une œuvre sans âge conseillé n'est pas programmée : sa page s'ouvre.
- Les statistiques de visite s'appellent maintenant « Ton public », pour ne pas les confondre avec l'argent.

**Pas encore** : payer une commande par la Station, trouver un artiste par son métier depuis le Voyage, faire une facture.


## Les réparations après l'autocritique (25 décembre, 12 h 20)

- **Ce qui te revient** : les frais que Stripe a vraiment gardés sont lus chez Stripe, une fois par vente, puis gardés (`revenus.stripe`). Tant qu'ils manquent, la page le dit. Jamais estimés.
- **Urssaf** : l'artiste choisit la case de chaque source, une fois. Rien n'est compté avant. Le montant repris est celui payé par le client, avant les frais.
- **Accord du client** : proposer un prix ne suffit plus. La personne accepte sur sa page (`POST /offres/accord`), et seulement ce qu'elle a sous les yeux. Changer le prix ou la date demande un nouvel accord. « La personne m'a déjà dit oui » existe pour un accord donné ailleurs. Une commande ajoutée à la main ne demande rien.
- **Le client est prévenu** (discussion, et mail s'il l'a laissé) : proposition, livraison.
- **Un seul planning** : `/planning` se lit seulement. Il montre les œuvres annoncées, la prochaine suite de chaque œuvre et les évènements. Une œuvre cachée n'y est jamais. Tout se règle dans Publier › Planning.
- **Programmer** : l'âge manquant se demande sur place, la date reste.
- **Quatre portes** dans C.S.C ; le Simulateur est dans Mes chiffres.
- **Voyage, « De qui as-tu besoin ? »** : les services ouverts des autres Stations, par métier (`GET /voyage/services`). L'ordre change chaque jour, personne ne l'achète. On arrive sur la page du service, chez l'artiste.

**Reste** : payer une commande dans la Station, la facture, « Je cherche » (publier un besoin).


## Le tri : une seule façon de faire chaque chose (25 décembre, 13 h 10)

Brichel valide le tri fait à partir de Death Stranding, garde les widgets, et rappelle : un nouvel artiste n'a que le minimum (artefacts, widgets, thèmes) ; lui a tout, parce qu'il développe tout.

**Retiré ou fusionné, sans perdre le contenu**
- **Salon** : il se relit (Paramètres › Mon compte), il ne s'écrit plus (410). « Écrire à l'artiste » (Contact, `POST /ecrire`) ouvre une vraie discussion, sans compte, qui n'est pas une commande. Les messages privés entre membres s'arrêtent aussi.
- **Annonces aux visiteurs** : à la une seulement. Les anciennes se retirent encore dans Paramètres.
- **Monétisation** : l'ancien réglage est supprimé. C.S.C › Soutien.
- **Cockpit** : tâches, objectifs, étapes, contacts. L'agenda et Google Agenda sont dans Publier › Planning (« Toi seul »), le budget dans C.S.C › Mes chiffres › Mes dépenses. Mêmes données, rien de recopié.
- **Étagère et Bibliothèque** : « Ma collection » (`/bibliotheque`).
- **Bureau** : ses liens sont dans les signets du Navigateur. « Me concentrer » quitte Publier (Focus reste une appli).
- **Inbox, Note rapide, Une idée** : vérifié, tout s'écrit déjà au même endroit. Rien à retirer.
- **Paramètres** : 6 parties au lieu de 9. **Menu public** : 8 ou 9 entrées au lieu de 12.

**Un nouvel artiste** (`stations.depart = "leger"`, posé à l'ouverture d'une Station)
- Artefacts : Manuscrit, Carnets, Drive, Inbox, Cockpit (plus ce que tout le monde a : Maquettes, Journal, Discussion, Galerie, Navigateur, Shop).
- Thèmes : six (`THEMES_DEPART`), les autres s'allument dans l'atelier des thèmes.
- Bureau : Autour de toi, Publier, l'heure, Note rapide.
- Les Stations déjà ouvertes et la première Station ne changent pas.

**Bug ancien trouvé** : sur ordinateur, le bureau rangeait les widgets avant d'avoir mesuré l'écran ; certains partaient sur une deuxième page.
