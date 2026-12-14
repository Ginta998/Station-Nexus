const book = {
  id: "la-relativite", title: "La relativité", sub: "Le temps n'est pas le même pour tous", room: "sciences", type: "apprentissage", cote: "SC-006", color: 205, emblem: "⏱",
  about: "Un employé du bureau des brevets de Berne, vingt-six ans, se demande à quoi ressemblerait le monde s'il chevauchait un rayon de lumière. Sa réponse va renverser trois siècles de physique : le temps ralentit quand on va vite, l'espace se contracte, la masse est de l'énergie, et la gravité est une courbure de l'espace-temps. On apprend la relativité d'Einstein pas à pas, avec des trains, des horloges, des jumeaux et un trampoline.",
  links: [
    { label: "Albert Einstein, La Relativité (1916)", note: "Einstein lui-même explique sa théorie au grand public. Plus clair qu'on ne croit." },
    { label: "Interstellar, de Christopher Nolan (2014)", note: "Le temps qui ralentit près d'un trou noir, avec l'aide du physicien Kip Thorne." },
    { label: "Carlo Rovelli, Sept brèves leçons de physique (2014)", note: "Un petit livre lumineux, qui commence par la relativité générale." },
    { label: "Le GPS de ton téléphone", note: "Il ne marcherait pas sans les corrections de la relativité." },
  ],
  pics: ["commons:Albert Einstein 1921", "commons:Bern Zytglogge", "commons:Spacetime curvature", "commons:Solar eclipse 1919"],
  text: String.raw`
# Avant de commencer

Tu as sans doute déjà vécu ça. Tu es dans un train arrêté en gare. Le train d'à côté démarre. Et pendant une seconde, tu crois que c'est le tien qui avance. Tu ne sens rien, pas de secousse. Tu vois seulement l'autre train glisser. Qui bouge, toi ou lui ? Sans regarder le quai, tu ne peux pas le savoir.

@art g 2

Cette petite sensation, presque banale, est le point de départ de l'une des plus grandes révolutions de l'histoire des sciences. La théorie de la relativité, d'Albert Einstein. Une théorie qui dit des choses incroyables : que le temps ne passe pas à la même vitesse pour tout le monde, que l'espace peut se contracter, qu'une petite quantité de matière contient une énergie gigantesque, et que la gravité n'est pas une force, mais une courbure de l'espace et du temps.

On va avancer doucement, sans équations compliquées, avec des images. La relativité a la réputation d'être incompréhensible. Elle est surtout contre-intuitive : elle contredit nos habitudes. Une fois qu'on accepte de les lâcher, elle devient d'une beauté saisissante.

!! COMMENT LIRE CE LIVRE :: Chaque chapitre pose une idée, avec une image. L'encadré la résume. Ne cherche pas à « voir » les choses dans ta tête quand elles sont impossibles à voir : suis le raisonnement, il te portera.

# Galilée et le bateau

Commençons par un savant italien du XVIIe siècle, Galilée. Il propose une expérience de pensée. Enferme-toi dans la cabine d'un grand bateau, sans fenêtre. Prends avec toi des mouches, des papillons, un bocal avec des poissons, une bouteille qui goutte dans un vase. Observe-les quand le bateau est immobile. Puis fais avancer le bateau à vitesse constante, sur une mer parfaitement calme.

@art g 3

Les mouches voleront de la même manière dans toutes les directions. Les poissons nageront de la même façon. Les gouttes tomberont toujours droit dans le vase. Si tu sautes, tu retomberas au même endroit. Aucune expérience faite à l'intérieur de la cabine ne te permettra de savoir si le bateau avance ou s'il est arrêté.

C'est le principe de relativité de Galilée. Le mouvement à vitesse constante ne se sent pas. Il n'y a pas de repos absolu, pas de mouvement absolu. Tout mouvement est relatif à autre chose. Tu es immobile par rapport à ton siège, mais tu tournes à plus de mille kilomètres par heure avec la Terre, et tu files autour du Soleil à trente kilomètres par seconde.

!! À RETENIR :: Selon Galilée, un mouvement à vitesse constante ne se sent pas. Aucune expérience ne permet de savoir si l'on bouge ou si l'on est immobile. Le mouvement est toujours relatif.

# Le problème de la lumière

Au XIXe siècle, les physiciens découvrent que la lumière est une onde électromagnétique, et ils mesurent sa vitesse : environ trois cent mille kilomètres par seconde. Une vitesse fabuleuse. La lumière fait sept fois et demie le tour de la Terre en une seconde.

@art g 4

Mais il y a un problème. Pense à une balle lancée depuis un train. Si le train roule à cent kilomètres par heure et que tu lances la balle vers l'avant à vingt kilomètres par heure, pour quelqu'un resté sur le quai, la balle avance à cent vingt. Les vitesses s'additionnent. C'est du bon sens.

Avec la lumière, ça ne marche pas. En 1887, deux physiciens américains, Michelson et Morley, mènent une expérience très précise pour mesurer comment la vitesse de la lumière change selon le mouvement de la Terre. Ils ne trouvent aucune différence. La lumière va toujours exactement à la même vitesse, dans toutes les directions, quel que soit le mouvement de celui qui la mesure. Si tu allumes une lampe dans un train qui roule, la lumière ne va pas plus vite pour quelqu'un sur le quai. Elle va à trois cent mille kilomètres par seconde pour tout le monde.

C'est absurde. C'est contraire au bon sens. Et pourtant, c'est ce que disent les mesures.

!! À RETENIR :: La vitesse de la lumière est toujours la même, environ trois cent mille kilomètres par seconde, pour tout le monde, quelle que soit sa propre vitesse. Elle ne s'additionne pas comme les autres vitesses.

# L'employé de Berne

En 1905, un jeune homme de vingt-six ans travaille comme expert technique de troisième classe au bureau des brevets de Berne, en Suisse. Il examine les demandes de brevets pour des inventions, souvent des appareils électriques ou des systèmes pour synchroniser des horloges. Il n'a pas réussi à obtenir de poste à l'université. Il fait de la physique le soir, avec quelques amis.

@art g 1

Il s'appelle Albert Einstein. Et cette année-là, il publie quatre articles qui vont bouleverser la physique. On l'appellera son année miraculeuse. L'un d'eux explique l'effet photoélectrique et contribuera à fonder la physique quantique ; il lui vaudra le prix Nobel. Un autre démontre l'existence des atomes. Et un autre, au titre modeste, Sur l'électrodynamique des corps en mouvement, contient la théorie de la relativité restreinte.

Adolescent, Einstein s'était posé une question : que verrais-je si je voyageais aussi vite qu'un rayon de lumière, si je chevauchais une onde lumineuse ? Il avait mis dix ans à trouver la réponse.

!! À RETENIR :: En 1905, Einstein, employé au bureau des brevets de Berne, publie la théorie de la relativité restreinte, avec trois autres articles révolutionnaires.

# Le temps ralentit

Einstein fait quelque chose de très audacieux. Il prend au sérieux les deux principes à la fois. Le principe de relativité de Galilée : les lois de la physique sont les mêmes pour tous ceux qui se déplacent à vitesse constante. Et la constance de la vitesse de la lumière : elle est la même pour tous. Si les deux sont vrais, dit-il, alors c'est notre idée du temps qui doit changer.

@art g 2

Imagine une horloge très simple : deux miroirs face à face, et un grain de lumière qui rebondit de l'un à l'autre. Chaque aller-retour est un tic-tac. Mets cette horloge dans un train qui file à toute allure. Pour un passager dans le train, la lumière monte et descend tout droit. Mais pour quelqu'un sur le quai, pendant que la lumière monte, le train avance. La lumière suit donc un trajet en diagonale, en zigzag, plus long.

Or la lumière va à la même vitesse pour les deux observateurs. Si son trajet est plus long pour celui qui est sur le quai, et sa vitesse identique, alors il lui faut plus de temps. Pour l'observateur sur le quai, chaque tic-tac de l'horloge du train dure plus longtemps. L'horloge du train ralentit.

Et ce n'est pas une illusion, ni un défaut de l'horloge. C'est le temps lui-même qui passe plus lentement dans le train, vu du quai. Plus on va vite, plus le temps ralentit, par rapport à ceux qui restent immobiles. On appelle cela la dilatation du temps. À nos vitesses quotidiennes, l'effet est minuscule, indétectable. Mais à des vitesses proches de celle de la lumière, il devient énorme.

!! À RETENIR :: Le temps passe plus lentement pour celui qui se déplace très vite, vu par celui qui est immobile. Ce n'est pas une illusion : c'est le temps lui-même qui se dilate.

# Les jumeaux

Il y a une histoire célèbre pour illustrer cela : le paradoxe des jumeaux. Deux jumeaux ont vingt ans. L'un reste sur Terre. L'autre part dans une fusée à une vitesse proche de celle de la lumière, vers une étoile lointaine, puis revient.

@art 1

Pour le voyageur, le voyage a duré, disons, dix ans. Il revient avec trente ans. Mais sur Terre, à cause de la dilatation du temps, il s'est écoulé beaucoup plus de temps, par exemple cinquante ans. Son frère resté sur Terre a soixante-dix ans. Le voyageur a voyagé dans le futur de son frère.

Ça ressemble à de la science-fiction. Mais l'effet a été vérifié. En 1971, des physiciens ont embarqué des horloges atomiques extrêmement précises dans des avions de ligne qui ont fait le tour du monde. À leur retour, elles ne marquaient plus exactement la même heure que les horloges restées au sol, avec un décalage de quelques milliardièmes de seconde, conforme aux prédictions d'Einstein. Et des particules venues de l'espace, qui devraient se désintégrer avant d'atteindre le sol, arrivent jusqu'à nous parce que, filant presque à la vitesse de la lumière, leur temps ralentit.

!! À RETENIR :: Un voyageur très rapide vieillit moins vite que ceux qui restent. Des horloges atomiques embarquées dans des avions ont confirmé cet effet.

# La plus célèbre équation

De la relativité restreinte, Einstein tire quelques mois plus tard une conséquence vertigineuse. Elle tient en une petite formule que tu as sûrement déjà vue : E = mc². L'énergie est égale à la masse multipliée par le carré de la vitesse de la lumière.

@art g 3

Ce que ça veut dire : la masse et l'énergie sont deux formes de la même chose. Une petite quantité de matière contient une énergie colossale. Et comme la vitesse de la lumière est un nombre immense, et qu'on la multiplie par elle-même, même un gramme de matière, transformé entièrement en énergie, en libérerait autant que des dizaines de milliers de tonnes d'explosif.

C'est cette équation qui explique pourquoi le Soleil brille : dans son cœur, des atomes d'hydrogène fusionnent en hélium, et une infime partie de leur masse disparaît, transformée en lumière et en chaleur. Le Soleil perd ainsi des millions de tonnes de masse chaque seconde. C'est aussi le principe des centrales nucléaires. Et, tragiquement, des bombes atomiques. Einstein, pacifiste convaincu, a vécu avec ce poids. En 1939, il avait signé une lettre au président américain Roosevelt pour l'avertir que l'Allemagne nazie pourrait construire une telle bombe. Il l'a regretté toute sa vie.

!! À RETENIR :: E = mc² : la masse est une forme d'énergie. Un peu de matière contient une énergie immense. C'est ce qui fait briller les étoiles.

# Rien ne va plus vite que la lumière

La relativité a une autre conséquence. Rien ne peut aller plus vite que la lumière. C'est la limite de vitesse de l'univers. Plus un objet qui a une masse s'approche de cette vitesse, plus il faut d'énergie pour l'accélérer encore, et il faudrait une énergie infinie pour l'atteindre.

@art g 4

Cela veut dire que l'univers est immense, et que les distances qui nous séparent des étoiles sont des distances de temps. La lumière du Soleil met environ huit minutes à nous parvenir. Quand tu regardes le Soleil, tu le vois tel qu'il était il y a huit minutes. La lumière de l'étoile la plus proche met plus de quatre ans. Celle de certaines galaxies a voyagé des milliards d'années. Regarder loin dans l'espace, c'est regarder loin dans le passé.

!! À RETENIR :: Rien ne va plus vite que la lumière. Regarder une étoile lointaine, c'est la voir telle qu'elle était il y a très longtemps.

# La gravité

La relativité restreinte ne concerne que les mouvements à vitesse constante. Einstein veut aller plus loin et inclure l'accélération, et la gravité. Cela va lui prendre dix ans de travail acharné, d'erreurs, de calculs épuisants.

@art g 1

En 1907, il a ce qu'il appellera la pensée la plus heureuse de sa vie. Imagine un homme qui tombe du toit d'une maison. Pendant sa chute, il ne sent pas son poids. S'il lâche ses clés, elles tombent avec lui, à côté de lui, comme si elles flottaient. Pour lui, pendant la chute, la gravité a disparu. Les astronautes dans la Station spatiale internationale flottent pour la même raison : ils ne sont pas loin de la Terre, ils sont en chute libre permanente autour d'elle.

Et inversement, imagine-toi dans un ascenseur sans fenêtre, au fond de l'espace, loin de toute planète. Si une fusée accélère l'ascenseur vers le haut, tu te sens plaqué au sol, exactement comme si tu étais sur Terre. Tu ne peux pas faire la différence entre la gravité et l'accélération. Einstein en conclut qu'elles sont la même chose. C'est le principe d'équivalence.

!! À RETENIR :: Pour quelqu'un qui tombe, la gravité disparaît. Et une accélération produit exactement les mêmes effets que la gravité. Einstein en déduit qu'elles sont une seule et même chose.

# Le trampoline

En 1915, Einstein publie la théorie de la relativité générale. Et elle dit une chose stupéfiante. La gravité n'est pas une force qui attire les objets à distance, comme le pensait Newton. C'est une courbure de l'espace et du temps.

@art g 2

L'image habituelle, c'est un trampoline. Pose une boule de bowling au milieu. La toile se creuse. Maintenant, lance une bille sur la toile. Elle ne va pas tout droit : elle suit la pente, elle tourne autour de la boule de bowling, comme une planète autour du Soleil. Personne ne l'attire. Elle suit simplement la forme de la toile, déformée par la boule.

C'est ce que fait le Soleil. Sa masse énorme courbe l'espace et le temps autour de lui. Et la Terre, en suivant le chemin le plus droit possible dans cet espace courbé, tourne autour de lui. Le physicien John Wheeler l'a résumé en une phrase : la matière dit à l'espace-temps comment se courber, et l'espace-temps dit à la matière comment se déplacer.

L'image du trampoline a ses limites, car elle utilise la gravité terrestre pour expliquer la gravité. Mais elle donne une bonne intuition.

!! À RETENIR :: Pour la relativité générale, la gravité est une courbure de l'espace et du temps causée par la masse. Les planètes suivent cette courbure, comme une bille sur un trampoline creusé.

# L'éclipse

Une théorie aussi étrange, il faut la vérifier. La relativité générale prédit une chose précise : la lumière des étoiles, en passant près du Soleil, doit être déviée par la courbure de l'espace. Les étoiles situées derrière le Soleil doivent apparaître légèrement décalées par rapport à leur position habituelle. Mais on ne peut pas voir d'étoiles près du Soleil en plein jour. Sauf pendant une éclipse totale.

@art g 3

Le 29 mai 1919, une éclipse totale de Soleil a lieu. L'astronome anglais Arthur Eddington organise deux expéditions, l'une sur l'île de Principe, au large de l'Afrique, l'autre au Brésil, pour photographier les étoiles autour du Soleil masqué. Les mesures sont difficiles, il y a des nuages, mais les résultats, annoncés en novembre, confirment la prédiction d'Einstein.

Le lendemain, Einstein devient la personne la plus célèbre du monde. Les journaux titrent sur la révolution dans la science, sur la lumière qui ne va pas droit, sur l'espace courbe. Son visage, ses cheveux en bataille, sa langue tirée sur une photo célèbre, deviennent des icônes.

!! À RETENIR :: En 1919, lors d'une éclipse, on mesure que la lumière des étoiles est déviée par le Soleil, comme Einstein l'avait prédit. Il devient une célébrité mondiale.

# Le temps et la gravité

La relativité générale dit aussi que la gravité ralentit le temps. Plus tu es près d'une grosse masse, plus le temps passe lentement. Au niveau de la mer, le temps passe très légèrement plus lentement qu'au sommet d'une montagne. L'écart est infime, mais il a été mesuré avec des horloges atomiques, même pour une différence d'altitude de quelques dizaines de centimètres.

@art g 4

Et cela a une conséquence très concrète, dans ta poche. Le GPS de ton téléphone fonctionne grâce à des satellites qui tournent autour de la Terre à environ vingt mille kilomètres d'altitude, et qui envoient des signaux horaires très précis. Ces satellites vont vite, donc leur temps ralentit, selon la relativité restreinte. Mais ils sont loin de la Terre, là où la gravité est plus faible, donc leur temps accélère, selon la relativité générale. Le second effet est plus fort. Au total, leurs horloges avancent d'environ trente-huit millionièmes de seconde par jour par rapport aux nôtres.

Ça paraît rien. Mais si on ne corrigeait pas cet écart, le GPS accumulerait des erreurs de position de l'ordre de dix kilomètres par jour. Sans Einstein, ton application de navigation t'enverrait au mauvais endroit.

Dans le film Interstellar, les héros se posent sur une planète proche d'un trou noir géant. La gravité y est si forte qu'une heure sur la planète correspond à sept ans sur Terre. C'est exagéré, mais le principe est juste.

!! À RETENIR :: La gravité ralentit le temps. Le GPS doit corriger les effets de la relativité, sinon il se tromperait de plusieurs kilomètres par jour.

# Trous noirs et ondes

La relativité générale a prédit des choses qu'Einstein lui-même trouvait trop étranges pour être réelles. Les trous noirs, des régions où la matière est si concentrée que l'espace-temps se referme sur lui-même, et d'où même la lumière ne peut s'échapper. En 2019, des astronomes ont publié la première image de l'ombre d'un trou noir, au centre d'une galaxie lointaine : un anneau de lumière orangée autour d'un disque noir.

@art g 1

Et les ondes gravitationnelles : quand des masses énormes s'agitent, comme deux trous noirs qui tournent l'un autour de l'autre et fusionnent, elles créent des vagues dans l'espace-temps, qui se propagent à la vitesse de la lumière, comme des rides à la surface d'un étang. Einstein les avait prédites en 1916, mais pensait qu'on ne pourrait jamais les détecter. En 2015, cent ans plus tard, des détecteurs géants aux États-Unis les ont captées pour la première fois. Elles venaient de la fusion de deux trous noirs, survenue il y a plus d'un milliard d'années.

!! À RETENIR :: La relativité générale prédit les trous noirs et les ondes gravitationnelles. Les deux ont été observés directement au XXIe siècle, cent ans après Einstein.

# Ce que la relativité raconte

Voici ce que tu peux garder. Le mouvement est relatif. La vitesse de la lumière est la même pour tous. Le temps n'est pas universel : il ralentit avec la vitesse et avec la gravité. La masse est de l'énergie. Et la gravité est une courbure de l'espace et du temps.

@art g 2

Mais surtout, retiens la manière dont Einstein a pensé. Il n'avait pas de laboratoire. Il avait des expériences de pensée : un rayon de lumière qu'on chevauche, un train, un homme qui tombe d'un toit, un ascenseur dans l'espace. Il a pris au sérieux des faits que tout le monde connaissait, et il a eu le courage d'aller jusqu'au bout de leurs conséquences, même quand elles contredisaient le bon sens.

Le bon sens, disait-il à peu près, c'est l'ensemble des préjugés qu'on a acquis avant dix-huit ans. Pour créer quelque chose de nouveau, en science comme en art, il faut parfois accepter de lâcher ce qui paraît évident. Le temps, l'espace, tout ce qu'on croyait solide. Et regarder le monde comme si on le voyait pour la première fois.
`,
};
export default book;
