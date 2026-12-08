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
    ],
  };
})();
