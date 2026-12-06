const book = {
  id: "alan-turing", title: "Alan Turing", sub: "La machine", room: "sciences", type: "recit", cote: "SC-004", color: 200, emblem: "⌁",
  about: "Un jeune mathématicien anglais imagine, en 1936, une machine qui n'existe que sur le papier, et qui peut calculer tout ce qui peut être calculé. Pendant la guerre, il casse les codes secrets des nazis. Après la guerre, il se demande si une machine peut penser. Puis la justice de son pays le condamne pour son homosexualité. Alan Turing est mort à quarante et un ans. Tu tiens sans doute sa machine dans ta poche.",
  links: [
    { label: "On Computable Numbers (1936)", note: "L'article où naît la machine de Turing." },
    { label: "Computing Machinery and Intelligence (1950)", note: "L'article qui pose la question : les machines peuvent-elles penser ?" },
    { label: "Andrew Hodges, Alan Turing : The Enigma (1983)", note: "La grande biographie, base du film." },
    { label: "The Imitation Game, de Morten Tyldum (2014)", note: "Le film avec Benedict Cumberbatch. Émouvant, mais très romancé." },
    { label: "Bletchley Park", note: "Le centre des décrypteurs, aujourd'hui un musée." },
  ],
  pics: ["commons:Alan Turing Aged 16", "commons:Bletchley Park Mansion", "commons:Enigma machine", "commons:Bombe replica Bletchley"],
  text: String.raw`
# La pomme

Le 8 juin 1954, à Wilmslow, une petite ville près de Manchester, une femme de ménage entre dans la maison d'un homme qui vit seul. Elle le trouve mort dans son lit. Sur la table de nuit, une pomme à moitié croquée. L'homme s'appelle Alan Turing. Il a quarante et un ans. L'enquête conclut à un suicide par empoisonnement. Sa mère a toujours cru à un accident, causé par les produits chimiques qu'il manipulait pour ses expériences. Les historiens en débattent encore.

@art g 3

À sa mort, presque personne ne sait ce qu'il a fait. Son travail pendant la guerre est couvert par le secret militaire, et il le restera pendant des décennies. Ce que les gens savent, c'est qu'il a été condamné, deux ans plus tôt, pour homosexualité, alors considérée comme un crime au Royaume-Uni.

Aujourd'hui, son visage est sur les billets de cinquante livres de la Banque d'Angleterre. On le considère comme l'un des pères de l'informatique et de l'intelligence artificielle. Et un historien a estimé que son travail pendant la guerre avait peut-être raccourci le conflit de deux ans, sauvant des millions de vies. Je vais te raconter son histoire. Elle est faite de génie, de solitude, et d'une injustice qui a mis plus d'un demi-siècle à être reconnue.

# L'enfant étrange

Alan Mathison Turing naît à Londres en 1912. Son père est fonctionnaire dans l'administration coloniale britannique en Inde. Ses parents vivent là-bas, et confient Alan et son frère aîné à des familles d'accueil en Angleterre. Il voit très peu ses parents pendant son enfance.

@art g 4

C'est un enfant différent. Il apprend à lire seul, en trois semaines. Il s'intéresse aux chiffres, aux expériences, à la chimie. Il fait des mélanges dans sa chambre. Il est maladroit, distrait, il a une écriture illisible, ses vêtements sont toujours tachés d'encre. À l'école, dans les pensionnats anglais qui valorisent le sport, les lettres classiques et la discipline, il est vu comme un élève médiocre et bizarre. Un de ses professeurs écrit que s'il veut être un scientifique, il perd son temps dans cette école.

En 1926, il entre dans une école secondaire, à Sherborne. Le jour de la rentrée, une grève générale paralyse tout le pays. Il n'y a pas de trains. Alan, qui a quatorze ans, fait les cent kilomètres à vélo, seul, en deux jours. Le journal local en parle.

# Christopher

À Sherborne, il rencontre un garçon un peu plus âgé, Christopher Morcom. Brillant, passionné de sciences comme lui, d'astronomie, de chimie. Pour la première fois, Alan a un ami qui le comprend. Ils échangent des idées, des problèmes, des observations des étoiles. Alan l'admire, et l'aime, d'un amour d'adolescent qu'il n'a sans doute jamais déclaré.

@art g 2

En février 1930, Christopher meurt brutalement, de la tuberculose bovine, contractée en buvant du lait infecté quand il était enfant. Il avait dix-huit ans. Alan est dévasté. Il écrit à la mère de Christopher pendant des années. Il se demande ce que devient l'esprit après la mort. Est-ce que la pensée de Christopher a disparu avec son corps ? Est-ce que l'esprit est quelque chose de matériel ? Ces questions vont le hanter, et peut-être le mener, des années plus tard, à se demander si une machine peut penser.

Il décide de travailler pour deux, de réaliser ce que Christopher aurait pu faire.

# Cambridge

En 1931, Turing entre au King's College de Cambridge, l'une des meilleures universités du monde, pour étudier les mathématiques. Il y est enfin à sa place. Il fait de l'aviron, de la course à pied, il discute de philosophie. À vingt-deux ans, il est élu fellow du collège, membre permanent, un honneur rare pour quelqu'un de si jeune.

@art g 1

Et il s'attaque à l'un des grands problèmes ouverts des mathématiques. Quelques années plus tôt, le grand mathématicien allemand David Hilbert avait posé une question : existe-t-il une méthode mécanique, une procédure qu'on pourrait suivre pas à pas, sans réfléchir, qui permettrait de décider si n'importe quel énoncé mathématique est vrai ou faux ? On l'appelait le problème de la décision, en allemand Entscheidungsproblem.

Pour répondre, il fallait d'abord définir précisément ce qu'est une méthode mécanique. Ce qu'est un calcul. Personne ne l'avait jamais fait rigoureusement. Turing va le faire. Et pour cela, il va imaginer une machine.

# La machine imaginaire

En 1936, Turing a vingt-quatre ans. Il publie un article au titre austère : Sur les nombres calculables, avec une application au problème de la décision. Il y décrit une machine qui n'existe pas. Une machine imaginaire, un outil de pensée.

@art g 3

Imagine un ruban de papier infiniment long, divisé en cases. Dans chaque case, il peut y avoir un symbole, par exemple 0 ou 1, ou rien. Une tête de lecture se déplace sur le ruban, case par case. Elle peut lire le symbole de la case où elle se trouve, l'effacer, écrire un autre symbole, et se déplacer d'une case à gauche ou à droite. La machine a un petit nombre d'états internes, comme des humeurs. Et une table de règles, très simple, du genre : si tu es dans l'état A et que tu lis un 1, écris un 0, déplace-toi à droite, et passe dans l'état B.

C'est tout. C'est d'une simplicité enfantine. Et pourtant, Turing montre que cette machine ridicule peut calculer tout ce qui peut être calculé. N'importe quel calcul, aussi complexe soit-il, qu'un humain pourrait faire avec un crayon et du papier en suivant des règles, cette machine peut le faire. Il suffit de lui donner la bonne table de règles.

Puis il fait un pas de plus, génial. Il imagine une machine universelle. Une seule machine capable d'imiter n'importe quelle autre machine. Il suffit d'écrire sur son ruban la description de la machine à imiter, sa table de règles, comme une suite de symboles. La machine universelle lit cette description, et se comporte exactement comme la machine décrite.

Tu reconnais quelque chose ? C'est l'ordinateur. Une machine unique, qui peut faire n'importe quoi, selon le programme qu'on lui donne. Ton téléphone, qui est un appareil photo, une console de jeux, un lecteur de musique, un traitement de texte, une calculatrice, selon l'application que tu ouvres. C'est une machine universelle de Turing. L'idée du logiciel, du programme stocké en mémoire, est déjà là, en 1936, sur le papier.

# Ce qui ne peut pas être calculé

Et grâce à sa machine, Turing répond à la question de Hilbert. La réponse est non. Il existe des problèmes qu'aucune machine, aucune méthode mécanique, ne pourra jamais résoudre.

@art g 4

Le plus célèbre, c'est ce qu'on appelle le problème de l'arrêt. Est-il possible de construire un programme qui, en lisant n'importe quel autre programme, pourrait dire à coup sûr si ce programme va finir par s'arrêter, ou s'il va tourner à l'infini ? Turing démontre que c'est impossible. Par un raisonnement qui ressemble au paradoxe du menteur : si un tel programme existait, on pourrait construire un autre programme qui fait l'inverse de ce qu'il prédit, et on obtiendrait une contradiction.

C'est un résultat d'une profondeur extraordinaire. Il dit que même les machines les plus puissantes ont des limites. Qu'il y a des questions auxquelles aucun calcul ne pourra jamais répondre. Au même moment, de l'autre côté de l'Atlantique, un logicien américain, Alonzo Church, arrive au même résultat par un autre chemin. Turing part à Princeton pour faire sa thèse avec lui.

# Enigma

En septembre 1939, la Seconde Guerre mondiale éclate. Le lendemain de la déclaration de guerre, Turing se présente à Bletchley Park, un grand manoir victorien au nord de Londres, où le gouvernement britannique a réuni en secret des mathématiciens, des linguistes, des joueurs d'échecs, des champions de mots croisés. Leur mission : casser les codes secrets de l'ennemi.

@art g 2

L'armée allemande utilise une machine de chiffrement qu'elle croit inviolable : Enigma. Elle ressemble à une machine à écrire. Quand on tape une lettre, une autre lettre s'allume sur un tableau lumineux. À l'intérieur, des rotors, des roues munies de contacts électriques, tournent à chaque frappe, de sorte que la même lettre tapée deux fois donne deux lettres différentes. Avec les différents réglages possibles, il y a des milliards de milliards de combinaisons. Et les Allemands changent les réglages tous les jours, à minuit.

Il faut dire une chose importante, que les films oublient souvent. Ce sont des mathématiciens polonais, Marian Rejewski, Jerzy Różycki et Henryk Zygalski, qui ont été les premiers à percer Enigma, dès 1932. Ils ont construit des machines pour les aider, qu'ils appelaient des bombes. En juillet 1939, juste avant l'invasion de la Pologne, ils ont tout transmis aux Britanniques et aux Français. Sans eux, Bletchley Park n'aurait pas pu avancer si vite.

# La bombe

Les Allemands ont rendu Enigma plus complexe. Les méthodes polonaises ne suffisent plus. Turing conçoit, avec le mathématicien Gordon Welchman, une nouvelle machine électromécanique, beaucoup plus puissante, qu'on appelle aussi la bombe. Une grande armoire pleine de tambours rotatifs qui cliquettent, qui teste à toute vitesse des milliers de réglages possibles et élimine ceux qui mènent à des contradictions.

@art g 3

L'idée clé, c'est d'utiliser des bouts de texte qu'on devine. Les messages militaires allemands contiennent souvent des mots prévisibles : un bulletin météo, une formule de salutation, le mot « rien à signaler ». Si l'on devine qu'un passage du message chiffré correspond à tel mot, on peut chercher les réglages qui transforment ce mot en ces lettres. On appelle ces bouts de texte devinés des cribs. Et une faille d'Enigma aide énormément : une lettre n'est jamais chiffrée par elle-même.

Turing s'attaque au problème le plus difficile : l'Enigma de la marine allemande, encore plus complexe, qui guide les sous-marins, les U-Boote. Ces sous-marins coulent par centaines les navires qui ravitaillent la Grande-Bretagne en nourriture, en carburant, en armes. Le pays risque d'être affamé. Turing et son équipe, dans la baraque numéro 8, finissent par percer l'Enigma navale. Les convois peuvent être détournés des meutes de sous-marins. Des milliers de vies sont sauvées.

À Bletchley, Turing est connu pour ses excentricités. Il attache sa tasse à son radiateur avec une chaîne pour qu'on ne la lui vole pas. Il porte un masque à gaz à vélo au printemps, pour éviter son rhume des foins. Il enterre des lingots d'argent dans la campagne, de peur d'une invasion, et ne les retrouve jamais. Il court des dizaines de kilomètres pour se rendre à des réunions à Londres. Il a été un coureur de marathon de niveau presque olympique.

# Après la guerre

Après la guerre, Turing ne peut parler à personne de ce qu'il a fait. Tout est classé secret. Il veut construire un vrai ordinateur, une machine universelle réelle. Il conçoit, au Laboratoire national de physique, les plans d'un des tout premiers ordinateurs à programme enregistré, l'ACE. Mais le projet avance lentement, s'embourbe dans l'administration. Il part à l'université de Manchester, où l'on vient de construire l'un des premiers ordinateurs au monde. Il y écrit des programmes, et même, dit-on, l'un des premiers programmes musicaux, qui fait jouer à la machine des notes.

@art 1

Il s'intéresse aussi à la biologie. Comment les taches d'un léopard, les rayures d'un zèbre, les spirales d'une pomme de pin se forment-elles ? Il propose une théorie mathématique, la morphogenèse, où deux substances chimiques qui se diffusent et réagissent l'une avec l'autre peuvent créer spontanément des motifs. Des décennies plus tard, les biologistes confirmeront que son idée était juste pour de nombreux cas.

# Les machines peuvent-elles penser ?

En 1950, Turing publie un article qui commence par une question simple et vertigineuse : les machines peuvent-elles penser ?

@art g 4

Il trouve la question trop vague. Que veut dire penser ? Alors il propose de la remplacer par un jeu, qu'il appelle le jeu de l'imitation. Un interrogateur humain communique par écrit, sans les voir, avec deux interlocuteurs : un humain et une machine. Il leur pose toutes les questions qu'il veut. S'il n'arrive pas à distinguer la machine de l'humain, alors, dit Turing, on n'a pas de raison de refuser de dire que la machine pense. C'est ce qu'on appelle aujourd'hui le test de Turing.

Dans cet article, il répond à toutes les objections, une par une, avec humour et précision. Que les machines n'ont pas d'âme. Qu'elles ne font que ce qu'on leur dit de faire. Qu'elles ne peuvent pas avoir d'émotions, ni être créatives, ni se tromper. Et il prédit qu'à la fin du siècle, on pourra parler de machines qui pensent sans être contredit.

Il imagine même qu'au lieu de programmer une machine adulte, on pourrait programmer une machine enfant, et lui apprendre, comme on éduque un enfant. C'est, avec soixante-dix ans d'avance, l'idée de l'apprentissage automatique, sur laquelle reposent les intelligences artificielles d'aujourd'hui.

# La condamnation

En 1952, la maison de Turing est cambriolée. Il porte plainte. Pendant l'enquête, il révèle tranquillement à la police qu'il a une relation avec un jeune homme, qui connaît le cambrioleur. Il ne pense pas avoir rien à cacher. Mais au Royaume-Uni, à cette époque, les relations entre hommes sont un crime.

@art g 2

Turing est arrêté, jugé pour « grossière indécence ». Il ne nie pas. Il ne voit pas ce qu'il a fait de mal. Il est condamné. On lui laisse le choix entre la prison et un traitement hormonal imposé, présenté comme une manière de « soigner » son orientation. Il choisit le traitement, pour pouvoir continuer à travailler. Ce traitement lui fait subir des effets physiques pénibles.

Et il perd son habilitation de sécurité. Lui qui a contribué à sauver son pays ne peut plus travailler pour les services secrets. Il est considéré comme un risque. Nous sommes en pleine guerre froide, et les homosexuels sont soupçonnés de pouvoir être victimes de chantage par les espions soviétiques.

Deux ans plus tard, il meurt.

# La réparation

Il a fallu des décennies pour que la vérité soit connue. Dans les années 1970, le secret de Bletchley Park est en partie levé. On découvre peu à peu le rôle de Turing. Sa biographie, en 1983, le fait connaître du grand public.

@art g 3

En 2009, après une pétition signée par des dizaines de milliers de personnes, le Premier ministre britannique Gordon Brown présente des excuses publiques, au nom du gouvernement, pour la manière effroyable dont Turing a été traité. En 2013, la reine Élisabeth II lui accorde un pardon posthume. En 2017, une loi, surnommée loi Alan Turing, accorde le même pardon à des dizaines de milliers d'hommes condamnés pour les mêmes raisons. En 2021, son portrait apparaît sur le billet de cinquante livres, avec une phrase de lui sur ce qui n'est qu'un avant-goût de ce qui va venir.

Le plus grand prix d'informatique au monde, l'équivalent du prix Nobel pour cette discipline, s'appelle le prix Turing.

# Ce que Turing raconte

Voici ce que tu peux garder. D'abord, qu'une idée simple peut changer le monde. Un ruban, une tête de lecture, quelques règles. Turing a imaginé l'ordinateur avec un crayon, avant qu'il existe. Les grandes inventions commencent souvent par une question bien posée et un dessin sur une feuille.

@art g 4

Ensuite, que même les machines les plus puissantes ont des limites. Il y a des choses qu'aucun calcul ne résoudra jamais. Cela devrait nous rendre humbles, face aux machines comme face à nous-mêmes.

Et enfin, que les sociétés peuvent broyer ceux qui leur ont tout donné, simplement parce qu'ils sont différents. Turing n'a pas été condamné pour ce qu'il avait fait, mais pour ce qu'il était. Il a fallu plus de soixante ans pour réparer, symboliquement, cette injustice. Quand tu entends dire que certaines personnes devraient être punies ou cachées pour ce qu'elles sont, souviens-toi de l'homme qui a imaginé la machine que tu tiens dans ta main.
`,
};
export default book;
