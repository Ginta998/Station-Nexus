const book = {
  id: "pathologic", title: "Pathologic", sub: "Douze jours de peste", room: "lore", type: "recit", format: "vhs", cote: "LO-025", color: 8, emblem: "疫",
  about: "Une petite ville au bord de la steppe, une tour impossible, un peuple qui vénère un taureau de terre, et une peste qui sort du sol. Trois guérisseurs, douze jours, et une certitude : tu ne sauveras pas tout le monde. Le jeu russe le plus étrange et le plus exigeant qui soit, construit comme une pièce de théâtre.",
  links: [
    { label: "Pathologic (Ice-Pick Lodge, 2005), puis Pathologic Classic HD (2015)", note: "Le jeu original, en russe Мор. Утопия. Trois personnages jouables, trois versions de la même histoire." },
    { label: "Pathologic 2 (Ice-Pick Lodge, 2019)", note: "La refonte complète, centrée sur le Haruspice. Plus beau, plus dur, plus profond." },
    { label: "Nikolay Dybovskiy", note: "Le directeur du studio, auteur de l'univers. Ses textes sur le jeu valent la lecture." },
    { label: "Antonin Artaud, Le Théâtre et la Peste (1934)", note: "L'idée que le théâtre doit agir comme une peste : bouleverser, révéler. Pathologic semble l'avoir prise au mot." },
    { label: "Albert Camus, La Peste (1947)", note: "L'autre grande ville en quarantaine." },
  ],
  text: String.raw`
# Avant de commencer

Pathologic est un jeu qui veut te faire souffrir. Pas par méchanceté : par principe. Il a été conçu par un petit studio moscovite, Ice-Pick Lodge, comme une expérience de théâtre interactif. Tu as faim, tu as froid, tu manques de tout, le temps passe trop vite, et tu sais que tu n'auras jamais le temps de tout faire.

@art 4

C'est justement le sujet. Une épidémie. Une ville qui meurt. Et toi, qui dois choisir qui sauver.

Le jeu a eu deux vies : une première version en 2005, maladroite et fascinante, devenue culte en Russie puis ailleurs ; et une refonte en 2019, Pathologic 2, centrée sur l'un des trois personnages. Je te raconte le monde, qui est le même dans les deux.

@yt n2fAbqT5GWg | Pathologic 2, la bande-annonce de sortie (2019).


# Ceux qui l'ont fait

Pathologic est développé par Ice-Pick Lodge, un petit studio de Moscou, et sort en 2005. Son auteur et directeur est Nikolay Dybovskiy, qui a fondé le studio et en écrit les mondes. La version de 2015, Classic HD, a été retravaillée avec l'éditeur tinyBuild, qui édite aussi Pathologic 2 en 2019.

@art g 2

Le titre russe du jeu dit tout son programme : « Мор. Утопия », Mor. Utopia, c'est-à-dire « La Peste. L'Utopie ». Deux mots, deux mondes : la maladie qui monte du sol, et le rêve de verre qui défie la gravité. Tout le jeu se joue entre les deux. Le nom anglais, Pathologic, choisi pour l'exportation, garde la maladie et perd l'utopie.

Le studio revendique des influences théâtrales et littéraires plus que vidéoludiques. Il présente ses jeux comme des expériences, pas comme des divertissements.

# La ville

Quelque part dans un pays qui ressemble à la Russie du début du vingtième siècle, au bord d'une steppe infinie, il y a une petite ville sur une rivière, la Gorkhon. On l'appelle simplement la Ville.

@art 1 | La ville.

Elle est étrange. Elle a été construite, dit-on, sur le corps d'un être immense, enterré sous la steppe. Trois familles la gouvernent. Les Olgimsky, qui possèdent les abattoirs et l'industrie de la viande. Les Saburov, qui tiennent l'administration. Et les Kain, une famille de visionnaires et de mystiques, qui financent les projets les plus fous.

Le plus fou de tous se dresse au bord de la ville : le Polyèdre. Une tour de verre et de métal, en équilibre sur une pointe, qui défie toutes les lois de la physique. Elle a été construite par deux architectes géniaux, les frères Stamatin, à la demande des Kain. Personne ne sait vraiment à quoi elle sert. Des enfants y vivent, et refusent d'en sortir. Ils disent qu'à l'intérieur, on peut rêver tout ce qu'on veut.

# Le peuple de la steppe

Autour de la ville, dans la steppe, vit un autre peuple. Les Kin, des bergers, des bouchers, qui parlent une langue ancienne et vénèrent la Terre.

@art 5

Pour eux, la steppe est vivante. Sous la ville dort un taureau immense, Bos Turokh, le Taureau de la Terre, dont le sang coule dans les veines du sol. Les Kin ont leurs prêtres, leurs rites, leurs créatures : des hommes-vers qui creusent la terre et recueillent les herbes, des femmes qui dansent dans la steppe et qu'on appelle les Fiancées de l'herbe.

La ville moderne, avec sa tour et ses usines, s'est construite contre eux, sur eux. Les deux mondes se tolèrent mal.

# La peste

Un jour, une maladie apparaît. La Peste des sables. Elle vient du sol. Elle infecte des quartiers entiers en une nuit. Les malades se couvrent de plaies, crachent du sang, meurent en quelques jours. Les maisons infectées se reconnaissent de loin : leurs murs semblent suinter, une fumée rouge flotte au-dessus.

@art g 1 | La peste.

La ville est mise en quarantaine. Personne ne peut sortir. Les prix explosent. Le pain devient rare. Les gens se battent pour un morceau de viande. Les voleurs envahissent les rues la nuit. Les malades sont enfermés dans des bâtiments réquisitionnés, et le nombre de morts monte chaque jour.

# Survivre

Pathologic n'est pas un jeu où l'on sauve le monde en accomplissant des quêtes. C'est un jeu où l'on essaie de ne pas mourir de faim pendant qu'on essaie de sauver le monde.

Le personnage a faim. Il se fatigue. Il tombe malade. Il s'épuise à marcher d'un bout à l'autre de la ville, et la ville est grande, et les journées sont courtes. Il faut manger, dormir, se soigner, et chaque chose coûte. Le pain, la viande, les médicaments, les bandages : tout se paie, et les prix montent à mesure que la peste s'étend. Une miche de pain qui coûtait une somme modeste le premier jour devient hors de prix au huitième.

@art 6

Alors on fait des choix sordides. On fouille les poubelles. On troque des objets inutiles contre de la nourriture avec les enfants de la ville, qui font du commerce. On vend ce qu'on a de plus précieux. On renonce à aider quelqu'un parce qu'il faudrait lui donner le dernier remède qu'on gardait pour soi. On vole, parfois. Et la ville se souvient de ce qu'on fait : ta réputation monte ou s'effondre, et avec elle la confiance des habitants.

Beaucoup de joueurs détestent cela. Le jeu est épuisant, frustrant, impitoyable. Mais c'est précisément ce que Dybovskiy voulait faire ressentir : ce que c'est que de vivre dans une ville en quarantaine, quand tout manque, et que chaque geste de générosité se paie de sa propre survie. On ne joue pas un héros. On joue quelqu'un qui essaie de rester décent quand la décence devient un luxe.

# Les trois familles

La ville est tenue par trois familles, et chacune incarne une manière de gouverner.

Les Olgimsky possèdent les abattoirs, le bétail, la viande : la richesse matérielle de la ville, le pouvoir de ceux qui nourrissent. Les Saburov tiennent l'administration, l'ordre, la loi : le pouvoir de ceux qui commandent. Les Kain, enfin, sont la famille la plus mystérieuse, la plus ancienne, celle des visionnaires. Ce sont eux qui ont voulu le Polyèdre, eux qui rêvent d'une ville parfaite, d'une utopie qui s'élèverait au-dessus de la terre.

@art g 3

Pendant les douze jours de la peste, ces trois familles s'affrontent, s'allient, se trahissent. Chacune a ses secrets, ses intérêts, ses enfants. Et le joueur doit naviguer entre elles, obtenir leur aide, leur argent, leur protection, sans jamais savoir tout à fait ce qu'elles veulent vraiment.

À travers elles, le jeu dessine une ville entière, avec sa politique, ses rivalités, ses classes sociales. Ce n'est pas un décor pour une aventure : c'est une société, avec ses rapports de force, que la catastrophe met à nu.

# Les trois guérisseurs

Trois personnes arrivent, ou reviennent, au moment où tout commence. Chacune peut être jouée. Chacune voit la ville autrement.

@art g 3

**Le Bachelier**, Daniil Dankovsky. Un jeune médecin de la capitale, brillant, arrogant, rationaliste, qui dirige un laboratoire consacré à vaincre la mort. Il est venu voir Simon Kain, le patriarche de la famille Kain, un homme dont on dit qu'il ne vieillit pas. Il arrive le jour même où Simon meurt. Pour le Bachelier, la peste est une maladie, et la science la vaincra.

**Le Haruspice**, Artemy Burakh. Le fils du chirurgien de la ville, qui était aussi un guérisseur des Kin. Il revient après des années d'études, appelé par une lettre de son père, et trouve son père assassiné. On l'accuse. Il connaît la médecine de la steppe, les herbes, le sang, les lignes du corps. Pour lui, la ville est un corps, et la peste une blessure de la Terre.

**La Changeline** (The Changeling), Clara. Une jeune fille sortie de nulle part, sans passé, qui prétend pouvoir guérir par le toucher. On la dit sainte, ou sorcière. Peut-être les deux. Elle ne sait pas qui elle est, et la ville ne sait pas quoi faire d'elle.

# Douze jours

Le jeu dure douze jours. Chaque jour, des événements ont lieu, que tu y sois ou non. Chaque jour, des quartiers s'infectent. Chaque jour, tu as des tâches principales, et des gens à protéger : une poignée de personnes qui te sont liées, que le jeu appelle les Bound, et que tu dois garder en vie. Tu n'y arriveras pas pour tous.

@art 6

Il faut manger, dormir, échanger, voler parfois. Les remèdes sont rares. Les antibiotiques coûtent une fortune. Une seule panacée, un remède capable de tout guérir, peut être fabriquée, et en très petites quantités.

Et le temps ne s'arrête jamais. Si tu passes trop de temps sur une quête, une autre échoue. Quelqu'un meurt, et tu ne l'apprends que le lendemain.

!! CE QUE LE JEU APPREND :: Pathologic est une simulation de l'impuissance. Il ne te laisse jamais être le héros qui sauve tout le monde. Il te met dans la position d'un médecin pendant une épidémie : tu choisis qui vit, et tu portes ce choix.

# Le théâtre

Au centre de la ville, il y a un théâtre. Et le théâtre est partout.

@art 2 | Le théâtre.

Des personnages masqués, les Tragédiens, jouent des scènes dans les rues, qui commentent ce qui se passe. D'autres personnages, en masques d'oiseaux, les Exécuteurs, apparaissent pour accomplir des actes que personne d'autre ne veut faire. Le directeur du théâtre, Mark Immortell, s'adresse parfois directement à toi. Pas à ton personnage : à toi, le joueur.

Le jeu entier est construit comme une pièce. Tu es un acteur, qui doit jouer son rôle avant la fin de la représentation. Et à certains moments, le décor se déchire, et l'on voit les coulisses.

# Les enfants

Il y a une autre ville dans la Ville : celle des enfants. Ils ont leurs bandes, leurs territoires, leurs règles, leurs jeux, et ils jouent même à la peste pendant que les adultes en meurent. Dans Pathologic 2, le Haruspice croise souvent Notkin, le petit chef d'une bande, qui devient son allié et son messager. Les enfants des grandes familles, eux, ont pris possession du Polyèdre : c'est leur royaume, la seule chose de la ville qui leur appartienne vraiment.

@art g 6

Le jeu prend ces enfants très au sérieux. Ils savent des choses que les adultes ignorent. Ils voient la ville comme un terrain de jeu, et c'est peut-être la vision la plus juste de toutes, puisque la fin secrète laisse entendre que le monde entier est un jeu d'enfants.

# Ceux qui arrivent

Au milieu de la quarantaine, les autorités envoient leurs représentants. Une Inquisitrice, Aglaya Lilich, chargée de juger qui est responsable de l'épidémie, et qui a ses propres plans. Puis un général, Block, avec une armée et des canons.

@art g 4

Le pouvoir central a une solution simple pour une ville infectée : la raser. Les canons sont pointés.

# La fin

À la fin, le destin de la ville se joue sur un choix, et le choix porte sur le Polyèdre.

@art 7

Selon le Haruspice, la ville et la tour blessent la Terre. La peste vient de là. Pour sauver les gens, il faut abattre le Polyèdre et rendre à la steppe ce qu'on lui a pris. Mais c'est détruire le rêve, la seule chose miraculeuse que la ville ait bâtie.

Selon le Bachelier, il faut sauver le Polyèdre, l'utopie, quitte à sacrifier une partie de la ville. Le progrès contre la tradition. La tour contre la terre.

Il existe d'autres issues. Laisser les canons faire leur travail. Ou découvrir, dans une fin secrète, que toute cette ville, ses familles, sa tour, sa peste, n'est peut-être que le jeu d'enfants qui ont construit le monde avec leurs jouets.

# Les traductions et la légende

L'histoire de Pathologic hors de Russie est presque aussi étrange que le jeu lui-même.

Quand il sort en 2005, il est traduit en anglais de manière désastreuse. Les phrases sont maladroites, parfois incompréhensibles, les dialogues déjà obscurs en russe deviennent de véritables énigmes. Le jeu est techniquement fragile, visuellement daté dès sa sortie. Il passe presque inaperçu à l'étranger.

@art 7

Et pourtant, il ne disparaît pas. Quelques joueurs s'y accrochent, en parlent, écrivent sur lui. Des critiques publient de longues analyses qui le présentent comme une des œuvres les plus singulières du jeu vidéo. Une petite communauté se forme autour de ce jeu impossible, qui ne ressemble à rien et que presque personne n'a terminé.

En 2015, une version retravaillée, Pathologic Classic HD, offre enfin une traduction digne de ce nom. Puis Ice-Pick Lodge se lance dans une refonte complète, financée par les joueurs, qui deviendra Pathologic 2. Le jeu maudit est devenu un jeu culte, puis une série.

C'est une belle histoire pour tous ceux qui créent des œuvres exigeantes. Pathologic n'a pas trouvé son public tout de suite. Il l'a trouvé lentement, par le bouche-à-oreille, par la passion de quelques-uns. Une œuvre singulière peut mettre des années à être comprise. Mais si elle est assez forte, elle finit par l'être.

# Le rêve de Dybovskiy

Nikolay Dybovskiy a une manière très particulière de parler de ses jeux. Il ne les décrit pas comme des produits, mais comme des expériences, presque des épreuves. Il a défendu l'idée que le jeu vidéo peut être un art à part entière, au même titre que le théâtre ou la littérature, et qu'il a le droit d'être difficile, inconfortable, déplaisant même, si c'est ce que l'œuvre exige.

@art g 4

Cette vision traverse tout Pathologic. Le jeu refuse la plupart des conforts habituels. Il ne te guide pas. Il ne te félicite pas. Il ne te laisse pas tout faire. Il t'impose un temps limité, des ressources rares, des choix douloureux, et il assume que tu échoueras. C'est une forme de respect : il te traite comme un spectateur adulte, capable de supporter une œuvre qui ne cherche pas à te plaire.

On peut trouver cette posture prétentieuse. On peut aussi y voir une des propositions les plus radicales et les plus cohérentes de l'histoire du jeu vidéo. Pathologic est un jeu qui croit profondément à ce qu'il fait, et cette conviction se sent à chaque minute.

# Pathologic 2

En 2019, Ice-Pick Lodge a refait le jeu de fond en comble, en se concentrant d'abord sur le Haruspice. Le résultat est plus beau, plus cohérent, et encore plus dur. Le temps est plus serré, la faim plus pressante, les choix plus douloureux. Le jeu est conscient de sa propre difficulté : il te permet de la régler, mais te prévient que ce n'est pas comme ça qu'il est censé être joué.

@art 3 | Pathologic 2.

Les autres personnages devaient suivre dans d'autres jeux. Le studio a toujours eu des moyens modestes, et le projet a avancé lentement : il a fallu près de sept ans pour que le Bachelier ait le sien.

# Pathologic 3

La promesse d'un jeu par guérisseur a fini par être tenue, au moins pour le deuxième. Pathologic 3, consacré au Bachelier, Daniil Dankovsky, est sorti le 9 janvier 2026 sur ordinateur et sur PlayStation 5, puis sur Xbox deux semaines plus tard. Un prologue gratuit, Quarantine, l'avait précédé en 2025.

@art 8

On y retrouve la même ville, la même steppe, la même peste et les mêmes douze jours, mais vus par l'homme de la capitale, celui qui cherche le secret de l'immortalité et qui découvre une ville où la mort a pris le pouvoir. Le jeu ajoute une idée qui lui est propre : revenir à certains moments du passé pour changer une décision. Chez Ice-Pick Lodge, on se doute que ce pouvoir a un prix. Le jeu a divisé et fasciné, comme les deux premiers. Certains joueurs l'ont trouvé plus accessible, d'autres plus déroutant. Tous ont reconnu la patte du studio.

Le Bachelier et le Haruspice ont maintenant chacun leur jeu. Ensemble, ils racontent la même catastrophe depuis deux rives : la science contre la terre, le progrès contre la tradition, la capitale contre la steppe. Aucun des deux n'a tout à fait raison.

# L'Abattoir et le Polyèdre

Deux bâtiments dominent la ville, et ils racontent à eux seuls toute la tension du jeu.

Le premier est l'Abattoir. Un immense complexe de briques, au bord de la steppe, où l'on tue les taureaux. Pour les habitants de la ville, c'est une usine, la source de leur richesse. Pour le peuple de la steppe, c'est autre chose : un lieu sacré, presque un temple, où le sang des bêtes nourrit la Terre. Les ouvriers de l'Abattoir, les bouchers, vivent selon des règles anciennes que les gens de la ville ne comprennent pas. Au cœur du complexe, il y a des galeries souterraines, une sorte de ventre, où l'on dit que la Terre elle-même respire.

@art 4

Le second est le Polyèdre. Une tour impossible, faite d'escaliers et de facettes, qui se tient en équilibre sur une seule pointe au-dessus du sol, comme une toupie figée. Elle a été construite par deux frères architectes venus de la capitale, les Stamatine, Piotr et Andreï, à la demande de la famille Kain. Les enfants de la ville y montent et y vivent comme dans un château de rêve. Les adultes n'y entrent presque jamais. Pour les uns, c'est un miracle, la preuve que l'esprit humain peut défier les lois de la nature. Pour les autres, c'est une blessure plantée dans la chair de la Terre.

Entre l'Abattoir et le Polyèdre, il y a tout le conflit de Pathologic : la Terre et le ciel, le sang et l'utopie, l'ancien et le nouveau. Le titre russe du jeu, d'ailleurs, est double : Mor, qui veut dire « la peste », et Outopia, l'utopie. La ville est un rêve d'ingénieurs posé sur une terre qui ne l'a pas demandé.

# Les herbes et les fiancées

Dans la steppe, autour de la ville, poussent des herbes. Elles ont des noms étranges, que le jeu ne traduit qu'à moitié. La plus importante, la twyre, ne pousse que dans certaines conditions et sert à préparer des teintures, des remèdes, des potions. Le Haruspice les ramasse, les mélange, les distille. Toute la médecine de la steppe passe par elles.

@art g 5

Et la nuit, dans les herbes hautes, on aperçoit des silhouettes de femmes qui dansent. On les appelle les fiancées des herbes. Elles semblent faire pousser les plantes par leur danse, ou leur parler. Elles ne répondent presque jamais aux étrangers. Elles appartiennent au monde de la steppe, comme les Odonghs, des êtres à la peau grise, à la fois hommes et racines, qui vivent près de l'Abattoir et servent ceux qui connaissent les anciennes lignes.

Le jeu ne t'explique jamais vraiment qui ils sont. Il te laisse les croiser, les écouter, deviner. C'est une manière de te mettre à la place du Bachelier, l'homme de science, qui ne comprend rien à ce monde-là, ou de te faire sentir que même le Haruspice, qui en vient, a perdu une partie de ses clés en partant étudier.

# Ceux qu'on doit sauver

Chaque guérisseur a, dans la ville, une poignée de personnes qui comptent plus que les autres. Le jeu les appelle des proches, des liés, selon les traductions. Ce sont des amis, des alliés, des enfants, des notables. Chacun a son histoire, ses secrets, son rôle dans le dénouement.

@art 7

Et chaque jour, l'un d'eux peut tomber malade. S'il n'est pas soigné à temps, il meurt. Définitivement. Le jeu ne te laisse pas recommencer la journée pour réparer ton erreur, du moins pas sans tricher avec ta propre sauvegarde. Il te prévient, il te demande de vivre avec.

Or les remèdes sont rares. L'antibiotique qui pourrait sauver un enfant pourrait aussi sauver un adulte important pour la fin. Le vaccin, la panacée, n'existe d'abord qu'en quelques doses. Tu ne peux pas sauver tout le monde. Tu dois choisir. Et le jeu te fait payer chaque choix, non par une punition spectaculaire, mais par un silence : une maison vide, un personnage qui n'est plus là pour te parler le lendemain.

C'est peut-être le cœur du jeu. Pas la peste elle-même, mais ce qu'elle t'oblige à faire : trier les vies.

# L'Inquisitrice et le Général

Au bout de quelques jours, la capitale réagit. Deux personnages arrivent en ville, envoyés par le pouvoir central. Une Inquisitrice, Aglaïa Lilitch, chargée d'enquêter, de juger, et de trouver les responsables de la catastrophe. Puis un militaire, le général Block, à la tête de troupes, qui encercle la ville.

@art g 6

Leur arrivée change l'atmosphère. Jusque-là, la ville était livrée à elle-même, à ses familles rivales, à ses rumeurs. Désormais, il y a un regard extérieur, une autorité qui peut tout décider. L'Inquisitrice interroge, soupçonne, manipule. Le général, lui, prépare une solution radicale : si la peste ne peut pas être vaincue, il faudra peut-être détruire la ville pour l'empêcher de s'étendre.

Ces deux figures posent la question politique du jeu. Face à une épidémie, qui décide ? Les médecins, les familles qui ont fondé la ville, les gens de la steppe, ou l'État venu de loin, avec ses canons ? Pathologic ne donne pas de réponse simple. Il te place au milieu, et c'est à toi, à la fin, de faire pencher la balance.

# Le temps comme ennemi

Pathologic a une règle que presque aucun autre jeu de son époque n'osait appliquer : le temps passe, que tu agisses ou non. Chaque journée a ses événements, ses rendez-vous, ses quêtes. Si tu n'es pas au bon endroit au bon moment, la quête disparaît. Tu ne sauras jamais ce qui se serait passé.

@art 8

Il est impossible de tout faire en une seule partie. Impossible. Tu manqueras des conversations, des révélations, des personnages. La ville continue de vivre sans toi. Les rumeurs circulent, les quartiers tombent malades, les prix montent, les cadavres s'entassent. Le jeu te le rappelle chaque matin, quand tu te réveilles et que la carte montre les nouveaux quartiers infectés.

C'est une décision de conception audacieuse. Elle frustre les joueurs habitués à explorer tranquillement, à tout cocher. Mais elle donne au jeu une tension unique, et une vérité : dans une crise, on ne peut pas être partout. On fait ce qu'on peut, avec le temps qu'on a, et on vit avec ce qu'on a manqué.

# Jouer la peste aujourd'hui

On a souvent rapproché Pathologic de la pandémie de Covid-19, qui a frappé le monde à partir de 2020, quelques mois après la sortie de Pathologic 2. Les rues vides, la peur de la contagion, les rumeurs, les remèdes miracles, les prix qui flambent, les soignants épuisés, les autorités qui hésitent entre plusieurs stratégies, la colère contre ceux qui imposent la quarantaine : beaucoup de joueurs ont eu l'impression étrange de revivre dans la réalité ce que le jeu leur avait fait éprouver.

@art g 1

Ce n'est pas que le jeu ait prédit quoi que ce soit. Les épidémies se ressemblent à travers les siècles, et les auteurs de Pathologic connaissaient bien les grandes pestes de l'histoire et leurs récits, de la peste noire au roman d'Albert Camus. Mais le jeu avait compris une chose que peu d'œuvres montrent : une épidémie n'est pas seulement une maladie. C'est un révélateur. Elle montre ce qu'une société a dans le ventre, ses solidarités et ses égoïsmes, ses croyances et ses peurs, la manière dont elle traite les plus faibles.

# Une ville à écouter

Pathologic est un jeu où l'on parle énormément. Les dialogues sont longs, étranges, souvent poétiques, parfois incompréhensibles. Les personnages ne répondent pas toujours à tes questions. Ils parlent par images, par allusions, par paraboles. Un enfant te propose un échange en te parlant comme un vieux sage. Un notable se lance dans un monologue sur la nature de la ville. Une femme de la steppe te répond par une énigme.

@art g 2

Cette écriture déroute. Elle vient en partie du théâtre russe, où les personnages parlent souvent à côté les uns des autres, chacun enfermé dans ses propres pensées. Elle vient aussi de la volonté de Dybovskiy de ne pas tout expliquer, de laisser le joueur dans l'incertitude, comme les habitants eux-mêmes, qui ne comprennent pas ce qui leur arrive.

Pour l'apprécier, il faut changer de rythme. Lire lentement, accepter de ne pas tout saisir, revenir parler aux mêmes personnes le lendemain, quand la situation a changé. Peu à peu, les pièces s'assemblent. La ville devient un organisme dont tu connais les organes, les humeurs, les maladies. Et tu te surprends à t'attacher à des personnages qui, au début, te semblaient incompréhensibles.

# Comment l'aborder

Si tu veux essayer Pathologic, voici quelques conseils. Commence par Pathologic 2, plus accessible, plus beau, mieux traduit. Joue le Haruspice, qui connaît la ville et la steppe : c'est le meilleur guide pour entrer dans ce monde. Accepte de rater des choses : c'est voulu. Ne cherche pas à tout optimiser dès la première partie. Laisse-toi porter par la journée, par ce que la ville te demande, par ce que tu as envie de faire.

@art 5

Et si tu trouves le jeu trop dur, n'aie pas honte de régler la difficulté. Les créateurs ont prévu cette option, en te prévenant que le jeu est pensé pour être éprouvant, mais en te laissant libre. L'important, c'est d'aller jusqu'au bout des douze jours, pour voir la ville finir, d'une manière ou d'une autre. Et peut-être, ensuite, de recommencer avec un autre regard.

# Ce que tu peux en prendre

Pathologic t'apprend qu'un jeu peut faire de l'inconfort une forme d'art. Le manque, la fatigue, l'injustice du temps ne sont pas des défauts : ce sont le sujet. Le joueur ressent ce que vivent les personnages.

@art g 5

Il t'apprend aussi à raconter une même histoire depuis plusieurs regards. Le Bachelier, le Haruspice, la Changeline ne voient pas la même ville. Chacun a raison, à sa façon, et chacun ignore ce que voient les autres.

Et il pose une question vieille comme les épidémies : que vaut une communauté, quand il faut choisir entre ses membres ? La ville survivra peut-être. Pas tout le monde. Le jeu te demande de vivre avec ça, et de jouer quand même ton rôle jusqu'à la fin de la pièce.
`,
};
export default book;
