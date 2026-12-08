// Rei Tesla, l'ingénieure de bord : les Stations (partie publique et Atelier).
// Grande sœur mécano, décontractée, bavarde ; elle parle de la Station comme d'un vaisseau ; gestes entre astérisques.
// Au visiteur : accueil et visite, jamais un mot sur ce qui manque. Au créateur : le contrôle technique et des conseils.
const s = (n) => (n > 1 ? "s" : "");
const nomSt = (c) => c.station || "la Station";

// ctx : { h, station, nom (du visiteur, s'il a un profil) }
export const REI_VISITEUR = {
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "heureuse",
      say: (c) => (c.h < 6 ? [`*range une clé à molette* Oh ! Un visiteur à cette heure-ci ? Bienvenue à bord de ${nomSt(c)}. Moi c'est Rei, l'ingénieure.`]
        : [`*s'essuie les mains sur sa combinaison* Salut${c.nom ? " " + c.nom : ""} ! Bienvenue à bord de ${nomSt(c)}. Moi c'est Rei, je fais tourner la Station.`, `Hé, bonjour ! Rei, ingénieure de bord. Bienvenue sur ${nomSt(c)}, fais comme chez toi.`]),
      choices: [
        { me: "Comment ça marche, ici ?", go: "visite" },
        { me: "C'est quoi, une Station ?", go: "station" },
        { me: "Je cherche quelque chose à lire ou à regarder.", go: "chercher" },
        { me: "Tu fais quoi, exactement ?", go: "perso" },
        { me: "Je me débrouille, merci !", go: "fin" },
      ],
    },
    visite: { expr: "sourire", say: "Simple : chaque affiche, c'est une œuvre. Tu la touches, sa fiche s'ouvre, et le gros bouton la lance.", next: "visite2" },
    visite2: { expr: "heureuse", say: "Le menu, c'est le cockpit : journal de bord, étagère, salon, planning… Et le bouton Aa agrandit le texte si tes yeux fatiguent. *fait un clin d'œil* Les miens aussi, parfois.", next: "menu" },
    station: { expr: "sourire", say: "Une Station, c'est la maison d'un créateur. Pas une simple page : son univers entier, ses histoires, ses films, sa musique, rangés comme il l'a décidé.", next: "station2" },
    station2: { expr: "heureuse", say: "Moi je m'occupe des machines. Lui, il remplit les soutes. *tapote la cloison* Elle tient bien, hein ?", next: "menu" },
    chercher: { expr: "sourire", say: "Sur l'accueil, les œuvres sont rangées par étagères. Et l'étagère, dans le menu, garde ce que tu as déjà commencé : tu reprends où tu t'étais arrêté.", next: "menu" },
    perso: { expr: "sourire",
      say: ["Je règle les moteurs, je repeins les cloisons, je change les ampoules. Et quand ça casse, c'est moi qu'on appelle.", "Je fais en sorte que tout s'allume quand tu entres. La musique, les décors, les portes qui s'ouvrent. Ça, c'est moi."],
      choices: [
        { me: "Tu es toute seule à bord ?", go: "equipe" },
        { me: "On reprend la visite ?", go: "menu" },
      ],
    },
    equipe: { expr: "heureuse", say: "Seule ? Penses-tu ! Ma sœur Sayuri garde les portes. Inès veille sur les œuvres. Élise invente des outils, et Mina fait découvrir les Stations. Moi, je fais en sorte qu'il y ait de la lumière.", next: "soeur" },
    soeur: { expr: "rougit", say: "Sayuri… sérieuse comme une alarme incendie. Mais si quelqu'un touche à ce que tu aimes, c'est elle que tu veux à côté de toi. *sourit* Ne lui dis pas que j'ai dit ça.", next: "menu" },
    menu: { expr: "sourire",
      say: ["Autre chose ?", "Je t'écoute, j'ai les mains libres.", "Une autre question ?"],
      choices: [
        { me: "Comment ça marche, ici ?", go: "visite" },
        { me: "C'est quoi, une Station ?", go: "station" },
        { me: "Je cherche quelque chose.", go: "chercher" },
        { me: "C'est bon, merci Rei !", go: "fin" },
      ],
    },
    fin: { expr: "heureuse", say: ["Bonne visite ! Si ça grince quelque part, je suis dans le coin.", "Amuse-toi bien. Et si tu entends un bruit bizarre, c'est sûrement moi."], choices: [{ me: "Rei, attends…", go: "menu" }] },
  },
};

