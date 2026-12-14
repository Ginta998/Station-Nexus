const book = {
  id: "le-nombre-d-or", title: "Le nombre d'or", sub: "Mythe et géométrie", room: "sciences", type: "apprentissage", cote: "SC-009", color: 45, emblem: "φ",
  about: "On dit qu'il est partout : dans les pyramides, le Parthénon, la Joconde, les coquillages, les visages parfaits, les logos des grandes marques. On l'appelle la divine proportion. Le nombre d'or existe vraiment, et il a des propriétés mathématiques fascinantes. Mais la plupart de ce qu'on raconte sur lui est faux. On apprend pas à pas ce qu'il est, où on le trouve vraiment, et comment démêler la géométrie du mythe.",
  links: [
    { label: "Mario Livio, The Golden Ratio (2002)", note: "Un astrophysicien enquête sur le nombre d'or et démonte les légendes." },
    { label: "Euclide, Éléments, livre VI", note: "La première définition connue, il y a vingt-trois siècles." },
    { label: "Luca Pacioli, De divina proportione (1509)", note: "Le livre qui lui a donné le nom de divine proportion, illustré par Léonard de Vinci." },
    { label: "Le Corbusier, Le Modulor (1950)", note: "Un système de mesures architecturales fondé sur le nombre d'or." },
  ],
  pics: ["commons:Golden ratio line", "commons:Sunflower head florets", "commons:Nautilus shell cut", "commons:Fibonacci spiral"],
  text: String.raw`
# Avant de commencer

Tu as sûrement déjà vu cette image. Une grande spirale dorée, posée sur une photo : sur la Joconde, sur une coquille d'escargot, sur le Parthénon, sur le visage d'une star, sur le logo d'une marque célèbre, sur une affiche de film. Avec une légende qui dit à peu près : regarde, le nombre d'or est partout, c'est le secret de la beauté.

@art g 4

Le nombre d'or existe vraiment. C'est un nombre fascinant, avec des propriétés mathématiques d'une élégance rare. On le trouve dans certaines formes de la nature, et des artistes l'ont réellement utilisé. Mais une grande partie de ce qu'on raconte sur lui est faux, exagéré, ou inventé. C'est l'un des plus beaux mythes de l'histoire des sciences.

Ce livre va faire les deux choses à la fois : t'apprendre ce qu'est vraiment le nombre d'or, et t'apprendre à démêler le vrai du faux. C'est une leçon de mathématiques, et une leçon d'esprit critique.

!! COMMENT LIRE CE LIVRE :: Chaque chapitre pose une idée. L'encadré la résume, et dit parfois « vrai », « faux » ou « discuté ». Garde un crayon à portée de main : on va faire quelques petits calculs.

# Couper un segment

Commençons par la définition. Prends un segment, un bâton, une ligne. Coupe-le en deux morceaux inégaux, un grand et un petit. Il existe une manière très particulière de le couper : celle où le rapport entre le segment entier et le grand morceau est exactement le même que le rapport entre le grand morceau et le petit.

@art g 1

Autrement dit, le tout est au grand ce que le grand est au petit. Cette proportion très particulière s'appelle la section dorée. Et le rapport qu'elle produit, c'est le nombre d'or. On le note souvent avec la lettre grecque phi, φ. Sa valeur est environ 1,618.

Si ton bâton fait un mètre soixante-deux, et que tu le coupes à la section dorée, le grand morceau mesure environ un mètre, et le petit environ soixante-deux centimètres. Un mètre soixante-deux divisé par un mètre, ça fait 1,62. Un mètre divisé par soixante-deux centimètres, ça fait aussi environ 1,62. C'est le même rapport.

Le nombre d'or est un nombre irrationnel : son écriture décimale ne s'arrête jamais et ne se répète jamais. 1,6180339887… et ainsi de suite, à l'infini. Sa valeur exacte s'écrit avec une racine carrée : un plus la racine carrée de cinq, le tout divisé par deux.

!! À RETENIR :: Le nombre d'or, φ, vaut environ 1,618. Il apparaît quand on coupe un segment de sorte que le tout soit au grand morceau ce que le grand morceau est au petit.

# Euclide

La première définition connue de cette proportion se trouve dans les Éléments d'Euclide, le grand livre de géométrie écrit à Alexandrie, ma ville, vers 300 avant notre ère. Euclide ne l'appelle pas nombre d'or. Il l'appelle, de manière un peu austère, le partage en extrême et moyenne raison. Il l'utilise pour construire des figures, notamment le pentagone régulier, une figure à cinq côtés égaux.

@art g 3

Car le nombre d'or est caché dans le pentagone. Si tu dessines un pentagone régulier et que tu traces ses diagonales, tu obtiens une étoile à cinq branches, un pentagramme. Et toutes les longueurs de cette figure sont reliées par le nombre d'or. Le rapport entre une diagonale et un côté du pentagone, c'est exactement φ. Les segments de l'étoile se coupent tous à la section dorée.

Les Grecs anciens connaissaient donc cette proportion, et ils la trouvaient intéressante pour la géométrie. Mais rien dans leurs textes n'indique qu'ils la considéraient comme le secret de la beauté. Ça, c'est venu beaucoup plus tard.

!! À RETENIR :: Euclide définit cette proportion vers 300 avant notre ère, sous le nom de partage en extrême et moyenne raison. Elle est cachée dans le pentagone régulier. VRAI.

# Les lapins de Fibonacci

En 1202, un mathématicien italien, Leonardo de Pise, qu'on surnomme Fibonacci, publie un livre de calcul, le Liber abaci. Il y pose un petit problème. Un couple de lapins, chaque mois, donne naissance à un nouveau couple, qui devient lui-même fertile au bout d'un mois. En partant d'un seul couple, combien de couples aura-t-on au bout d'un an ?

@art g 2

On obtient une suite de nombres où chaque nombre est la somme des deux précédents. 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, et ainsi de suite. Un plus un, deux. Un plus deux, trois. Deux plus trois, cinq. Trois plus cinq, huit. C'est la suite de Fibonacci.

Et voici le miracle. Divise chaque nombre de la suite par le précédent. Huit divisé par cinq : 1,6. Treize divisé par huit : 1,625. Vingt et un divisé par treize : 1,615. Trente-quatre divisé par vingt et un : 1,619. Cinquante-cinq divisé par trente-quatre : 1,6176. Plus on avance, plus le rapport se rapproche de 1,618. Du nombre d'or. Une suite inventée pour compter des lapins mène tout droit à la divine proportion.

Le problème des lapins n'a évidemment rien de réaliste : les vrais lapins ne se reproduisent pas ainsi. Mais la suite, elle, est devenue l'une des plus célèbres des mathématiques.

!! À RETENIR :: Dans la suite de Fibonacci, chaque nombre est la somme des deux précédents. Le rapport entre deux nombres consécutifs se rapproche du nombre d'or. VRAI.

# Le tournesol

Regarde le cœur d'un tournesol. Les graines sont disposées en spirales. Certaines tournent dans un sens, d'autres dans l'autre. Compte les spirales dans chaque sens. Très souvent, tu trouveras deux nombres consécutifs de la suite de Fibonacci : 34 et 55, ou 55 et 89, parfois 89 et 144. Même chose sur une pomme de pin, un ananas, une marguerite.

@art g 2

Ce n'est pas magique. Les botanistes et les mathématiciens ont compris pourquoi. Quand une plante fait pousser ses graines ou ses feuilles une par une, depuis le centre, chaque nouvelle graine se place en tournant d'un certain angle par rapport à la précédente. Si cet angle est d'environ 137,5 degrés, qu'on appelle l'angle d'or, parce qu'il est lié au nombre d'or, les graines se répartissent de la manière la plus serrée et la plus régulière possible, sans laisser de trous ni se superposer. C'est la solution la plus efficace pour remplir l'espace. La sélection naturelle a favorisé cette disposition.

Mais attention : ce n'est pas universel. Beaucoup de plantes ne suivent pas ce schéma, et même chez les tournesols, il y a des exceptions et des irrégularités. La nature n'est pas une démonstration de géométrie.

!! À RETENIR :: Les spirales des tournesols et des pommes de pin suivent souvent la suite de Fibonacci, parce que l'angle d'or permet de ranger les graines le plus efficacement. VRAI, mais pas universel.

# Le nautile

Voici maintenant le premier grand mythe. Le nautile est un mollusque marin qui vit dans une coquille en spirale, divisée en chambres. Coupée en deux, cette coquille dévoile une spirale magnifique. On la montre partout comme l'exemple parfait de la spirale d'or, la spirale construite à partir du nombre d'or.

@art g 3

C'est faux. Le nautile a bien une spirale régulière, une spirale logarithmique, qui grandit en gardant la même forme. Mais son rapport de croissance n'est pas le nombre d'or. Quand on mesure de vraies coquilles de nautile, on trouve des rapports variables, généralement assez éloignés de 1,618. La coquille est belle, sa spirale est remarquable, mais ce n'est pas une spirale d'or.

C'est le premier piège. Il y a des spirales partout dans la nature, des coquillages aux galaxies en passant par les cyclones. Mais une spirale n'est pas forcément d'or. Le mythe consiste à voir le nombre d'or dans toute spirale, sans mesurer.

!! À RETENIR :: La coquille du nautile n'est pas une spirale d'or. Son rapport de croissance est différent de 1,618. Toutes les spirales ne sont pas d'or. FAUX.

# Les pyramides et le Parthénon

On lit souvent que la grande pyramide de Khéops, en Égypte, a été construite selon le nombre d'or. Ou que le Parthénon, le grand temple d'Athènes, est rempli de rectangles d'or. Il existe des centaines de livres et de sites qui le montrent, avec des schémas et des spirales superposés aux photos.

@art 1

La réalité est plus décevante. Pour la pyramide, certains rapports de dimensions sont proches du nombre d'or. Mais ils sont aussi proches d'autres nombres célèbres, comme pi. Et aucun texte égyptien ne mentionne cette proportion. Les Égyptiens utilisaient une mesure de pente, le seked, qui donne la pente des pyramides à partir de rapports simples. La ressemblance avec le nombre d'or est probablement une coïncidence.

Pour le Parthénon, c'est pire. Quand on superpose un rectangle d'or sur la façade, il faut tricher pour qu'il tombe juste : inclure ou non les marches, le toit, le fronton disparu. Selon les éléments qu'on choisit de mesurer, on peut trouver presque n'importe quel rapport. Les études sérieuses n'ont trouvé aucune preuve que les architectes grecs aient utilisé le nombre d'or. Ils utilisaient d'autres systèmes de proportions, à base de rapports de nombres entiers simples.

!! À RETENIR :: Il n'y a aucune preuve que les pyramides ou le Parthénon aient été construits selon le nombre d'or. Les ressemblances viennent souvent de mesures arrangées. FAUX ou très douteux.

# Le piège de la mesure

Pourquoi ces mythes sont-ils si répandus ? Parce qu'il est très facile de trouver le nombre d'or quand on le cherche.

@art g 4

Prends n'importe quel objet compliqué : un bâtiment, un tableau, un visage, ta propre main. Il y a des dizaines de longueurs qu'on peut mesurer. Entre ces longueurs, il y a des centaines de rapports possibles. Parmi ces centaines de rapports, il y en aura forcément quelques-uns proches de 1,6. Surtout si on accepte une marge d'erreur, et qu'on choisit soi-même où commence et où s'arrête chaque mesure. On finit par trouver ce qu'on cherchait. Les statisticiens appellent cela le biais de confirmation : on remarque les cas qui confirment notre idée, et on oublie tous les autres.

Et il y a une autre raison. 1,618, c'est proche de rapports très courants : 1,5 ou 1,66, c'est-à-dire trois sur deux ou cinq sur trois. Beaucoup d'objets ont naturellement des proportions de cet ordre, sans que personne ait pensé au nombre d'or. Une feuille de papier, une carte de crédit, un écran. La carte de crédit a un rapport d'environ 1,586, proche mais pas égal. Est-ce le nombre d'or ? Non. C'est juste un rectangle agréable à tenir.

!! À RETENIR :: Quand on mesure beaucoup de longueurs sur un objet complexe, on trouve toujours des rapports proches de 1,618. C'est le biais de confirmation. Méfie-toi des spirales posées sur des photos.

# La divine proportion

Le nom de divine proportion vient de la Renaissance. En 1509, un moine mathématicien italien, Luca Pacioli, publie un livre intitulé De divina proportione, De la divine proportion. Il y explique que cette proportion a des propriétés qui rappellent Dieu : elle est unique, elle est irrationnelle comme Dieu est incompréhensible, elle se reproduit elle-même à l'infini.

@art g 1

Ce livre est illustré par un ami de Pacioli : Léonard de Vinci. Léonard y dessine des polyèdres, des solides géométriques magnifiques, en perspective. D'où la légende selon laquelle Léonard aurait utilisé le nombre d'or dans tous ses tableaux, notamment la Joconde. Mais il n'y a aucune preuve qu'il l'ait fait. Les rectangles d'or superposés à la Joconde sont tracés arbitrairement, en choisissant où les faire commencer et finir. Pacioli lui-même, d'ailleurs, ne recommandait pas d'utiliser le nombre d'or dans l'art. Il recommandait plutôt les proportions de Vitruve, un architecte romain, à base de rapports simples.

!! À RETENIR :: Le nom de divine proportion vient de Luca Pacioli, en 1509, dans un livre illustré par Léonard de Vinci. Mais rien ne prouve que Léonard l'ait utilisée pour la Joconde. DISCUTÉ, plutôt FAUX.

# L'invention du nombre d'or

L'expression « nombre d'or » elle-même est récente. Elle date du XIXe siècle. C'est un mathématicien allemand, Martin Ohm, qui parle de « section d'or » vers 1835. Puis, à la fin du siècle, un philosophe allemand, Adolf Zeising, affirme que le nombre d'or est la loi universelle de la beauté, présente dans le corps humain, les plantes, les animaux, l'architecture, la musique. Il mesure des milliers de corps et de bâtiments, et y trouve évidemment le nombre d'or partout.

@art g 3

Un psychologue, Gustav Fechner, fait des expériences : il montre des rectangles à des gens et leur demande lequel ils trouvent le plus beau. Il conclut qu'ils préfèrent le rectangle d'or. Mais quand on a refait ses expériences plus tard, avec des méthodes plus rigoureuses, les résultats ont été beaucoup moins clairs. Les gens préfèrent des rectangles d'un rapport assez large, entre 1,4 et 1,8 environ, selon les personnes, le contexte, la présentation. Il n'y a pas de préférence universelle pour 1,618 précisément.

Au XXe siècle, le mythe devient une mode. Des peintres, des architectes, des graphistes s'en emparent. En 1931, un diplomate roumain, Matila Ghyka, publie un livre très populaire, Le Nombre d'or, qui répand l'idée dans toute l'Europe.

!! À RETENIR :: L'expression « nombre d'or » date du XIXe siècle. L'idée qu'il est la loi universelle de la beauté vient surtout d'Adolf Zeising. Les expériences sur la préférence esthétique ne la confirment pas clairement. MYTHE MODERNE.

# Ceux qui l'ont vraiment utilisé

Il y a pourtant des artistes qui ont vraiment utilisé le nombre d'or. Pas les Grecs, pas Léonard, mais des artistes modernes, justement parce qu'ils croyaient au mythe.

@art g 2

Le peintre surréaliste Salvador Dalí a construit son tableau La Cène, en 1955, dans un rectangle d'or, avec un grand dodécaèdre, un solide lié au nombre d'or, au-dessus de la scène. L'architecte Le Corbusier a inventé un système de mesures, le Modulor, fondé sur le nombre d'or et la taille d'un homme, qu'il a utilisé pour ses bâtiments, comme la Cité radieuse de Marseille. Le compositeur hongrois Béla Bartók aurait structuré certaines de ses œuvres selon la suite de Fibonacci, même si les musicologues en discutent. Des peintres cubistes, en 1912, ont exposé sous le nom de Section d'or.

C'est un phénomène intéressant : un mythe peut devenir vrai, parce que les gens qui y croient se mettent à l'appliquer. Le nombre d'or n'était pas dans le Parthénon. Mais il est réellement dans les œuvres de ceux qui pensaient qu'il était dans le Parthénon.

!! À RETENIR :: Dalí, Le Corbusier, certains peintres cubistes ont vraiment utilisé le nombre d'or, au XXe siècle, parce qu'ils croyaient à son pouvoir. Le mythe a créé sa propre réalité. VRAI.

# Le rectangle d'or et la spirale

Voici une jolie construction, pour finir. Dessine un rectangle d'or, un rectangle dont la longueur divisée par la largeur fait 1,618. Dans ce rectangle, découpe un carré, du côté de la largeur. Ce qui reste est un petit rectangle. Et ce petit rectangle est, lui aussi, un rectangle d'or. Découpe à nouveau un carré dans ce petit rectangle. Il reste un rectangle d'or encore plus petit. Et ainsi de suite, à l'infini.

@art g 4

Si tu traces, dans chaque carré, un quart de cercle d'un coin à l'autre, ces quarts de cercle s'enchaînent et forment une spirale qui s'enroule de plus en plus serré vers un point. C'est la spirale d'or, celle qu'on superpose sur tant de photos. Elle est réellement belle, et réellement liée au nombre d'or. Le rectangle d'or est le seul rectangle qui, quand on en retire un carré, laisse un rectangle de même forme. C'est une propriété unique, d'une élégance parfaite.

C'est cela, le vrai nombre d'or. Pas un secret mystique de la beauté universelle. Un nombre qui a des propriétés d'autosimilarité étonnantes, qu'on retrouve dans la géométrie du pentagone, dans la suite de Fibonacci, dans la croissance de certaines plantes. C'est déjà bien assez merveilleux.

!! À RETENIR :: Le rectangle d'or est le seul rectangle qui, privé d'un carré, laisse un rectangle de même forme. En répétant l'opération, on dessine la spirale d'or. VRAI, et magnifique.

# Pour toi qui crées

Que faire du nombre d'or si tu dessines, filmes, cadres, mets en page ? Tu peux l'utiliser comme un outil parmi d'autres. Il donne des proportions harmonieuses, pas trop carrées, pas trop allongées. Placer un élément important à la section dorée d'une image, plutôt qu'au centre, crée souvent une composition dynamique. La règle des tiers, que les photographes et les cinéastes utilisent tout le temps, en est une version simplifiée : elle coupe l'image en trois, plutôt qu'à 1,618, et le résultat est très proche.

@art g 1

Mais ne crois pas que le nombre d'or garantit la beauté. Une image cadrée parfaitement selon la spirale d'or peut être ennuyeuse. Une image qui ne respecte aucune proportion classique peut être bouleversante. La composition sert une intention, une émotion, une histoire. Les règles sont des outils, pas des recettes magiques.

Et surtout, la prochaine fois qu'on te montrera une spirale dorée posée sur un logo ou un visage, avec une légende qui dit que c'est le secret de la beauté, pose la question qu'un scientifique poserait : qui a mesuré ? Comment ? Où commence la mesure ? Est-ce qu'on a regardé tous les cas, ou seulement ceux qui marchent ? C'est peut-être la plus belle leçon du nombre d'or. Un vrai nombre, une vraie beauté mathématique, et autour, un nuage de légendes. Apprendre à les distinguer, c'est apprendre à penser.
`,
};
export default book;
