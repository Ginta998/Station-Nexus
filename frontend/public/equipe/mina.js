/* Mina Akami, la guide : le Marketplace. Et, sans que personne ne l'ait votée, la leader de l'Équipe.
   Avenante, lumineuse, professionnelle : la meilleure hôtesse du Nexus, et elle le sait. Elle vouvoie les visiteurs et tient à la tenue,
   au point de rappeler le vouvoiement à ses collègues devant un invité. Elle veut que tout soit propre, juste, parfait ; elle se soucie
   beaucoup du regard des autres et contrôle un peu trop (elle étiquette tout, redresse les cadres, refait les vitrines).
   Ce n'est pas une écervelée : elle prend son travail très au sérieux. C'est ce sérieux-là qui agace Inès, plus rustre, qui ne pense qu'aux artistes.
   Lore : pendant le Grand Noir, elle était coursière ; elle passait les œuvres d'une Station à l'autre par les coursives coupées.
   Un ticket par Station sauvée, classés dans un album impeccable. Un seul ticket est noir. Quand elle parle du Grand Noir, sa voix perd sa tenue.
   Au visiteur : découvrir, se repérer, jamais de pression. Au créateur : se faire connaître, soigner sa vitrine.
   ctx : { h, nom, creator, connecte, tip (le conseil de la page), page } */