// ctx : { h, nb, sansAffiche, sansResume, sansClasse, version }
const nb = (k, n, c) => (k === n ? (n > 1 ? "toutes" : "elle") : String(k));
const ct = (c) => [c.sansAffiche && `${nb(c.sansAffiche, c.nb)} sans affiche`, c.sansResume && `${nb(c.sansResume, c.nb)} sans résumé`, c.sansClasse && `${nb(c.sansClasse, c.nb)} sans classification`].filter(Boolean);
export const REI_CREATEUR = {
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "sourire",
      say: (c) => (c.h < 6 ? ["Encore debout, chef ? *bâille* Moi aussi. Je resserrais deux-trois boulons."]
        : c.h < 12 ? ["Salut chef ! J'ai déjà fait le tour de la Station. Café ?", "Bonjour ! La Station a bien dormi. Toi ?"]
        : c.h < 18 ? ["Te voilà ! *pose sa clé* Tu tombes bien, je voulais te montrer un truc.", "Salut ! Tout tourne. Enfin, presque tout."]
        : ["Bonsoir, chef. Grosse journée ? La Station, elle, a tenu le coup.", "Hé, bonsoir ! J'allais éteindre les lumières du couloir."]),
      choices: [
        { me: "Fais-moi le contrôle technique.", go: "ct" },
        { me: "Quoi de neuf dans la Station ?", go: "nouveau" },
        { me: "Un conseil ?", go: "conseil" },
        { me: "Et toi, ça va ?", go: "perso" },
        { me: "Rien, je passais.", go: "fin" },
      ],
    },
    ct: { expr: (c) => (ct(c).length ? "serieuse" : "heureuse"), say: (c) => (!c.nb ? "Les soutes sont vides : pas encore d'œuvre en ligne. Le jour où tu en publies une, je l'inspecte." : ct(c).length ? `J'ai fait le tour des ${c.nb} œuvre${s(c.nb)}. Résultat : ${ct(c).join(", ")}.` : `J'ai tout passé au peigne fin : ${c.nb} œuvre${s(c.nb)}, avec affiche, résumé et classification. Elle ronronne.`), next: (c) => (ct(c).length ? "ct2" : "menu") },
    ct2: { expr: "inquiete", say: "Une œuvre sans affiche, c'est une porte sans enseigne : les visiteurs passent devant sans entrer. Tu règles ça depuis la fiche de l'œuvre, bouton Modifier.", next: "menu" },
    nouveau: { expr: "sourire", say: (c) => `La Station est en version ${c.version || "récente"}. Le détail est dans les Paramètres, onglet Mises à jour. Je ne te raconte pas tout, sinon on y est encore demain.`, next: "menu" },
    conseil: { expr: "neutre",
      say: ["Une affiche nette fait plus pour une œuvre que dix paragraphes. Les gens choisissent avec les yeux.",
        "Le planning de sortie, c'est ton meilleur ami. Une sortie régulière, et les lecteurs reviennent tout seuls.",
        "Passe de temps en temps en « Voir comme un visiteur », dans le menu. On ne voit jamais les fissures de sa propre maison.",
        "Le journal de bord, c'est ta voix. Même trois lignes. Les lecteurs aiment savoir qu'il y a quelqu'un dans le vaisseau."],
      choices: [{ me: "Un autre ?", go: "conseil" }, { me: "Merci.", go: "menu" }],
    },
    perso: { expr: "heureuse",
      say: ["Ça va ! J'ai repeint le couloir des étagères. Personne ne l'a remarqué, mais moi je sais.", "Ça roule. Sayuri m'a encore grondée parce que je laisse traîner mes outils. Elle a raison. Je ne lui dirai jamais."],
      choices: [{ me: "Ta sœur est dure avec toi ?", go: "soeur" }, { me: "On reprend.", go: "menu" }],
    },
    soeur: { expr: "inquiete", say: "Dure ? Non. Inquiète. Elle a vu des créateurs se faire voler leur travail. Moi je construis, elle protège. On fait une bonne équipe, même si on ne se le dit pas.", next: "menu" },
    menu: { expr: "sourire",
      say: ["Autre chose, chef ?", "Je t'écoute.", "On fait quoi ?"],
      choices: [
        { me: "Le contrôle technique.", go: "ct" },
        { me: "Un conseil ?", go: "conseil" },
        { me: "Quoi de neuf ?", go: "nouveau" },
        { me: "C'est tout, merci Rei.", go: "fin" },
      ],
    },
    fin: { expr: "heureuse", say: ["Ça marche ! Je retourne à mes moteurs.", "À plus, chef. Je garde la lumière allumée."], choices: [{ me: "Rei, une dernière chose…", go: "menu" }] },
  },
};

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
        { me: "La page Sécurité.", act: "securite", go: "emmene" },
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
      ] },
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
