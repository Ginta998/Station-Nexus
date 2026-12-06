const book = {
  id: "platon", title: "Platon", sub: "La caverne et après", room: "philo", type: "apprentissage", cote: "PH-006", color: 45, emblem: "△",
  about: "Des prisonniers enchaînés au fond d'une caverne, qui prennent des ombres pour la réalité. Tout le monde connaît l'image. Peu de gens savent ce qu'elle veut dire, d'où elle vient, et pourquoi elle hante encore le cinéma, des salles obscures à Matrix. On reprend Platon depuis le début : Socrate, le dialogue, les Idées, la caverne, et ce qui arrive à celui qui en sort.",
  links: [
    { label: "La République, livre VII", note: "L'allégorie de la caverne. Quelques pages, à lire en entier." },
    { label: "Apologie de Socrate", note: "Le procès et la défense de Socrate. Le texte le plus simple pour commencer." },
    { label: "Le Banquet", note: "Une soirée entre amis, où chacun fait l'éloge de l'amour." },
    { label: "Phédon", note: "Les dernières heures de Socrate, et la ciguë." },
    { label: "Platon sur Wikisource", url: "https://fr.wikisource.org/wiki/Auteur:Platon" },
  ],
  pics: ["commons:Plato Silanion", "commons:The School of Athens", "commons:The Death of Socrates David", "commons:Acropolis Athens"],
  text: String.raw`
# Avant de commencer

Tu es assis dans une salle de cinéma. Les lumières s'éteignent. Derrière toi, au fond, un projecteur s'allume. Devant toi, sur un grand mur blanc, des images bougent. Pendant deux heures, tu ris, tu as peur, tu pleures pour des gens qui n'existent pas. Ce sont des ombres et de la lumière. Et tu y crois.

@art g 2

Il y a deux mille quatre cents ans, à Athènes, un philosophe a décrit exactement cette scène. Sans projecteur, sans pellicule : avec un feu, une caverne, et des prisonniers. Il s'appelait Platon. Et il posait une question qui n'a jamais cessé de nous poursuivre : et si toute notre vie ressemblait à ce cinéma ? Et si ce que nous prenons pour la réalité n'était que des ombres ?

On va prendre le chemin dans l'ordre. D'abord l'homme qui a tout déclenché, Socrate. Puis Platon et sa manière d'écrire. Puis ses grandes idées. Puis la caverne, en détail. Et enfin la question la plus dure : que faire, une fois qu'on est sorti ?

!! COMMENT LIRE CE LIVRE :: Chaque chapitre pose une idée et finit par un encadré. Tu n'as besoin de rien savoir de la Grèce antique. Juste d'un peu de patience, et de l'envie de douter.

# Le maître qui n'écrivait pas

Pour comprendre Platon, il faut d'abord rencontrer Socrate. Un homme laid, au nez écrasé, aux yeux globuleux, pieds nus été comme hiver, qui passait ses journées sur la place publique d'Athènes, l'agora, à poser des questions aux passants. Il n'a jamais rien écrit. Tout ce que nous savons de lui vient de ses élèves, et surtout de Platon.

@art g 1

Socrate avait une méthode étrange. Il disait qu'il ne savait rien. Il allait voir ceux qui étaient réputés savants : un général, un politicien, un poète, un artisan. Il leur demandait : qu'est-ce que le courage ? Qu'est-ce que la justice ? Qu'est-ce que le beau ? L'autre répondait avec assurance. Socrate posait une deuxième question. Puis une troisième. Et peu à peu, l'autre se contredisait, s'embrouillait, finissait par avouer qu'il ne savait pas vraiment.

C'était exaspérant. Mais c'était le but. Socrate pensait qu'on ne peut pas apprendre tant qu'on croit savoir. Il fallait d'abord vider la tête des fausses certitudes. Il se comparait à sa mère, qui était sage-femme : lui aussi faisait accoucher, mais les esprits. Il ne donnait pas la vérité. Il aidait l'autre à la trouver en lui.

!! À RETENIR :: Socrate ne transmet pas un savoir, il fait douter. Savoir qu'on ne sait pas, c'est le premier pas. La philosophie commence par une question, pas par une réponse.

# La ciguë

En 399 avant notre ère, Socrate a soixante-dix ans. Trois citoyens l'accusent devant le tribunal populaire d'Athènes : il corromprait la jeunesse et ne reconnaîtrait pas les dieux de la cité. Au fond, on lui reproche d'avoir humilié trop de gens importants, et d'avoir eu parmi ses élèves des hommes qui ont trahi Athènes.

@art g 3

Socrate se défend, sans supplier, sans faire pleurer les juges avec ses enfants, comme c'était l'usage. Il explique qu'il a passé sa vie à servir la cité en la réveillant, comme un taon pique un cheval paresseux. Il est condamné à mort, à une courte majorité. Ses amis organisent son évasion. Il refuse. Il a toujours obéi aux lois d'Athènes, il ne va pas les trahir maintenant.

Le jour venu, entouré de ses disciples, il boit la ciguë, un poison qui paralyse lentement le corps, depuis les pieds jusqu'au cœur. Il parle jusqu'au bout de l'âme et de la mort. Le peintre Jacques-Louis David a représenté la scène en 1787 : Socrate, torse nu, le doigt levé, tendant la main vers la coupe, au milieu de ses amis effondrés.

Platon avait vingt-huit ans. Il n'était pas présent ce jour-là : il était malade, dit-il. Il ne s'en est jamais remis. Toute son œuvre est une réponse à cette injustice. Comment une cité peut-elle tuer l'homme le plus juste qu'elle ait connu ? Il faut qu'elle soit malade. Il faut la soigner.

!! À RETENIR :: La mort de Socrate est le point de départ de Platon. Sa philosophie est d'abord politique : comprendre pourquoi la cité a tué le juste, et imaginer une cité où cela n'arriverait pas.

# Écrire des dialogues

Platon, de son vrai nom Aristoclès, était un jeune aristocrate athénien. On dit que son surnom venait de la largeur de ses épaules, ou de son front : en grec, platos veut dire « large ». Il voulait faire de la politique. Après la mort de Socrate, il a voyagé, en Égypte peut-être, en Italie du Sud, en Sicile. Puis il est revenu à Athènes et il a fondé une école, dans un jardin consacré au héros Akadémos. On l'a appelée l'Académie. Elle a duré près de neuf siècles.

@art g 2

Platon a écrit des dizaines d'œuvres. Et presque toutes ont une forme surprenante : ce sont des dialogues. Des scènes de théâtre, avec des personnages, des lieux, des disputes, des blagues. Le personnage principal, presque toujours, c'est Socrate. Platon ne parle jamais en son nom. Il fait parler son maître mort.

Pourquoi ? Parce que pour Platon, la pensée n'est pas un monologue. Elle est une conversation. On pense mieux à deux qu'à un. Et parce qu'un dialogue oblige le lecteur à participer : à suivre les arguments, à juger qui a raison, à se demander ce qu'il aurait répondu. Si tu as déjà écrit un scénario, tu sais qu'une idée passe mieux par une dispute entre deux personnages que par un discours.

!! À RETENIR :: Platon écrit des dialogues, comme des pièces de théâtre, où Socrate est le héros. Penser, pour lui, c'est discuter. Le lecteur est invité dans la conversation.

# Le monde des Idées

Voici l'idée la plus célèbre de Platon, et la plus déroutante. Regarde autour de toi. Des chaises, des arbres, des gens, des cercles dessinés à la craie. Toutes ces choses changent, s'abîment, naissent et meurent. Aucune n'est parfaite. Aucun cercle dessiné n'est parfaitement rond. Aucun acte humain n'est parfaitement juste.

@art 1

Et pourtant, tu sais ce qu'est un cercle parfait. Tu ne l'as jamais vu, mais tu le comprends. Quand tu dis « ce cercle n'est pas tout à fait rond », tu le compares à quelque chose. À quoi ? Au cercle parfait, que tu as en tête. Quand tu dis « cette décision est injuste », tu la compares à la justice elle-même, que tu n'as jamais rencontrée en personne.

Platon en tire une conclusion vertigineuse. Il existe deux mondes. Le monde sensible, celui que nous voyons, touchons, entendons, qui change sans cesse. Et le monde intelligible, celui des Idées, ou des Formes : le Cercle en soi, le Beau en soi, la Justice en soi. Parfaites, éternelles, immobiles. Les choses de notre monde ne sont que des copies imparfaites de ces modèles. Et au sommet de toutes les Idées, il y a celle qui les éclaire toutes : l'Idée du Bien.

!! À RETENIR :: Pour Platon, les choses que nous voyons sont des copies imparfaites de modèles parfaits, les Idées. On ne les voit pas avec les yeux, on les saisit avec l'intelligence. La plus haute est l'Idée du Bien.

# La caverne, plan par plan

Dans La République, son grand livre sur la cité juste, Platon fait raconter à Socrate une histoire. Prends-la comme un scénario. On va la découper plan par plan.

@art g 4

Plan un. Une caverne souterraine. Au fond, des hommes enchaînés depuis leur enfance, par les jambes et par le cou. Ils ne peuvent pas bouger la tête. Ils ne voient qu'une chose : le mur devant eux.

Plan deux. Derrière eux, plus haut, un feu brûle. Entre le feu et les prisonniers, il y a une route, et un petit muret, comme celui des montreurs de marionnettes. Des gens passent sur cette route en portant des objets au-dessus du muret : des statues d'hommes, d'animaux, des outils.

Plan trois. Le feu projette l'ombre de ces objets sur le mur du fond. Les prisonniers ne voient que ces ombres. Quand les porteurs parlent, l'écho rebondit sur le mur, et les prisonniers croient que ce sont les ombres qui parlent.

Plan quatre. Pour eux, ces ombres sont la seule réalité. Ils n'ont jamais rien vu d'autre. Ils se font même des concours : qui reconnaîtra le premier l'ombre qui passe, qui devinera la suivante. Les plus habiles sont honorés.

C'est un cinéma, au sens propre. Le feu est le projecteur, les objets sont la pellicule, le mur est l'écran. Et les spectateurs ne savent pas qu'ils sont au cinéma.

!! À RETENIR :: Les prisonniers prennent les ombres pour la réalité parce qu'ils n'ont jamais rien vu d'autre. Ce n'est pas de la bêtise : c'est l'habitude. La caverne, c'est l'état ordinaire de l'humanité.

# La sortie

Maintenant, imagine qu'on détache un prisonnier. Qu'on le force à se lever, à se retourner, à regarder le feu. Que se passe-t-il ? Il a mal aux yeux. La lumière l'éblouit. Il ne comprend pas ce qu'il voit. Si on lui dit que ces objets sont plus réels que les ombres, il ne le croit pas. Il voudrait retourner à sa place, à ses ombres familières.

@art g 3

Et si on le traîne de force, par la pente rude et escarpée, jusqu'à la sortie de la caverne, à l'air libre, en plein soleil ? Il est aveuglé. Il ne voit rien. Il faut qu'il s'habitue, peu à peu. D'abord, il regarde les ombres des arbres sur le sol. Puis les reflets dans l'eau. Puis les choses elles-mêmes. La nuit, la lune et les étoiles. Et enfin, un jour, le soleil lui-même, qui éclaire tout et fait tout vivre.

Chaque étape correspond à un degré du savoir. Les ombres, c'est l'opinion, ce qu'on croit sans réfléchir. Les objets, ce sont les choses sensibles. Le monde extérieur, ce sont les Idées. Et le soleil, c'est l'Idée du Bien, qui rend tout le reste visible et compréhensible.

Remarque deux choses. D'abord, la sortie fait mal. Apprendre, vraiment, ce n'est pas agréable : c'est être ébloui, perdre ses repères, quitter ce qui nous rassurait. Ensuite, elle est progressive. On ne passe pas des ombres au soleil d'un coup. Il faut des étapes, du temps, un guide.

!! À RETENIR :: Sortir de la caverne, c'est apprendre. Cela fait mal, cela prend du temps, et on avance par étapes, des ombres jusqu'au soleil. Le soleil représente l'Idée du Bien.

# Le retour

C'est la partie de l'histoire qu'on oublie toujours. Et c'est peut-être la plus importante. Le prisonnier libéré, une fois qu'il a vu le soleil, se souvient de ses anciens compagnons. Il a pitié d'eux. Il redescend dans la caverne pour les délivrer.

@art g 1

Et là, tout se passe mal. Ses yeux, habitués à la lumière, ne voient plus rien dans l'obscurité. Il trébuche. Il ne sait plus jouer au jeu des ombres. Les autres se moquent de lui : tu vois bien, il est monté là-haut et il en revient les yeux abîmés. Ça ne vaut pas la peine de sortir. Et s'il insiste, s'il essaie de les détacher et de les emmener vers la lumière, que feraient-ils ? Platon répond : s'ils pouvaient l'attraper, ils le tueraient.

Tu as reconnu Socrate. L'homme qui est sorti, qui a vu, qui est revenu dans la cité pour réveiller les autres, et que la cité a mis à mort. L'allégorie de la caverne est aussi un hommage à son maître.

!! À RETENIR :: Celui qui a vu la lumière doit redescendre aider les autres, même s'il risque leur colère. Pour Platon, le savoir n'est pas un trésor à garder pour soi : il oblige.

# Le philosophe-roi

Que faire de tout cela ? Platon tire une conclusion politique audacieuse. Puisque les citoyens ordinaires vivent dans les ombres, ce ne sont pas eux qui devraient gouverner. Ce sont ceux qui sont sortis de la caverne : les philosophes. Tant que les philosophes ne seront pas rois, ou que les rois ne seront pas philosophes, dit-il en substance, les malheurs des cités ne cesseront pas.

@art g 4

Mais attention : le philosophe ne veut pas gouverner. Il préférerait rester dehors, au soleil, à contempler les Idées. Il faut l'obliger à redescendre. Et c'est justement parce qu'il ne désire pas le pouvoir qu'il est le plus digne de l'exercer.

Platon a essayé de mettre ses idées en pratique. Il est allé trois fois en Sicile, à Syracuse, conseiller les tyrans de la ville. Ce fut un désastre. Il a été vendu comme esclave, selon une tradition, puis racheté par un ami. La politique réelle résistait à la philosophie.

Il faut le dire honnêtement : la cité idéale de Platon fait peur. Elle est gouvernée par une élite, elle contrôle les arts, elle chasse les poètes qui racontent de mauvaises histoires, elle organise les mariages. Au XXe siècle, le philosophe Karl Popper a accusé Platon d'avoir inventé le modèle des sociétés totalitaires. D'autres le défendent. Le débat dure encore.

!! À RETENIR :: Platon veut que les sages gouvernent. Mais sa cité idéale est autoritaire, et elle a été vivement critiquée. On peut admirer la caverne sans adopter sa politique.

# Les poètes chassés

Il y a une chose qui va te surprendre, toi qui fais des images. Platon, l'homme qui a inventé la plus belle métaphore du cinéma, se méfiait profondément des artistes. Dans sa cité idéale, il voulait chasser les poètes, ou du moins les surveiller de très près.

@art 2

Pourquoi ? Pense à la caverne. Le monde sensible est déjà une copie des Idées. Et un peintre qui peint un lit, que fait-il ? Il copie le lit de l'artisan, qui est lui-même une copie de l'Idée du lit. L'art est une copie de copie, à deux degrés de la vérité. Pire : il touche les émotions plutôt que la raison. Il fait pleurer sur des malheurs inventés. Il fabrique des ombres. L'artiste, c'est le montreur de marionnettes de la caverne.

Le paradoxe, c'est que Platon était lui-même un immense artiste. Ses dialogues sont des chefs-d'œuvre littéraires, pleins de personnages, d'humour, de mythes inventés. La caverne elle-même est une image, une fiction. Il a utilisé le pouvoir des histoires pour dénoncer le pouvoir des histoires.

!! À TOI :: Pense à un film qui t'a fait voir le monde autrement. Était-il une ombre de plus sur le mur, ou une manière de te retourner vers la lumière ? Platon n'avait pas prévu qu'une image puisse aussi faire sortir de la caverne.

# Les cavernes d'aujourd'hui

La caverne n'a jamais été autant filmée. Dans Matrix, en 1999, l'humanité vit dans une simulation, et Neo, en avalant la pilule rouge, se réveille dans le monde réel, ébloui, les muscles atrophiés. C'est exactement le prisonnier détaché. Dans The Truman Show, la même année, un homme découvre que toute sa vie se déroule dans un décor de télévision, et finit par toucher du doigt le mur peint du ciel.

@art g 2

Et toi, quelles sont tes ombres ? Les écrans, les fils d'actualité, les algorithmes qui te montrent ce que tu aimes déjà, les opinions qu'on répète sans les avoir examinées. Platon ne dit pas que le monde est faux. Il dit que nous prenons souvent pour la vérité ce qui n'en est que le reflet, par habitude, par confort, par peur de l'éblouissement.

Sortir de la caverne, aujourd'hui, ce n'est pas forcément devenir philosophe. C'est poser une question de plus. C'est faire comme Socrate sur l'agora : demander « qu'est-ce que c'est, vraiment ? », et ne pas se contenter de la première réponse.

!! À RETENIR :: Matrix, The Truman Show : la caverne est partout dans le cinéma. Nos ombres modernes sont les écrans et les opinions toutes faites. Sortir, c'est d'abord apprendre à questionner.

# Après la caverne

Platon est mort vers 348 avant notre ère, à plus de quatre-vingts ans, à Athènes. On raconte qu'il est mort en écrivant, ou au cours d'un banquet de mariage. Son meilleur élève, Aristote, qui avait passé vingt ans à l'Académie, a pris un autre chemin : il pensait que les Idées n'étaient pas dans un autre monde, mais dans les choses elles-mêmes. Sur la grande fresque de Raphaël, L'École d'Athènes, on les voit tous les deux au centre : Platon lève le doigt vers le ciel, Aristote tend la main vers la terre.

@art g 3

Un philosophe anglais du XXe siècle, Alfred North Whitehead, a écrit que toute la philosophie européenne n'était qu'une série de notes en bas de page de l'œuvre de Platon. C'est exagéré. Mais à peine.

Voici ce que tu peux garder. Douter de ce que tu crois savoir, comme Socrate. Penser en dialogue, avec les autres. Chercher ce qui se cache derrière les apparences. Accepter que comprendre fasse mal aux yeux au début. Et, une fois que tu as vu un peu de lumière, redescendre la partager, même si on se moque de toi. La caverne n'est pas une prison définitive. C'est un point de départ. Et la sortie commence toujours par le même geste : tourner la tête.
`,
};
export default book;
