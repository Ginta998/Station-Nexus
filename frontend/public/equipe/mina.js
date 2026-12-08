/* Mina Akami, la guide : le Marketplace. Pétillante, joueuse, taquine ; adore faire découvrir ; tutoie.
   Au visiteur : découvrir, se repérer, jamais de pression. Au créateur : se faire connaître, promouvoir.
   Lore : elle a visité toutes les Stations du Nexus, et elle garde un ticket de chacune dans un vieil album qui déborde.
   Elle connaît les conventions par cœur, mange en marchant, et parle trop vite quand elle est contente (souvent).
   Elle épuise Inès, qui l'adore ; elle ramène à Rei des pièces détachées inutiles ; Sayuri lui a appris à reconnaître un faux lien.
   ctx : { h, nom, creator, connecte, tip (le conseil de la page), page } */
window.NXEQ_MINA = {
  id: "mina_mkt",
  start: function () { return "bonjour"; },
  nodes: {
    bonjour: { expr: "heureuse",
      say: function (c) { var n = c.nom ? " " + c.nom : "";
        return c.h < 6 ? ["Toi aussi tu traînes ici la nuit" + n + " ? *sourire en coin* Les meilleures trouvailles se font à cette heure-là. Je suis Mina, ta guide."]
          : c.creator ? ["Hé" + n + " ! *te fait un signe* Contente de te voir sur le Marketplace. Tu viens voir comment se porte ta vitrine ?", "Salut" + n + " ! Je disais justement à quelqu'un d'aller voir ta Station. Si, si."]
          : ["Salut" + n + " ! Moi c'est Mina. *tourne sur elle-même* Bienvenue au Marketplace : ici, on découvre des créateurs et leurs mondes.", "Coucou" + n + " ! Mina, ta guide. Tu veux que je te montre les coins secrets ?"]; },
      choices: [
        { me: "Fais-moi découvrir quelque chose.", go: "decouvre" },
        { me: "Selon mon envie du moment ?", go: "envie" },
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
        { me: "C'est quoi, cet album ?", go: "album" },
        { me: "C'était comment, le Grand Noir ?", go: "noir" },
        { me: "Et Inès ?", go: "ines" },
        { me: "Tu t'entends bien avec tout le monde ?", go: "liens" },
        { me: "Tu connais les autres de l'Équipe ?", go: "equipe" },
        { me: "On reprend ?", go: "menu" },
      ] },
    pref: { expr: "sourire", say: "Interdit de répondre ! *fait semblant de se fermer la bouche* Une guide n'a pas de préférée. …Bon, j'en ai trois. Mais je ne dirai rien.", next: "menu" },
    equipe: { expr: "heureuse", say: "Évidemment ! Sayuri garde les portes, Rei bricole dans les Ateliers, Élise invente au labo et Inès veille sur les œuvres de chaque Station. Moi, je fais les présentations.", next: "menu" },
    envie: { expr: "heureuse", say: "*se frotte les mains* Mon jeu préféré. Tu as envie de quoi, là, tout de suite ?",
      choices: [
        { me: "Lire.", act: "go:search/Livre", go: "ok2" }, { me: "Écouter.", act: "go:search/Musique", go: "ok2" },
        { me: "Regarder.", act: "go:search/Film", go: "ok2" }, { me: "Feuilleter des images.", act: "go:search/Manga", go: "ok2" },
        { me: "Être surpris.", act: "go:@queue", go: "ok2" },
      ] },
    ok2: { expr: "heureuse", say: ["Tiens, regarde ça ! *pointe l'écran*", "Voilà ma sélection. Dis-moi laquelle t'a fait de l'œil.", "J'ai trié pour toi. Ne me remercie pas. Enfin si, remercie-moi."], next: "menu" },
    quoi: { expr: "sourire", say: "Plein de recoins ! Lequel je t'explique ?",
      choices: [
        { me: "La communauté.", go: "q_commu" }, { me: "Les curateurs.", go: "q_cur" }, { me: "L'atelier des fans.", go: "q_fans" },
        { me: "Les conventions.", go: "q_conv" }, { me: "Ma bibliothèque.", go: "q_lib" }, { me: "Soutenir un créateur.", go: "q_soutien" },
      ] },
    q_commu: { expr: "heureuse", say: "Là où on discute avec les créateurs et entre lecteurs. Sois gentil, et tu verras : les créateurs répondent souvent. *clin d'œil* Moi, je réponds toujours.",
      choices: [{ me: "J'y vais.", act: "go:community", go: "ok" }, { me: "Autre chose.", go: "quoi" }] },
    q_cur: { expr: "sourire", say: "Des passionnés qui font des listes : leurs coups de cœur, par thème. Quand tu ne sais pas quoi lire, suis quelqu'un qui a les mêmes goûts que toi.",
      choices: [{ me: "Les curateurs.", act: "go:curators", go: "ok" }, { me: "Autre chose.", go: "quoi" }] },
    q_fans: { expr: "heureuse", say: "Ce que la communauté crée autour des œuvres : dessins, hommages, théories. C'est mon endroit préféré pour flâner le dimanche.",
      choices: [{ me: "J'y vais.", act: "go:workshop/all", go: "ok" }, { me: "Autre chose.", go: "quoi" }] },
    q_conv: { expr: "heureuse", say: "Les stands, les rencontres, les dédicaces ! Tu as croisé un artiste en convention ? Scanne le code de son stand, tu retrouves sa Station en un geste.",
      choices: [{ me: "Scanner un stand.", act: "go:@scan", go: "ok" }, { me: "Autre chose.", go: "quoi" }] },
    q_lib: { expr: "sourire", say: "Tout ce que tu as débloqué arrive sur ton étagère, et se lance sans repasser par la Station. Tes envies sont rangées à côté.",
      choices: [{ me: "Ma bibliothèque.", act: "go:lib", go: "ok" }, { me: "Mes envies.", act: "go:lib/envies", go: "ok" }, { me: "Autre chose.", go: "quoi" }] },
    q_soutien: { expr: "serieuse", say: "Débloque une œuvre, abonne-toi à une Station, ou parle de ce que tu aimes autour de toi. Ça compte vraiment. Et le paiement se fait toujours sur la page de paiement, jamais ailleurs.", next: "quoi" },
    album: { expr: "heureuse", say: "*sort un album qui déborde de tickets* Un ticket par Station visitée ! Celui-ci vient d'une Station où tout est dessiné à la craie. Celui-là, d'une Station sous-marine, la musique y est incroyable. Et celui-ci… *sourit* c'est le tien, si tu en crées une.", next: "menu" },
    noir: { expr: "neutre", say: "*Mina s'arrête de marcher. Pour une fois.*\nNoir.\n*elle serre l'album contre elle, l'élastique tendu*", next: "noir2" },
    noir2: { expr: "heureuse", say: "*repart d'un bond*\nAllez, viens ! Je te montre un truc plus gai. Il y a une Station qui s'est rallumée cette semaine !", next: "menu" },
    ines: { expr: "rougit", say: "Inès ? Elle dit que je parle trop vite. *parle très vite* C'est faux. Elle me prête des livres et je les lui rends avec des tickets dedans. Elle fait semblant d'être fâchée. Elle les garde tous.", next: "menu" },
    // les liens : la complice, l'agacée, l'admirée
    liens: { expr: "sourire", say: "Avec tout le monde ? *gonfle les joues* Presque !",
      choices: [{ me: "Avec Inès ?", go: "l_ines" }, { me: "Avec Sayuri ?", go: "l_sayuri" }, { me: "Avec Rei ?", go: "l_rei" }, { me: "Avec Élise ?", go: "l_elise" }, { me: "On reprend ?", go: "menu" }] },
    l_ines: { expr: "rougit", say: "Inès me dit « une à la fois » vingt fois par jour. Je lui dis qu'elle enferme les œuvres dans des vitrines. On se dispute. Vraiment, hein.\n*elle ralentit*\nPuis elle me rend un ticket que j'avais oublié dans un livre. Sans rien dire. Et je sais qu'elle a lu la Station.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "C'est mignon.", go: "menu" }] },
    l_sayuri: { expr: "neutre", say: "Sayuri m'a appris à reconnaître un faux lien. Deux x, une lettre de travers…\n*très sérieuse, pour une fois*\nJe l'admire. Elle tient la porte. Moi, je cours. Elle, elle reste.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "Tu le lui as dit ?", go: "l_sayuri2" }] },
    l_sayuri2: { expr: "rougit", say: "Jamais de la vie ! *rit trop fort* Elle me ferait sa tête. Tu sais, la tête. Celle-là.", next: "menu" },
    l_rei: { expr: "heureuse", say: "Ma complice ! Je lui ramène des trucs qui servent à rien, elle les garde tous. Quand Sayuri la gronde, je fais diversion. On est une super équipe. Enfin, une petite équipe dans l'Équipe.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "On reprend ?", go: "menu" }] },
    l_elise: { expr: "sourire", say: "Je teste ses machines en premier. Je les casse en premier aussi. *grimace* Elle ne m'en veut jamais. Elle me sert un thé, et elle prend des notes.", choices: [{ me: "Et les autres ?", go: "liens" }, { me: "On reprend ?", go: "menu" }] },

    menu: { expr: "sourire",
      say: ["Autre chose ?", "Je t'écoute !", "On continue ?"],
      choices: [
        { me: "Fais-moi découvrir quelque chose.", go: "decouvre" },
        { me: "Selon mon envie ?", go: "envie" },
        { me: "Explique-moi les recoins.", go: "quoi" },
        { me: "Comment ça marche ?", go: "marche" },
        { me: "Un conseil sur cette page ?", go: "tip", if: function (c) { return !!c.tip; } },
        { me: "C'est bon, merci Mina !", go: "fin" },
      ] },
    fin: { expr: "heureuse", say: ["Bonne balade ! Je ne suis jamais loin.", "Amuse-toi bien ! Et reviens me raconter."], choices: [{ me: "Mina, attends…", go: "menu" }] },
  },
};
