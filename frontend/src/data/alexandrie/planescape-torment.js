const book = {
  id: "planescape-torment", title: "Planescape: Torment", sub: "Qu'est-ce qui peut changer la nature d'un homme ?", room: "lore", type: "recit", format: "vhs", cote: "LO-035", color: 25, emblem: "苦",
  about: "Un homme se réveille sur une table de morgue, le corps couvert de cicatrices et de tatouages. Il ne sait pas qui il est. Il ne peut pas mourir. Chaque fois qu'il meurt, il oublie. Dans une ville en forme d'anneau, au-dessus de l'infini, gouvernée par une dame silencieuse que personne n'ose regarder, il part à la recherche de toutes les vies qu'il a déjà vécues.",
  links: [
    { label: "Planescape: Torment (Black Isle Studios, 1999)", note: "Conçu par Chris Avellone et Colin McComb, publié par Interplay. Enhanced Edition par Beamdog en 2017." },
    { label: "Mark Morgan, bande originale", note: "Le compositeur de Fallout. Musique ambiante, chœurs, nappes sombres." },
    { label: "Planescape, l'univers de Donjons et Dragons (TSR, 1994)", note: "Créé par David « Zeb » Cook, illustré par Tony DiTerlizzi. Sigil, les plans, les factions." },
    { label: "Torment: Tides of Numenera (inXile, 2017)", note: "L'héritier spirituel, dans un autre univers, avec une partie de la même équipe." },
    { label: "Disco Elysium (ZA/UM, 2019)", note: "Le jeu de rôle qui a repris, vingt ans plus tard, l'idée d'un héros sans mémoire qui se bat surtout par la parole." },
  ],
  text: String.raw`
# Avant de commencer

Planescape: Torment est souvent cité comme le jeu de rôle le mieux écrit de l'histoire. Il est sorti en 1999, s'est mal vendu, et n'a jamais cessé depuis d'être redécouvert.

@art 4

C'est un jeu où l'on lit énormément. Des centaines de milliers de mots. Où l'on peut finir presque toute l'aventure sans se battre, en parlant. Où les statistiques les plus utiles ne sont pas la force ou l'agilité, mais la sagesse, l'intelligence et le charisme. Et où le héros n'est pas un élu, mais un homme qui a fait beaucoup de mal, et qui ne s'en souvient pas.

@yt LhD-QCb1fyY | Planescape: Torment, une rétrospective (en anglais).

# Ceux qui l'ont fait

Planescape: Torment est développé par Black Isle Studios, une division de l'éditeur californien Interplay, celle qui avait fait Fallout 2. Il utilise le moteur de Baldur's Gate, l'Infinity Engine, mis au point par BioWare.

@art g 2

Le concepteur principal et l'auteur de la plus grande partie du texte est Chris Avellone. Il avait travaillé sur Fallout 2, et deviendra une figure du jeu de rôle : Knights of the Old Republic II, Fallout: New Vegas. À ses côtés, le concepteur Colin McComb, qui avait écrit des suppléments pour l'univers Planescape sur table. Le producteur est Guido Henkel, dont le visage, maquillé et couvert de cicatrices, sert pour l'image du héros sur la boîte.

La musique est de Mark Morgan, le compositeur des deux premiers Fallout.

L'univers vient de Donjons et Dragons. Planescape est un monde de jeu de rôle sur table publié par TSR en 1994, créé par David Cook, que tout le monde appelle Zeb, et dessiné par Tony DiTerlizzi. Un monde fait de plans, des dimensions où vivent les dieux, les démons, les idées.

# Sigil

Au centre de tout, il y a Sigil, la Cité des Portes. C'est une ville en forme d'anneau, posée au sommet d'une montagne infinie, la Flèche, au milieu de nulle part. On ne voit pas de ciel, seulement l'autre côté de l'anneau, au-dessus de sa tête.

@art 1 | Sigil.

Sigil n'a pas d'entrée. On y arrive par des portes : n'importe quelle arche, n'importe quel cadre de fenêtre peut être un passage vers un autre plan, à condition d'avoir la bonne clé. Une clé peut être un objet, un geste, une pensée.

La ville est dirigée par la Dame des Douleurs. Elle ne parle pas. Elle flotte dans les rues, couronnée de lames. Son ombre tue. Ceux qui lui déplaisent sont enfermés dans des labyrinthes dont on ne sort pas. Les dieux eux-mêmes n'ont pas le droit d'entrer dans Sigil. Personne ne sait ce qu'elle est.

# La croyance

Dans l'univers de Planescape, la croyance façonne le monde. Les plans changent selon ce que croient ceux qui les habitent. Une idée partagée par assez de gens peut devenir un lieu, un dieu, une loi.

@art 5

C'est pourquoi Sigil est divisée en factions. Ce ne sont pas des partis politiques, mais des philosophies armées. Les Morts, qui pensent que la vie est une illusion et qu'il faut atteindre la Vraie Mort. Les Sensats, qui pensent qu'on ne connaît le monde qu'en l'éprouvant par tous les sens. Les Impitoyables, qui pensent que la justice doit s'appliquer sans exception. Et beaucoup d'autres.

Le jeu les appelle des philosophes avec des gourdins. C'est l'esprit de Planescape : chaque idée finit par avoir des conséquences physiques.

# Le réveil

Le héros se réveille sur une table de pierre, dans la Morgue, le bâtiment des Morts. On le prend pour un cadavre. Il ne sait pas son nom. Le jeu l'appelle le Sans-Nom.

@art g 1 | Le réveil.

Un crâne flotte à côté de lui et lui parle. Il s'appelle Morte. Il est bavard, drôle, menteur, et il prétend être son ami depuis longtemps.

Le Sans-Nom découvre que son dos est couvert de tatouages. Ce sont des instructions, laissées par lui-même, dans une vie précédente. Elles lui disent de ne pas paniquer, de trouver son journal, de trouver un certain Pharod.

Car le Sans-Nom est immortel. Quand il meurt, il se relève. Mais chaque mort lui prend une partie de sa mémoire, parfois toute. Il a vécu des centaines de vies, peut-être plus, et il ne se souvient d'aucune.

# La Ruche et Pharod

Le Sans-Nom sort de la Morgue et entre dans Sigil. Le premier quartier qu'il traverse s'appelle la Ruche. Des ruelles de rouille sous un ciel couleur de fumée, des lames qui hérissent les toits, des cadavres qu'on traîne dans la boue, des ramasseurs de morts qui les vendent à la Morgue au poids. Des voix partout, des marchandages, des menaces. Le Sans-Nom marche là-dedans sans savoir qui il est, et tout le monde semble le reconnaître.

@art 8

Il cherche Pharod, le nom inscrit sur son dos. Pharod est le roi des ramasseurs de cadavres, un vieux bossu qui vit au fond d'un village enfoui sous la Ruche, au milieu des ordures et des os. C'est lui qui a trouvé le Sans-Nom mort et l'a vendu à la Morgue. Pharod a sa propre peur : il sait qu'il ira aux enfers, et il cherche un objet, une sphère de bronze, qui pourrait le sauver. Il envoie le Sans-Nom la chercher. Au retour, Pharod est tué, et sa fille adoptive, Annah, une jeune tieffeline aux cheveux roux et à la queue nerveuse, suit le Sans-Nom en jurant qu'elle n'en a rien à faire.

# Les compagnons

Presque tous les compagnons du Sans-Nom l'ont déjà rencontré. Il ne s'en souvient pas. Eux, si.

@art g 3

Morte, le crâne, a une dette envers lui qu'il ne dit pas. Annah, une jeune tieffeline à la langue acérée, la fille adoptive de Pharod. Dak'kon, un githzerai, un guerrier mystique à la lame changeante, qui doit au Sans-Nom une obéissance absolue, et qui en souffre. Fall-From-Grace, une succube, une démone de la séduction qui a choisi la chasteté et tient une maison où l'on vient pour converser. Ignus, un mage qui brûle en permanence, un ancien élève du Sans-Nom, à qui il a appris à aimer le feu jusqu'à la folie. Nordom, un modron, une petite machine d'un plan de l'ordre absolu, qui s'est détaché de son réseau. Vhailor, une armure vide, animée par une seule conviction, la justice.

Morte cache le pire : il vient du Pilier des Crânes, une colonne de têtes de menteurs et de traîtres plantée aux enfers, qui hurlent pour l'éternité. Une ancienne incarnation du Sans-Nom l'en a arraché. Morte ne l'a pas suivi par amitié, au début, mais par dette, et parce qu'il a peur d'y retourner. Dak'kon, lui, a perdu la foi de son peuple, et c'est le Sans-Nom qui la lui a rendue, dans une autre vie, en échange d'un serment. Il porte un livre de pierre, le Cercle de Zerthimon, dont il récite les cercles comme des prières, et sa lame change de forme selon la clarté de son esprit.

Chacun d'eux est le fruit d'une décision prise par une ancienne incarnation du Sans-Nom. Le jeu est, au fond, un procès : celui d'un homme qui doit répondre de tous les autres qu'il a été.

# Morte, le crâne qui parle

De tous les compagnons du Sans-Nom, il y en a un qu'on rencontre dès les premières secondes, et qu'on n'oublie jamais : Morte. Un crâne. Un crâne flottant, bavard, sarcastique, qui vole à côté de toi et commente tout.

@art g 1

Morte est le premier visage que voit le Sans-Nom en se réveillant sur sa table de la Morgue. Il lui explique où il est, lui donne quelques conseils, se moque de lui, drague tout ce qui passe, et ment, beaucoup. Il est drôle, et dans un jeu aussi sombre, cette drôlerie est un souffle d'air. Mais Morte a un secret, comme tous ceux qui entourent le Sans-Nom. Il sait des choses sur ses vies passées qu'il ne dit pas. Et sa présence aux côtés du héros n'est pas tout à fait un hasard.

Il est l'exemple parfait de ce que Planescape fait de ses personnages : chacun commence comme une silhouette pittoresque, un crâne qui parle, une démone chaste, un githzerai silencieux, un homme en feu, et chacun se révèle, au fil des conversations, porteur d'une histoire profonde, souvent tragique, toujours liée à celle du Sans-Nom.

# Un jeu fait de mots

Planescape: Torment est un des jeux les plus écrits de l'histoire. Il contient une quantité de texte immense, plus que beaucoup de romans réunis. Les dialogues s'étendent sur des pages, avec des dizaines de réponses possibles, des branches, des souvenirs qui reviennent, des descriptions de gestes et de pensées.

@art g 2

Dans la plupart des jeux de rôle de son époque, on avance en se battant. Dans Planescape, on avance en parlant. Presque tous les problèmes peuvent se résoudre par la conversation, la ruse, la persuasion, la mémoire. Certains des moments les plus intenses du jeu sont de simples échanges, des dialogues où le Sans-Nom affronte ce qu'il a été, ce qu'il a fait, ceux qu'il a trahis.

Et ces mots ont un poids. Ce que tu dis change qui tu es. Le jeu suit ton alignement, la nature morale de ton personnage, au fil de tes réponses. Mentir, promettre, trahir, consoler : chaque choix laisse une trace. C'est un jeu où le langage est l'action principale, et c'est pour cela que tant d'écrivains de jeux vidéo le citent comme une révélation.

# Le moteur et l'époque

Planescape: Torment sort en 1999, développé par Black Isle Studios, la division d'Interplay qui a aussi créé Fallout. Il utilise le moteur Infinity Engine, celui de Baldur's Gate : une vue isométrique, des décors peints à la main, des combats en temps réel qu'on peut mettre en pause.

@art g 3

Mais là où Baldur's Gate raconte une aventure de fantasy classique, avec ses elfes, ses dragons et ses donjons, Planescape prend tous les codes du genre pour les retourner. Le héros n'est pas un jeune élu, mais un immortel amnésique et couvert de cicatrices. L'épée magique n'est pas le meilleur trésor, et les combats ne sont pas le cœur du jeu. Le décor n'est pas une forêt enchantée, mais une ville impossible, à la croisée de tous les mondes.

À sa sortie, il se vend modestement. Puis il devient une légende. En 2017, une réédition améliorée le rend à nouveau accessible, et une nouvelle génération de joueurs découvre pourquoi tant de créateurs le considèrent comme un des sommets de l'écriture dans le jeu vidéo.

# Les anciennes vies

Peu à peu, le Sans-Nom retrouve des fragments. Il découvre qu'il a été, selon les vies, un homme bon, un homme cruel, un homme calculateur, un homme paranoïaque.

@art 6

L'une de ses incarnations, la plus pragmatique, a écrit les tatouages et le journal. Elle utilisait les gens comme des outils. Une autre a posé des pièges pour ses propres successeurs. Le fantôme d'une femme, Deionarra, qui l'a aimé dans une vie passée, hante encore la Morgue. Elle est morte à cause de lui.

Et partout où il passe, il découvre des ombres. Des êtres sombres qui le traquent. On comprend plus tard ce qu'elles sont : chaque fois que le Sans-Nom ne meurt pas, quelqu'un d'autre meurt à sa place, quelque part dans les plans. Les ombres sont ces morts.

# Ravel

La clé du mystère s'appelle Ravel Puzzlewell, une guenaude de la nuit, une sorcière ancienne, enfermée dans un labyrinthe par la Dame des Douleurs. Le Sans-Nom la retrouve.

@art 2 | Ravel.

Ravel lui raconte. Il y a très longtemps, un homme est venu la voir. Il avait commis un crime si terrible qu'il serait condamné, après sa mort, à combattre pour l'éternité dans la Guerre sanglante, la guerre sans fin entre démons et diables des plans inférieurs. Il voulait le temps de se racheter. Il lui a demandé l'immortalité.

Ravel la lui a donnée. Mais pour cela, elle a séparé l'homme de sa mortalité. Et la mortalité, détachée de lui, n'a pas disparu.

Ravel lui pose aussi la question qui traverse tout le jeu. Qu'est-ce qui peut changer la nature d'un homme ? Le jeu ne donne pas de réponse unique. Chaque joueur répond à sa manière, et la réponse dit qui il est.

> What can change the nature of a man? | Ravel Puzzlewell, Planescape: Torment

# Curst et Trias

Pour trouver le Transcendant, le Sans-Nom doit sortir de Sigil. Il passe par la ville de Curst, une ville de traîtres et de menteurs, posée à la frontière d'un plan-prison. Dans les souterrains de Curst est enchaîné Trias, un ange déchu, un déva aux ailes brisées, qui dit connaître le chemin de la Forteresse des Regrets.

@art g 5

Trias parle bien. Il parle de justice, de rédemption, de ce que le Sans-Nom pourrait réparer. Il l'envoie dans les enfers de Baator chercher ce qui lui manque. Et pendant ce temps, Curst glisse : la ville tout entière, chargée de trop de trahisons, bascule dans Carceri, le plan-prison. Trias, qu'on appelle le Traître, trahit le Sans-Nom à son tour. Il faut le vaincre pour qu'il révèle enfin le chemin.

# Le Transcendant

Pendant toute l'aventure, quelque chose observe le Sans-Nom. Une silhouette, qu'on appelle le Transcendant. Il tue ceux qui pourraient aider le Sans-Nom à se souvenir.

@art g 4

Le Transcendant, c'est sa mortalité. La part de lui que Ravel a arrachée. Devenue un être à part entière, intelligente, puissante, elle n'a aucune envie de redevenir mortelle en rejoignant son propriétaire.

Il l'attend dans la Forteresse des Regrets, une citadelle au cœur d'un plan de vide et de mort.

# La fin

La Forteresse des Regrets est faite des regrets de tous ceux qui sont morts à cause du Sans-Nom. Ses murs gémissent. Les ombres y sont si nombreuses qu'elles forment une marée. Le Transcendant y tue les compagnons du Sans-Nom, un par un, sous ses yeux, pour le briser. Le Sans-Nom peut les ramener à la vie, s'il en a la force. Puis il affronte ses propres incarnations, les hommes qu'il a été, le Bon, le Pragmatique, le Paranoïaque, qui lui parlent avec sa propre voix. Enfin, le Transcendant. Il peut le combattre. Il peut aussi, si le joueur a appris assez de choses sur lui-même, simplement lui parler, et le convaincre de revenir en lui.

@art 3 | La fin.

S'il reprend sa mortalité, le Sans-Nom redevient un homme. Il peut mourir. Et il meurt. Il se réveille alors dans les plans inférieurs, au milieu de la Guerre sanglante. Il ramasse une arme. Il accepte sa peine. Il sait enfin qui il est.

!! CE QUE LE JEU DIT :: Le Sans-Nom a fui la conséquence de ses actes pendant des siècles, et chaque fuite a fait des victimes. La seule fin vraiment juste est celle où il cesse de fuir. Le jeu fait d'une mort assumée le sommet de son histoire.

# L'esprit plutôt que l'épée

Dans la plupart des jeux de rôle de son époque, on choisit d'être fort. On augmente sa force, son endurance, son habileté, pour mieux frapper et mieux encaisser. Planescape: Torment renverse cette logique. Les caractéristiques qui comptent vraiment sont l'intelligence, la sagesse et le charisme.

@art g 2

Plus ton personnage est intelligent, plus il a d'options dans les dialogues, plus il comprend ce qu'on lui dit, plus il peut démasquer un mensonge ou poser la bonne question. Plus il est sage, plus il retrouve de souvenirs de ses vies passées, plus il perçoit ce qui se cache derrière les apparences. Plus il est charismatique, plus il peut convaincre, apaiser, séduire, retourner un adversaire.

Le jeu peut presque entièrement se traverser en parlant. Il y a des combats, mais beaucoup peuvent être évités, et certains des moments les plus importants se résolvent par une conversation. Même l'affrontement final peut se terminer par des mots. C'est une rareté, encore aujourd'hui : un jeu qui récompense la réflexion plus que la force.

# Les factions de Sigil

Sigil, la cité des portes, est dominée par des factions. Ce ne sont pas de simples guildes ou des partis politiques. Ce sont des philosophies organisées, qui ont chacune leur vision du monde, et qui se disputent le contrôle de la ville.

@art g 3

Il y a ceux qui pensent que la vie n'est qu'une étape douloureuse avant la mort, et qui travaillent à la Morgue, où tu te réveilles au début du jeu. Il y a ceux qui veulent tout ressentir, toutes les sensations possibles, pour comprendre l'univers. Il y a ceux qui croient que tout est chaos, ceux qui croient que tout obéit à un ordre, ceux qui pensent que chacun est un dieu en devenir, ceux qui veulent punir tous les crimes sans exception. Chaque faction contrôle un service de la ville, une prison, un tribunal, une salle de réunion.

Tu peux rejoindre certaines d'entre elles. Et en le faisant, tu ne gagnes pas seulement des avantages : tu adoptes une manière de voir le monde. Le jeu te fait vivre de l'intérieur des philosophies différentes. C'est un cours d'histoire des idées déguisé en aventure.

# Un corps comme un carnet

Le héros du jeu, l'Anonyme, se réveille sur une table de la Morgue sans aucun souvenir. Et son corps est couvert de cicatrices et de tatouages. Certains de ces tatouages sont des messages. Ils ont été écrits par lui-même, ou par d'autres sur sa demande, dans une vie précédente, pour qu'il puisse se souvenir de l'essentiel à son réveil.

@art g 4

C'est une idée magnifique : le corps comme carnet de notes. Un homme qui oublie tout, régulièrement, et qui se laisse des instructions sur sa propre peau. Le film Memento, de Christopher Nolan, sorti un an plus tard, en 2000, reprendra une idée proche, avec un homme qui ne forme plus de nouveaux souvenirs et se tatoue des indices pour retrouver un meurtrier.

Au fil du jeu, on découvre que l'Anonyme a vécu des dizaines de vies, sous des personnalités différentes. Certaines étaient bonnes, d'autres cruelles, d'autres calculatrices. Chacune a laissé des traces, des journaux, des pièges, des amis, des ennemis. Le héros doit enquêter sur lui-même, comme sur un inconnu. Qui étais-je ? Et suis-je responsable de ce qu'ont fait ces autres moi ?

# Les compagnons, de plus près

Les compagnons de Planescape: Torment sont souvent cités parmi les plus mémorables de l'histoire du jeu vidéo. Chacun est une question philosophique incarnée.

@art g 5

Il y a Dak'kon, un guerrier githzerai, d'un peuple qui a échappé à l'esclavage. Il suit une philosophie exigeante, gravée dans un cercle de métal qu'il porte, et il doute. Il ne sait plus si ce qu'il croit est vrai, et ce doute menace littéralement son esprit. Il y a Annah, une jeune femme des bas-fonds, vive et méfiante, dont le sang mêle l'humain et le démoniaque. Il y a Fall-from-Grace, une créature venue des plans infernaux, qui a choisi de renoncer à sa nature et tient une maison où l'on vient satisfaire non pas ses désirs physiques, mais ses désirs intellectuels, en conversant. Il y a Ignus, un mage qui brûle en permanence, fou et dangereux. Il y a Nordom, une petite machine pensante, échappée d'une race de robots parfaitement ordonnés, qui découvre l'individualité. Et il y a Vhailor, une armure vide animée par la seule volonté de punir.

Chacun d'eux a un lien caché avec les vies passées du héros. Et chacun pose, à sa manière, la grande question du jeu : qu'est-ce qui peut changer la nature d'un être ? La foi, la volonté, l'amour, la souffrance, le choix ?

# Un jeu qu'on lit

Planescape: Torment contient une quantité de texte immense, souvent estimée à plusieurs centaines de milliers, voire autour d'un million de mots. Beaucoup plus qu'un roman. Les dialogues sont longs, ramifiés, pleins de descriptions, de pensées, de souvenirs. Chaque personnage, même secondaire, a quelque chose à raconter.

@art g 6

Cela fait peur à certains joueurs. Il faut lire, beaucoup, attentivement. Mais pour ceux qui acceptent, c'est une expérience littéraire unique. On ne regarde pas l'histoire, on la lit, et on y participe. On choisit ses réponses, ses mensonges, ses aveux. On peut être cruel ou tendre, sincère ou manipulateur. Et le texte s'adapte.

C'est pour cela qu'on compare souvent Planescape: Torment à un grand roman. Pas parce qu'il imite la littérature, mais parce qu'il utilise ce qu'elle a de plus puissant, les mots, au service d'une forme que seul le jeu vidéo permet : un récit où le lecteur décide.

# Un échec, puis un culte

À sa sortie, en 1999, Planescape: Torment s'est mal vendu. Le public de l'époque attendait des jeux de rôle plus classiques, plus héroïques, plus centrés sur le combat. La couverture de la boîte, dit-on, ne laissait pas deviner ce qu'était le jeu. Et son univers, très étrange, déroutait.

@art g 7

Mais les critiques l'ont adoré. Et au fil des années, il est devenu un classique absolu, cité par des générations de scénaristes et de créateurs de jeux comme une référence. Beaucoup de jeux narratifs d'aujourd'hui, qui accordent une place centrale aux dialogues, aux choix moraux, aux personnages complexes, lui doivent quelque chose.

En 2017, une version améliorée, adaptée aux écrans modernes, l'a rendu à nouveau accessible. La même année, un successeur spirituel est sorti, Torment: Tides of Numenera, financé par les joueurs eux-mêmes, avec certains membres de l'équipe d'origine.

C'est une histoire qu'on retrouve souvent dans cette bibliothèque : une œuvre trop singulière pour son époque, qui trouve son public plus tard, grâce à ceux qui l'ont aimée et n'ont pas cessé d'en parler.

# La mort qui ne finit rien

Dans presque tous les jeux, la mort du héros est un échec. On recharge une sauvegarde, on recommence. Dans Planescape: Torment, l'Anonyme est immortel. Quand il meurt, il se réveille un peu plus tard, souvent à la Morgue, parfois ailleurs. La mort n'est pas une fin de partie.

@art g 8

Le jeu s'en sert de manière brillante. Certaines énigmes ne peuvent être résolues qu'en mourant. Certains lieux ne sont accessibles qu'à travers la mort. Et surtout, cette immortalité devient le cœur de l'histoire. Pourquoi l'Anonyme ne peut-il pas mourir ? Qu'est-ce qu'il a perdu en échange ? Et qui paie le prix de chacune de ses résurrections ?

On découvre peu à peu que son immortalité a un coût, et qu'il n'est pas le seul à le payer. C'est une idée profonde : rien n'est gratuit, même pas l'éternité. Et derrière chaque avantage, il y a quelqu'un, quelque part, qui souffre pour le rendre possible.

# Le décor comme philosophie

Dans l'univers de Planescape, la croyance façonne la réalité. Si assez de gens croient en quelque chose, cela devient vrai. Des villes entières peuvent glisser d'un plan à un autre si leurs habitants changent de convictions. Des dieux naissent et meurent selon le nombre de leurs fidèles.

@art g 1

Cette règle donne au jeu une richesse incroyable. Les décors ne sont pas seulement des lieux : ce sont des idées devenues des pierres. Une ville qui ne croit plus en rien se désagrège. Un lieu où règne l'ordre absolu devient géométrique, froid. Le monde entier est une sorte de miroir des esprits qui l'habitent.

Pour un créateur d'univers, c'est une source d'inspiration immense. Et si, dans ton propre monde de fiction, les lieux reflétaient les croyances de ceux qui y vivent ? Si l'architecture, le climat, la lumière changeaient selon ce que pensent les personnages ?

# Choisir qui l'on est

À la fin d'une partie, chaque joueur a vécu une histoire légèrement différente. Pas seulement parce qu'il a pris d'autres chemins, mais parce qu'il a construit un autre Anonyme. Le jeu suit discrètement tes choix, tes mensonges, tes promesses tenues ou trahies, et il fait évoluer le caractère moral du héros en conséquence.

@art g 2

Certains joueurs finissent avec un Anonyme compatissant, qui a réparé une partie du mal de ses vies passées. D'autres avec un manipulateur froid, qui ressemble à ses pires incarnations. Le jeu ne te juge pas à l'écran. Il te laisse te regarder dans le miroir. Et c'est peut-être sa réponse, discrète, à sa grande question : ce qui change la nature d'un être, ce sont les choix qu'il fait, un par un, chaque jour.

# Ce que tu peux en prendre

Planescape: Torment t'apprend qu'un héros peut être défini par ce qu'il a fait et qu'il ignore. L'amnésie n'est pas un truc de scénario : c'est le sujet. Le joueur découvre en même temps que le héros la personne qu'il a été, et doit décider s'il l'accepte.

@art 7

Il t'apprend aussi à rendre chaque compagnon nécessaire. Tous sont liés au passé du héros, tous portent une part de sa faute. Un personnage secondaire n'est pas là pour aider : il est là pour révéler.

Et il t'apprend la puissance d'une question bien posée. Qu'est-ce qui peut changer la nature d'un homme ? Une œuvre qui pose une vraie question, et qui laisse le public y répondre, reste en lui longtemps après la fin.
`,
};
export default book;
