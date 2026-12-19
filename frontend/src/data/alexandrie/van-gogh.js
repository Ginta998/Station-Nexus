const book = {
  id: "van-gogh", title: "Van Gogh", sub: "Un grand feu dans l'âme", room: "art", type: "recit", cote: "AR-015", color: 50, emblem: "麦",
  about: "Auvers-sur-Oise, 28 juillet 1890. Dans une chambre mansardée de l'auberge Ravoux, un peintre hollandais de trente-sept ans, une balle dans le ventre, fume sa pipe à côté de son frère accouru de Paris. Vincent van Gogh raconte : le frère mort qui portait son nom, le marchand de tableaux renvoyé, le prédicateur trop pauvre pour les pasteurs, Sien, les mangeurs de pommes de terre, les estampes japonaises de Paris, la lumière d'Arles, Gauguin et l'oreille, l'asile de Saint-Rémy, la nuit étoilée vue derrière des barreaux, et Theo, toujours Theo. Récit imaginé à la première personne, à partir de ses huit cents lettres et du témoignage des proches : les faits sont vérifiés, les dialogues et quelques scènes du quotidien sont reconstruits autour de ces faits, les phrases de ses lettres sont citées dans leur langue d'origine ou traduites ici.",
  links: [
    { label: "Les lettres de Van Gogh, édition du musée Van Gogh", url: "https://vangoghletters.org/", note: "Toutes ses lettres, en ligne, avec les dessins qu'il y glissait. Le plus beau livre qu'il ait écrit sans le savoir." },
    { label: "Musée Van Gogh, Amsterdam", url: "https://www.vangoghmuseum.nl/fr", note: "La plus grande collection au monde, avec la plupart des tableaux de Theo." },
    { label: "La Nuit étoilée (1889), MoMA", url: "https://www.moma.org/collection/works/79802", note: "Peinte de mémoire, de jour, à l'asile de Saint-Rémy." },
    { label: "La Passion Van Gogh (2017)", note: "Un film d'animation entièrement peint à la main, dans son style, par cent peintres." },
    { label: "Antonin Artaud, Van Gogh, le suicidé de la société (1947)", note: "Un texte furieux et magnifique. À lire en sachant que c'est un poète qui parle." },
  ],
  pics: ["commons:Vincent van Gogh self-portrait", "commons:The Starry Night", "commons:Sunflowers Van Gogh", "commons:Wheatfield with Crows", "commons:The Potato Eaters"],
  text: String.raw`
# La chambre chez Ravoux

La chambre est minuscule. Sept mètres carrés, peut-être. Une lucarne dans le toit, un lit de fer, une chaise, une cuvette. Il fait une chaleur terrible sous les ardoises. C'est l'auberge des Ravoux, à Auvers-sur-Oise, au nord de Paris. Je loue cette chambre trois francs cinquante par jour, repas compris. J'y dors, et je peins dehors, dans les champs.

Hier soir, je suis rentré en me tenant le ventre. Les Ravoux m'ont vu passer, courbé. Ils sont montés. J'avais une balle dans le corps, sous les côtes. Le docteur Gachet est venu, et un autre médecin. Ils n'ont pas pu l'extraire. Ils ont écrit à Theo. Il est arrivé ce matin de Paris.

Nous sommes le lundi 28 juillet 1890. Je fume ma pipe. Theo est assis sur le lit, à côté de moi. Il me tient la main. Il pleure. Je lui parle en hollandais, pour que personne d'autre ne comprenne.

— Ne pleure pas. J'ai fait ça pour le bien de tous.

— Tais-toi, Vincent. Tu vas guérir. On va te soigner.

— Non. La tristesse durera toujours.

Il ne répond pas. Il me serre la main plus fort.

Je m'appelle Vincent Willem van Gogh. J'ai trente-sept ans. J'ai peint, en dix ans, plus de huit cents tableaux et plus de mille dessins. Je n'en ai vendu qu'une poignée. Je ne suis rien. Je n'ai jamais rien été que le frère de Theo. Mais dans cette chambre étouffante, avec la balle qui me brûle, je vais te raconter, une dernière fois, ce que j'ai cherché.

# L'autre Vincent

Je suis né le 30 mars 1853, à Zundert, un village du Brabant, dans le sud des Pays-Bas. Mon père était pasteur protestant. Ma mère peignait des aquarelles de fleurs.

Un an avant moi, jour pour jour, le 30 mars 1852, ma mère avait mis au monde un garçon mort-né. On l'avait appelé Vincent Willem. Comme moi. On l'avait enterré dans le petit cimetière, à côté de l'église où mon père prêchait.

Chaque dimanche, en allant au temple, je passais devant sa tombe. Une pierre avec mon nom dessus, et ma date de naissance, à un an près. Je ne sais pas ce que ça fait à un enfant. Je sais que je me suis toujours senti de trop. Comme si j'avais pris la place d'un autre.

J'étais un enfant renfrogné, solitaire. Je partais seul dans la lande, pendant des heures, observer les insectes, les oiseaux, les plantes. Je rapportais des scarabées dans des boîtes. Ma sœur disait que j'étais étrange. Mon petit frère Theo, de quatre ans plus jeune, me suivait partout.

# Le marchand

À seize ans, mon oncle m'a fait entrer chez Goupil, une grande maison qui vendait des tableaux et des gravures, à La Haye. J'étais commis. J'emballais des reproductions, je les vendais. Puis on m'a envoyé à Londres, puis à Paris. J'aimais les tableaux. Je passais mes dimanches dans les musées.

À Londres, je suis tombé amoureux de la fille de ma logeuse, Eugénie Loyer. Elle était fiancée à un autre. Elle a ri de moi. Je ne m'en suis pas remis. Je suis devenu sombre, pieux, insupportable. Je lisais la Bible toute la journée. Je disais aux clients de la galerie que les tableaux qu'ils achetaient étaient mauvais.

En 1876, on m'a renvoyé. J'avais vingt-trois ans. Je n'étais plus rien.

# Le maître d'école de Ramsgate

Après Goupil, j'ai trouvé une place en Angleterre, à Ramsgate, au bord de la mer. Un petit pensionnat de garçons pauvres. On me logeait et on me nourrissait, sans salaire. J'enseignais le français, l'arithmétique, un peu de tout. Le soir, je surveillais les garçons qui se lavaient, et je leur racontais des histoires.

Le directeur, M. Stokes, m'envoyait réclamer les frais de pension chez les parents, dans les quartiers pauvres de Londres. J'y allais à pied, cent kilomètres et plus. Je voyais des familles dans des taudis, des enfants qui toussaient. Je revenais sans argent. Je n'avais pas osé demander.

— Monsieur Van Gogh, vous êtes revenu les mains vides.

— Monsieur Stokes, ils n'ont rien. Je ne pouvais pas leur prendre ce qu'ils n'ont pas.

— Alors à quoi me servez-vous ?

Il avait raison, de son point de vue. Je suis parti chez un pasteur méthodiste d'Isleworth, qui m'a laissé prêcher, une fois, dans son église. Mon premier sermon. J'avais choisi un psaume : je suis un étranger sur la terre. J'ai écrit à Theo que j'avais eu l'impression de sortir d'une cave obscure pour entrer dans la lumière du jour. Les fidèles, je crois, n'ont rien compris à ce que racontait ce jeune Hollandais à l'accent terrible. Mais moi, j'avais parlé.

# Le Borinage

J'ai voulu être pasteur, comme mon père. J'ai essayé d'étudier la théologie à Amsterdam. Il fallait apprendre le latin et le grec. Je n'y arrivais pas. Je me frappais le dos avec un bâton quand je trouvais que je n'avais pas assez travaillé. J'ai abandonné.

On m'a envoyé comme prédicateur laïc dans le Borinage, en Belgique, la région des mines de charbon. Les mineurs descendaient à sept cents mètres sous terre, des femmes et des enfants aussi. Ils mouraient de coups de grisou, de maladies des poumons. Ils vivaient dans des cabanes.

J'ai donné mes vêtements, mon argent, mon lit. J'ai dormi sur la paille, dans une cabane. Je ne me lavais plus. Je soignais les blessés après un accident. Je suis descendu au fond de la mine. Les mineurs m'appelaient « le Christ des charbonnages ».

Les inspecteurs de l'Église sont venus. Ils ont trouvé un homme sale, maigre, en haillons, qui vivait comme les plus pauvres. Ils ont jugé que c'était indigne d'un homme de Dieu.

— Monsieur van Gogh, vous discréditez la fonction.

— Je croyais que le Christ avait vécu parmi les pauvres.

— Le Christ n'était pas employé par le Comité d'évangélisation.

Ils m'ont renvoyé. Encore une fois.

# Le feu dans l'âme

L'été 1880, je n'avais plus rien. Plus de métier, plus d'Église, plus de famille. Mon père avait voulu me faire interner. Je ne parlais plus à Theo depuis un an. J'ai marché, des jours entiers, jusqu'en France, pour aller voir l'atelier d'un peintre que j'admirais, Jules Breton. Je suis arrivé devant sa maison. Je n'ai pas osé frapper. Je suis reparti.

Et puis j'ai écrit à Theo. Une longue lettre, en français. Je lui disais que je n'étais pas un paresseux. Que j'étais comme un oiseau en cage au printemps, qui sent qu'il y a quelque chose à faire, mais qui ne sait pas quoi. Et je lui écrivais ceci, que je pense encore :

> On peut avoir un grand foyer dans son âme et personne ne vient jamais s'y chauffer, et les passants n'en aperçoivent qu'un petit peu de fumée en haut par la cheminée et puis s'en vont leur chemin. | Lettre à Theo, juin 1880

Dans cette même lettre, je lui disais que j'avais recommencé à dessiner. Des mineurs, des paysans, des femmes qui portaient des sacs de charbon. J'avais vingt-sept ans. J'avais décidé de devenir peintre.

Theo a répondu. Il travaillait chez Goupil, à Paris. Il gagnait bien sa vie. À partir de ce jour, il m'a envoyé de l'argent tous les mois. Jusqu'à aujourd'hui. Dix ans. Je lui ai écrit plus de six cents lettres. Il m'a nourri, logé, habillé, il m'a acheté mes couleurs et mes toiles. En échange, je lui envoyais mes tableaux. Nous disions que c'était un marché. C'était de l'amour.

# Sien

À La Haye, en 1882, j'ai rencontré une femme dans la rue. Elle s'appelait Clasina Hoornik. On l'appelait Sien. Elle était enceinte, malade, elle avait déjà une petite fille, et elle se prostituait pour vivre. Je l'ai prise chez moi. Elle posait pour moi. J'ai fait un dessin d'elle, nue, assise, la tête dans ses bras, les seins tombants. Je l'ai appelé *Sorrow*, la douleur.

Ma famille a été horrifiée. Mon père, mon oncle, les gens de Goupil. Theo lui-même m'a supplié de la quitter. On menaçait de me couper les vivres.

— Tu vis avec une prostituée, Vincent.

— Je vis avec une femme qu'on a jetée à la rue. Et je l'ai ramassée.

Je voulais l'épouser. Au bout d'un an et demi, je suis parti. Elle retournait à la rue, elle buvait, j'étais malade, je n'avais pas d'argent pour deux. Je l'ai quittée en pleurant sur le quai de la gare. Je ne sais pas ce qu'elle est devenue. Je ne crois pas qu'elle ait eu une vie heureuse.

# Les mangeurs de pommes de terre

Je suis retourné chez mes parents, à Nuenen. Mon père m'a installé dans la buanderie, comme atelier. Je peignais des tisserands, des paysans, des mains, des têtes, des sabots. Des centaines d'études. Je voulais peindre les paysans comme Millet, avec leur dignité, leur fatigue, leur terre.

En 1885, j'ai peint un grand tableau. Une famille de paysans autour d'une table, sous une lampe à pétrole, qui mangent des pommes de terre dans un plat commun. Les couleurs sont sombres, terreuses, verdâtres, comme une pomme de terre pas épluchée. Les visages sont laids, osseux, les mains noueuses.

J'ai écrit à Theo que j'avais voulu montrer que ces gens, qui mangent leurs pommes de terre à la lumière d'une lampe, ont bêché la terre avec ces mains-là, qu'ils les plongent dans le plat. Que ce tableau parle d'un travail manuel, et d'une nourriture honnêtement gagnée.

Tout le monde l'a trouvé raté. Un ami peintre m'a écrit pour se moquer des proportions. Je me suis brouillé avec lui. Mon père est mort d'une attaque, cette même année, sur le pas de la porte. Nous nous étions beaucoup disputés. Je n'ai pas pu lui dire que je l'aimais.

# Paris

En 1886, je suis arrivé à Paris sans prévenir. J'ai envoyé un mot à Theo depuis le Louvre : je suis dans le salon carré, viens. Il m'a logé chez lui, à Montmartre.

À Paris, j'ai découvert la couleur. Les impressionnistes, que je ne connaissais que de nom. Monet, Pissarro, Degas. Et les plus jeunes, qui allaient plus loin : Seurat, qui peignait avec des petits points de couleur pure, Toulouse-Lautrec, Émile Bernard, Gauguin. J'ai abandonné mes bruns et mes verts sales. J'ai peint des fleurs, des autoportraits, des rues, des moulins, dans des couleurs de plus en plus vives.

Et j'ai découvert les estampes japonaises. Le marchand Siegfried Bing en vendait des milliers, pour presque rien. J'en ai acheté des centaines. Hokusai, Hiroshige. Des ponts sous la pluie, des pruniers en fleur, des vagues, des acteurs. J'en ai copié à l'huile. J'ai mis des estampes dans le fond du portrait du père Tanguy, le marchand de couleurs qui me faisait crédit.

— Pourquoi tu aimes tant les Japonais ? m'a demandé Theo.

— Parce qu'ils vivent dans la nature comme si eux-mêmes étaient des fleurs. Et parce qu'ils sont clairs. Leur peinture est claire comme de l'eau.

Paris m'épuisait. Je buvais trop, de l'absinthe surtout. Je fumais sans arrêt. Je me disputais avec tout le monde. Theo n'en pouvait plus de moi. Il a écrit à notre sœur que je rendais la vie impossible à la maison. Il avait raison. Je suis parti vers le sud, chercher le Japon.

# Arles

Je suis arrivé à Arles le 20 février 1888. Il neigeait. Je n'avais jamais vu de neige dans le Midi. Puis le printemps est arrivé, d'un coup. Les arbres fruitiers en fleur. La lumière.

Je n'avais jamais vu une lumière pareille. Le jaune. Le bleu. Le ciel était si profond, si intense. Les champs de blé, le soleil, les tournesols. J'ai peint comme un fou. Des vergers en fleurs, des ponts, des barques sur la plage des Saintes-Maries, des champs, des portraits du facteur Roulin et de sa famille, un café la nuit, éclairé au gaz, la terrasse sous les étoiles.

J'ai loué une maison, place Lamartine. Quatre pièces, peintes en jaune à l'extérieur. La Maison jaune. Je voulais en faire un atelier pour plusieurs peintres. Un atelier du Midi, où des artistes vivraient et travailleraient ensemble, comme des moines, en partageant tout. J'ai invité Gauguin. Pour l'accueillir, j'ai peint des tournesols dans des vases, pour décorer sa chambre. Plusieurs versions. Des tournesols jaunes sur fond jaune, sur fond bleu. Les tournesols, c'était ma façon de dire merci.

# Le facteur Roulin

À Arles, mon meilleur ami n'était pas un peintre. C'était le facteur, Joseph Roulin. Un grand homme barbu, avec une barbe en éventail comme un vieux Russe, un uniforme bleu à boutons dorés, une casquette marquée POSTES. Il buvait beaucoup, il chantait La Marseillaise, il était républicain enragé. Il venait au café de la gare, où je prenais mes repas.

— Monsieur Vincent, vous peignez encore des tournesols ? m'a-t-il demandé la première fois.

— Je peins ce qui est jaune. Vous voulez être peint, Roulin ?

— En uniforme ?

— En uniforme. Comme un roi.

Je l'ai peint plusieurs fois, et toute sa famille : sa femme Augustine qui berçait leur bébé, ses deux fils, le bébé Marcelle. J'ai dit à Theo que Roulin me faisait penser à Socrate. Un homme simple, qui pensait plus que bien des savants.

Après l'oreille, c'est Roulin qui est venu me voir à l'hôpital. C'est lui qui a écrit à Theo. C'est lui qui gardait les clés de la Maison jaune. Quand on l'a muté à Marseille, en janvier, il m'a serré dans ses bras, sur le quai de la gare, et il a pleuré dans sa barbe. J'ai écrit à Theo qu'il avait une voix qui avait quelque chose de pur et d'ému, comme une berceuse. Je ne l'ai jamais revu.

# Gauguin

Gauguin est arrivé le 23 octobre 1888. Theo lui payait le voyage et une pension, pour qu'il vienne me tenir compagnie. Gauguin avait besoin d'argent. Il est venu pour ça, je crois. Pas pour moi.

Pendant deux mois, nous avons vécu et peint ensemble. Nous allions peindre dehors, aux Alyscamps, dans les champs. Il cuisinait. Je tenais les comptes. Le soir, nous allions au café, ou au bordel, et nous parlions de peinture. Nous nous disputions de plus en plus. Il voulait peindre de mémoire, d'imagination. Moi, je voulais peindre devant la nature. Il méprisait les peintres que j'aimais. J'admirais ceux qu'il méprisait.

— Vous peignez trop vite, Vincent. Vous ne réfléchissez pas.

— Et vous, vous réfléchissez trop. Vous peignez des idées.

Il m'a fait un portrait en train de peindre des tournesols. Je me suis regardé dessus. J'ai dit : c'est bien moi, mais devenu fou.

Le 23 décembre, nous nous sommes disputés une dernière fois. Il est sorti. Il dit que je l'ai suivi dans la rue avec un rasoir. Je ne sais pas. Je ne me souviens pas bien. Je sais que je suis rentré, et que je me suis coupé l'oreille gauche. Une grande partie de l'oreille. Je l'ai enveloppée dans du papier journal. Je suis allé au bordel, et je l'ai donnée à une jeune femme qui y travaillait comme servante. Je lui ai dit de la garder précieusement.

On m'a retrouvé le lendemain matin, dans mon lit, couvert de sang. Gauguin est parti pour Paris sans me revoir. Nous nous sommes écrit, après. Nous ne nous sommes jamais revus.

# Saint-Rémy

Après l'oreille, j'ai fait d'autres crises. Des hallucinations, des moments où je ne savais plus où j'étais, où je croyais qu'on voulait m'empoisonner. Les voisins d'Arles ont fait une pétition pour qu'on m'enferme. Ils avaient peur du fou roux. La police a fermé la Maison jaune.

En mai 1889, je suis entré de moi-même à l'asile de Saint-Paul-de-Mausole, à Saint-Rémy-de-Provence. Un ancien monastère, avec un jardin et des champs autour. Theo payait. On m'a donné deux chambres : une pour dormir, une pour peindre.

Par la fenêtre de ma chambre, à travers les barreaux, je voyais un champ de blé, un mur, des oliviers, des cyprès, et les collines des Alpilles. J'ai peint ce paysage des dizaines de fois. Les cyprès, surtout. Je les trouvais beaux comme des obélisques égyptiens. Noirs, verts, en forme de flammes.

Une nuit, avant l'aube, j'ai regardé longtemps l'étoile du matin par la fenêtre. Le lendemain, en plein jour, j'ai peint un ciel de nuit. Un ciel immense, tourbillonnant, avec des étoiles énormes entourées de halos, une lune en croissant, un cyprès comme une flamme noire au premier plan, et un petit village endormi, avec un clocher pointu qui ressemble à ceux de Hollande. Je l'ai appelé *La Nuit étoilée*. Je ne le trouvais pas réussi. J'ai écrit à Theo que c'était une abstraction qui ne m'avait pas mené loin.

Les crises revenaient. Pendant certaines, j'avalais mes couleurs, mon pétrole. On m'enlevait le matériel. Entre les crises, je peignais. Je n'ai jamais peint pendant une crise. Je veux que tu le saches : ce n'est pas la folie qui a peint mes tableaux. C'est moi, entre deux folies.

# Le jardin de l'asile

À Saint-Rémy, il y avait un jardin, avec des pins, des lierres, des iris. Les premiers jours, on ne me laissait pas sortir de l'enceinte. Alors j'ai peint le jardin. Des iris violets, serrés les uns contre les autres, avec un seul iris blanc au milieu. J'ai peint aussi les couloirs vides de l'asile, avec leurs arcades, et les autres malades qui y erraient.

Il y avait un homme qui criait la nuit. Un autre qui ne parlait jamais. Un autre qui se croyait poursuivi. J'ai écrit à Theo que je n'avais plus peur de la folie, depuis que je voyais de près ceux qui en étaient atteints. Qu'ils s'entraidaient. Que quand l'un d'eux avait une crise, les autres le gardaient.

Le docteur Peyron, qui dirigeait l'établissement, est venu voir mes toiles.

— Monsieur Van Gogh, vous travaillez trop. Le repos fait partie du traitement.

— Docteur, le travail est mon seul repos. Quand je ne peins pas, je pense. Et quand je pense, je vais mal.

— Alors peignez, mais mangez.

Je mangeais mal. Je dormais mal. Mais je peignais, chaque jour où je le pouvais. En un an, à l'asile, j'ai fait cent cinquante tableaux. Theo les recevait en rouleaux, à Paris. Il les montrait à quelques amis. Un jour, il m'a écrit que Monet, qui les avait vus, trouvait mes tableaux les plus beaux de toute l'exposition des Indépendants. Je n'ai pas osé y croire.

# Les corbeaux

En janvier 1890, un jeune critique, Albert Aurier, a écrit un article sur moi. Un long article, enthousiaste, dans une revue parisienne. Il disait que j'étais un génie solitaire. J'ai été gêné. Je lui ai écrit pour dire qu'il exagérait, que d'autres méritaient plus que moi. Le même mois, à Bruxelles, une peintre, Anna Boch, a acheté un de mes tableaux, *La Vigne rouge*, pour quatre cents francs.

En mai, j'ai quitté l'asile. Je suis passé par Paris, j'ai vu Theo, sa femme Jo, et leur petit garçon, né en janvier. Ils l'ont appelé Vincent. Comme moi. Je suis allé m'installer à Auvers, près du docteur Gachet, un médecin ami des peintres, qui devait me surveiller. Il était plus mélancolique que moi.

En soixante-dix jours, à Auvers, j'ai peint plus de soixante-dix tableaux. L'église, les chaumières, les champs, le jardin de Daubigny, le portrait de Gachet, la fille des Ravoux. Et des champs de blé sous des ciels d'orage. L'un d'eux, avec des corbeaux noirs qui s'envolent au-dessus d'un champ de blé, sous un ciel bleu nuit, et un chemin qui se perd dans les épis. J'ai écrit à Theo que c'étaient d'immenses étendues de blé sous des ciels troublés, et que je n'avais pas eu besoin de me gêner pour chercher à exprimer de la tristesse, de la solitude extrême.

Theo avait des soucis. Son enfant était malade. Il voulait quitter Goupil, monter sa propre affaire. Il n'avait plus d'argent. Je me suis senti un poids. Une charge. Un vieux frère inutile, qui coûtait cher et qui ne rapportait rien.

# La balle

On me demandera ce qui s'est passé hier. Je ne dirai rien. J'ai dit aux gendarmes que je l'avais fait moi-même, et que ça ne regardait personne. Je ne veux accuser personne.

Certains, plus tard, raconteront d'autres histoires. Ils parleront d'un pistolet que je n'aurais pas pu me procurer, d'une blessure à un angle étrange, de jeunes gens qui se moquaient de moi dans les champs et qui avaient une arme. Je les laisse dire. Ce qui compte, c'est que je suis là, dans cette chambre, et que je ne veux pas qu'on me sauve.

# Ce que je te laisse

Theo est toujours là. Il m'a allumé une autre pipe. La chaleur est un peu tombée. On entend les Ravoux, en bas, servir le dîner aux clients.

Je te laisse ce que j'ai cherché. Pas la beauté. La vérité de ce que je voyais. Un champ de blé n'est pas joli. Il est vivant, il bouge, il brûle, il est plein de lumière et de mort. Une chaise de paille dans une chambre n'est pas un objet sans importance : c'est la chaise de quelqu'un, avec sa fatigue et ses jours. Un vieux paysan aux mains noueuses mérite d'être peint comme un roi.

Et je te laisse Theo. Si tu as la chance d'avoir quelqu'un qui croit en toi quand personne n'y croit, qui te nourrit sans rien te demander, qui t'écrit chaque semaine même quand tu ne réponds pas, dis-le-lui. Dis-le-lui souvent. Moi, je le lui ai écrit six cents fois, et j'ai peur que ce ne soit pas assez.

On ne vend pas de tableaux, Theo. Mais on aura peint. Et quelqu'un, un jour, verra ce qu'on voyait.

Je vais dormir un peu. Ne lâche pas ma main.
`,
};
export default book;
