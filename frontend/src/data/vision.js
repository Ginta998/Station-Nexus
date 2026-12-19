// Vision : les axes, et les premières pistes posées par Claude pour démarrer (elles deviennent des fiches comme les autres)
export const AXES = [
  ["station", "Station", "站", "Le produit : ce qu'on vit dans la Station"],
  ["ouverture", "Ouverture", "門", "Ouvrir au public et aux autres créateurs"],
  ["economie", "Économie", "貨", "Faire vivre la Station et ceux qui créent"],
  ["carriere", "Carrière", "道", "Ton métier d'auteur-réalisateur"],
  ["mondes", "Mondes", "界", "Tes univers et leurs œuvres"],
  ["communaute", "Communauté", "縁", "Ceux qui te suivent, et ceux qui reviennent"],
  ["soi", "Toi", "心", "Ton énergie, ta méthode, ton temps"],
];
// LA BOUSSOLE : le but de la Station, écrit une fois pour toutes, toujours en haut de la page Vision.
// À relire avant chaque chantier. Si une idée ne passe pas « Le test », elle attend.
export const BOUSSOLE = {
  titre: "Le Steam de l'art",
  phrase: "Station Nexus n'est pas un outil pour créateurs. C'est le lieu où un créateur et son public se rencontrent, et où l'argent circule entre eux.",
  inversion: "Les autres (vvd, Alhora, Vita Nuova, Writeo, Prosebound…) vendent un logiciel au créateur ; le public n'est qu'une vitrine au bout. Station Nexus part du couple créateur et fan : on gagne quand un fan découvre une œuvre, l'achète, s'abonne, soutient, revient.",
  piliers: [
    ["L'argent", "Acheter une œuvre, s'abonner à une Station, soutenir un projet, commander une édition spéciale : en direct, du fan au créateur."],
    ["Le flux", "Des sorties régulières côté créateurs, et chaque semaine de nouveaux fans qui arrivent par la marketplace."],
    ["Le public", "Le fan a un compte, une bibliothèque et une collection qui le suivent dans toutes les Stations."],
  ],
  decouverte: "On ne fait pas défiler des vignettes, on lance une création. Chaque œuvre est un monde qu'on ouvre comme un jeu (l'objet, la bande-annonce, les épisodes, le making-of, la musique). La découverte est une expérience, pas un fil.",
  verrou: "Un fan qui possède des œuvres de cinq créateurs ne part pas. Un créateur ne quitte pas l'endroit où ses acheteurs ont déjà un compte. Ça ne se code pas : ça s'accumule. Les fonctionnalités se copient en quelques semaines, pas ça.",
  niche: "Première niche : les artistes des conventions francophones (BD, manga, roman, illustration, musique, court-métrage) qui n'ont rien entre deux salons, en commençant par Tengoku Dōjō. La Station est leur stand, ouvert toute l'année.",
  test: "Est-ce que ça aide un fan à découvrir, acheter, s'abonner ou revenir ? Si non, ça attend.",
  pas: ["Une app SaaS de plus, pleine de fonctionnalités", "Un outil de worldbuilding", "Un Linktree plus joli"],
};
// LA MISSION (17 déc. 2026, dite par Brichel) : toujours en tête de la page Vision, et dans la bouche de chaque fille de l'Équipe.
export const MISSION_STATION = {
  titre: "Là où l'art prend vie",
  phrase: "Station Nexus est le lieu où un artiste se sent chez lui, s'inspire et a envie de créer, puis de publier ; et où son public vient le rejoindre.",
  points: [
    ["S'inspirer", "Un lieu inspirant avant tout : les images, les décors, la musique, la Radio, YouTube, Alexandrie. C'est pour ça qu'il y en a autant."],
    ["Créer, puis publier", "Chaque outil donne envie de faire, et se termine par une sortie sur la Station."],
    ["Être chez soi", "On modèle sa Station et son Atelier comme des Lego, sans dépendre de personne."],
    ["Respirer", "Le calme, la musique d'un monde, des objets qu'on a envie de toucher. Toujours lisible."],
    ["Élégant et futuriste", "« 2000 ans dans le futur », avec son versant années 90. Jamais une SaaS de plus."],
    ["Ne rien appauvrir", "Ce qui est construit reste entier, pour tous les créateurs, pas seulement pour un."],
    ["Se rencontrer", "Le créateur et son public, au même endroit : le Steam de l'art."],
  ],
  nexusOS: "Nexus OS, c'est l'Atelier : un bureau à soi où chaque artefact devient une appli. Sa mission : donner envie de créer, et le rendre beau, simple et solide.",
};
// La Boussole en un seul texte, librement réécrit par Brichel (titre = ligne « # », liste = lignes « - », **gras**)
export const BOUSSOLE_TXT = `# Le Steam de l'art

Station Nexus n'est pas un outil de plus. C'est le lieu où des créateurs créent, publient et vivent de leur art, et où leur public les rejoint.

**La mission.** Un lieu inspirant, où un artiste se sent chez lui, s'inspire et a envie de créer, puis de publier ; et où son public vient le rejoindre. S'inspirer (images, musique, Radio, YouTube, Alexandrie), créer puis publier, être chez soi, respirer, rester élégant et futuriste, ne rien appauvrir, se rencontrer. **Nexus OS**, l'Atelier, est le bureau à soi où chaque artefact est une appli : il donne envie de créer.

**La poupée russe.** Station Nexus contient trois lieux. La **marketplace**, où le public découvre et achète des créations. Le **Nexus Shop**, hors de toute Station, où les créateurs viennent installer des modules, des configurations et des kits (thèmes, albums, ateliers). Et les **Stations** : chacune a sa face publique (A) et son Atelier (B).

**Deux versants, dans l'ordre.**
- **1. Les créateurs** (maintenant) : tous les outils pour créer, sans excuse, et une Station où ils se sentent bien. Ce sont eux qui attireront le public.
- **2. Le public** (ensuite) : la marketplace, la bibliothèque, l'achat. Une création achetée se lance depuis la bibliothèque, sans repasser par la Station du créateur.
- **3. Réunir les deux** : modèle économique, formation des créateurs, financement de leur Station, puis les professionnels qui vendent leurs services.

**Modules et configurations.** Un module est une appli précise. Une configuration est un ensemble de modules pour un métier (BD, manga, peinture, roman, musique…) ; on passe de l'une à l'autre en un clic, et chacun peut bâtir son Atelier de zéro. Personne n'a tout : on installe ce dont on a besoin, on supprime le reste.

**Créer, pas collectionner.** Le worldbuilding pour le worldbuilding ne compte pas. Ce qui compte : ce qui pousse demain à créer, à publier sur sa Station, à nourrir son journal de bord. Chaque outil se termine par « Publier sur la Station ».

**L'exigence.** Pas d'outils faits à la va-vite : chaque module doit être vraiment puissant. Immersif, mais lisible : on ne cherche jamais pendant des heures.

**Découvrir autrement.** On ne fait pas défiler des vignettes, on lance une création : chaque œuvre est un monde qu'on ouvre comme un jeu.

**Avant chaque chantier.** Phase 1 : est-ce que ça aide un créateur à créer et à publier sur sa Station ? Phase 2 : est-ce que ça aide un fan à découvrir, acheter, revenir ? Si non, ça attend.

**Ce qu'on ne devient pas.** Une app SaaS de plus, pleine de fonctionnalités · Un outil de worldbuilding · Un Linktree plus joli`;
export const boussoleTexte = () => BOUSSOLE_TXT;
export const STATUTS = [["idee", "Idée"], ["creuser", "À creuser"], ["cours", "En cours"], ["acquis", "Acquis"]];
export const HORIZONS = [["now", "Maintenant"], ["trim", "Ce trimestre"], ["an", "Cette année"], ["loin", "Un jour"]];

