// Les events croisés, troisième fournée (8 décembre 2026) : les défauts. Chacune a les siens, et les autres le lui disent.
//   Mina : la leader. Avenante, lumineuse, professionnelle ; elle veut que tout soit propre et parfait, se soucie du regard des autres,
//          contrôle un peu trop (étiquettes, cadres, vitrines) et vouvoie même ses collègues devant un invité. Ça agace Inès.
//   Inès : franche jusqu'à la rudesse, parfois abrupte avec les artistes ; mais personne ne les défend comme elle. Mina la reprend.
//   Rei : maladroite, un peu gourde. On l'aime comme ça ; elle, pas toujours.
//   Sayuri : sèche, à l'écart, apathique. On lui reproche de ne jamais venir. Elle répond que ça lui est égal.
// Même règle que les autres : une dispute se règle par un geste, pas par un discours.

export const EVENTS3 = [
  // ---------------- Inès ----------------
  { id: "ines_etiquettes", titre: "Les étiquettes de Mina", host: "ines", where: ["station"], nodes: {
    a: { who: "punk", expr: "neutre", say: "*Punk roule de vitrine en vitrine, une étiqueteuse fixée sur le dos. Sous chaque cartel écrit à la main par les artistes, il colle une étiquette imprimée, bien droite. Bip. Bip. Bip.*", next: "b" },
    b: { who: "mina", expr: "sourire", say: "*Dans l'oreillette d'Inès, Mina, qui suit Punk sur sa caméra :*\n« Un peu plus à gauche, Punk. Voilà. Parfait. »", next: "c" },
    c: { who: "ines", expr: "serieuse", say: "*Inès décolle les étiquettes. Une par une. Avec l'ongle.*\n« Les artistes ont écrit ces cartels eux-mêmes. »\n« Ils sont illisibles, Inès. »\n« Ils sont à eux. Et tu n'as rien à faire ici, même par robot interposé. »", next: "d" },
    d: { who: "mina", expr: "neutre", say: "*Un silence sur la ligne. Quand Mina reprend, sa voix est toujours aimable. Un peu trop.*\n« Vous ne pouvez pas tout laisser au hasard. Les visiteurs nous jugent sur ces détails. »", next: "e" },
    e: { who: "ines", expr: "rougit", say: "« Et les artistes nous jugent sur le respect. »\n*Le lendemain, sous chaque cartel, il y a une toute petite étiquette, presque invisible, avec la transcription. Inès la laisse. Elle ne dit rien. C'est un accord.*", next: "@start" },
  } },
  { id: "ines_regard", titre: "Ce que pensent les visiteurs", host: "ines", where: ["station"], createur: true, nodes: {
    a: { who: "mina", expr: "inquiete", say: "*Dans l'oreillette d'Inès, si fort que vous l'entendez : Mina, qui relit la présentation de votre Station depuis le Marketplace. Pour la cinquième fois.*\n« Pardonnez-moi. Je me demandais si cela ne paraît pas un peu… prétentieux. Vu de l'extérieur. Les visiteurs sont sensibles à ces choses. »", choices: [{ me: "Non, c'est très bien.", go: "b" }, { me: "Ça vous inquiète beaucoup, ce que pensent les gens.", go: "c" }] },
    b: { who: "mina", expr: "neutre", say: "« Vous avez raison. Sans doute. »\n*On l'entend déplacer une virgule. La remettre où elle était.*", next: "d" },
    c: { who: "mina", expr: "rougit", say: "*Un temps.*\n« Beaucoup trop. Élise me le dit le jeudi. Rei me le dit avec ses silences. Inès me le dit dans cette oreillette. »", next: "d" },
    d: { who: "ines", expr: "neutre", say: "*Inès, sans lever les yeux :*\n« Mina. C'est sa Station, pas ta vitrine. On ne range pas sa maison pour les voisins. On la range pour y vivre. »\n*La ligne reste ouverte. Pour une fois, Mina ne répond pas.*", next: "@start" },
  } },
  { id: "ines_couleurs", titre: "Le cadre penché", host: "ines", where: ["station"], nodes: {
    a: { who: "mina", expr: "sourire", say: "*Dans l'oreillette d'Inès, la voix de Mina, très chaleureuse :*\n« Bienvenue à notre invité·e, vraiment, je suis ravie de… un instant. Inès. Le cadre du fond. Il penche d'un millimètre. Je le vois sur la caméra trois. »", next: "b" },
    b: { who: "ines", expr: "neutre", say: "*Inès ne bouge pas.*\n« Il était droit. »\n« Il ne l'est pas. »\n« Tu surveilles mes salles par caméra, maintenant ? »", next: "c" },
    c: { who: "mina", expr: "rougit", say: "« Je… surveille la qualité de l'accueil. *un temps* … de vous voir. Où en étais-je ? Ah oui. Bienvenue. »", next: "d" },
    d: { who: "ines", expr: "sourire", say: "*Inès coupe l'oreillette. à ⟨toi¦vous⟩ :* « Il est droit. Il a toujours été droit. Elle a besoin qu'il y ait quelque chose à redresser. »", next: "@start" },
  } },

  // ---------------- Mina ----------------
  { id: "mina_abrupte", titre: "La couverture illisible", host: "ines", where: ["station"], createur: true, nodes: {
    a: { who: "ines", expr: "serieuse", say: "*Inès regarde une affiche de ⟨ta¦votre⟩ Station, la tête penchée.*\n« Le titre, on ne le lit pas à trois mètres. Personne ne s'arrête devant une affiche qu'on ne lit pas. ⟨Change-la¦Changez-la⟩. »", next: "b" },
    b: { who: "mina", expr: "serieuse", say: "*Son oreillette grésille. Mina, qui avait tout entendu :*\n« Inès. On ne parle pas ainsi d'une œuvre. Pas devant la personne qui l'a faite. Pas comme ça. »", next: "c" },
    c: { who: "ines", expr: "neutre", say: "« Je dis la vérité. Mieux vaut l'entendre de moi que du silence des visiteurs. Et arrête d'écouter mes conversations. »", next: "d" },
    d: { who: "mina", expr: "sourire", say: "*à vous, avec une voix parfaite :*\n« Ce qu'Inès veut dire : votre affiche est très belle, et le titre gagnerait à être plus grand, pour qu'on le lise de loin. C'est un excellent conseil. Il méritait d'être mieux présenté. »", next: "e" },
    e: { who: "ines", expr: "rougit", say: "*Inès se gratte la tempe, du bout de sa plume.*\n« … Pardon. Elle est belle, ⟨ton¦votre⟩ affiche. Vraiment. *un temps* Le titre plus gros quand même. »\n*Dans l'oreillette, un tout petit soupir. C'est la version de Mina d'un fou rire.*", next: "@start" },
  } },

  // ---------------- Rei ----------------
  { id: "rei_cable", titre: "Le mauvais câble", host: "rei", where: ["atelier"], createur: true, nodes: {
    a: { expr: "heureuse", say: "*Rei branche un artefact tout neuf. Dans son oreillette, Élise suit l'installation depuis son labo, sur l'écran.*\n« Tu vas voir, c'est trois secondes. Je l'ai fait cent fois. »", next: "b" },
    b: { expr: "surprise", say: "*Clac. Toutes les lumières de l'Atelier s'éteignent. Puis la radio se met à jouer, très fort, un air que personne ne connaît.*", next: "c" },
    c: { who: "elise", expr: "sourire", say: "*Dans le noir, la voix d'Élise, très douce, dans l'oreillette :* « Le câble bleu, ma belle. Pas le rouge. »", next: "d" },
    d: { expr: "rougit", say: "*Les lumières reviennent. Rei a le câble rouge dans la main et un regard de chat pris en faute.*\n« C'était voulu. Pour tester les fusibles. »\n*Personne n'y croit. Elle non plus.*", next: "@start" },
  } },
  { id: "rei_nom", titre: "Madame la conservatrice", host: "rei", where: ["atelier"], nodes: {
    a: { who: "ines", expr: "sourire", say: "*L'oreillette de Rei grésille.*\n« Rei. T'aurais un tournevis fin ? Une vitrine de la salle deux. »", next: "b" },
    b: { expr: "surprise", say: "*Rei se lève d'un bond, se cogne dans l'étagère, rattrape un pot de vis, en fait tomber un autre.*\n« Oui ! Madame la conservatrice ! Euh. Inès. Oui. J'envoie Punk. »", next: "c" },
    c: { who: "ines", expr: "sourire", say: "*Un silence. Puis :* « Le tournevis, Rei. Pas tout l'Atelier. J'ai entendu les vis tomber d'ici. »", next: "d" },
    d: { expr: "rougit", say: "*Punk repart avec le tournevis. Rei, la tête dans les mains, à ⟨toi¦vous⟩ :*\n« Madame la conservatrice. J'ai dit madame la conservatrice. Je vais déménager dans les Soutes. »", next: "@start" },
  } },

  // ---------------- Sayuri ----------------
  { id: "sayuri_jeudi", ensemble: true, titre: "Encore absente", host: "rei", where: ["atelier"], nodes: {
    a: { expr: "inquiete", say: "*Rei regarde l'horloge. Jeudi, seize heures. Le thé d'Élise.*\n« Elle viendra pas. Elle vient jamais. »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "*Sayuri passe dans le couloir, sans s'arrêter.*\n« Je n'ai rien à faire là-bas. »", next: "c" },
    c: { expr: "serieuse", say: "« C'est pas une question d'avoir quelque chose à faire ! C'est juste… être là. Avec nous. Une heure. »", next: "d" },
    d: { who: "sayuri", expr: "neutre", say: "*Sayuri s'arrête. Ne se retourne pas.*\n« Ça m'est égal, Rei. »\n*Elle repart.*", next: "e" },
    e: { expr: "inquiete", say: "*Rei donne un petit coup de pied dans une caisse.*\n« Égal. Elle dit toujours égal. »\n*Puis, plus bas :* « Je lui garde une tasse quand même. Elle la boit froide, le soir, quand personne regarde. Je le sais. »", next: "@start" },
  } },
  { id: "sayuri_plus_tard", titre: "Plus tard", host: "sayuri", where: ["tour", "securite"], nodes: {
    a: { who: "punk", expr: "neutre", say: "*Punk entre dans la tour, une petite boîte sur le dos. Il attend à côté de la console. Bip.*", next: "b" },
    b: { who: "elise", expr: "heureuse", say: "*Dans l'oreillette, Élise :*\n« Sayuri, j'aimerais ton avis sur mon nouvel artefact. Il ne prend que cinq minutes. »", next: "c" },
    c: { who: "sayuri", expr: "neutre", say: "*sans quitter ses écrans :* « Plus tard. »", next: "d" },
    d: { who: "elise", expr: "inquiete", say: "« Tu dis toujours plus tard. Depuis des mois. Ce n'est pas un reproche… si. Un peu. C'en est un. »", next: "e" },
    e: { who: "sayuri", expr: "serieuse", say: "*Un long silence. Sayuri tend la main sans se retourner. Punk y dépose la boîte.*\n« Je la vérifierai cette nuit. »", next: "f" },
    f: { who: "sayuri", expr: "neutre", say: "*Élise raccroche. Sayuri, à ⟨toi¦vous⟩ :* « Je vérifie tout ce qu'elle fait. Toujours. Je ne le lui dis pas. »\n« Ça ne sert à rien de le dire. »", next: "@start" },
  } },
  { id: "sayuri_apathie", titre: "Rien à signaler", host: "sayuri", where: ["securite", "parametres", "tour"], createur: true, nodes: {
    a: { who: "mina", expr: "heureuse", say: "*Dans l'oreillette de Sayuri, Mina, son carnet ouvert à une page soulignée en vert :*\n« Sayuri. Nous avons passé les cent visiteurs. Cent. Je tenais à vous l'annoncer moi-même. »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "« Rien à signaler. »", next: "c" },
    c: { who: "mina", expr: "inquiete", say: "*Un silence sur la ligne.*\n« Un « bravo » serait apprécié. Pour le moral de l'équipe. »\n*Elle raccroche, un peu moins vite que d'habitude.*", next: "d" },
    d: { who: "sayuri", expr: "neutre", say: "*Sayuri ouvre un fichier. Ajoute une ligne : « 100 visiteurs. Bien. » Le referme.*\n*à ⟨toi¦vous⟩ :* « Quoi ? Je l'ai noté. C'est pareil. »\n*Le soir, Punk dépose un café sur le bureau de Mina, au Marketplace. Froid. Sans mot. Mina le boit quand même.*", next: "@start" },
  } },
];
