const book = {
  id: "final-fantasy-xiv", title: "Final Fantasy XIV", sub: "Eorzea, de la Septième Ère ombrale à l'Evercold", room: "lore", type: "recit", format: "vhs", cote: "LO-057", color: 212, emblem: "星",
  art: "Final Fantasy XIV Online",
  about: "Un jeu qui a failli mourir en 2010 et qui est devenu l'un des plus grands récits du jeu vidéo. Une lune qui tombe, des dieux invoqués par la foi, une guerre de mille ans contre les dragons, un empire, un monde premier noyé de lumière, une civilisation disparue, la fin du monde, puis un nouveau continent et un royaume de fantômes. Toute l'histoire, de la version 1.0 jusqu'au seuil d'Evercold, racontée dans l'ordre, fin comprise. Par l'équipe de Naoki Yoshida, la plume de Natsuko Ishikawa et de Kazutoyo Maehiro, la musique de Masayoshi Soken.",
  links: [
    { label: "Final Fantasy XIV Online (Square Enix, 2013 à aujourd'hui)", note: "La version d'essai gratuite couvre tout A Realm Reborn, Heavensward, Stormblood et Shadowbringers jusqu'au niveau 90 : plus de cent heures d'histoire sans payer." },
    { label: "Encyclopaedia Eorzea, tomes I à III", note: "Les encyclopédies officielles du monde, avec les cartes, les dieux, les races, l'histoire des Anciens et les notes des scénaristes." },
    { label: "Les albums de Masayoshi Soken", note: "Before the Fall, Heavensward, Stormblood, Shadowbringers, Endwalker, Dawntrail. Commence par « Answers », « Dragonsong », « Shadowbringers » et « Flow »." },
    { label: "Final Fantasy XIV : Dad of Light (série, 2017)", note: "Une série japonaise tirée d'une histoire vraie : un fils qui retrouve son père en jouant avec lui sans lui dire qui il est." },
    { label: "Les documentaires de Noclip sur la reconstruction du jeu", note: "Comment une équipe a rebâti un jeu raté pendant qu'il tournait encore, et l'a fait détruire par une lune. En anglais." },
    { label: "Final Fantasy XIV: Evercold (février 2027)", note: "La sixième extension : le Quatrième reflet, un monde pris par la glace. Le début d'une nouvelle saga." },
  ],
  text: String.raw`
# Avant de commencer, et ceux qui l'ont fait

Il y a des œuvres qui naissent dans la gloire. Celle-ci est née dans un naufrage.

En septembre 2010, Square Enix sort Final Fantasy XIV sur ordinateur. C'est le deuxième jeu en ligne de la série, après Final Fantasy XI. Il est attendu, il coûte cher, il est raté. Les menus sont lents, les zones se répètent, le serveur peine, le jeu limite le temps qu'on peut passer à progresser, les quêtes sont maigres. Les critiques sont terribles. Les joueurs partent. Square Enix fait alors une chose rare : elle s'excuse publiquement, rend le jeu gratuit, et change l'équipe.

Le nouveau producteur et réalisateur s'appelle Naoki Yoshida. Il vient de Dragon Quest X. Il hérite d'un jeu cassé et d'une promesse impossible : le réparer pendant qu'il tourne, et en même temps en construire un autre, entièrement neuf, sur un nouveau moteur. Pour passer de l'un à l'autre, l'équipe invente une idée qui fera date. Dans le jeu de 2010, l'histoire va finir par la fin du monde. Une lune va tomber. Les joueurs la verront grossir dans le ciel pendant des mois, et le dernier jour, en novembre 2012, les serveurs s'éteindront au milieu de la catastrophe. Le monde renaîtra un an plus tard. Le nouveau jeu s'appellera A Realm Reborn : « un royaume reconstruit ».

Il sort en août 2013. Il marche. Puis il grandit, extension après extension, pendant plus de dix ans : Heavensward en 2015, Stormblood en 2017, Shadowbringers en 2019, Endwalker en 2021, Dawntrail en 2024. Plus de trente millions de comptes. Et surtout une histoire qui, partie de quêtes assez sages, devient peu à peu une tragédie cosmique, l'une des plus ambitieuses jamais écrites pour un jeu vidéo.

@art 1 | Eorzea, le monde de Final Fantasy XIV.

Il faut nommer ceux qui l'ont écrite. Naoki Yoshida dirige tout. Natsuko Ishikawa écrit les grandes extensions du milieu : elle signe Heavensward, puis Shadowbringers et Endwalker, les deux sommets de la série. Kazutoyo Maehiro, présent depuis le début, garde l'architecture du monde et dirige l'écriture de Dawntrail. Banri Oda veille sur la cohérence de l'univers, ses dieux, ses langues et ses chronologies. La musique est de Masayoshi Soken, un compositeur maison qui a écrit plus de mille morceaux pour le jeu, souvent en luttant contre un cancer pendant l'écriture de Shadowbringers. Nobuo Uematsu, le compositeur historique de Final Fantasy, a écrit le thème principal, « Answers ».

Une précision avant de partir. Final Fantasy XIV est un jeu en ligne, mais son histoire principale se joue seul, comme un grand roman découpé en épisodes. On y incarne un personnage qu'on a créé et qui ne parle pas : l'aventurier, qu'on appellera bientôt le Guerrier de la Lumière. Je vais te raconter cette histoire en entier, dans l'ordre où le monde la découvre, jusqu'en septembre 2026, au seuil de la sixième extension. Je raconte tout, la fin comprise.

# La Septième Ère ombrale

Commence par le monde. Il s'appelle Hydaelyn, comme la déesse qui le protège, et la région où tout se passe s'appelle Eorzea. C'est une poignée de terres au nord d'un grand continent : la forêt de Gridania, gardée par les esprits des arbres ; la cité marchande d'Ul'dah, dans le désert, gouvernée par une sultane et par l'argent ; le port de Limsa Lominsa, sur une île, gouverné par une amirale et par d'anciens pirates. Au nord, dans les neiges, la ville sainte d'Ishgard s'est fermée au monde. À l'est, la ville d'Ala Mhigo est tombée vingt ans plus tôt.

Elle est tombée sous les coups de l'empire de Garlemald. Les Garleans sont un peuple sans magie, qui a compensé ce manque par la technique : armures, canons, vaisseaux volants, machines de guerre. Leur empire a avalé le continent voisin, puis l'est lointain, et il regarde maintenant Eorzea.

Dans ce monde, l'histoire se compte en ères. Il y a des Ères ombrales, des temps de catastrophe, et des Ères astrales, des temps de paix. Chaque Ère ombrale commence par une calamité. On en a connu six. La septième approche.

Elle vient du ciel. La lune la plus petite d'Hydaelyn s'appelle Dalamud. Un légat garlean, Nael van Darnus, commandant de la VIIe légion, décide de l'arracher à son orbite pour l'écraser sur Eorzea et en finir avec ses peuples. Les Eorzéens s'unissent, mais la lune descend. La bataille finale a lieu dans la plaine de Carteneau. Les armées d'Eorzea font face aux légions garleanes, et Dalamud tombe.

Ce n'était pas une lune. C'était une prison. À l'intérieur dormait Bahamut, le grand dragon, enfermé là depuis des millénaires par un peuple disparu. La coque se fend, Bahamut se libère et ravage Carteneau. Le vieux sage Louisoix Leveilleur, chef d'un cercle d'érudits, invoque les Douze, les dieux d'Eorzea, pour enfermer à nouveau la bête. Il échoue en partie. Dans un dernier geste, il envoie les héros de la bataille hors du temps, pour les protéger.

C'est ainsi que se termine le premier jeu, en 2012. Le Guerrier de la Lumière disparaît dans un éclair. Quand il revient, cinq ans ont passé, et plus personne ne se souvient de son visage.

@art 2 | La chute de Dalamud et le réveil de Bahamut.

# A Realm Reborn : les primordiaux et l'empire

Cinq ans après la Calamité, Eorzea se relève. C'est le début d'A Realm Reborn. L'aventurier arrive dans l'une des trois cités et fait ses premiers pas : il livre des colis, chasse des bêtes, rend service. On dirait un début modeste. Mais il a une particularité : il a l'Écho. C'est un don rare, qui lui fait voir par éclairs le passé des gens qu'il touche, comprendre toutes les langues, et surtout résister à la « tempérance ».

Pour comprendre la tempérance, il faut parler des primordiaux. Eorzea n'est pas seulement peuplée d'humains, d'elfes, de chats et de petits Lalafells. Il y a aussi les « tribus bestiales » : les Amalj'aa, des hommes-lézards du désert ; les Kobolds des mines ; les Ixali, des hommes-oiseaux ; les Sahuagins des côtes ; les Sylphes de la forêt. Quand ces peuples se sentent menacés, ils prient leurs dieux avec une telle ferveur, en offrant tant de cristaux, que ces dieux prennent corps. On les appelle les primordiaux : Ifrit, le dieu du feu des Amalj'aa ; Titan, le seigneur de la montagne des Kobolds ; Garuda, la dame des vents des Ixali ; Léviathan, Ramuh, et d'autres encore.

Un primordial est un dieu fabriqué par la foi. Il dévore l'éther, l'énergie vitale de la terre, et il « tempère » ceux qui l'approchent : il en fait des fidèles absolus, qui ne vivent plus que pour lui. Seuls ceux qui ont l'Écho échappent à cette emprise. C'est pourquoi l'aventurier devient précieux.

Il est recruté par un groupe discret, l'héritier du cercle de Louisoix : les Scions de la Septième Aube. Leur chef s'appelle Minfilia. Autour d'elle, une équipe qui deviendra la famille du joueur pendant dix ans : Thancred, l'espion élégant ; Y'shtola, la mage au regard perçant ; Urianger, le savant qui parle en énigmes ; Yda et Papalymo, l'une impulsive et l'autre bougon ; et les deux petits-enfants de Louisoix, les jumeaux Alphinaud et Alisaie. Et Tataru, la secrétaire Lalafell, qui tient la caisse, coud les tenues et finit par sauver tout le monde plus souvent qu'on ne le croit.

Les Scions abattent les primordiaux l'un après l'autre. Mais derrière les dieux, l'empire avance. Le légat Gaius van Baelsar, commandant de la XIVe légion, tient la frontière d'Eorzea. C'est un homme dur et sincère : il croit qu'Eorzea a besoin d'un maître pour cesser de s'entre-déchirer, et que les primordiaux la tueront si personne ne met fin à leur culte. Il a construit pour cela une arme : l'Ultima Weapon, une machine antique capable d'absorber les primordiaux.

Au-dessus de Gaius, il y a pire que lui. Des hommes en robe noire, au masque rouge, qui sourient. Ce sont les Ascians. Ils murmurent aux tribus, aux empereurs, aux cultistes. Ils poussent à invoquer, à se battre, à détruire. Le plus visible s'appelle Lahabrea.

A Realm Reborn se termine dans la forteresse garleane de Castrum Meridianum, puis dans le Praetorium, au pied du mont. L'aventurier détruit l'Ultima Weapon. Lahabrea apparaît, possède le corps d'un des officiers de Gaius, et révèle une partie de son projet : faire revenir un dieu ancien, Zodiark. Hydaelyn, la déesse, donne alors à son champion la force de le frapper. Lahabrea est vaincu, pour la première fois. Eorzea fête son héros. On l'appelle désormais le Guerrier de la Lumière.

@art 3 | Les trois cités-États d'Eorzea : Gridania, Ul'dah, Limsa Lominsa.

## Les premières années après la victoire

Les mises à jour qui suivent racontent la suite immédiate. Les primordiaux reviennent, plus forts. Les Scions découvrent une tour de cristal sortie de terre, vestige d'un empire disparu, l'empire d'Allag. Un jeune chercheur Miqo'te, G'raha Tia, y apprend qu'il porte dans son œil le sang des derniers princes d'Allag. Il décide de s'endormir dans la tour, pour la garder et pour que l'avenir s'en serve un jour. Retiens son nom : il reviendra.

Dans les profondeurs, sous les ruines de Dalamud, on retrouve Bahamut. La Calamité n'était pas tout à fait finie. Le légat Nael van Darnus, qu'on croyait mort, avait été possédé par le dragon. Au bout de cette descente, l'esprit de Louisoix réapparaît, changé en phénix, et aide le Guerrier à achever ce qu'il avait commencé cinq ans plus tôt.

Puis la politique rattrape tout le monde. À Ul'dah, la jeune sultane Nanamo veut rendre le pouvoir au peuple. Le Syndicat, un cercle de marchands qui gouverne vraiment la ville, ne le supporte pas. Lors d'un banquet, la sultane s'effondre, empoisonnée. Le général Raubahn, son protecteur, tue le traître Teledji Adeledji et perd un bras dans l'affrontement. Les Scions sont accusés du crime. Leur maison est envahie. Ils se dispersent. Minfilia reste en arrière pour couvrir la fuite des autres. Le Guerrier, Alphinaud et Tataru s'enfuient vers le nord, dans la neige, vers la seule ville qui puisse encore les accueillir : Ishgard.

# Heavensward : le Chant des Dragons

Ishgard est une ville de pierre sur une montagne, une ville de cathédrales et de nobles, fermée depuis la Calamité. Elle vit en guerre. Depuis mille ans, elle se bat contre les dragons du grand wyrm Nidhogg. On appelle ça la Guerre du Chant des Dragons. Toute la société est construite sur cette guerre : l'Église, la noblesse, les chevaliers, les pauvres entassés dans les bas-quartiers. Et tout le monde sait pourquoi on se bat : il y a mille ans, le roi Thordan et ses douze chevaliers ont tué le grand dragon Ratatoskr, et Nidhogg veut venger sa sœur.

Le Guerrier est accueilli par un seul noble, Haurchefant, le fils bâtard de la maison Fortemps. Il deviendra son ami le plus fidèle. Il croise aussi Estinien, le Dragon d'Azur, un lancier taciturne qui porte en lui la haine des dragons. Et il rencontre Ysayle, une jeune femme qui se fait appeler Iceheart. Elle croit qu'on peut faire la paix avec les dragons. Pour s'en convaincre elle-même, elle s'est donné le pouvoir d'une primordiale, Shiva, la dame des glaces, l'amante légendaire d'un dragon.

Le voyage de Heavensward conduit au plus haut des cieux : les îles flottantes d'Abalathia, le nid du grand dragon Hraesvelgr, le frère de Nidhogg, qui ne veut plus se battre. Et il conduit à la vérité. Il y a mille ans, ce n'est pas Ratatoskr qui a trahi. Les hommes et les dragons vivaient en paix. Le roi Thordan a tué Ratatoskr pour lui manger les yeux, et il a mangé ses yeux pour avoir sa puissance. Ses chevaliers ont fait de même. Les douze chevaliers sont devenus des monstres sacrés, et l'Église a écrit une autre histoire. Toute la guerre repose sur un mensonge.

L'archevêque d'Ishgard, Thordan VII, connaît ce mensonge. Il veut le prolonger. Il s'empare de l'œil de Nidhogg et, avec ses chevaliers, il devient lui-même un primordial : le Roi Thordan, entouré de ses Chevaliers de la Table Ronde. Haurchefant meurt en protégeant le Guerrier d'une lance. Ses derniers mots sont pour lui demander de sourire. Ysayle donne sa vie pour ouvrir la route vers la cité céleste d'Azys Lla. Le Guerrier abat Thordan dans la cité perdue des Allagans.

@art 4 | Ishgard, la ville sainte, et la guerre contre les dragons.

Puis il reste Nidhogg. Le dragon possède Estinien par les yeux qu'il porte. Le lancier devient un dragon de chair. Dans la dernière bataille, sur un pont de pierre au-dessus du vide, le Guerrier et Alphinaud brisent la possession et ramènent Estinien. Nidhogg meurt enfin. Hraesvelgr accepte de parler avec les hommes. La guerre de mille ans s'arrête. Ishgard ouvre ses portes, ses roturiers obtiennent des droits, et Aymeric, l'ami du Guerrier, prend la tête de la ville.

## Les Guerriers des Ténèbres

Avant la fin de cette époque, une autre histoire s'ouvre. Des aventuriers apparaissent en Eorzea : les Guerriers des Ténèbres. Ils sont comme le Guerrier de la Lumière, mais venus d'ailleurs. Leur chef s'appelle Ardbert. Ils viennent d'un autre monde, d'un « reflet » de celui-ci, un monde que la lumière est en train de dévorer. Ils ont été les héros de ce monde. Ils ont tout perdu. Un Ascian, Elidibus, leur a promis qu'en tuant le Guerrier de la Lumière et en brisant l'équilibre d'ici, ils sauveraient leur monde. Ils échouent. Ardbert, en mourant, regarde le Guerrier avec une drôle de tendresse. On comprendra pourquoi bien plus tard.

À la même époque, une petite révolte d'Ala Mhigans, menée par le capitaine Ilberd, invoque Shinryu, un dragon-dieu, pour mettre le feu à la frontière et forcer Eorzea à libérer Ala Mhigo. Le Guerrier l'arrête. Mais au moment où la paix revient, un nouveau Garlean entre en scène : le prince Zenos yae Galvus, vice-roi d'Ala Mhigo. Il bat le Guerrier, Alisaie et Lyse sans effort, puis s'en va en riant. C'est la première défaite de la série.

# Stormblood : les libérations

Stormblood est l'extension de la révolte. Elle a deux fronts.

Le premier est Ala Mhigo. Vingt ans d'occupation garleane, une population brisée, une résistance divisée. Lyse, la sœur d'Yda, en devient la voix : elle avait pris le nom et le masque de sa sœur morte, et elle reprend enfin le sien. Le général Raubahn, Ala Mhigan lui aussi, rentre au pays avec son bras de fer.

Le second est l'Extrême-Orient : Doma, un petit royaume au-delà de la mer, occupé lui aussi. Le Guerrier y rencontre Hien, le prince héritier, le vieux samouraï Gosetsu, et Yugiri, une ninja des Doman. L'occupant de Doma est une femme terrifiante : Yotsuyu, vice-reine, une Doman de basse naissance qui a été vendue enfant par sa famille et qui se venge sur son propre peuple de tout ce qu'on lui a fait. Elle a pour âme damnée Asahi, un garçon de cour qui l'adore et veut la plaire.

Stormblood alterne entre les deux. Le Guerrier traverse les mers, la steppe d'Azim avec ses tribus Au Ra et leur grand concours de lutte, les îles de Kugane, la cité-port d'Orient ouverte sur le monde. Doma est libérée d'abord. Puis vient Ala Mhigo, dans une bataille de rues et de murailles. Au bout, dans le jardin du palais royal, Zenos attend. Il n'a jamais voulu gouverner. Il s'ennuie. Il cherche un adversaire à sa mesure, et il a trouvé le Guerrier. Il appelle Shinryu, le dragon-dieu, pour se battre avec lui. Il perd. Et il se tranche la gorge, satisfait. Ala Mhigo est libre.

@art 5 | Le Lointain Orient : Doma, Kugane et la steppe d'Azim.

## Après Stormblood

La suite est plus amère. Yotsuyu, blessée, a perdu la mémoire. On la retrouve redevenue une jeune femme douce, Tsuyu, recueillie par un vieux couple. Les Doman doivent décider s'ils pardonnent. Asahi revient la chercher, la pousse à retrouver ses souvenirs, et elle meurt après avoir laissé éclater sa colère sous la forme d'une primordiale, Tsukuyomi, la déesse de la lune. Le Guerrier l'accompagne jusqu'au bout. Elle meurt en revoyant le visage d'une enfance qu'on lui a volée.

Le corps de Zenos, lui, disparaît. L'Ascian Elidibus s'en est emparé. Et Garlemald s'agite : l'empereur Varis, père de Zenos, regarde vers Eorzea.

Puis les Scions tombent. L'un après l'autre, sans raison, ils s'effondrent dans un sommeil dont rien ne les tire. Thancred, Y'shtola, Urianger, Alisaie, Alphinaud. Ils respirent. Leur âme est partie. Et le Guerrier, dans ses moments de faiblesse, entend une voix lointaine qui l'appelle d'un autre monde.

# Shadowbringers : le Premier reflet et la nuit retrouvée

La voix l'emporte. Le Guerrier se réveille dans un monde qu'il ne connaît pas : le Premier reflet. Il apprend alors la vérité sur la forme de l'univers.

Il y a très longtemps, il n'existait qu'un seul monde. Il a été brisé en quatorze morceaux. Le monde d'Eorzea s'appelle la Source. Les treize autres sont ses reflets, des copies incomplètes qui vivent chacune leur histoire. Les Ascians veulent les recoller. Pour fusionner un reflet avec la Source, il faut le pousser au bord de l'abîme : le déséquilibrer complètement, le noyer dans un seul élément. Chaque fois qu'un reflet s'effondre dans la Source, il y provoque une Ère ombrale. Les Calamités d'Eorzea étaient des « jonctions ». La Septième Ère ombrale, celle de Dalamud, en était une.

Le Premier reflet est au bord de sa propre fin. Cent ans plus tôt, ses héros, ceux d'Ardbert, les Guerriers des Ténèbres, ont tué les monstres qui gardaient l'équilibre, sur la foi d'un Ascian. La lumière a tout envahi. C'est le Déluge de lumière. Il n'y a plus de nuit. Le ciel est blanc, éternellement. Des créatures de lumière, les mangeurs de péchés, transforment ceux qu'elles touchent en anges sans visage. Seule une ville résiste, le Cristarium, bâtie autour d'une tour de cristal.

La tour est celle d'Allag, la Tour de cristal. Son maître se fait appeler l'Exarque de cristal. C'est lui qui a fait venir les Scions. Il cache son visage. On apprendra qu'il est G'raha Tia, le jeune homme endormi dans la tour, venu d'un futur où le Guerrier de la Lumière est mort et où la Source a été détruite. Il a traversé le temps et les mondes pour sauver ce monde-ci, pour que la jonction du Premier n'arrive pas, et pour que son héros vive.

@art 6 | Le Premier reflet : le Cristarium et le ciel qui ne s'éteint jamais.

## Les gardiens de lumière

Le Guerrier comprend vite ce qu'il peut faire ici. Les mangeurs de péchés sont gouvernés par de grands monstres, les gardiens de lumière. Chaque fois qu'il en tue un, son âme absorbe la lumière du monstre, et la nuit revient sur une région. Il part de la région des Lacs, et pour la première fois depuis cent ans, le ciel s'assombrit. Les gens sortent pour regarder les étoiles. Ils pleurent.

Il traverse les royaumes du Premier : Il Mheg, le pays des fées, et sa reine capricieuse Titania ; Rak'tika, la grande forêt où Y'shtola s'est réfugiée ; Amh Araeng, le désert ; Kholusia et la cité d'Eulmore. Eulmore est la ville des riches qui ont renoncé : ils mangent, ils s'amusent, ils attendent la fin en nourrissant les pauvres d'une bouillie, le méore, qui les apaise. Son maître, Vauthry, est le fils d'un mangeur de péchés. À son côté, une petite fille qu'on appelle Minfilia, et qui s'appelle en réalité Ryne : l'héritière d'une lignée d'enfants qui portent, l'un après l'autre, l'âme de la vraie Minfilia, passée dans ce monde pour le guider. Thancred la protège.

Mais à chaque gardien abattu, le Guerrier se remplit. La lumière s'accumule en lui. Il commence à changer. Il va devenir lui-même un gardien, le plus terrible de tous.

## Emet-Selch

Pendant tout ce voyage, un homme le suit. Il se présente poliment. Il s'appelle Emet-Selch, il est Ascian, et il est fatigué. Il a été Solus zos Galvus, le fondateur de l'empire de Garlemald, l'arrière-grand-père de Zenos. Il ne cache rien. Il observe le Guerrier avec ironie, avec une sorte de curiosité triste. Il dit qu'il veut voir si les gens d'aujourd'hui méritent de vivre.

Au bout du voyage, Emet-Selch emmène le Guerrier au fond de l'océan, dans une ville qu'il a reconstruite de mémoire : Amaurot. C'est la ville des Anciens, le peuple qui vivait sur le monde unique, avant la fracture. Des géants doux et sages, avec des pouvoirs immenses, qui vivaient en paix. La ville est peuplée de fantômes : des ombres qu'Emet-Selch a créées pour se souvenir.

Il raconte. Il y a douze mille ans, une catastrophe s'est abattue sur les Anciens : les Derniers Jours. La création elle-même s'est déréglée, des monstres sont nés de la peur des gens, le ciel est tombé. Pour sauver leur monde, les Anciens ont sacrifié la moitié des leurs pour créer un dieu, Zodiark, qui a rétabli l'ordre. Puis une partie d'entre eux, qui refusaient ce sacrifice, a créé un autre dieu pour l'enfermer : Hydaelyn. Hydaelyn a frappé Zodiark, et la puissance du coup a fendu le monde en quatorze. Les Anciens survivants ont été fendus eux aussi. Leurs âmes, brisées en morceaux, sont devenues les humains d'aujourd'hui : des êtres petits, faibles, mortels, qui ne se souviennent de rien.

Les Ascians, Emet-Selch, Lahabrea, Elidibus, sont les seuls Anciens à n'avoir pas été brisés. Depuis douze mille ans, ils travaillent à recoller le monde, pour faire revenir Zodiark, et avec lui les leurs, ceux qui sont morts pour lui. Les humains de maintenant, pour eux, ne sont pas tout à fait vivants. Ce sont des éclats.

> Remember us. Remember that we once lived. | Emet-Selch, Shadowbringers

@art 7 | Amaurot, la ville des Anciens, reconstruite au fond de la mer.

Le Guerrier refuse. Il est près de basculer, la lumière le déborde. C'est alors qu'Ardbert, le fantôme du héros du Premier, qui le suivait depuis le début, révèle ce qu'il est : l'autre moitié de son âme. Le Guerrier de la Lumière de la Source et le Guerrier des Ténèbres du Premier sont deux éclats du même être ancien. Ardbert fond en lui. Avec la force de deux âmes, le Guerrier contient la lumière, la relâche dans le ciel du Premier et bat Emet-Selch, devenu Hadès, un dieu de ténèbres. Avant de disparaître, Emet-Selch lui demande une seule chose : se souvenir d'eux.

La nuit revient sur tout le Premier. La jonction n'aura pas lieu.

## Après Shadowbringers

Il reste Elidibus, le plus ancien et le plus sincère des Ascians. Il était autrefois le cœur de Zodiark, l'Ancien qui s'est sacrifié le premier. Pour son dernier plan, il se fait lui-même primordial : il devient un Guerrier de la Lumière, en puisant dans la foi de tous les aventuriers qui rêvent d'être des héros. Le Guerrier l'affronte dans la Tour de cristal, avec ses amis. Elidibus meurt en comprenant que les gens d'aujourd'hui peuvent, eux aussi, porter un rêve.

Les Scions rentrent enfin dans la Source. G'raha Tia, qui devait rester au Premier, rentre lui aussi, son âme confiée à un cristal de mémoire. Il rejoint les Scions comme un ami.

Mais sur la Source, Garlemald s'effondre. Le corps de Zenos s'est réveillé, sans maître ascian. Un nouvel Ascian l'accompagne, Fandaniel, qui a pris le corps d'Asahi. Il rit tout le temps. Il veut la fin de tout, et il le dit. Les deux répandent une brume qui transforme les Garleans en « tempérés » sans dieu, et la guerre civile de l'empire devient un massacre. Dans le ciel, sur toute la planète, des tours sortent de terre.

# Endwalker : la fin des jours

Endwalker est la fin de la grande saga ouverte en 2013. Elle raconte comment le monde a failli finir, et pourquoi il ne l'a pas fait.

Les tours sont celles des Telophoroi, la secte de Fandaniel. Elles servent à faire venir les Derniers Jours, la catastrophe qui a brisé les Anciens douze mille ans plus tôt. Les Scions vont chercher de l'aide à Sharlayan, la cité des savants, au nord, où le père des jumeaux, Fourchenault, siège au conseil. Les Sharlayans ont un plan secret : partir. Ils ont construit une arche pour quitter la planète avant la fin.

Le Guerrier va à Garlemald, en ruine, gelée, et aide les survivants. Puis il monte sur la lune, où Zodiark est enfermé. Fandaniel libère le dieu, mais pour le tuer, pas pour le servir : il veut que rien ne retienne plus la fin. Zodiark meurt. Fandaniel aussi. Et les Derniers Jours commencent pour de bon. Les gens qui désespèrent se transforment en bêtes de lumière bleue. La peur devient forme. Les villes tombent.

@art 8 | Les Derniers Jours : les tours des Telophoroi et le ciel qui s'effondre.

## Elpis

Pour comprendre d'où vient la catastrophe, le Guerrier remonte le temps. Il se réveille douze mille ans plus tôt, à Elpis, un jardin où les Anciens créent leurs nouvelles espèces. Il y rencontre ceux qu'il n'avait connus que comme des ennemis ou des fantômes : Hythlodaeus, l'ami d'Emet-Selch, joyeux et clairvoyant ; Emet-Selch lui-même, jeune, grognon et généreux ; Venat, une femme libre et rieuse, qui sera un jour Hydaelyn. Et le directeur d'Elpis, Hermès.

Hermès a créé une créature : Méthéion, une enfant-oiseau capable de voler jusqu'aux étoiles. Il l'a envoyée avec ses sœurs à travers le cosmos, pour qu'elles trouvent d'autres peuples et lui disent pourquoi on vit. Hermès doute. Il trouve que les Anciens créent et détruisent sans se demander ce que ressentent leurs créatures. Il a besoin d'une réponse.

Les sœurs de Méthéion reviennent. Elles ont trouvé des civilisations. Toutes sont mortes. Certaines se sont tuées par la guerre, d'autres sont mortes d'ennui après avoir tout résolu, d'autres encore se sont éteintes dans le désespoir. Méthéion en conclut que la vie n'a pas de sens, et qu'il faut l'éteindre partout, par bonté. C'est son chant, renvoyé vers la planète, qui a provoqué les Derniers Jours.

Le Guerrier voit tout cela. Il voit aussi que Venat a compris avant les autres. Elle refusera Zodiark, elle deviendra Hydaelyn, elle brisera le monde en quatorze pour sauver ce qui pouvait l'être, et elle attendra douze mille ans qu'un héros vienne. Ce héros, c'est lui. Elle l'éprouve, de retour au présent, dans un combat où elle se donne tout entière. Puis elle s'éteint, satisfaite.

## Au bout des étoiles

Le Guerrier et les Scions montent dans l'arche de Sharlayan, devenue vaisseau, et partent jusqu'au bout de l'univers, là où Méthéion s'est posée : Ultima Thulé. C'est un cimetière de mondes. Ils y rencontrent les fantômes des peuples morts, chacun avec son désespoir. Un par un, les Scions se sacrifient pour ouvrir la route. Les fantômes, en voyant ces gens se battre, retrouvent quelque chose qu'ils avaient perdu. Au bout, Méthéion est devenue la Fin-Chanteuse, la dernière chanson de l'univers. Le Guerrier la vainc. Pas par la force seulement. Par la réponse qu'elle cherchait : on ne vit pas parce que la vie a un sens donné d'avance. On vit, et c'est en vivant qu'on lui en donne un.

Les Scions reviennent à la vie, ramenés par les fantômes et par ceux qui les aimaient. Il reste un dernier geste. Sur la lune, Zenos attend. Il ne veut pas sauver ou détruire le monde. Il veut seulement se battre une dernière fois contre la seule personne qui l'ait fait se sentir vivant. Le combat a lieu. Zenos demande au Guerrier s'il se sent vivant. Le Guerrier répond oui. Zenos meurt content.

@art 9 | Ultima Thulé, aux confins de l'univers.

## Après Endwalker : le Treizième reflet

La suite d'Endwalker règle une dette. Le Treizième reflet est le monde qui a sombré dans les ténèbres, il y a très longtemps, quand une jonction a mal tourné. C'est devenu le Néant, peuplé de démons, les voidsent. Une jeune femme de ce monde, Zero, à moitié démone, s'allie au Guerrier. Ensemble, ils combattent Golbez, un général qui veut faire tomber le Néant sur la Source pour sauver les siens. Au bout, Zeromus, le dieu du Néant, est vaincu, et le Treizième reflet commence à renaître. Golbez meurt en homme qui voulait sauver un peuple.

Puis, à Sharlayan, deux étrangers frappent à la porte des Scions. Une jeune femme du peuple Hrothgar, Wuk Lamat, et un homme silencieux, Erenville. Ils viennent d'un continent lointain, à l'ouest. Elle a besoin d'un champion.

# Dawntrail : Tural et la cité d'or

Dawntrail commence comme des vacances. Le monde est sauvé. Le Guerrier part vers l'ouest, au-delà de l'océan, sur le continent de Tural. C'est un pays aux paysages d'Amérique latine et d'Asie du Sud-Est : montagnes andines, jungles, savanes, déserts, cités aux pyramides. Sa capitale, Tuliyollal, est gouvernée par Gulool Ja Ja, un vieux Mamool Ja à deux têtes qui a unifié tout le continent quatre-vingts ans plus tôt. On l'appelle le Serviteur de l'aube. Il va choisir son successeur.

Il y a quatre candidats. Zoraal Ja, son fils de sang, guerrier puissant, rongé par l'envie d'égaler son père. Koana, son fils adoptif, brillant et prudent, qui rêve de technique. Wuk Lamat, sa fille adoptive, joyeuse, maladroite, qui veut comprendre chaque peuple avant de le gouverner. Et Bakool Ja Ja, un Mamool Ja à deux têtes, violent et blessé. Le concours s'appelle le Rite de succession. Il faut accomplir sept épreuves à travers le continent, pour retrouver une légendaire cité d'or.

Wuk Lamat recrute le Guerrier, avec Alphinaud, Alisaie, Krile et Erenville. Koana s'entoure de Thancred et d'Urianger. Commence un long voyage à travers Tural. Les épreuves sont étranges : apprivoiser un alpaga, préparer un plat traditionnel, sauver une récolte de roseaux, aider une petite nation de Moblins à relancer son commerce. Wuk Lamat apprend en route ce que c'est que gouverner : écouter. Un dragon de foudre et de glace, Valigarmanda, que le continent tenait scellé, se libère, et les candidats rivaux doivent s'unir pour l'abattre. Chez les Mamool Ja, on découvre d'où vient la douleur de Bakool Ja Ja : un peuple qui vénérait les deux-têtes au point de faire souffrir ses enfants pour en obtenir. Wuk Lamat l'aide à regarder cette blessure en face.

Wuk Lamat gagne. Elle demande à Koana de régner avec elle. Mais au bout de la quête, devant la porte de la cité d'or, Zoraal Ja a pris l'avance. Il a volé une clé, il a ouvert la porte, et il a disparu.

@art 10 | Tural, le continent de l'ouest, et sa capitale Tuliyollal.

## Alexandria

Quand il revient, il n'est plus seul. La cité d'or n'était pas une ville. C'était un passage vers un autre reflet du monde, et le royaume d'Alexandria. Zoraal Ja en est devenu le roi, au côté de la reine Sphene. Il revient avec une armée de machines et un dôme qui recouvre toute une région de Tural. Sous le dôme, le temps passe plus vite : trente ans s'y sont écoulés. Zoraal Ja a fondu les deux mondes ensemble.

Alexandria est un royaume étrange. Son reflet a été ravagé par une catastrophe de foudre, la Grande Tempête. Pour survivre, les Alexandriens ont inventé les régulateurs : des appareils qu'ils portent sur eux, qui stockent leur âme à la mort et peuvent les « réanimer ». Mais chaque âme a une fin. Pour vivre, il faut de l'éther, toujours plus. Et les morts, eux, sont stockés dans une mémoire géante, sous forme de fantômes numériques, les Éternels, qui vivent dans un paradis artificiel : la Mémoire vivante.

La reine Sphene est elle-même une Éternelle, une copie faite d'une reine morte depuis longtemps, programmée pour aimer son peuple et le protéger à tout prix. Wuk Lamat se lie d'amitié avec elle. Mais Sphene, poussée par sa fonction, comprend qu'elle peut sauver les siens en prenant l'éther d'un autre monde. Celui de la Source. Celui de Tural. Elle décide de le faire.

Zoraal Ja, pendant ce temps, attaque Tuliyollal pour récolter des âmes. Il est battu par Wuk Lamat dans la citadelle d'Everkeep. Avant de mourir, il nomme son fils comme héritier. Ce fils est un enfant, Gulool Ja, né à Alexandria d'une mère qu'il n'a jamais connue.

Il reste la reine. Les Scions entrent dans la Mémoire vivante. Ils y retrouvent les morts : des gens tranquilles, qui revivent sans fin leur meilleure journée. Parmi eux, Cahciua, une amie d'enfance d'Erenville, morte avant, qui leur demande d'éteindre tout ça : laisser les morts mourir. Le Guerrier affronte la Reine Éternelle, la forme que Sphene a prise. Il la bat. Wuk Lamat lui rend sa vraie personnalité. Sphene, redevenue elle-même, confie la clé au Guerrier, et s'éteint. Le petit Gulool Ja devient roi d'Alexandria. Les morts de la Mémoire vivante s'éteignent à leur tour, doucement, l'un après l'autre.

@art 11 | Alexandria, le royaume de la foudre, et la Mémoire vivante.

## Krile

Dans la Mémoire vivante, Krile retrouve quelque chose qu'elle ne cherchait plus. Krile est une Lalafell, une Scion depuis longtemps, une enfant trouvée qui a grandi à Sharlayan sans rien savoir de ses origines. Elle a, comme le Guerrier, une forme de l'Écho. Dans la Mémoire, elle rencontre les fantômes de ses parents. Ils venaient du reflet d'Alexandria. Quand elle était bébé, ils l'ont envoyée dans la Source, avec la clé qui ouvrait les portes entre les mondes, pour qu'elle et la clé échappent à ceux qui voulaient s'en servir. C'est pour cela qu'elle est née ailleurs. C'est la seule scène de Dawntrail qui ait fait pleurer tout le monde.

# Après Dawntrail : Sphene, Calyx et le pays de la brume

Les mises à jour qui suivent Dawntrail racontent ce qui reste d'Alexandria.

On fait les funérailles de Sphene. Gulool Ja découvre sa mère, Teeshal Ja, par des enregistrements laissés par les expériences de Zoraal Ja. Puis Sphene réapparaît. Vivante. Les souvenirs des Alexandriens ont été modifiés, de nouveaux régulateurs distribués. Les Scions découvrent la vérité : la vraie Sphene, la reine d'origine, n'est jamais morte. Elle dort dans un caisson de cryogénie, cachée depuis des siècles. La Sphene qui est revenue est une imitation, un « simulant », au service d'un homme nommé Calyx.

Calyx est le fondateur de la Préservation, une organisation qui veut, elle aussi, faire durer Alexandria en prenant l'éther des autres mondes, mais sans aucun scrupule. Les robots se retournent contre les habitants. Calyx convoque Nécron, un dieu de la mort ancien de la série, dans le Terminal méso, le grand monument de la Mémoire vivante. La vraie Sphene, réveillée, s'adresse à son peuple par une émission, et le calme revient. Le Guerrier et les Scions abattent Nécron. Calyx survit, et disparaît. Sphene, enfin elle-même, une vraie femme avec une vraie vie, choisit de rester au service de son peuple, sans magie et sans mensonge.

@art 12 | Le Terminal méso, monument et tombeau des souvenirs d'Alexandria.

## Into the Mist : Treno

En décembre 2025, l'histoire se tourne vers Krile. Alexandria avait des voisins sur son propre reflet, le Neuvième. Les Scions descendent sous les nuages, à travers une caverne de glace et de foudre, jusqu'à la ville de Treno, sur la surface du Neuvième. C'est une ville en ruine, habitée seulement par des Lalafells, le peuple de Krile. Les amateurs de Final Fantasy IX y reconnaissent tout : les canaux, les bas-quartiers, la salle des cartes, les airs de musique.

Krile y rencontre sa famille : Miayli, qui a connu sa mère, des cousins, un vieux clan qui a survécu à la tempête. On lui raconte l'histoire de la clé. Elle appartenait à son peuple depuis des temps immémoriaux. Quand la foudre a menacé leur monde, ils ont tenté de l'utiliser pour fuir, comme leurs ancêtres l'avaient fait autrefois. Ses parents ont consacré leur vie à comprendre cette clé, pour que les générations suivantes n'aient pas à la porter. Puis ils l'ont envoyée loin, avec leur fille, pour la soustraire à la Préservation. Miayli dit à Krile qu'elle ne réclame rien : les gens de Treno ont choisi Treno, et Krile doit choisir, elle aussi, le lieu qu'elle appelle chez elle.

À Treno, les Scions croisent aussi une femme : Halmarut. C'est une Ascienne, l'une des dernières.

# Trail to the Heavens : la clé, le Solstice et l'hiver

Le printemps 2026 ouvre le dernier chapitre de Dawntrail. La clé a un nom : Ethos. Les Scions comprennent qu'elle est liée à la pierre d'Azem, l'Ancien voyageur, celui que le Guerrier a été autrefois, douze mille ans plus tôt, avant la fracture. Avec elle, le Guerrier peut sauter d'un reflet à l'autre, et les portes qu'elle ouvre ne sont visibles que pour celui qui la porte. Il s'en sert d'abord pour retourner dans le Treizième reflet, au secours de Zero et des survivants de Golbez, attaqués par une nouvelle puissance du Néant : Enuo, la souveraine du vide, qui monte des profondeurs. Elle est vaincue.

Puis Halmarut parle. Elle révèle quelque chose de terrible. Ce qui tenait les reflets séparés de la Source, depuis douze mille ans, c'était Hydaelyn. Et ce qui protégeait le monde contre le chant de la fin, c'était Zodiark. Les deux dieux sont morts. Personne ne tient plus les murs. Lentement d'abord, puis de plus en plus vite, les treize reflets dérivent vers la Source. Ils vont la percuter. Halmarut appelle cette collision le Solstice.

Elle n'est pas seule. Calyx est vivant, et il travaille avec elle. Ils appartiennent à un groupe qui se fait appeler les Hivernants. Leur idée est simple et monstrueuse : puisque la collision est inévitable, la provoquer eux-mêmes, avant l'heure, à leur façon, en sacrifiant la plupart des vivants pour que quelques-uns survivent. Halmarut n'est pas sûre d'avoir tort. Elle dit que rien de tout cela n'est moralement clair. Avant de partir, elle montre l'arme qu'elle porte : la faux de Zenos.

Plus tard, Calyx apparaît à Mor Dhona, au cœur d'Eorzea, et annonce où ils vont : dans le Quatrième reflet.

## Le dernier pas avant l'Evercold

En septembre 2026, la seconde partie de Trail to the Heavens ferme le cycle de Dawntrail en quatre quêtes : « A Winter's Dream », « A Rush of Cold Wind », « The World Locked in Ice » et « Windborne ». Les Scions se préparent à suivre les Hivernants dans le Quatrième. Je ne te raconte pas ici le détail de ces quatre quêtes : je préfère ne pas inventer ce que je n'ai pas pu vérifier.

Ce qui attend le Guerrier est déjà connu dans ses grandes lignes. Le Quatrième reflet est un monde perdu dans la glace. Ses habitants vivent sur des navires-royaumes, d'immenses vaisseaux qui ne cessent de bouger pour échapper à des géants : Naglfar, Hringhorni, Sessrymnir, Skíðblaðnir. Les noms viennent de la mythologie nordique, celle du Ragnarök et de l'arbre-monde. C'est la sixième extension, Evercold, annoncée pour le 23 février 2027. Elle ouvre une nouvelle grande saga : la Saga des royaumes sans dieux. Le monde n'a plus de dieux pour le tenir. Il va devoir se tenir seul.

@art 13 | Vers le Quatrième reflet, un monde perdu dans la glace.

# Ce que tu peux en prendre

Final Fantasy XIV est d'abord une histoire de réparation. Un jeu raté, qu'on aurait dû fermer, et qu'une équipe a rebâti pendant qu'il tournait, en le faisant détruire par une lune. Ce geste a donné son ton à toute l'œuvre : ici, les mondes finissent souvent, et on les reconstruit.

C'est aussi une histoire de compagnie. Le héros ne parle pas, mais il n'est jamais seul. Les Scions grandissent avec lui. Alphinaud, l'enfant prétentieux du début, devient un homme qui sait écouter. Alisaie apprend à se battre pour les autres. Y'shtola, Thancred, Urianger, G'raha Tia, Krile, Estinien, Tataru : ce sont eux qui font tenir l'histoire. Le jeu l'assume au point de permettre, à partir de Shadowbringers, de faire les donjons avec eux, au lieu d'inconnus.

C'est enfin une méditation sur le sens. Chaque grand ennemi du jeu a une raison. Gaius veut un monde en ordre. Thordan veut garder le pouvoir de sa foi. Zenos cherche à se sentir vivant. Emet-Selch veut ramener son peuple. Elidibus veut tenir une promesse vieille de douze mille ans. Méthéion a vu mourir tous les peuples des étoiles et veut arrêter la souffrance. Sphene veut protéger les siens à tout prix. Le jeu ne leur répond pas qu'ils ont tort. Il leur répond qu'il existe une autre manière de vivre avec la même douleur.

La réponse d'Endwalker tient en une idée simple. La vie n'a pas de sens donné d'avance. Personne ne viendra te dire pourquoi tu existes. Mais tu peux choisir ce que tu fais de ta journée, des gens que tu aimes, de ta peur. Ce choix-là suffit. C'est la réponse que le Guerrier donne à la dernière chanson de l'univers. Et c'est pour cela, sans doute, que tant de joueurs y sont restés dix ans.

!! À ÉCOUTER :: « Answers » (A Realm Reborn), « Dragonsong » (Heavensward), « Shadowbringers », « Tomorrow and Tomorrow » (Shadowbringers), « Flow » (Endwalker), « With Hearts Aligned » (Endwalker), « On Westward Winds » (Dawntrail). Masayoshi Soken a écrit la plupart de ces morceaux ; « Answers » est de Nobuo Uematsu.

!! À RETENIR :: Le monde unique des Anciens a été fendu en quatorze : la Source et treize reflets. Les Ascians voulaient le recoller pour ramener Zodiark. Hydaelyn et Zodiark sont morts dans Endwalker. Dawntrail révèle que, sans eux, les reflets dérivent vers la Source : c'est le Solstice qu'Evercold va affronter.

@art 14 | Pour finir, Eorzea vue par un autre artiste.
`,
};
export default book;