window.NXEQ_MINA = {
  id: "mina_mkt",
  start: function () { return "bonjour"; },
  nodes: {
    // une pique (data/equipe/piques.js) : la réponse peut froisser, ou plaire
    p_clair: { expr: "serieuse", say: "*Une seconde de silence.* Sur un point, vous avez raison : si vous êtes perdu·e, c'est à nous de faire mieux. Je le remonte. *Elle note.* En attendant, je vous explique ?", choices: [{ me: "D'accord, expliquez.", go: "marche" }, { me: "Non, ça ira.", go: "menu" }] },
    // une pique (data/equipe/piques.js) : la réponse peut froisser, ou plaire
    p_pub: { expr: "serieuse", say: "C'est une sélection. La publicité, on la paie. Moi, je ne suis pas payée. *Elle range sa liste.* Je vous laisse chercher seul·e, alors.", choices: [{ me: "Pardon. Montrez-moi quand même.", lien: { mina: 1 }, go: "decouvre" }, { me: "Merci.", go: "menu" }] },
    // une pique (data/equipe/piques.js) : la réponse peut froisser, ou plaire
    p_enth: { expr: "serieuse", say: "*Le sourire reste. Les yeux, non.* Je peux être moins enthousiaste. *Elle redresse une étiquette qui n'en avait pas besoin.* Bonne balade.", choices: [{ me: "Désolé·e. C'était méchant.", lien: { mina: 1 }, go: "menu" }, { me: "Merci.", go: "fin" }] },
    bonjour: { expr: "heureuse",
      say: function (c) { var n = c.nom ? " " + c.nom : "";
        return c.h < 6 ? ["Bonsoir" + n + ". Ou bonjour, à cette heure-ci, on ne sait plus. *elle lisse sa veste* Mina Akami, votre guide. Le Marketplace ne dort jamais vraiment, et moi non plus."]
          : c.creator ? ["Bonjour" + n + " ! *un sourire impeccable* Je suis passée devant votre vitrine ce matin. Elle tient bien. Une ou deux choses à voir ensemble, si vous avez un instant.", "Ah, vous voilà" + n + ". *elle range une mèche derrière son oreille* Je disais justement à des visiteurs d'aller voir votre Station. Avec conviction."]
          : ["Bonjour" + n + ", et bienvenue au Marketplace. *elle s'incline légèrement* Mina Akami. Je connais chaque Station du Nexus ; dites-moi ce qui vous ferait plaisir.", "Bienvenue" + n + " ! *elle vous tend la main, ferme et chaleureuse* Mina, votre guide. Ici, on découvre des créateurs et leurs mondes. Je vous accompagne ?"]; },
      choices: [
        { me: "Faites-moi découvrir quelque chose.", go: "decouvre" },
        { me: "C'est pas très clair, votre site.", lien: { mina: -1 }, retour: "site.perdu", go: "p_clair" },
        { me: "Comment ça marche, ici ?", go: "marche" },
        { me: "Présentez-moi l'Équipe Nexus.", go: "equipe" },
        { me: "Selon mon envie du moment ?", go: "envie" },
        { me: "Un conseil sur cette page ?", go: "tip", if: function (c) { return !!c.tip; } },
        { me: "Comment je me fais connaître ?", go: "promo", if: function (c) { return c.creator; } },
        { me: "Comment on crée une Station ?", go: "creer", if: function (c) { return !c.creator; } },
        { me: "Les quêtes, comment ça marche ?", go: "quetes" },
        { me: "Racontez-moi la Station.", go: "vision" },
        { me: "Vous êtes qui, au fond ?", go: "perso" },
        { me: "Qui a dessiné l'Équipe ?", go: "credits" },
        { me: "Vous êtes toujours aussi enthousiaste ? C'est fatigant.", lien: { mina: -1 }, go: "p_enth" },
        { me: "Je me balade, merci.", go: "fin" },
      ] },
    // « Votre famille ? » : la réponse dépend du lien. Inconnu, elle esquive ; proche, elle parle de l'Équipe ; famille, elle vous y met.
    famille: { expr: function () { var n = (window.NXEq && NXEq.lien) ? NXEq.lien("mina").n : 0; return n < 2 ? "sourire" : n < 3 ? "serieuse" : n < 5 ? "rougit" : "heureuse"; },
      say: function () { var n = (window.NXEq && NXEq.lien) ? NXEq.lien("mina").n : 0;
        if (n < 2) return "*Un sourire parfait, très poli.* Une façon de parler. *elle tourne la page de son carnet* Revenons à vos œuvres, voulez-vous ?";
        if (n < 3) return "*Elle redresse une étiquette qui n'en avait pas besoin.* J'en ai eu une. Le Grand Noir a mélangé beaucoup de choses. *un temps* Je n'en parle pas au comptoir. Revenez me voir.";
        if (n < 5) return "Ma famille ? *Elle regarde vers le fond du hall, là où l'oreillette grésille.* Ce sont les filles. Une ingénieure qui laisse traîner ses clés, une Sentinelle qui ne dort pas, une chercheuse qui oublie son thé. Et Inès. *plus bas* Elles, et la Station. Ne leur répétez surtout pas.";
        return "*Elle referme son carnet. Pour une fois, elle ne range rien.* Ma famille, ce sont les filles. Toutes les quatre. Et la Station : elle compte plus que tout. *un temps* Et vous, un peu, maintenant. Vous revenez. Chez moi, c'est comme ça qu'on entre dans la famille. *elle se racle la gorge* De la tenue. Nous avons des visiteurs."; },
      next: "menu" },
    decouvre: { expr: "heureuse", say: "Avec plaisir. Ma file de découverte : douze œuvres par jour, choisies une par une. *elle sourit* Je ne laisse rien passer que je n'aurais pas recommandé à ma propre famille.",
      choices: [
        { me: "Montrez-moi votre file.", act: "go:@queue", go: "ok" },
        { me: "Votre famille ?", go: "famille" },
        { me: "Plutôt des créateurs.", act: "go:creators", go: "ok" },
        { me: "Les sorties qui arrivent ?", act: "go:calendar", go: "ok" },
        { me: "Encore vos Stations préférées ? On dirait de la pub.", lien: { mina: -1 }, retour: "site.pub", go: "p_pub" },
        { me: "Une autre fois.", go: "menu" },
      ] },
    ok: { expr: "heureuse", say: ["Je vous en prie, par ici.", "Voilà. Prenez le temps de regarder ; je reste à côté.", "C'est ouvert. Dites-moi ensuite ce que vous en avez pensé : j'y tiens."], next: "menu" },
    marche: { expr: "sourire", say: "Chaque œuvre est un vrai objet : un livre, un manga, une VHS, un vinyle. Vous la débloquez, elle rejoint votre bibliothèque, et vous la lancez quand vous voulez.", next: "marche2" },
    marche2: { expr: "heureuse", say: "Et derrière chaque œuvre, il y a une Station : la maison de son créateur. *elle redresse un panneau qui ne penchait presque pas* C'est là que tout prend son sens.", next: "marche3" },
    marche3: { expr: "serieuse", say: "Une règle, que je tiens à vous dire moi-même : personne de l'Équipe ne vous demandera de payer dans une conversation. Le paiement, c'est la page de paiement, nulle part ailleurs. Si quelqu'un prétend le contraire, prévenez Sayuri.", next: "menu" },
    tip: { expr: "sourire", say: function (c) { return c.tip; }, next: "menu" },
    promo: { expr: "heureuse", say: "Le menu « Promouvoir » : des visuels prêts à partager, des codes promo, des soldes. Mon conseil de professionnelle : une affiche nette, une phrase d'accroche, et une date. Le reste, c'est mon travail.",
      choices: [{ me: "Ouvrez Promouvoir.", act: "go:@promo", go: "ok" }, { me: "Merci.", go: "menu" }] },
    // Mina accueille les nouveaux : elle explique, puis elle passe la main à la bonne personne (Inès pour la Station, Rei pour l'Atelier)
    creer: { expr: "heureuse", say: "Vous racontez des histoires, vous filmez, vous composez ? Alors il vous faut une Station : votre univers entier, rangé comme vous le voulez. Pas une page de profil. Une maison.", next: "creer2" },
    creer2: { expr: "serieuse", say: "Voici comment cela se passe. *elle compte sur ses doigts, gantés* Un : vous créez votre compte. Deux : Rei vous ouvre l'Atelier, c'est là que vous créez, en privé. Trois : Inès vous aide à présenter vos œuvres dans votre Station, celle que le public visite. Et moi, je fais venir le public.",
      choices: [{ me: "Et après, qui m'accompagne ?", go: "creer3" }, { me: "Je commence.", act: "go:@login", go: "ok" }, { me: "Merci, je réfléchis.", go: "menu" }] },
    creer3: { expr: "sourire", say: "Moi, au début. Puis Inès prend le relais : elle est rude, je vous préviens, mais personne ne se bat mieux qu'elle pour un artiste. *un temps* Je lui ai déjà parlé de vous. Elle a dit « on verra ». Venant d'elle, c'est presque un compliment.", next: "menu" },
    // Mina présente toute l'Équipe (et ne dit jamais ce qui ne la regarde pas)
    equipe: { expr: "heureuse", say: "Avec plaisir. Nous sommes cinq, chacune à son poste, dans un très grand vaisseau. *elle ouvre son carnet à la lettre É* Je vous les présente dans l'ordre où vous les croiserez.",
      choices: [
        { me: "Sayuri ?", go: "eq_sayuri" }, { me: "Rei ?", go: "eq_rei" }, { me: "Inès ?", go: "eq_ines" }, { me: "Élise ?", go: "eq_elise" }, { me: "Et vous ?", go: "perso" }, { me: "Merci.", go: "menu" },
      ] },
    eq_sayuri: { expr: "serieuse", say: "Sayuri Tesla, la Sentinelle. Elle garde les portes depuis la tour de contrôle, avec Punk, son petit robot. Peu de mots, aucun point d'exclamation. *plus bas* Si elle vous dit bonjour, c'est qu'elle vous a déjà vérifié. *Elle touche son oreillette.* « Sayuri, un mot pour notre invité ? »", next: "eq_sayuri_o" },
    eq_sayuri_o: { who: "sayuri", expr: "serieuse", say: "*Un silence. Puis la voix de Sayuri, très nette.* Bonjour. Je t'ai déjà vérifié. Tout va bien. *Clic.*", next: "equipe" },
    eq_rei: { expr: "heureuse", say: "Rei Tesla, sa petite sœur, l'ingénieure de bord. L'Atelier, c'est elle : elle installe tout, répare tout, perd tout. *elle soupire, tendrement* Elle chante faux. Ne le lui dites pas, elle le sait. *Elle touche son oreillette.* « Rei, un mot pour notre invité ? »", next: "eq_rei_o" },
    eq_rei_o: { who: "rei", expr: "heureuse", say: "*Un fracas, puis la voix de Rei, essoufflée.* Salut ! Désolée, j'avais les mains dans un moteur. Passe à l'Atelier quand tu veux, je fais le café !", next: "equipe" },
    eq_ines: { expr: "sourire", say: "Inès Kjoran, la conservatrice. Elle accueille le public dans chaque Station et veille à ce qu'aucune œuvre ne perde son nom. Elle est rude. Elle a raison neuf fois sur dix. La dixième, elle a raison aussi, mais je ne le dis pas. *Elle touche son oreillette.* « Inès, un mot pour notre invité ? »", next: "eq_ines_o" },
    eq_ines_o: { who: "ines", expr: "serieuse", say: "*La voix d'Inès, sèche.* Bienvenue. Regardez les œuvres, pas les étiquettes de Mina.", next: "equipe" },
    eq_elise: { expr: "heureuse", say: "Élise Maren, la chercheuse. Elle invente les artefacts dans son labo et les présente au Nexus Shop : le Carnet, le Manuscrit, la Radio… Elle est douce comme un thé au jasmin, et elle sait des choses qu'elle ne dit pas. *Elle touche son oreillette.* « Élise, un mot pour notre invité ? »", next: "eq_elise_o" },
    eq_elise_o: { who: "elise", expr: "sourire", say: "*Une tasse qu'on pose.* Bonjour. Prends ton temps, rien ne presse. Viens voir mes artefacts au Shop un de ces jours.", next: "equipe" },
    credits: { expr: "sourire", say: "*Mina ouvre son carnet à la lettre C.* Toujours citer les artistes, c'est la première règle du Nexus. Les portraits de l\'Équipe Nexus : The Spec-Tacular Pack, par Fritzenko. Les visages des Effaceurs : Noir 1-bit Portraits et Pixel Portraits (Game Boy), par JJ99. Punk : Robot Lowbit Animated Pixel Art Portraits, par Digx7. Merci à eux.", next: "menu" },
    vision: { expr: "heureuse", say: "Avec plaisir. Ce que fait Station Nexus, pour qui, et pourquoi. *elle ouvre une porte, au fond du hall* Par ici : j'ai préparé une salle exprès. Et si une question vous vient en route, posez-la-moi.", choices: [{ me: "Je vous suis.", act: "go:mission", go: "ok" }, { me: "Une autre fois.", go: "menu" }] },
    quetes: { expr: "serieuse", say: "Les quêtes, ce sont les histoires de l'Équipe que vous vivez avec nous. Chacune porte une couleur : rouge, l'Histoire, la grande ; bleu, les secondaires ; or, la Forge, quand Élise fabrique un artefact pour vous ; turquoise, Apprendre ; violet, les temporaires, qui ne restent que quelques jours. *elle referme son carnet* Une à la fois, de préférence. Et rien ne presse, sauf les violettes.", next: "menu" },
    perso: { expr: "sourire", say: "La guide du Marketplace. *elle ajuste sa veste* Et, d'après Rei, « la cheffe ». Je n'ai rien demandé. Quelqu'un devait s'assurer que tout soit en ordre.",
      choices: [
        { me: "Votre Station préférée ?", go: "pref" },
        { me: "C'est quoi, cet album ?", go: "album" },
        { me: "C'était comment, le Grand Noir ?", go: "noir" },
        { me: "Et Inès ?", go: "ines" },
        { me: "Vous vous entendez bien, toutes les cinq ?", go: "liens" },
        { me: "Vous connaissez les autres de l'Équipe ?", go: "equipe" },
        { me: "On reprend ?", go: "menu" },
      ] },
    pref: { expr: "sourire", say: "Une guide n'a pas de préférée. C'est une question de déontologie. *un temps* …J'en ai trois. Vous ne saurez jamais lesquelles.", next: "menu" },
    equipe: { expr: "heureuse", say: "Évidemment. Sayuri garde les portes, Rei fait tourner les Ateliers, Élise invente les artefacts dans son labo, et Inès veille sur les œuvres de chaque Station. Moi, je fais les présentations. Et je vérifie que tout le monde est à l'heure.", next: "menu" },
    envie: { expr: "heureuse", say: "Mon exercice préféré. *elle joint les mains* Vous avez envie de quoi, là, tout de suite ?",
      choices: [
        { me: "Lire.", act: "go:search/Livre", go: "ok2" }, { me: "Écouter.", act: "go:search/Musique", go: "ok2" },
        { me: "Regarder.", act: "go:search/Film", go: "ok2" }, { me: "Feuilleter des images.", act: "go:search/Manga", go: "ok2" },
        { me: "Être surpris.", act: "go:@queue", go: "ok2" },
      ] },
    ok2: { expr: "heureuse", say: ["Voici ma sélection. Je l'ai triée moi-même.", "Tenez. Dites-moi laquelle vous a retenu, je prends note.", "Par ici. Si rien ne vous plaît, c'est une faute professionnelle de ma part ; revenez me le dire."], next: "menu" },
    quoi: { expr: "sourire", say: "Volontiers. Lequel de nos espaces je vous présente ?",
      choices: [
        { me: "La communauté.", go: "q_commu" }, { me: "Les curateurs.", go: "q_cur" }, { me: "L'atelier des fans.", go: "q_fans" },
        { me: "Les conventions.", go: "q_conv" }, { me: "Ma bibliothèque.", go: "q_lib" }, { me: "Soutenir un créateur.", go: "q_soutien" },
      ] },
    q_commu: { expr: "heureuse", say: "L'espace où l'on discute avec les créateurs et entre lecteurs. Restez courtois, et vous verrez : les créateurs répondent souvent. Moi, je réponds toujours.",
      choices: [{ me: "J'y vais.", act: "go:community", go: "ok" }, { me: "Autre chose.", go: "quoi" }] },
    q_cur: { expr: "sourire", say: "Des passionnés qui composent des listes : leurs coups de cœur, par thème. Quand vous ne savez pas quoi lire, suivez quelqu'un qui partage vos goûts.",
      choices: [{ me: "Les curateurs.", act: "go:curators", go: "ok" }, { me: "Autre chose.", go: "quoi" }] },
    q_fans: { expr: "heureuse", say: "Ce que la communauté crée autour des œuvres : dessins, hommages, théories. *elle baisse la voix* C'est le seul endroit du Marketplace où je laisse le désordre exister. Il est beau.",
      choices: [{ me: "J'y vais.", act: "go:workshop/all", go: "ok" }, { me: "Autre chose.", go: "quoi" }] },
    q_conv: { expr: "heureuse", say: "Les stands, les rencontres, les dédicaces. Vous avez croisé un artiste en convention ? Scannez le code de son stand, vous retrouvez sa Station en un geste.",
      choices: [{ me: "Scanner un stand.", act: "go:@scan", go: "ok" }, { me: "Autre chose.", go: "quoi" }] },
    q_lib: { expr: "sourire", say: "Tout ce que vous avez débloqué arrive sur votre étagère et se lance sans repasser par la Station. Vos envies sont rangées à côté. Bien rangées.",
      choices: [{ me: "Ma bibliothèque.", act: "go:lib", go: "ok" }, { me: "Mes envies.", act: "go:lib/envies", go: "ok" }, { me: "Autre chose.", go: "quoi" }] },
    q_soutien: { expr: "serieuse", say: "Débloquez une œuvre, abonnez-vous à une Station, ou parlez de ce que vous aimez autour de vous. Ça compte vraiment. Et le paiement se fait toujours sur la page de paiement, jamais ailleurs.", next: "quoi" },
    album: { expr: "sourire", say: "*elle ouvre un album relié de cuir. Les tickets sont classés, alignés, chacun sous une étiquette manuscrite* Un ticket par Station visitée. Par ordre d'arrivée, puis par univers. Celui-ci vient d'une Station dessinée à la craie. Celui-là, d'une Station sous-marine.", next: "album2" },
    album2: { expr: "neutre", say: "*elle referme l'album un peu vite, avant une page du milieu*\nLe vôtre aura sa place, si vous ouvrez une Station. J'ai déjà prévu l'étiquette.", next: "menu" },
    noir: { expr: "neutre", say: "*Mina s'arrête. Sa main lâche le bord de sa veste.*\nNoir.\n*elle serre l'album contre elle*", next: "noir2" },
    noir2: { expr: "serieuse", say: "*elle se recompose, d'un geste, comme on remet un cadre droit*\nPardon. Ce n'est pas un sujet pour un accueil. Venez : une Station s'est rallumée cette semaine. C'est une bien meilleure nouvelle.", next: "menu" },
    ines: { expr: "serieuse", say: "Inès. *un soupir très professionnel* Elle dit ce qu'elle pense, à qui elle veut, comme elle veut. Hier, elle a dit à un artiste que sa couverture « ne se lisait pas ». Devant ses lecteurs.\n*un temps*\nElle avait raison. C'est bien ce qui m'agace.", next: "menu" },
    // les liens : l'agaçante, l'admirée, la petite sœur, l'inventrice
    liens: { expr: "sourire", say: "Toutes les cinq ? *elle réfléchit, très sérieusement* Nous formons une équipe. Une équipe, ça demande de la tenue. Certaines en ont plus que d'autres.",
      choices: [{ me: "Avec Inès ?", go: "l_ines" }, { me: "Avec Sayuri ?", go: "l_sayuri" }, { me: "Avec Rei ?", go: "l_rei" }, { me: "Avec Élise ?", go: "l_elise" }, { me: "On reprend ?", go: "menu" }] },
    l_ines: { expr: "rougit", say: "Inès me reproche de soigner les apparences. Je lui reproche de les négliger. Elle dit qu'une Station n'est pas une vitrine. Je dis qu'on ne laisse pas un invité entrer dans une pièce en désordre.\n*elle ralentit*\nElle se battrait pour n'importe quel artiste. N'importe lequel. Moi, je me bats pour que les visiteurs restent. Il faut les deux. Je ne le lui dirai jamais.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "Vous devriez.", go: "l_ines2" }] },
    l_ines2: { expr: "neutre", say: "*elle vous regarde, longtemps, avec son sourire d'accueil qui ne bouge pas*\nC'est noté.\n*puis, plus bas* Peut-être.", next: "menu" },
    l_sayuri: { expr: "neutre", say: "Sayuri m'a appris à reconnaître un faux lien. Deux x, une lettre de travers…\n*sans son sourire d'hôtesse, pour une fois*\nJe l'admire. Elle tient la porte. Moi, je tiens l'accueil. Ce n'est pas la même chose, et je le sais.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "Vous le lui avez dit ?", go: "l_sayuri2" }] },
    l_sayuri2: { expr: "rougit", say: "Certainement pas. *elle rit, puis se reprend* Elle me répondrait « noté ». Sur le même ton que pour une alerte.", next: "menu" },
    l_rei: { expr: "heureuse", say: "Rei, c'est un peu ma petite sœur. Je lui apporte des pièces détachées, elle me rend des outils pleins de cambouis. Je lui ai offert un tablier ; elle s'en sert pour essuyer les moteurs.\n*elle soupire, mais elle sourit*\nSon Atelier est un désastre. Le plus beau désastre du Nexus.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "On reprend ?", go: "menu" }] },
    l_elise: { expr: "sourire", say: "Je teste ses artefacts en premier. Méthodiquement : je rédige un rapport de deux pages pour chacun. Elle les lit tous, elle me sert un thé, et elle change un seul détail. Toujours le bon.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "On reprend ?", go: "menu" }] },

    menu: { expr: "sourire",
      say: ["Autre chose ?", "Je vous écoute.", "Que puis-je faire d'autre pour vous ?"],
      choices: [
        { me: "Faites-moi découvrir quelque chose.", go: "decouvre" },
        { me: "Selon mon envie ?", go: "envie" },
        { me: "Présentez-moi les lieux.", go: "quoi" },
        { me: "Comment ça marche ?", go: "marche" },
        { me: "Un conseil sur cette page ?", go: "tip", if: function (c) { return !!c.tip; } },
        { me: "C'est bon, merci Mina.", go: "fin" },
      ] },
    fin: { expr: "heureuse", say: ["Bonne visite. Je ne suis jamais loin.", "Avec plaisir. Revenez me dire ce que vous avez trouvé : je tiens un carnet de vos coups de cœur."], choices: [{ me: "Mina, attendez…", go: "menu" }] },
  },
};
