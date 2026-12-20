const book = {
  id: "art-de-la-guerre", title: "L'Art de la guerre", sub: "Sun Tzu, les treize chapitres", room: "philo", type: "apprentissage", cote: "PH-013", color: 8, emblem: "兵",
  about: "Un traité chinois de quelques milliers de caractères, écrit il y a environ vingt-cinq siècles, et qu'on lit encore dans les écoles militaires, les conseils d'administration et les vestiaires. On le parcourt chapitre par chapitre : ce que dit vraiment Sun Tzu, pourquoi il le dit, et ce que cela change pour qui doit décider sans tout savoir. Les citations du traité sont traduites en français d'après la traduction anglaise de Lionel Giles (1910), qui est dans le domaine public.",
  links: [
    { label: "Sun Tzu, L'Art de la guerre (Sunzi bingfa)", note: "Treize chapitres courts. Se lit en une soirée, se relit toute une vie." },
    { label: "Lionel Giles, The Art of War (1910)", note: "La traduction anglaise de référence, savante et annotée, aujourd'hui dans le domaine public." },
    { label: "Jean-Joseph-Marie Amiot, Art militaire des Chinois (1772)", note: "La première traduction en Europe, par un jésuite installé à Pékin. Libre, souvent paraphrasée, mais c'est par elle que la France a découvert le texte." },
    { label: "Sima Qian, Mémoires historiques (Shiji)", note: "La plus ancienne biographie de Sun Tzu, écrite vers 94 avant notre ère, avec l'épisode des femmes du palais." },
    { label: "Miyamoto Musashi, dans la salle Japon", note: "Un autre traité de stratégie, écrit par un homme qui a vraiment combattu, deux mille ans plus tard." },
  ],
  text: String.raw`
# Avant d'ouvrir le livre

Il y a des livres qu'on cite plus qu'on ne les lit. L'Art de la guerre est le premier d'entre eux. On en trouve des phrases sur des affiches de bureau, dans des discours d'entraîneurs, en exergue de romans d'espionnage et dans la bouche de méchants de cinéma. Presque toujours, on lui fait dire la même chose : qu'il faut être rusé, impitoyable, prêt à tout pour gagner.

C'est un contresens. Le livre que nous allons lire ensemble dit presque l'inverse. Il dit que la guerre est une catastrophe, qu'elle ruine ceux qui la font, qu'il faut l'éviter chaque fois qu'on le peut, et que la plus belle victoire est celle qu'on obtient sans livrer bataille. C'est un manuel pour gagner, oui, mais pour gagner au moindre coût : en hommes, en argent, en temps, en destruction.

Le texte est court. En chinois classique, il tient en un peu plus de six mille caractères, répartis en treize chapitres. Pas de récit, pas de héros, presque aucun exemple historique : des phrases brèves, des listes, des images. On peut le lire en une heure. On peut aussi passer sa vie à le comprendre.

!! COMMENT LIRE CE LIVRE :: Chaque chapitre de ce volume suit un chapitre du traité. On cite d'abord Sun Tzu, puis on explique ce qu'il veut dire, dans son monde à lui. À la fin de chaque chapitre, quelques lignes regardent ce que ces idées deviennent hors du champ de bataille, quand il s'agit de mener un projet, une équipe, une œuvre.

# Qui était Sun Tzu ?

On l'appelle Sun Tzu en Occident, Sunzi en pinyin. Ce n'est pas un nom, c'est un titre : Maître Sun. Son nom personnel aurait été Sun Wu. Et c'est à peu près tout ce que l'on sait de sûr.

La tradition le fait vivre à la fin du VIe siècle avant notre ère, à l'époque de Confucius, au service du roi Helü, qui régnait sur le pays de Wu, dans l'est de la Chine. La source de cette tradition est un seul texte : la courte biographie que l'historien Sima Qian lui consacre dans ses Mémoires historiques, vers 94 avant notre ère, soit quatre siècles plus tard.

## L'épisode des femmes du palais

Sima Qian raconte une seule scène, et elle est restée célèbre. Le roi Helü a lu les treize chapitres. Il demande à leur auteur s'il peut lui en faire une démonstration, et, pour le mettre à l'épreuve, il lui propose de l'essayer sur des femmes. Sun Wu accepte. On lui amène cent quatre-vingts femmes du palais. Il les divise en deux compagnies et place à la tête de chacune l'une des deux concubines préférées du roi.

Il leur explique les ordres : face, gauche, droite, demi-tour. Il les répète, et fait battre le tambour. Les femmes éclatent de rire. Sun Wu dit alors que si les ordres ne sont pas clairs, c'est la faute du général. Il les explique de nouveau, avec soin. Au second roulement de tambour, les femmes rient encore. Cette fois, dit-il, les ordres étaient clairs : si on ne les exécute pas, c'est la faute des officiers. Et il ordonne de décapiter les deux capitaines.

Le roi, qui regarde depuis une terrasse, s'affole. Il envoie dire qu'il est convaincu, qu'il ne pourra plus goûter sa nourriture sans ces deux femmes, qu'on les épargne. Sun Wu répond qu'un général qui a reçu le commandement d'une armée n'est pas tenu d'obéir à tous les ordres du souverain. Les deux concubines sont exécutées. On nomme deux nouvelles capitaines. Au tambour suivant, les femmes tournent, s'agenouillent et se relèvent sans un bruit, avec une précision parfaite.

L'histoire est cruelle, et rien ne prouve qu'elle soit vraie. Mais elle dit quelque chose du livre : la discipline n'est pas une question d'humeur, l'ordre doit être compris avant d'être exigé, et celui qui commande porte d'abord la responsabilité de la clarté.

## Un auteur, ou une école ?

Les historiens d'aujourd'hui doutent que Sun Wu ait existé tel que Sima Qian le décrit. Aucun texte de son époque ne le mentionne. Le vocabulaire du traité, les armées qu'il décrit, de plusieurs centaines de milliers d'hommes, les arbalètes dont il parle, tout cela évoque plutôt la période dite des Royaumes combattants, aux Ve et IVe siècles avant notre ère, quand la Chine était déchirée entre des États rivaux qui levaient des armées immenses.

Beaucoup pensent donc que le texte a été composé, retouché et complété par plusieurs mains, dans une tradition de stratèges qui se réclamaient d'un maître ancien. Cela n'enlève rien à sa cohérence. Les treize chapitres ont une voix, une logique, une manière de penser qui ne ressemble à aucune autre.

## Les lamelles de bambou

En 1972, des archéologues fouillent deux tombes de la dynastie Han à Yinqueshan, près de la ville de Linyi, dans la province du Shandong. Ils y trouvent des milliers de lamelles de bambou couvertes d'écriture, enterrées au IIe siècle avant notre ère. Parmi elles, une version ancienne de L'Art de la guerre de Sun Tzu, très proche du texte que l'on connaissait, et un autre traité que l'on croyait perdu depuis plus de mille ans : celui de Sun Bin, un stratège qui aurait été un descendant de Sun Wu. La découverte a mis fin à une vieille querelle : les deux livres avaient bien existé, séparément.

# I. Les évaluations

Le premier chapitre s'ouvre sur une phrase qui donne le ton de tout le livre.

> L'art de la guerre est d'une importance vitale pour l'État. C'est une question de vie ou de mort, une route qui mène à la survie ou à la ruine. Il ne doit donc, à aucun prix, être négligé. | Sun Tzu, chapitre I

Pas d'exaltation, pas de gloire. La guerre est une affaire grave, qui se décide à froid. Le titre chinois du chapitre, 計, désigne le calcul, l'estimation. Avant de faire quoi que ce soit, on compte.

## Les cinq facteurs

Sun Tzu propose d'examiner toute situation selon cinq facteurs constants. Le premier est la Voie, que Giles traduisait par « loi morale » : ce qui fait que le peuple est en accord avec son souverain, au point de le suivre sans craindre pour sa vie. Le deuxième est le Ciel : le jour et la nuit, le froid et le chaud, les saisons. Le troisième est la Terre : les distances, le terrain facile ou difficile, ouvert ou resserré, les chances de vie et de mort qu'il offre. Le quatrième est le Général : sa sagesse, sa sincérité, sa bienveillance, son courage, sa rigueur. Le cinquième est la Méthode : l'organisation de l'armée, la hiérarchie, l'intendance, le contrôle des dépenses.

Puis vient une série de questions, à poser pour chaque camp. Lequel des deux souverains a la Voie ? Lequel des deux généraux a le plus de capacités ? Qui a l'avantage du ciel et de la terre ? De quel côté la discipline est-elle la mieux appliquée ? Quelle armée est la plus forte ? Où les officiers et les soldats sont-ils les mieux entraînés ? Où les récompenses et les châtiments sont-ils les plus justes ? Avec ces sept comparaisons, dit Sun Tzu, je peux prévoir qui vaincra et qui sera défait.

## La guerre est fondée sur la tromperie

C'est ici que se trouve la phrase la plus citée du livre.

> Toute guerre est fondée sur la tromperie. Ainsi, quand nous sommes capables d'attaquer, nous devons paraître incapables ; quand nous mettons nos forces en mouvement, nous devons paraître inactifs ; quand nous sommes proches, nous devons faire croire à l'ennemi que nous sommes loin ; quand nous sommes loin, lui faire croire que nous sommes proches. | Sun Tzu, chapitre I

On a fait de cette phrase un éloge du mensonge. Mais regardez où elle se trouve : au milieu d'un chapitre sur le calcul. La tromperie n'est pas une morale, c'est une technique pour garder l'initiative. L'ennemi fait lui aussi ses calculs ; il faut fausser les siens. Sun Tzu ajoute : attaque-le là où il n'est pas préparé, apparais là où il ne t'attend pas.

## Celui qui calcule le plus

Le chapitre se termine sur une idée simple, et c'est peut-être la plus importante de tout le traité.

> Le général qui gagne une bataille fait beaucoup de calculs dans son temple avant que la bataille ne soit livrée. Le général qui perd une bataille en fait peu. | Sun Tzu, chapitre I

La victoire se prépare avant. Sur le terrain, il est trop tard pour réfléchir.

!! HORS DU CHAMP DE BATAILLE :: Avant de lancer un projet, les cinq facteurs se transposent sans peine : pourquoi les gens te suivraient (la Voie), le moment (le Ciel), le lieu et les moyens (la Terre), toi-même (le Général), l'organisation (la Méthode). Ce n'est pas de la prudence excessive : c'est le travail qui rend l'audace possible.

# II. La conduite de la guerre

Le deuxième chapitre parle d'argent. C'est l'un des plus modernes du livre, et l'un des moins cités.

Sun Tzu commence par chiffrer une campagne : mille chars rapides, mille chars lourds, cent mille soldats en armure, des vivres à transporter sur mille li, les dépenses de l'arrière, les cadeaux aux visiteurs, la colle et la laque, les chars et les armures. Le total, dit-il, atteint mille onces d'argent par jour. Ce n'est qu'à ce prix qu'on peut lever une armée de cent mille hommes.

## Le temps est l'ennemi

> Quand on engage le combat, si la victoire tarde à venir, les armes s'émoussent et l'ardeur s'éteint. Si l'on assiège une ville, on épuise ses forces. Si la campagne se prolonge, les ressources de l'État ne suffiront pas. | Sun Tzu, chapitre II

Et plus loin, cette phrase qu'on devrait graver à l'entrée de tous les ministères :

> Il n'y a pas d'exemple d'un pays qui ait tiré profit d'une guerre prolongée. | Sun Tzu, chapitre II

Sun Tzu observe que la guerre longue ruine même le vainqueur. Les prix montent près des armées, le peuple s'appauvrit, les familles perdent une grande part de leurs revenus. Pendant ce temps, les autres États guettent et attendent leur heure. On a vu, écrit-il, des hâtes maladroites à la guerre ; on n'a jamais vu l'habileté aller avec les longs délais.

## Vivre aux dépens de l'ennemi

D'où un conseil très concret : ne pas transporter ses vivres plus d'une fois, se nourrir sur le territoire adverse. Un boisseau pris à l'ennemi en vaut vingt des siens, parce qu'il n'a pas fallu le transporter. Les chars capturés doivent porter ses propres drapeaux et être mêlés aux siens ; les prisonniers doivent être bien traités et gardés. C'est ainsi, dit-il, qu'en battant l'ennemi on accroît sa propre force.

!! HORS DU CHAMP DE BATAILLE :: Tout projet a un coût par jour : en argent, en énergie, en attention. Le plus grand danger n'est pas toujours l'échec, c'est l'enlisement, le chantier qui ne finit jamais et qui épuise tout le monde. Mieux vaut sortir une chose imparfaite à temps qu'une chose parfaite qu'on ne finit jamais.

# III. L'attaque par la stratégie

Si l'on ne devait garder qu'un chapitre, ce serait celui-ci. C'est là que se trouve l'idée qui fait de Sun Tzu autre chose qu'un technicien de la guerre.

> Dans la pratique de l'art de la guerre, le mieux est de prendre le pays de l'ennemi entier et intact ; le détruire n'est pas aussi bon. | Sun Tzu, chapitre III

Et un peu plus loin :

> Combattre et vaincre dans toutes ses batailles n'est pas l'excellence suprême ; l'excellence suprême consiste à briser la résistance de l'ennemi sans combattre. | Sun Tzu, chapitre III

## L'ordre des moyens

Sun Tzu établit une hiérarchie. Le mieux est de contrarier les plans de l'ennemi. Ensuite, d'empêcher la jonction de ses forces, de défaire ses alliances. Ensuite, d'attaquer son armée en campagne. Et le pire de tout est d'assiéger des villes fortifiées. Le siège demande des mois de préparation, des machines, des terrassements ; le général impatient lance ses hommes à l'assaut comme des fourmis, en perd un tiers, et la ville tient toujours.

Le vrai stratège, dit-il, soumet les troupes ennemies sans combat, prend les villes sans les assiéger, renverse un royaume sans longues opérations. Il conquiert tout en gardant ses forces intactes. C'est la méthode de l'attaque par la stratégie.

## Connais l'adversaire et connais-toi

Le chapitre se termine par la phrase la plus célèbre du livre, souvent mal citée.

> Si tu connais l'ennemi et que tu te connais toi-même, tu n'as pas à craindre le résultat de cent batailles. Si tu te connais, mais pas l'ennemi, pour chaque victoire tu subiras aussi une défaite. Si tu ne connais ni l'ennemi ni toi-même, tu succomberas à chaque bataille. | Sun Tzu, chapitre III

Remarquez que la connaissance de soi vient à égalité avec celle de l'adversaire. Beaucoup de défaites viennent d'une erreur sur ses propres forces : on se surestime, ou l'on ne voit pas ses propres faiblesses.

## Les cinq conditions de la victoire

Sun Tzu énumère encore cinq signes qui annoncent la victoire. Gagnera celui qui sait quand combattre et quand ne pas combattre. Celui qui sait employer aussi bien les grandes forces que les petites. Celui dont l'armée est animée d'un même esprit à tous les rangs. Celui qui, préparé lui-même, attend un ennemi qui ne l'est pas. Celui dont le général est capable et que le souverain laisse agir.

!! HORS DU CHAMP DE BATAILLE :: Vaincre sans combattre, c'est souvent rendre le conflit inutile : trouver l'accord, contourner l'obstacle, rendre son travail si clair qu'il n'y a plus rien à disputer. Et se connaître, c'est savoir honnêtement ce qu'on fait bien et ce qu'on fait mal, avant que d'autres ne nous l'apprennent.

# IV. Les dispositions

Le quatrième chapitre porte sur la forme, la position, ce que les commentateurs appellent la disposition tactique. Son idée centrale est une sorte de paradoxe : on ne fabrique pas sa victoire, on fabrique son invulnérabilité, puis on attend que l'ennemi offre une occasion.

> Les bons combattants d'autrefois se rendaient d'abord invincibles, puis ils attendaient l'occasion de vaincre l'ennemi. Se garder de la défaite est entre nos mains ; mais l'occasion de vaincre l'ennemi est fournie par l'ennemi lui-même. | Sun Tzu, chapitre IV

## Gagner d'abord, combattre ensuite

D'où cette formule, qui renverse l'image du héros qui triomphe au dernier moment :

> Le stratège victorieux ne cherche la bataille qu'après avoir remporté la victoire, tandis que celui qui est destiné à la défaite combat d'abord et cherche ensuite la victoire. | Sun Tzu, chapitre IV

Le vrai talent ne se voit pas. Sun Tzu le dit avec une ironie très fine : voir la victoire quand tout le monde la voit n'est pas le sommet de l'excellence ; être acclamé par tout l'empire non plus. Soulever un cheveu ne prouve pas la force, voir le soleil et la lune ne prouve pas une vue perçante, entendre le tonnerre ne prouve pas une oreille fine. Le grand stratège gagne là où gagner est facile, et c'est pour cela qu'on ne lui reconnaît ni sagesse ni courage : sa victoire avait l'air évidente.

## L'eau retenue

Le chapitre se termine sur une image. La force d'une armée victorieuse, dit Sun Tzu, est comme une masse d'eau retenue qui se déverse soudain dans un gouffre de mille brasses. Toute la puissance était là avant ; il a suffi d'ouvrir la vanne.

!! HORS DU CHAMP DE BATAILLE :: Les réussites qui ont l'air faciles sont souvent celles qui ont été le mieux préparées. Construire d'abord ce qui ne peut pas s'effondrer, ses bases, son métier, ses outils, puis saisir le moment quand il se présente.

# V. Le potentiel

Le cinquième chapitre est l'un des plus subtils. Son titre, 勢, est difficile à traduire : on dit l'énergie, l'élan, la force des circonstances, le potentiel. C'est la puissance qui naît non de la quantité de soldats, mais de leur position et de leur mouvement.

## L'ordinaire et l'extraordinaire

Sun Tzu y introduit un couple d'idées qui traverse toute la pensée militaire chinoise : le zheng et le qi, l'ordinaire et l'extraordinaire. L'ordinaire, c'est la force qui engage l'ennemi de face, de manière attendue. L'extraordinaire, c'est la force qui frappe là où on ne l'attend pas, la manœuvre de flanc, la surprise.

> Dans tout combat, la méthode directe peut servir à engager la bataille, mais la méthode indirecte sera nécessaire pour assurer la victoire. | Sun Tzu, chapitre V

Les deux ne s'opposent pas, ils se transforment l'un dans l'autre. Ce qui était surprise devient attendu, ce qui était attendu peut redevenir surprise. Sun Tzu en donne une image superbe : il n'y a que cinq notes de musique, mais leurs combinaisons font plus de mélodies qu'on ne pourra jamais en entendre. Il n'y a que cinq couleurs primaires, mais leurs mélanges produisent plus de teintes qu'on ne pourra jamais en voir. Il n'y a que cinq saveurs, mais leurs mélanges donnent plus de goûts qu'on ne pourra jamais en goûter.

## Le torrent et la pierre

> L'élan d'un torrent impétueux, qui va jusqu'à faire rouler des pierres sur son passage, voilà ce qu'est le potentiel. | Sun Tzu, chapitre V

Et cette autre image : le potentiel est comme une arbalète bandée, la décision comme le déclenchement de la détente. Le bon général cherche l'effet de la force combinée, et n'exige pas trop de ses hommes pris un par un. Il les place dans une situation où ils seront forts, comme on fait rouler des troncs et des pierres : immobiles sur un terrain plat, ils se mettent en mouvement sur une pente. Le potentiel des bons combattants, conclut-il, est celui d'une pierre ronde qui dévale une montagne de mille pieds.

!! HORS DU CHAMP DE BATAILLE :: On ne gagne pas seulement par l'effort, on gagne par la position. Une petite équipe bien placée, au bon moment, avec une idée qui surprend, peut déplacer ce qu'une grande équipe mal placée ne bougera jamais. Et la créativité, comme les cinq notes, naît de combinaisons nouvelles de choses simples.

# VI. Le plein et le vide

Le sixième chapitre est celui de l'initiative. Son titre oppose le plein, ce qui est fort, préparé, concentré, et le vide, ce qui est faible, dispersé, surpris. Tout l'art consiste à frapper le vide de l'ennemi avec son propre plein.

> Celui qui arrive le premier sur le champ de bataille et attend l'ennemi est frais pour le combat ; celui qui arrive le second et doit se hâter vers la bataille arrive épuisé. Aussi le combattant habile impose-t-il sa volonté à l'ennemi, et ne laisse pas l'ennemi lui imposer la sienne. | Sun Tzu, chapitre VI

## Être sans forme

Sun Tzu va loin dans cette idée. Le sommet de l'art, dit-il, est d'être sans forme : alors les espions les plus subtils ne peuvent rien découvrir, et les plus sages ne peuvent dresser de plans contre vous. Si l'ennemi ne sait pas où l'on attaquera, il doit se préparer partout ; et s'il se prépare partout, il est faible partout.

> Si nous connaissons le lieu et le moment de la bataille à venir, nous pouvons nous concentrer, même de très loin, pour combattre. | Sun Tzu, chapitre VI

## Comme l'eau

Le chapitre culmine dans une image qui a fait le tour du monde, et qui fait penser au « Be water » de Bruce Lee, nourri lui aussi de la pensée chinoise ancienne.

> Une armée peut être comparée à l'eau, car l'eau, dans sa course naturelle, fuit les hauteurs et se hâte vers le bas. De même, à la guerre, il faut éviter ce qui est fort et frapper ce qui est faible. L'eau règle son cours sur la nature du sol qu'elle traverse ; le soldat règle sa victoire sur l'ennemi qu'il affronte. | Sun Tzu, chapitre VI

Et la conclusion : de même que l'eau n'a pas de forme constante, il n'y a pas, à la guerre, de conditions constantes. Celui qui sait modifier sa tactique selon son adversaire, et réussir ainsi, peut être appelé un capitaine né du ciel.

!! HORS DU CHAMP DE BATAILLE :: Arriver le premier, préparé, plutôt que courir derrière les urgences des autres. Choisir son terrain. Et ne pas se figer dans une seule manière de faire : la méthode qui a marché hier n'est pas une loi, c'est une forme que l'eau a prise un jour.

# VII. Les manœuvres

Le septième chapitre parle du mouvement des armées, et de sa difficulté. Rien n'est plus difficile, dit Sun Tzu, que la manœuvre, parce qu'il faut transformer le détour en chemin direct, et le malheur en avantage.

## Le détour

> Prendre une route longue et détournée, après avoir attiré l'ennemi hors de son chemin, et, bien que parti après lui, arriver avant lui : c'est montrer que l'on connaît l'art du détour. | Sun Tzu, chapitre VII

Le chemin le plus court n'est pas toujours le plus rapide. Mais la manœuvre a ses dangers : une armée qui court vers l'avantage en abandonnant son équipement le perd ; une armée qui laisse ses convois derrière elle se perd. Ceux qui font cinquante li à marche forcée pour saisir un avantage perdent le chef de leur avant-garde, et la moitié seulement de leurs hommes arrive ; ceux qui en font cent voient arriver un dixième de leur armée.

## Le vent, la forêt, le feu, la montagne

C'est dans ce chapitre que se trouve un passage devenu une devise au Japon.

> Que ta rapidité soit celle du vent, ta compacité celle de la forêt. Dans le raid et le pillage, sois comme le feu ; dans l'immobilité, sois comme la montagne. | Sun Tzu, chapitre VII

Au XVIe siècle, le seigneur japonais Takeda Shingen fit inscrire quatre caractères tirés de ce passage sur sa bannière : Fūrinkazan, vent, forêt, feu, montagne. On la voit encore dans les films et les jeux qui racontent l'époque des provinces en guerre.

## Les tambours, les drapeaux, le moral

Sun Tzu parle aussi de communication : sur le champ de bataille, la voix ne porte pas, alors on a les gongs et les tambours ; on ne voit pas assez loin, alors on a les drapeaux et les bannières. Ils servent à rassembler les yeux et les oreilles de l'armée sur un seul point.

Il observe surtout le moral. Le matin, l'ardeur des soldats est vive ; à midi, elle commence à baisser ; le soir, ils ne pensent qu'à rentrer au camp. Le bon général évite l'ennemi quand son ardeur est vive, et l'attaque quand il est las.

## Laisser une issue

Le chapitre se termine par une série de conseils qui surprennent ceux qui croient Sun Tzu impitoyable : ne pas attaquer une armée qui revient chez elle, ne pas poursuivre un ennemi qui feint de fuir, ne pas mordre à l'appât.

> Quand tu encercles une armée, laisse-lui une issue. Ne presse pas trop un ennemi aux abois. | Sun Tzu, chapitre VII

Un adversaire sans issue se bat jusqu'à la mort, et fait payer très cher sa défaite.

!! HORS DU CHAMP DE BATAILLE :: Le détour qui paraît plus long est parfois le plus rapide. Une équipe a un rythme, comme une armée : il y a les heures où l'on peut tout demander, et celles où il vaut mieux se taire. Et dans un désaccord, laisser à l'autre une porte de sortie honorable évite bien des guerres inutiles.

# VIII. Les neuf variations

Le huitième chapitre est court, et il tient en une idée : savoir quand ne pas appliquer la règle.

> Il y a des routes qu'il ne faut pas suivre, des armées qu'il ne faut pas attaquer, des villes qu'il ne faut pas assiéger, des positions qu'il ne faut pas disputer, des ordres du souverain qu'il ne faut pas exécuter. | Sun Tzu, chapitre VIII

Le général qui connaît les règles mais ne sait pas les adapter aux circonstances, dit Sun Tzu, ne saura pas tirer parti du terrain, même s'il le connaît parfaitement.

## Les deux faces de chaque chose

Le sage, écrit-il, mêle toujours dans ses réflexions les considérations d'avantage et celles de désavantage. En pensant à l'avantage, il rend ses plans réalisables ; en pensant au désavantage, il se libère des malheurs à venir. Il ne compte pas sur le fait que l'ennemi ne viendra pas, mais sur sa propre capacité à le recevoir ; pas sur le fait que l'ennemi n'attaquera pas, mais sur le fait qu'il s'est rendu inattaquable.

## Les cinq défauts du général

Le chapitre se termine sur un portrait. Il y a cinq défauts dangereux chez un général, dit Sun Tzu, et ils mènent à la ruine.

Le premier est la témérité, qui mène à la destruction. Le deuxième, la lâcheté, qui mène à la capture. Le troisième, un caractère emporté, que les provocations font sortir de lui-même. Le quatrième, un sens de l'honneur trop chatouilleux, sensible à la honte. Le cinquième, une sollicitude excessive pour ses hommes, qui l'expose à l'inquiétude et aux tracas.

Ce dernier défaut étonne toujours. Sun Tzu ne dit pas qu'il ne faut pas aimer ses soldats ; ailleurs, il demande au général de les traiter comme ses propres fils. Il dit qu'un chef paralysé par la peur de leur faire de la peine ne peut plus décider.

!! HORS DU CHAMP DE BATAILLE :: Une règle n'est pas une prison. Savoir dire non, même à un ordre, même à une habitude, quand la situation a changé. Et se méfier de ses propres qualités quand elles deviennent excessives : le courage devient témérité, la gentillesse devient paralysie.

# IX. L'armée en marche

Le neuvième chapitre est le plus concret du livre. C'est un manuel de campagne : où camper, comment traverser une rivière, comment lire le paysage.

Sun Tzu conseille de camper sur les hauteurs, face au soleil, près de l'eau et de l'herbe ; de ne pas s'attarder dans les marécages ; de traverser vite les terrains salins. Après avoir franchi une rivière, il faut s'en éloigner. Quand l'ennemi traverse une rivière pour attaquer, il ne faut pas aller à sa rencontre au milieu de l'eau : mieux vaut le laisser passer à moitié, puis frapper.

## Lire les signes

La partie la plus étonnante est une liste d'observations, presque d'éclaireur ou de chasseur. Quand les arbres s'agitent, l'ennemi avance. Quand des oiseaux s'envolent, c'est qu'une embuscade est tendue. Quand des bêtes s'enfuient affolées, une attaque soudaine se prépare. Une poussière haute et droite annonce des chars ; basse et large, l'infanterie.

Il lit aussi les hommes. Quand les envoyés de l'ennemi parlent humblement mais que ses préparatifs continuent, il va attaquer. Quand ils parlent avec arrogance et font mine d'avancer, il va se retirer. Quand les soldats s'appuient sur leurs lances, ils ont faim. Quand ceux qu'on envoie puiser de l'eau boivent les premiers, l'armée a soif. Quand les officiers s'emportent, les hommes sont épuisés. Quand le général distribue trop de récompenses, il est à court de moyens ; trop de punitions, il est aux abois.

## L'autorité

Le chapitre se termine sur la manière de commander. Si l'on punit des soldats avant qu'ils ne se soient attachés à vous, ils ne seront pas soumis. S'ils sont attachés mais qu'on ne punit jamais, on ne pourra pas les employer. Il faut les traiter avec humanité, et les tenir par la discipline.

!! HORS DU CHAMP DE BATAILLE :: Observer les petits signes avant les grands problèmes : le ton d'un message, la fatigue d'une équipe, ce qui change dans les habitudes. Et commander, c'est d'abord gagner la confiance, ensuite seulement exiger.

# X. Le terrain

Le dixième chapitre classe les terrains : accessibles, piégeux, indécis, resserrés, escarpés, éloignés. Pour chacun, une conduite. Sur un terrain accessible, il faut occuper le premier les hauteurs ensoleillées. Sur un terrain où l'on peut avancer mais d'où il est difficile de revenir, il ne faut avancer que si l'ennemi n'est pas préparé.

## Les fautes du général

Mais l'essentiel du chapitre est ailleurs. Sun Tzu y énumère six manières de perdre qui ne doivent rien au ciel ni au terrain, et tout au général : lancer une petite troupe contre une troupe dix fois plus nombreuse ; avoir des soldats forts et des officiers faibles, ou l'inverse ; laisser les officiers supérieurs agir par colère ; ne pas savoir donner d'ordres clairs ; ne pas savoir évaluer l'ennemi.

## Le général et le souverain

On y trouve aussi une phrase audacieuse pour l'époque : si la situation garantit la victoire, le général doit combattre même si le souverain l'interdit ; si elle ne la garantit pas, il ne doit pas combattre, même si le souverain l'ordonne.

> Le général qui avance sans chercher la gloire et se retire sans craindre la disgrâce, dont la seule pensée est de protéger son pays et de bien servir son souverain, est le joyau du royaume. | Sun Tzu, chapitre X

Et le chapitre revient à la phrase du troisième, en l'élargissant : connais l'ennemi, connais-toi toi-même, et ta victoire ne sera pas en danger ; connais le ciel et connais la terre, et ta victoire sera complète.

!! HORS DU CHAMP DE BATAILLE :: La plupart des échecs ont une cause qu'on aurait pu voir : une mission trop grande pour l'équipe, des rôles mal répartis, des consignes floues, une colère qui décide à la place de la raison. Et l'on ne travaille jamais aussi bien que lorsqu'on n'agit ni pour briller ni par peur.

# XI. Les neuf terrains

Le onzième chapitre est le plus long. Il ne parle plus seulement du sol, mais de la situation dans laquelle se trouve une armée : sur son propre territoire, à la frontière, en territoire ennemi profond, dans un terrain sans issue. Chaque situation change l'état d'esprit des soldats, et donc ce qu'on peut leur demander.

## Le terrain de mort

Sur son propre sol, dit Sun Tzu, les soldats pensent à leur famille et se dispersent facilement. En territoire ennemi profond, loin de chez eux, ils font corps. Et sur ce qu'il appelle le terrain de mort, là où il n'y a plus d'issue, ils se battent comme jamais.

> Jette tes soldats dans des positions d'où il n'y a pas d'issue, et ils préféreront la mort à la fuite. Face à la mort, il n'est rien qu'ils ne puissent accomplir. | Sun Tzu, chapitre XI

C'est l'envers du conseil du septième chapitre : laisser une issue à l'ennemi, ne pas en laisser à ses propres troupes quand tout se joue. Sun Tzu est lucide sur la psychologie des hommes, parfois jusqu'au malaise.

## Le serpent de la montagne

Il donne une image de l'armée parfaite : le serpent shuairan, qu'on trouve, dit-il, sur le mont Chang. Frappe sa tête, sa queue te frappe ; frappe sa queue, sa tête te frappe ; frappe-le au milieu, la tête et la queue te frappent ensemble. Une armée bien menée réagit comme un seul corps.

## Le lièvre et la jeune fille

Le chapitre se termine sur une phrase qui résume tout le style de Sun Tzu : la retenue, puis la vitesse.

> Au début, montre la réserve d'une jeune fille, jusqu'à ce que l'ennemi t'ouvre sa porte ; ensuite, imite la rapidité d'un lièvre qui s'enfuit, et il sera trop tard pour que l'ennemi te résiste. | Sun Tzu, chapitre XI

!! HORS DU CHAMP DE BATAILLE :: Les gens ne donnent pas la même chose selon la situation où ils se trouvent. Une échéance claire et proche peut souder une équipe que le confort dispersait. Et une équipe qui fonctionne bien ressemble au serpent du mont Chang : chacun sait ce que fait l'autre, et personne n'a besoin d'attendre un ordre pour aider.

# XII. L'attaque par le feu

Le douzième chapitre est technique. Il distingue cinq manières d'employer le feu : brûler les soldats dans leur camp, brûler les réserves, brûler les convois, brûler les arsenaux, lancer des projectiles enflammés. Il faut des moyens, et le bon moment : un temps sec, les jours où, selon les astronomes de l'époque, le vent se lève.

Puis le chapitre change soudain de ton, et c'est la page la plus belle du livre.

## La colère d'un souverain

> Aucun souverain ne doit lever une armée pour assouvir sa colère ; aucun général ne doit livrer bataille par dépit. | Sun Tzu, chapitre XII

Sun Tzu explique : avance si c'est à ton avantage, sinon reste où tu es. Et il conclut :

>* La colère peut, avec le temps, se changer en joie ; le dépit peut faire place au contentement. Mais un royaume qui a été détruit ne peut jamais revenir à l'existence, et les morts ne peuvent jamais être ramenés à la vie. | Sun Tzu, chapitre XII

C'est pourquoi, dit-il, le souverain éclairé est prudent, et le bon général plein de précaution. C'est ainsi qu'on garde un pays en paix et une armée intacte.

!! HORS DU CHAMP DE BATAILLE :: Ne jamais décider sous le coup de la colère. Le message qu'on envoie énervé, la rupture qu'on provoque par orgueil, l'œuvre qu'on abandonne par dépit : la colère passe, mais ce qu'on a détruit reste détruit.

# XIII. L'emploi des espions

Le dernier chapitre revient au premier. Tout commence par le calcul, et le calcul repose sur l'information. Sun Tzu rappelle d'abord le prix d'une guerre : cent mille hommes levés, des familles ruinées, des années de lutte pour un seul jour de victoire. Dans ces conditions, refuser de dépenser quelques centaines d'onces d'argent pour savoir ce que fait l'ennemi est, dit-il, le comble de l'inhumanité.

> Ce qui permet au souverain éclairé et au bon général de frapper, de vaincre et d'accomplir des choses hors de portée des hommes ordinaires, c'est la prescience. | Sun Tzu, chapitre XIII

Et cette prescience, précise-t-il aussitôt, ne s'obtient ni des esprits, ni par analogie avec des expériences passées, ni par aucun calcul. Elle vient des hommes qui connaissent la situation de l'ennemi. C'est une phrase étonnamment rationnelle pour un texte si ancien.

## Les cinq sortes d'espions

Sun Tzu en distingue cinq : les espions locaux, recrutés parmi les habitants du pays ennemi ; les espions intérieurs, parmi ses fonctionnaires ; les agents doubles, des espions de l'ennemi que l'on retourne ; les espions sacrifiés, à qui l'on confie de fausses informations pour qu'ils les livrent ; et les espions qui reviennent, qui vont et viennent pour rapporter des nouvelles.

De tous, l'agent double est le plus précieux, parce que c'est par lui qu'on recrute et qu'on emploie les autres. Aucune relation dans l'armée, dit Sun Tzu, ne doit être plus intime que celle avec les espions, aucune récompense plus généreuse, aucune affaire plus secrète. Et il ajoute qu'on ne peut employer des espions sans sagesse, ni les diriger sans humanité et sans droiture.

!! HORS DU CHAMP DE BATAILLE :: On ne décide bien qu'avec de bonnes informations, et les meilleures viennent des gens qui savent, pas des impressions : demander, écouter, vérifier. Le livre finit là où il a commencé : avant d'agir, savoir.

# Ce que le livre est devenu

Pendant deux mille ans, L'Art de la guerre a été le classique des classiques de la stratégie en Chine. Sous la dynastie Song, au XIe siècle, il prend la tête des Sept classiques militaires que l'on fait étudier aux candidats aux examens d'officier. Il a été commenté des dizaines de fois ; le plus ancien commentaire conservé est celui de Cao Cao, le seigneur de guerre de l'époque des Trois Royaumes, que les romans et les jeux vidéo ont rendu familier.

Le texte passe très tôt au Japon, où il est lu par les élites guerrières. On a vu la bannière de Takeda Shingen. Musashi, dans son Livre des cinq anneaux, ne le cite pas, mais on reconnaît partout le même esprit : ne rien faire d'inutile, voir l'ensemble, s'adapter.

## L'arrivée en Europe

En 1772, à Paris, paraît l'Art militaire des Chinois, traduit par Jean-Joseph-Marie Amiot, un jésuite qui vivait à Pékin. C'est la première traduction européenne. On a souvent répété que Napoléon l'avait lue ; c'est possible, mais on n'en a aucune preuve. En 1910, le sinologue britannique Lionel Giles publie une traduction anglaise savante, qui reste une référence et dont sont tirées les citations de ce volume.

Au XXe siècle, le livre est étudié par Mao Zedong, qui en reprend certaines idées dans ses écrits sur la guérilla, puis par les états-majors du monde entier. Dans les années 1980, il devient un succès des librairies de gestion et de management, où on le lit comme un manuel de concurrence entre entreprises. On le retrouve dans le sport, la politique, la négociation, les jeux de stratégie.

## Ce qu'il en reste

Beaucoup de ces lectures retiennent la ruse et oublient le reste. Elles gardent « toute guerre est fondée sur la tromperie » et laissent de côté « il n'y a pas d'exemple d'un pays qui ait profité d'une guerre prolongée ». Elles retiennent l'art de gagner et oublient que, pour Sun Tzu, le meilleur combat est celui qu'on n'a pas besoin de livrer.

Si l'on relit les treize chapitres d'un seul trait, une figure se dessine pourtant, assez loin du conquérant impitoyable. Celle de quelqu'un qui calcule avant d'agir, qui connaît ses propres faiblesses, qui ménage ses forces et celles des autres, qui sait que le temps coûte cher, qui ne décide jamais sous le coup de la colère, et qui préfère toujours la victoire qui ne détruit rien.

>* Les morts ne peuvent jamais être ramenés à la vie. | Sun Tzu, chapitre XII
`,
};
export default book;
