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
export const STATUTS = [["idee", "Idée"], ["creuser", "À creuser"], ["cours", "En cours"], ["acquis", "Acquis"]];
export const HORIZONS = [["now", "Maintenant"], ["trim", "Ce trimestre"], ["an", "Cette année"], ["loin", "Un jour"]];

// [axe, titre, texte, horizon, impact 1-3]
export const SEEDS = [
  // Station
  ["station", "Une seule promesse en une phrase", "Avant d'ajouter quoi que ce soit, écrire la phrase qu'un inconnu doit comprendre en trois secondes sur l'accueil. « Là où l'art prend vie » dit l'émotion ; il manque ce que la personne peut faire ici : lire, regarder, écouter, soutenir. Tout ce qui ne sert pas cette phrase peut attendre.", "now", 3],
  ["station", "Le dimanche comme rituel visible", "Tu publies chaque dimanche : rends-le visible partout. Un compte à rebours sur l'accueil, une page « Ce dimanche », une notification, un petit son. Le rendez-vous fixe est ce qui fait revenir les gens, plus que n'importe quelle fonctionnalité.", "now", 3],
  ["station", "Finir avant d'élargir", "La Station a beaucoup de pièces (Salon, Cinéma, Alexandrie, Arcade, thèmes, Nexus OS). Choisir les trois qui font l'expérience publique, les rendre impeccables sur téléphone, et cacher le reste tant que ce n'est pas fini. Un lieu petit et parfait vaut mieux qu'un lieu grand et en chantier.", "trim", 3],
  ["station", "Un parcours du premier visiteur", "Tester la Station comme un inconnu, sur téléphone, en 4G, sans compte : combien de secondes avant de lire une page de Born X Burn ? Le chemin le plus court entre l'arrivée et l'œuvre est le vrai produit.", "now", 3],
  ["station", "La lecture et le visionnage d'abord", "Le lecteur façon Alexandrie, avec musique et objets physiques, est ce qui rend la Station unique. En faire le cœur : reprendre là où on s'est arrêté, chapitre suivant, mode nuit, temps de lecture. Le reste décore.", "trim", 2],
  ["station", "Alexandrie publique", "Une partie d'Alexandrie (les livres Lore, les grands récits) pourrait devenir une salle publique de la Station : un endroit où l'on vient lire gratuitement, qui attire des gens qui ne te connaissent pas encore, et qui les mène à tes propres œuvres.", "an", 2],
  ["station", "Nexus OS comme moteur, pas comme vitrine", "Nexus OS doit d'abord servir à ce que chaque futur créateur ait une Station belle sans effort. Prévoir trois kits finis (sombre cinéma, papier manga, néon rétro) avant d'ouvrir l'éditeur complet.", "an", 2],
  // Ouverture
  ["ouverture", "Une bêta fermée de cinq créateurs", "Inviter cinq créateurs que tu connais (illustratrice, musicien, auteur de webtoon, vidéaste, écrivain) à ouvrir leur Station. Pas plus. Les accompagner à la main, noter chaque friction. Ce sont eux qui écriront ton mode d'emploi.", "trim", 3],
  ["ouverture", "Une liste d'attente qui raconte", "Une page « Ouvrir ma Station » avec une liste d'attente, et deux questions : ce que tu crées, et ce qui te manque aujourd'hui avec Linktree, Patreon ou Instagram. Les réponses seront ta meilleure étude de marché.", "now", 2],
  ["ouverture", "Ta Station comme démonstration", "Ta propre Station est la vitrine du produit. Chaque fonction que tu y utilises doit pouvoir être montrée en vidéo de trente secondes. Ces vidéos sont aussi ton contenu Reels.", "now", 2],
  ["ouverture", "L'arrivée d'un créateur en dix minutes", "Le jour où un créateur s'inscrit, il doit avoir une Station présentable en dix minutes : un thème, un nom, une première œuvre, un bouton soutien. Tout le reste se découvre après.", "an", 3],
  ["ouverture", "Le cadre légal avant la foule", "CGU, CGV, mentions, RGPD, modération du salon, signalements, âge minimum : ce que tu as lancé doit être fini avant d'ouvrir aux autres. Les créateurs vendeurs ajoutent un cran : qui vend, qui encaisse, qui rembourse.", "trim", 3],
  // Économie
  ["economie", "Gratuit et soutien, puis le payant sur les nouveautés", "Ta décision tient : tout gratuit au début, bouton soutien, puis le payant sur les nouveautés. Ajouter un seuil visible : « à 50 soutiens, le payant arrive » ou l'inverse, « à 50 soutiens, le tome 2 sort plus tôt ». Les gens aiment voir où va leur argent.", "now", 3],
  ["economie", "L'accès anticipé plutôt que le mur", "Au lieu de bloquer une œuvre, la rendre payante une semaine puis gratuite. Les soutiens lisent le dimanche, les autres le dimanche suivant. Personne n'est exclu, et soutenir a un sens immédiat.", "trim", 3],
  ["economie", "Des éditions reliées", "Alexandrie a déjà des « éditions reliées ». Même chose pour tes œuvres : un tome de Born X Burn en PDF soigné, puis en impression à la demande. Un objet qu'on achète une fois, à côté de l'abonnement.", "an", 2],
  ["economie", "Le soutien par œuvre", "Permettre de soutenir une œuvre précise (S.A.M, USF, Katana Kid) et pas seulement la Station. Chaque œuvre affiche sa jauge. C'est plus parlant qu'un abonnement général, et ça te dit ce que le public veut voir avancer.", "an", 2],
  ["economie", "Le modèle pour les autres créateurs", "Pour les Stations des autres : un abonnement créateur modeste, ou une petite commission sur leurs ventes, mais pas les deux. Être clair et généreux au départ : c'est ce qui fera venir les premiers.", "an", 3],
  ["economie", "Les coûts en face des revenus", "Mettre dans un tableau ce que coûte la Station chaque mois (Emergent, R2, domaine, outils) et ce qu'elle rapporte. Le seuil de rentabilité est une ligne simple à atteindre, et un objectif qu'on peut partager avec la communauté.", "now", 2],
  ["economie", "Les commandes et l'agence", "Ton agence de production reste ta source de revenus la plus solide. La Station peut en être la vitrine : une page « Travailler avec moi » qui montre tes films, ton documentaire, tes ateliers.", "trim", 3],
  // Carrière
  ["carriere", "Une bande démo d'une minute", "Un montage d'une minute de tes meilleurs plans (Liberty's Chroma, Blue Flower, S.A.M, tes vidéos institutionnelles). C'est ce qu'on regarde avant de lire un dossier.", "now", 3],
  ["carriere", "Katana Kid comme carte de visite", "Un court métrage abouti ouvre plus de portes que dix projets en cours. Fixer une date de tournage pour Katana Kid, même petite, et construire autour : festivals de courts, dossier, making of sur la Station.", "an", 3],
  ["carriere", "Les aides à l'écriture et au court", "Regarder chaque année les aides du CNC (court métrage, création numérique, écriture) et celles de ta région, ou de celle où tu veux t'installer. Une candidature par an, même refusée, est un dossier qui mûrit.", "an", 2],
  ["carriere", "L'éducation à l'image comme métier", "Ce que tu as vécu à La Lucarne, et ce que tu as fait avec Blue Flower, est une expertise rare : ateliers en collège et lycée, résidences, interventions. Un pilier de revenus stable, qui nourrit aussi ta vision Dreamer.", "trim", 3],
  ["carriere", "Dreamer en projet porté", "Dreamer, l'image au service de l'humain et du service public, peut devenir une structure ou un label : un dossier de deux pages, trois partenaires visés (une ville, un établissement, une association), un premier projet pilote.", "an", 2],
  ["carriere", "Liberty's Chroma, deuxième vie", "Un documentaire projeté à l'Assemblée nationale mérite une vie après : projections-débats, festivals, diffusion dans les associations, une page dédiée sur la Station avec les ressources.", "trim", 2],
  ["carriere", "Troyes comme point d'ancrage", "Si Troyes est le lieu du prochain projet, commencer par les acteurs locaux : cinéma, médiathèques, région, écoles. Un projet ancré dans une ville se finance et se diffuse plus facilement qu'un projet hors-sol.", "an", 1],
  // Mondes
  ["mondes", "Un monde, une porte d'entrée", "Pour chaque univers, une seule œuvre par laquelle on entre (Born X Burn pour les Fonctionnaires de la Mort, le Tome 1 pour USF). Le reste se découvre une fois dedans. Trop de portes, et personne n'entre.", "now", 3],
  ["mondes", "Un univers en avant par saison", "Tu as plus d'une dizaine d'univers. En porter un seul en avant par saison, avec ses sorties du dimanche, son ambiance, sa musique. Les autres vivent en coulisses, dans l'Atelier.", "trim", 3],
  ["mondes", "La bible courte de chaque monde", "Pour chaque univers, une page publique de dix lignes : le monde, la règle, le héros, la question. C'est ce qui donne envie, et ce qu'on peut envoyer à un éditeur ou un producteur.", "trim", 2],
  ["mondes", "Cosmic Bunny comme fil rouge", "Cosmic Bunny est déjà le visage de la Station. Il peut devenir le guide de tous tes mondes : il présente chaque univers, apparaît dans les journaux de bord, et un jour a son propre petit monde.", "an", 2],
  ["mondes", "Le making of comme œuvre", "Tes journaux de bord, tes moodboards, tes essais sont une œuvre en soi. Le public aime voir comment naît un monde. Un journal de bord par mois, par univers en avant.", "now", 2],
  ["mondes", "Les collaborations au cœur", "Camila Ramos sur Born X Burn est une force : la créditer partout, montrer son travail, et penser chaque univers avec un ou une artiste associée. Les mondes partagés voyagent plus loin.", "trim", 2],
  // Communauté
  ["communaute", "Le pont Tengoku Dojo", "Tengoku Dojo a déjà une communauté. Lui donner une porte claire vers la Station (et inversement) : un salon, un rendez-vous, un contenu réservé. Ne pas fondre les deux, les relier.", "now", 3],
  ["communaute", "Les membres au générique", "Tu as prévu de créditer les soutiens : le faire vite et beau. Un générique de fin dans chaque œuvre, une page des membres, leur portrait dans l'arrivée. Les gens restent là où on les voit.", "trim", 2],
  ["communaute", "Un défi créatif par mois", "Un thème, une contrainte, un dimanche de rendu. Les meilleures réponses exposées dans la Station. Ça fait venir des créateurs, et ce sont tes futurs résidents de Station.", "an", 2],
  ["communaute", "Chaque Reel mène quelque part", "Tes Reels sont ta porte d'entrée. Chacun doit renvoyer vers un lieu précis de la Station (un chapitre, une vidéo, une page), jamais vers l'accueil. Mesurer lequel fait venir les gens.", "now", 3],
  // Toi
  ["soi", "Une seule grande chose par semaine", "Chaque lundi, choisir la seule chose qui ferait avancer la vision cette semaine. Le reste est bonus. Ce n'est pas un manque d'ambition : c'est ce qui permet de finir.", "now", 3],
  ["soi", "Protéger le temps de création", "La Station peut dévorer tout ton temps de création. Garder des plages où tu écris, dessines, tournes, sans toucher au code. La Station n'a de sens que s'il y a des œuvres dedans.", "now", 3],
  ["soi", "Ton cap à dix ans", "Écrire en haut de cette page, avec tes mots, ce que tu veux avoir construit dans dix ans. Le relire chaque mois. Ce n'est pas un plan : c'est une boussole.", "now", 2],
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
