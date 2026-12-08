// Les events croisés, troisième fournée (8 décembre 2026) : les défauts. Chacune a les siens, et les autres le lui disent.
//   Inès : accueillante, mais elle veut que tout soit parfait, s'inquiète du regard des autres et contrôle un peu trop. Ça énerve Mina.
//   Mina : parfois sèche, abrupte avec les artistes. Inès la reprend.
//   Rei : maladroite, un peu gourde. On l'aime comme ça ; elle, pas toujours.
//   Sayuri : sèche, à l'écart, apathique. On lui reproche de ne jamais venir. Elle répond que ça lui est égal.
// Même règle que les autres : une dispute se règle par un geste, pas par un discours.

export const EVENTS3 = [
  // ---------------- Inès ----------------
  { id: "ines_etiquettes", titre: "Les étiquettes de Mina", host: "ines", where: ["station"], nodes: {
    a: { who: "mina", expr: "heureuse", say: "*Mina entre en coup de vent, colle trois petites étiquettes fluo sur la vitrine.* « COUP DE CŒUR ! » « À LIRE ! » « TROP BIEN ! »\nElle ressort avant que quiconque ait pu parler.", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "*Inès les décolle. Une par une. Avec l'ongle. Elle essuie la trace de colle avec un mouchoir.*\n« Une vitrine n'est pas un marché. »", next: "c" },
    c: { who: "mina", expr: "neutre", say: "*Mina repasse la tête par la porte.*\n« Tu les as enlevées ? Les gens adorent ! Tu peux pas tout contrôler, Inès ! »", next: "d" },
    d: { who: "ines", expr: "rougit", say: "« Je ne contrôle pas. Je veille. »\n*Mina est déjà partie.*\n*Inès regarde les trois étiquettes dans sa main. Elle les range dans le registre. Elles ne finissent pas à la poubelle.*", next: "@start" },
  } },
  { id: "ines_regard", titre: "Ce que pensent les visiteurs", host: "ines", where: ["station"], createur: true, nodes: {
    a: { expr: "inquiete", say: "*Inès relit la présentation de votre Station. Pour la cinquième fois. Ses lèvres bougent.*\nPardon. Je me demandais… si cela ne paraît pas prétentieux. Vu de l'extérieur.", choices: [{ me: "Non, c'est très bien.", go: "b" }, { me: "Ça vous inquiète beaucoup, ce que pensent les gens.", go: "c" }] },
    b: { expr: "neutre", say: "Vous avez raison. Sans doute.\n*Elle déplace une virgule. La remet où elle était.*", next: "d" },
    c: { expr: "rougit", say: "*Elle pose sa plume.*\nBeaucoup trop. Élise me le dit le jeudi. Rei me le dit avec ses yeux. Mina me le crie dans le couloir.", next: "d" },
    d: { expr: "sourire", say: "Une Station, c'est une maison. On ne range pas sa maison pour les voisins. On la range pour y vivre.\n*Un temps.*\nJe devrais m'écouter plus souvent.", next: "@start" },
  } },
  { id: "ines_couleurs", titre: "Le cadre penché", host: "ines", where: ["station"], nodes: {
    a: { expr: "sourire", say: "*Inès vous accueille, très chaleureuse, et s'arrête au milieu de sa phrase. Un cadre, au fond, penche d'un millimètre.*\nBienvenue, vraiment, je suis ravie de… un instant.", next: "b" },
    b: { expr: "rougit", say: "*Elle traverse la salle. Redresse. Recule. Redresse encore. Revient.*\n… de vous voir. Où en étais-je ? Ah oui. Bienvenue.", next: "@start" },
  } },

  // ---------------- Mina ----------------
  { id: "mina_abrupte", titre: "La couverture illisible", host: "ines", where: ["station"], createur: true, nodes: {
    a: { who: "mina", expr: "neutre", say: "*Mina regarde une affiche de votre Station, la tête penchée.*\n« Ton titre, on le lit pas à trois mètres. Personne s'arrête devant une affiche qu'on lit pas. Change-la. »", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "« Mina. »\n*Inès n'a pas élevé la voix. Elle n'en a pas besoin.*\n« On ne parle pas ainsi d'une œuvre. Pas devant son auteur. Pas comme ça. »", next: "c" },
    c: { who: "mina", expr: "rougit", say: "« Je dis ce qui marche ! J'ai pas le temps de mettre des gants, il y a mille Stations dehors ! »", next: "d" },
    d: { who: "ines", expr: "neutre", say: "*à vous :*\n« Ce qu'elle veut dire : le titre gagnerait à être plus grand, pour qu'on le lise de loin. C'est un bon conseil. Il méritait d'être donné mieux. »", next: "e" },
    e: { who: "mina", expr: "inquiete", say: "*Mina se gratte la tête. Gonfle les joues.*\n« … Pardon. C'est beau, ton affiche. Vraiment. Juste… le titre plus gros. S'il te plaît. »\n*Elle te fait un clin d'œil, puis tire la langue à Inès en partant.*", next: "@start" },
  } },

  // ---------------- Rei ----------------
  { id: "rei_cable", titre: "Le mauvais câble", host: "rei", where: ["atelier"], createur: true, nodes: {
    a: { expr: "heureuse", say: "*Rei branche un artefact tout neuf. Élise regarde, les mains jointes.*\n« Tu vas voir, c'est trois secondes. Je l'ai fait cent fois. »", next: "b" },
    b: { expr: "surprise", say: "*Clac. Toutes les lumières de l'Atelier s'éteignent. Puis la radio se met à jouer, très fort, un air que personne ne connaît.*", next: "c" },
    c: { who: "elise", expr: "sourire", say: "*Dans le noir, la voix d'Élise, très douce :* « Le câble bleu, ma belle. Pas le rouge. »", next: "d" },
    d: { expr: "rougit", say: "*Les lumières reviennent. Rei a le câble rouge dans la main et un regard de chat pris en faute.*\n« C'était voulu. Pour tester les fusibles. »\n*Personne n'y croit. Elle non plus.*", next: "@start" },
  } },
  { id: "rei_nom", titre: "Madame la conservatrice", host: "rei", where: ["atelier"], nodes: {
    a: { who: "ines", expr: "sourire", say: "*Inès passe la tête à la porte de l'Atelier.*\n« Rei, vous auriez un tournevis fin ? »", next: "b" },
    b: { expr: "surprise", say: "*Rei se lève d'un bond, se cogne dans l'étagère, rattrape un pot de vis, en fait tomber un autre.*\n« Oui ! Madame la conservatrice ! Euh. Inès. Oui. »", next: "c" },
    c: { who: "ines", expr: "sourire", say: "*Inès ramasse trois vis à ses pieds, les pose sur l'établi, bien alignées.*\n« Le tournevis, Rei. Pas tout l'Atelier. »", next: "d" },
    d: { expr: "rougit", say: "*à toi, quand Inès est partie, la tête dans les mains :*\n« Madame la conservatrice. J'ai dit madame la conservatrice. Je vais déménager dans les Soutes. »", next: "@start" },
  } },

  // ---------------- Sayuri ----------------
  { id: "sayuri_jeudi", titre: "Encore absente", host: "rei", where: ["atelier"], nodes: {
    a: { expr: "inquiete", say: "*Rei regarde l'horloge. Jeudi, seize heures. Le thé d'Élise.*\n« Elle viendra pas. Elle vient jamais. »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*Sayuri passe dans le couloir, sans s'arrêter.*\n« Je n'ai rien à faire là-bas. »", next: "c" },
    c: { expr: "serieuse", say: "« C'est pas une question d'avoir quelque chose à faire ! C'est juste… être là. Avec nous. Une heure. »", next: "d" },
    d: { who: "sayuri", expr: "neutre", say: "*Sayuri s'arrête. Ne se retourne pas.*\n« Ça m'est égal, Rei. »\n*Elle repart.*", next: "e" },
    e: { expr: "inquiete", say: "*Rei donne un petit coup de pied dans une caisse.*\n« Égal. Elle dit toujours égal. »\n*Puis, plus bas :* « Je lui garde une tasse quand même. Elle la boit froide, le soir, quand personne regarde. Je le sais. »", next: "@start" },
  } },
  { id: "sayuri_plus_tard", titre: "Plus tard", host: "sayuri", where: ["tour", "securite"], nodes: {
    a: { who: "elise", expr: "heureuse", say: "*Élise entre, une petite boîte dans les mains.*\n« Sayuri, j'aimerais ton avis sur mon nouvel artefact. Il ne prend que cinq minutes. »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*sans quitter ses écrans :* « Plus tard. »", next: "c" },
    c: { who: "elise", expr: "inquiete", say: "« Tu dis toujours plus tard. Depuis des mois. Ce n'est pas un reproche… si. Un peu. C'en est un. »", next: "d" },
    d: { who: "sayuri", expr: "serieuse", say: "*Un long silence. Sayuri tend la main sans se retourner.*\n« Pose-la. Je la vérifierai cette nuit. »\n*Élise pose la boîte. Sourit quand même. Ressort.*", next: "e" },
    e: { who: "sayuri", expr: "neutre", say: "*à toi :* « Je vérifie tout ce qu'elle fait. Toujours. Je ne le lui dis pas. »\n« Ça ne sert à rien de le dire. »", next: "@start" },
  } },
  { id: "sayuri_apathie", titre: "Rien à signaler", host: "sayuri", where: ["securite", "parametres", "tour"], createur: true, nodes: {
    a: { who: "mina", expr: "heureuse", say: "*Mina déboule.* « Sayuri ! On a passé les cent visiteurs ! Cent ! Tu dis rien ? »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "« Rien à signaler. »", next: "c" },
    c: { who: "mina", expr: "inquiete", say: "*Mina reste plantée là.* « T'es vraiment un frigo, des fois. »\n*Elle repart, un peu moins vite que d'habitude.*", next: "d" },
    d: { who: "sayuri", expr: "neutre", say: "*Sayuri ouvre un fichier. Ajoute une ligne : « 100 visiteurs. Bien. » Le referme.*\n*à toi :* « Quoi ? Je l'ai noté. C'est pareil. »", next: "@start" },
  } },
];
