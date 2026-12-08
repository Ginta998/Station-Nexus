/* Les secrets et les events croisés d'Élise (Nexus Shop) et de Mina (Marketplace).
   Même mémoire que dans la Station (localStorage « sx_eq_mem », synchronisée avec le compte). Voir la Bible de l'Équipe Nexus.
   Style : seulement ce qui se filme, au présent, les retours à la ligne sont des coupes ; le sombre est suggéré. */
(function () {
  var t = function (m, who) { return m.talks[who] || 0; };
  window.NXEQ_HIST = {
    secrets: [
      // ---------------- Élise ----------------
      { id: "ciel", quand: "6 conversations avec Élise", who: "elise", titre: "Le ciel sous la bâche", need: function (m) { return t(m, "elise") >= 6; },
        hookExpr: "rougit", hook: "*regarde le fond du labo, puis toi* Tu veux voir quelque chose que je ne montre pas ?", oui: "Je veux bien.", start: "a",
        nodes: {
          a: { expr: "neutre", say: "*Le fond du labo. Une forme rectangulaire, sous une bâche grise couverte de poussière.*\nÉlise tire un coin. Pas toute la bâche. Un coin.", next: "b" },
          b: { expr: "sourire", say: "Une toile. Un ciel, à moitié peint. Le bleu s'arrête net, au milieu, sur une ligne de crayon.\nLe reste est blanc.", next: "c" },
          c: { expr: "rougit", say: "Elle sort le pinceau sec de sa poche de poitrine. Le tient au-dessus de la toile.\nNe touche pas.\nLe range.", next: "d" },
          d: { expr: "neutre", say: "« Un jour. »\nElle remet la bâche. Lisse le pli, deux fois.\n« Tu veux un thé ? Il est froid. Il est toujours froid. »", next: "@start" },
        } },
      { id: "reseaux", quand: "15 conversations avec Élise (créateur)", who: "elise", titre: "Ce qu'elle construisait avant", need: function (m, c) { return t(m, "elise") >= 15 && m.seen.ciel; }, createur: true,
        hookExpr: "inquiete", hook: "*Élise pose sa tasse. Elle ne la reprend pas* Il y a une chose que je dois à tout le monde, ici. Je vais commencer par toi.", oui: "Je t'écoute.", start: "a",
        nodes: {
          a: { expr: "neutre", say: "« Avant le Nexus, je travaillais pour les réseaux. Je construisais des machines qui faisaient voyager les œuvres. Plus vite. Plus loin. »\nSes mains sont à plat sur la table. Immobiles.", next: "b" },
          b: { expr: "serieuse", say: "« On me disait : tu rends l'art accessible à tous. J'étais fière. »\nUn temps.\n« Mes machines ne gardaient pas les noms. Ce n'était pas prévu. Ça n'intéressait personne. »", next: "c" },
          c: { expr: "inquiete", say: "« Un jour, j'ai entendu une peintre que j'admirais parler de ses propres toiles. Comme de choses vues quelque part. À quelqu'un d'autre. »\nÉlise regarde la bâche, au fond.\n« Ce jour-là, j'ai posé mes pinceaux. »", next: "d" },
          d: { expr: "neutre", say: "« Chaque artefact que je fais, c'est une machine qui rend du temps au lieu d'en prendre. Qui garde ton nom dessus. »\n« Je sais que ça ne répare pas tout. Je le fais quand même. »",
            choices: [{ me: "Sayuri le sait ?", go: "e" }, { me: "Merci de me l'avoir dit.", go: "f" }] },
          e: { expr: "serieuse", say: "« Elle l'a toujours su. Elle n'en a jamais parlé. »\n*Élise reprend enfin sa tasse.*\n« Elle vérifie chacun de mes artefacts avant qu'il parte. Je crois que c'est sa façon de me pardonner un peu. »", next: null },
          f: { expr: "sourire", say: "*Elle sourit, les yeux humides, sans que rien ne coule.*\n« Va créer. C'est la meilleure réponse que tu puisses me donner. »", next: null },
        } },
      // ---------------- Mina ----------------
      { id: "ticket_noir", quand: "8 conversations avec Mina", who: "mina", titre: "Le ticket noir", need: function (m) { return t(m, "mina") >= 8; },
        hookExpr: "neutre", hook: "*Mina feuillette son album, plus lentement que d'habitude* Tu m'as jamais demandé pourquoi je cours tout le temps.", oui: "Pourquoi ?", start: "a",
        nodes: {
          a: { expr: "neutre", say: "L'album s'ouvre au milieu. Là où on ne tombe jamais en feuilletant vite.\nEntre deux tickets colorés, un ticket noir. Le carton est gondolé, comme s'il avait pris l'eau.", next: "b" },
          b: { expr: "serieuse", say: "« Pendant le Grand Noir, je passais les œuvres d'une Station à l'autre. À pied. Par les coursives coupées. »\nElle parle lentement. Mina ne parle jamais lentement.", next: "c" },
          c: { expr: "inquiete", say: "« Celle-là, la Station Opale, j'y suis arrivée avec deux jours de retard. Les lumières étaient encore allumées. Personne ne répondait. »\nSon pouce passe sur le ticket noir. Ne s'arrête pas.", next: "d" },
          d: { expr: "neutre", say: "« Depuis, je cours. »\nElle referme l'album. L'élastique claque.\n*Un sourire revient, un peu trop vite.* « Bon ! Je te montre ma file du jour ? »", next: "@start" },
        } },
      { id: "trois", quand: "20 conversations avec Mina", who: "mina", titre: "Les trois Stations", need: function (m) { return t(m, "mina") >= 20 && m.seen.ticket_noir; },
        hookExpr: "rougit", hook: "*se penche vers toi, à voix basse* Si je te dis mes trois Stations préférées, tu le répètes à personne ? Surtout pas à Inès.", oui: "Juré.", start: "a",
        nodes: {
          a: { expr: "heureuse", say: "« La première : une Station où tout est dessiné à la craie. Quand il pleut dehors, ça coule un peu. L'artiste redessine tout, chaque matin. »", next: "b" },
          b: { expr: "sourire", say: "« La deuxième : une Station sous-marine. Pas de mots, que de la musique. Je m'y endors toujours. »", next: "c" },
          c: { expr: "rougit", say: "Elle hésite. Tourne une page de l'album. Une page vide, avec juste un nom écrit au crayon, en haut.\nTon nom.", next: "d" },
          d: { expr: "heureuse", say: "« La troisième, elle n'a pas encore son ticket. Elle est en train de se construire. »\n*Elle referme l'album d'un coup.* « Voilà ! Personne ! Juré ! »", next: null },
        } },
      // ---------------- deuxième fournée (8 décembre 2026) ----------------
      { id: "lettre", quand: "10 conversations avec Élise", who: "elise", titre: "La lettre jamais envoyée", need: function (m) { return t(m, "elise") >= 10 && m.seen.ciel; },
        hookExpr: "inquiete", hook: "*Élise tient une enveloppe. Elle la retourne. La retourne encore.* Tu sais garder une lettre sans l'ouvrir ?", oui: "Je sais.", start: "a",
        nodes: {
          a: { expr: "neutre", say: "*Une enveloppe épaisse, cornée aux angles. Pas de timbre. Sur le devant, une seule lettre, à l'encre bleue : « S. »*\nLe papier a été plié et déplié tant de fois qu'il est devenu doux.", next: "b" },
          b: { expr: "serieuse", say: "« Je l'ai écrite la première semaine. Quand Sayuri m'a regardée entrer au Nexus. Elle savait qui j'étais. Ce que j'avais construit. »\n*Elle pose l'enveloppe à plat.*\n« Elle n'a rien dit. Pas un mot. Depuis quatre ans. »", next: "c" },
          c: { expr: "inquiete", say: "« Dedans, il y a tout. Les machines. Les noms qu'elles ont perdus. Et une phrase que je n'arrive pas à dire à voix haute. »\n*Ses doigts se crispent sur le coin du papier.*", next: "d" },
          d: { expr: "neutre", say: "« Chaque soir, je me dis : demain. Chaque matin, je lui apporte un artefact à vérifier, à la place. »",
            choices: [{ me: "Elle la lirait, je crois.", go: "e" }, { me: "Tes artefacts parlent déjà pour toi.", go: "f" }] },
          e: { expr: "rougit", say: "*Elle range l'enveloppe dans la poche de sa blouse. Contre le pinceau sec.*\n« Peut-être. Il faudrait que je la lui donne de la main à la main. Et que je reste pendant qu'elle lit. C'est ça, le plus dur. Rester. »", next: null },
          f: { expr: "sourire", say: "*Un temps. Elle sourit, les yeux brillants.*\n« Tu es gentil. Mais une machine, ça ne demande pardon à personne. »\n*Elle range l'enveloppe. Pas au fond du tiroir. Dessus.*", next: null },
        } },
      { id: "course", quand: "12 conversations avec Mina", who: "mina", titre: "La première course", need: function (m) { return t(m, "mina") >= 12 && m.seen.ticket_noir; },
        hookExpr: "sourire", hook: "*Mina tire de son album un ticket tout petit, jauni, plus ancien que les autres* Tu veux voir le premier ? Le tout premier ?", oui: "Montre !", start: "a",
        nodes: {
          a: { expr: "heureuse", say: "*Un ticket minuscule, découpé dans du carton de boîte à chaussures. Dessus, au feutre, d'une écriture d'enfant : « STATION 9 — LIVRÉ ».*", next: "b" },
          b: { expr: "neutre", say: "« J'avais onze ans. Le Grand Noir venait de commencer. Un vieux monsieur m'a donné un rouleau de dessins et m'a dit : « Station Neuf. Ne t'arrête pas. Ne le montre à personne. » »", next: "c" },
          c: { expr: "serieuse", say: "« Les coursives étaient noires. J'ai couru. J'ai compté mes pas pour ne pas avoir peur. Quatre mille trois cent douze. »\n*Elle ralentit. Pour une fois, elle ne finit pas sa phrase en riant.*", next: "d" },
          d: { expr: "sourire", say: "« La Station Neuf avait une lampe allumée. Une seule. Une dame a pris le rouleau, l'a ouvert, et s'est mise à pleurer. C'étaient ses dessins. Elle les croyait perdus. »", next: "e" },
          e: { expr: "heureuse", say: "*Elle range le petit ticket tout devant, avant tous les autres.*\n« Depuis, je cours. Je ne sais pas faire autrement. Et quand je t'emmène quelque part trop vite, c'est un peu à cause de ce monsieur. »", next: null },
        } },
    ],
    events: [
      // ---------------- au Nexus Shop (Élise) ----------------
      { id: "rei_plans", titre: "L'escalier de la page sept", host: "elise", where: ["shop"], nodes: {
        a: { who: "rei", expr: "inquiete", say: "*Rei entre, un rouleau de plans sous le bras. Elle le déroule sur le comptoir. Il est long. Très long.*\n« Élise. Page sept. Pourquoi il y a un escalier dans un artefact de calendrier ? »", next: "b" },
        b: { who: "elise", expr: "sourire", say: "« Pour que les tâches puissent monter. »\n*Rei la fixe. Élise lui tend une tasse de thé.*", next: "c" },
        c: { who: "rei", expr: "heureuse", say: "*Rei boit. Soupire. Enroule les plans.*\n« Je trouverai. Je trouve toujours. »", next: "@start" },
      } },
      { id: "ines_jeudi_shop", titre: "Seize heures, jeudi", host: "elise", where: ["shop"], if: function () { return new Date().getDay() === 4; }, nodes: {
        a: { who: "ines", expr: "neutre", say: "*Inès, à la porte du labo, son registre contre la poitrine.*\n« Élise. Il est seize heures. »", next: "b" },
        b: { who: "elise", expr: "heureuse", say: "« J'arrive ! » *Elle cherche deux tasses. En trouve une. La rince.*\n*à toi :* « Le jeudi, c'est sacré. Elle a sûrement un poème. »", next: "c" },
        c: { who: "ines", expr: "rougit", say: "« Je n'ai pas de poème. »\n*Une feuille pliée dépasse du registre.*", next: "@start" },
      } },
      { id: "mina_test", titre: "La meilleure testeuse", host: "elise", where: ["shop"], nodes: {
        a: { who: "mina", expr: "heureuse", say: "*Mina passe en courant, s'arrête, revient en arrière.*\n« C'est le nouveau ? Je peux l'essayer ? Je peux l'essayer ! »", next: "b" },
        b: { who: "elise", expr: "sourire", say: "« Tu l'as déjà cassé deux fois. »\n« Trois. » *Mina repart avec le prototype sous le bras.*", next: "c" },
        c: { who: "elise", expr: "heureuse", say: "*à toi :* « C'est ma meilleure testeuse. Si ça survit à Mina, ça survit à tout. »", next: "@start" },
      } },
      { id: "sayuri_verif", titre: "Il est propre", host: "elise", where: ["shop"], nodes: {
        a: { who: "sayuri", expr: "serieuse", say: "*Une silhouette rouge sur le seuil. Elle n'entre pas.*\n« Ton dernier artefact. Je l'ai vérifié. Il est propre. »", next: "b" },
        b: { who: "elise", expr: "neutre", say: "*Élise pose ses outils. Se redresse.*\n« Merci, Sayuri. »\nSayuri hoche la tête. Une fois. Repart.", next: "c" },
        c: { who: "elise", expr: "sourire", say: "*à toi, plus doucement :* « Elle vérifie tout ce que je fais. Je ne m'en plains pas. »", next: "@start" },
      } },
      // ---------------- au Marketplace (Mina) ----------------
      { id: "ines_course", titre: "Un ticket de 4019", host: "mina", where: ["mkt"], nodes: {
        a: { who: "ines", expr: "serieuse", say: "*Inès, essoufflée, tient un livre.*\n« Mina. Vous avez encore laissé un ticket dans un volume de la réserve. »", next: "b" },
        b: { who: "mina", expr: "rougit", say: "« Ah ! C'était un marque-page ! »\n« C'était un ticket de 4019. » *Inès le lui rend. Mina le range dans l'album.*", next: "c" },
        c: { who: "ines", expr: "sourire", say: "*Inès repart. Puis, sans se retourner :* « Il était à la bonne page. »", next: "@start" },
      } },
      { id: "sayuri_faux", titre: "Deux x", host: "mina", where: ["mkt"], nodes: {
        a: { who: "sayuri", expr: "serieuse", say: "*Sayuri, derrière Mina, regarde par-dessus son épaule.*\n« Ce lien. Regarde l'adresse. »", next: "b" },
        b: { who: "mina", expr: "surprise", say: "« Stationexus avec deux x… Ah. »\n*Elle ferme la page. Sayuri ne dit rien de plus.*", next: "c" },
        c: { who: "mina", expr: "heureuse", say: "*à toi :* « Elle m'a appris ça. Les vrais liens ne te pressent jamais. Les faux, toujours. »", next: "@start" },
      } },
      { id: "rei_helice", titre: "L'hélice promise", host: "mina", where: ["mkt"], nodes: {
        a: { who: "rei", expr: "neutre", say: "*Rei tend la main, paume ouverte.*\n« L'hélice. Tu me l'avais promise. »", next: "b" },
        b: { who: "mina", expr: "heureuse", say: "*Mina fouille ses poches. Un bouton, une vis, un ticket. L'hélice.*\n« Elle ne sert à rien, hein. »\n« Je sais. » *Rei la prend quand même.*", next: "@start" },
      } },
      { id: "mina_nuit", titre: "Les Stations la nuit", host: "mina", where: ["mkt"], if: function (c) { return c.h < 6; }, nodes: {
        a: { who: "mina", expr: "neutre", say: "*Mina est assise sur une caisse, l'album fermé sur les genoux. Elle ne court pas.*\n« La nuit, les Stations sont plus belles. On voit lesquelles sont encore allumées. »", next: "b" },
        b: { who: "mina", expr: "sourire", say: "*Elle se relève d'un bond.*\n« Allez ! Une découverte de nuit ? »", next: "@start" },
      } },
      // ---------------- deuxième fournée : plus de frictions ----------------
      { id: "sayuri_garde", titre: "Qu'est-ce qu'il garde ?", host: "elise", where: ["shop"], nodes: {
        a: { who: "sayuri", expr: "serieuse", say: "*Sayuri prend le nouvel artefact sur le comptoir. Le retourne. Ouvre le capot du bout de l'ongle.*\n« Qu'est-ce qu'il garde, celui-là ? »", next: "b" },
        b: { who: "elise", expr: "inquiete", say: "« Rien. Il oublie tout quand on ferme la page. »\n*Ses mains se joignent. Se séparent. Se rejoignent.*", next: "c" },
        c: { who: "sayuri", expr: "neutre", say: "*Long silence. Sayuri referme le capot. Repose l'artefact. Exactement à sa place.*\n« Bien. »\nElle repart.", next: "d" },
        d: { who: "elise", expr: "neutre", say: "*Élise expire. Longtemps.*\n*à toi :* « Quatre ans qu'elle vérifie. Quatre ans que j'attends qu'elle dise autre chose que « bien ». »\n*Un temps.* « Elle l'a dit deux fois cette semaine. Je compte. »", next: "@start" },
      } },
      { id: "ines_coquilles", titre: "Trois coquilles", host: "elise", where: ["shop"], nodes: {
        a: { who: "ines", expr: "serieuse", say: "*Inès pose une fiche d'artefact sur le comptoir. Trois mots entourés à l'encre rouge.*\n« Trois coquilles. Et « accéssible » ne prend pas d'accent. »", next: "b" },
        b: { who: "elise", expr: "rougit", say: "« Inès, c'est une notice, pas un poème. »\n« Tout ce qui est lu mérite d'être juste. »", next: "c" },
        c: { who: "elise", expr: "sourire", say: "*Élise corrige. Inès attend. Vérifie. Hoche la tête.*\n*à toi :* « Elle relit tout ce qui sort d'ici. Je fais semblant d'être agacée. Ça lui fait plaisir. »", next: "@start" },
      } },
      { id: "rei_ressort2", titre: "Quatorze ressorts", host: "elise", where: ["shop"], nodes: {
        a: { who: "rei", expr: "serieuse", say: "*Rei pose une caisse sur le comptoir. Dedans, quatorze petits ressorts, alignés.*\n« Je les ai tous retirés. L'artefact marche mieux sans. »", next: "b" },
        b: { who: "elise", expr: "inquiete", say: "« Tous ? Même le bleu ? »\n« Surtout le bleu. »", next: "c" },
        c: { who: "elise", expr: "neutre", say: "*Élise prend le ressort bleu. Le fait rouler dans sa paume. Le glisse dans sa poche de poitrine, à côté du pinceau.*\n« Il était joli, quand même. »\n*Rei lève les yeux au ciel. Mais elle sourit.*", next: "@start" },
      } },
      { id: "ines_vitesse", titre: "Laisse-le regarder", host: "mina", where: ["mkt"], nodes: {
        a: { who: "ines", expr: "serieuse", say: "*Inès apparaît derrière Mina, son registre sous le bras.*\n« Mina. Il ne t'écoute plus. Il regarde une affiche depuis tout à l'heure. Laisse-le regarder. »", next: "b" },
        b: { who: "mina", expr: "rougit", say: "« Je l'aidais ! »\n« Tu l'aidais à ne pas choisir. »", next: "c" },
        c: { who: "mina", expr: "neutre", say: "*Mina ouvre la bouche. La referme. Serre son album.*\nInès repart, sans un mot de plus.", next: "d" },
        d: { who: "mina", expr: "sourire", say: "*à toi, plus bas, plus lentement :* « …Bon. Prends ton temps. Celle qui t'attire, c'est la bonne. Je reste là si tu veux un ticket. »", next: "@start" },
      } },
      { id: "elise_cherche", titre: "Celles qui ont mes outils", host: "mina", where: ["mkt"], nodes: {
        a: { who: "elise", expr: "neutre", say: "*Élise, une tasse à la main, regarde par-dessus l'épaule de Mina.*\n« Lesquelles utilisent le Manuscrit ? Tu sais, toi ? »", next: "b" },
        b: { who: "mina", expr: "heureuse", say: "« Toutes celles avec un livre sur la porte ! Il y en a une avec un phare, une avec des marionnettes… »\n*Élise sourit. Ne boit pas son thé.*", next: "c" },
        c: { who: "elise", expr: "sourire", say: "*à toi :* « J'aime savoir qu'une petite machine a aidé quelqu'un à finir quelque chose. C'est la seule statistique qui m'intéresse. »", next: "@start" },
      } },
      { id: "rei_chemin", titre: "Le chemin le plus court", host: "mina", where: ["mkt"], nodes: {
        a: { who: "rei", expr: "neutre", say: "*Rei, sa caisse à outils à la main.*\n« Mina. La Station aux lanternes. Elle clignote. C'est par où, le plus court ? »", next: "b" },
        b: { who: "mina", expr: "heureuse", say: "« Coursive douze, l'ascenseur qui grince, à gauche après le distributeur cassé, et tu sautes la marche quatre. »\n*Rei note sur sa main au feutre.*", next: "c" },
        c: { who: "mina", expr: "sourire", say: "*à toi :* « Je connais tous les chemins. À force de courir. C'est le seul truc que je sais mieux que tout le monde. »", next: "@start" },
      } },
    ],
  };
})();
