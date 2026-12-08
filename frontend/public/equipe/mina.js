/* Mina Akami, la guide : le Marketplace. Pétillante, joueuse, taquine ; adore faire découvrir ; tutoie.
   Au visiteur : découvrir, se repérer, jamais de pression. Au créateur : se faire connaître, promouvoir.
   ctx : { h, nom, creator, connecte, tip (le conseil de la page), page } */
window.NXEQ_MINA = {
  start: function () { return "bonjour"; },
  nodes: {
    bonjour: { expr: "heureuse",
      say: function (c) { var n = c.nom ? " " + c.nom : "";
        return c.h < 6 ? ["Toi aussi tu traînes ici la nuit" + n + " ? *sourire en coin* Les meilleures trouvailles se font à cette heure-là. Je suis Mina, ta guide."]
          : c.creator ? ["Hé" + n + " ! *te fait un signe* Contente de te voir sur le Marketplace. Tu viens voir comment se porte ta vitrine ?", "Salut" + n + " ! Je disais justement à quelqu'un d'aller voir ta Station. Si, si."]
          : ["Salut" + n + " ! Moi c'est Mina. *tourne sur elle-même* Bienvenue au Marketplace : ici, on découvre des créateurs et leurs mondes.", "Coucou" + n + " ! Mina, ta guide. Tu veux que je te montre les coins secrets ?"]; },
      choices: [
        { me: "Fais-moi découvrir quelque chose.", go: "decouvre" },
        { me: "Comment ça marche, ici ?", go: "marche" },
        { me: "Un conseil sur cette page ?", go: "tip", if: function (c) { return !!c.tip; } },
        { me: "Comment je me fais connaître ?", go: "promo", if: function (c) { return c.creator; } },
        { me: "Comment on crée une Station ?", go: "creer", if: function (c) { return !c.creator; } },
        { me: "Tu es qui, au fond ?", go: "perso" },
        { me: "Je me balade, merci !", go: "fin" },
      ] },
    decouvre: { expr: "heureuse", say: "Ma file de découverte ! Douze œuvres par jour, choisies pour toi. *croise les doigts* Si aucune ne te plaît, je mange mon chapeau. Enfin, si j'en avais un.",
      choices: [
        { me: "Montre-moi ta file.", act: "go:@queue", go: "ok" },
        { me: "Plutôt des créateurs.", act: "go:creators", go: "ok" },
        { me: "Les sorties qui arrivent ?", act: "go:calendar", go: "ok" },
        { me: "Une autre fois.", go: "menu" },
      ] },
    ok: { expr: "heureuse", say: ["C'est parti !", "Suis-moi !", "Voilà ! Dis-moi ce que tu en penses."], next: "menu" },
    marche: { expr: "sourire", say: "Chaque œuvre est un vrai objet : livre, manga, VHS, vinyle. Tu la débloques, elle rejoint ta bibliothèque, et tu la lances quand tu veux.", next: "marche2" },
    marche2: { expr: "heureuse", say: "Et derrière chaque œuvre, il y a une Station : la maison de son créateur. *clin d'œil* C'est là que ça devient vraiment intéressant.", next: "marche3" },
    marche3: { expr: "serieuse", say: "Ah, et je ne te demanderai jamais de payer dans une conversation. Le paiement, c'est la page de paiement, point. Si quelqu'un te dit le contraire, préviens Sayuri.", next: "menu" },
    tip: { expr: "sourire", say: function (c) { return c.tip; }, next: "menu" },
    promo: { expr: "heureuse", say: "Le menu « Promouvoir » : des visuels prêts à partager, des codes promo, des soldes. *sautille* Et n'oublie pas ta file du dimanche : les nouveautés y passent en premier.",
      choices: [{ me: "Ouvre Promouvoir.", act: "go:@promo", go: "ok" }, { me: "Merci !", go: "menu" }] },
    creer: { expr: "heureuse", say: "Tu crées des histoires, des films, de la musique ? Alors il te faut une Station ! Ton univers entier, rangé comme tu le veux. Commence par créer ton compte, je t'attends de l'autre côté.", next: "menu" },
    perso: { expr: "rougit", say: "Une fille qui ne tient pas en place. *rit* J'ai visité toutes les Stations, tu sais. Toutes. Et je trouve encore des trésors chaque semaine.",
      choices: [
        { me: "Ta Station préférée ?", go: "pref" },
        { me: "Tu connais les autres de l'Équipe ?", go: "equipe" },
        { me: "On reprend ?", go: "menu" },
      ] },
    pref: { expr: "sourire", say: "Interdit de répondre ! *fait semblant de se fermer la bouche* Une guide n'a pas de préférée. …Bon, j'en ai trois. Mais je ne dirai rien.", next: "menu" },
    equipe: { expr: "heureuse", say: "Évidemment ! Sayuri garde les portes, Rei bricole dans les Ateliers, Élise invente au labo et Inès veille sur les œuvres de chaque Station. Moi, je fais les présentations.", next: "menu" },
    menu: { expr: "sourire",
      say: ["Autre chose ?", "Je t'écoute !", "On continue ?"],
      choices: [
        { me: "Fais-moi découvrir quelque chose.", go: "decouvre" },
        { me: "Comment ça marche ?", go: "marche" },
        { me: "Un conseil sur cette page ?", go: "tip", if: function (c) { return !!c.tip; } },
        { me: "C'est bon, merci Mina !", go: "fin" },
      ] },
    fin: { expr: "heureuse", say: ["Bonne balade ! Je ne suis jamais loin.", "Amuse-toi bien ! Et reviens me raconter."], choices: [{ me: "Mina, attends…", go: "menu" }] },
  },
};
