const book = {
  id: "outer-wilds", title: "Outer Wilds", sub: "Les Nomaï et la boucle", room: "lore", type: "recit", format: "vhs", cote: "LO-018", color: 28, emblem: "環",
  about: "Un petit système solaire, un soleil qui explose toutes les vingt-deux minutes, un astronaute qui se réveille chaque fois au même feu de camp. Et des ruines laissées par un peuple disparu, qui cherchait la même chose que toi. Un jeu où la seule chose qu'on gagne, c'est de comprendre.",
  links: [
    { label: "Outer Wilds (Mobius Digital, 2019)", note: "Conçu par Alex Beachum, d'abord comme projet de fin d'études. À jouer sans rien lire avant." },
    { label: "Outer Wilds: Echoes of the Eye (2021)", note: "L'extension, plus sombre, presque horrifique. Elle ajoute un peuple et une autre réponse à la même question." },
    { label: "Andrew Prahlow, bande originale", note: "Timber Hearth, Travelers, End Times, Fourteen Billion Years." },
    { label: "Andreï Tarkovski, Solaris (1972)", note: "Pour la mélancolie du voyage spatial et de ce qu'on y cherche." },
  ],
  text: String.raw`
# Avant de commencer

Il faut que je te dise une chose avant tout : si tu n'as pas joué à Outer Wilds, ne lis pas ce livre. Ferme-le. Joue.

@art 4

Ce jeu a une particularité presque unique : tout ce qu'on y obtient, c'est de la connaissance. Pas d'arme, pas d'équipement, pas d'expérience à gagner. Dès la première minute, tu as tout ce qu'il faut pour aller jusqu'à la fin. Ce qui te manque, c'est de savoir. Et une fois qu'on sait, on ne peut plus jamais découvrir. Ce livre te volerait le jeu.

Si tu y as joué, ou si tu sais que tu n'y joueras pas, alors entre. Je vais remettre dans l'ordre une histoire que le jeu te laisse reconstruire toi-même, dans le désordre, en mourant beaucoup.

@yt KYlpUxFbgTM | Outer Wilds, la bande-annonce de lancement (2019).


# Ceux qui l'ont fait

Outer Wilds est développé par Mobius Digital, un studio de Los Angeles, et édité par Annapurna Interactive en 2019. Le jeu est né d'un projet d'études d'Alex Beachum à l'université de Californie du Sud. Beachum en est devenu le directeur créatif. Loan Verneau en a été l'un des principaux concepteurs. Le studio a été fondé par l'acteur et producteur Masi Oka.

@art g 2

La musique, faite de banjo, de guitare, d'harmonica et de cordes, est d'Andrew Prahlow. Ses morceaux sont joués dans le jeu par les autres astronautes, chacun avec son instrument.

# Âtrebois

Tu te réveilles près d'un feu de camp, sur une petite planète boisée, Âtrebois. Tu es un Âtrien, une créature bleue à quatre yeux, d'un peuple paisible de bûcherons et de bricoleurs. Aujourd'hui est un grand jour : c'est ton premier vol. Le programme spatial de ton village, les Outer Wilds Ventures, t'a choisi comme nouvel astronaute.

@art 1 | Âtrebois.

La fusée est faite de bois et de métal de récupération. Elle tient avec des clous. Le carburant, c'est un peu de tout. Les astronautes précédents sont déjà partis, chacun sur une planète différente, et on les entend jouer de la musique sur la radio, au loin.

Avant de décoller, tu vas voir le musée du village. On y garde une statue étrange, découverte dans des ruines : une statue des Nomaï, un peuple ancien qui vivait ici il y a très longtemps. Quand tu passes devant, ses yeux s'ouvrent. Elle te regarde. Elle s'éteint.

Tu décolles. Tu explores. Et au bout de vingt-deux minutes, le soleil explose.

Tu te réveilles près du feu de camp.

# La boucle

À chaque fois, c'est la même chose. Vingt-deux minutes. Puis le soleil devient une supernova, et une onde bleue engloutit tout le système. Et tu te réveilles, au même endroit, le même matin, avec le souvenir de tout ce que tu as vu.

@art 5

Personne d'autre ne s'en souvient. Tes amis astronautes répètent les mêmes phrases. Le monde recommence. Toi seul te souviens, depuis que la statue t'a regardé.

Alors tu fais ce que font les Âtriens : tu explores. Chaque boucle, tu vas quelque part. Tu lis les murs. Tu prends des notes dans le journal de ta fusée, qui relie automatiquement les indices entre eux. Lentement, une histoire se dessine.

# Le système

Le système est minuscule, et chaque planète est une énigme mécanique.

@art g 3

Les Jumelles du sablier, deux planètes qui tournent l'une autour de l'autre : l'une perd son sable, qui coule dans l'autre par une colonne, au fil des vingt-deux minutes. Ce qui est enterré au début est découvert à la fin.

Cassecreux, une planète creuse, dont la croûte s'effondre morceau par morceau dans un trou noir en son centre.

Le Géant des profondeurs (Giant's Deep), une planète d'eau parcourue de cyclones qui arrachent des îles et les lancent dans les airs.

Sombronce, une planète faite de ronces, plus grande à l'intérieur qu'à l'extérieur, où rôdent des poissons-lanternes géants et aveugles, qui ne chassent qu'au bruit.

Et une comète, l'Intrus, qui traverse le système sur une orbite très allongée. Et une lune qui n'est jamais au même endroit quand on la regarde.

# Les astronautes

Tu n'es pas le premier Âtrien parti dans l'espace. Avant toi, cinq autres ont décollé, et ils sont toujours là-haut, chacun seul sur son astre, chacun avec un instrument qu'il joue pour passer le temps. Avec ton signaloscope, tu peux capter leur musique à travers le vide, et suivre le son jusqu'à eux.

@art 9

Esker siffle sur la Lune d'Âtrebois, tout près de chez toi, seul depuis si longtemps qu'il ne sait plus très bien combien. Chert, l'astronome, joue de la batterie sur une des Jumelles du sablier ; au fil des boucles, s'il a remarqué que les étoiles s'éteignent, il panique, puis il trouve une forme de paix. Riebeck, l'archéologue, gratte un banjo sur Cassecreux, au milieu des ruines nomaï ; il a peur du vide, peur du trou noir sous ses pieds, peur de tout, et il est parti quand même. Gabbro joue de la flûte dans un hamac, sur une île du Géant des profondeurs, entre deux cyclones ; il est le seul à avoir compris la boucle, lui aussi, parce qu'il était près d'une statue nomaï, et il a décidé de la vivre en faisant la sieste. Feldspar, le plus légendaire de tous, le premier à avoir posé le pied sur une autre planète, a disparu depuis longtemps. On entend son harmonica quelque part. Il est perdu au cœur de Sombronce, sur un petit astéroïde de ronces, et il n'a aucune envie d'être sauvé.

Au village, il y a ceux qui sont restés : Slate, qui a construit ta fusée ; Hornfels, à l'observatoire ; Hal, qui a mis au point le traducteur qui te permet de lire les Nomaï ; et des enfants qui jouent à la cachette avec des modèles réduits de fusée. Ils parlent de toi comme d'un héros. Ils ne savent pas que tu as déjà vu le soleil exploser cent fois.

# Les Nomaï

Partout, il y a des ruines. Et sur les murs, des spirales d'écriture : les Nomaï écrivaient en conversations, chaque message répondant au précédent, comme des branches.

@art g 1 | Les Nomaï.

Peu à peu, tu fais leur connaissance. Ce ne sont pas des héros abstraits. Ce sont des gens. Ils se taquinent, se disputent, s'inquiètent les uns pour les autres. Ils ont des noms : Solanum, Pye, Poke, Annona, Mallow, Filix, Coleus. Il y a des enfants qui jouent à cache-cache. Il y a des amoureux. Il y a une scientifique qui aime les fleurs.

Ils sont arrivés dans ce système il y a très longtemps, des centaines de milliers d'années, avant même que les Âtriens existent. Ils suivaient un signal : celui de l'Œil de l'univers, une chose plus ancienne que l'univers lui-même, qu'ils vénéraient sans savoir ce que c'était.

Leur vaisseau a reçu le signal ici. Il s'est perdu dans Sombronce. Les survivants ont fui à bord de capsules, qui se sont écrasées sur plusieurs planètes. Ils se sont installés. Ils ont construit des villes, des tours, des observatoires. Et ils ont continué à chercher l'Œil.

# Le projet

Les Nomaï ne trouvaient pas l'Œil. Ils ont construit un canon géant pour envoyer une sonde dans toutes les directions possibles. Mais une sonde a très peu de chances de tomber sur la bonne.

@art 6

Alors ils ont imaginé un projet fou. Envoyer la sonde, et si elle ne trouve pas l'Œil, renvoyer l'information vingt-deux minutes dans le passé, et recommencer, encore et encore, jusqu'à ce qu'une sonde le trouve. Une boucle temporelle. C'est le Projet des Jumelles, caché au cœur de la Jumelle de cendre, l'une des deux planètes du sablier.

Mais pour envoyer des informations dans le passé, il faut une énergie colossale. L'énergie d'une supernova.

Les Nomaï ont donc construit une station à côté du soleil, pour le faire exploser. Ils ont débattu. Certains trouvaient l'idée monstrueuse. Les autres répondaient que la boucle effacerait l'explosion : chaque fois, tout recommencerait. Ils ont essayé. La station n'a pas suffi. Le soleil n'a pas explosé.

# Les grandes machines

Les Nomaï ont laissé derrière eux des machines immenses, et chaque planète en cache une. Sur le Géant des profondeurs, au-dessus de l'océan, flotte le canon de sondes orbital : c'est lui qui, toutes les vingt-deux minutes, tire une sonde dans une direction au hasard pour chercher l'Œil. Sur Cassecreux, une ville suspendue au-dessus du trou noir, et une forge où les Nomaï ont appris à voyager en passant par un trou noir pour ressortir par un trou blanc, de l'autre côté du système. Près du soleil, une station abandonnée, la Station solaire, accrochée à l'étoile comme un pou à un géant. Et au cœur de la Jumelle de cendre, sous le sable qui coule, une chambre scellée qu'on ne peut atteindre que pendant quelques minutes à chaque boucle, quand le sable s'est vidé.

@art 10

Chaque lieu est une énigme, et chaque énigme est une leçon de physique déguisée : la gravité, le temps, la lumière, l'observation. Tu ne gagnes pas de puissance au fil du jeu. Tu gagnes seulement du savoir. C'est la seule chose qui survit à la boucle.

# L'Intrus

Puis la comète est passée.

@art g 4

Les Nomaï y ont envoyé une expédition. À l'intérieur de l'Intrus, ils ont trouvé de la matière fantôme, une substance invisible et mortelle. Le noyau de la comète s'est ouvert sous la chaleur du soleil, et la matière s'est répandue dans tout le système.

Ils sont tous morts en quelques instants. Dans les ruines, tu trouves leurs derniers messages, interrompus au milieu d'une phrase. Des squelettes assis l'un à côté de l'autre, là où la mort les a surpris.

C'est le moment le plus triste du jeu. Tu as appris à les connaître, à les aimer. Et tu comprends qu'ils sont morts depuis des centaines de milliers d'années, d'un coup, sans avoir trouvé ce qu'ils cherchaient.

# Pourquoi le soleil meurt

Alors pourquoi la boucle fonctionne-t-elle maintenant ? Pourquoi le soleil explose-t-il ?

@art 2 | Pourquoi le soleil meurt.

Parce qu'il meurt. Naturellement. Personne ne l'a fait exploser. Il est simplement vieux. Et quand tu regardes le ciel nocturne avec attention, tu vois des étoiles disparaître, l'une après l'autre. L'univers entier arrive à sa fin. Tu as la malchance, ou la chance, d'être né au moment où tout s'éteint.

La supernova a enfin alimenté le projet des Nomaï. La boucle s'est déclenchée. Et comme les Nomaï ne sont plus là, la statue s'est liée au premier être vivant qui passait devant elle. Toi.

!! LE RETOURNEMENT :: Pendant tout le jeu, tu crois chercher comment empêcher la fin du monde. Tu découvres qu'on ne peut pas l'empêcher. Le jeu ne te propose pas de sauver l'univers. Il te propose de comprendre, et d'aller voir.

# La lune quantique

Il reste un mystère. La sixième position. Les Nomaï pensaient que l'Œil se trouvait dans un lieu qu'aucune sonde ne pouvait atteindre, et que la lune quantique, la lune qui change de place quand on ne la regarde pas, savait où.

@art 7

La lune obéit à des règles quantiques : elle n'existe à un endroit que si on l'observe. Pour atteindre son sommet, il faut apprendre ces règles, ne jamais la quitter des yeux, fermer les yeux au bon moment.

Et là-haut, dans la sixième position, il y a quelqu'un. Une Nomaï vivante. Solanum. Elle était sur la lune quand la matière fantôme s'est répandue, dans un état quantique qui l'a protégée. Elle t'attend. Elle ne parle pas ta langue, mais vous écrivez ensemble sur une pierre. Elle te demande si son peuple a trouvé l'Œil. Elle te demande ce qui est arrivé.

C'est une des rencontres les plus bouleversantes du jeu vidéo.

# L'Œil

Pour rejoindre l'Œil, il faut entrer dans le vaisseau des Nomaï, perdu au cœur de Sombronce, avec le cœur du projet qui alimente la boucle. On l'emporte. Ce faisant, on arrête la boucle. Ce sera la dernière.

@art g 5

On ouvre les coordonnées. On saute.

L'Œil de l'univers est un lieu quantique. Il est l'observateur. Il réagit à ce que tu regardes. Tu traverses une forêt d'arbres immenses, des images de l'univers qui se défait. Et à la fin, tu arrives à un feu de camp.

Autour du feu, les autres astronautes apparaissent, un par un, à mesure que tu les retrouves : Esker, Riebeck, Chert, Gabbro, Feldspar. Solanum, si tu l'as rencontrée. Chacun avec son instrument. Ensemble, ils jouent la musique que tu entendais depuis le début sur la radio. Tous les morceaux, enfin réunis.

Puis l'univers s'éteint.

Et quatorze milliards d'années plus tard, un autre naît. Une explosion de lumière. Des étoiles. Une planète. Quelque chose, peut-être, qui ressemble à la vie.

# Echoes of the Eye

L'extension ajoute un autre peuple. Caché dans le système, invisible aux instruments, un vaisseau en forme d'anneau abrite un monde intérieur, sombre, avec une rivière et des maisons de bois.

@art 3 | Echoes of the Eye.

Ses habitants, que les joueurs appellent les Étrangers, ont capté le signal de l'Œil bien avant les Nomaï. Ils sont venus. Ils ont compris ce que l'Œil était. Et cette vérité les a terrifiés : l'Œil annonçait la fin de leur univers. Alors ils ont décidé de ne plus savoir. Ils ont bloqué le signal pour que personne d'autre ne le trouve, et ils se sont réfugiés dans une simulation, un monde de rêve, où ils vivent pour toujours, morts dans la réalité.

Un seul d'entre eux a voulu dire la vérité. Ils l'ont enfermé dans un caveau, seul, pour l'éternité, au fond de la simulation, derrière des portes qu'il faut ouvrir dans le noir, en tenant une petite lanterne, pendant que des silhouettes aux yeux brillants te cherchent entre les arbres. On découvre leur histoire par des bobines de diapositives qu'on projette sur les murs, image par image, sans un mot.

Quand tu trouves le prisonnier, il ne parle pas ta langue non plus. Vous communiquez par des images, projetées sur un mur avec sa lanterne. Il te montre ce qu'il a voulu faire, et ce qu'on lui a fait. Tu lui montres, à ton tour, ce que tu as vu : l'Œil, et ce qui vient après la fin. Il comprend. Il pose sa lanterne, et monte dans une barque qui s'éloigne sur l'eau noire. Si tu l'as libéré, il apparaît à la toute fin, près du feu de camp, au bord de l'Œil, avec les autres.

C'est l'autre réponse à la même question. Les Nomaï voulaient voir, et sont morts en cherchant. Les Étrangers ont vu, et ont refusé.

# Ce que tu peux en prendre

Outer Wilds t'apprend que la curiosité peut être un moteur dramatique complet. Pas de méchant, pas de quête, pas de récompense. Seulement l'envie de savoir. Et elle suffit à porter des dizaines d'heures.

@art 8

Il t'apprend aussi la tendresse des traces. Les Nomaï n'apparaissent jamais vivants, sauf une. Tu ne vois que leurs mots sur des murs. Et pourtant, tu les aimes. Il suffit de quelques blagues, d'une dispute, d'une inquiétude, pour qu'un peuple disparu devienne des gens.

Et il pose la plus belle des questions sur la fin. Que fait-on, quand tout va s'éteindre ? Les Âtriens répondent comme on répond autour d'un feu : on se retrouve, on joue de la musique ensemble, et on regarde. Puis on laisse la place.
`,
};
export default book;
