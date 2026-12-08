/* Élise Maren, la chercheuse : le Nexus Shop (réservé aux créateurs). Douce, passionnée, presque maternelle ; tutoie ; ne presse jamais.
   Elle invente les artefacts ; c'est Rei qui les installe dans l'Atelier. Jamais de paiement dans la conversation.
   ctx : { h, nom, admin, inst, dispo, envies, panier, sugg: { id, n, p } | null } */
window.NXEQ_ELISE = {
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
        { me: "Tu travailles avec Rei ?", go: "rei" },
        { me: "C'est beau. Merci.", go: "menu" },
      ] },
    pourquoi: { expr: "rougit", say: "Parce que j'ai vu trop de gens doués abandonner, épuisés par tout ce qui n'est pas créer. *baisse les yeux* Si un de mes outils te rend une heure par semaine pour écrire ou dessiner… alors j'ai fait mon travail.", next: "menu" },
    rei: { expr: "sourire", say: "Tout le temps ! Moi j'invente, elle installe. Elle râle quand mes plans sont trop compliqués… *rit* et elle a souvent raison. Mais elle n'a jamais laissé un artefact en panne.", next: "menu" },
    menu: { expr: "sourire",
      say: ["Autre chose ?", "Je t'écoute.", "Prends ton temps."],
      choices: [
        { me: "Un conseil ?", go: "conseil" },
        { me: "Comment ça marche ?", go: "marche" },
        { me: "Essayer avant d'installer ?", go: "essai" },
        { me: "C'est tout, merci.", go: "fin" },
      ] },
    fin: { expr: "sourire", say: ["D'accord. Je suis au labo si tu as besoin.", "Bonne découverte. *retourne à son établi*"], choices: [{ me: "Élise, attends…", go: "menu" }] },
  },
};
