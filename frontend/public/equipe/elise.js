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
    marche: { expr: "sourire", say: "Chaque cartouche est un artefact : un outil pour ta Station. Tu la touches, sa fiche s'ouvre : ce qu'il fait, ce que vivent tes visiteurs, ce qu'il ne fait pas.", next: "marche2" },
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
    perso: { expr: "heureuse",
      say: "J'invente. *ajuste ses lunettes* Je regarde comment les créateurs travaillent, ce qui les fatigue, ce qui leur manque… et je fabrique l'outil qui les soulage. C'est ce que j'aime le plus au monde.",
      choices: [
        { me: "Pourquoi les créateurs ?", go: "pourquoi" },
        { me: "Tu peignais, toi ?", go: "peindre" },
        { me: "Tu travailles avec Rei ?", go: "rei" },
        { me: "Et les autres de l'Équipe ?", go: "jeudi" },
        { me: "C'est beau. Merci.", go: "menu" },
      ] },
    pourquoi: { expr: "rougit", say: "Parce que j'ai vu trop de gens doués abandonner, épuisés par tout ce qui n'est pas créer. *baisse les yeux* Si un de mes outils te rend une heure par semaine pour écrire ou dessiner… alors j'ai fait mon travail.", next: "menu" },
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
        { me: "Combien ça coûte ?", go: "prix" },
        { me: "Mes envies, mon panier ?", go: "envies" },
        { me: "Merci.", go: "menu" },
      ] },
    retrait: { expr: "sourire", say: "Rien ne se perd. Un artefact retiré range ses données dans un coin, bien au chaud. Si tu le réinstalles, tout revient comme avant. *tapote sa blouse* J'ai horreur qu'on perde son travail.", next: "questions" },
    lot: { expr: "neutre", say: "Plusieurs artefacts qui vont bien ensemble, installés d'un coup. Pratique quand on commence. Mais tu peux toujours en retirer un après.", next: "questions" },
    themes: { expr: "heureuse", say: "Les thèmes habillent toute ta Station : couleurs, polices, décor, musique d'ambiance. Change-les quand tu veux, tes œuvres ne bougent pas.", next: "questions" },
    prix: { expr: "neutre", say: "Chaque cartouche affiche son prix. Et rappelle-toi : je ne te ferai jamais payer dans une conversation. S'il y a un paiement, c'est sur la page de paiement, et nulle part ailleurs.", next: "questions" },
    envies: { expr: "sourire", say: "Le cœur garde un artefact dans tes envies, pour plus tard. Le panier, c'est pour en installer plusieurs d'un coup. Et si l'un de tes envies passe en promo, je te le dis.", next: "questions" },
    peindre: { expr: "rougit", say: "*sort un petit pinceau sec de sa blouse* …Oui. Beaucoup. Des grandes toiles, des ciels surtout. Et puis il a fallu tout faire en même temps : vendre, publier, répondre, compter. Un jour, je n'avais plus envie de peindre. Juste de dormir.", next: "peindre2" },
    peindre2: { expr: "sourire", say: "Alors j'ai fabriqué des outils. Pour que ça n'arrive pas aux autres. *range le pinceau* Je le garde pour me souvenir. Peut-être qu'un jour, je repeindrai un ciel.", next: "menu" },
    jeudi: { expr: "heureuse", say: "Le thé avec Inès ! Jasmin pour moi, un thé noir très fort pour elle. Elle me lit des poèmes qu'elle prétend ne pas avoir écrits. *chuchote* Elle les a écrits.", next: "menu" },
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
