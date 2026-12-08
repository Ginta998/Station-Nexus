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
    a: { who: "mina", expr: "sourire", say: "*Mina passe devant les vitrines avec une petite étiqueteuse. Elle colle, sous chaque cartel écrit à la main par les artistes, une étiquette imprimée, bien droite.*", next: "b" },
    b: { who: "ines", expr: "serieuse", say: "*Inès les décolle. Une par une. Avec l'ongle.*\n« Les artistes ont écrit ces cartels eux-mêmes. »\n« Ils sont illisibles, Inès. »\n« Ils sont à eux. »", next: "c" },
    c: { who: "mina", expr: "neutre", say: "*Mina regarde la pile d'étiquettes dans la main d'Inès. Son sourire ne bouge pas. Sa mâchoire, si.*\n« Vous ne pouvez pas tout laisser au hasard. Les visiteurs nous jugent sur ces détails. »", next: "d" },
    d: { who: "ines", expr: "rougit", say: "« Et les artistes nous jugent sur le respect. »\n*Mina repart. Le lendemain, sous chaque cartel, il y a une toute petite étiquette, presque invisible, avec la transcription.*\n*Inès la laisse. Elle ne dit rien. C'est un accord.*", next: "@start" },
  } },
  { id: "ines_regard", titre: "Ce que pensent les visiteurs", host: "ines", where: ["station"], createur: true, nodes: {
    a: { who: "mina", expr: "inquiete", say: "*Mina relit la présentation de votre Station. Pour la cinquième fois. Ses lèvres bougent.*\n« Pardonnez-moi. Je me demandais si cela ne paraît pas un peu… prétentieux. Vu de l'extérieur. Les visiteurs sont sensibles à ces choses. »", choices: [{ me: "Non, c'est très bien.", go: "b" }, { me: "Ça vous inquiète beaucoup, ce que pensent les gens.", go: "c" }] },
    b: { who: "mina", expr: "neutre", say: "« Vous avez raison. Sans doute. »\n*Elle déplace une virgule. La remet où elle était.*", next: "d" },
    c: { who: "mina", expr: "rougit", say: "*Elle pose son carnet.*\n« Beaucoup trop. Élise me le dit le jeudi. Rei me le dit avec ses yeux. Inès me le crie dans le couloir. »", next: "d" },
    d: { who: "ines", expr: "neutre", say: "*Inès, sans lever les yeux :*\n« Mina. C'est sa Station, pas ta vitrine. On ne range pas sa maison pour les voisins. On la range pour y vivre. »\n*Mina referme son carnet. Pour une fois, elle ne répond pas.*", next: "@start" },
  } },
  { id: "ines_couleurs", titre: "Le cadre penché", host: "ines", where: ["station"], nodes: {
    a: { who: "mina", expr: "sourire", say: "*Mina vous accueille, très chaleureuse, et s'arrête au milieu de sa phrase. Un cadre, au fond, penche d'un millimètre.*\n« Bienvenue, vraiment, je suis ravie de… un instant. »", next: "b" },
    b: { who: "mina", expr: "rougit", say: "*Elle traverse la salle. Redresse. Recule. Redresse encore. Revient.*\n« … de vous voir. Où en étais-je ? Ah oui. Bienvenue. »", next: "c" },
    c: { who: "ines", expr: "neutre", say: "*Inès, derrière son registre :* « Il était droit. »\n« Il ne l'était pas. »\n« Il l'est encore moins maintenant. »", next: "@start" },
  } },

  // ---------------- Mina ----------------
  { id: "mina_abrupte", titre: "La couverture illisible", host: "ines", where: ["station"], createur: true, nodes: {
    a: { who: "ines", expr: "serieuse", say: "*Inès regarde une affiche de votre Station, la tête penchée.*\n« Le titre, on ne le lit pas à trois mètres. Personne ne s'arrête devant une affiche qu'on ne lit pas. ⟨Change-la¦Changez-la⟩. »", next: "b" },
    b: { who: "mina", expr: "serieuse", say: "« Inès. »\n*Mina n'a pas élevé la voix. Elle n'en a pas besoin.*\n« On ne parle pas ainsi d'une œuvre. Pas devant son auteur. Pas comme ça. »", next: "c" },
    c: { who: "ines", expr: "neutre", say: "« Je dis la vérité. Il préfère l'entendre de moi que du silence des visiteurs. »", next: "d" },
    d: { who: "mina", expr: "sourire", say: "*à vous, avec un sourire parfait :*\n« Ce qu'Inès veut dire : votre affiche est très belle, et le titre gagnerait à être plus grand, pour qu'on le lise de loin. C'est un excellent conseil. Il méritait d'être mieux présenté. »", next: "e" },
    e: { who: "ines", expr: "rougit", say: "*Inès se gratte la tempe, du bout de sa plume.*\n« … Pardon. Elle est belle, ⟨ton¦votre⟩ affiche. Vraiment. *un temps* Le titre plus gros quand même. »\n*Mina lève les yeux au ciel, très discrètement. C'est sa version d'un fou rire.*", next: "@start" },
  } },

  // ---------------- Rei ----------------
  { id: "rei_cable", titre: "Le mauvais câble", host: "rei", where: ["atelier"], createur: true, nodes: {
    a: { expr: "heureuse", say: "*Rei branche un artefact tout neuf. Élise regarde, les mains jointes.*\n« Tu vas voir, c'est trois secondes. Je l'ai fait cent fois. »", next: "b" },
    b: { expr: "surprise", say: "*Clac. Toutes les lumières de l'Atelier s'éteignent. Puis la radio se met à jouer, très fort, un air que personne ne connaît.*", next: "c" },
    c: { who: "elise", expr: "sourire", say: "*Dans le noir, la voix d'Élise, très douce :* « Le câble bleu, ma belle. Pas le rouge. »", next: "d" },
    d: { expr: "rougit", say: "*Les lumières reviennent. Rei a le câble rouge dans la main et un regard de chat pris en faute.*\n« C'était voulu. Pour tester les fusibles. »\n*Personne n'y croit. Elle non plus.*", next: "@start" },
  } },
  { id: "rei_nom", titre: "Madame la conservatrice", host: "rei", where: ["atelier"], nodes: {
    a: { who: "ines", expr: "sourire", say: "*Inès passe la tête à la porte de l'Atelier.*\n« Rei. T'aurais un tournevis fin ? »", next: "b" },
    b: { expr: "surprise", say: "*Rei se lève d'un bond, se cogne dans l'étagère, rattrape un pot de vis, en fait tomber un autre.*\n« Oui ! Madame la conservatrice ! Euh. Inès. Oui. »", next: "c" },
    c: { who: "ines", expr: "sourire", say: "*Inès enjambe les vis sans les regarder.*\n« Le tournevis, Rei. Pas tout l'Atelier. »", next: "d" },
    d: { expr: "rougit", say: "*à ⟨toi,¦vous,⟩ quand Inès est partie, la tête dans les mains :*\n« Madame la conservatrice. J'ai dit madame la conservatrice. Je vais déménager dans les Soutes. »", next: "@start" },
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
    a: { who: "mina", expr: "heureuse", say: "*Mina entre, son carnet ouvert à une page soulignée en vert.*\n« Sayuri. Nous avons passé les cent visiteurs. Cent. Je tenais à vous l'annoncer moi-même. »", next: "b" },
    b: { who: "sayuri", expr: "neutre", say: "« Rien à signaler. »", next: "c" },
    c: { who: "mina", expr: "inquiete", say: "*Mina reste là, très droite.*\n« Un « bravo » serait apprécié. Pour le moral de l'équipe. »\n*Silence. Elle repart, un peu moins vite que d'habitude.*", next: "d" },
    d: { who: "sayuri", expr: "neutre", say: "*Sayuri ouvre un fichier. Ajoute une ligne : « 100 visiteurs. Bien. » Le referme.*\n*à toi :* « Quoi ? Je l'ai noté. C'est pareil. »\n*Le soir, sur le bureau de Mina, il y a un café. Froid. Sans mot. Mina le boit quand même.*", next: "@start" },
  } },
];