// Version des pistes de départ : quand elle change, les anciennes pistes jamais touchées sont remplacées
export const SEED_V = 2;
const P = (...ps) => ps.map((x) => (x.startsWith("<") ? x : `<p>${x}</p>`)).join("");
const H = (t) => `<h3>${t}</h3>`;
const L = (...li) => `<ul>${li.map((x) => `<li>${x}</li>`).join("")}</ul>`;

// [axe, titre, contenu HTML, horizon, impact 1-3] — des pistes stratégiques pensées pour toi, la Station et tes mondes
export const SEEDS = [
  ["station", "Le lancement : une saison zéro de douze dimanches", P(
    "Ta Station est en ligne, mais elle n'a jamais été lancée. Elle existe sans moment fondateur. Je te propose d'en créer un : une « Saison 0 », douze dimanches d'affilée, annoncés à l'avance, avec une date de début choisie et tenue. Un lancement n'est pas une mise en ligne : c'est un rendez-vous que les gens attendent.",
    H("Concrètement"),
    L("Choisir la date du premier dimanche, au moins quatre semaines à l'avance, et l'annoncer partout : Reels, Tengoku Dojo, ta bio, ton entourage pro.",
      "Préparer les douze sorties avant le premier dimanche (au moins les six premières). Le pire, c'est la semaine 4 où il n'y a rien à publier.",
      "Alterner les formats : un épisode de S.A.M, un chapitre de Born X Burn, un journal de bord, un making of, une page d'Alexandrie ouverte au public, une musique.",
      "Un compte à rebours sur l'accueil de la Station jusqu'au dimanche suivant, toujours visible.",
      "Le douzième dimanche, un bilan public : ce qui a marché, les chiffres, ce qui vient en Saison 1."),
    H("Le piège"),
    "Vouloir que la Station soit « finie » avant de lancer. Elle ne le sera jamais. Les gens viennent pour tes œuvres, pas pour l'éditeur de thèmes.",
    H("Comment savoir que ça marche"),
    "Le chiffre à suivre : combien de personnes reviennent le dimanche suivant. Pas les visites totales. Si un tiers des visiteurs d'un dimanche revient le suivant, tu as un public."), "now", 3],

  ["station", "Trois portes : Lire, Regarder, Soutenir", P(
    "La Station a énormément de pièces : Salon, Cinéma, Alexandrie, Arcade, thèmes, Nexus OS, journal, albums. Pour toi, c'est un univers. Pour un inconnu qui arrive d'un Reel, c'est un labyrinthe. Ta propre impression de « chantier » et de « surcharge » vient de là.",
    "Je te propose de ramener l'expérience publique à trois portes claires, et de ranger tout le reste derrière :",
    L("<b>Lire</b> : tes chapitres (Born X Burn, USF, les tomes), avec le lecteur façon Alexandrie, musique et reprise là où on s'était arrêté.",
      "<b>Regarder</b> : S.A.M, tes films, Liberty's Chroma, Blue Flower, avec le lecteur maison qui cache YouTube.",
      "<b>Soutenir</b> : une seule page, chaleureuse, qui explique où va l'argent."),
    "Le Salon, les albums, les thèmes, la vision, le journal de bord restent, mais comme des découvertes, pas comme des choix obligatoires dès l'entrée.",
    H("Concrètement"),
    L("Faire le test du premier visiteur : téléphone, 4G, sans compte, depuis un lien de Reel. Chronométrer le temps jusqu'à la première page lue.",
      "Viser moins de dix secondes et deux touches.",
      "Garder Nexus OS et les thèmes avancés dans les Paramètres, pas sur l'accueil."),
    H("Ce que ça change"),
    "Tu gardes toute la richesse que tu as construite, mais on y entre par l'œuvre. C'est exactement ce que fait Steam Big Picture, que tu aimes : on lance un jeu en deux gestes, et on découvre les options après."), "trim", 3],

  ["ouverture", "La bêta créateurs : cinq Stations accompagnées à la main", P(
    "Station Nexus est pensée pour être une marketplace de Stations. Tant que la tienne est la seule, c'est un site d'artiste très ambitieux. Le jour où une deuxième Station existe, ça devient un produit. Il faut que ce jour arrive tôt, mais petit.",
    H("Qui inviter"),
    L("Cinq créateurs, pas plus, que tu connais personnellement et qui ont déjà une œuvre en cours : Camila Ramos est l'évidence, puisqu'elle dessine déjà Born X Burn.",
      "Varier les profils : une illustratrice, un musicien (pourquoi pas Sarayh, du Projet Expérience), un auteur de webtoon ou de roman, un vidéaste, un photographe ou un game designer.",
      "Choisir des gens qui publient déjà régulièrement. La Station récompense la régularité ; quelqu'un qui ne publie pas sera déçu et le dira."),
    H("Comment"),
    L("Leur créer toi-même leur Station la première fois, avec eux, en visio ou en vrai. Noter chaque moment où ils bloquent : c'est ton futur parcours d'arrivée.",
      "Leur promettre une chose simple : pas de commission pendant la bêta, et un lien direct avec toi.",
      "Leur demander en échange un retour toutes les deux semaines, et le droit de montrer leur Station dans tes vidéos."),
    H("Ce qu'il faut avoir avant"),
    "Les CGU, CGV, mentions et la politique de modération terminées, avec un point clair sur qui vend quoi (c'est toi en micro-entreprise qui encaisses, ou chacun encaisse pour lui ? Ça change tout, juridiquement et fiscalement). C'est le vrai prérequis, plus que n'importe quelle fonctionnalité."), "trim", 3],

  ["economie", "L'économie en trois étages", P(
    "Ta décision de départ est la bonne : tout gratuit, un bouton soutien, et le payant plus tard sur les nouveautés. Voici comment la faire évoluer sans jamais fermer la porte à ceux qui ne paient pas.",
    H("Étage 1 · Le soutien libre"),
    "Un don ponctuel ou mensuel, sans contrepartie obligatoire, avec une jauge visible et un objectif concret : « 50 soutiens = la Station paie ses frais », puis « 150 soutiens = un épisode de S.A.M par semaine au lieu d'un par mois ». Les gens donnent pour une chose qu'ils voient avancer.",
    H("Étage 2 · Le Cercle (accès anticipé)"),
    "Un abonnement modeste (autour de 4 à 6 € par mois) qui donne une semaine d'avance sur chaque sortie, les journaux de bord complets, les cassettes audio des coulisses, et le nom au générique. Rien n'est jamais réservé pour toujours : une semaine plus tard, tout le monde y a accès. C'est un modèle doux, cohérent avec ta volonté de remettre l'humain au centre.",
    H("Étage 3 · Les objets"),
    "Ce qu'on achète une fois : un tome relié de Born X Burn en PDF soigné puis en impression à la demande, des tirages d'art de Camila, une édition collector d'un univers avec carte, bestiaire et artbook. Les éditions reliées d'Alexandrie montrent déjà que tu sais faire de beaux objets.",
    H("En face"),
    L("Faire le tableau des coûts réels chaque mois : Emergent, R2, domaine, outils, frais de paiement.",
      "Vérifier les plafonds et les obligations de ta micro-entreprise dès que les ventes commencent, surtout si d'autres créateurs vendent par ta Station.",
      "Annoncer publiquement le seuil de rentabilité. La transparence fait plus pour le soutien qu'une campagne.")), "an", 3],

  ["economie", "Le modèle pour les autres Stations", P(
    "Quand la Station s'ouvrira, il faudra choisir comment elle gagne de l'argent avec les autres créateurs. C'est une décision qui définit le produit, et elle doit rester simple et généreuse au début.",
    H("Les options"),
    L("<b>Abonnement créateur</b> : chaque créateur paie un petit montant fixe par mois pour sa Station. Prévisible pour toi, mais c'est une barrière pour un créateur qui ne gagne encore rien.",
      "<b>Commission</b> : un pourcentage sur ce que le créateur gagne par la Station. Rien à payer tant qu'on ne gagne rien, ce qui est rassurant. Tu gagnes quand eux gagnent.",
      "<b>Hybride</b> : gratuit avec une commission, ou un abonnement « Pro » sans commission pour ceux qui vendent beaucoup."),
    H("Ma recommandation"),
    "Commencer par la commission seule, modeste (de l'ordre de 5 à 8 %), et zéro pendant la bêta. Ton argument face à Patreon, Ko-fi ou Linktree n'est pas le prix : c'est que la Station est un monde, pas une page. Ne pas brouiller ce message avec un abonnement à payer dès le premier jour.",
    H("À préparer"),
    "Le paiement des créateurs (une solution de type plateforme, qui verse directement à chacun), la facturation, et la question de la TVA. Ce n'est pas glamour, mais c'est ce qui permet à quelqu'un d'autre que toi de vivre de sa Station."), "an", 2],

  ["carriere", "Ton positionnement : le réalisateur qui construit des mondes et qui transmet", P(
    "Tu fais beaucoup de choses : agence de production, documentaire, fiction, séries verticales, univers, Station, communauté, ateliers. Vu de l'extérieur, ça peut sembler dispersé. Vu de près, c'est une seule histoire, et il faut la dire en une phrase.",
    "Proposition : <b>un auteur-réalisateur de banlieue, formé par l'éducation à l'image, qui construit des mondes et qui transmet</b>. Tout ton parcours y tient : La Lucarne, Blue Flower avec le collège, Liberty's Chroma à l'Assemblée nationale, tes univers, ta communauté.",
    H("Trois piliers, trois revenus"),
    L("<b>Les commandes</b> (ton agence) : la base stable. Films institutionnels, documentaires, contenus. C'est ce qui paie le reste.",
      "<b>La transmission</b> : ateliers d'éducation à l'image, interventions, résidences. Ton expérience y est rare et précieuse.",
      "<b>Les œuvres</b> : S.A.M, Katana Kid, tes univers. Ce qui fait ta signature, et ce que la Station porte."),
    H("Concrètement"),
    L("Une page « Travailler avec moi » sur la Station, avec les trois piliers et un contact.",
      "Une bande démo d'une minute, renouvelée chaque année.",
      "Un dossier de présentation de deux pages, qui raconte ton histoire avant tes références.")), "now", 3],

  ["carriere", "Katana Kid : le court qui ouvre les portes", P(
    "Un court métrage abouti, montré en festival, ouvre plus de portes que dix projets en développement. Katana Kid, avec ses deux adolescents assassins et ses vingt minutes, a la bonne taille et une vraie identité visuelle, nourrie de ton approche sakuga.",
    H("Le chemin"),
    L("Verrouiller le scénario, avec un regard extérieur (tes mentors en écriture sont faits pour ça).",
      "Faire un budget honnête, puis le découper : ce qui peut être financé par des aides, ce qui peut l'être par la Station (un soutien dédié « Katana Kid » avec sa jauge), ce que ton agence peut apporter en matériel et en équipe.",
      "Regarder les aides au court métrage du CNC et celles des régions, en particulier celle où tu veux t'installer. Une candidature bien préparée vaut des mois de travail.",
      "Tourner, même petit, mais à une date fixée et tenue.",
      "Viser un parcours de festivals de courts (Clermont-Ferrand est la référence en France), puis une sortie sur la Station avec tout le making of."),
    H("Le bonus Station"),
    "Le journal de bord du tournage, semaine après semaine, est le meilleur contenu que tu puisses publier : les gens verront le film naître, et seront là le jour de la sortie."), "an", 3],

  ["carriere", "Transmettre : Dreamer et l'éducation à l'image", P(
    "C'est l'éducation à l'image qui t'a mené au cinéma, au lycée Léon Blum, par La Lucarne. Tu y as ensuite travaillé cinq ans. Tu as fait Blue Flower avec un collège, et des vocations sont nées. C'est une expertise rare, et c'est aussi le cœur de Dreamer : l'image au service de l'humain et du service public.",
    H("Pourquoi c'est stratégique"),
    "C'est un pilier de revenus réguliers, qui ne dépend ni des algorithmes ni des commandes ; c'est cohérent avec ton histoire ; et chaque atelier crée des liens avec des établissements, des villes, des institutions qui peuvent ensuite financer d'autres projets.",
    H("Concrètement"),
    L("Formaliser une offre : un atelier court (une journée), un atelier long (un film réalisé avec une classe, sur plusieurs semaines), une intervention-débat après une projection.",
      "Te faire référencer sur le pass Culture, dans sa part collective, pour que les établissements puissent réserver tes ateliers directement.",
      "Contacter les coordinations des dispositifs scolaires de cinéma de ton département, et les cinémas art et essai qui les portent.",
      "Écrire Dreamer en deux pages : la mission, trois formats d'intervention, un projet pilote, et les partenaires visés (une ville, un établissement, une association)."),
    H("Le lien avec Troyes"),
    "Si tu t'installes à Troyes, un projet d'éducation à l'image avec les acteurs locaux (cinéma, médiathèques, établissements, région) est la meilleure façon d'arriver : tu arrives avec quelque chose à donner."), "trim", 3],

  ["mondes", "Une saison, un monde", P(
    "Tu as plus d'une dizaine d'univers : les Fonctionnaires de la Mort, USF, la Cité des Cieux, Katana Kid, Requiem District, Soulfreed, Proof of the Wild, Kings of Artists, Striker Génération, Welcome to Haven, Cosmic Bunny, Liberty's Chroma. C'est une richesse immense, et c'est aussi le risque principal : un public ne peut pas suivre douze mondes à la fois.",
    H("La règle"),
    "Un seul univers en avant par saison, porté par une œuvre-porte, avec ses sorties du dimanche, son thème dans la Station, son album de musique, ses journaux de bord. Les autres vivent dans l'Atelier, en coulisses, et peuvent apparaître par des clins d'œil.",
    H("Proposition de calendrier"),
    L("<b>Saison 0 et 1 · Les Fonctionnaires de la Mort</b>, par S.A.M (déjà diffusé, déjà un public) et Born X Burn (avec Camila). C'est ton monde le plus avancé.",
      "<b>Saison 2 · USF</b>, par le Tome 1.",
      "<b>Saison 3 · Katana Kid</b>, accompagnant le tournage du court.",
      "<b>Fil rouge · Cosmic Bunny</b>, qui présente chaque saison, apparaît partout, et a un jour son propre petit monde."),
    H("Pour chaque monde"),
    "Une bible courte publique de dix lignes (le monde, sa règle, son héros, sa question) : c'est ce qui donne envie aux lecteurs, et ce que tu peux envoyer à un éditeur ou un producteur."), "trim", 3],

  ["mondes", "S.A.M comme locomotive", P(
    "S.A.M, Service Après-Mort, est déjà diffusée sur Instagram et YouTube. C'est la seule de tes œuvres qui touche déjà des gens chaque semaine, là où ils sont. Elle peut devenir la locomotive de toute la Station.",
    H("Le parcours"),
    L("Chaque épisode court sur Instagram se termine par une porte : « la suite, les coulisses, ou l'épisode long : sur la Station ».",
      "Sur la Station, S.A.M a son monde : tous les épisodes dans le lecteur maison, le bouton épisode suivant, une bible des personnages, et le lien vers les autres œuvres des Fonctionnaires de la Mort (Born X Burn, Les Régulateurs).",
      "Une fois par mois, un contenu réservé au Cercle : une scène coupée, un commentaire audio, un storyboard."),
    H("Mesurer"),
    "Mettre un lien différent sous chaque Reel (vers un épisode précis, jamais vers l'accueil) et regarder lequel fait venir le plus de monde. Tu sauras ce que ton public veut, plutôt que de le deviner."), "now", 3],

  ["communaute", "Le pont des 3 000 : de Tengoku Dojo à la Station", P(
    "Tu as déjà une communauté : plus de 3 000 abonnés, Tengoku Dojo, des gens qui aiment ta façon de raconter. La Station ne doit pas repartir de zéro. Elle doit devenir leur maison.",
    H("Concrètement"),
    L("Garder Tengoku Dojo et Station Nexus distincts (tu as eu raison de séparer les identités), mais relier les deux par une porte claire : Tengoku Dojo est l'école et la méthode, la Station est l'endroit où les œuvres vivent.",
      "Un rendez-vous en direct par mois dans le Salon de la Station : une projection, une lecture, un making of, avec les membres.",
      "Créditer les premiers soutiens partout : générique de fin, page des membres, portrait dans l'animation d'arrivée. Les gens restent là où on les voit.",
      "Un défi créatif par saison, lié au monde en avant, avec les meilleures réponses exposées dans la Station."),
    H("Le lancement vivant"),
    "Pour le premier dimanche de la Saison 0, pourquoi pas un événement réel : une projection dans un cinéma, avec le Projet Expérience en ouverture. Tu as la scène, la voix et l'histoire pour ça. Un lancement en chair et en os donne à un lieu numérique une existence que les réseaux ne donnent pas."), "trim", 2],

  ["soi", "Ton temps : la Station ne doit pas manger tes œuvres", P(
    "La Station est devenue un énorme chantier : thèmes, splashs, logo, Alexandrie, Arcade, Salon, Nexus OS. C'est passionnant, et c'est aussi le risque principal pour toi : passer une année à construire la maison sans rien mettre dedans.",
    H("Une règle simple"),
    L("Environ 60 % de ton temps créatif pour les œuvres (écrire, tourner, monter, dessiner).",
      "Environ 25 % pour la Station (et en priorité ce qui sert le lancement).",
      "Le reste pour tout le reste."),
    H("Concrètement"),
    L("Chaque lundi, choisir la seule chose qui ferait avancer la vision cette semaine, et la noter ici.",
      "Geler les nouvelles fonctionnalités de la Station jusqu'au lancement de la Saison 0, sauf ce qui manque vraiment au parcours Lire / Regarder / Soutenir.",
      "Utiliser le mode Focus de l'Atelier pour les séances d'écriture, et les protéger comme des rendez-vous."),
    H("Le signe que ça dérape"),
    "Quand tu passes une semaine entière sur la Station sans avoir écrit, filmé ou dessiné une seule chose. Ce jour-là, relis cette piste."), "now", 3],
];

