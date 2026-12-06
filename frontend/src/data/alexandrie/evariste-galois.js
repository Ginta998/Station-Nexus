const book = {
  id: "evariste-galois", title: "Évariste Galois", sub: "Une nuit pour tout écrire", room: "sciences", type: "recit", cote: "SC-003", color: 280, emblem: "∑",
  about: "Il a vingt ans. Demain matin, il doit se battre en duel. Toute la nuit, il écrit à un ami une longue lettre pleine de mathématiques, en griffonnant dans la marge qu'il n'a pas le temps. Le lendemain, il est blessé. Il meurt le jour suivant. Évariste Galois, révolutionnaire, deux fois recalé à Polytechnique, emprisonné, a inventé à dix-huit ans une idée qui a changé les mathématiques. Il a fallu quatorze ans pour que quelqu'un la comprenne.",
  links: [
    { label: "La lettre à Auguste Chevalier (29 mai 1832)", note: "Le testament mathématique, écrit la veille du duel." },
    { label: "Alexandre Astruc, Évariste Galois (1965)", note: "Un court métrage sur sa dernière nuit." },
    { label: "Caroline Ehrhardt, Évariste Galois (2011)", note: "Une étude historique qui démêle la légende." },
    { label: "Le Lycée Louis-le-Grand, Paris", note: "Où il a découvert les mathématiques, et s'y est ennuyé dans tout le reste." },
  ],
  pics: ["commons:Evariste Galois", "commons:Lycée Louis-le-Grand", "commons:Sainte-Pélagie prison", "commons:Bourg-la-Reine"],
  text: String.raw`
# La dernière nuit

Le 29 mai 1832, à Paris, un jeune homme de vingt ans est assis à une table, à la lueur d'une chandelle. Il écrit. Vite, très vite. Des formules, des équations, des théorèmes, des démonstrations. Parfois, il s'arrête, et griffonne en marge quelque chose qui n'a rien à voir avec les mathématiques. Puis il reprend. Il sait qu'il n'a pas beaucoup de temps. Le lendemain, à l'aube, il doit se battre en duel. Il pense qu'il va mourir.

@art g 1

Il écrit à son meilleur ami, Auguste Chevalier, une longue lettre où il essaie de résumer tout ce qu'il a découvert. Il lui demande de publier cette lettre, et de la soumettre aux deux plus grands mathématiciens d'Europe, Jacobi et Gauss, pour qu'ils donnent leur avis, non sur la vérité, mais sur l'importance de ses théorèmes. Il espère qu'un jour, des gens trouveront profit à déchiffrer tout ce gâchis. Ce sont presque ses mots.

Le lendemain matin, il se bat. Il est blessé au ventre. Il est abandonné sur place. Un paysan le trouve et le conduit à l'hôpital. Il meurt le 31 mai, à dix heures du matin, dans les bras de son frère cadet, Alfred, qui pleure. Il lui aurait dit : ne pleure pas, j'ai besoin de tout mon courage pour mourir à vingt ans.

Il s'appelait Évariste Galois. Et ce qu'il avait écrit cette nuit-là, et dans les mois précédents, allait transformer les mathématiques. Je vais te raconter son histoire. Elle est faite de génie, de colère, d'injustice, et de malentendus. Et aussi de quelques légendes, que je t'aiderai à démêler.

# Bourg-la-Reine

Évariste Galois naît le 25 octobre 1811, à Bourg-la-Reine, un village au sud de Paris. Son père, Nicolas-Gabriel Galois, dirige une pension pour garçons. C'est un homme cultivé, libéral, républicain dans l'âme, qui écrit des petits poèmes. Il deviendra maire du village. Sa mère, Adélaïde-Marie, est une femme instruite, qui lit le latin, et qui fait elle-même l'éducation de ses enfants jusqu'à douze ans.

@art g 4

Évariste est un enfant sérieux, sensible, affectueux. À douze ans, il entre comme pensionnaire au lycée Louis-le-Grand, à Paris, l'un des plus prestigieux de France. C'est un choc. La discipline est militaire, les élèves sont enfermés, surveillés, punis. L'année de son arrivée, les élèves se révoltent contre le nouveau proviseur, et une centaine sont renvoyés. Évariste n'en fait pas partie, mais il assiste à la répression.

Au début, il est un bon élève. Puis il s'ennuie. Les professeurs le trouvent bizarre, renfermé, original. Il redouble une classe. Et c'est pendant ce redoublement, à quinze ans, qu'il découvre les mathématiques.

# La révélation

Il suit un cours de mathématiques préparatoires. Et en quelques semaines, il dévore les livres de géométrie et d'algèbre des plus grands auteurs, comme on lit des romans. Il lit les Éléments de géométrie de Legendre, un livre prévu pour deux ans d'études, en quelques jours. Puis il passe directement aux mémoires originaux des grands mathématiciens, Lagrange, Gauss, Abel. À quinze ans, il lit ce que lisent les chercheurs.

@art g 2

Ses professeurs sont déconcertés. L'un d'eux écrit qu'il est dominé par la fureur des mathématiques, qu'il perd son temps et néglige les autres matières. Un autre le trouve bizarre et négligent. Un seul, Louis Richard, son professeur de mathématiques spéciales, comprend qu'il a affaire à quelqu'un d'exceptionnel. Il écrit sur son bulletin que cet élève n'a de supériorité marquée que sur ses camarades, ce qui est une manière ironique de dire qu'il est au-dessus de tout le monde, professeurs compris.

Mais Galois a un défaut terrible pour un élève : il fait tout de tête. Il ne détaille pas ses calculs. Il saute les étapes qui lui paraissent évidentes. Ses copies sont difficiles à suivre. Il ne prend pas la peine d'expliquer. Ce défaut va lui coûter très cher.

# Le problème des équations

Pour comprendre ce que Galois a découvert, il faut que je te parle d'un problème vieux de plusieurs siècles. Rassure-toi, je ne vais pas te noyer dans les formules.

@art g 3

Tu as peut-être appris à l'école à résoudre des équations du second degré, celles où l'inconnue est au carré. Il existe une formule qui donne toujours la solution, à partir des nombres de l'équation, avec des additions, des multiplications et des racines carrées. Les Babyloniens savaient déjà en résoudre il y a près de quatre mille ans.

Au XVIe siècle, des mathématiciens italiens ont trouvé des formules pour les équations du troisième degré, avec l'inconnue au cube, puis du quatrième degré. Des formules énormes, compliquées, mais qui marchent. Et pendant près de trois siècles, les plus grands mathématiciens ont cherché la formule pour le cinquième degré. Ils ne l'ont jamais trouvée.

Au début du XIXe siècle, un jeune Norvégien, Niels Henrik Abel, a démontré qu'il n'existait pas de formule générale de ce type pour le cinquième degré. Abel est mort de tuberculose à vingt-six ans, dans la misère, en 1829. Mais une question restait ouverte : pourquoi ? Et comment savoir, pour une équation donnée, si on peut la résoudre avec des racines ou non ?

C'est à cette question que Galois a répondu. À dix-huit ans.

# Les symétries

L'idée de Galois est d'une profondeur vertigineuse, et je vais essayer de te la faire sentir avec une image. Imagine un carré. Tu peux le faire tourner d'un quart de tour, d'un demi-tour, de trois quarts de tour. Tu peux le retourner selon ses diagonales, ou selon ses axes. Après chacune de ces transformations, le carré a exactement le même aspect qu'avant. On dit que ce sont ses symétries. Et ces symétries forment un ensemble qui a une structure : si tu en fais deux à la suite, tu obtiens une autre symétrie du même ensemble.

@art g 4

Galois a eu l'idée de regarder les solutions d'une équation de la même manière. Une équation a plusieurs solutions. On peut les permuter, les échanger entre elles, de certaines façons qui respectent les relations entre elles. Ces permutations forment un ensemble, avec une structure, que Galois appelle un groupe. Le groupe de l'équation. C'est en quelque sorte son portrait, sa carte d'identité, l'ensemble de ses symétries cachées.

Et Galois démontre que c'est la structure de ce groupe qui décide si l'équation peut être résolue avec des racines. Si le groupe peut se décomposer d'une certaine manière, en morceaux de plus en plus simples, l'équation est résoluble. Sinon, non. Pour la plupart des équations du cinquième degré, le groupe ne se décompose pas comme il faut. Voilà pourquoi il n'y a pas de formule.

C'est une révolution. Au lieu de chercher des formules, de faire des calculs, Galois regarde la structure. Il ne se demande pas « quelle est la solution ? », mais « quelle est la forme cachée du problème ? ». C'est la naissance de ce qu'on appellera la théorie des groupes, et plus largement de l'algèbre moderne. Aujourd'hui, les groupes sont partout : en physique des particules, en cristallographie, en chimie, en cryptographie, dans la théorie des cordes. Le Rubik's Cube lui-même est un groupe.

# Les échecs

Galois veut entrer à l'École polytechnique, la plus prestigieuse école scientifique de France. Il s'y présente en 1828, à seize ans, un an avant l'âge habituel. Il échoue. Il n'a pas assez préparé les autres matières, et il n'explique pas assez ses raisonnements.

@art 1

La même année, il envoie un premier mémoire sur ses découvertes à l'Académie des sciences. Le grand mathématicien Augustin Cauchy doit l'examiner. Il ne rend jamais de rapport. On a longtemps dit qu'il avait perdu le manuscrit, ou même qu'il l'avait jeté par mépris. Les historiens pensent aujourd'hui qu'il avait conseillé à Galois de le retravailler pour le présenter à un grand prix. Mais Galois, lui, a vécu cela comme une humiliation.

En 1829, deux drames. Le curé de Bourg-la-Reine, ennemi politique de son père, fait circuler sous son nom des poèmes obscènes et calomnieux. Le père de Galois, humilié, désespéré, se donne la mort dans son appartement parisien, à deux pas de Louis-le-Grand. Évariste a dix-sept ans. Quelques semaines plus tard, il se présente pour la seconde fois à Polytechnique. On raconte qu'exaspéré par les questions de l'examinateur, qu'il trouve stupides, il lui jette le chiffon du tableau à la figure. L'anecdote est peut-être exagérée. Mais il échoue encore. On ne peut se présenter que deux fois. La porte est fermée pour toujours.

Il entre à l'École préparatoire, l'ancêtre de l'École normale supérieure, moins prestigieuse.

# Le prix

En 1830, Galois envoie un nouveau mémoire à l'Académie, pour le grand prix de mathématiques. Le secrétaire de l'Académie, Joseph Fourier, l'emporte chez lui pour l'examiner. Quelques semaines plus tard, Fourier meurt. On ne retrouve pas le manuscrit dans ses papiers. Le prix est attribué à Abel, à titre posthume, et à un autre mathématicien. Galois est convaincu qu'on l'a volé, qu'on le persécute, que la médiocrité des institutions écrase le génie.

@art g 2

En 1831, il soumet une troisième version. Cette fois, c'est le mathématicien Siméon Denis Poisson qui l'examine. Il rend un rapport. Il écrit qu'il a fait tous ses efforts pour comprendre la démonstration de Galois, que ses raisonnements ne sont ni assez clairs ni assez développés pour qu'on puisse juger de leur exactitude. Il le rejette, tout en l'encourageant à publier une version plus complète.

Poisson n'était pas un imbécile ni un méchant. Il était l'un des plus grands mathématiciens de son temps. Simplement, les idées de Galois étaient si nouvelles, et si mal expliquées, que même les meilleurs ne pouvaient pas les suivre. Galois écrivait pour lui-même, pas pour être compris.

# La révolution

Pendant ce temps, la France est en ébullition. En juillet 1830, une révolution renverse le roi Charles X, pendant trois jours de barricades, les Trois Glorieuses. Galois veut se battre. Mais le directeur de son école enferme les élèves pour les empêcher de sortir. Galois est furieux. Les élèves de Polytechnique, eux, sont sur les barricades.

@art g 3

La révolution porte au pouvoir un nouveau roi, Louis-Philippe, plus libéral, mais qui déçoit vite les républicains. Galois devient un républicain enragé. Il publie dans un journal une lettre où il accuse le directeur de son école de lâcheté. Il est renvoyé. Il s'engage dans l'artillerie de la Garde nationale, une unité réputée républicaine, qui sera bientôt dissoute.

En mai 1831, lors d'un banquet républicain, il se lève, un verre dans une main et un couteau dans l'autre, et porte un toast : à Louis-Philippe ! Le geste, avec le couteau, est compris comme une menace de mort contre le roi. Il est arrêté. Au procès, il est acquitté, les jurés le trouvant sans doute trop jeune et un peu exalté.

Un mois plus tard, le 14 juillet 1831, il défile dans Paris en uniforme de la Garde nationale dissoute, armé. Il est arrêté à nouveau, et condamné à six mois de prison. Il est enfermé à Sainte-Pélagie, une prison parisienne où l'on met les prisonniers politiques.

# Sainte-Pélagie

En prison, Galois continue à faire des mathématiques. Mais il souffre. Il est seul, il boit, il déprime. Un soir, ivre, il tente de mettre fin à ses jours, et ses codétenus l'en empêchent. Le chimiste François-Vincent Raspail, emprisonné avec lui, a raconté cette période dans ses lettres : un jeune homme brillant, fragile, rongé de tristesse et de colère.

@art g 4

C'est en prison qu'il apprend le rejet de son mémoire par Poisson. Il écrit une préface amère, où il attaque les savants officiels. En mars 1832, une épidémie de choléra frappe Paris. Galois est transféré dans une maison de santé, une pension pour malades. C'est là qu'il rencontre une jeune femme, Stéphanie-Félicie Poterin du Motel, la fille d'un médecin de l'établissement. Il tombe amoureux. Elle le repousse, gentiment, mais fermement. On a retrouvé des fragments de lettres d'elle, où elle lui demande de mettre fin à leur relation. Galois est désespéré.

# Le duel

Fin mai 1832, Galois est provoqué en duel. On ne sait toujours pas exactement pourquoi, ni par qui. Selon les versions, il s'agirait d'une affaire liée à Stéphanie, ou d'une querelle politique avec d'autres républicains, ou d'un piège tendu par la police. Les historiens penchent souvent pour un adversaire républicain, peut-être Pescheux d'Herbinville, ou Ernest Duchâtelet, ancien codétenu de Sainte-Pélagie. Le mystère reste entier.

@art g 1

Ce qui est certain, c'est que la veille du duel, Galois écrit plusieurs lettres. Une à tous les républicains, où il dit qu'il meurt victime d'une infâme coquette et de deux dupes. Une à deux amis. Et la longue lettre mathématique à Auguste Chevalier.

C'est cette lettre qui a fait naître une légende : celle d'un génie qui aurait inventé toute la théorie des groupes en une seule nuit, avant de mourir. Ce n'est pas exact. Galois avait déjà fait l'essentiel de ses découvertes depuis plusieurs années. Cette nuit-là, il a résumé, complété, corrigé ses manuscrits. Il a écrit en marge, en effet, qu'il n'avait pas le temps. Mais il ne partait pas de rien. La légende est belle. La vérité aussi : un jeune homme qui, la veille de sa mort, ne pense qu'à transmettre ce qu'il a compris.

# Le jeune mort

Le 30 mai, à l'aube, le duel a lieu près de l'étang de la Glacière, au sud de Paris. Galois est touché au ventre. Ses témoins et son adversaire l'abandonnent. Il est retrouvé quelques heures plus tard et transporté à l'hôpital Cochin. Il meurt le lendemain, le 31 mai 1832. Il refuse les services d'un prêtre. Il a vingt ans et sept mois.

@art g 2

Plusieurs milliers de républicains suivent son enterrement. On s'attendait à une émeute. Elle éclatera quelques jours plus tard, lors des funérailles d'un général républicain : c'est l'insurrection de juin 1832, celle que raconte Victor Hugo dans Les Misérables, avec la barricade et Gavroche. Galois a manqué de quelques jours la barricade dont il rêvait.

Sa tombe, dans la fosse commune du cimetière du Montparnasse, a disparu.

# La résurrection

Auguste Chevalier et Alfred Galois recopient les manuscrits d'Évariste. Ils les envoient à Gauss, à Jacobi, comme il l'avait demandé. Aucune réponse connue. Pendant dix ans, rien.

@art g 3

Puis, en 1843, un mathématicien français, Joseph Liouville, s'intéresse aux papiers de Galois. Il les étudie longuement. Il comprend. Il annonce à l'Académie des sciences qu'il a trouvé dans les manuscrits de Galois une solution aussi exacte que profonde du problème de la résolution des équations par radicaux. En 1846, il publie l'œuvre complète de Galois dans sa revue, avec des commentaires. Quatorze ans après sa mort.

Il faudra encore des décennies pour que les mathématiciens mesurent l'importance de ses idées. À la fin du XIXe siècle, la théorie des groupes devient l'un des piliers des mathématiques. Aujourd'hui, Galois est considéré comme l'un des plus grands mathématiciens de l'histoire. Ses quelques dizaines de pages ont ouvert des continents entiers.

# Ce que Galois raconte

Il y a quelque chose de déchirant dans cette histoire. Un génie que personne n'a compris de son vivant, rejeté par les institutions, emprisonné, mort à vingt ans pour une raison absurde. On a souvent fait de lui un héros romantique, le génie maudit écrasé par la médiocrité. C'est en partie vrai. Mais pas tout à fait.

@art g 4

Car la leçon de Galois est aussi une leçon sur la communication. Ses idées étaient géniales, mais il ne prenait pas la peine de les expliquer. Il écrivait trop vite, sautait les étapes, refusait de se mettre à la place de ses lecteurs. Il méprisait ceux qui ne le suivaient pas. Les plus grands savants de son temps ont lu ses textes et n'ont pas compris. Ce n'était pas seulement leur faute.

Si tu as une idée nouvelle, un film, une histoire, une vision, tu as le droit d'être en avance sur ton temps. Mais tu as aussi le devoir d'essayer de te faire comprendre. De construire des ponts vers ceux qui ne voient pas encore ce que tu vois. Le génie qui reste dans un tiroir, ou dans une écriture illisible, attend parfois quatorze ans, ou ne revient jamais.

Et puis, il y a la dernière nuit. Un jeune homme de vingt ans, qui pense qu'il va mourir, et qui passe ses dernières heures non pas à se plaindre, mais à transmettre. À écrire, pour qu'un jour, quelqu'un comprenne. C'est peut-être la plus belle chose qu'il nous ait laissée. Plus encore que ses théorèmes.
`,
};
export default book;
