/* Élise Maren, la chercheuse : le Nexus Shop (réservé aux créateurs). Douce, passionnée, presque maternelle ; tutoie ; ne presse jamais.
   Elle invente les artefacts ; c'est Rei qui les installe dans l'Atelier. Jamais de paiement dans la conversation.
   Lore : elle peignait. Beaucoup. Puis elle s'est épuisée à tout faire seule (vendre, publier, répondre, compter) et elle a posé ses pinceaux.
   Au labo du Nexus, elle fabrique les outils qui lui ont manqué. Elle boit du thé au jasmin, prend le thé avec Inès le jeudi,
   et garde dans sa blouse un petit pinceau sec « pour se souvenir ». Elle appelle les artefacts « mes petites machines ».
   ctx : { h, nom, admin, inst, dispo, envies, panier, sugg: { id, n, p } | null } */
window.NXEQ_ELISE = {
  id: "elise_shop",
  start: function () { return "bonjour"; },
  nodes: {
    // une pique (data/equipe/piques.js) : la réponse peut froisser, ou plaire
    p_cher: { expr: "serieuse", say: "*Elle encaisse.* Peut-être. Je le note, et je le dirai. *Elle le note vraiment.* Mais essaie-le d'abord : il y a l'essai. Tu jugeras après.", choices: [{ me: "D'accord, j'essaie.", go: "essai" }, { me: "Merci.", go: "menu" }] },
    // une pique (data/equipe/piques.js) : la réponse peut froisser, ou plaire
    p_vent: { expr: "serieuse", say: "*Elle repose le prototype qu'elle tenait.* Des outils que j'ai mis six mois à faire tenir debout. Mais tu as le droit de ne pas en vouloir. *un temps* Le vent, c'est gratuit, par contre.", choices: [{ me: "Pardon. C'était gratuit, ça aussi.", lien: { elise: 1 }, go: "menu" }, { me: "On verra.", go: "menu" }] },
    bonjour: { expr: "sourire",
      say: function (c) { var n = c.nom ? " " + c.nom : "";
        return c.h < 6 ? ["*relève ses lunettes* Oh… tu es là, toi aussi ? Je n'arrivais pas à dormir, alors je teste des artefacts. Bienvenue au Nexus Shop" + n + "."]
          : c.h < 12 ? ["Bonjour" + n + " ! *pose sa tasse* Je venais de finir un réglage. Bienvenue au Nexus Shop.", "Bonjour" + n + ". Tu as bien dormi ? Viens, je te montre ce qu'on a au labo."]
          : c.h < 18 ? ["Ah, te voilà" + n + " ! *essuie ses mains sur sa blouse* Bienvenue au Nexus Shop. Ici, chaque artefact a été pensé pour toi.", "Bonjour" + n + ". Prends ton temps, rien ne presse ici."]
          : ["Bonsoir" + n + ". *baisse un peu la lumière du labo* Tu cherches quelque chose pour ta Station ?", "Bonsoir" + n + ". Le labo est calme, à cette heure. C'est le meilleur moment pour choisir."]; },
      choices: [
        { me: "Qu'est-ce que tu me conseilles ?", go: "conseil" },
        { me: "Quel artefact pour moi ?", go: "quiz" },
        { me: "Comment ça marche, ici ?", go: "marche" },
        { me: "Je peux essayer avant ?", go: "essai" },
        { me: "Ma Station, elle a quoi déjà ?", go: "bilan", if: function (c) { return c.admin; } },
        { me: "Tu fais quoi, ici ?", go: "perso" },
        { me: "Qui a dessiné l'Équipe ?", go: "credits" },
        { me: "Tu vends quoi, au juste ? Du vent ?", lien: { elise: -1 }, go: "p_vent" },
        { me: "Je regarde seulement.", go: "fin" },
      ] },
    conseil: { expr: function (c) { return c.sugg ? "heureuse" : "sourire"; },
      say: function (c) { return c.sugg ? "J'ai pensé à toi pour « " + c.sugg.n + " ». " + c.sugg.p + " *s'anime* Je l'ai testé des dizaines de fois, tu sais."
        : "Tu as déjà presque tout ce que j'ai inventé ! *rit doucement* Je travaille sur la suite. Promis, tu seras la première personne à qui j'en parle."; },
      choices: [
        { me: "Montre-le-moi.", act: function (c) { return c.sugg ? "open:" + c.sugg.id : null; }, go: "montre", if: function (c) { return !!c.sugg; } },
        { me: "Une autre idée ?", go: "conseil2", if: function (c) { return !!c.sugg; } },
        { me: "Merci, Élise.", go: "menu" },
      ] },
    conseil2: { expr: "sourire", say: ["Regarde les cartouches avec une étoile : ce sont celles que les créateurs gardent le plus longtemps.", "Choisis selon ce que tu fais le plus : écrire, filmer, composer, dessiner. Chaque catégorie a ses outils.", "Les lots regroupent des artefacts qui vont bien ensemble. C'est souvent un bon début."], next: "menu" },
    montre: { expr: "heureuse", say: "Voilà sa fiche. Lis tranquillement, et essaie-le si tu veux : rien n'est installé tant que tu ne le décides pas.", next: "menu" },
    marche: { expr: "sourire", say: "Un artefact, c'est un outil que j'invente ici, dans mon labo, et que tu branches à ta Station. Selon ce que tu fais, tu ne branches pas les mêmes : un Carnet si tu dessines, un Manuscrit si tu écris, une Radio si tu composes, un Cinéma si tu filmes…", next: "marche1" },
    marche1: { expr: "heureuse", say: "Certains t'aident à créer. D'autres à faire grandir ton art. D'autres à tenir ta vie d'artiste : tes sorties, tes commandes, tes comptes, tes salons.\n*elle désigne l'établi du fond* Et il y en a toujours un nouveau en préparation. C'est mon travail : regarder comment vous créez, et fabriquer ce qui vous manque.", next: "marche1b" },
    marche1b: { expr: "sourire", say: "Chaque cartouche, ici, est un artefact. Tu la touches, sa fiche s'ouvre : ce qu'il fait, pour quel art, ce que vivent tes visiteurs, et ce qu'il ne fait pas.", next: "marche2" },
    marche2: { expr: "neutre", say: "Quand tu l'installes, je le confie à Rei. *sourit* Elle le branche dans ton Atelier et vérifie que tout tourne. Tu le retrouves là-bas, prêt.", next: "marche3" },
    marche3: { expr: "serieuse", say: "Et une chose importante : je ne te ferai jamais payer dans une conversation. Si un artefact est payant, on passe par la page de paiement, et nulle part ailleurs.", next: "menu" },
    essai: { expr: "heureuse", say: "Bien sûr ! *ses yeux brillent* C'est ma fierté : chaque artefact s'essaie pour de vrai, dans sa fiche, bouton « Essayer ». Tu manipules, tu testes, et à la fermeture tout s'efface. Rien n'est gardé.", next: "menu" },
    bilan: { expr: "sourire",
      say: function (c) { return "Ta Station a " + c.inst + " artefact" + (c.inst > 1 ? "s" : "") + " installé" + (c.inst > 1 ? "s" : "") + ". " + (c.dispo ? "Il en reste " + c.dispo + " à découvrir." : "Tu as tout !") + (c.envies ? " Et " + c.envies + " t'attend" + (c.envies > 1 ? "ent" : "") + " dans tes envies." : ""); },
      choices: [
        { me: "Montre-moi mes envies.", act: "go:envies", go: "montre2", if: function (c) { return c.envies > 0; } },
        { me: "D'accord.", go: "menu" },
      ] },
    montre2: { expr: "sourire", say: "Les voilà. Tu as bon goût, tu sais.", next: "menu" },
    credits: { expr: "sourire", say: "*Élise sourit.* On cite toujours les artistes. C'est même pour ça que j'existe. Les portraits de l\'Équipe Nexus : The Spec-Tacular Pack, par Fritzenko. Les visages des Effaceurs : Noir 1-bit Portraits et Pixel Portraits (Game Boy), par JJ99. Punk : Robot Lowbit Animated Pixel Art Portraits, par Digx7. Merci à eux.", next: "menu" },
    perso: { expr: "heureuse",
      say: "J'invente. *ajuste ses lunettes* Je regarde comment les créateurs travaillent, ce qui les fatigue, ce qui leur manque… et je fabrique l'outil qui les soulage. C'est ce que j'aime le plus au monde.",
      choices: [
        { me: "Pourquoi les créateurs ?", go: "pourquoi" },
        { me: "Tu peignais, toi ?", go: "peindre" },
        { me: "Tu travailles avec Rei ?", go: "rei" },
        { me: "Et avec Sayuri ? Mina ?", go: "liens" },
        { me: "Et les autres de l'Équipe ?", go: "jeudi" },
        { me: "C'est beau. Merci.", go: "menu" },
      ] },
    pourquoi: { expr: "neutre", say: "*repose sa tasse sans boire*\nParce que j'ai vu des gens doués cesser d'avoir envie.\nÇa ne fait pas de bruit, tu sais. Ça arrive un mardi. On range ses pinceaux pour la semaine, et la semaine dure dix ans.", next: "pourquoi2" },
    pourquoi2: { expr: "sourire", say: "Alors je fabrique des petites machines qui rendent du temps. Pour que le mardi, tu aies encore envie.\n*elle pousse une tasse vers toi* Il est froid. Il est toujours froid.", next: "menu" },
    rei: { expr: "sourire", say: "Tout le temps ! Moi j'invente, elle installe. Elle râle quand mes plans sont trop compliqués… *rit* et elle a souvent raison. Mais elle n'a jamais laissé un artefact en panne.", next: "menu" },
    quiz: { expr: "heureuse", say: "*sort un carnet* J'adore cette question. Qu'est-ce que tu fais le plus ?",
      choices: [
        { me: "J'écris.", go: "q_ecrire" }, { me: "Je dessine.", go: "q_dessin" }, { me: "Je filme.", go: "q_film" },
        { me: "Je compose.", go: "q_son" }, { me: "Je m'éparpille un peu partout.", go: "q_orga" },
      ] },
    q_ecrire: { expr: "sourire", say: "Alors le Manuscrit, d'abord : ton livre à son vrai format, avec ses versions. Et si ton univers grandit, le Réseau narratif, pour ne jamais perdre qui sait quoi.",
      choices: [{ me: "Montre-moi le Manuscrit.", act: "open:pen", go: "montre" }, { me: "Le Réseau narratif.", act: "open:net", go: "montre" }, { me: "Autre chose.", go: "quiz" }] },
    q_dessin: { expr: "heureuse", say: "*ses yeux brillent* Le Carnet. Couverture, papier, pinceaux, calques. J'ai passé des semaines sur le papier aquarelle. Et pour la bande dessinée, le Carnet BD arrive.",
      choices: [{ me: "Montre-moi le Carnet.", act: "open:carnet", go: "montre" }, { me: "Le Carnet BD.", act: "open:bd", go: "montre" }, { me: "Autre chose.", go: "quiz" }] },
    q_film: { expr: "sourire", say: "Le Cinéma présente tes films comme dans une vraie salle : affiches, bandes-annonces, saisons. Et la Vidéothèque YouTube rassemble ce que tu publies ailleurs.",
      choices: [{ me: "Montre-moi le Cinéma.", act: "open:cine", go: "montre" }, { me: "La Vidéothèque.", act: "open:yt", go: "montre" }, { me: "Autre chose.", go: "quiz" }] },
    q_son: { expr: "sourire", say: "La Radio. Tes albums, tes pochettes, et la musique qui continue pendant que tes visiteurs se promènent. *fredonne* C'est ma petite machine préférée, ne le dis pas aux autres.",
      choices: [{ me: "Montre-moi la Radio.", act: "open:radio", go: "montre" }, { me: "Autre chose.", go: "quiz" }] },
    q_orga: { expr: "rougit", say: "*rit doucement* Moi aussi, avant. Le Cockpit pour tes tâches, la Vision pour ton cap, et le Bureau pour travailler sans distraction. Commence par un seul. Un seul, promis.",
      choices: [{ me: "Le Cockpit.", act: "open:cock", go: "montre" }, { me: "La Vision.", act: "open:vis", go: "montre" }, { me: "Le Bureau.", act: "open:focus", go: "montre" }, { me: "Autre chose.", go: "quiz" }] },
    questions: { expr: "sourire", say: "Pose-moi tout ce que tu veux. Rien n'est une question bête, ici.",
      choices: [
        { me: "Et si je retire un artefact ?", go: "retrait" },
        { me: "C'est quoi, un lot ?", go: "lot" },
        { me: "Et les thèmes ?", go: "themes" },
        { me: "C'est pas un peu cher, pour ce que c'est ?", lien: { elise: -1 }, retour: "site.cher", go: "p_cher" },
        { me: "Combien ça coûte ?", go: "prix" },
        { me: "Mes envies, mon panier ?", go: "envies" },
        { me: "Merci.", go: "menu" },
      ] },
    retrait: { expr: "sourire", say: "Rien ne se perd. Un artefact retiré range ses données dans un coin, bien au chaud. Si tu le réinstalles, tout revient comme avant. *tapote sa blouse* J'ai horreur qu'on perde son travail.", next: "questions" },
    lot: { expr: "neutre", say: "Plusieurs artefacts qui vont bien ensemble, installés d'un coup. Pratique quand on commence. Mais tu peux toujours en retirer un après.", next: "questions" },
    themes: { expr: "heureuse", say: "Les thèmes habillent toute ta Station : couleurs, polices, décor, musique d'ambiance. Change-les quand tu veux, tes œuvres ne bougent pas.", next: "questions" },
    prix: { expr: "neutre", say: "Chaque cartouche affiche son prix. Et rappelle-toi : je ne te ferai jamais payer dans une conversation. S'il y a un paiement, c'est sur la page de paiement, et nulle part ailleurs.", next: "questions" },
    envies: { expr: "sourire", say: "Le cœur garde un artefact dans tes envies, pour plus tard. Le panier, c'est pour en installer plusieurs d'un coup. Et si l'un de tes envies passe en promo, je te le dis.", next: "questions" },
    peindre: { expr: "rougit", say: "*sort un petit pinceau sec de sa poche de poitrine, le fait tourner entre ses doigts*\n…Oui. Des ciels, surtout. De grands ciels.\nJ'ai arrêté un jour précis. Le jour où j'ai compris quelque chose sur mon ancien travail.", next: "peindre2" },
    peindre2: { expr: "neutre", say: "*range le pinceau, boutonne la poche*\nJe te le dirai peut-être. Pas aujourd'hui.\nAujourd'hui, on te trouve une petite machine.", next: "menu" },
    jeudi: { expr: "heureuse", say: "Le thé avec Inès ! Jasmin pour moi, un thé noir très fort pour elle. Elle me lit des poèmes qu'elle prétend ne pas avoir écrits. *chuchote* Elle les a écrits.", next: "menu" },
    // les liens : la douceur, et ce qu'elle doit à Sayuri
    liens: { expr: "neutre", say: "*elle tourne sa tasse d'un quart de tour, sans la boire*\nDemande. Je te réponds vrai.",
      choices: [{ me: "Sayuri ?", go: "l_sayuri" }, { me: "Mina ?", go: "l_mina" }, { me: "Inès ?", go: "jeudi" }, { me: "Rei ?", go: "rei" }, { me: "Une autre fois.", go: "menu" }] },
    l_sayuri: { expr: "inquiete", say: "Sayuri sait ce que je construisais, avant. Elle l'a toujours su.\nElle vérifie chacun de mes artefacts. Elle a raison de le faire.", next: "l_sayuri2" },
    l_sayuri2: { expr: "neutre", say: "*elle pose la main sur la poche de sa blouse, comme pour vérifier qu'un papier est toujours là*\nJe lui dois une explication. Je ne l'ai jamais donnée.\nUn jour.", choices: [{ me: "Et Mina ?", go: "l_mina" }, { me: "Prends ton temps.", go: "menu" }] },
    l_mina: { expr: "heureuse", say: "Ma meilleure testeuse. Elle a cassé chaque prototype au moins une fois.\n*rit doucement*\nSi un artefact survit à Mina, il survit à tout. Et quand il ne survit pas, elle revient avec les morceaux et une idée. Toujours une idée.", choices: [{ me: "Et Sayuri ?", go: "l_sayuri" }, { me: "Merci, Élise.", go: "menu" }] },

    menu: { expr: "sourire",
      say: ["Autre chose ?", "Je t'écoute.", "Prends ton temps."],
      choices: [
        { me: "Un conseil ?", go: "conseil" },
        { me: "Quel artefact pour moi ?", go: "quiz" },
        { me: "J'ai des questions.", go: "questions" },
        { me: "Comment ça marche ?", go: "marche" },
        { me: "Essayer avant d'installer ?", go: "essai" },
        { me: "C'est tout, merci.", go: "fin" },
      ] },
    fin: { expr: "sourire", say: ["D'accord. Je suis au labo si tu as besoin.", "Bonne découverte. *retourne à son établi*"], choices: [{ me: "Élise, attends…", go: "menu" }] },
  },
};
