const book = {
  id: "les-probabilites", title: "Les probabilités", sub: "Penser le hasard", room: "sciences", type: "apprentissage", cote: "SC-007", color: 55, emblem: "⚄",
  about: "Un joueur pose une question à un mathématicien sur une partie de dés interrompue. De leur correspondance naît une science : celle du hasard. On apprend pas à pas à compter les possibles, à se méfier de son intuition, à comprendre pourquoi le casino gagne toujours, pourquoi deux personnes d'une même classe ont souvent le même anniversaire, et pourquoi il ne faut jamais croire qu'on « a de la chance » après une série de malchance.",
  links: [
    { label: "La correspondance de Pascal et Fermat (1654)", note: "Les lettres où naît le calcul des probabilités." },
    { label: "Daniel Kahneman, Système 1 / Système 2 (2011)", note: "Un prix Nobel explique les erreurs que fait notre cerveau face au hasard." },
    { label: "Nassim Nicholas Taleb, Le Hasard sauvage (2001)", note: "Sur notre tendance à prendre la chance pour du talent." },
    { label: "Le problème de Monty Hall", note: "Une énigme sur trois portes qui a rendu fous des milliers de gens." },
  ],
  pics: ["commons:Dice", "commons:Blaise Pascal", "commons:Galton board", "commons:Roulette wheel"],
  text: String.raw`
# Avant de commencer

Une question, pour commencer. Tu lances une pièce de monnaie. Elle tombe sur pile. Tu la relances. Pile. Encore. Pile. Cinq fois, six fois, sept fois de suite : pile. Tu vas la lancer une huitième fois. À ton avis, est-ce que face est plus probable, maintenant ? Après tout, ça fait longtemps que face n'est pas sorti. Il doit bien y avoir un équilibre.

@art g 1

Si tu as répondu oui, tu es comme presque tout le monde. Et tu as tort. La pièce n'a pas de mémoire. Elle ne sait pas ce qui est sorti avant. À chaque lancer, il y a une chance sur deux pour pile, une chance sur deux pour face. Toujours. Même après sept piles de suite.

Notre cerveau est très mauvais pour comprendre le hasard. Il voit des motifs là où il n'y en a pas, il croit aux séries, aux équilibres, à la chance. C'est pour cela qu'il a fallu inventer une science pour penser le hasard rigoureusement : les probabilités. Ce livre va t'apprendre les bases, et surtout, t'apprendre à te méfier de ton intuition.

!! COMMENT LIRE CE LIVRE :: Chaque chapitre pose une idée avec un exemple. L'encadré la résume. Si tu peux, prends une pièce ou un dé et fais les expériences toi-même.

# La partie interrompue

L'histoire commence en France, en 1654. Un gentilhomme passionné de jeu, le chevalier de Méré, pose une question à un jeune savant de génie, Blaise Pascal. Le problème est le suivant : deux joueurs jouent une partie en plusieurs manches. Chacun a misé la même somme. Le premier qui gagne un certain nombre de manches remporte tout. Mais la partie est interrompue avant la fin. Comment partager équitablement l'argent, selon le score au moment de l'arrêt ?

@art g 2

La question paraît simple. Elle ne l'est pas. Pendant des siècles, des savants avaient proposé des réponses, toutes fausses. Pascal écrit à un autre mathématicien, Pierre de Fermat, un magistrat de Toulouse qui fait des mathématiques pendant ses loisirs. Pendant l'été 1654, les deux hommes échangent des lettres. Et ils trouvent la solution. L'idée : il ne faut pas regarder ce qui s'est passé, mais ce qui pourrait se passer. Il faut énumérer toutes les suites possibles de la partie, compter dans combien d'entre elles chaque joueur gagnerait, et partager l'argent en proportion.

C'est la naissance du calcul des probabilités. Pour la première fois, on traite le hasard non comme le caprice du destin ou la volonté des dieux, mais comme quelque chose qu'on peut calculer.

!! À RETENIR :: Le calcul des probabilités naît en 1654, dans les lettres de Pascal et Fermat, à propos d'une partie de jeu interrompue. L'idée clé : compter tous les futurs possibles.

# Compter les cas

La définition de base est très simple. Quand toutes les issues d'une expérience ont la même chance de se produire, la probabilité d'un événement, c'est le nombre de cas favorables divisé par le nombre de cas possibles.

@art g 4

Un dé a six faces. La probabilité de faire un 6, c'est un cas favorable sur six cas possibles : une chance sur six. La probabilité de faire un nombre pair, c'est trois cas favorables, le 2, le 4, le 6, sur six : trois sur six, une chance sur deux.

Une probabilité est toujours un nombre entre 0 et 1. Zéro, c'est l'impossible : faire un 7 avec un dé ordinaire. Un, c'est le certain : faire un nombre entre 1 et 6. Entre les deux, toutes les nuances du possible. On l'exprime souvent en pourcentage : une chance sur deux, c'est 50 %.

Ça paraît évident. Mais le piège est souvent dans le comptage. Avec deux dés, quelle est la probabilité de faire un total de 7 ? Et un total de 12 ? Beaucoup de gens pensent que c'est pareil. Pourtant, il y a trente-six combinaisons possibles avec deux dés. Pour faire 12, une seule : 6 et 6. Pour faire 7, six combinaisons : 1 et 6, 2 et 5, 3 et 4, 4 et 3, 5 et 2, 6 et 1. Le 7 est six fois plus probable que le 12. C'est d'ailleurs pour cela qu'il est au cœur de nombreux jeux de dés.

!! À RETENIR :: Probabilité = nombre de cas favorables ÷ nombre de cas possibles, quand toutes les issues sont également probables. Le piège, c'est de bien compter les cas.

# La pièce n'a pas de mémoire

Revenons à la pièce du début. Après sept piles de suite, beaucoup de gens sentent que face est « dû ». C'est ce qu'on appelle l'erreur du joueur, ou sophisme du joueur.

@art 1

En 1913, au casino de Monte-Carlo, il s'est passé un événement célèbre. À une table de roulette, la bille est tombée sur le noir vingt-six fois de suite. Après une quinzaine de noirs, les joueurs, convaincus que le rouge allait forcément sortir, se sont mis à miser des fortunes sur le rouge. Le noir est sorti encore, et encore. Ils ont perdu des sommes énormes. Le casino, lui, a gagné.

Chaque lancer de pièce, chaque tour de roulette, est indépendant des précédents. La roulette ne se souvient pas qu'elle a donné du noir. Elle ne cherche pas l'équilibre. La probabilité de rouge au tour suivant est exactement la même qu'au premier tour.

Alors pourquoi a-t-on l'impression que les choses s'équilibrent ? Il y a une vérité derrière cette impression, mais mal comprise. On va y venir.

!! À RETENIR :: Les événements indépendants n'ont pas de mémoire. Après une série de noirs, le rouge n'est pas plus probable. Croire le contraire, c'est l'erreur du joueur.

# La loi des grands nombres

Si tu lances une pièce dix fois, tu n'obtiendras pas forcément cinq piles et cinq faces. Tu peux en avoir sept et trois, ou même neuf et un. Mais si tu la lances mille fois, tu seras très proche de cinq cents et cinq cents, en proportion. Et si tu la lances un million de fois, la proportion sera encore plus proche de la moitié.

@art g 3

C'est la loi des grands nombres, démontrée par le mathématicien suisse Jacques Bernoulli au début du XVIIIe siècle. Plus on répète une expérience aléatoire, plus la fréquence observée se rapproche de la probabilité théorique.

Mais attention, c'est là que se cache le malentendu. La loi des grands nombres ne dit pas que les écarts se compensent. Elle dit qu'ils deviennent négligeables en proportion. Si tu as dix piles d'avance après vingt lancers, tu n'auras pas forcément dix faces de plus dans la suite. Mais ces dix piles d'avance compteront de moins en moins dans la proportion, au fur et à mesure que tu lances. Sur un million de lancers, dix d'écart, c'est rien. Le hasard ne corrige pas le passé. Il le noie dans la masse.

!! À RETENIR :: Plus on répète une expérience, plus la fréquence observée se rapproche de la probabilité. Mais les écarts passés ne sont pas compensés : ils deviennent seulement négligeables.

# Pourquoi le casino gagne

Le casino gagne toujours. Ce n'est pas parce qu'il triche. C'est grâce aux probabilités et à la loi des grands nombres.

@art g 2

Prends la roulette européenne. Elle a trente-sept cases : les numéros de 1 à 36, moitié rouges, moitié noirs, plus le zéro, vert. Si tu mises sur le rouge, tu gagnes le double de ta mise quand le rouge sort. Mais le rouge a dix-huit chances sur trente-sept de sortir, pas dix-huit sur trente-six. Le petit zéro vert fait pencher la balance. En moyenne, à chaque mise, tu perds environ 2,7 % de ce que tu mises.

Sur une seule partie, tu peux gagner. Sur dix parties, tu peux encore gagner. Mais le casino, lui, joue des millions de parties, avec des milliers de joueurs. La loi des grands nombres joue pour lui. Ses 2,7 % d'avantage deviennent une certitude. C'est ce qu'on appelle l'espérance : le gain moyen qu'on peut attendre, si on répète très longtemps. Pour le joueur, l'espérance est négative. Pour le casino, elle est positive.

Les loteries, les jeux à gratter, les paris sportifs fonctionnent sur le même principe, souvent avec une espérance encore plus défavorable pour le joueur. Les gagnants existent, et on en parle beaucoup. Les millions de perdants, on n'en parle pas.

!! À RETENIR :: L'espérance, c'est le gain moyen à long terme. Dans les jeux d'argent, elle est toujours négative pour le joueur et positive pour l'organisateur. À long terme, le casino gagne forcément.

# Les anniversaires

Voici une énigme qui surprend presque tout le monde. Dans une classe de vingt-trois élèves, quelle est la probabilité que deux d'entre eux aient le même jour d'anniversaire ? Il y a trois cent soixante-cinq jours dans l'année, et seulement vingt-trois élèves. Ça paraît très peu probable. Peut-être 5 %, 10 % ?

@art g 4

La réponse est : un peu plus de 50 %. Plus d'une chance sur deux. Et avec cinquante élèves, c'est environ 97 %. C'est le paradoxe des anniversaires.

Pourquoi notre intuition se trompe-t-elle autant ? Parce qu'on pense à la probabilité que quelqu'un ait le même anniversaire que soi. Ça, c'est effectivement faible. Mais la question, c'est que n'importe quelle paire d'élèves ait le même anniversaire. Or, avec vingt-trois élèves, il y a deux cent cinquante-trois paires possibles. Deux cent cinquante-trois occasions de coïncidence. Ça fait beaucoup.

C'est une leçon importante. Les coïncidences nous paraissent incroyables, presque magiques. Tu penses à un ami, et il t'appelle à ce moment-là. Tu rêves d'un événement, et il se produit. Mais il y a des milliards de personnes, qui pensent à des milliers de choses chaque jour. Il serait étonnant que de telles coïncidences n'arrivent jamais. Les coïncidences sont rares pour une personne donnée. Elles sont inévitables pour l'humanité.

!! À RETENIR :: Dans un groupe de vingt-trois personnes, il y a plus d'une chance sur deux que deux aient le même anniversaire. Les coïncidences sont bien plus fréquentes que notre intuition ne le croit.

# Les trois portes

Voici l'énigme la plus célèbre des probabilités, et la plus agaçante. Elle vient d'un jeu télévisé américain présenté par un certain Monty Hall. Tu es devant trois portes fermées. Derrière l'une, une voiture. Derrière les deux autres, une chèvre. Tu choisis une porte, disons la numéro 1. Le présentateur, qui sait où est la voiture, ouvre une autre porte, disons la numéro 3, et montre une chèvre. Puis il te demande : veux-tu garder ta porte, ou changer pour la porte numéro 2 ?

@art g 1

Presque tout le monde pense que ça ne change rien. Il reste deux portes, une voiture, une chèvre : une chance sur deux. Pourtant, c'est faux. Si tu changes, tu as deux chances sur trois de gagner. Si tu gardes, seulement une sur trois.

En 1990, une journaliste américaine, Marilyn vos Savant, a donné la bonne réponse dans sa chronique de magazine. Elle a reçu des milliers de lettres furieuses, dont beaucoup de professeurs de mathématiques, qui lui expliquaient qu'elle se trompait. C'étaient eux qui se trompaient. Même le grand mathématicien Paul Erdős, dit-on, n'a été convaincu qu'en voyant une simulation par ordinateur.

Voici comment comprendre. Au départ, ta porte a une chance sur trois d'avoir la voiture. Les deux autres portes ensemble ont deux chances sur trois. Le présentateur, qui sait tout, ouvre toujours une porte avec une chèvre parmi les deux autres. Il ne change pas la probabilité de ta porte : elle reste à un tiers. Mais il concentre les deux tiers des deux autres portes sur la seule qui reste fermée. Si tu as du mal à y croire, imagine qu'il y a cent portes. Tu en choisis une. Le présentateur en ouvre quatre-vingt-dix-huit, toutes avec des chèvres. Il reste ta porte et une autre. Tu changes, évidemment.

!! À RETENIR :: Dans le problème des trois portes, changer de porte donne deux chances sur trois de gagner. L'information donnée par le présentateur, qui sait où est la voiture, change les probabilités.

# La courbe en cloche

Fais une expérience. Mesure la taille de mille adultes. Tu verras que la plupart ont une taille moyenne, et que plus on s'éloigne de la moyenne, vers les très grands ou les très petits, moins il y a de monde. Si tu dessines le nombre de personnes pour chaque taille, tu obtiens une courbe en forme de cloche : haute au milieu, basse sur les côtés.

@art g 3

Cette courbe s'appelle la loi normale, ou courbe de Gauss, du nom du mathématicien allemand Carl Friedrich Gauss. Elle apparaît partout dans la nature : les tailles, les poids, les erreurs de mesure, les notes à un examen. Pourquoi ? Parce que lorsqu'un phénomène est le résultat de nombreuses petites causes indépendantes qui s'additionnent, il suit presque toujours cette courbe. C'est ce qu'on appelle le théorème central limite, l'un des plus beaux résultats des probabilités.

Il y a une machine qui le montre magnifiquement : la planche de Galton. Des billes tombent à travers des rangées de clous. À chaque clou, elles rebondissent au hasard, à gauche ou à droite. En bas, elles s'accumulent dans des cases. Chaque bille a un trajet imprévisible. Mais toutes ensemble, elles dessinent une courbe en cloche parfaite. Le hasard individuel produit un ordre collectif.

!! À RETENIR :: Quand un phénomène résulte de nombreuses petites causes indépendantes, il suit une courbe en cloche, la loi normale. Le hasard de chacun crée un ordre d'ensemble.

# Les pièges du cerveau

Notre cerveau a évolué pour survivre dans la nature, pas pour calculer des probabilités. Il a des raccourcis, rapides et souvent utiles, mais qui le trompent face au hasard. Deux psychologues, Daniel Kahneman et Amos Tversky, les ont étudiés pendant des décennies. Kahneman a reçu le prix Nobel d'économie en 2002.

@art g 2

On surestime les risques spectaculaires, dont on parle beaucoup, et on sous-estime les risques banals. Beaucoup de gens ont peur de l'avion, alors que la voiture est, par kilomètre parcouru, beaucoup plus dangereuse. On voit des motifs dans le hasard : des visages dans les nuages, des séries chanceuses, des complots dans les coïncidences. On confond la chance et le talent : celui qui a gagné au loto pense qu'il avait une méthode, celui qui a réussi en Bourse pense qu'il était plus malin que les autres.

Et on a du mal avec les petites probabilités. Une chance sur un million, ça ne veut rien dire pour notre cerveau. Pourtant, la probabilité de gagner le gros lot d'une loterie nationale est souvent de cet ordre, voire bien plus faible : de l'ordre d'une chance sur plusieurs millions, voire sur près de cent quarante millions pour certains jeux européens. C'est moins probable que la plupart des accidents improbables qu'on peut imaginer.

!! À RETENIR :: Notre cerveau se trompe souvent face au hasard : il surestime le spectaculaire, voit des motifs inexistants, confond chance et talent, et ne sent pas les très petites probabilités.

# Le hasard et la création

Il y a quelque chose de beau dans le hasard, pour un créateur. Des artistes s'en sont servis volontairement. Le compositeur John Cage tirait au sort, avec les pièces de monnaie du Yi King, le livre chinois des changements, les notes et les durées de certaines de ses œuvres. Les surréalistes jouaient au cadavre exquis : chacun écrit un mot sur un papier plié, sans voir ce qu'ont écrit les autres, et on découvre une phrase absurde et poétique. Des peintres ont laissé couler la peinture au hasard sur leurs toiles.

@art g 4

Et le hasard joue un rôle immense dans toute carrière. Une rencontre fortuite, un article qui tombe sous les yeux de la bonne personne, un algorithme qui propose une vidéo à des millions de gens. Les probabilités apprennent l'humilité : beaucoup de ceux qui réussissent ont eu de la chance, et beaucoup de ceux qui n'ont pas réussi avaient du talent.

Mais elles apprennent aussi quelque chose de plus encourageant. Si le succès dépend en partie du hasard, alors il faut multiplier les tentatives. Plus tu publies, plus tu crées, plus tu montres ton travail, plus tu donnes au hasard d'occasions de jouer en ta faveur. Un seul lancer de dé, c'est la chance. Mille lancers, c'est la loi des grands nombres.

!! À TOI :: Lance une pièce cinquante fois et note les résultats. Cherche la plus longue série de piles ou de faces. Tu seras probablement surpris : des séries de cinq ou six sont très fréquentes. Le vrai hasard est beaucoup moins « équilibré » qu'on ne l'imagine.

# Ce que tu peux garder

Voici le chemin. La probabilité, c'est compter les cas favorables parmi les cas possibles. Les événements indépendants n'ont pas de mémoire. Avec beaucoup de répétitions, la fréquence se rapproche de la probabilité, mais les écarts ne se compensent pas. L'espérance dit ce qu'on gagne en moyenne, et elle explique pourquoi le casino gagne toujours. Les coïncidences sont bien plus fréquentes qu'on ne croit. L'information change les probabilités, comme avec les trois portes. Les petites causes qui s'additionnent dessinent une courbe en cloche. Et notre cerveau se trompe souvent face au hasard.

@art g 1

Pascal, qui a inventé ce calcul pour une histoire de jeu, s'en est servi plus tard pour un argument célèbre, le pari de Pascal, sur la question de croire ou non en Dieu. Ce qui montre que les probabilités ne servent pas qu'aux dés. Elles servent à penser toutes les décisions qu'on prend sans savoir ce qui va arriver. C'est-à-dire presque toutes.

Le hasard n'est pas ton ennemi. Il n'est pas ton ami non plus. Il est indifférent. Mais si tu le comprends, tu peux arrêter d'en avoir peur, arrêter de croire qu'il te doit quelque chose, et apprendre à jouer avec lui.
`,
};
export default book;
