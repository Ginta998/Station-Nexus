const book = {
  id: "ramanujan", title: "Ramanujan", sub: "L'homme qui connaissait l'infini", room: "sciences", type: "recit", cote: "SC-002", color: 32, emblem: "∑",
  about: "Un employé de bureau de Madras, sans diplôme, écrit en 1913 à un mathématicien de Cambridge une lettre pleine de formules que personne n'a jamais vues. Six ans plus tard, il est membre de la Royal Society. Un an après, il meurt, à trente-deux ans, en laissant des cahiers que l'on n'a pas fini de comprendre.",
  links: [
    { label: "Robert Kanigel, L'homme qui connaissait l'infini (1991)", note: "La grande biographie, d'où vient le film." },
    { label: "Matthew Brown, The Man Who Knew Infinity (2015)", note: "Le film, avec Dev Patel en Ramanujan et Jeremy Irons en Hardy." },
    { label: "G. H. Hardy, L'Apologie d'un mathématicien (1940)", note: "Le petit livre où Hardy dit ce qu'il doit à Ramanujan, et pourquoi les mathématiques sont belles." },
    { label: "George Andrews et Bruce Berndt, Ramanujan's Lost Notebook", note: "L'édition, en plusieurs volumes, du cahier retrouvé en 1976. Pour les courageux." },
    { label: "L'infini, dans cette même salle", note: "Le livre sur l'infini et ceux qui ont essayé de le compter." },
  ],
  pics: ["commons:Srinivasa Ramanujan", "commons:Kumbakonam", "commons:Trinity College, Cambridge"],
  text: String.raw`
# Kumbakonam, et la lettre

Srinivasa Ramanujan est né le 22 décembre 1887 dans le sud de l'Inde, à Erode, et a grandi à Kumbakonam, une ville de temples, dans le pays tamoul. Sa famille était brahmane, pauvre. Son père était commis chez un marchand de saris. Sa mère, très pieuse, chantait au temple. La déesse de la famille s'appelait Namagiri, et Ramanujan dira toute sa vie que c'est elle qui lui donnait ses formules, en rêve, écrites sur sa langue.

Il était un enfant silencieux, obstiné, brillant à l'école. À onze ans, il épuisait les connaissances mathématiques des étudiants qui logeaient chez ses parents. À treize ans, il maîtrisait un traité avancé de trigonométrie et redécouvrait seul des résultats connus depuis un siècle. À quinze ans, il a mis la main sur un livre qui a décidé de sa vie : un recueil anglais, le Synopsis of Elementary Results in Pure Mathematics de George Shoobridge Carr, un manuel de révision pour étudiants, qui alignait des milliers de théorèmes et de formules sans démonstrations, ou avec des démonstrations très brèves.

Ce livre a été son unique maître. Ramanujan l'a traité comme un livre d'énigmes. Il a refait chaque formule, et il a continué, plus loin, beaucoup plus loin. Et il a pris l'habitude de Carr : écrire des résultats sans démontrer. Il notait ses découvertes dans des cahiers, par centaines, des formules sur l'infini, sur les séries, sur les fractions continues, sur les nombres premiers, souvent sans un mot d'explication. Le papier coûtait cher. Il travaillait sur une ardoise, avec une craie, qu'il effaçait avec son coude, et ne recopiait dans les cahiers que le résultat final.

Cette passion l'a perdu. Il a obtenu une bourse pour le collège. Il l'a perdue, parce qu'il ne travaillait que les mathématiques et échouait dans toutes les autres matières. Il s'est enfui, est revenu, a tenté un autre collège à Madras, a échoué encore. Il n'a jamais obtenu de diplôme. On l'a marié, selon la coutume, à une enfant de dix ans, Janaki, qui ne viendrait vivre avec lui que des années plus tard. Il était pauvre, malade parfois, sans emploi. Il allait de maison en maison, ses cahiers sous le bras, montrer ses formules à qui voulait bien les regarder.

Certains les ont regardées. En 1911, un professeur fondateur de la Société mathématique indienne, Ramaswami Iyer, l'a reçu et lui a ouvert le journal de la société : Ramanujan y publie son premier article, sur les nombres de Bernoulli. Un fonctionnaire du district, Ramachandra Rao, a d'abord cru à un imposteur, puis l'a écouté parler une heure, et l'a pris sous sa protection. Un autre fonctionnaire, passionné de mathématiques, lui a trouvé un emploi de commis au Port Trust de Madras, l'administration du port, à trente roupies par mois. Ses chefs l'ont encouragé à écrire à des mathématiciens anglais. Deux n'ont pas répondu, ou ont répondu poliment. Le troisième s'appelait Godfrey Harold Hardy.

Hardy avait trente-cinq ans. Il était professeur à Cambridge, l'un des meilleurs mathématiciens d'Angleterre, spécialiste de l'analyse et de la théorie des nombres. Un homme timide, excentrique, athée militant, qui ne supportait pas les miroirs et adorait le cricket. Il recevait souvent des lettres de fous qui prétendaient avoir démontré des choses impossibles.

En janvier 1913, il reçoit une lettre de Madras. Dix pages couvertes d'une écriture régulière, et d'une centaine de formules. L'auteur se présente : un employé de bureau, sans diplôme, qui a vingt-trois ans et qui a fait des mathématiques seul. Hardy la parcourt, la met de côté, agacé. Puis il y repense, toute la journée. Le soir, il la montre à son collègue et ami, John Littlewood. Ils passent la soirée dessus.

Certaines formules étaient connues. D'autres étaient fausses. Mais beaucoup étaient nouvelles, et certaines étaient extraordinaires. Hardy dira plus tard que quelques-unes l'avaient complètement terrassé, qu'il n'avait jamais rien vu de pareil, et qu'elles devaient être vraies, parce que personne n'aurait eu l'imagination de les inventer si elles étaient fausses. Il en conclut que l'auteur était un génie mathématique de premier ordre, comparable aux plus grands, Euler ou Jacobi.

Hardy répond. Il demande des démonstrations. Ramanujan, qui n'en a jamais écrit, envoie d'autres formules, et explique qu'il a besoin de nourriture pour son cerveau plus que de démonstrations. Hardy décide de le faire venir à Cambridge. Mais un brahmane n'a pas le droit de traverser la mer : c'est une souillure. La mère de Ramanujan refuse. Puis, raconte-t-on, elle fait un rêve où la déesse Namagiri lui ordonne de laisser partir son fils. En mars 1914, Ramanujan embarque pour l'Angleterre. Il a coupé sa touffe de cheveux de brahmane, il porte pour la première fois des chaussures fermées et une veste à l'occidentale. Pendant un mois, sur le pont du navire, il regarde la mer qu'il n'avait pas le droit de traverser. Sa femme est restée à Kumbakonam, chez sa mère. Il ne la reverra pas avant cinq ans.

# Cambridge

@art g 6

Ramanujan arrive à Cambridge en avril 1914. Quelques mois plus tard, la guerre éclate. Les jeunes gens partent au front, les collèges se vident, les vivres manquent. Ramanujan est végétarien strict, il fait sa cuisine lui-même dans sa chambre, avec ce qu'il trouve, souvent mal. Il a froid. Il ne connaît personne. Il ne se plaint pas.

Avec Hardy, il travaille. C'est l'une des plus étonnantes collaborations de l'histoire des sciences : un Anglais rigoureux, qui exige des preuves pour tout, et un Indien qui voit les résultats et ne sait pas comment il les voit. Hardy doit lui apprendre ce qu'est une démonstration, combler les trous de sa formation, sans briser ce qui fait son génie. Il dira qu'il a plus appris de Ramanujan que Ramanujan n'a appris de lui. Hardy aimait classer les mathématiciens sur une échelle de talent pur, de zéro à cent. Il se donnait vingt-cinq. Il donnait trente à Littlewood, quatre-vingts au grand Allemand David Hilbert. Il donnait cent à Ramanujan.

Ensemble, ils s'attaquent à une question qui paraît enfantine : de combien de manières peut-on écrire un nombre comme une somme de nombres entiers ? Le nombre 4 peut s'écrire 4, 3 + 1, 2 + 2, 2 + 1 + 1, 1 + 1 + 1 + 1 : cinq façons. Pour 10, il y en a 42. Pour 100, plus de cent quatre-vingt-dix millions. Pour 200, près de quatre mille milliards. On appelle cela les partitions d'un nombre. Personne ne savait les compter pour les grands nombres. Hardy et Ramanujan trouvent une formule qui donne une approximation d'une précision stupéfiante, et inventent pour cela une méthode nouvelle, qu'on appelle aujourd'hui la méthode du cercle. Elle sert encore, un siècle plus tard, dans de nombreux domaines.

Ramanujan publie, seul ou avec Hardy, une vingtaine d'articles. Il travaille sur les nombres hautement composés, ceux qui ont plus de diviseurs que tous les nombres plus petits. Sur les séries infinies. Sur des formules pour le nombre pi, si rapides qu'on s'en sert encore aujourd'hui, sous des formes améliorées, dans les ordinateurs qui calculent des milliers de milliards de décimales. Sur les propriétés étranges des partitions : il remarque, par exemple, que le nombre de partitions de 4, 9, 14, 19, et de tous les nombres qui finissent par 4 ou 9, est toujours divisible par 5. Personne n'avait vu ces régularités.

En 1918, il est élu membre de la Royal Society, l'académie des sciences britannique, l'un des premiers Indiens à recevoir cet honneur, et membre du Trinity College, le premier Indien. Il a trente ans.

Mais il est malade. Depuis 1917, il souffre, maigrit, tousse. Les médecins parlent de tuberculose. On pense aujourd'hui qu'il souffrait peut-être d'une infection parasitaire contractée en Inde. Il passe de sanatorium en sanatorium. Il fait une tentative de suicide, en se jetant devant une rame de métro à Londres ; le conducteur parvient à freiner.

C'est pendant cette maladie qu'a lieu l'histoire la plus célèbre. Hardy vient le voir à l'hôpital, à Putney, en taxi. Il lui dit, pour engager la conversation, que le numéro du taxi était 1729, un nombre plutôt ennuyeux. Ramanujan répond aussitôt que non, que c'est au contraire un nombre très intéressant : c'est le plus petit nombre qui puisse s'écrire de deux manières différentes comme la somme de deux cubes. Un cube de 1 et un cube de 12, ou un cube de 9 et un cube de 10. Depuis, les mathématiciens appellent 1729 le nombre de Hardy-Ramanujan, et l'on appelle nombres taxis ceux qui ont cette propriété.

# L'ardoise

Ramanujan ne travaillait presque pas sur du papier. Le papier coûtait cher, et il était pauvre. Il travaillait sur une ardoise, avec une craie, qu'il effaçait du coude à mesure qu'il avançait. Quand il était sûr d'un résultat, il le recopiait dans un cahier. Seulement le résultat. Pas le chemin.

@art g 1

C'est pour cela que ses cahiers sont si déroutants. Ils alignent des centaines de formules, l'une après l'autre, sans démonstration, sans explication, comme des vers sans brouillon. On y trouve des identités vertigineuses, des séries infinies qui tombent juste, des fractions qui se déplient à l'infini. D'où venaient-elles ? Ramanujan lui-même avait du mal à le dire. Il parlait d'intuition, parfois de rêves, de la déesse de sa famille qui lui écrivait des formules pendant son sommeil.

Les mathématiciens d'aujourd'hui pensent qu'il procédait par calculs immenses, par exemples, par essais, et qu'il voyait des régularités là où personne n'en voyait. Il manipulait les nombres comme un musicien manipule les notes, jusqu'à entendre l'harmonie. Puis il notait la mélodie, et passait à la suivante.

C'est ce qui a d'abord déconcerté Hardy, puis l'a fasciné. Pour un mathématicien de Cambridge, une formule sans preuve n'est rien. Pour Ramanujan, la preuve était un détail : il savait que c'était vrai. Hardy a passé des années à lui apprendre la rigueur, et des décennies, après sa mort, d'autres ont passé leur vie à démontrer ce qu'il avait simplement vu.

# Ce qu'est une partition

Pour comprendre une des grandes découvertes de Ramanujan, il faut un petit détour, et il est très simple.

Prends le nombre 4. De combien de façons peux-tu l'écrire comme une somme de nombres entiers, sans tenir compte de l'ordre ? Il y a 4 tout seul. Il y a 3 plus 1. Il y a 2 plus 2. Il y a 2 plus 1 plus 1. Et il y a 1 plus 1 plus 1 plus 1. Cela fait cinq façons. On dit que 4 a cinq partitions.

@art g 2

Pour 5, il y en a sept. Pour 10, quarante-deux. Et puis ça s'emballe. Pour 100, il y en a plus de cent quatre-vingt-dix millions. Pour 200, presque quatre mille milliards. Le nombre de partitions grandit à une vitesse folle, et pendant longtemps, personne ne savait le calculer autrement qu'en les comptant, une à une, ce qui devenait vite impossible.

Avec Hardy, Ramanujan trouve une formule qui donne, directement, une valeur extraordinairement proche du nombre de partitions de n'importe quel nombre. Pour la vérifier, un officier de l'armée britannique passionné de calcul, le major MacMahon, passe des semaines à compter à la main les partitions des deux cents premiers nombres. La formule tombe juste, à une précision qui stupéfie tout le monde.

Ramanujan découvre aussi, dans ces partitions, des régularités cachées. Par exemple, le nombre de partitions de 4, de 9, de 14, de 19, et ainsi de suite de cinq en cinq, est toujours divisible par 5. Personne ne l'avait remarqué. Lui l'a vu, en regardant une table de chiffres. C'est cela, le génie de Ramanujan : voir une musique dans une liste de nombres.

# Pi

Ramanujan avait une passion pour le nombre pi, ce rapport mystérieux entre le tour d'un cercle et son diamètre, dont les décimales ne s'arrêtent jamais.

@art g 3

En 1914, il publie une série de formules qui permettent de calculer pi avec une rapidité incroyable. Chaque nouveau terme de ses séries ajoute plusieurs décimales exactes, là où les méthodes connues avançaient péniblement. À l'époque, ces formules sont des curiosités. Personne n'a les moyens de calculer des millions de décimales.

Soixante-dix ans plus tard, les ordinateurs arrivent. En 1985, un informaticien américain, Bill Gosper, utilise une des formules de Ramanujan pour calculer pi jusqu'à plus de dix-sept millions de décimales, un record pour l'époque. Puis deux frères mathématiciens, les Chudnovsky, s'inspirent de ses séries pour en créer de nouvelles, encore plus rapides, qui servent toujours aujourd'hui à battre les records.

Il y a quelque chose de bouleversant dans cette histoire. Un jeune homme pauvre, sur une ardoise, dans une petite ville du sud de l'Inde, a écrit des formules qui attendaient, sans le savoir, des machines qui n'existaient pas encore.

# Les fausses fonctions thêta

La dernière lettre que Ramanujan envoie à Hardy, quelques mois avant de mourir, contient quelque chose de nouveau. Il est malade, épuisé, rentré en Inde. Et il annonce avoir découvert une nouvelle famille de fonctions, qu'il appelle des fonctions thêta fantômes, ou fausses fonctions thêta.

@art g 4

Il en donne des exemples, des propriétés, mais pas de définition générale. Il ne dit pas vraiment ce qu'elles sont. Pendant plus de quatre-vingts ans, les mathématiciens vont tourner autour de ces fonctions sans parvenir à les comprendre tout à fait. Elles ressemblent à des objets connus, elles en ont certaines propriétés, mais pas toutes. Comme des fantômes, justement.

Il faut attendre 2002 pour qu'un jeune mathématicien néerlandais, Sander Zwegers, comprenne enfin leur nature dans sa thèse de doctorat. Et depuis, ces fonctions ont trouvé des applications inattendues, jusque dans la physique théorique, dans les calculs sur les trous noirs. La dernière idée d'un homme mourant est devenue un outil de la science du vingt et unième siècle.

On ne sait pas d'où lui venaient ces fonctions. On sait seulement qu'il les a écrites dans la fièvre, qu'il savait qu'elles étaient importantes, et qu'il n'a pas eu le temps de les expliquer.

# Un héritage vivant

Ramanujan est mort en 1920, à trente-deux ans. Mais il n'a jamais cessé de travailler, d'une certaine manière : ses cahiers continuent de produire des découvertes.

@art g 5

Une revue scientifique entière porte son nom, consacrée aux domaines qu'il a touchés. Des prix récompensent chaque année de jeunes mathématiciens qui travaillent dans sa lignée. En Inde, le jour de sa naissance, le 22 décembre, est devenu la Journée nationale des mathématiques. Sa maison de Kumbakonam est devenue un lieu de mémoire.

Et surtout, des chercheurs du monde entier continuent d'ouvrir ses cahiers, d'y trouver des formules non démontrées, et de passer des années à comprendre ce qu'il avait vu en une nuit. Cent ans après sa mort, Ramanujan pose encore des problèmes aux plus grands esprits de la planète.

# Les formules qu'on n'aurait pas pu inventer

Quand Hardy a ouvert la première lettre de Ramanujan, en 1913, il a d'abord cru à une plaisanterie, ou à l'œuvre d'un fou. Il y avait des pages de formules, sans démonstrations, écrites dans une notation un peu personnelle. Certaines étaient déjà connues. D'autres paraissaient fausses. Et quelques-unes étaient si étranges que Hardy ne savait pas par où les prendre.

@art g 2

Parmi elles, il y avait des fractions continues : des fractions dont le dénominateur contient une autre fraction, dont le dénominateur contient une autre fraction, et ainsi de suite, à l'infini, comme un escalier qui descend sans fin. Ramanujan donnait leur valeur exacte, avec des nombres comme pi ou e, la base des logarithmes, mêlés de manière inattendue. Hardy a raconté plus tard, en substance, que ces formules le terrassaient : il n'avait jamais rien vu de semblable, et elles devaient être vraies, parce que personne n'aurait eu assez d'imagination pour les inventer si elles étaient fausses.

C'est un compliment extraordinaire de la part d'un des plus grands mathématiciens de son temps. Hardy, avec son collègue Littlewood, a passé la soirée à vérifier ce qu'il pouvait. Le lendemain, il savait qu'il avait affaire à un génie.

# La somme impossible

Dans une de ses lettres, Ramanujan écrivait une chose qui ressemble à une provocation. La somme de tous les nombres entiers, un plus deux plus trois plus quatre, et ainsi de suite à l'infini, serait égale à moins un douzième. Un nombre négatif, et une fraction, pour une somme de nombres positifs qui grandit sans fin.

@art g 4

Évidemment, si l'on additionne ces nombres de la manière habituelle, la somme ne vaut rien de fini : elle devient de plus en plus grande. Ramanujan le savait. Il avait même ajouté, dans sa lettre, qu'il craignait qu'on le prenne pour un fou en lisant cela. Ce qu'il voulait dire, c'est qu'il existe des manières plus subtiles d'attribuer une valeur à certaines sommes infinies, quand la méthode ordinaire échoue. Avec ces méthodes, que les mathématiciens appellent des procédés de sommation, cette somme impossible se voit associer la valeur moins un douzième.

Ce n'est pas un tour de passe-passe. Ce même nombre, moins un douzième, apparaît réellement en physique, dans certains calculs de la théorie des cordes et dans l'étude de forces entre des plaques métalliques très proches. Ramanujan, seul dans son bureau de Madras, avait retrouvé par intuition une idée que des mathématiciens européens avaient déjà approchée, et qui allait servir bien plus tard. C'était typique de lui : il arrivait à des résultats justes par des chemins que personne ne comprenait.

# L'intuition et la preuve

C'est le cœur du malentendu entre Ramanujan et les mathématiques de Cambridge. Pour un mathématicien professionnel, un résultat n'existe pas tant qu'il n'est pas démontré, pas à pas, de manière que n'importe quel spécialiste puisse vérifier chaque étape. Ramanujan, lui, voyait les résultats. Il les écrivait. Les démonstrations l'intéressaient peu.

@art g 1

Il avait appris presque seul, avec un vieux manuel anglais, le recueil de Carr, qui donnait des milliers de formules avec des démonstrations très brèves. Il en avait pris l'habitude : noter le résultat, passer au suivant. Il remplissait des cahiers entiers, et faisait ses calculs sur une ardoise qu'il effaçait avec son coude, pour économiser le papier, trop cher.

Hardy a passé des années à lui apprendre la rigueur, sans vouloir éteindre son intuition. C'était un équilibre délicat. Trop de rigueur, et Ramanujan risquait de perdre ce qui faisait sa force. Pas assez, et ses résultats ne seraient jamais acceptés. Hardy disait que ce qui lui manquait en éducation était compensé par une imagination prodigieuse, mais qu'il avait parfois tort, et qu'il fallait trier.

Car Ramanujan se trompait aussi. Certaines de ses formules sur les nombres premiers étaient fausses, et Littlewood a dû le montrer. Le génie n'est pas l'infaillibilité.

# Deux hommes que tout opposait

Il est difficile d'imaginer deux personnes plus différentes. Godfrey Harold Hardy était un professeur anglais, issu de la bonne bourgeoisie, élève des meilleures écoles, athée déclaré, passionné de cricket, timide, qui détestait qu'on le photographie et refusait de se regarder dans un miroir. Srinivasa Ramanujan était un brahmane du sud de l'Inde, profondément religieux, végétarien strict, qui priait sa déesse familiale et disait qu'elle lui inspirait ses formules en rêve.

@art g 3

Ils ne se comprenaient pas toujours. Hardy n'a sans doute jamais mesuré à quel point Ramanujan souffrait à Cambridge : le froid, la nourriture impossible à trouver pendant la guerre, la solitude, l'éloignement de sa femme et de sa mère, les lettres qui n'arrivaient pas. Ramanujan, par pudeur, ne se plaignait pas.

Et pourtant, leur collaboration a été l'une des plus fécondes de l'histoire des mathématiques. Ils ont écrit ensemble des articles fondamentaux, notamment sur les partitions des nombres. Selon une anecdote racontée par Paul Erdős, Hardy aimait noter les mathématiciens sur une échelle de génie naturel allant jusqu'à cent : il se donnait vingt-cinq, Littlewood trente, le grand David Hilbert quatre-vingts, et Ramanujan cent. Il a dit aussi que sa collaboration avec Ramanujan était le seul épisode romantique de sa vie.

# Les cahiers perdus

Après la mort de Ramanujan, en 1920, ses cahiers ont circulé entre les mathématiciens. Des milliers de formules, la plupart sans démonstration. Il a fallu des décennies pour les vérifier, les démontrer, les comprendre. Un mathématicien américain, Bruce Berndt, a consacré une grande partie de sa carrière à cette tâche, en publiant plusieurs volumes de commentaires.

@art g 5

Et puis, en 1976, il s'est passé quelque chose d'extraordinaire. Un autre mathématicien américain, George Andrews, fouillait des archives à la bibliothèque du Trinity College de Cambridge. Dans une boîte, parmi des papiers d'un mathématicien mort, il a trouvé une centaine de pages couvertes de l'écriture de Ramanujan, datant de sa dernière année, en Inde, quand il était déjà mourant. On l'a appelé le cahier perdu.

Ces pages contenaient de nouvelles idées, notamment sur ces fameuses fausses fonctions thêta, que Ramanujan avait décrites dans sa dernière lettre à Hardy. Andrews a comparé sa trouvaille à la découverte d'une symphonie inédite de Beethoven. Le travail de compréhension de ces pages continue encore aujourd'hui.

# L'Inde et son mathématicien

En Inde, Ramanujan est un héros national. En 2012, pour le cent vingt-cinquième anniversaire de sa naissance, le gouvernement indien a fait du 22 décembre, jour de sa naissance, la Journée nationale des mathématiques. Ce jour-là, des écoles organisent des concours, des expositions, des conférences. Sa maison de Kumbakonam, une petite maison de brique dans une rue étroite, est devenue un musée.

@art g 6

Son histoire est racontée aux enfants comme une leçon : on peut venir d'une petite ville, d'une famille modeste, avoir échoué à l'université, et devenir l'un des plus grands esprits du monde. Mais elle est aussi racontée avec une pointe d'amertume. Combien d'autres Ramanujan, en Inde et ailleurs, ne sont jamais tombés sur un Hardy pour lire leur lettre ? Combien ont fini employés de bureau, sans que personne ne voie ce qu'ils portaient en eux ?

Ramanujan a eu de la chance, au milieu de sa malchance. Une lettre envoyée à trois mathématiciens anglais : deux n'ont pas répondu, le troisième a compris. Sa vie entière a tenu à ce troisième.

# Le dernier cahier, et ce qu'on peut en retenir

En 1919, Ramanujan rentre en Inde, très affaibli. Il retrouve sa femme, Janaki, qui le soigne. Il continue à travailler, couché, jusqu'à ses dernières semaines. Il écrit à Hardy, en janvier 1920, une dernière lettre, où il annonce avoir découvert des fonctions nouvelles, qu'il appelle les fonctions thêta simulées, et en donne des exemples, sans définition précise. Il meurt le 26 avril 1920, à Kumbakonam. Il a trente-deux ans.

Ce n'est pas la fin. Ses cahiers, ceux de sa jeunesse, contiennent des milliers de résultats. Des mathématiciens passent des décennies à les démontrer, un par un. Le mathématicien américain Bruce Berndt y consacre une grande partie de sa carrière : il établit que presque tous sont justes. Beaucoup étaient en avance de cinquante ans sur leur temps.

Et en 1976, un autre Américain, George Andrews, fouille la bibliothèque de Trinity College, à Cambridge, dans des papiers légués par un mathématicien mort. Il trouve une centaine de feuillets de la main de Ramanujan, écrits pendant sa dernière année, en Inde. On l'appelle le cahier perdu. Il contient des centaines de formules nouvelles, notamment sur les fonctions thêta simulées de la dernière lettre. Pendant des décennies, personne ne comprend vraiment ce qu'elles sont. En 2002, un jeune mathématicien néerlandais, Sander Zwegers, montre enfin comment elles s'insèrent dans une théorie plus vaste. On découvre ensuite qu'elles servent à décrire, en physique, l'entropie des trous noirs. Ramanujan, mourant, couché à Kumbakonam, avait trouvé des objets dont la physique aurait besoin un siècle plus tard.

On se demande toujours comment il faisait. Ramanujan lui-même disait que la déesse lui montrait les formules. Hardy, athée, pensait qu'il voyait les mathématiques comme d'autres voient des paysages, par un mélange d'intuition, de calcul acharné sur des exemples, et d'une mémoire prodigieuse des nombres. Littlewood disait que chaque entier positif était pour lui un ami personnel.

Janaki, sa veuve, lui a survécu soixante-quatorze ans. Elle avait vingt et un ans à sa mort. Elle a vécu modestement à Madras, en couturière, a adopté un fils, et a passé une partie de sa vie à réclamer qu'on reconnaisse son mari, qu'on lui fasse une statue. Elle est morte en 1994. Elle disait qu'elle l'avait à peine connu, et qu'elle l'avait aimé.

Aujourd'hui, l'Inde célèbre chaque 22 décembre, jour de sa naissance, une journée nationale des mathématiques. Un livre de Robert Kanigel, L'Homme qui connaissait l'infini, paru en 1991, a raconté sa vie, et un film en a été tiré en 2015, avec Dev Patel dans son rôle et Jeremy Irons dans celui de Hardy.

Trois choses à garder.

La première est la place de l'intuition. Ramanujan voyait juste avant de savoir pourquoi. Hardy, lui, savait prouver ce qu'il voyait. Il a fallu les deux. Dans tout travail créatif, l'intuition et la rigueur ne sont pas ennemies : l'une trouve, l'autre vérifie, et l'une sans l'autre se perd.

La deuxième est ce que coûte un système qui ne reconnaît qu'une seule forme d'intelligence. Ramanujan a échoué à tous ses examens. Il aurait pu mourir commis de bureau, ses cahiers jetés après lui. Il a fallu un hasard, une lettre, un homme qui accepte de lire jusqu'au bout la lettre d'un inconnu. Combien de Ramanujan n'ont pas eu leur Hardy ?

La troisième est la beauté. Hardy disait que les mathématiques n'ont pas de place durable pour la laideur. Ramanujan cherchait des formules belles, symétriques, surprenantes, comme on cherche une image ou une phrase. Il savait qu'elles étaient vraies parce qu'elles étaient belles. Ce n'est pas une preuve. C'est souvent un bon début.
`,
};
export default book;
