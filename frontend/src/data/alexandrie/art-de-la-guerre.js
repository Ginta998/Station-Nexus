const book = {
  id: "art-de-la-guerre", title: "L'Art de la guerre", sub: "Sun Tzu, les treize chapitres", room: "philo", type: "apprentissage", cote: "PH-013", color: 8, emblem: "兵",
  about: "Un traité chinois de quelques milliers de caractères, écrit il y a environ vingt-cinq siècles, et qu'on lit encore dans les écoles militaires, les conseils d'administration et les vestiaires. C'est Sun Tzu lui-même qui te le fait parcourir, chapitre par chapitre : ce qu'il a écrit, pourquoi il l'a écrit, et ce que cela change pour qui doit décider sans tout savoir. Les citations du traité sont traduites en français d'après la traduction anglaise de Lionel Giles (1910), qui est dans le domaine public.",
  links: [
    { label: "Sun Tzu, L'Art de la guerre (Sunzi bingfa)", note: "Treize chapitres courts. Se lit en une soirée, se relit toute une vie." },
    { label: "Lionel Giles, The Art of War (1910)", note: "La traduction anglaise de référence, savante et annotée, aujourd'hui dans le domaine public." },
    { label: "Jean-Joseph-Marie Amiot, Art militaire des Chinois (1772)", note: "La première traduction en Europe, par un jésuite installé à Pékin. Libre, souvent paraphrasée, mais c'est par elle que la France a découvert le texte." },
    { label: "Sima Qian, Mémoires historiques (Shiji)", note: "La plus ancienne biographie de Sun Tzu, écrite vers 94 avant notre ère, avec l'épisode des femmes du palais." },
    { label: "Miyamoto Musashi, dans la salle Japon", note: "Un autre traité de stratégie, écrit par un homme qui a vraiment combattu, deux mille ans plus tard." },
  ],
  text: String.raw`
# Les lamelles

J'écris sur du bambou. On fend les tiges en lamelles fines, à peine plus larges qu'un doigt, on les sèche au feu, et l'on y trace les caractères au pinceau, de haut en bas, un par un. Puis on relie les lamelles avec des cordelettes de soie ou de cuir, et on les roule. Un livre, chez nous, c'est un fagot qu'on porte sous le bras. On ne gaspille pas les mots. Chaque caractère prend la place d'un geste.

Alors j'ai écrit court. Un peu plus de six mille caractères en tout, en treize chapitres. Pas de récit, pas de héros, presque aucun exemple : des phrases brèves, des listes, des images. Tu peux me lire en une heure. Tu peux aussi passer ta vie à me comprendre. Beaucoup l'ont fait.

Je sais ce qu'on dit de moi, là d'où tu viens. On trouve mes phrases sur des affiches de bureau, dans la bouche des entraîneurs, en exergue des romans d'espions, dans la bouche des méchants de cinéma. Presque toujours, on me fait dire la même chose : qu'il faut être rusé, impitoyable, prêt à tout pour gagner.

C'est un contresens. Ce que j'ai écrit dit presque l'inverse. La guerre est une catastrophe. Elle ruine ceux qui la font. Il faut l'éviter chaque fois qu'on le peut, et la plus belle victoire est celle qu'on obtient sans livrer bataille. Mon livre est un manuel pour gagner, oui, mais pour gagner au moindre coût : en hommes, en argent, en temps, en destruction.

!! COMMENT ME LIRE :: Chaque chapitre de ce volume suit un des miens. Je te cite d'abord mes propres lignes, puis je t'explique ce que je voulais dire, dans mon monde à moi. À la fin de chaque chapitre, je regarde avec toi ce que ces idées deviennent hors du champ de bataille, quand il s'agit de mener un projet, une équipe, une œuvre.

# Je m'appelle Sun Wu

Chez toi, on m'appelle Sun Tzu. En pinyin, Sunzi. Ce n'est pas un nom, c'est un titre : Maître Sun. Mon nom à moi, c'est Sun Wu. Et je vais te dire une chose que peu d'auteurs avouent : ce que tu sais de ma vie tient sur une seule page, et cette page n'a pas été écrite par moi.

La tradition me fait vivre à la fin du VIe siècle avant ton ère, à l'époque de Confucius. Je serais venu du pays de Qi, au nord, et j'aurais servi le roi Helü, qui régnait sur le pays de Wu, à l'est, là où les fleuves s'élargissent avant la mer. Tout cela vient d'un seul texte : la courte biographie que l'historien Sima Qian m'a consacrée dans ses Mémoires historiques, vers 94 avant ton ère. Quatre siècles après moi. Imagine qu'on écrive ta vie quatre cents ans après ta mort, avec une seule anecdote. C'est à peu près ce qui m'est arrivé.

Cette anecdote, je vais te la raconter moi-même. Elle n'est pas belle. Mais elle dit qui j'étais, ou qui l'on a voulu que je sois.

## Les femmes du palais

Le roi Helü a lu mes treize chapitres. Il me fait venir. Il me demande si je peux lui faire une démonstration, et, pour m'éprouver, ou pour s'amuser, il me propose de l'essayer sur des femmes. J'accepte. On m'amène cent quatre-vingts femmes du palais. Je les divise en deux compagnies et je place à la tête de chacune l'une des deux concubines préférées du roi. Je leur fais prendre des hallebardes.

Je leur explique les ordres. Face. Gauche. Droite. Demi-tour. Vous savez où est votre cœur, votre main gauche, votre main droite, votre dos ? Oui, disent-elles. Je répète les consignes, puis je fais battre le tambour. Elles éclatent de rire.

Je dis alors : si les ordres ne sont pas clairs, si les consignes ne sont pas comprises, c'est la faute du général. Et je les explique de nouveau, avec soin, trois fois, cinq fois. Au second roulement de tambour, elles rient encore.

Cette fois, je dis : les ordres étaient clairs. Si on ne les exécute pas, c'est la faute des officiers. Et j'ordonne qu'on décapite les deux capitaines.

Le roi regarde depuis une terrasse. Il s'affole. Il m'envoie dire qu'il est convaincu, qu'il sait maintenant que je sais commander, que sans ces deux femmes il ne pourra plus goûter sa nourriture, qu'on les épargne. Je réponds qu'un général qui a reçu le commandement d'une armée n'est pas tenu d'obéir à tous les ordres de son souverain. Les deux femmes sont exécutées. Je nomme deux nouvelles capitaines. Au tambour suivant, les femmes tournent à gauche, à droite, avancent, reculent, s'agenouillent et se relèvent sans un bruit, avec une précision parfaite.

Je fais dire au roi que ses soldates sont prêtes, qu'il peut descendre les voir, et qu'elles iront pour lui à travers l'eau et le feu. Il me fait répondre qu'il n'a pas envie de descendre. Je lui fais dire qu'il aime les mots de mon livre, mais qu'il n'est pas capable de les mettre en pratique.

L'histoire est cruelle. Rien ne prouve qu'elle soit vraie. Mais elle dit quelque chose de ce que j'ai écrit : la discipline n'est pas une question d'humeur, un ordre doit être compris avant d'être exigé, et celui qui commande porte d'abord la responsabilité de la clarté. La première faute est toujours celle du chef. Seulement ensuite celle des autres.

## Ai-je existé ?

Je te dois l'honnêteté. Les historiens de ton temps doutent que j'aie existé tel que Sima Qian me décrit. Aucun texte de mon époque ne parle de moi. Et mon propre livre me trahit : les armées que j'y décris, de plusieurs centaines de milliers d'hommes, les arbalètes dont je parle, certains mots que j'emploie, tout cela évoque plutôt la période qu'on appelle les Royaumes combattants, aux Ve et IVe siècles avant ton ère, quand la Chine était déchirée entre des États rivaux qui levaient des armées immenses et se dévoraient les uns les autres.

Beaucoup pensent donc que mon texte a été composé, retouché, complété par plusieurs mains, dans une lignée de stratèges qui se réclamaient d'un maître ancien. Peut-être suis-je ce maître. Peut-être suis-je cette lignée. Peut-être suis-je un nom qu'on a posé sur une pensée pour qu'elle ait un visage. Cela ne m'offense pas. Les treize chapitres ont une voix. C'est celle qui te parle.

## On m'a retrouvé dans une tombe

En 1972, chez toi, des archéologues ont fouillé deux tombes de la dynastie Han à Yinqueshan, près de la ville de Linyi, dans la province du Shandong. Ils y ont trouvé des milliers de lamelles de bambou couvertes d'écriture, enterrées au IIe siècle avant ton ère. Les cordelettes avaient pourri depuis longtemps ; les lamelles étaient éparpillées dans la boue, comme un jeu de baguettes qu'on aurait lancé. Il a fallu des années pour les remettre dans l'ordre.

Parmi elles, il y avait mon livre, très proche du texte qu'on connaissait. Et à côté, un autre traité qu'on croyait perdu depuis plus de mille ans : celui de Sun Bin, un stratège qui aurait été mon descendant. Pendant des siècles, des savants avaient soutenu que nos deux livres n'en faisaient qu'un, ou que l'un des deux n'avait jamais existé. La terre a tranché : nous étions deux, séparés, côte à côte dans le même tombeau. J'aime cette idée. On m'a enterré avec un mort qui voulait emporter ma pensée.

# I. Les évaluations

Mon premier chapitre s'ouvre sur une phrase qui donne le ton de tout le reste.

> L'art de la guerre est d'une importance vitale pour l'État. C'est une question de vie ou de mort, une route qui mène à la survie ou à la ruine. Il ne doit donc, à aucun prix, être négligé. | Sun Tzu, chapitre I

Tu ne trouveras chez moi ni exaltation ni gloire. La guerre est une affaire grave, qui se décide à froid. Le titre de ce chapitre, 計, désigne le calcul, l'estimation. On comptait, à l'époque, avec de petites baguettes posées sur une table. Avant de faire quoi que ce soit, on compte.

## Les cinq facteurs

Je propose d'examiner toute situation selon cinq facteurs constants. Le premier est la Voie, que Giles a traduite par « loi morale » : ce qui fait que le peuple est en accord avec son souverain, au point de le suivre sans craindre pour sa vie. Le deuxième est le Ciel : le jour et la nuit, le froid et le chaud, les saisons. Le troisième est la Terre : les distances, le terrain facile ou difficile, ouvert ou resserré, les chances de vie et de mort qu'il offre. Le quatrième est le Général : sa sagesse, sa sincérité, sa bienveillance, son courage, sa rigueur. Le cinquième est la Méthode : l'organisation de l'armée, la hiérarchie, l'intendance, le contrôle des dépenses.

Tout général a entendu parler de ces cinq choses. Celui qui les connaît vraiment vaincra. Celui qui ne les connaît pas sera vaincu.

Puis je pose des questions, à poser pour chaque camp. Lequel des deux souverains a la Voie ? Lequel des deux généraux a le plus de capacités ? Qui a l'avantage du ciel et de la terre ? De quel côté la discipline est-elle la mieux appliquée ? Quelle armée est la plus forte ? Où les officiers et les soldats sont-ils les mieux entraînés ? Où les récompenses et les châtiments sont-ils les plus justes ? Avec ces sept comparaisons, j'ai écrit que je pouvais prévoir qui vaincrait et qui serait défait. Je le pense toujours.

## La guerre est fondée sur la tromperie

C'est ici que se trouve ma phrase la plus citée.

> Toute guerre est fondée sur la tromperie. Ainsi, quand nous sommes capables d'attaquer, nous devons paraître incapables ; quand nous mettons nos forces en mouvement, nous devons paraître inactifs ; quand nous sommes proches, nous devons faire croire à l'ennemi que nous sommes loin ; quand nous sommes loin, lui faire croire que nous sommes proches. | Sun Tzu, chapitre I

On en a fait un éloge du mensonge. Mais regarde où je l'ai placée : au milieu d'un chapitre sur le calcul. La tromperie n'est pas une morale. C'est une technique pour garder l'initiative. L'ennemi fait lui aussi ses calculs ; il faut fausser les siens. Attaque-le là où il n'est pas préparé, apparais là où il ne t'attend pas. Je n'ai jamais écrit qu'il fallait tromper ses alliés, ni son peuple, ni ses soldats. Bien au contraire : la Voie, le premier des cinq facteurs, c'est leur confiance.

## Celui qui calcule le plus

Je termine ce chapitre sur une idée simple. C'est peut-être la plus importante de tout ce que j'ai écrit.

> Le général qui gagne une bataille fait beaucoup de calculs dans son temple avant que la bataille ne soit livrée. Le général qui perd une bataille en fait peu. | Sun Tzu, chapitre I

Dans le temple des ancêtres, on se réunissait avant une campagne, on posait les baguettes, on comptait. La victoire se prépare là, dans le calme, loin du bruit. Sur le terrain, il est trop tard pour réfléchir.

!! HORS DU CHAMP DE BATAILLE :: Avant de lancer un projet, mes cinq facteurs se transposent sans peine : pourquoi les gens te suivraient (la Voie), le moment (le Ciel), le lieu et les moyens (la Terre), toi-même (le Général), l'organisation (la Méthode). Ce n'est pas de la prudence excessive. C'est le travail qui rend l'audace possible.

# II. La conduite de la guerre

Mon deuxième chapitre parle d'argent. C'est l'un des plus modernes, et l'un des moins cités. On préfère les ruses aux comptes. On a tort.

Je commence par chiffrer une campagne : mille chars rapides, mille chars lourds, cent mille soldats en armure, des vivres à transporter sur mille li, les dépenses de l'arrière, les cadeaux aux visiteurs, la colle et la laque pour réparer les arcs, l'entretien des chars et des armures. Le total atteint mille onces d'argent par jour. Ce n'est qu'à ce prix qu'on peut lever une armée de cent mille hommes.

## Le temps est l'ennemi

> Quand on engage le combat, si la victoire tarde à venir, les armes s'émoussent et l'ardeur s'éteint. Si l'on assiège une ville, on épuise ses forces. Si la campagne se prolonge, les ressources de l'État ne suffiront pas. | Sun Tzu, chapitre II

Et plus loin, cette phrase que j'aimerais voir gravée à l'entrée de tous les palais :

> Il n'y a pas d'exemple d'un pays qui ait tiré profit d'une guerre prolongée. | Sun Tzu, chapitre II

La guerre longue ruine même le vainqueur. Les prix montent près des armées, le peuple s'appauvrit, les familles perdent une grande part de leurs revenus, les bœufs s'épuisent, les chars se brisent. Pendant ce temps, les autres États guettent et attendent leur heure pour tomber sur un pays affaibli. J'ai écrit qu'on avait vu des hâtes maladroites à la guerre, mais qu'on n'avait jamais vu l'habileté aller avec les longs délais.

## Vivre aux dépens de l'ennemi

D'où un conseil très concret : ne pas transporter ses vivres plus d'une fois, se nourrir sur le territoire adverse. Un boisseau pris à l'ennemi en vaut vingt des tiens, parce qu'il n'a pas fallu le porter sur mille li. Les chars capturés doivent porter tes drapeaux et être mêlés aux tiens. Les prisonniers doivent être bien traités et gardés. C'est ainsi qu'en battant l'ennemi, on accroît sa propre force.

Et je conclus ce chapitre en rappelant ce qui compte : à la guerre, ce qu'on cherche, c'est la victoire, pas les longues campagnes. Le général qui comprend cela tient entre ses mains le sort de son peuple.

!! HORS DU CHAMP DE BATAILLE :: Tout projet a un coût par jour : en argent, en énergie, en attention. Le plus grand danger n'est pas toujours l'échec, c'est l'enlisement, le chantier qui ne finit jamais et qui épuise tout le monde. Mieux vaut sortir une chose imparfaite à temps qu'une chose parfaite qu'on ne finit jamais.

# III. L'attaque par la stratégie

Si tu ne devais garder qu'un de mes chapitres, garde celui-ci. C'est là que se trouve ce qui fait de moi autre chose qu'un technicien de la guerre.

> Dans la pratique de l'art de la guerre, le mieux est de prendre le pays de l'ennemi entier et intact ; le détruire n'est pas aussi bon. | Sun Tzu, chapitre III

Et un peu plus loin :

> Combattre et vaincre dans toutes ses batailles n'est pas l'excellence suprême ; l'excellence suprême consiste à briser la résistance de l'ennemi sans combattre. | Sun Tzu, chapitre III

Relis cette phrase. Un traité de guerre qui place au sommet la victoire sans combat. On l'oublie presque toujours.

## L'ordre des moyens

J'ai établi une hiérarchie. Le mieux est de contrarier les plans de l'ennemi. Ensuite, d'empêcher la jonction de ses forces, de défaire ses alliances. Ensuite, d'attaquer son armée en campagne. Et le pire de tout est d'assiéger des villes fortifiées. Un siège demande des mois de préparation, des machines, des mantelets, des terrassements ; le général impatient lance alors ses hommes à l'assaut des murailles comme des fourmis, en perd un tiers, et la ville tient toujours. Voilà la catastrophe du siège.

Le vrai stratège soumet les troupes ennemies sans combat, prend les villes sans les assiéger, renverse un royaume sans longues opérations. Il conquiert tout en gardant ses forces intactes. C'est ce que j'appelle l'attaque par la stratégie.

## Connais l'adversaire et connais-toi

Je termine ce chapitre par ma phrase la plus célèbre, souvent mal citée.

> Si tu connais l'ennemi et que tu te connais toi-même, tu n'as pas à craindre le résultat de cent batailles. Si tu te connais, mais pas l'ennemi, pour chaque victoire tu subiras aussi une défaite. Si tu ne connais ni l'ennemi ni toi-même, tu succomberas à chaque bataille. | Sun Tzu, chapitre III

Remarque que la connaissance de soi vient à égalité avec celle de l'adversaire. J'ai vu beaucoup de défaites venir d'une erreur sur ses propres forces. On se surestime. Ou l'on ne voit pas ses propres faiblesses, parce qu'il est plus agréable de regarder celles des autres.

## Les cinq conditions de la victoire

J'énumère encore cinq signes qui annoncent la victoire. Gagnera celui qui sait quand combattre et quand ne pas combattre. Celui qui sait employer aussi bien les grandes forces que les petites. Celui dont l'armée est animée d'un même esprit à tous les rangs. Celui qui, préparé lui-même, attend un ennemi qui ne l'est pas. Celui dont le général est capable et que le souverain laisse agir sans s'en mêler.

!! HORS DU CHAMP DE BATAILLE :: Vaincre sans combattre, c'est souvent rendre le conflit inutile : trouver l'accord, contourner l'obstacle, rendre ton travail si clair qu'il n'y a plus rien à disputer. Et te connaître, c'est savoir honnêtement ce que tu fais bien et ce que tu fais mal, avant que d'autres ne te l'apprennent.

# IV. Les dispositions

Mon quatrième chapitre porte sur la forme, la position, ce que mes commentateurs ont appelé la disposition tactique. Son idée centrale est une sorte de paradoxe : on ne fabrique pas sa victoire. On fabrique son invulnérabilité, puis on attend que l'ennemi offre une occasion.

> Les bons combattants d'autrefois se rendaient d'abord invincibles, puis ils attendaient l'occasion de vaincre l'ennemi. Se garder de la défaite est entre nos mains ; mais l'occasion de vaincre l'ennemi est fournie par l'ennemi lui-même. | Sun Tzu, chapitre IV

## Gagner d'abord, combattre ensuite

D'où cette formule, qui renverse l'image du héros qui triomphe au dernier moment :

> Le stratège victorieux ne cherche la bataille qu'après avoir remporté la victoire, tandis que celui qui est destiné à la défaite combat d'abord et cherche ensuite la victoire. | Sun Tzu, chapitre IV

Le vrai talent ne se voit pas. Je l'ai écrit avec un peu d'ironie : voir la victoire quand tout le monde la voit n'est pas le sommet de l'excellence ; être acclamé par tout l'empire non plus. Soulever un cheveu ne prouve pas la force, voir le soleil et la lune ne prouve pas une vue perçante, entendre le tonnerre ne prouve pas une oreille fine. Le grand stratège gagne là où gagner est facile. C'est pour cela qu'on ne lui reconnaît ni sagesse ni courage : sa victoire avait l'air évidente. Personne ne chante le général qui n'a pas eu besoin de se battre.

## L'eau retenue

Je termine ce chapitre sur une image. La force d'une armée victorieuse est comme une masse d'eau retenue derrière une digue, qui se déverse soudain dans un gouffre de mille brasses. Toute la puissance était là avant. Il a suffi d'ouvrir la vanne.

!! HORS DU CHAMP DE BATAILLE :: Les réussites qui ont l'air faciles sont souvent celles qui ont été le mieux préparées. Construis d'abord ce qui ne peut pas s'effondrer, tes bases, ton métier, tes outils, puis saisis le moment quand il se présente.

# V. Le potentiel

Mon cinquième chapitre est l'un des plus subtils. Son titre, 勢, est difficile à traduire chez toi : on dit l'énergie, l'élan, la force des circonstances, le potentiel. C'est la puissance qui naît non du nombre de soldats, mais de leur position et de leur mouvement.

## L'ordinaire et l'extraordinaire

J'y ai mis un couple d'idées qui a traversé ensuite toute la pensée militaire chinoise : le zheng et le qi, l'ordinaire et l'extraordinaire. L'ordinaire, c'est la force qui engage l'ennemi de face, de la manière attendue. L'extraordinaire, c'est la force qui frappe là où on ne l'attend pas : la manœuvre de flanc, la surprise.

> Dans tout combat, la méthode directe peut servir à engager la bataille, mais la méthode indirecte sera nécessaire pour assurer la victoire. | Sun Tzu, chapitre V

Les deux ne s'opposent pas. Ils se transforment l'un dans l'autre, comme un anneau qui n'a ni début ni fin. Ce qui était surprise devient attendu, ce qui était attendu peut redevenir surprise. Et j'en ai donné l'image que je préfère : il n'y a que cinq notes de musique, mais leurs combinaisons font plus de mélodies qu'on ne pourra jamais en entendre. Il n'y a que cinq couleurs primaires, mais leurs mélanges produisent plus de teintes qu'on ne pourra jamais en voir. Il n'y a que cinq saveurs, mais leurs mélanges donnent plus de goûts qu'on ne pourra jamais en goûter.

## Le torrent et la pierre

> L'élan d'un torrent impétueux, qui va jusqu'à faire rouler des pierres sur son passage, voilà ce qu'est le potentiel. | Sun Tzu, chapitre V

Et cette autre image : le potentiel est comme une arbalète bandée, la décision comme le déclenchement de la détente. Le bon général cherche l'effet de la force combinée, et n'exige pas trop de ses hommes pris un par un. Il les place dans une situation où ils seront forts, comme on fait rouler des troncs et des pierres : immobiles sur un terrain plat, ils se mettent en mouvement sur une pente ; carrés, ils s'arrêtent ; ronds, ils roulent. Le potentiel des bons combattants, ai-je conclu, est celui d'une pierre ronde qui dévale une montagne de mille pieds.

!! HORS DU CHAMP DE BATAILLE :: On ne gagne pas seulement par l'effort, on gagne par la position. Une petite équipe bien placée, au bon moment, avec une idée qui surprend, peut déplacer ce qu'une grande équipe mal placée ne bougera jamais. Et la créativité, comme mes cinq notes, naît de combinaisons nouvelles de choses simples.

# VI. Le plein et le vide

Mon sixième chapitre est celui de l'initiative. Son titre oppose le plein, ce qui est fort, préparé, concentré, et le vide, ce qui est faible, dispersé, surpris. Tout l'art consiste à frapper le vide de l'ennemi avec ton plein.

> Celui qui arrive le premier sur le champ de bataille et attend l'ennemi est frais pour le combat ; celui qui arrive le second et doit se hâter vers la bataille arrive épuisé. Aussi le combattant habile impose-t-il sa volonté à l'ennemi, et ne laisse pas l'ennemi lui imposer la sienne. | Sun Tzu, chapitre VI

## Être sans forme

Je suis allé loin dans cette idée. Le sommet de l'art est d'être sans forme : alors les espions les plus subtils ne peuvent rien découvrir, et les plus sages ne peuvent dresser de plans contre toi. Si l'ennemi ne sait pas où tu attaqueras, il doit se préparer partout ; et s'il se prépare partout, il est faible partout. S'il renforce sa gauche, sa droite s'affaiblit. S'il renforce son avant, son arrière s'affaiblit.

> Si nous connaissons le lieu et le moment de la bataille à venir, nous pouvons nous concentrer, même de très loin, pour combattre. | Sun Tzu, chapitre VI

## Comme l'eau

Ce chapitre culmine dans une image qui a fait le tour du monde, et qui t'évoquera peut-être le « Be water » de Bruce Lee, nourri lui aussi de la pensée chinoise ancienne.

> Une armée peut être comparée à l'eau, car l'eau, dans sa course naturelle, fuit les hauteurs et se hâte vers le bas. De même, à la guerre, il faut éviter ce qui est fort et frapper ce qui est faible. L'eau règle son cours sur la nature du sol qu'elle traverse ; le soldat règle sa victoire sur l'ennemi qu'il affronte. | Sun Tzu, chapitre VI

De même que l'eau n'a pas de forme constante, il n'y a pas, à la guerre, de conditions constantes. Celui qui sait modifier sa tactique selon son adversaire, et réussir ainsi, peut être appelé un capitaine né du ciel. Les cinq éléments ne dominent pas toujours, les quatre saisons cèdent la place l'une à l'autre, les jours sont longs puis courts, la lune croît et décroît. Rien ne reste.

!! HORS DU CHAMP DE BATAILLE :: Arrive le premier, préparé, plutôt que de courir derrière les urgences des autres. Choisis ton terrain. Et ne te fige pas dans une seule manière de faire : la méthode qui a marché hier n'est pas une loi, c'est une forme que l'eau a prise un jour.

# VII. Les manœuvres

Mon septième chapitre parle du mouvement des armées, et de sa difficulté. Rien n'est plus difficile que la manœuvre, parce qu'il faut transformer le détour en chemin direct, et le malheur en avantage.

## Le détour

> Prendre une route longue et détournée, après avoir attiré l'ennemi hors de son chemin, et, bien que parti après lui, arriver avant lui : c'est montrer que l'on connaît l'art du détour. | Sun Tzu, chapitre VII

Le chemin le plus court n'est pas toujours le plus rapide. Mais la manœuvre a ses dangers : une armée qui court vers l'avantage en abandonnant son équipement le perd ; une armée qui laisse ses convois derrière elle se perd. Ceux qui font cinquante li à marche forcée pour saisir un avantage perdent le chef de leur avant-garde, et la moitié seulement de leurs hommes arrive ; ceux qui en font cent voient arriver un dixième de leur armée. Une armée sans bagages, sans vivres, sans réserves, est une armée perdue.

## Le vent, la forêt, le feu, la montagne

C'est dans ce chapitre que se trouvent des lignes qui sont devenues une devise au Japon, bien après moi.

> Que ta rapidité soit celle du vent, ta compacité celle de la forêt. Dans le raid et le pillage, sois comme le feu ; dans l'immobilité, sois comme la montagne. | Sun Tzu, chapitre VII

Au XVIe siècle de ton ère, un seigneur japonais, Takeda Shingen, a fait inscrire quatre caractères tirés de ce passage sur sa bannière : Fūrinkazan, vent, forêt, feu, montagne. Je ne l'ai jamais connu. Mais on voit encore sa bannière dans les films et les jeux qui racontent l'époque des provinces en guerre, et ce sont mes mots qui flottent dessus.

## Les tambours, les drapeaux, le moral

J'ai parlé aussi de communication. Sur le champ de bataille, la voix ne porte pas : on a donc les gongs et les tambours. On ne voit pas assez loin : on a donc les drapeaux et les bannières. Ils servent à rassembler les yeux et les oreilles de toute l'armée sur un seul point. Quand les hommes forment un seul corps, le brave ne peut pas avancer seul, et le lâche ne peut pas reculer seul.

J'ai surtout observé le moral. Le matin, l'ardeur des soldats est vive. À midi, elle commence à baisser. Le soir, ils ne pensent qu'à rentrer au camp. Le bon général évite l'ennemi quand son ardeur est vive, et l'attaque quand il est las et qu'il pense à rentrer.

## Laisser une issue

Je termine ce chapitre par des conseils qui surprennent ceux qui me croient impitoyable : ne pas attaquer une armée qui rentre chez elle, ne pas poursuivre un ennemi qui feint de fuir, ne pas mordre à l'appât qu'on te tend, ne pas affronter des troupes dont l'ardeur est intacte.

> Quand tu encercles une armée, laisse-lui une issue. Ne presse pas trop un ennemi aux abois. | Sun Tzu, chapitre VII

Un adversaire sans issue se bat jusqu'à la mort, et fait payer très cher sa défaite. Laisse-lui une porte. Il la prendra.

!! HORS DU CHAMP DE BATAILLE :: Le détour qui paraît plus long est parfois le plus rapide. Une équipe a un rythme, comme une armée : il y a les heures où l'on peut tout demander, et celles où il vaut mieux se taire. Et dans un désaccord, laisse à l'autre une porte de sortie honorable : cela évite bien des guerres inutiles.

# VIII. Les neuf variations

Mon huitième chapitre est court, et il tient en une idée : savoir quand ne pas appliquer la règle.

> Il y a des routes qu'il ne faut pas suivre, des armées qu'il ne faut pas attaquer, des villes qu'il ne faut pas assiéger, des positions qu'il ne faut pas disputer, des ordres du souverain qu'il ne faut pas exécuter. | Sun Tzu, chapitre VIII

Le général qui connaît les règles mais ne sait pas les adapter aux circonstances ne saura pas tirer parti du terrain, même s'il le connaît parfaitement. Une carte n'a jamais gagné une bataille.

## Les deux faces de chaque chose

Le sage, ai-je écrit, mêle toujours dans ses réflexions l'avantage et le désavantage. En pensant à l'avantage, il rend ses plans réalisables. En pensant au désavantage, il se libère des malheurs à venir. Il ne compte pas sur le fait que l'ennemi ne viendra pas, mais sur sa propre capacité à le recevoir ; pas sur le fait que l'ennemi n'attaquera pas, mais sur le fait qu'il s'est rendu inattaquable.

## Les cinq défauts du général

Je termine sur un portrait. Il y a cinq défauts dangereux chez un général, et ils mènent à la ruine.

Le premier est la témérité, qui mène à la destruction. Le deuxième, la lâcheté, qui mène à la capture. Le troisième, un caractère emporté, que les provocations font sortir de lui-même. Le quatrième, un sens de l'honneur trop chatouilleux, sensible à la honte, qu'on peut piquer par des insultes. Le cinquième, une sollicitude excessive pour ses hommes, qui l'expose à l'inquiétude et aux tracas.

Ce dernier défaut étonne toujours. Je ne dis pas qu'il ne faut pas aimer ses soldats ; ailleurs, je demande au général de les traiter comme ses propres fils, et ils le suivront jusque dans les vallées les plus profondes. Je dis qu'un chef paralysé par la peur de leur faire de la peine ne peut plus décider. Et un chef qui ne décide plus finit par les perdre tous.

!! HORS DU CHAMP DE BATAILLE :: Une règle n'est pas une prison. Sache dire non, même à un ordre, même à une habitude, quand la situation a changé. Et méfie-toi de tes propres qualités quand elles deviennent excessives : le courage devient témérité, la gentillesse devient paralysie.

# IX. L'armée en marche

Mon neuvième chapitre est le plus concret. C'est un manuel de campagne : où camper, comment traverser une rivière, comment lire le paysage. Je l'ai écrit pour des hommes qui marchaient dans la boue.

Campe sur les hauteurs, face au soleil, près de l'eau et de l'herbe. Ne t'attarde pas dans les marécages. Traverse vite les terrains salins. Après avoir franchi une rivière, éloigne-toi de ses rives. Quand l'ennemi traverse une rivière pour t'attaquer, ne va pas à sa rencontre au milieu de l'eau : laisse-le passer à moitié, puis frappe. Ne remonte jamais le courant pour affronter l'ennemi. Quand l'eau d'une rivière arrive chargée d'écume, c'est qu'il a plu en amont : attends qu'elle se calme avant de traverser.

## Lire les signes

La partie que je préfère est une liste d'observations, presque d'éclaireur ou de chasseur. Quand les arbres s'agitent, l'ennemi avance. Quand des oiseaux s'envolent, une embuscade est tendue. Quand des bêtes s'enfuient affolées, une attaque soudaine se prépare. Une poussière haute et droite annonce des chars ; basse et large, l'infanterie. Quand des oiseaux se posent sur un camp, c'est qu'il est vide.

Je lis aussi les hommes. Quand les envoyés de l'ennemi parlent humblement mais que ses préparatifs continuent, il va attaquer. Quand ils parlent avec arrogance et font mine d'avancer, il va se retirer. Quand les soldats s'appuient sur leurs lances, ils ont faim. Quand ceux qu'on envoie puiser de l'eau boivent les premiers, l'armée a soif. Quand les officiers s'emportent, les hommes sont épuisés. Quand le général distribue trop de récompenses, il est à court de moyens ; trop de punitions, il est aux abois.

## L'autorité

Je termine sur la manière de commander. Si tu punis des soldats avant qu'ils ne se soient attachés à toi, ils ne seront pas soumis. S'ils sont attachés mais que tu ne punis jamais, tu ne pourras pas les employer. Il faut les traiter avec humanité, et les tenir par la discipline. Quand les ordres sont appliqués avec constance, les hommes ont confiance. Le chef et les soldats se comprennent.

!! HORS DU CHAMP DE BATAILLE :: Observe les petits signes avant les grands problèmes : le ton d'un message, la fatigue d'une équipe, ce qui change dans les habitudes. Et commander, c'est d'abord gagner la confiance. Ensuite seulement, exiger.

# X. Le terrain

Mon dixième chapitre classe les terrains : accessibles, piégeux, indécis, resserrés, escarpés, éloignés. Pour chacun, une conduite. Sur un terrain accessible, occupe le premier les hauteurs ensoleillées, et garde ta ligne de ravitaillement. Sur un terrain où l'on peut avancer mais d'où il est difficile de revenir, n'avance que si l'ennemi n'est pas préparé. Sur les hauteurs escarpées, si l'ennemi y est avant toi, ne le suis pas : retire-toi et essaie de l'en faire descendre.

## Les fautes du général

Mais l'essentiel de ce chapitre est ailleurs. J'y énumère six manières de perdre qui ne doivent rien au ciel ni au terrain, et tout au général : lancer une petite troupe contre une troupe dix fois plus nombreuse ; avoir des soldats forts et des officiers faibles, ou l'inverse ; laisser les officiers supérieurs agir par colère ; ne pas savoir donner d'ordres clairs ; ne pas savoir évaluer l'ennemi. Aucune de ces défaites n'est un malheur. Ce sont des fautes.

## Le général et le souverain

On y trouve aussi une phrase audacieuse pour mon époque : si la situation garantit la victoire, le général doit combattre même si le souverain l'interdit ; si elle ne la garantit pas, il ne doit pas combattre, même si le souverain l'ordonne. Tu te souviens des femmes du palais.

> Le général qui avance sans chercher la gloire et se retire sans craindre la disgrâce, dont la seule pensée est de protéger son pays et de bien servir son souverain, est le joyau du royaume. | Sun Tzu, chapitre X

Et je reviens à la phrase de mon troisième chapitre, en l'élargissant : connais l'ennemi, connais-toi toi-même, et ta victoire ne sera pas en danger ; connais le ciel et connais la terre, et ta victoire sera complète.

!! HORS DU CHAMP DE BATAILLE :: La plupart des échecs ont une cause qu'on aurait pu voir : une mission trop grande pour l'équipe, des rôles mal répartis, des consignes floues, une colère qui décide à la place de la raison. Et l'on ne travaille jamais aussi bien que lorsqu'on n'agit ni pour briller ni par peur.

# XI. Les neuf terrains

Mon onzième chapitre est le plus long. Il ne parle plus seulement du sol, mais de la situation dans laquelle se trouve une armée : sur son propre territoire, à la frontière, en territoire ennemi profond, dans un passage sans issue. Chaque situation change l'état d'esprit des soldats, et donc ce qu'on peut leur demander.

## Le terrain de mort

Sur leur propre sol, les soldats pensent à leur famille et se dispersent facilement. En territoire ennemi profond, loin de chez eux, ils font corps. Et sur ce que j'appelle le terrain de mort, là où il n'y a plus d'issue, ils se battent comme jamais.

> Jette tes soldats dans des positions d'où il n'y a pas d'issue, et ils préféreront la mort à la fuite. Face à la mort, il n'est rien qu'ils ne puissent accomplir. | Sun Tzu, chapitre XI

C'est l'envers de mon conseil du septième chapitre : laisser une issue à l'ennemi, ne pas en laisser à ses propres troupes quand tout se joue. Je ne vais pas te mentir : je connaissais les hommes, et ce que je savais d'eux n'était pas toujours beau. Le jour où l'on donne l'ordre de combattre, ai-je écrit, les soldats assis mouillent leurs vêtements de larmes, et ceux qui sont couchés en ont les joues trempées. Mais mets-les là où il n'y a plus d'issue, et ils montreront le courage des plus grands héros.

## Le serpent de la montagne

J'ai donné une image de l'armée parfaite : le serpent shuairan, qu'on trouve sur le mont Chang. Frappe sa tête, sa queue te frappe ; frappe sa queue, sa tête te frappe ; frappe-le au milieu, la tête et la queue te frappent ensemble. Une armée bien menée réagit comme un seul corps. On m'a demandé si une armée pouvait vraiment imiter ce serpent. J'ai répondu que oui : les gens de Wu et les gens de Yue se détestent, mais s'ils traversent un fleuve dans la même barque et que la tempête se lève, ils s'entraident comme la main gauche aide la main droite.

## La jeune fille et le lièvre

Je termine ce chapitre sur une phrase qui résume ma manière : la retenue, puis la vitesse.

> Au début, montre la réserve d'une jeune fille, jusqu'à ce que l'ennemi t'ouvre sa porte ; ensuite, imite la rapidité d'un lièvre qui s'enfuit, et il sera trop tard pour que l'ennemi te résiste. | Sun Tzu, chapitre XI

!! HORS DU CHAMP DE BATAILLE :: Les gens ne donnent pas la même chose selon la situation où ils se trouvent. Une échéance claire et proche peut souder une équipe que le confort dispersait. Et une équipe qui fonctionne bien ressemble au serpent du mont Chang : chacun sait ce que fait l'autre, et personne n'a besoin d'attendre un ordre pour aider.

# XII. L'attaque par le feu

Mon douzième chapitre est technique. J'y distingue cinq manières d'employer le feu : brûler les soldats dans leur camp, brûler les réserves, brûler les convois, brûler les arsenaux, lancer des projectiles enflammés dans les rangs ennemis. Il faut des moyens, et le bon moment : un temps sec, et les jours où, selon les astronomes, la lune passe dans les constellations qui amènent le vent.

Puis, soudain, je change de ton. C'est la page que je voudrais que tu gardes de moi.

## La colère d'un souverain

> Aucun souverain ne doit lever une armée pour assouvir sa colère ; aucun général ne doit livrer bataille par dépit. | Sun Tzu, chapitre XII

Avance si c'est à ton avantage. Sinon, reste où tu es. Et j'ai conclu ainsi :

>* La colère peut, avec le temps, se changer en joie ; le dépit peut faire place au contentement. Mais un royaume qui a été détruit ne peut jamais revenir à l'existence, et les morts ne peuvent jamais être ramenés à la vie. | Sun Tzu, chapitre XII

C'est pourquoi le souverain éclairé est prudent, et le bon général plein de précaution. C'est ainsi qu'on garde un pays en paix et une armée intacte. J'ai écrit un livre sur la guerre. Ce sont les lignes d'un homme qui l'a vue de près, et qui n'en voulait pas plus qu'il n'en fallait.

!! HORS DU CHAMP DE BATAILLE :: Ne décide jamais sous le coup de la colère. Le message qu'on envoie énervé, la rupture qu'on provoque par orgueil, l'œuvre qu'on abandonne par dépit : la colère passe, mais ce qu'on a détruit reste détruit.

# XIII. L'emploi des espions

Mon dernier chapitre revient au premier. Tout commence par le calcul, et le calcul repose sur l'information. Je rappelle d'abord le prix d'une guerre : cent mille hommes levés, des marches de mille li, sept cent mille familles empêchées de travailler leurs champs, des années de lutte pour un seul jour de victoire. Dans ces conditions, refuser de dépenser quelques centaines d'onces d'argent pour savoir ce que fait l'ennemi est le comble de l'inhumanité. Celui qui fait cela n'est pas un chef pour ses hommes, ni un soutien pour son souverain.

> Ce qui permet au souverain éclairé et au bon général de frapper, de vaincre et d'accomplir des choses hors de portée des hommes ordinaires, c'est la prescience. | Sun Tzu, chapitre XIII

Et cette prescience, je l'ai précisé aussitôt, ne s'obtient ni des esprits, ni par analogie avec des expériences passées, ni par aucun calcul. Elle vient des hommes qui connaissent la situation de l'ennemi. À mon époque, on consultait les carapaces de tortue et les tiges d'achillée avant de partir en guerre. Moi, je disais : va demander à ceux qui savent.

## Les cinq sortes d'espions

J'en distingue cinq : les espions locaux, recrutés parmi les habitants du pays ennemi ; les espions intérieurs, parmi ses fonctionnaires ; les agents doubles, des espions de l'ennemi que l'on retourne ; les espions sacrifiés, à qui l'on confie de fausses informations pour qu'ils les livrent ; et les espions qui reviennent, qui vont et viennent pour rapporter des nouvelles. Quand les cinq sont à l'œuvre et que personne ne connaît leurs chemins, c'est ce que j'appelle la trame divine. C'est le trésor d'un souverain.

De tous, l'agent double est le plus précieux, parce que c'est par lui qu'on recrute et qu'on emploie les autres. Aucune relation dans l'armée ne doit être plus intime que celle avec les espions, aucune récompense plus généreuse, aucune affaire plus secrète. Et j'ajoute qu'on ne peut employer des espions sans sagesse, ni les diriger sans humanité et sans droiture, ni tirer d'eux la vérité sans finesse.

!! HORS DU CHAMP DE BATAILLE :: On ne décide bien qu'avec de bonnes informations, et les meilleures viennent des gens qui savent, pas des impressions : demande, écoute, vérifie. Mon livre finit là où il a commencé : avant d'agir, savoir.

# Ce que mon livre est devenu

Après moi, pendant deux mille ans, mes treize chapitres ont été le classique des classiques de la stratégie en Chine. Sous la dynastie Song, au XIe siècle de ton ère, on les a placés en tête des Sept classiques militaires que devaient étudier les candidats aux examens d'officier. On m'a commenté des dizaines de fois. Le plus ancien commentaire qu'on ait gardé est celui de Cao Cao, le seigneur de guerre de l'époque des Trois Royaumes, que tes romans et tes jeux vidéo ont rendu familier. Un conquérant m'a lu de près et a écrit ses notes entre mes lignes. J'en suis plutôt fier.

Mon texte est passé très tôt au Japon, où les élites guerrières l'ont lu. Tu as vu la bannière de Takeda Shingen. Musashi, dans son Livre des cinq anneaux, ne me cite pas. Mais je reconnais partout chez lui le même esprit : ne rien faire d'inutile, voir l'ensemble, s'adapter. Il a vécu ce que j'ai écrit.

## L'arrivée en Europe

En 1772, à Paris, a paru l'Art militaire des Chinois, traduit par Jean-Joseph-Marie Amiot, un jésuite qui vivait à Pékin. C'était la première fois qu'on me lisait en Europe. On a souvent répété que Napoléon m'avait lu ; c'est possible, mais personne n'en a jamais trouvé la preuve. En 1910, un savant britannique, Lionel Giles, m'a traduit en anglais avec un soin admirable. C'est de sa traduction que viennent les citations de ce volume.

Au XXe siècle, Mao Zedong m'a étudié et a repris certaines de mes idées dans ses écrits sur la guérilla. Puis les états-majors du monde entier. Dans les années 1980, je suis devenu un succès des librairies de gestion, où on me lit comme un manuel de concurrence entre entreprises. On me retrouve dans le sport, la politique, la négociation, les jeux de stratégie. Je ne m'attendais pas à tant de lecteurs pour un fagot de bambou.

## Ce que je te laisse

Beaucoup de ces lectures retiennent la ruse et oublient le reste. Elles gardent « toute guerre est fondée sur la tromperie » et laissent de côté « il n'y a pas d'exemple d'un pays qui ait profité d'une guerre prolongée ». Elles retiennent l'art de gagner, et oublient que pour moi le meilleur combat est celui qu'on n'a pas besoin de livrer.

Alors je te laisse ceci, en trois lamelles.

La première : compte avant d'agir. Les cinq facteurs, les sept questions, le temple, les baguettes. L'audace sans calcul n'est que de la chance, et la chance ne se répète pas.

La deuxième : connais-toi autant que tu connais l'autre. Tes forces, tes faiblesses, ta colère. La plupart des défaites que j'ai décrites viennent du général lui-même.

La troisième : ne détruis rien que tu ne sois obligé de détruire. Ni un pays, ni une équipe, ni une amitié, ni une œuvre. La colère passe. Ce qui est détruit reste détruit.

>* Les morts ne peuvent jamais être ramenés à la vie. | Sun Tzu, chapitre XII
`,
};
export default book;
