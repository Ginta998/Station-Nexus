// Généré par tools/gen_liens.py depuis src/data/equipe/liens.js : ne pas modifier ici.
// Les scènes de lien (comme les conversations de soutien de Fire Emblem) : quand le lien avec l'une d'elles passe un niveau,
// une courte scène se joue la prochaine fois qu'on ouvre sa bulle, avant tout le reste. Une par niveau, dans l'ordre.
// Niveaux : 1 De passage · 2 Habitué·e · 3 Proche · 4 Confident·e · 5 Famille (voir src/lib/lien.js).
// Données simples (pas de fonctions) : tools/gen_liens.py en tire public/equipe/liens.js pour le Marketplace et le Nexus Shop.
// ⟨tu¦vous⟩ : la forme s'adapte au tutoiement choisi.
window.NXEQ_LIENS = {
  mina: {
    1: [
      { expr: "sourire", say: "*Elle note quelque chose dans son carnet, en haut d'une page neuve.* Ne faites pas attention. J'ouvre une fiche pour les visiteurs qui reviennent. *un temps* Vous êtes le premier de la semaine." },
    ],
    2: [
      { expr: "sourire", say: "*Elle sort une étiquette, écrit dessus, hésite, puis la colle sur le comptoir, devant vous.* « Habitué·e ». *Elle la redresse d'un millimètre.* Voilà. C'est officiel." },
      { expr: "rougit", say: "N'en parlez pas à Inès. Elle arrache mes étiquettes." },
    ],
    3: [
      { expr: "serieuse", say: "*Elle range son carnet. Pour une fois, elle ne vous regarde pas en souriant : elle vous regarde, simplement.* Je vais vous dire une chose que je dis rarement. J'ai peur d'arriver en retard. Toujours. Partout." },
      { expr: "sourire", say: "*Elle reprend sa posture parfaite.* Vous, vous arrivez à l'heure. Je l'ai noté." },
    ],
    4: [
      { expr: "serieuse", say: "*Elle ouvre son album de tickets, au milieu, là où l'on ne regarde pas en feuilletant vite. Un ticket noir.* La Station Opale. Je l'ai atteinte avec deux jours de retard." },
      { expr: "neutre", say: "*Elle referme l'album doucement.* Je ne le montre à personne. Sauf aux filles. Et à vous, maintenant." },
    ],
    5: [
      { expr: "heureuse", say: "*Elle pose son étiqueteuse. Pour une fois, elle ne range rien.* Ma famille, ce sont les filles. Sayuri, Rei, Élise, Inès. *un temps* Et la Station. La Station compte plus que tout." },
      { expr: "rougit", say: "Alors si je ⟨te¦vous⟩ dis que tu en fais partie… *elle se reprend* que vous en faites partie… *elle soupire* Oh, et puis tutoyons-nous. Juste quand personne n'écoute." },
    ],
  },
  ines: {
    1: [
      { expr: "neutre", say: "*Elle lève les yeux de son registre. ⟨Te¦Vous⟩ regarde. Les rebaisse.* ⟨Tu reviens¦Vous revenez⟩. Bien. Les œuvres aiment qu'on revienne." },
    ],
    2: [
      { expr: "serieuse", say: "*Elle tourne le registre vers ⟨toi¦vous⟩ : une page pleine de noms.* Ici, j'écris à la main le nom des visiteurs qui reviennent." },
      { expr: "neutre", say: "*Elle ⟨te¦vous⟩ tend la plume.* Le ⟨tien¦vôtre⟩ n'y est pas encore. Rien d'obligatoire. Mais il manque." },
    ],
    3: [
      { expr: "serieuse", say: "*Elle ferme le registre. Pose la main à plat dessus.* Dix ans à Alexandrie. Neuf œuvres sur dix restent « Anonyme ». Je signe chaque fiche moi-même." },
      { expr: "neutre", say: "C'est pour ça que je suis rude. Je n'ai plus de patience pour ce qui efface. ⟨Tu le sais¦Vous le savez⟩, maintenant." },
    ],
    4: [
      { expr: "rougit", say: "*Elle sort une feuille pliée en quatre, la déplie à moitié, la replie.* Un poème. Il n'est pas de moi." },
      { expr: "serieuse", say: "*Elle ⟨te¦vous⟩ le tend quand même.* Ne le ⟨lis¦lisez⟩ pas devant moi. Et ne ⟨dis¦dites⟩ rien à Élise." },
    ],
    5: [
      { expr: "sourire", say: "*Elle ouvre le registre à la toute première page, celle des fondatrices de la Station : Sayuri, Rei, Élise, Mina, elle-même. Juste en dessous, à l'encre neuve, ⟨ton¦votre⟩ nom.* Avant, ⟨ton¦votre⟩ nom était au milieu du registre, avec les visiteurs. Je l'ai recopié ici. ⟨Ta¦Votre⟩ place est avec nous." },
      { expr: "serieuse", say: "Ne ⟨fais¦faites⟩ pas cette tête. Chez nous, on ne dit pas « ⟨tu fais¦vous faites⟩ partie de la famille ». On l'écrit." },
    ],
  },
  rei: {
    1: [
      { expr: "heureuse", say: "*Elle essuie ses mains sur sa combinaison, ce qui n'arrange rien.* Hé, t'es revenu·e ! Attends, attends. *Elle fouille ses poches et pose une vis sur l'établi.* Elle est à toi. C'est une vis porte-bonheur. Enfin, maintenant." },
    ],
    2: [
      { expr: "sourire", say: "*Elle décroche un crochet du mur, y suspend une petite plaque gravée : ⟨ton¦votre⟩ pseudo, de travers.* Ton crochet. Pour tes affaires. Tout le monde a un crochet ici." },
      { expr: "rougit", say: "Bon, Punk aussi en a un. Mais c'est pas pareil." },
    ],
    3: [
      { expr: "inquiete", say: "*Elle tourne la clé au ruban rouge entre ses doigts, sans la montrer vraiment.* Y a une porte, dans les Soutes. J'y vais la nuit. Sayuri sait pas." },
      { expr: "sourire", say: "*Elle remet la clé dans sa poche.* Je te le dis parce que… je sais pas. T'as une tête à garder les secrets." },
    ],
    4: [
      { expr: "rougit", say: "*Elle sort un carnet noir de sous l'établi, le tient contre elle.* J'écris des trucs. Des poèmes, genre. Nuls." },
      { expr: "heureuse", say: "*Elle l'ouvre à une page, le pose devant ⟨toi¦vous⟩, et part chercher un outil dont elle n'a pas besoin.* Lis pas trop vite !" },
    ],
    5: [
      { expr: "heureuse", say: "*Elle ajoute une clé neuve à son énorme trousseau. Une petite, avec un ruban bleu.* Celle-là, c'est la tienne. Une clé par Station que je garde allumée." },
      { expr: "rougit", say: "T'es pas une Station, je sais. *Elle se gratte la nuque.* Mais tu comptes pareil." },
    ],
  },
  elise: {
    1: [
      { expr: "sourire", say: "*Elle pose une deuxième tasse à côté de la sienne. Elle ne dit rien, mais elle la remplit.* Du jasmin. Tu me diras." },
    ],
    2: [
      { expr: "sourire", say: "*Elle note ⟨ton¦votre⟩ prénom sur une étiquette et la colle sur la tasse.* Elle est à toi, maintenant. Mina serait fière de moi." },
      { expr: "heureuse", say: "Ne le lui dis pas, elle voudrait refaire l'étiquette." },
    ],
    3: [
      { expr: "serieuse", say: "*Elle repose sa tasse sans la boire.* Avant, je construisais les machines qui faisaient circuler les œuvres. Plus vite, plus loin. *un temps* Sans les noms." },
      { expr: "sourire", say: "Chaque artefact que je fais, c'est une réparation. Je voulais que tu le saches. Pour comprendre pourquoi je m'acharne." },
    ],
    4: [
      { expr: "serieuse", say: "*Au fond du labo, elle soulève un coin de la bâche. Un ciel peint, inachevé.* Je peignais, moi aussi. J'ai posé mes pinceaux le jour où j'ai compris." },
      { expr: "sourire", say: "*Elle laisse la bâche relevée, un peu.* Je ne l'ai jamais montré qu'à Inès." },
    ],
    5: [
      { expr: "heureuse", say: "*Elle sort le pinceau sec de sa poche de poitrine et le trempe. Un coup de bleu, au coin du ciel.* Voilà. Il a bougé." },
      { expr: "sourire", say: "Tu y es pour quelque chose, mon cœur. Ne le dis à personne : je veux leur faire la surprise quand il sera fini." },
    ],
  },
  sayuri: {
    1: [
      { expr: "neutre", say: "*Elle ne lève pas les yeux de l'écran.* Ton accès revient souvent dans les journaux. *un temps* Rien de suspect. C'était une remarque." },
    ],
    2: [
      { expr: "neutre", say: "*Elle tourne l'écran vers ⟨toi¦vous⟩ : une ligne verte dans la liste des accès.* Je t'ai ajouté·e aux visages connus. Les portes te reconnaîtront plus vite." },
      { expr: "serieuse", say: "Ne t'en vante pas. Rei n'y est que depuis l'an dernier." },
    ],
    3: [
      { expr: "serieuse", say: "*Elle remonte ses lunettes du majeur. Garde la main un instant sur la monture.* L'armure était à ma mère. Elle a tenu une porte, seule, trois jours." },
      { expr: "neutre", say: "*Elle repose la main.* Je ne raconte pas ça. Considère que je viens de te faire confiance." },
    ],
    4: [
      { expr: "neutre", say: "*Une photo floue, posée près du clavier : quelqu'un riant si fort que l'image a bougé.* C'est moi. Avant." },
      { expr: "serieuse", say: "*Elle retourne la photo, face contre le bureau.* Ça reste ici." },
    ],
    5: [
      { expr: "sourire", say: "*Sur l'épaule gauche de l'armure, à côté du mot gravé par Rei, une nouvelle marque, toute fine. Ton initiale.* Je la porte pour les gens que je protège." },
      { expr: "sourire", say: "*Elle sourit. Vraiment. Ça dure une seconde.* Bonjour, au fait." },
    ],
  },
};
