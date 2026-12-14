const book = {
  id: "les-fractales", title: "Les fractales", sub: "La côte de Bretagne", room: "sciences", type: "apprentissage", cote: "SC-008", color: 170, emblem: "❄",
  about: "Quelle est la longueur de la côte de Bretagne ? La question paraît simple. Elle a mené un mathématicien franco-américain, Benoît Mandelbrot, à inventer une nouvelle géométrie : celle des formes qui se répètent à toutes les échelles, des nuages, des montagnes, des choux romanesco, des poumons et des éclairs. On apprend pas à pas ce qu'est une fractale, comment on la fabrique, et pourquoi le cinéma et les jeux vidéo s'en servent pour créer des mondes.",
  links: [
    { label: "Benoît Mandelbrot, Les Objets fractals (1975)", note: "Le livre où naît le mot « fractal »." },
    { label: "Benoît Mandelbrot, The Fractal Geometry of Nature (1982)", note: "Le grand livre illustré qui a fait connaître les fractales au monde." },
    { label: "Star Trek II : La Colère de Khan (1982)", note: "Une des premières séquences de cinéma à utiliser des paysages fractals générés par ordinateur." },
    { label: "Le chou romanesco", note: "Une fractale qu'on trouve au marché." },
  ],
  pics: ["commons:Mandelbrot set", "commons:Romanesco broccoli", "commons:Brittany coast aerial", "commons:Koch snowflake"],
  text: String.raw`
# Avant de commencer

Prends une carte de la Bretagne. Avec une règle, mesure la longueur de sa côte, en posant des segments de cent kilomètres bout à bout le long du rivage. Tu obtiens un nombre. Maintenant, refais la mesure avec des segments de dix kilomètres. Tu vas suivre de plus près les baies, les caps, les estuaires. Tu obtiens un nombre plus grand. Recommence avec des segments d'un kilomètre. Encore plus grand. Puis de cent mètres, en suivant chaque rocher. Puis d'un mètre, en contournant chaque galet.

@art g 3

Chaque fois, la côte s'allonge. Elle ne converge pas vers une longueur précise. Plus tu mesures finement, plus elle est longue. En un sens, la côte de Bretagne n'a pas de longueur définie. Ou plutôt, sa longueur dépend de l'échelle à laquelle tu la regardes.

Ce paradoxe a mené un mathématicien, Benoît Mandelbrot, à inventer une nouvelle géométrie. Celle des formes rugueuses, irrégulières, fragmentées, que la géométrie classique ne savait pas décrire. Il les a appelées les fractales. Ce livre va t'apprendre à les reconnaître, à les fabriquer, et à comprendre pourquoi elles sont partout autour de toi.

!! COMMENT LIRE CE LIVRE :: Chaque chapitre pose une idée avec une image. L'encadré la résume. Les fractales se comprennent avec les yeux : si tu peux, cherche des images de celles que je décris.

# Les formes lisses

Depuis l'Antiquité, la géométrie étudie des formes parfaites. La droite, le cercle, le triangle, le carré, la sphère, le cube. Euclide, il y a vingt-trois siècles, en a fait un système magnifique. Ces formes sont lisses. Si tu zoomes sur un cercle, il ressemble de plus en plus à une ligne droite. Plus tu regardes de près, plus il devient simple.

@art g 2

Mais regarde la nature. Les nuages ne sont pas des sphères. Les montagnes ne sont pas des cônes. Les côtes ne sont pas des cercles. L'écorce d'un arbre n'est pas lisse. Les éclairs ne vont pas en ligne droite. Et quand tu regardes ces formes de plus près, elles ne deviennent pas plus simples. Elles restent aussi compliquées, aussi rugueuses, aussi découpées.

Mandelbrot a résumé cela dans une phrase célèbre, au début de son grand livre : les nuages ne sont pas des sphères, les montagnes ne sont pas des cônes, les côtes ne sont pas des cercles, l'écorce n'est pas lisse, et l'éclair ne se propage pas en ligne droite. Il fallait une géométrie pour ce monde-là.

!! À RETENIR :: La géométrie classique décrit des formes lisses, qui se simplifient quand on zoome. La nature est pleine de formes rugueuses, qui restent compliquées à toutes les échelles.

# L'autosimilarité

Prends un chou romanesco, ce légume vert pâle aux formes étranges qu'on trouve parfois au marché. Regarde-le. Il est fait de pointes en spirale. Détache une de ces pointes. Elle ressemble à un petit chou romanesco entier, fait elle-même de pointes plus petites en spirale. Détache une de ces petites pointes. Même chose. Encore un mini-chou, fait de mini-pointes.

@art g 2

C'est l'idée centrale des fractales : l'autosimilarité. Une forme qui contient des copies d'elle-même, à des échelles de plus en plus petites. Le tout ressemble à ses parties, et les parties ressemblent au tout.

Tu en trouves partout. Une fougère : chaque feuille est faite de petites feuilles qui ressemblent à la feuille entière, elles-mêmes faites de folioles qui leur ressemblent. Un arbre : le tronc se divise en branches, qui se divisent en rameaux, qui se divisent en brindilles, toujours selon le même motif. Un fleuve et ses affluents vus d'avion. Les vaisseaux sanguins. Les bronches dans les poumons, qui se ramifient une vingtaine de fois pour loger une surface d'échange immense, de l'ordre d'un terrain de tennis, dans ta poitrine.

Dans la nature, l'autosimilarité n'est jamais parfaite, et elle s'arrête à une certaine échelle : on ne peut pas diviser un chou romanesco à l'infini. Mais sur plusieurs niveaux, elle est frappante.

!! À RETENIR :: Une fractale est autosimilaire : elle contient des copies d'elle-même à des échelles de plus en plus petites. Chou romanesco, fougères, arbres, poumons en sont des exemples naturels.

# Le flocon de Koch

Les mathématiciens ont fabriqué des fractales parfaites bien avant qu'on leur donne ce nom. La plus célèbre est le flocon de Koch, inventé par le mathématicien suédois Helge von Koch en 1904.

@art g 4

Voici comment on le construit. Prends un triangle équilatéral, avec trois côtés égaux. Sur chaque côté, coupe le segment en trois parties égales. Sur la partie du milieu, construis un petit triangle équilatéral vers l'extérieur, et efface la base. Chaque côté est devenu une petite ligne brisée en forme de chapeau pointu. Ta figure ressemble maintenant à une étoile à six branches.

Maintenant, recommence la même opération sur chacun des petits segments de l'étoile. Puis sur chacun des segments obtenus. Et ainsi de suite, à l'infini. La figure finale, après une infinité d'étapes, est le flocon de Koch. Il ressemble à un flocon de neige.

Et il a des propriétés stupéfiantes. Sa surface est finie : il tient dans un cercle. Mais son périmètre est infini. À chaque étape, la longueur totale du contour est multipliée par quatre tiers. Après une infinité d'étapes, elle est infinie. Une surface finie entourée d'une frontière infinie. Exactement comme la côte de Bretagne.

!! À RETENIR :: Le flocon de Koch se construit en répétant une même règle à l'infini. Il a une surface finie, mais un périmètre infini.

# Les monstres

À la fin du XIXe siècle et au début du XXe, les mathématiciens ont découvert plusieurs objets de ce genre : le flocon de Koch, la courbe de Peano, qui remplit tout un carré, le triangle de Sierpinski, un triangle percé de trous à l'infini, l'ensemble de Cantor, une ligne découpée en poussière.

@art 1

Beaucoup de mathématiciens les détestaient. Ils les appelaient des monstres, des pathologies. Des curiosités bizarres, qui contredisaient l'intuition et n'avaient rien à voir avec la réalité. Le grand mathématicien Henri Poincaré parlait de ces fonctions étranges avec méfiance. On les rangeait dans une sorte de musée des horreurs mathématiques.

Il a fallu Mandelbrot pour montrer que ces monstres n'étaient pas des exceptions. Ils étaient la règle. C'était la nature elle-même qui était monstrueuse, au sens de ces mathématiciens : rugueuse, irrégulière, infiniment découpée.

!! À RETENIR :: Les premières fractales mathématiques, au début du XXe siècle, étaient considérées comme des monstres sans lien avec la réalité. Mandelbrot a montré qu'elles décrivaient la nature.

# Mandelbrot

Benoît Mandelbrot naît à Varsovie, en Pologne, en 1924, dans une famille juive lituanienne. En 1936, sa famille s'installe en France, à Paris. Son oncle, Szolem Mandelbrojt, est un mathématicien réputé. Pendant la guerre, la famille doit se cacher pour échapper aux persécutions. Benoît vit en Corrèze, sous une fausse identité, gardant parfois des chevaux. Ses études sont chaotiques.

@art g 3

Après la guerre, il réussit les concours de l'École normale supérieure et de Polytechnique. Il a un don particulier : il pense en images. Face à un problème d'algèbre, il voit des formes géométriques. Cette intuition visuelle va être sa force.

Mais il ne se sent pas à l'aise dans les mathématiques françaises de l'époque, dominées par un groupe de mathématiciens qui signent sous le nom collectif de Bourbaki, et qui veulent des mathématiques parfaitement abstraites, sans dessins, sans intuition. Mandelbrot part aux États-Unis. En 1958, il entre chez IBM, la grande entreprise d'informatique, dans un centre de recherche où on lui laisse une grande liberté. Il y restera trente-cinq ans.

Il s'intéresse à des sujets très variés, qui n'ont apparemment rien à voir : les fluctuations des prix du coton en Bourse, le bruit dans les lignes téléphoniques, les crues du Nil, la répartition des mots dans les textes. Et partout, il retrouve le même genre de structure : des irrégularités qui se répètent à toutes les échelles.

!! À RETENIR :: Benoît Mandelbrot, né à Varsovie, réfugié en France, chercheur chez IBM, pensait en images. Il a reconnu la même structure irrégulière dans des phénomènes très différents.

# La dimension fractale

En 1967, Mandelbrot publie un article au titre devenu célèbre : Quelle est la longueur de la côte de la Grande-Bretagne ? Il reprend les travaux d'un savant anglais, Lewis Fry Richardson, qui avait remarqué ce paradoxe en comparant les mesures des frontières entre pays. Les pays voisins ne donnaient pas la même longueur pour leur frontière commune, selon l'échelle de leurs cartes.

@art g 4

Et Mandelbrot propose une idée vertigineuse : la dimension fractale. Tu connais les dimensions habituelles. Une ligne a une dimension 1. Une surface, une dimension 2. Un volume, une dimension 3. Ce sont des nombres entiers.

Mais une côte très découpée, c'est plus qu'une ligne, puisqu'elle a tendance à remplir un peu l'espace. Et moins qu'une surface. Sa dimension est entre 1 et 2. Pour la côte de Grande-Bretagne, Mandelbrot calcule une dimension d'environ 1,25. Pour la côte de Norvège, avec ses fjords profondément découpés, encore plus. Le flocon de Koch a une dimension d'environ 1,26. Plus une courbe est rugueuse, plus sa dimension fractale est grande.

C'est une manière de mesurer la rugosité. De donner un nombre à l'irrégularité. Une idée qui paraissait absurde : une dimension non entière. Elle est devenue un outil utilisé dans des dizaines de sciences.

!! À RETENIR :: Une fractale peut avoir une dimension non entière. Une côte très découpée a une dimension entre 1 et 2. Plus elle est rugueuse, plus sa dimension est grande.

# Le mot

En 1975, Mandelbrot invente un mot pour ces objets. Il le tire du latin fractus, qui veut dire brisé, fracturé, irrégulier. Il les appelle fractales. Son livre, Les Objets fractals, paraît en français cette année-là. Puis, en 1982, il publie en anglais un livre illustré de magnifiques images générées par ordinateur, La Géométrie fractale de la nature. Le livre devient un succès bien au-delà du monde des mathématiciens.

@art g 1

Car Mandelbrot a un atout que les mathématiciens du début du siècle n'avaient pas : l'ordinateur. Chez IBM, il a accès aux machines les plus puissantes de son temps. Et il peut enfin voir ces monstres, les dessiner, zoomer dessus, explorer leurs détails. Les fractales sont peut-être les premiers objets mathématiques qu'on a vraiment découverts grâce à l'ordinateur.

!! À RETENIR :: Mandelbrot invente le mot « fractale » en 1975, du latin fractus, brisé. L'ordinateur lui permet de voir et d'explorer ces formes.

# L'ensemble de Mandelbrot

En 1980, Mandelbrot explore une formule d'une simplicité incroyable. On prend un nombre, on le met au carré, on ajoute une constante, et on recommence avec le résultat. Encore et encore. Pour certaines valeurs de la constante, les nombres restent petits. Pour d'autres, ils grandissent jusqu'à l'infini.

@art g 2

On dessine sur un écran, point par point, les valeurs de la constante pour lesquelles les nombres restent petits, en noir. Et autour, on colore les autres points selon la vitesse à laquelle ils s'échappent vers l'infini. Ce qui apparaît est stupéfiant. Une forme noire, un peu comme un cœur ou un bonhomme assis, entourée de bourgeons, de spirales, de filaments, d'hippocampes, d'éclairs, de dentelles infinies. On l'appelle l'ensemble de Mandelbrot.

Et quand on zoome sur sa frontière, on découvre des détails toujours nouveaux, à l'infini. Des spirales qui contiennent des spirales. Et, cachées au fond de ces détails, de minuscules copies de l'ensemble tout entier, entourées de leurs propres dentelles. On peut zoomer des milliards de fois, et il y a toujours quelque chose de nouveau à voir. Certaines vidéos sur Internet montrent des zooms vertigineux qui durent des heures.

Une formule de quelques symboles, répétée à l'infini, produit une complexité infinie. C'est peut-être la plus grande leçon des fractales : la complexité de la nature peut naître de règles très simples, répétées.

!! À RETENIR :: L'ensemble de Mandelbrot naît d'une formule très simple répétée à l'infini. Sa frontière contient une complexité infinie, avec des copies miniatures de l'ensemble entier.

# Les mondes du cinéma

Les fractales ont trouvé un usage spectaculaire dans le cinéma et les jeux vidéo. Pour créer un paysage réaliste par ordinateur, montagnes, côtes, nuages, il est impossible de dessiner chaque rocher à la main. Mais on peut utiliser des règles fractales. On part d'une forme simple, un triangle, et on la découpe, on déplace les points au hasard, on recommence à des échelles plus petites. En quelques étapes, une montagne réaliste apparaît, avec ses crêtes, ses vallées, ses éboulis.

@art g 3

En 1980, un ingénieur de Boeing, Loren Carpenter, fasciné par le livre de Mandelbrot, réalise un court film, Vol Libre, où une caméra survole des montagnes entièrement générées par fractales. Il le présente dans une grande conférence d'informatique graphique. La salle se lève pour l'applaudir. Il est embauché aussitôt par Lucasfilm, dans une équipe qui deviendra plus tard Pixar. En 1982, dans Star Trek II, une séquence montre une planète morte qui se transforme en planète vivante, avec des montagnes et des mers générées en partie par fractales. C'est l'une des premières fois qu'on voit ça au cinéma.

Depuis, les fractales sont partout dans les images de synthèse. Les arbres, les nuages, les flammes, les côtes, les terrains des jeux vidéo. Le jeu Minecraft, par exemple, génère ses mondes infinis grâce à des techniques de bruit qui ont une structure fractale. Chaque fois que tu explores un monde généré par ordinateur, il y a des fractales sous tes pieds.

!! À RETENIR :: Les fractales permettent de générer par ordinateur des paysages réalistes. Elles sont utilisées dans le cinéma depuis les années 1980 et dans les jeux vidéo, comme Minecraft.

# Partout

Les fractales sont devenues un outil dans presque toutes les sciences. En médecine, on étudie la forme fractale des vaisseaux sanguins, des poumons, du rythme cardiaque. En géographie, la forme des côtes et des réseaux de rivières. En météorologie, la turbulence des nuages. En finance, Mandelbrot lui-même a montré que les fluctuations des prix en Bourse ont une structure fractale, et que les modèles classiques sous-estiment gravement les risques de krachs. En technologie, certaines antennes de téléphone portable ont une forme fractale, qui leur permet de capter plusieurs fréquences dans un petit espace.

@art g 4

Et dans l'art. Des chercheurs ont étudié les tableaux de Jackson Pollock, ce peintre américain qui faisait couler la peinture sur ses toiles posées au sol, et ont avancé qu'ils avaient une structure fractale, ce qui expliquerait leur force visuelle. L'idée est discutée. Mais elle est intrigante. Et bien avant Mandelbrot, le graveur japonais Hokusai, dans sa célèbre Grande Vague, avait dessiné une vague dont l'écume se divise en petites griffes, qui se divisent en griffes plus petites encore. Les artistes avaient l'intuition des fractales bien avant les mathématiciens.

Benoît Mandelbrot est mort en 2010, à Cambridge, aux États-Unis, à quatre-vingt-cinq ans. Il avait ajouté à son nom une simple initiale, B. Les mathématiciens en ont fait une blague : que veut dire le B de Benoît B. Mandelbrot ? Réponse : Benoît B. Mandelbrot. Un nom fractal, qui se contient lui-même à l'infini.

# Ce que tu peux garder

Voici le chemin. La côte de Bretagne n'a pas de longueur fixe : elle dépend de l'échelle. La nature est pleine de formes rugueuses, autosimilaires, qui contiennent des copies d'elles-mêmes. On peut les fabriquer en répétant une règle simple, comme le flocon de Koch. Elles peuvent avoir des dimensions non entières, qui mesurent leur rugosité. Et des formules minuscules, répétées à l'infini, comme celle de l'ensemble de Mandelbrot, produisent une complexité infinie.

@art g 1

Pour un créateur, les fractales sont une leçon précieuse. Un bon univers de fiction est un peu fractal : il est riche à toutes les échelles. Vu de loin, il a une grande forme, une histoire, un conflit. Vu de plus près, chaque personnage a sa propre histoire, qui ressemble en petit à la grande. Et chaque scène contient elle-même un petit conflit, un début, un milieu, une fin. Les plus grandes œuvres sont comme le chou romanesco : on peut les regarder de près, encore et encore, et y trouver toujours de nouveaux détails qui font écho au tout.

La prochaine fois que tu regardes un arbre, un nuage, une côte depuis la fenêtre d'un train, cherche les fractales. Tu verras que le monde est beaucoup plus détaillé que ne le croyait la géométrie d'Euclide. Infiniment plus.
`,
};
export default book;
