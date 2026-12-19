# Alexandrie (Nexus OS) — décisions

Essai du 16 décembre au soir, dans l'artefact « Nexus OS — essai ».

## La direction
- **Néo-Alexandrie, Tokyo, an 4026.** Une bibliothèque où l'on a envie de se perdre et de découvrir. Légère, aérée, innovante, magnifique. Fini les étagères moches.
- **Les vrais livres de la Station** : 170 volumes, dans 9 salles, chacun avec son thème (polices, papier, encre, accent, ornement).

## Ce qu'on y trouve
- **Le hall** :
  - « Reprendre » : la couverture du livre en cours en volume, avec le chapitre et la progression ;
  - **Les univers** : des panneaux suspendus, un par monde (Bloodborne, Final Fantasy qui regroupe ses trois volumes, Elden Ring, Sekiro, Akira…), avec leur kanji, leur titre vertical et un numéro de porte (G-001…) ;
  - **Les salles** comme des lignes de métro : une couleur et une lettre par salle (L Lore, H Histoire, M Musique, C Cinéma, P Philosophie, J Japon, A Art, S Sciences, Lt Littérature), avec le kanji, le nom en japonais et le nombre de volumes ;
  - **Le mur des affiches** : chaque affiche emmène vers un volume au hasard de sa salle ;
  - **Trois portes au hasard**, qu'on peut retirer ;
  - **Mes lectures** : à lire, coups de cœur, lus.
- **Se perdre** (迷) : un bouton toujours là, qui ouvre un volume au hasard.
- **Une salle** :
  - un bandeau à sa couleur, avec son image ;
  - des filtres (Tout, Livres, VHS, À lire, Coups de cœur, Lus) ;
  - **le rayon vivant** : les tranches défilent (doigt, souris, flèches, molette, clavier), et le volume du centre sort du rayon et montre sa couverture ;
  - une vue en grille ; dans la salle Lore, une vue en panneaux.
- **Un univers** : son panneau, son résumé, ses volumes et « Dans la même atmosphère ».
- **La notice** : couverture, à propos, chapitres, durée de lecture, statut (à lire, coup de cœur, lu), liens pour aller plus loin, livres de la même atmosphère.
- **La lecture** dans le thème du livre :
  - page de titre, lettrine, citations, citations à l'ancienne, encadrés « À retenir », intertitres ;
  - les vidéos YouTube s'ouvrent sur YouTube (un artefact ne peut pas intégrer de lecteur) ;
  - taille du texte, lecture de nuit, progression gardée, « J'ai fini ce livre ».
