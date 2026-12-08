/* Les secrets et les events croisés d'Élise (Nexus Shop) et de Mina (Marketplace).
   Même mémoire que dans la Station (localStorage « sx_eq_mem », synchronisée avec le compte). Voir la Bible de l'Équipe Nexus.
   Les secrets : à la première personne, les gestes courts entre astérisques ; ils s'ouvrent avec les quêtes.
   Les events : chacune à son poste, les autres parlent à l'oreillette ; Rei et Sayuri se déplacent (ici: true) ; Punk porte les objets. */
(function () {
  var t = function (m, who) { return m.talks[who] || 0; };
  var fini = function (m, id) { return ((m.q || {})[id]) === "fin"; }; // les secrets s'ouvrent avec les quêtes
  window.NXEQ_HIST = {
    secrets: [
      // ---------------- Élise ----------------
      { id: "ciel", quand: "Après la quête « Le colis sans adresse »", who: "elise", titre: "Le ciel sous la bâche", need: function (m) { return fini(m, "colis"); },
        hookExpr: "rougit", hook: "*Elle regarde le fond du labo, puis toi.* Le colis, le jasmin, la lettre de mon élève… Tu veux voir ce qu'elle voulait que je reprenne ?", oui: "Je veux bien.", start: "a",
        nodes: {
          a: { expr: "neutre", say: "*Au fond du labo, une forme rectangulaire sous une bâche grise. Elle en tire un coin. Pas toute la bâche. Un coin.*\nUne toile. Un ciel. Je l'ai commencé il y a des années.", next: "b" },
          b: { expr: "sourire", say: "Tu vois, le bleu s'arrête net, au milieu, sur une ligne de crayon. Le reste est blanc. C'est le jour où j'ai compris ce que faisaient mes machines.", next: "c" },
          c: { expr: "rougit", say: "*Elle sort le pinceau sec de sa poche de poitrine. Le tient au-dessus de la toile. Ne touche pas. Le range.*\nPas encore.", next: "d" },
          d: { expr: "neutre", say: "Un jour. *Elle remet la bâche et lisse le pli, deux fois.* Tu veux un thé ? Il est froid. Il est toujours froid.", next: "@start" },
        } },
      { id: "reseaux", quand: "Après la quête « Les masques blancs »", who: "elise", titre: "Ce qu'elle construisait avant", need: function (m) { return fini(m, "masques") && m.seen.ciel; }, createur: true,
        hookExpr: "inquiete", hook: "*Elle pose sa tasse. Elle ne la reprend pas.* Les masques… tu as vu mon dessin dedans. Je te dois toute l'histoire. Je vais commencer par toi.", oui: "Je t'écoute.", start: "a",
        nodes: {
          a: { expr: "neutre", say: "Avant le Nexus, je travaillais pour les réseaux. Je construisais des machines qui faisaient voyager les œuvres. Plus vite. Plus loin. *Ses mains sont à plat sur la table. Immobiles.*", next: "b" },
          b: { expr: "serieuse", say: "On me disait : tu rends l'art accessible à tous. J'étais fière. Mes machines ne gardaient pas les noms. Ce n'était pas prévu. Ça n'intéressait personne.", next: "c" },
          c: { expr: "inquiete", say: "Un jour, j'ai entendu une peintre que j'admirais parler de ses propres toiles. Comme de choses vues quelque part. À quelqu'un d'autre. *Elle regarde la bâche, au fond.* Ce jour-là, j'ai posé mes pinceaux.", next: "d" },
          d: { expr: "neutre", say: "Chaque artefact que je fais, maintenant, c'est une machine qui rend du temps au lieu d'en prendre. Qui garde ton nom dessus. Ça ne répare pas tout. Je le fais quand même.",
            choices: [{ me: "Sayuri le sait ?", go: "e" }, { me: "Merci de me l'avoir dit.", go: "f" }] },
          e: { expr: "serieuse", say: "Elle l'a toujours su. Elle n'en a jamais parlé. *Elle reprend enfin sa tasse.* Elle vérifie chacun de mes artefacts. Je crois que c'est sa façon de me pardonner un peu.", next: null },
          f: { expr: "sourire", say: "*Les yeux humides, sans que rien ne coule.*\nVa créer. C'est la meilleure réponse que tu puisses me donner.", next: null },
        } },
      // ---------------- Mina ----------------
      { id: "ticket_noir", quand: "Après la quête « La vitrine parfaite »", who: "mina", titre: "Le ticket noir", need: function (m) { return fini(m, "vitrine"); },
        hookExpr: "neutre", hook: "*Elle redresse un panneau du Marketplace. Puis un deuxième. Ils étaient droits.* Après la vitrine… vous ne m'avez jamais demandé pourquoi tout doit être parfait, avec moi.", oui: "Pourquoi ?", start: "a",
        nodes: {
          a: { expr: "neutre", say: "*Elle ouvre son album, à une page où l'on ne tombe jamais en feuilletant vite.*\nTous mes tickets sont droits. Sauf celui-ci. Le noir. Il a pris l'eau. C'est le seul que je n'arrive pas à redresser.", next: "b" },
          b: { expr: "serieuse", say: "Pendant le Grand Noir, je passais les œuvres d'une Station à l'autre. À pied. Par les coursives coupées. J'avais un itinéraire, des horaires. Je les tenais. *Sa voix perd un peu sa tenue d'hôtesse.*", next: "c" },
          c: { expr: "inquiete", say: "La Station Opale, j'y suis arrivée avec deux jours de retard. Une coursive effondrée, un détour. Les lumières étaient encore allumées. Personne ne répondait. *Son pouce passe sur le ticket noir. Ne s'arrête pas.*", next: "d" },
          d: { expr: "neutre", say: "Depuis, rien n'arrive en retard. Rien ne traîne. Rien n'est de travers. *Elle referme l'album, remet l'élastique bien au centre.* Inès appelle ça du contrôle. Elle a raison. Je n'ai pas trouvé d'autre façon de ne plus arriver trop tard.", next: "e" },
          e: { expr: "sourire", say: "*Le sourire d'accueil revient, presque parfait.*\nPardon. Ce n'était pas un sujet pour une visite. Je vous montre ma sélection du jour ?", next: "@start" },
        } },
      { id: "trois", quand: "Après la quête « La Station Opale »", who: "mina", titre: "Les trois Stations", need: function (m) { return fini(m, "opale") && m.seen.ticket_noir; },
        hookExpr: "rougit", hook: "*Elle baisse la voix, ce qu'elle ne fait jamais en service.* Depuis Opale, je m'autorise des choses. Une hôtesse n'a pas de préférée. Si je vous dis les miennes, vous ne le répétez pas ? Surtout pas à Inès.", oui: "Juré.", start: "a",
        nodes: {
          a: { expr: "heureuse", say: "La première : une Station où tout est dessiné à la craie. Quand il pleut dehors, ça coule un peu. L'artiste redessine tout, chaque matin. C'est la seule Station en désordre que j'aime.", next: "b" },
          b: { expr: "sourire", say: "La deuxième : une Station sous-marine. Pas de mots, que de la musique. Je m'y assois et, pendant une heure, je ne range rien.", next: "c" },
          c: { expr: "rougit", say: "*Elle tourne une page de l'album. Une page vide, avec une seule étiquette en haut, écrite à la main.* Votre nom.", next: "d" },
          d: { expr: "heureuse", say: "La troisième n'a pas encore son ticket. Elle est en train de se construire. *Elle referme l'album, très droite.* Voilà. Ce n'est pas professionnel du tout. Oubliez.", next: null },
        } },
      // ---------------- deuxième fournée (8 décembre 2026) ----------------
      { id: "lettre", quand: "Après la quête « Les masques blancs »", who: "elise", titre: "La lettre jamais envoyée", need: function (m) { return fini(m, "masques") && m.seen.ciel; },
        hookExpr: "inquiete", hook: "*Elle tient une enveloppe. La retourne. La retourne encore.* Tu sais garder une lettre sans l'ouvrir ?", oui: "Je sais.", start: "a",
        nodes: {
          a: { expr: "neutre", say: "Pas de timbre. Juste une lettre sur le devant : « S. » Je l'ai pliée et dépliée tant de fois que le papier est devenu doux.", next: "b" },
          b: { expr: "serieuse", say: "Je l'ai écrite ma première semaine au Nexus. Sayuri m'a regardée entrer. Elle savait qui j'étais. Ce que j'avais construit. Elle n'a rien dit. Pas un mot. Depuis quatre ans.", next: "c" },
          c: { expr: "inquiete", say: "Dedans, il y a tout. Les machines. Les noms qu'elles ont perdus. Et une phrase que je n'arrive pas à dire à voix haute. *Ses doigts se crispent sur le coin du papier.*", next: "d" },
          d: { expr: "neutre", say: "Chaque soir, je me dis : demain. Chaque matin, je lui envoie un artefact à vérifier, à la place.",
            choices: [{ me: "Elle la lirait, je crois.", go: "e" }, { me: "Tes artefacts parlent déjà pour toi.", go: "f" }] },
          e: { expr: "rougit", say: "*Elle range l'enveloppe dans sa blouse, contre le pinceau sec.*\nPeut-être. Il faudrait que je la lui donne de la main à la main. Pas par Punk. Et que je reste pendant qu'elle lit. C'est ça, le plus dur. Rester.", next: null },
          f: { expr: "sourire", say: "*Elle sourit, les yeux brillants.*\nTu es gentil. Mais une machine, ça ne demande pardon à personne. *Elle range l'enveloppe. Pas au fond du tiroir. Dessus.*", next: null },
        } },
      { id: "course", quand: "Après la quête « L'inspection »", who: "mina", titre: "La première course", need: function (m) { return fini(m, "inspection") && m.seen.ticket_noir; },
        hookExpr: "sourire", hook: "*Mina tire de son album un ticket tout petit, jauni, le seul sans étiquette* Vous voulez voir le premier ? Le tout premier ?", oui: "Montrez-moi.", start: "a",
        nodes: {
          a: { expr: "heureuse", say: "*Un ticket minuscule, découpé dans du carton de boîte à chaussures.*\nRegardez l'écriture. « STATION 9 — LIVRÉ ». Au feutre. C'est la mienne, à onze ans.", next: "b" },
          b: { expr: "neutre", say: "« J'avais onze ans. Le Grand Noir venait de commencer. Un vieux monsieur m'a donné un rouleau de dessins et m'a dit : « Station Neuf. Ne t'arrête pas. Ne le montre à personne. » »", next: "c" },
          c: { expr: "serieuse", say: "« Les coursives étaient noires. J'ai compté mes pas pour ne pas avoir peur. Quatre mille trois cent douze. Je les ai notés, en arrivant. C'est la première liste que j'ai faite de ma vie. »", next: "d" },
          d: { expr: "sourire", say: "« La Station Neuf avait une lampe allumée. Une seule. Une dame a pris le rouleau, l'a ouvert, et s'est mise à pleurer. C'étaient ses dessins. Elle les croyait perdus. »", next: "e" },
          e: { expr: "heureuse", say: "*Elle range le petit ticket tout devant, avant tous les autres. Sans étiquette. Exprès.*\n« Quand je vous accueille, quand je redresse un cadre, quand je vérifie trois fois qu'une vitrine est prête, c'est pour elle. Pour que chaque artiste ait sa lampe allumée. »", next: null },
        } },
    ],
    events: [
      // ---------------- au Nexus Shop (Élise) ----------------
      { id: "rei_plans", titre: "L'escalier de la page sept", host: "elise", where: ["shop"], nodes: {
        a: { ici: true, who: "rei", expr: "inquiete", say: "*Rei entre, un rouleau de plans sous le bras. Elle le déroule sur le comptoir. Il est long. Très long.*\n« Élise. Page sept. Pourquoi il y a un escalier dans un artefact de calendrier ? »", next: "b" },
        b: { who: "elise", expr: "sourire", say: "« Pour que les tâches puissent monter. »\n*Rei la fixe. Élise lui tend une tasse de thé.*", next: "c" },
        c: { ici: true, who: "rei", expr: "heureuse", say: "*Rei boit. Soupire. Enroule les plans.*\n« Je trouverai. Je trouve toujours. »", next: "@start" },
      } },
      { id: "ines_jeudi_shop", titre: "Seize heures, jeudi", host: "elise", where: ["shop"], if: function () { return new Date().getDay() === 4; }, nodes: {
        a: { who: "ines", expr: "neutre", say: "*L'oreillette d'Élise grésille. La voix d'Inès, depuis l'anneau des Stations :*\n« Élise. Il est seize heures. Ce soir, après la fermeture, chez toi. »", next: "b" },
        b: { who: "elise", expr: "heureuse", say: "« J'y serai ! » *Elle cherche deux tasses. En trouve une. La rince quand même.*\n*à toi :* « Le jeudi, c'est sacré. Elle a sûrement un poème. »", next: "c" },
        c: { who: "ines", expr: "rougit", say: "« Je n'ai pas de poème. »\n*On entend une feuille qu'on plie, très vite, à l'autre bout du vaisseau.*", next: "@start" },
      } },
      { id: "mina_test", titre: "La meilleure testeuse", host: "elise", where: ["shop"], nodes: {
        a: { who: "punk", expr: "neutre", say: "*Punk dépose un dossier relié sur le comptoir, bien droit. Un bip.*", next: "b" },
        b: { who: "mina", expr: "serieuse", say: "*La voix de Mina, dans l'oreillette d'Élise :*\n« Mon rapport sur votre dernier artefact, Élise. Quatorze remarques. Classées par gravité. »", next: "c" },
        c: { who: "elise", expr: "sourire", say: "« Tu peux me tutoyer, tu sais. On se connaît depuis dix ans. »\n« Pas pendant le service. » *Clic.*", next: "d" },
        d: { who: "elise", expr: "heureuse", say: "*à toi, en ouvrant le dossier :* « C'est ma meilleure testeuse. Treize remarques sur quatorze sont justes. La quatorzième, c'est la couleur du bouton. Elle a raison aussi, en fait. »", next: "@start" },
      } },
      { id: "sayuri_verif", titre: "Il est propre", host: "elise", where: ["shop"], nodes: {
        a: { ici: true, who: "sayuri", expr: "serieuse", say: "*Une silhouette rouge sur le seuil. Elle n'entre pas.*\n« Ton dernier artefact. Je l'ai vérifié. Il est propre. »", next: "b" },
        b: { who: "elise", expr: "neutre", say: "*Élise pose ses outils. Se redresse.*\n« Merci, Sayuri. »\nSayuri hoche la tête. Une fois. Repart.", next: "c" },
        c: { who: "elise", expr: "sourire", say: "*à toi, plus doucement :* « Elle vérifie tout ce que je fais. Je ne m'en plains pas. »", next: "@start" },
      } },
      // ---------------- au Marketplace (Mina) ----------------
      { id: "ines_course", titre: "La réserve ré-étiquetée", host: "mina", where: ["mkt"], nodes: {
        a: { who: "ines", expr: "serieuse", say: "*L'oreillette de Mina grésille. Inès, sans bonjour :*\n« Mina. Tu as ré-étiqueté ma réserve. Par Punk. Pendant la nuit. »", next: "b" },
        b: { who: "mina", expr: "sourire", say: "« Par siècle, puis par auteur. Vous me remercierez. »\n« Les artistes rangeaient leurs carnets par couleur. C'était leur ordre. Pas le tien. Et ce n'est pas ton secteur. »", next: "c" },
        c: { who: "mina", expr: "neutre", say: "*Mina ouvre la bouche. La referme. Son sourire tient, mais il lui coûte.*\n« …Je fais remettre l'ordre des couleurs. »\n*Un temps.* « Avec des étiquettes. »", next: "d" },
        d: { who: "ines", expr: "sourire", say: "« Des petites. » *Clic.*", next: "@start" },
      } },
      { id: "sayuri_faux", titre: "Deux x", host: "mina", where: ["mkt"], nodes: {
        a: { who: "mina", expr: "serieuse", say: "*Mina tend une fiche imprimée à Sayuri, une adresse soulignée deux fois.*\n« Trois visiteurs ont reçu ce lien ce matin. Station Nexxus, avec deux x. J'ai préparé un message d'avertissement. J'attends votre validation. »", next: "b" },
        b: { ici: true, who: "sayuri", expr: "neutre", say: "*Sayuri lit. Hoche la tête.*\n« Validé. Enlève les trois points d'exclamation. »\n« Deux. »\n« Un. »", next: "c" },
        c: { who: "mina", expr: "sourire", say: "*à vous :* « C'est Sayuri qui m'a appris à les repérer. Les vrais liens ne vous pressent jamais. Les faux, toujours. »\n*Sayuri, en partant :* « Elle les voit avant moi, maintenant. Ne le lui dites pas. »", next: "@start" },
      } },
      { id: "rei_helice", titre: "La boîte étiquetée", host: "mina", where: ["mkt"], nodes: {
        a: { ici: true, who: "rei", expr: "neutre", say: "*Rei tend la main, paume ouverte.*\n« L'hélice. Tu me l'avais promise. »", next: "b" },
        b: { who: "mina", expr: "sourire", say: "*Mina lui tend une boîte. Dedans, l'hélice, trois vis et un ressort, chacun dans son compartiment, chacun étiqueté.*\n« Tri par diamètre. Vous me remercierez. »\n*Rei vide la boîte dans sa poche, d'un coup. Mina ferme les yeux une seconde.*", next: "@start" },
      } },
      { id: "mina_nuit", titre: "Les Stations la nuit", host: "mina", where: ["mkt"], if: function (c) { return c.h < 6; }, nodes: {
        a: { who: "mina", expr: "neutre", say: "*Mina est assise sur une caisse, l'album fermé sur les genoux. Sa veste est posée à côté d'elle, pliée. Elle ne range rien.*\n« La nuit, les Stations sont plus belles. On voit lesquelles sont encore allumées. Je les compte. »", next: "b" },
        b: { who: "mina", expr: "sourire", say: "*Elle remet sa veste, d'un geste, et redevient la guide.*\n« Pardon. Une découverte de nuit ? J'en ai une toute prête. »", next: "@start" },
      } },
      // ---------------- deuxième fournée : plus de frictions ----------------
      { id: "sayuri_garde", titre: "Qu'est-ce qu'il garde ?", host: "elise", where: ["shop"], nodes: {
        a: { ici: true, who: "sayuri", expr: "serieuse", say: "*Sayuri prend le nouvel artefact sur le comptoir. Le retourne. Ouvre le capot du bout de l'ongle.*\n« Qu'est-ce qu'il garde, celui-là ? »", next: "b" },
        b: { who: "elise", expr: "inquiete", say: "« Rien. Il oublie tout quand on ferme la page. »\n*Ses mains se joignent. Se séparent. Se rejoignent.*", next: "c" },
        c: { ici: true, who: "sayuri", expr: "neutre", say: "*Long silence. Sayuri referme le capot. Repose l'artefact. Exactement à sa place.*\n« Bien. »\nElle repart.", next: "d" },
        d: { who: "elise", expr: "neutre", say: "*Élise expire. Longtemps.*\n*à toi :* « Quatre ans qu'elle vérifie. Quatre ans que j'attends qu'elle dise autre chose que « bien ». »\n*Un temps.* « Elle l'a dit deux fois cette semaine. Je compte. »", next: "@start" },
      } },
      { id: "ines_coquilles", titre: "Trois coquilles", host: "elise", where: ["shop"], nodes: {
        a: { who: "punk", expr: "neutre", say: "*Punk dépose une fiche d'artefact sur le comptoir. Trois mots entourés à l'encre rouge.*", next: "b" },
        b: { who: "ines", expr: "serieuse", say: "*Dans l'oreillette, Inès :*\n« Trois coquilles. Et « accéssible » ne prend pas d'accent. »", next: "c" },
        c: { who: "elise", expr: "rougit", say: "« Inès, c'est une notice, pas un poème. »\n« Tout ce qui est lu mérite d'être juste. »", next: "d" },
        d: { who: "elise", expr: "sourire", say: "*Élise corrige. Renvoie la fiche par Punk. Un bip de validation revient, trois minutes plus tard.*\n*à toi :* « Elle relit tout ce qui sort d'ici. Je fais semblant d'être agacée. Ça lui fait plaisir. »", next: "@start" },
      } },
      { id: "rei_ressort2", titre: "Quatorze ressorts", host: "elise", where: ["shop"], nodes: {
        a: { ici: true, who: "rei", expr: "serieuse", say: "*Rei pose une caisse sur le comptoir. Dedans, quatorze petits ressorts, alignés.*\n« Je les ai tous retirés. L'artefact marche mieux sans. »", next: "b" },
        b: { who: "elise", expr: "inquiete", say: "« Tous ? Même le bleu ? »\n« Surtout le bleu. »", next: "c" },
        c: { who: "elise", expr: "neutre", say: "*Élise prend le ressort bleu. Le fait rouler dans sa paume. Le glisse dans sa poche de poitrine, à côté du pinceau.*\n« Il était joli, quand même. »\n*Rei lève les yeux au ciel. Mais elle sourit.*", next: "@start" },
      } },
      { id: "ines_vitesse", titre: "Laisse-le regarder", host: "mina", where: ["mkt"], nodes: {
        a: { who: "ines", expr: "serieuse", say: "*L'oreillette de Mina était restée ouverte sur le canal de l'Équipe. La voix d'Inès, sèche :*\n« Mina. Ça fait trois minutes que tu parles. Il ne t'écoute plus. Laisse-le regarder. »", next: "b" },
        b: { who: "mina", expr: "neutre", say: "« Je présentais l'itinéraire. »\n« Tu présentais trop. Un itinéraire, c'est pour toi. Une œuvre, c'est pour lui. »", next: "c" },
        c: { who: "mina", expr: "neutre", say: "*Mina referme son carnet. Ses doigts restent posés dessus, bien à plat. Elle coupe le canal.*", next: "d" },
        d: { who: "mina", expr: "sourire", say: "*à vous, plus bas :* « …Prenez votre temps. Celle qui vous attire est la bonne. *un temps* Elle a raison. Je ne le lui dirai pas. »", next: "@start" },
      } },
      { id: "elise_cherche", titre: "Celles qui ont mes outils", host: "mina", where: ["mkt"], nodes: {
        a: { who: "elise", expr: "neutre", say: "*Dans l'oreillette de Mina, Élise, une cuillère qui tinte dans une tasse :*\n« Lesquelles utilisent le Manuscrit ? Tu sais, toi ? »", next: "b" },
        b: { who: "mina", expr: "sourire", say: "*Mina ouvre son carnet à la bonne page, sans chercher.*\n« Quarante et une. Dont la Station du phare et celle des marionnettes. La liste est à jour depuis ce matin. »", next: "c" },
        c: { who: "elise", expr: "sourire", say: "*Un silence heureux sur la ligne.*\n« J'aime savoir qu'un de mes artefacts a aidé quelqu'un à finir quelque chose. C'est la seule statistique qui m'intéresse. »", next: "@start" },
      } },
      { id: "rei_chemin", titre: "Le chemin le plus court", host: "mina", where: ["mkt"], nodes: {
        a: { ici: true, who: "rei", expr: "neutre", say: "*Rei, sa caisse à outils à la main.*\n« Mina. La Station aux lanternes. Elle clignote. C'est par où, le plus court ? »", next: "b" },
        b: { who: "mina", expr: "serieuse", say: "« Coursive douze, l'ascenseur qui grince, à gauche après le distributeur cassé. Attention à la marche quatre. Six minutes. »\n*Elle lui tend un plan, déjà imprimé.*", next: "c" },
        c: { who: "mina", expr: "sourire", say: "*à vous :* « Je connais tous les chemins. Je les ai parcourus pendant le Grand Noir, et je les ai tous notés depuis. On ne se perd plus, ici. Je m'en assure. »", next: "@start" },
      } },
      // ---------------- les Effaceurs du Black Gate, hors des Stations (rares ; coupés si « Jamais » dans Paramètres › Équipe) ----------------
      { id: "bg_vesper_mkt", titre: "Toutes les Stations se ressemblent", ton: "mystere", host: "mina", where: ["mkt"], nodes: {
        a: { who: "collectionneuse", expr: "neutre", say: "*La bulle de Mina se fige au milieu d'un mot. Une autre voix, douce, polie, prend sa place.*\nVous cherchez encore ? Toutes ces Stations… elles se ressemblent tellement. Vous n'avez pas le temps de toutes les voir. Laissez-moi choisir pour vous. Une seule. Toujours la même. Ce sera plus reposant.", choices: [
          { me: "Non. Je veux choisir moi-même.", go: "b" },
          { me: "C'est vrai que c'est beaucoup…", go: "c" },
        ] },
        b: { who: "collectionneuse", expr: "neutre", say: "*Un sourire qui ne tient à rien.*\nComme vous voudrez. Vous perdrez votre temps. Je le ramasserai.", next: "d" },
        c: { who: "mina", expr: "serieuse", say: "*La voix de Mina revient d'un coup, très nette.*\n« Non. Ce n'est jamais trop. Une Station qu'on ne visite pas s'éteint, et c'est elle qui en profite. » *un temps* Pardon. Je vous montre trois Stations au hasard. Ce sera vous qui choisirez.", next: "d" },
        d: { who: "mina", expr: "neutre", say: "*Mina redresse sa veste. Ses mains tremblent un tout petit peu.*\nVesper. La Collectionneuse. Elle range les gens comme moi je range les étiquettes. *un temps* Allez voir une Station que vous ne connaissez pas. C'est ce qu'elle déteste le plus.", next: "@start" },
      } },
      { id: "bg_nemor_shop", titre: "L'ancien directeur", ton: "mystere", host: "elise", where: ["shop"], nodes: {
        a: { who: "archiviste", expr: "neutre", say: "*Un bruit de tampon sur le comptoir. Une voix d'employé, polie, sans couleur.*\nBonjour, Élise. Référence 4011-B. Vous fabriquez toujours des outils qui gardent les noms. Inefficace. Coûteux. Non conforme.", next: "b" },
        b: { who: "elise", expr: "serieuse", say: "*Élise pose sa tasse. Elle ne hausse pas la voix.*\nNemor. Les machines qu'on a construites ensemble ont tout mangé et n'ont rien créé. Celles-ci rendent du temps. *à toi, sans le quitter des yeux :* Achète ce que tu veux, ou rien. Mais regarde-les bien : elles portent ton nom.", next: "c" },
        c: { who: "archiviste", expr: "neutre", say: "Question pour le client. Ces outils vous aident à créer. Mais à créer quoi, que cent mille autres n'ont pas déjà fait ? *un temps* Classé.", choices: [
          { me: "Quelque chose qui est à moi.", go: "d" },
          { me: "Je ne sais pas encore. C'est justement pour ça.", go: "d" },
        ] },
        d: { who: "elise", expr: "sourire", say: "*Le tampon s'est tu. Élise respire.*\nIl part toujours quand on lui répond ça. Il ne sait pas classer « à moi ». *Elle te tend une tasse de jasmin.* Reste un peu. Il fait froid, après lui.", next: "@start" },
      } },
    ],
  };
})();