export const CONSEILS = [
  ["Pour la Station", "Un lieu se juge sur son entrée. Soigne les dix premières secondes avant les dix premières heures."],
  ["Pour la Station", "Mesure ce qui compte : combien reviennent le dimanche suivant, pas combien sont venus une fois."],
  ["Pour la Station", "Chaque nouvelle page doit en remplacer une, ou s'en justifier."],
  ["Pour l'économie", "Les gens ne paient pas pour accéder : ils paient pour appartenir, pour voir avant, pour être vus."],
  ["Pour l'économie", "Annonce tes chiffres. La transparence fait plus pour le soutien que n'importe quelle campagne."],
  ["Pour ta carrière", "Un projet fini et modeste ouvre plus de portes que trois projets ambitieux en cours."],
  ["Pour ta carrière", "Ton parcours (banlieue, cinéma de quartier, éducation à l'image) est une histoire. Raconte-la dans chaque dossier."],
  ["Pour tes mondes", "Un monde naît d'une règle et d'une question, pas d'une carte. Garde la carte pour plus tard."],
  ["Pour tes mondes", "Montre le processus : le public s'attache à ce qu'il a vu grandir."],
  ["Pour tout créateur", "Publie à heure fixe. La régularité bat le talent sur la durée."],
  ["Pour tout créateur", "Écris tes idées tout de suite, juge-les plus tard. Le tri est un autre moment."],
  ["Pour tout créateur", "Une vision se relit. Reviens ici une fois par mois, et barre ce qui ne te ressemble plus."],
];

export const QUESTIONS = [
  "Si la Station n'avait qu'une seule page, laquelle garderais-tu ?",
  "Qu'est-ce que tu voudrais qu'un inconnu ressente en sortant de ta Station ?",
  "Quelle œuvre, finie, changerait le plus ta carrière cette année ?",
  "Qui sont les cinq créateurs que tu voudrais voir ouvrir leur Station en premier ?",
  "Que serais-tu fier de montrer dans un an, et que dois-tu arrêter pour y arriver ?",
  "Quel univers te réveille la nuit en ce moment ?",
  "Combien de soutiens faudrait-il pour que la Station paie ses propres frais ?",
  "Qu'est-ce que ton toi de seize ans, au cinéma de quartier, aurait voulu trouver ici ?",
  "Quelle est la chose que tu repousses depuis le plus longtemps ?",
  "Quelle collaboration ferait grandir un de tes mondes ?",
  "Qu'est-ce qui te ferait revenir chaque dimanche, si tu étais ton propre public ?",
  "Qu'est-ce que tu ne veux surtout pas que la Station devienne ?",
];
