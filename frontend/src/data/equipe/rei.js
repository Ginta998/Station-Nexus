// Rei Tesla, l'ingénieure de bord : l'Atelier, l'espace privé du créateur (et la mécanique de la Station).
// Grande sœur mécano, décontractée, bavarde ; elle parle de la Station comme d'un vaisseau ; gestes entre astérisques.
// Un peu gauche, sincère, très compétente : elle se détend en tête-à-tête. Elle ne parle qu'au créateur.

// Rei dans l'Atelier : elle parle au créateur, l'appelle par son pseudo, l'aide à s'y retrouver et à avancer.
// ctx : { h, pseudo, taches, inbox, ms (dernier manuscrit) }
const qui = (c) => (c.pseudo ? ", " + c.pseudo : "");
export const REI_ATELIER = {
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "heureuse",
      say: (c) => (c.h < 6 ? [`Toi aussi tu crées la nuit${qui(c)} ? *rallume une lampe* Bienvenue à l'Atelier. Je te tiens compagnie.`]
        : c.h < 12 ? [`Salut${qui(c)} ! *pose sa clé* L'Atelier est chaud, les machines tournent. On s'y met ?`, `Bonjour${qui(c)} ! J'ai rangé ton établi. Enfin, j'ai essayé.`]
        : c.h < 18 ? [`Te revoilà${qui(c)} ! Qu'est-ce qu'on construit aujourd'hui ?`, `Hé${qui(c)} ! Pile à l'heure. J'avais une question sur ton Drive, mais elle peut attendre.`]
        : [`Bonsoir${qui(c)}. Une dernière session avant de dormir ?`, `Bonsoir${qui(c)} ! L'Atelier est tout à toi. Moi, je reste dans le coin.`]),
      choices: [
        { me: "Qu'est-ce qui m'attend aujourd'hui ?", go: "jour" },
        { me: "Emmène-moi quelque part.", go: "ou" },
        { me: "Aide-moi à démarrer.", go: "demarrer" },
        { me: "Un conseil de créatrice ?", go: "conseil" },
        { me: "On discute un peu ?", go: "perso" },
      ],
    },
    jour: { expr: (c) => (c.taches ? "neutre" : "heureuse"),
      say: (c) => `${c.taches ? `${c.taches} tâche${c.taches > 1 ? "s" : ""} en cours dans le Cockpit.` : "Rien d'urgent dans le Cockpit."} ${c.inbox ? `Et ${c.inbox} idée${c.inbox > 1 ? "s" : ""} qui t'attend${c.inbox > 1 ? "ent" : ""} dans l'Inbox.` : "L'Inbox est vide. Tout est rangé, bravo."}${c.ms ? ` Ton manuscrit « ${c.ms} » t'attend aussi.` : ""}`,
      choices: [
        { me: "Ouvre le Cockpit.", act: "go:tasks", go: "emmene", if: (c) => c.taches > 0 },
        { me: "Montre-moi l'Inbox.", act: "go:inbox", go: "emmene", if: (c) => c.inbox > 0 },
        { me: "Mon manuscrit.", act: "go:manuscrit", go: "emmene", if: (c) => !!c.ms },
        { me: "Plus tard.", go: "menu" },
      ],
    },
    ou: { expr: "sourire", say: ["Où tu veux. Je connais chaque couloir.", "Dis-moi. *sort son trousseau de clés*"],
      choices: [
        { me: "Mes œuvres et mes fichiers.", act: "go:universes", go: "emmene" },
        { me: "Le Manuscrit.", act: "go:manuscrit", go: "emmene" },
        { me: "La Publication.", act: "go:publish", go: "emmene" },
        { me: "Le poste de Sayuri (Sécurité).", act: "securite", go: "chezelle" },
        { me: "Les réglages.", act: "go:settings", go: "emmene" },
        { me: "Nulle part, finalement.", go: "menu" },
      ],
    },
    emmene: { expr: "heureuse", say: ["C'est parti !", "Voilà. Je reste à côté si tu as besoin.", "Hop. Tu y es."], next: "menu" },
    demarrer: { expr: "sourire", say: "Par où on commence ? Écrire, ranger, ou publier ?",
      choices: [{ me: "Écrire.", go: "ecrire" }, { me: "Ranger mes idées.", go: "ranger" }, { me: "Publier.", go: "publier" }] },
    ecrire: { expr: "heureuse", say: "Le Manuscrit t'attend. Un chapitre par jour, même petit, et dans un mois tu as un livre. *te tape sur l'épaule* Allez.",
      choices: [{ me: "Ouvre-le.", act: "go:manuscrit", go: "emmene" }, { me: "Pas tout de suite.", go: "menu" }] },
    ranger: { expr: "sourire", say: "Le Drive : un univers, des œuvres, des fiches. Une idée par fiche, et tu la retrouveras dans un an. L'Inbox, c'est pour ce qui arrive en vrac.",
      choices: [{ me: "Ouvre le Drive.", act: "go:universes", go: "emmene" }, { me: "Merci.", go: "menu" }] },
    publier: { expr: "sourire", say: "La Publication : tes créations, leur témoin, ce qui a bougé. Tout part par la même fenêtre, et rien ne part sans toi.",
      choices: [{ me: "Ouvre la Publication.", act: "go:publish", go: "emmene" }, { me: "Merci.", go: "menu" }] },
    conseil: { expr: "neutre",
      say: ["Ne corrige pas en écrivant. Écris d'abord, répare ensuite. Moi je fais pareil avec les moteurs.",
        "Un chapitre court publié vaut mieux qu'un chapitre parfait jamais sorti.",
        "Note tes idées dans l'Inbox dès qu'elles arrivent. Une idée, ça s'envole plus vite qu'un boulon en apesanteur.",
        "Fais des pauses. Le mode Focus est là pour ça : vingt-cinq minutes, puis tu respires.",
        "Quand tu bloques, change d'outil. Dessine la scène dans le Carnet, puis reviens l'écrire."],
      choices: [{ me: "Un autre !", go: "conseil" }, { me: "Merci, Rei.", go: "menu" }] },
    perso: { expr: "heureuse",
      say: ["Avec plaisir ! J'adore quand on vient me voir sans raison.", "Discuter ? Toujours. Les machines, elles, ne répondent jamais."],
      choices: [
        { me: "Tu connais mon pseudo, alors ?", go: "pseudo" },
        { me: "Tu fais quoi quand je ne suis pas là ?", go: "absent" },
        { me: "Parle-moi de l'Équipe.", go: "equipe" },
        { me: "Et ta sœur, Sayuri ?", go: "soeur" },
      ] },
    soeur: { expr: "rougit", say: "Sayuri… sérieuse comme une alarme incendie. Elle me gronde quand je laisse traîner mes outils. *se gratte la tête* Elle a raison. Je ne lui dirai jamais.", next: "soeur2" },
    soeur2: { expr: "sourire", say: "Mais si quelqu'un touche à ton travail, c'est elle que tu veux à côté de toi. Moi je construis, elle protège. Si tu veux la voir, je t'emmène à son poste.",
      choices: [{ me: "Emmène-moi chez elle.", act: "securite", go: "chezelle" }, { me: "Une autre fois.", go: "menu" }] },
    chezelle: { expr: "heureuse", say: "*frappe deux coups* Sayuri ? C'est moi. J'ai de la visite pour toi.", next: "menu" },
    pseudo: { expr: "sourire", say: (c) => (c.pseudo ? `Évidemment, ${c.pseudo}. Je connais chaque recoin de ta Station, je ne vais pas oublier le nom du capitaine.` : "Tu n'as pas encore de pseudo ! Mets-en un dans ton profil, que je sache comment t'appeler."), next: "menu" },
    absent: { expr: "rougit", say: "Je repeins des cloisons. Je réorganise tes étagères. Et parfois… je relis tes œuvres. Chut. Ne le dis pas à Inès, elle dirait que ce n'est pas mon rôle.", next: "menu" },
    equipe: { expr: "heureuse", say: "Sayuri, ma sœur, garde les portes. Inès veille sur tes œuvres, Élise invente tes outils, Mina fait découvrir les Stations. Et moi, je fais tourner la tienne. On est là pour toi.", next: "menu" },
    menu: { expr: "sourire", say: ["Autre chose ?", "Je t'écoute.", "On continue ?"],
      choices: [
        { me: "Qu'est-ce qui m'attend ?", go: "jour" },
        { me: "Emmène-moi quelque part.", go: "ou" },
        { me: "Un conseil ?", go: "conseil" },
        { me: "C'est tout, merci.", go: "fin" },
      ] },
    fin: { expr: "heureuse", say: (c) => [`Bonne création${qui(c)} ! Je suis là si ça coince.`, "Au boulot ! Moi je retourne à mes moteurs."], choices: [{ me: "Rei, attends…", go: "menu" }] },
  },
};
