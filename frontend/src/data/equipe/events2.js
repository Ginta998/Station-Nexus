// Les events croisés, deuxième fournée (8 décembre 2026) : plus de frictions, et des réconciliations qui se font sans le dire.
// Chaque paire a sa friction concrète (voir la Bible, « Les liens ») :
//   Sayuri / Rei : la grande sœur qui protège trop, la cadette qui prend des risques seule.
//   Sayuri / Élise : une méfiance ancienne (Élise a construit les machines du Flux), devenue respect, jamais tout à fait guérie.
//   Inès / Mina : la vitrine contre la course ; une œuvre à la fois contre « viens, viens, viens ».
//   Rei / Élise : les plans trop compliqués ; et ce qu'un artefact a le droit de compter.
//   Sayuri / Mina : la prudence contre l'enthousiasme.
// Une dispute n'est jamais résolue par un discours : par un geste (une tasse poussée, une clé rangée, un café trop sucré).

export const EVENTS2 = [
  // ---------------- dans l'Atelier (Rei) ----------------
  { id: "soutes_dispute", titre: "Les Soutes", host: "rei", where: ["atelier"], nodes: {
    a: { who: "sayuri", expr: "serieuse", say: "*Sayuri entre sans frapper. C'est la première fois.*\nElle pose sur l'établi une lampe frontale. Encore pleine de poussière grise.\n« Les Soutes. Seule. Cette nuit. »", next: "b" },
    b: { who: "rei", expr: "inquiete", say: "*Rei ne lève pas les yeux de son moteur.*\n« Il me fallait une pièce. Elle n'existe plus que là-bas. »", next: "c" },
    c: { who: "sayuri", expr: "serieuse", say: "« Il y a des Stations éteintes, en bas. Des couloirs qui ne mènent plus nulle part. »\n*Sa main se referme sur le bord de l'établi.*\n« Tu me préviens. Toujours. »", next: "d" },
    d: { who: "rei", expr: "rougit", say: "*Rei pose sa clé. Trop fort.*\n« Tu n'es pas maman. »", next: "e" },
    e: { who: "sayuri", expr: "neutre", say: "*Silence. Le moteur tourne encore un peu, puis s'arrête.*\nSayuri reprend la lampe. Ressort. Elle ne claque pas la porte. C'est pire.", next: "f" },
    f: { who: "rei", expr: "inquiete", say: "*à ⟨toi,¦vous,⟩ sans ⟨te¦vous⟩ regarder :*\n« J'ai dit un truc nul. »\n*Elle fixe la porte un long moment. Puis elle sort une tasse. Le sucre. Beaucoup de sucre.*\n« Demain matin, c'est moi qui fais le café. »", next: "@start" },
  } },
  { id: "elise_compteur", titre: "Ce qu'un artefact a le droit de compter", host: "rei", where: ["atelier"], createur: true, nodes: {
    a: { who: "elise", expr: "heureuse", say: "*Élise dépose une petite boîte sur l'établi. Un écran rond, une aiguille.*\n« Il mesure combien de temps chaque visiteur reste sur chaque page. À la seconde près. »", next: "b" },
    b: { who: "rei", expr: "serieuse", say: "*Rei ouvre la boîte. Regarde dedans. La referme.*\n« Je ne l'installe pas. »", next: "c" },
    c: { who: "elise", expr: "inquiete", say: "« Rei, c'est utile. Le créateur saurait ce qui plaît. »", next: "d" },
    d: { who: "rei", expr: "serieuse", say: "« Il saurait aussi qui est resté dix minutes sur une page, à trois heures du matin. Et pourquoi. »\n*Elle pousse la boîte vers Élise.*\n« Les gens ne viennent pas ici pour être comptés. »", next: "e" },
    e: { who: "elise", expr: "neutre", say: "*Élise regarde la boîte longtemps. Ses doigts tapotent le couvercle.*\nPuis elle la reprend sous le bras.\n« Tu as raison. Je l'ai construite trop vite. Comme avant. »", next: "f" },
    f: { who: "rei", expr: "sourire", say: "*à ⟨toi,¦vous,⟩ quand Élise est partie :*\n« Les Chiffres de ⟨ta¦votre⟩ Station comptent des visites, pas des personnes. C'est voulu. On s'est déjà disputées pour ça, elle et moi. On se disputera encore. »", next: "@start" },
  } },
  { id: "ines_lecture", titre: "Le manuscrit sur l'établi", host: "rei", where: ["atelier"], createur: true, if: (c) => !!c.ms, nodes: {
    a: { who: "ines", expr: "neutre", say: (c) => `*Inès est là, sur le seuil, son registre contre la poitrine. Son regard s'est posé sur l'écran. Sur « ${c.ms || "ton manuscrit"} ».*\n« C'est un manuscrit. »`, next: "b" },
    b: { who: "rei", expr: "rougit", say: "*Rei se plante devant l'écran, bras écartés. Trop tard, mais quand même.*\n« Non. Enfin si. Mais non. Il n'est pas prêt. »", next: "c" },
    c: { who: "ines", expr: "serieuse", say: "« Je ne lisais pas. Je regardais la mise en page. »\n*un temps*\n« Le titre du chapitre trois est en gras. Les autres non. »", next: "d" },
    d: { who: "rei", expr: "inquiete", say: "« Inès ! »\n*Inès tourne les talons. Sur le pas de la porte, sans se retourner :*\n« Quand ce sera prêt, j'aimerais beaucoup le lire. Seulement si on m'y invite. »", next: "e" },
    e: { who: "rei", expr: "sourire", say: "*à ⟨toi¦vous⟩ :* « Ici, personne ne lit rien sans que ⟨tu¦vous⟩ le ⟨décides.¦décidez.⟩ Même pas elle. Mais… le chapitre trois, ⟨tu¦vous⟩ ⟨devrais¦devriez⟩ vérifier. Elle a toujours raison sur les lettres. »", next: "@start" },
  } },
  { id: "sayuri_repos", titre: "Trop de tâches", host: "rei", where: ["atelier"], createur: true, if: (c) => c.taches >= 6, nodes: {
    a: { who: "sayuri", expr: "neutre", say: (c) => `*Sayuri jette un œil au tableau des tâches. Compte du bout du doigt. S'arrête à ${c.taches || "beaucoup"}.*`, next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "« Rei. Il y en a trop. »\n« Ce sont ses tâches, pas les miennes. »\n« Justement. »", next: "c" },
    c: { who: "rei", expr: "inquiete", say: "*Rei se gratte la nuque.*\n« …Elle n'a pas tort. Une Station, c'est un marathon. Pas un sprint dans un couloir en feu. »", next: "d" },
    d: { who: "sayuri", expr: "sourire", say: "*à toi :* « Choisis-en trois pour aujourd'hui. Les autres attendront. Elles savent attendre. Toi, tu as le droit de t'arrêter. »", next: "@start" },
  } },
  { id: "elise_nuit", titre: "La tasse de minuit", host: "rei", where: ["atelier"], if: (c) => c.h >= 23 || c.h < 2, nodes: {
    a: { who: "elise", expr: "sourire", say: "*Une tasse fumante apparaît sur l'établi. Puis une deuxième, un peu plus loin. Pour toi.*\nÉlise ne dit rien. Elle s'assoit sur la caisse à outils.", next: "b" },
    b: { who: "rei", expr: "neutre", say: "« C'est du jasmin ? À minuit ? »\n« C'est de la camomille. Il est minuit. »", next: "c" },
    c: { who: "elise", expr: "neutre", say: "*Elle regarde l'écran, puis toi, par-dessus ses lunettes bleues.*\n« Je ne vais pas te dire d'aller dormir. Je vais juste rester là. Jusqu'à ce que tu en aies envie. »", next: "@start" },
  } },
  { id: "mina_courrier", titre: "Le courrier de Mina", host: "rei", where: ["atelier"], createur: true, if: (c) => c.inbox >= 3, nodes: {
    a: { who: "mina", expr: "serieuse", say: (c) => `*Mina entre avec un classeur à onglets de couleur.*\n« ${c.inbox ? c.inbox + " idées" : "Plusieurs idées"} attendent dans votre Inbox. Je les ai imprimées et classées : par urgence, puis par beauté. »`, next: "b" },
    b: { who: "rei", expr: "neutre", say: "« Mina, l'Inbox n'est pas en papier. »\n« Maintenant, elle est rangée. Ce n'est pas la même chose. »", next: "c" },
    c: { who: "mina", expr: "sourire", say: "*Elle ouvre le classeur au premier onglet, rouge.*\n*à vous :* « Celle-ci. Commencez par celle-ci. Les autres peuvent attendre ; elles sont classées. »", next: "@start" },
  } },
  { id: "rei_cle_nouvelle", titre: "Une clé de plus", host: "rei", where: ["atelier"], createur: true, nodes: {
    a: { who: "rei", expr: "neutre", say: "*Rei sort son trousseau. Énorme. Des clés de toutes les tailles, rouillées, dorées, tordues.*\nElle en choisit une, la tourne dans la lumière.", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*Sayuri, en passant dans le couloir, s'arrête.*\n« Tu en as combien, maintenant ? »\n« Deux cent douze. »\n« Tu les comptes ? »\n« Chaque soir. »", next: "c" },
    c: { who: "rei", expr: "rougit", say: "*Sayuri repart. Rei remet le trousseau à sa ceinture. Il tinte.*\n*à ⟨toi¦vous⟩ :* « Une clé par Station réparée. Celle de la ⟨tienne¦vôtre⟩ est là. Elle est petite. Elle tourne bien. »", next: "@start" },
  } },

  // ---------------- dans la Station publique (Inès) ----------------
  { id: "mina_cinq", titre: "L'itinéraire", host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "mina", expr: "heureuse", say: "*Mina apparaît à côté de vous, un itinéraire imprimé à la main.*\n« Si cette Station vous plaît, j'ai préparé la suite : la Station des marionnettes, puis celle du phare, puis celle où il pleut. Quarante minutes, pauses comprises. »", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "*Inès referme son registre. Le bruit est sec.*\n« Mina. Il n'a pas fini la première œuvre. »", next: "c" },
    c: { who: "mina", expr: "neutre", say: "« Une visite sans itinéraire, c'est une visite perdue. »\n« Une œuvre, ce n'est pas une étape. »", next: "d" },
    d: { who: "ines", expr: "neutre", say: "*Silence. Mina serre son itinéraire contre elle, sans le froisser.*\n*Inès ouvre un tiroir, en sort un petit ticket et le tend à Mina.*\n« Celle du phare. Tu me l'avais recommandée. Je l'ai lue. Elle est bonne. »", next: "e" },
    e: { who: "mina", expr: "sourire", say: "*Mina prend le ticket. Ses épaules redescendent.*\n*à vous, tout bas :* « Elle les lit toutes, mes recommandations. Elle ne le dira jamais. Finissez celle-ci. L'itinéraire vous attendra. »", next: "@start" },
  } },
  { id: "elise_oeuvre", titre: "Faite avec une petite machine", host: "ines", where: ["station"], nodes: {
    a: { who: "elise", expr: "neutre", say: "*Élise est debout devant une vitrine. Immobile. Sa tasse refroidit dans sa main.*", next: "b" },
    b: { who: "ines", expr: "neutre", say: "« Elle vient presque tous les jours. Elle regarde les œuvres qui ont été faites avec ses outils. »\n*Inès baisse la voix.*\n« Elle cherche la preuve que ça a servi à quelque chose. »", next: "c" },
    c: { who: "elise", expr: "sourire", say: "*Élise se tourne vers toi. Ses yeux brillent un peu derrière les verres bleus.*\n« Le nom est dessus. Tu vois ? En bas, à droite. Le nom est dessus. »", next: "@start" },
  } },
  { id: "mina_soutien", titre: "Personne n'est obligé", host: "ines", where: ["station"], visiteur: true, nodes: {
    a: { who: "mina", expr: "sourire", say: "*Mina, à côté de vous, d'une voix posée :*\n« Pour votre information : on peut soutenir cette Station. Un abonnement, un geste ponctuel. C'est ainsi qu'elles restent allumées. »", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "« Mina. Il vient d'arriver. »\n*Inès pose sa plume.*\n« Personne n'est obligé. Lire, regarder, revenir : c'est déjà beaucoup. »", next: "c" },
    c: { who: "mina", expr: "neutre", say: "« Je présente les options. C'est de l'information. »\n« Tu présentes les options avant qu'il ait vu une seule œuvre. »", next: "d" },
    d: { who: "ines", expr: "sourire", say: "*à ⟨toi¦vous⟩ :* « Elle a raison sur le fond. Mais revenir, et en parler à quelqu'un, garde aussi une Station allumée. Plus qu'on ne croit. »", next: "@start" },
  } },
  { id: "ines_anonyme_nuit", titre: "La fiche de minuit", host: "ines", where: ["station"], if: (c) => c.h >= 23 || c.h < 4, nodes: {
    a: { who: "ines", expr: "neutre", say: "*La salle est vide. Une seule lampe. Inès écrit une fiche, très lentement, en lettres rondes.*\n« Anonyme. Nexus. Vers 4012. Encre sur papier. »", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "*Elle souffle sur l'encre. Range la fiche dans une boîte. La boîte est presque pleine.*\n« Une œuvre retrouvée dans le Flux, ce matin. Personne pour la signer. »", next: "c" },
    c: { who: "ines", expr: "sourire", say: "*Elle relève la tête vers ⟨toi.*\n«¦vous.*\n«⟩ Ici, tout porte un nom. C'est pour cela que je reste debout si tard. Pour me souvenir que c'est possible. »", next: "@start" },
  } },
  { id: "sayuri_visite", titre: "Un visiteur trop pressé", host: "ines", where: ["station"], nodes: {
    a: { who: "sayuri", expr: "serieuse", say: "*Sayuri traverse la salle. S'arrête près d'Inès. Lui parle sans tourner la tête.*\n« Quelqu'un a essayé d'ouvrir quarante pages en une minute. »", next: "b" },
    b: { who: "ines", expr: "inquiete", say: "« Un lecteur pressé ? »\n« Un robot. Il voulait tout emporter. Il est ralenti. »", next: "c" },
    c: { who: "ines", expr: "neutre", say: "*Inès reprend sa plume.*\n« Les vrais lecteurs, eux, ne sont jamais pressés. »\n*Sayuri repart. Pour la première fois de la journée, elle a presque souri.*", next: "@start" },
  } },
  { id: "rei_vitrine", titre: "La vitrine qui grince", host: "ines", where: ["station"], nodes: {
    a: { who: "rei", expr: "heureuse", say: "*Rei ouvre une vitrine. La charnière grince. Elle sort une burette de sa poche.*\n« Une goutte. Juste une goutte. »", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "« Pas sur le bois. »\n« Pas sur le bois. »\n« Et pas sur l'étiquette. »\n« Inès, je fais ça depuis l'âge de six ans. »", next: "c" },
    c: { who: "ines", expr: "sourire", say: "*La charnière se tait. Inès passe un doigt sur la vitre, vérifie. Rien.*\n« …Merci, Rei. »\n*Rei repart en sifflant faux. Inès la suit des yeux jusqu'au bout du couloir.*", next: "@start" },
  } },

  // ---------------- Sécurité, Paramètres, Tour (Sayuri) ----------------
  { id: "elise_permis", titre: "La vérification", host: "sayuri", where: ["securite", "tour"], nodes: {
    a: { who: "elise", expr: "neutre", say: "*Élise pose un dossier sur la console. Sept pages. Le plan d'un nouvel artefact.*\n« Tu veux bien regarder ce qu'il a le droit de toucher ? »", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "*Sayuri ne prend pas le dossier.*\n« Tes machines ont déjà ouvert des portes qu'elles n'auraient pas dû ouvrir. »", next: "c" },
    c: { who: "elise", expr: "inquiete", say: "*Élise reste là. Les mains jointes. Elle ne se défend pas.*\n« Je sais. C'est pour ça que je te l'apporte avant. À toi. »", next: "d" },
    d: { who: "sayuri", expr: "neutre", say: "*Un long silence. Les écrans ronronnent.*\nSayuri tire le dossier vers elle. Du bout des doigts.\n« Laisse-le. Je regarde ce soir. »", next: "e" },
    e: { who: "elise", expr: "sourire", say: "*Élise s'en va. Sur la console, à côté du dossier, il y a maintenant une tasse de café. Froid. Comme Sayuri l'aime.*", next: "@start" },
  } },
  { id: "mina_theme", titre: "La charte graphique", host: "sayuri", where: ["parametres"], nodes: {
    a: { who: "mina", expr: "serieuse", say: "*Mina, derrière Sayuri, un nuancier à la main.*\n« Sayuri, votre page de sécurité n'est pas dans la charte. Ce rouge n'existe nulle part ailleurs dans la Station. »", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "« C'est fait exprès. Le rouge, c'est pour les alertes. »", next: "c" },
    c: { who: "mina", expr: "neutre", say: "« Un rouge un peu plus doux, alors. »\n« Mina. »\n*Mina range son nuancier. Elle note quelque chose. Elle reviendra.*", next: "d" },
    d: { who: "sayuri", expr: "sourire", say: "*à toi, quand Mina a disparu :*\n« Toi, tu fais ce que tu veux. C'est ta Station. Le thème, les couleurs, la police : rien de ce que tu changes ici ne touche à la sécurité. »", next: "@start" },
  } },
  { id: "ines_signalement", titre: "On prévient d'abord", host: "sayuri", where: ["tour"], nodes: {
    a: { who: "ines", expr: "serieuse", say: "*Inès pose une fiche sur la console.*\n« Une œuvre a été signalée. Un visiteur dit qu'elle n'est pas pour tous les âges. »", next: "b" },
    b: { who: "sayuri", expr: "serieuse", say: "« Je la masque. Tout de suite. »\n« Non. On prévient d'abord l'auteur. »", next: "c" },
    c: { who: "sayuri", expr: "neutre", say: "« Et si le visiteur avait raison ? Un enfant pourrait tomber dessus. »\n« Et s'il avait tort ? On aurait effacé quelqu'un. Encore. »", next: "d" },
    d: { who: "ines", expr: "neutre", say: "*Elles se regardent. Ni l'une ni l'autre ne cède.*\nPuis Sayuri tape quelque chose. Lentement.", next: "e" },
    e: { who: "sayuri", expr: "neutre", say: "« La classification passe en dix-huit ans pour l'instant. Rien n'est retiré. L'auteur a un message. Il décide. »\n*Inès hoche la tête. Une fois. Pour elles, c'est une poignée de main.*", next: "@start" },
  } },
  { id: "rei_armure", titre: "La burette", host: "sayuri", where: ["securite", "tour"], nodes: {
    a: { who: "rei", expr: "neutre", say: "*Rei passe derrière Sayuri. Son épaulière gauche grince quand elle tend le bras vers un écran.*\nRei sort sa burette. La lève.", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "« Laisse. »\n« Ça grince depuis deux ans. »\n« Je sais. »", next: "c" },
    c: { who: "rei", expr: "sourire", say: "*Rei range la burette. Elle ne demande pas pourquoi. Elle sait.*\nCe grincement, la nuit, dans les couloirs, c'est comme ça qu'elle sait que sa sœur passe.", next: "@start" },
  } },
  { id: "mina_lien_secu", titre: "Deux x", host: "sayuri", where: ["securite"], nodes: {
    a: { who: "mina", expr: "serieuse", say: "*Mina pose son téléphone devant Sayuri, l'écran tourné vers elle.*\n« Une fausse Station imite la nôtre. Station Nexxus, deux x. Elle propose « une Station gratuite à vie ». J'ai déjà prévenu les visiteurs qui l'ont reçue. »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*Sayuri lit l'adresse. Hoche la tête, une fois.*\n« Tu l'as vue avant moi. »\n« Je relis tout deux fois. »", next: "c" },
    c: { who: "sayuri", expr: "sourire", say: "*à toi :* « Rien de gratuit à vie. Personne de chez nous ne te demandera ton mot de passe. Jamais. Et si quelqu'un te presse, c'est un faux. »", next: "@start" },
  } },
  { id: "sayuri_rire", titre: "Le rire dans le couloir", host: "sayuri", where: ["securite", "parametres", "tour"], nodes: {
    a: { who: "sayuri", expr: "neutre", say: "*Un fracas dans le couloir. Des boulons qui roulent. La voix de Rei : « Ça va ! Ça va ! C'est voulu ! »*", next: "b" },
    b: { who: "sayuri", expr: "sourire", say: "*Sayuri ferme les yeux. Ses épaules tremblent.*\nUn son sort d'elle. Bref. Étouffé dans son poing.\nUn rire.", next: "c" },
    c: { who: "sayuri", expr: "rougit", say: "*Elle se racle la gorge. Remonte ses lunettes du majeur.*\n« Tu n'as rien entendu. »", next: "@start" },
  } },
];