- **Le catalogue** (la recherche de l'Atelier) : colonnes cote, titre, genre, salle, durée ; onglets Tout / Livres / VHS / Univers.
- **Clic droit et appui long** sur un volume ou un panneau : ouvrir, lire, statut, mettre ou retirer une image.

## Images
- Les images SteamGrid n'ont pas pu être récupérées : le réseau de l'espace de travail bloque Steam, et un artefact n'affiche que les images qu'on lui fournit. Couvertures et panneaux sont dessinés à partir du thème de chaque livre.
- Brichel a fourni 19 illustrations (Akira, Gantz, Air Gear, Fullmetal Alchemist, Lupin, Porco Rosso, Naruto, Dragon Ball, .hack, A Better Tomorrow, Police Story 2…). Elles servent :
  - de couvertures pour Akira, Gantz, Air Gear, Fullmetal Alchemist et Miyazaki ;
  - d'images pour 8 salles ;
  - pour le mur des affiches.
- Elles sont dans `alex/img/` de l'artefact privé. **Jamais dans GitHub.**

## Pour l'intégration dans la Station — à conserver absolument
L'essai ne montre que la navigation et la lecture de base. **Tout ce qu'Alexandrie sait déjà faire doit rester** :
- le collage (« Coller des livres ou des lots »), les lots, l'export, « Modifier (copier-coller) » ;
- l'écriture d'un livre dans l'éditeur de documents ;
- les jaquettes et les reliures (Gaufrée, Dorée, Cuir de nuit, Toile, Grimoire, Japonaise, Art déco), l'étui, le reflet, les éditions collector ;
- les thèmes de livre et leurs retouches ;
- les illustrations `@art` / `@img` (pleine page, contour), sans doublon, et l'illustration automatique ;
- les vidéos `@yt` lues dans le livre ;
- les artworks par défaut (Steam, Open Library, Wikimedia) et leur remplacement ;
- les titres à paraître ;
- les versions des livres, les copies modifiées, « Actualiser la bibliothèque » ;
- la lecture complète : cassettes, vinyles, nuit phosphorescente, lettrines, citations à l'ancienne ;
- Mes lectures synchronisées sur le serveur.

## Deuxième version (16 décembre, nuit) — décisions de Brichel
- **Deux objets seulement : le livre relié et le codex.** Plus de VHS dans Alexandrie : ça n'a aucun sens pour une bibliothèque.
- **Ce sont les vrais objets de la Station**, portés tels quels (`alexEdition.css`, `codex.css` et le cœur d'`alexandrie.css`) :
  - **livres reliés** : Gaufrée, Dorée, Cuir de nuit, Toile, Grimoire, Japonaise, Art déco, Cathédrale, Astral, avec la tranche à médaillons (emblème, cartouche, chapitres en chiffres romains) ;
  - **codex** : Lames, Lames fumées, Cristal (famille Lames), Strates, Céramique, Holo, Circuit (famille Strates), avec leur tranche usinée.
- **Jamais toujours le même** :
  - la reliure suit la salle et le livre (Japonaise pour le Japon, Grimoire ou Cathédrale pour les mondes gothiques, Toile, Dorée, Cuir de nuit pour l'Histoire…) ;
  - la matière du codex suit le thème (Circuit pour les mondes terminaux, Cristal pour le givre, Holo pour le néon…) ;
  - la couleur du cuir et de la toile vient de l'accent du livre.
- **Qui est quoi** : la salle Lore et les Sciences sont en codex, sauf les mondes gothiques et les royaumes en ruine, reliés en cuir. Toutes les autres salles sont en livres reliés.
- **Les objets gardent leur taille d'origine** (226 × 336) et sont mis à l'échelle de leur place. Les titres des tranches et des plats rapetissent pour tenir : rien n'est coupé.
- **L'ouverture** : la couverture se soulève sur la page de titre, puis la lecture commence.
- **Le plan des salles** : une ligne de métro de 9 stations (verticale sur téléphone).
- **Les univers** : quatre familles, Mondes, Cinéastes, Musiciens, Penseurs. Chaque panneau porte un motif tiré de la matière de son livre (trame, arches, washi, givre, étoiles…).
- **Le hall** : Reprendre, Univers, Salles, puis une seule section « Se perdre » (le mur des affiches, qui mène aux salles, et trois portes au hasard).
- **Les bandeaux** des salles sont recadrés loin du texte des affiches.
- **Dans la lecture** : la table des chapitres (☰).

## Troisième version — une âme par salle, grain de film (16 décembre, soir)

Même mise en page pour toutes les salles ; ce qui change, c'est l'ambiance : une matière en fond, une signalétique sur la bannière, la ligne de sol du rayon et la police du titre.

- **Lore 伝** : la brume, une lueur de lanterne rouge en bas, les runes 伝承記憶 verticales, une ligne de sol rouge qui brille. Cinzel.
- **Histoire 史** : du papier d'archive réglé sépia, un tampon rouge « ARCHIVES · 史料 », un sol couleur bois. Old Standard en italique.
- **Musique 音** : les sillons d'un disque dans le coin, un petit égaliseur qui respire (il s'arrête si le système demande moins d'animation), un sol en pointillés verts. Bebas Neue.
- **Cinéma 映** : la salle obscure (bandes noires en haut et en bas de la bannière), les perforations d'une pellicule sur les côtés, le faisceau du projecteur, « 上映中 · EN PROJECTION · SÉANCE 21:00 ». Cormorant.
- **Philosophie 哲** : le vide, un 無 immense et presque invisible, « Connais-toi toi-même. » Bodoni en italique.
- **Japon 和** : des vagues seigaiha en fond, un soleil rouge derrière le kanji. Shippori Mincho.
- **Art 絵** : une trame d'impression, un nuancier en haut de la bannière, « 原画 · PLANCHES ORIGINALES ». Playfair en italique.
- **Sciences 数** : un papier d'architecte quadrillé, des formules qui flottent (φ, e^iπ+1=0, Σ1/n², aleph). Sora. Les formules sont masquées sur téléphone.
- **Littérature 文** : une page de cahier avec sa marge rouge, un fleuron ❦. IM Fell.

Sur téléphone, les signes passent en haut à droite pour ne jamais couvrir le texte.

**Grain de film** : un grain fin se pose tout seul sur toutes les images, sans réglage :
- le fond d'écran, où il bouge légèrement comme une pellicule (seul élément animé, immobile si le système demande moins d'animation) ;
- dans le Drive : tuiles, couvertures de dossiers, À la une, cases, accès ;
- dans Alexandrie : bannières, salles, affiches, panneaux d'univers, couvertures avec image ;
- les widgets À la une et Accès rapide.
Le grain est fixe partout ailleurs, pour économiser la batterie.

## Quatrième version — l'air et les livres (17 décembre, nuit)
Brichel trouvait la troisième version serrée, sans les animations des livres, avec un hall sans livres et des salles moches. Il a aussi demandé un grain plus léger.
- **Le hall montre des livres d'abord** :
  - un grand carrousel de couvertures : celle du centre est de face, ses voisines sont tournées. On le fait glisser au doigt ou à la souris (avec élan), avec les flèches, la molette ou le clavier. En dessous : la salle, le titre, le sous-titre, Lire (ou « Reprendre · chap. N ») et La notice ;
  - puis des rangées aérées de grandes couvertures : Reprendre (avec la progression), Coups de cœur, À lire, Les grands mondes, Au hasard des rayons (« D'autres ↻ »), Les cinéastes, Ceux qui ont changé le son ;
  - enfin les salles, en grandes cartes qui défilent.
  - Les univers ne sont plus dans le hall : ils restent dans leur onglet. Le mur des affiches et les trois portes sont retirés.
- **Les animations des livres de la Station** : à l'arrivée dans le hall, les livres tombent et rebondissent sur leur place. Au survol, la couverture se soulève, tourne légèrement et un reflet la traverse. Au rayon, le volume du centre sort en pivotant de la tranche à la couverture, et les tranches se soulèvent au survol. Tout s'arrête si le système demande moins d'animation.
- **Les salles** : une salle par grand panneau en pleine largeur, avec son image, son kanji et quatre livres qui dépassent par le haut et s'écartent au survol. Plus de grille de petites cases ni de plan de métro.
- **Le rayon façon salle de projection** : plus haut, plus d'espace entre les volumes, des bords qui s'effacent. Le titre est centré entre deux flèches (aussi sur téléphone).
- Les ambiances de salle sont gardées, plus discrètes.
- **Grain** : sombre (des points noirs), à peine visible. Seul le fond d'écran bouge.

## Cinquième version — le calme, les pages, les commandes (17 décembre, nuit)
Décisions de Brichel : un hall sans doublon avec l'onglet Univers, ne plus voir les livres se tourner tout seuls, des salles avec une vraie identité, un onglet Commandes, des livres qui tournent leurs pages. « Rien dessiné de manière moche. »
- **Le hall** : le carrousel, puis Reprendre, **Mis à jour** (les derniers livres revus ou enrichis, avec « Nouveau / Enrichi / Revu » et la date, tirés de l'historique de la Station), Coups de cœur, **Dans la même atmosphère** (liée à la dernière lecture : même police, même accent, même salle) et **Au hasard des rayons**, tiré à nouveau à chaque visite. Les grands mondes, les cinéastes et les salles ne sont plus dans le hall.
- **Le rayon reste calme** : en faisant défiler, le volume du centre se soulève dans une lumière douce, mais il reste sur sa tranche. Il ne sort en couverture que si on le touche ; on le retouche pour la notice ; il reprend sa place quand on repart.
- **Animations** : plus de chute à chaque arrivée. Une apparition douce, une seule fois. Au survol, un léger soulèvement, sans reflet qui passe tout seul.
- **Les salles, chacune son décor** :
  - Lore : un autel dans la pénombre, trois volumes sous une lueur de braise ;
  - Histoire : une vitrine d'archives, une pile de volumes couchés ;
  - Musique : un bac à vinyles, les pochettes qu'on feuillette ;
  - Cinéma : la salle obscure, l'écran en haut, les volumes alignés comme des fauteuils ;
  - Philosophie : la page blanche, un seul livre, beaucoup de silence ;
  - Japon : le washi, le soleil rouge, un livre japonais posé devant ;
  - Art : la table lumineuse, une planche épinglée, des volumes posés au hasard ;
  - Sciences : le plan d'architecte, des codex alignés au millimètre ;
  - Littérature : la page du cahier, des volumes en éventail.

  Chaque salle a aussi sa police, plus d'espace entre les salles, et l'image passe une fois à gauche, une fois à droite. Sur téléphone, le décor passe au-dessus du texte.
- **L'onglet Univers devient Commandes** (les univers restent accessibles par la recherche et les notices). On y écrit un titre ou un sujet, on choisit une salle (ou « Je ne sais pas »), on dit ce qu'on veut y trouver et on ajoute des liens. Chaque commande est Demandée, En cours ou Livrée. Les commandes sont gardées dans la base de données de l'artefact (collection `commandes`, seul Brichel écrit). **Claude les lit avec `db_list` sur l'artefact « Nexus OS — essai » pour écrire les livres, puis passe la commande en « En cours » ou « Livrée ».** Sans connexion, elles restent sur l'appareil.
- **Les livres tournent leurs pages** : le chapitre est mis en pages (une page sur téléphone, deux pages côte à côte avec un pli au milieu sur un grand écran). On tourne au doigt (glisser, ou toucher le bord droit ou gauche), à la souris, à la molette ou au clavier (flèches, espace). Une ombre et un pli de lumière balaient la page. La page est gardée avec le chapitre, le pied de page affiche « p. 3 / 12 » et le chapitre, et la taille du texte garde la position.

## Sixième version — la grandeur, les lieux, le geste (17 décembre, nuit)
Brichel : « donner de la grandeur à Alexandrie, c'est une bibliothèque légendaire » ; on doit avoir l'impression d'entrer dans une grande salle ; le Lore, ce sont de grands mondes.
- **Le hall** : « Dans la même atmosphère » est retiré. Les salles sont remises en bas, en cartes avec leurs 3 livres, puis « Voir toutes les salles ».
- **Entrer dans une salle** : une grande entrée sur presque tout l'écran, avec le décor de la salle en grand, son nom immense dans sa police (la taille s'ajuste pour qu'aucun mot ne soit coupé), « SALLE 03 · 映画 · EIGA », et un sol en perspective qui fuit vers l'horizon sous une lumière venue d'en haut. Le carrousel du hall a la même voûte.
- **Chaque salle présente ses livres à sa façon** (on peut toujours revenir au rayon ou à la grille) :
  - Lore : **les mondes**, de grands panneaux de monde (le premier en pleine largeur), avec la couverture, le titre dans la police du monde et le résumé. Ils mènent à la page du monde ;
  - Histoire : **les archives**, une étagère de bois sous une lampe sépia, avec la cote sous chaque tranche ;
  - Musique : **le bac**, les pochettes en pile qu'on feuillette au doigt, avec le rebord du bac ;
  - Cinéma : **la projection**, le volume choisi au rayon est projeté sur un écran 2.39 au-dessus ;
  - Philosophie : **un à un**, un seul livre sur la page blanche ;
  - Japon : **l'alcôve**, le washi et le soleil rouge, un livre à la fois ;
  - Art : **la table lumineuse**, les livres posés un peu de travers, qui se redressent au survol ;
  - Sciences : **le plan**, la grille d'architecte, avec la cote et les mesures sous chaque codex ;
  - Littérature : **l'éventail**, ouvert depuis le milieu, sur la page du cahier.
- **Les polices se voient** : la police de la salle passe aussi sur les filtres, les titres de livre et les légendes, plus grande. Les graisses et les italiques des polices sont maintenant chargées.
- **Le rail de bord** : « 01 門 Hall · 02 館 Salles · 03 注 Commandes · 04 読 Mes lectures ». Le kanji de l'onglet actif s'allume et un repère lumineux glisse d'un onglet à l'autre. Sur téléphone, seul l'onglet actif garde son kanji. La recherche devient une barre de commande (« › »).
- **Glisser au doigt** : à gauche ou à droite, on passe d'une section à l'autre, et la page suit le doigt. Dans une salle, le même geste mène à la salle voisine, dont le nom s'affiche au passage. Le geste ne gêne ni les défilés, ni les rangées, ni le rayon, ni les champs.
- **Des passages fluides** : un glissé dans le sens du geste ou de l'onglet, et une entrée en profondeur quand on entre dans une salle.

## Septième version — l'architecture, la lumière, le voyage (17 décembre, nuit)
- **La rotonde** : le hall s'ouvre sur la grande salle ronde d'Alexandrie. On y voit un dôme avec son oculus, des arcs concentriques, des rayonnages qui montent vers la voûte et un faisceau de lumière, avec « Alexandrie » en Cinzel au centre. Les neuf salles sont des portes tout autour, à pointe taillée, avec leur image, leur lettre, leur kanji et leur nom, et un reflet sur le sol brillant. On fait tourner la rotonde au doigt, à la souris ou aux flèches ; toucher une porte fait entrer dans la salle.
- **Revenir aux salles** : un « ← Toutes les salles » en haut de chaque salle. Sous l'entrée, le plan des neuf salles : une lettre par salle, celle où l'on est allumée avec son nom. Toucher une lettre mène à la salle, et son nom s'affiche au passage.
- **La lumière suit l'heure réelle** : aube dorée, plein jour, crépuscule ambré, nuit bleue « lampes allumées ». Elle teinte l'oculus, la voûte et les faisceaux, et son nom s'affiche dans la rotonde.
- **L'entrée des salles** : un faisceau de lumière qui tombe, quelques poussières qui dansent dedans (moins sur téléphone, immobiles si le système demande moins d'animation), une enseigne verticale « 第三室 映 », et le reflet des livres sur le sol.
- **Le livre qui voyage** : quand on touche un livre, il quitte sa place et vole jusqu'à la notice en se soulevant. **La lecture, à l'intégration, se fera avec le moteur des Carnets** (pages tournées au doigt, deux pages sur ordinateur), comme les livrets.
- **Les ambiances sonores** (bouton « ♪ Ambiance », coupé par défaut, synthétisées, rien à charger, jamais pendant la Radio) :
  - Lore : la braise qui crépite ;
  - Histoire : le silence des archives et une horloge ;
  - Musique : le craquement du vinyle ;
  - Cinéma : le ronronnement du projecteur ;
  - Philosophie : un souffle ;
  - Japon : la pluie ;
  - Art : un crayon sur le papier ;
  - Sciences : un bourdonnement et des bips ;
  - Littérature : une plume.
- **La carte de lecteur** en tête de Mes lectures : « CARTE DE LECTEUR · Brichel », date d'inscription, numéro, et les compteurs En cours, Lus, Coups de cœur, À lire, Commandes.
- **La dorure** : au survol, une lumière dorée passe une fois sur le titre d'un livre ou d'un monde.
- **17 décembre, 1 h 50 — retours de Brichel corrigés** :
  - les filtres et le choix de vue ne sont plus des boutons en bulles. **Les filtres tiennent dans un seul bouton « Afficher · Tous les volumes ▾ »** qui ouvre tous les choix (Tous les volumes, Les livres reliés, Les codex, Mes coups de cœur, À lire, Déjà lus), avec le nombre de volumes pour chacun. **Les vues gardent leur nom écrit** (La projection · Le rayon · Grille), sans boîte, la vue choisie soulignée d'un trait lumineux ;
  - le plan aux lettres de couleur, incompris, est remplacé par « ← Précédente · Histoire · 03 / 09 · Suivante · Musique → » ;
  - le rayon ne laisse plus de vide : la rangée se cale entre ses deux bouts (le premier livre n'est plus seul au milieu de l'écran), et le rayon est moins haut sur téléphone.
- **Changer l'image d'une salle** : un bouton « ▣ Image » en haut de chaque salle, ou un clic droit / appui long sur la salle (page des salles, cartes du hall, portes de la rotonde, entrée). Le menu propose : Changer l'image de la salle…, Revenir à l'image d'origine, Sans image, Remettre l'image. L'image est gardée jusqu'à 1 400 px de large. Même chose qu'avant pour les livres et les mondes (clic droit / appui long › Mettre une image…).
