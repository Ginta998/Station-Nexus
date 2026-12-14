const book = {
  id: "godel", title: "Gödel", sub: "Ce qu'on ne peut pas prouver", room: "sciences", type: "apprentissage", cote: "SC-005", color: 265, emblem: "⊬",
  about: "En 1931, un jeune logicien autrichien de vingt-cinq ans démontre que les mathématiques ne pourront jamais tout démontrer. Qu'il existera toujours des vérités qu'aucune preuve n'atteindra. Kurt Gödel a fait trembler les fondations de la science la plus sûre du monde. On avance pas à pas, du paradoxe du menteur jusqu'au théorème d'incomplétude, sans formule compliquée, avec des phrases qui parlent d'elles-mêmes.",
  links: [
    { label: "Ernest Nagel et James Newman, Le Théorème de Gödel (1958)", note: "Le petit livre classique pour comprendre la démonstration sans être spécialiste." },
    { label: "Douglas Hofstadter, Gödel, Escher, Bach (1979)", note: "Un livre-monde sur les boucles étranges, entre logique, dessin et musique. Prix Pulitzer." },
    { label: "Rebecca Goldstein, Incompleteness (2005)", note: "Une biographie intellectuelle de Gödel, très accessible." },
    { label: "Les gravures de M. C. Escher", note: "Des mains qui se dessinent l'une l'autre, des escaliers sans fin : des images d'autoréférence." },
  ],
  pics: ["commons:Kurt Gödel", "commons:University of Vienna", "commons:Institute for Advanced Study Princeton", "commons:Drawing Hands Escher"],
  text: String.raw`
# Avant de commencer

Lis cette phrase : « Cette phrase est fausse. » Si elle est vraie, alors ce qu'elle dit est vrai, donc elle est fausse. Si elle est fausse, alors ce qu'elle dit est faux, donc elle est vraie. Elle tourne en rond. Elle ne peut être ni vraie ni fausse sans se contredire. C'est le paradoxe du menteur. Les Grecs le connaissaient déjà il y a plus de deux mille ans.

@art g 4

Pendant longtemps, on a pris ce genre de phrases pour des jeux de mots amusants, des curiosités sans importance. Et puis, en 1931, un jeune logicien autrichien, Kurt Gödel, s'est servi d'une idée de ce genre pour démontrer l'un des résultats les plus stupéfiants de toute l'histoire de la pensée. Il a montré que les mathématiques, la science la plus rigoureuse que nous ayons, ne pourraient jamais tout démontrer. Qu'il existerait toujours des vérités qu'on ne peut pas prouver.

Ce livre va t'emmener pas à pas jusqu'à ce résultat. Tu n'as pas besoin d'être bon en maths. Il te faut juste de la curiosité, et un peu de patience pour les phrases qui parlent d'elles-mêmes.

!! COMMENT LIRE CE LIVRE :: Chaque chapitre pose une marche. Un encadré la résume à la fin. Si une marche te paraît haute, relis l'encadré et continue : la suivante l'éclaire souvent.

# Le rêve de la certitude

Commençons par comprendre ce que voulaient les mathématiciens au début du XXe siècle. Les mathématiques ont toujours eu un prestige particulier. En physique, en biologie, en histoire, on peut se tromper, changer d'avis, découvrir que la théorie d'hier était fausse. En mathématiques, une fois qu'un théorème est démontré, il est vrai pour toujours. Le théorème de Pythagore est aussi vrai aujourd'hui qu'il y a deux mille cinq cents ans.

@art g 2

Comment fait-on ? On part d'axiomes, des affirmations de base qu'on accepte sans démonstration, parce qu'elles paraissent évidentes. Par exemple : par deux points, il passe une droite. Puis on en déduit, par des règles logiques strictes, d'autres affirmations, les théorèmes. Chaque étape est vérifiable. C'est comme construire un immense château en partant de quelques pierres de fondation, en suivant un plan rigoureux.

Mais à la fin du XIXe siècle, des fissures sont apparues dans le château. Des paradoxes, des contradictions, dans les parties les plus fondamentales des mathématiques. L'un des plus célèbres, trouvé par le philosophe Bertrand Russell, ressemble beaucoup au paradoxe du menteur. Les mathématiciens ont pris peur. Et si tout l'édifice reposait sur du sable ?

!! À RETENIR :: Les mathématiques partent d'axiomes et en déduisent des théorèmes par des règles strictes. Au début du XXe siècle, des paradoxes menacent leurs fondations.

# Le programme de Hilbert

Le plus grand mathématicien de l'époque, l'Allemand David Hilbert, propose alors un plan pour sauver les mathématiques. On l'appelle le programme de Hilbert. L'idée : reconstruire toutes les mathématiques sur une base solide, avec un système d'axiomes et de règles parfaitement précis. Puis démontrer, rigoureusement, deux choses.

@art g 1

Premièrement, que ce système est cohérent, c'est-à-dire qu'il ne produira jamais de contradiction. Qu'on ne pourra jamais y démontrer à la fois une chose et son contraire.

Deuxièmement, que ce système est complet, c'est-à-dire que toute affirmation mathématique vraie pourra y être démontrée. Qu'il n'y aura pas de vérité hors d'atteinte.

Hilbert était plein d'optimisme. En 1930, dans un discours célèbre, il a prononcé une phrase qui est gravée sur sa tombe et qu'on traduit par : nous devons savoir, nous saurons. Il ne croyait pas qu'il puisse exister des questions mathématiques sans réponse.

Ironie de l'histoire : la veille, dans la même ville, Königsberg, lors d'un congrès, un jeune homme de vingt-quatre ans avait annoncé discrètement, en quelques phrases que presque personne n'avait remarquées, qu'il avait démontré le contraire.

!! À RETENIR :: Hilbert voulait un système mathématique cohérent, sans contradiction, et complet, où toute vérité serait démontrable. Il pensait que c'était possible.

# Le jeune homme de Vienne

Kurt Gödel naît en 1906 à Brünn, en Moravie, aujourd'hui Brno, en République tchèque, qui faisait alors partie de l'Empire austro-hongrois. Enfant, on l'appelle « Monsieur Pourquoi », parce qu'il pose sans cesse des questions. Il est fragile, anxieux, souvent malade, persuadé d'avoir une faiblesse cardiaque.

@art g 3

Il étudie à l'université de Vienne, où il s'intéresse d'abord à la physique, puis aux mathématiques et à la logique. Il fréquente le Cercle de Vienne, un groupe de philosophes et de scientifiques qui veulent fonder toute la connaissance sur la logique et l'expérience. Gödel les écoute, discute peu, et ne partage pas leurs idées. Il est un platonicien : il croit que les vérités mathématiques existent réellement, indépendamment de nous, comme des objets qu'on découvre, et non qu'on invente.

Et c'est justement cette conviction qui va l'aider. Car pour lui, la vérité mathématique et la démonstration ne sont pas forcément la même chose. Une chose peut être vraie, sans qu'on puisse la démontrer.

!! À RETENIR :: Gödel est un jeune logicien viennois qui croit que les vérités mathématiques existent indépendamment de nous. Pour lui, vrai et démontrable peuvent ne pas coïncider.

# Les mathématiques parlent des mathématiques

Voici la première idée géniale de Gödel. Il veut faire parler les mathématiques d'elles-mêmes. Qu'une formule mathématique puisse dire quelque chose sur les formules mathématiques, comme la phrase du menteur parle d'elle-même.

@art g 4

Pour cela, il invente un code. Il attribue à chaque symbole mathématique un nombre. Le signe égal, le signe plus, le zéro, les parenthèses, les variables : chacun a son numéro. Puis, par une astuce ingénieuse utilisant les nombres premiers, il transforme chaque formule entière en un seul nombre, très grand, et chaque démonstration, qui est une suite de formules, en un autre nombre, encore plus grand. On appelle cela la numérotation de Gödel.

Pense à la manière dont ton ordinateur stocke un texte, une image, une musique : tout est transformé en nombres, en suites de 0 et de 1. Gödel a eu cette idée en 1931, avant même l'existence des ordinateurs.

Grâce à ce code, une affirmation sur les formules, comme « cette formule est démontrable », devient une affirmation sur les nombres. Et les affirmations sur les nombres, c'est précisément ce dont parlent les mathématiques. Les mathématiques peuvent maintenant parler d'elles-mêmes, dans leur propre langage.

!! À RETENIR :: Gödel transforme chaque formule et chaque démonstration en un nombre. Ainsi, les mathématiques peuvent parler de leurs propres formules, en parlant de nombres.

# La phrase de Gödel

Et voici la deuxième idée géniale, le cœur de tout. Gödel construit, dans le système mathématique, une formule très particulière. Une formule qui, une fois décodée, dit à peu près ceci : « Je ne suis pas démontrable. »

@art g 2

Tu vois la ressemblance avec le paradoxe du menteur ? « Cette phrase est fausse » devient « cette phrase n'est pas démontrable ». Mais attention, il y a une différence cruciale. Le menteur parle de vérité, et il produit une contradiction. La phrase de Gödel parle de démonstration. Et elle ne produit pas de contradiction. Elle produit quelque chose de plus étrange.

Raisonnons ensemble. Supposons que la phrase de Gödel soit démontrable dans le système. Alors le système démontre une phrase qui dit « je ne suis pas démontrable ». Il démontre donc quelque chose de faux. Un système qui démontre des choses fausses n'est pas cohérent. Donc, si le système est cohérent, la phrase de Gödel n'est pas démontrable.

Mais alors, ce qu'elle dit est vrai ! Elle dit « je ne suis pas démontrable », et elle n'est effectivement pas démontrable. C'est donc une phrase vraie, qui ne peut pas être démontrée dans le système.

!! À RETENIR :: Gödel construit une formule qui dit « je ne suis pas démontrable ». Si le système est cohérent, cette formule est vraie, mais impossible à démontrer dans ce système.

# Le premier théorème

C'est le premier théorème d'incomplétude de Gödel. Dit simplement : dans tout système mathématique cohérent assez puissant pour faire de l'arithmétique, l'arithmétique des nombres entiers, avec l'addition et la multiplication, il existe des affirmations vraies qui ne peuvent pas être démontrées dans ce système.

@art g 1

Le système est donc incomplet. Il y a des vérités qui lui échappent. Le deuxième rêve de Hilbert, la complétude, s'effondre.

Et tu vas me dire : il suffit d'ajouter la phrase de Gödel comme nouvel axiome ! Si on ne peut pas la démontrer, on l'accepte sans démonstration. Bonne idée. Mais alors on obtient un nouveau système, plus grand. Et Gödel montre qu'on peut construire, dans ce nouveau système, une nouvelle phrase de Gödel, vraie et indémontrable. Et ainsi de suite, à l'infini. On ne peut jamais boucher tous les trous. Il y aura toujours des vérités hors d'atteinte.

!! À RETENIR :: Tout système mathématique cohérent qui contient l'arithmétique est incomplet. Ajouter des axiomes ne règle rien : de nouvelles vérités indémontrables apparaissent toujours.

# Le deuxième théorème

Gödel ne s'arrête pas là. Il démontre un deuxième théorème, qui touche l'autre rêve de Hilbert, la cohérence.

@art g 3

Rappelle-toi : Hilbert voulait démontrer, à l'intérieur même du système, que le système ne produirait jamais de contradiction. Gödel montre que c'est impossible. Un système cohérent, assez puissant pour faire de l'arithmétique, ne peut pas démontrer sa propre cohérence.

C'est comme si quelqu'un te disait : « Je ne mens jamais, et je peux te le prouver. » Comment le croire ? Sa preuve repose sur sa parole, qui est justement ce qu'il faut prouver. Pour être sûr qu'un système est cohérent, il faut se placer en dehors de lui, dans un système plus puissant. Mais ce système plus puissant ne peut pas démontrer sa propre cohérence non plus. Il faudrait un troisième système, et ainsi de suite.

On peut avoir de très bonnes raisons de croire que nos mathématiques sont cohérentes. Mais on ne pourra jamais le démontrer de l'intérieur, avec une certitude absolue.

!! À RETENIR :: Un système mathématique cohérent ne peut pas démontrer sa propre cohérence. La certitude absolue, de l'intérieur, est impossible.

# Ce que Gödel n'a pas dit

Le théorème de Gödel est l'un des résultats scientifiques les plus mal compris et les plus mal utilisés. On l'a cité pour dire que tout est relatif, que la vérité n'existe pas, que la science est une croyance comme une autre, que l'esprit humain est supérieur aux machines, que Dieu existe, ou qu'il n'existe pas. Presque toujours à tort.

@art g 4

Gödel n'a pas dit que les mathématiques sont fausses ou incertaines. Les théorèmes démontrés restent démontrés. Le théorème de Pythagore est toujours vrai. Il n'a pas dit non plus que tout est indémontrable : l'immense majorité des questions que se posent les mathématiciens peuvent être résolues normalement.

Il a dit une chose précise. Aucun système formel, aucun ensemble fixe d'axiomes et de règles, ne pourra jamais capturer toute la vérité mathématique. La vérité déborde la démonstration. Ce n'est pas une défaite de la raison. C'est la découverte de ses limites, faite par la raison elle-même, avec la plus grande rigueur. Et d'une certaine façon, c'est une bonne nouvelle : les mathématiques ne seront jamais finies. Il y aura toujours quelque chose à découvrir.

!! À RETENIR :: Gödel ne dit pas que la vérité n'existe pas ni que les maths sont incertaines. Il dit qu'aucun système fixe ne peut capturer toute la vérité mathématique. Méfie-toi de ceux qui l'utilisent pour tout et n'importe quoi.

# Turing et les machines

Quelques années plus tard, en 1936, un jeune Anglais, Alan Turing, dont je t'ai raconté l'histoire dans un autre livre, prolonge les idées de Gödel. Il imagine une machine idéale qui peut faire tous les calculs possibles, l'ancêtre de l'ordinateur. Et il démontre qu'il existe des problèmes qu'aucune machine ne pourra jamais résoudre. Par exemple, savoir à l'avance si n'importe quel programme va s'arrêter ou tourner à l'infini.

@art g 2

Les théorèmes de Gödel et de Turing sont deux faces de la même découverte. Il y a des limites à ce que la logique, le calcul, les machines peuvent faire. Aujourd'hui, quand on discute de ce que l'intelligence artificielle pourra ou ne pourra pas faire, ces résultats reviennent souvent. Certains, comme le physicien Roger Penrose, ont soutenu que Gödel prouvait que l'esprit humain ne peut pas être une machine. La plupart des logiciens pensent que cet argument ne tient pas. Le débat continue.

!! À RETENIR :: Turing prolonge Gödel : il existe des problèmes qu'aucune machine ne peut résoudre. Ces limites nourrissent encore les débats sur l'intelligence artificielle.

# Princeton

En 1938, l'Autriche est annexée par l'Allemagne nazie. Gödel n'est pas juif, mais il a fréquenté des milieux intellectuels mal vus par le régime. Un jour, dans une rue de Vienne, il est agressé par de jeunes nazis qui le prennent pour un juif. Sa femme, Adele, une ancienne danseuse de cabaret que sa famille désapprouvait, le défend à coups de parapluie.

@art g 3

En 1940, ils fuient. Pour éviter l'Atlantique en guerre, ils traversent toute l'Union soviétique en train, le Transsibérien, puis le Pacifique en bateau, jusqu'aux États-Unis. Gödel s'installe à l'Institute for Advanced Study de Princeton, où il restera jusqu'à sa mort.

Là, il devient l'ami le plus proche d'Albert Einstein. Tous les jours, les deux hommes rentrent à pied ensemble de l'Institut, en parlant de physique, de philosophie, de politique, en allemand. Einstein, à la fin de sa vie, disait qu'il allait à son bureau surtout pour avoir le privilège de rentrer à pied avec Gödel. Pour l'anniversaire d'Einstein, Gödel lui offre un cadeau étrange : une solution des équations de la relativité générale où l'univers tourne sur lui-même, et où il serait théoriquement possible de voyager dans le passé.

# La citoyenneté

En 1947, Gödel doit passer l'examen de citoyenneté américaine. Il prépare l'examen avec un sérieux absolu. Il étudie la Constitution des États-Unis. Et il annonce à ses amis, très inquiet, qu'il a découvert une faille logique dans la Constitution, qui permettrait légalement à un dictateur de prendre le pouvoir.

@art 1

Le jour de l'examen, Einstein et l'économiste Oskar Morgenstern l'accompagnent, en lui recommandant de ne surtout pas parler de cette faille. Le juge lui demande, aimablement, s'il pense qu'une dictature comme celle des nazis pourrait arriver en Amérique. Gödel commence à expliquer qu'il a trouvé un moyen. Einstein et Morgenstern l'interrompent. Le juge, amusé, change de sujet. Gödel obtient sa citoyenneté. On ne sait toujours pas exactement quelle faille il avait trouvée.

# La fin

Avec les années, l'anxiété de Gödel s'aggrave. Il a peur d'être empoisonné. Il ne mange plus que ce que sa femme Adele a préparé et goûté devant lui. Fin 1977, Adele est hospitalisée pendant plusieurs mois. Gödel, seul, cesse presque de s'alimenter. Il meurt en janvier 1978, à Princeton, très affaibli. Il avait soixante et onze ans.

@art g 1

On dit souvent qu'il est, avec Aristote, le plus grand logicien de l'histoire.

# Ce que Gödel raconte

Voici ce que tu peux garder. Une phrase peut parler d'elle-même, et cela peut mener très loin, du paradoxe du menteur jusqu'aux fondements des mathématiques. Il y a des vérités qu'on ne peut pas démontrer. Aucun système, aussi parfait soit-il, ne contient toute la vérité. Et un système ne peut pas prouver de l'intérieur qu'il est fiable.

@art g 4

Cela vaut peut-être au-delà des mathématiques. Aucune théorie, aucune idéologie, aucun algorithme, aucun règlement ne pourra jamais tout dire du monde. Il restera toujours quelque chose qui déborde. Pour un créateur, c'est une liberté immense : aucune règle de scénario, aucune méthode, aucune école ne pourra jamais tout prévoir. Il y aura toujours une vérité que les règles ne démontrent pas, et que seule l'œuvre peut faire apparaître.

Hilbert disait : nous devons savoir, nous saurons. Gödel a répondu, avec la plus grande rigueur : nous saurons beaucoup, mais jamais tout. Et c'est peut-être la plus belle raison de continuer à chercher.
`,
};
export default book;
