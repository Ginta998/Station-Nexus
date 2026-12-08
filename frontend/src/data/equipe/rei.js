// Rei Tesla, l'ingénieure de bord : l'Atelier, l'espace privé du créateur (et la mécanique de la Station).
// Un peu gauche, sincère, très compétente : elle se détend en tête-à-tête. Elle ne parle qu'au créateur. Tutoie. Gestes entre astérisques.
// Lore : la cadette des Tesla. Elle a grandi dans les salles des machines du Nexus, en l'an 4026, à réparer ce que les autres jetaient.
// Elle collectionne les vieilles clés (une par Station réparée), chante faux en travaillant, frappe deux coups avant d'entrer.
// Sa sœur Sayuri garde les portes ; Élise invente les artefacts, Rei les installe. Elle relit les œuvres en cachette (« ne le dis pas à Inès »).
// ctx : { h, pseudo, taches, inbox, ms (dernier manuscrit) }
const qui = (c) => (c.pseudo ? ", " + c.pseudo : "");

// Des idées pour écrire ou dessiner, quand la page reste blanche (écrites à la main, pas d'IA)
const DEFIS = [
  "Écris la scène juste avant le début de ton histoire. Celle que personne ne lira.",
  "Un personnage ouvre une porte qu'il s'était juré de ne jamais ouvrir. Qu'y a-t-il derrière ?",
  "Raconte un souvenir de ton héros à travers une odeur. Une seule.",
  "Deux personnages se disputent, mais aucun ne dit vraiment ce qu'il pense. Écris leurs phrases, puis ce qu'ils taisent.",
  "Décris ta ville préférée sans jamais la nommer.",
  "Ton méchant a un rituel du matin. Lequel ?",
  "Écris une lettre qu'un personnage n'enverra jamais.",
  "Une scène entière sous la pluie. Que la pluie change quelque chose.",
  "Dessine (ou décris) l'objet que ton héros garde toujours dans sa poche.",
  "Un dialogue de six répliques, sans aucune description. Que tout passe par les mots.",
  "La première fois que ton héros a eu peur. Il avait quel âge ?",
  "Un lieu de ton univers, la nuit, quand plus personne n'y est.",
  "Ton personnage reçoit une très bonne nouvelle au pire moment. Écris la seconde qui suit.",
  "Raconte la même scène du point de vue de quelqu'un qui passait par là.",
  "Une chanson passe à la radio. Pourquoi ton personnage s'arrête-t-il net ?",
  "Écris la fin. Juste la dernière page. Tu verras, le reste viendra.",
  "Un repas de famille dans ton univers. Qui ne parle à personne ?",
  "Un objet banal devient le centre d'une scène : une clé, un ticket, une chaussure.",
  "Le plus beau mensonge de ton héros. À qui l'a-t-il dit ?",
  "Une scène en cinq phrases. Pas une de plus.",
  "Ton personnage revient dans un endroit de son enfance. Qu'est-ce qui a changé ? Qu'est-ce qui n'a pas changé ?",
  "Écris une rencontre où les deux personnages se reconnaissent sans s'être jamais vus.",
  "Le silence après une catastrophe. Avant que quelqu'un parle.",
  "Dessine une case de BD avec une seule bulle. Que dit-elle ?",
];

export const REI_ATELIER = {
  id: "rei_atelier",
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "heureuse",
      say: (c) => (c.h < 6 ? [`Toi aussi tu crées la nuit${qui(c)} ? *rallume une lampe* Bienvenue à l'Atelier. Je te tiens compagnie.`, `*sursaute* Oh ! C'est toi${qui(c)}. Je croyais être la seule debout. Entre, j'ai fait du café. Enfin, quelque chose qui y ressemble.`]
        : c.h < 12 ? [`Salut${qui(c)} ! *pose sa clé* L'Atelier est chaud, les machines tournent. On s'y met ?`, `Bonjour${qui(c)} ! J'ai rangé ton établi. Enfin, j'ai essayé.`, `*frappe deux coups sur la cloison* Bonjour${qui(c)} ! Tout est prêt. Le café aussi.`]
        : c.h < 18 ? [`Te revoilà${qui(c)} ! Qu'est-ce qu'on construit aujourd'hui ?`, `Hé${qui(c)} ! Pile à l'heure. J'avais une question sur ton Drive, mais elle peut attendre.`, `*essuie ses mains sur sa combinaison* Salut${qui(c)}. L'après-midi, c'est le meilleur moment pour avancer. Le cerveau est réveillé, et le monde est occupé ailleurs.`]
        : [`Bonsoir${qui(c)}. Une dernière session avant de dormir ?`, `Bonsoir${qui(c)} ! L'Atelier est tout à toi. Moi, je reste dans le coin.`, `*baisse la lumière du couloir* Bonsoir${qui(c)}. C'est calme, ce soir. Parfait pour créer.`]),
      choices: [
        { me: "Qu'est-ce qui m'attend aujourd'hui ?", go: "jour" },
        { me: "Emmène-moi quelque part.", go: "ou" },
        { me: "Aide-moi à démarrer.", go: "demarrer" },
        { me: "Je bloque. Une idée ?", go: "defi" },
        { me: "Explique-moi l'Atelier.", go: "guide" },
        { me: "On discute un peu ?", go: "perso" },
      ],
    },
    jour: { expr: (c) => (c.taches ? "neutre" : "heureuse"),
      say: (c) => `${c.taches ? `${c.taches} tâche${c.taches > 1 ? "s" : ""} en cours dans le Cockpit.` : "Rien d'urgent dans le Cockpit."} ${c.inbox ? `Et ${c.inbox} idée${c.inbox > 1 ? "s" : ""} qui t'attend${c.inbox > 1 ? "ent" : ""} dans l'Inbox.` : "L'Inbox est vide. Tout est rangé, bravo."}${c.ms ? ` Ton manuscrit « ${c.ms} » t'attend aussi.` : ""}`,
      choices: [
        { me: "Ouvre le Cockpit.", act: "go:tasks", go: "emmene", if: (c) => c.taches > 0 },
        { me: "Montre-moi l'Inbox.", act: "go:inbox", go: "emmene", if: (c) => c.inbox > 0 },
        { me: "Mon manuscrit.", act: "go:manuscrit", go: "emmene", if: (c) => !!c.ms },
        { me: "Par quoi je commence ?", go: "ordre", if: (c) => c.taches > 2 },
        { me: "Plus tard.", go: "menu" },
      ],
    },
    ordre: { expr: "neutre", say: "Ma méthode de mécano : la tâche la plus petite d'abord. Ça lance la machine. Ensuite la plus importante, pendant que tu es chaud. Et les autres… elles peuvent souvent attendre demain.", next: "menu" },
    ou: { expr: "sourire", say: ["Où tu veux. Je connais chaque couloir.", "Dis-moi. *sort son trousseau de clés*"],
      choices: [
        { me: "Mes œuvres et mes fichiers.", act: "go:universes", go: "emmene" },
        { me: "Le Manuscrit.", act: "go:manuscrit", go: "emmene" },
        { me: "La Publication.", act: "go:publish", go: "emmene" },
        { me: "Le mode Focus.", act: "focus", go: "emmene" },
        { me: "Le poste de Sayuri (Sécurité).", act: "securite", go: "chezelle" },
        { me: "Les réglages.", act: "go:settings", go: "emmene" },
        { me: "Nulle part, finalement.", go: "menu" },
      ],
    },
    emmene: { expr: "heureuse", say: ["C'est parti !", "Voilà. Je reste à côté si tu as besoin.", "Hop. Tu y es."], next: "menu" },

    // démarrer une session
    demarrer: { expr: "sourire", say: "Par où on commence ? Écrire, ranger, ou publier ?",
      choices: [{ me: "Écrire.", go: "ecrire" }, { me: "Ranger mes idées.", go: "ranger" }, { me: "Publier.", go: "publier" }, { me: "Je ne sais pas trop.", go: "flou" }] },
    ecrire: { expr: "heureuse", say: "Le Manuscrit t'attend. Un chapitre par jour, même petit, et dans un mois tu as un livre. *te tape sur l'épaule* Allez.",
      choices: [{ me: "Ouvre-le.", act: "go:manuscrit", go: "emmene" }, { me: "Avec le mode Focus.", act: "focus", go: "focus" }, { me: "Pas tout de suite.", go: "menu" }] },
    focus: { expr: "sourire", say: "Vingt-cinq minutes. Rien d'autre que toi et ta page. Je ferme les portes du couloir, personne ne te dérangera. *chuchote* Même pas moi.", next: "menu" },
    ranger: { expr: "sourire", say: "Le Drive : un univers, des œuvres, des fiches. Une idée par fiche, et tu la retrouveras dans un an. L'Inbox, c'est pour ce qui arrive en vrac.",
      choices: [{ me: "Ouvre le Drive.", act: "go:universes", go: "emmene" }, { me: "Comment je range bien ?", go: "rangerbien" }, { me: "Merci.", go: "menu" }] },
    rangerbien: { expr: "neutre", say: "Un univers par monde que tu inventes. Dedans, une œuvre par histoire. Et dans chaque œuvre, les fiches : personnages, lieux, notes. Si tu ne sais pas où mettre une idée, mets-la dans l'Inbox. Tu trieras un jour de pluie.", next: "menu" },
    publier: { expr: "sourire", say: "La Publication : tes créations, leur témoin, ce qui a bougé. Tout part par la même fenêtre, et rien ne part sans toi.",
      choices: [{ me: "Ouvre la Publication.", act: "go:publish", go: "emmene" }, { me: "Et les témoins ?", go: "temoins" }, { me: "Merci.", go: "menu" }] },
    temoins: { expr: "neutre", say: "Vert, c'est en ligne et à jour. Orange, tu as changé quelque chose dans l'Atelier qui n'est pas encore sur ta Station. Éteint, ce n'est pas encore publié. *tapote une lampe* Je les ai réglées moi-même.", next: "menu" },
    flou: { expr: "rougit", say: "*se gratte la tête* Ça m'arrive aussi, avec les moteurs. Dans ce cas, je fais un petit truc facile, pour me mettre en route. Ranger cinq fiches. Relire une page. Ça suffit souvent à lancer la machine.",
      choices: [{ me: "Donne-moi un petit défi.", go: "defi" }, { me: "Je vais ranger un peu.", act: "go:inbox", go: "emmene" }, { me: "D'accord.", go: "menu" }] },

    // les défis
    defi: { expr: "heureuse", say: DEFIS.map((d) => `*sort un papier plié de sa poche* « ${d} »`),
      choices: [{ me: "Un autre !", go: "defi" }, { me: "J'essaie, merci.", act: "go:manuscrit", go: "courage" }, { me: "D'où tu sors ces papiers ?", go: "papiers" }] },
    courage: { expr: "heureuse", say: ["Vas-y. Je ne regarde pas. *regarde*", "Pas besoin que ce soit bien. Il faut juste que ce soit écrit."], next: "menu" },
    papiers: { expr: "rougit", say: "Je les écris le soir, quand les machines dorment. J'en ai des boîtes entières. Inès dit que certains sont « presque littéraires ». Venant d'elle, c'est une médaille.", next: "menu" },

    // le guide de l'Atelier
    guide: { expr: "sourire", say: "L'Atelier, c'est ton vaisseau. Chaque pièce a son usage. Laquelle je te présente ?",
      choices: [
        { me: "Le Pont et le Cockpit.", go: "g_pont" },
        { me: "Le Drive et l'Inbox.", go: "g_drive" },
        { me: "Le Manuscrit et le Carnet.", go: "g_ecrire" },
        { me: "La Publication.", go: "publier" },
        { me: "Les pièces pour souffler.", go: "g_souffler" },
        { me: "Les raccourcis.", go: "g_raccourcis" },
      ] },
    g_pont: { expr: "neutre", say: "Le Pont, c'est l'accueil : ce qui t'attend, ce que tu as laissé en route. Le Cockpit, ce sont tes tâches, avec des échéances. Et la Vision, ton cap : ce que tu veux construire, et pourquoi. Quand tu doutes, relis ta Vision.", next: "guide2" },
    g_drive: { expr: "neutre", say: "Le Drive range tes univers, tes œuvres et tes fiches. L'Inbox reçoit tout ce qui arrive en vrac. Rien ne se perd : même supprimé, ça passe d'abord par la corbeille.", next: "guide2" },
    g_ecrire: { expr: "heureuse", say: "Le Manuscrit écrit ton livre ou ton scénario directement à son vrai format, avec ses versions. Le Carnet, c'est pour dessiner, coller, griffonner : des pages comme sur une vraie table. *sourit* Élise a passé des semaines sur le papier aquarelle.", next: "guide2" },
    g_souffler: { expr: "sourire", say: "Le Salon, la Radio, le Cinéma, l'Arcade, Alexandrie : des pièces pour souffler entre deux sessions. Une pause, ce n'est pas du temps perdu. Un moteur qui ne refroidit jamais finit par casser.", next: "guide2" },
    g_raccourcis: { expr: "neutre", say: "Ctrl K (ou Cmd K) ouvre la recherche : un univers, une fiche, une scène, en trois lettres. Le mode Focus éteint tout le reste. Et un appui long sur un élément du menu le range où tu veux.", act: null,
      choices: [{ me: "Ouvre la recherche.", act: "search", go: "emmene" }, { me: "Merci.", go: "guide2" }] },
    guide2: { expr: "sourire", say: ["Une autre pièce ?", "Je continue la visite ?"],
      choices: [
        { me: "Le Pont et le Cockpit.", go: "g_pont" },
        { me: "Le Drive et l'Inbox.", go: "g_drive" },
        { me: "Le Manuscrit et le Carnet.", go: "g_ecrire" },
        { me: "Les pièces pour souffler.", go: "g_souffler" },
        { me: "Les raccourcis.", go: "g_raccourcis" },
        { me: "C'est bon, merci.", go: "menu" },
      ] },

    // conseils
    conseil: { expr: "neutre",
      say: ["Ne corrige pas en écrivant. Écris d'abord, répare ensuite. Moi je fais pareil avec les moteurs.",
        "Un chapitre court publié vaut mieux qu'un chapitre parfait jamais sorti.",
        "Note tes idées dans l'Inbox dès qu'elles arrivent. Une idée, ça s'envole plus vite qu'un boulon en apesanteur.",
        "Fais des pauses. Le mode Focus est là pour ça : vingt-cinq minutes, puis tu respires.",
        "Quand tu bloques, change d'outil. Dessine la scène dans le Carnet, puis reviens l'écrire.",
        "Sauvegarde ta Station une fois par mois. C'est ennuyeux, je sais. Les pannes aussi sont ennuyeuses, mais en pire.",
        "Arrête-toi au milieu d'une phrase que tu sais finir. Demain, tu repartiras sans effort.",
        "Relis à voix haute. Ce qui accroche à l'oreille accroche aussi à l'œil.",
        "Ton premier jet a le droit d'être moche. Le mien, sur un moteur, fume toujours un peu."],
      choices: [{ me: "Un autre !", go: "conseil" }, { me: "Merci, Rei.", go: "menu" }] },

    // elle
    perso: { expr: "heureuse",
      say: ["Avec plaisir ! J'adore quand on vient me voir sans raison.", "Discuter ? Toujours. Les machines, elles, ne répondent jamais."],
      choices: [
        { me: "Tu connais mon pseudo, alors ?", go: "pseudo" },
        { me: "Tu fais quoi quand je ne suis pas là ?", go: "absent" },
        { me: "D'où tu viens, Rei ?", go: "origine" },
        { me: "Et ta sœur, Sayuri ?", go: "soeur" },
        { me: "Parle-moi de l'Équipe.", go: "equipe" },
        { me: "Pourquoi tu te grattes toujours la tête ?", go: "tete" },
      ] },
    pseudo: { expr: "sourire", say: (c) => (c.pseudo ? `Évidemment, ${c.pseudo}. Je connais chaque recoin de ta Station, je ne vais pas oublier le nom du capitaine.` : "Tu n'as pas encore de pseudo ! Mets-en un dans ton profil, que je sache comment t'appeler."), next: "menu" },
    absent: { expr: "rougit", say: "Je repeins des cloisons. Je réorganise tes étagères. Et parfois… je relis tes œuvres. Chut. Ne le dis pas à Inès, elle dirait que ce n'est pas mon rôle.", next: "menu" },
    origine: { expr: "sourire", say: "Des salles des machines du Nexus. On est en 4026, tu sais, et la Station est vieille. J'ai appris à lire dans les manuels de réparation. *rit* Mes premiers romans, c'étaient des schémas de turbines.", next: "origine2" },
    origine2: { expr: "neutre", say: "Je réparais ce que les autres jetaient. Un jour, j'ai réparé la porte d'une Station abandonnée. Il y avait des dessins partout sur les murs. Quelqu'un avait créé tout ça, puis il était parti. Depuis, je garde les Stations allumées. Pour que personne ne parte.",
      choices: [{ me: "C'est pour ça, les clés ?", go: "cles" }, { me: "C'est beau, Rei.", go: "beau" }] },
    cles: { expr: "heureuse", say: "*sort un trousseau énorme* Une clé par Station que j'ai réparée. Celle-ci, avec le ruban rouge, c'est celle de la porte aux dessins. Et celle-là… *te regarde* c'est la tienne.", next: "menu" },
    beau: { expr: "rougit", say: "*détourne les yeux* Arrête, je vais rouiller. Allez, au travail.", next: "menu" },
    soeur: { expr: "rougit", say: "Sayuri… sérieuse comme une alarme incendie. Elle me gronde quand je laisse traîner mes outils. *se gratte la tête* Elle a raison. Je ne lui dirai jamais.", next: "soeur2" },
    soeur2: { expr: "sourire", say: "Mais si quelqu'un touche à ton travail, c'est elle que tu veux à côté de toi. Moi je construis, elle protège. Si tu veux la voir, je t'emmène à son poste.",
      choices: [{ me: "Emmène-moi chez elle.", act: "securite", go: "chezelle" }, { me: "Elle a toujours été comme ça ?", go: "soeur3" }, { me: "Une autre fois.", go: "menu" }] },
    soeur3: { expr: "neutre", say: "Non. Petite, c'est elle qui riait le plus fort. Et puis une amie à elle s'est fait voler ses dessins. Tous. Sayuri a arrêté de rire pendant un an. Quand elle a recommencé, elle portait déjà son armure.", next: "menu" },
    chezelle: { expr: "heureuse", say: "*frappe deux coups* Sayuri ? C'est moi. J'ai de la visite pour toi.", next: "menu" },
    equipe: { expr: "heureuse", say: "Sayuri, ma sœur, garde les portes. Inès veille sur tes œuvres, Élise invente tes outils, Mina fait découvrir les Stations. Et moi, je fais tourner la tienne. On est là pour toi.",
      choices: [{ me: "Et Élise, alors ?", go: "elise" }, { me: "Inès a l'air sévère.", go: "ines" }, { me: "Et Mina ?", go: "mina" }] },
    elise: { expr: "sourire", say: "Élise invente, moi j'installe. Ses plans sont toujours trop compliqués, je râle, elle me fait un thé, et je finis par trouver comment ça rentre. *rit* C'est notre façon de travailler.", next: "menu" },
    ines: { expr: "rougit", say: "Sévère ? Exigeante, elle dirait. Elle m'a appris à lire autre chose que des schémas. Elle me prête des livres, et elle me fait réciter. *chuchote* Je fais semblant d'avoir tout lu.", next: "menu" },
    mina: { expr: "heureuse", say: "Mina ne tient jamais en place. Elle a visité toutes les Stations, et elle me ramène des pièces détachées de partout. La moitié ne sert à rien. Je les garde toutes.", next: "menu" },
    tete: { expr: "rougit", say: "*s'arrête net, la main derrière la tête* …Je ne m'en rends même pas compte. Sayuri dit que je fais ça quand je réfléchis. Ou quand on me fait un compliment. *baisse la main* Voilà. Tu m'as eue.", next: "menu" },

    menu: { expr: "sourire", say: ["Autre chose ?", "Je t'écoute.", "On continue ?"],
      choices: [
        { me: "Qu'est-ce qui m'attend ?", go: "jour" },
        { me: "Emmène-moi quelque part.", go: "ou" },
        { me: "Une idée pour créer ?", go: "defi" },
        { me: "Un conseil ?", go: "conseil" },
        { me: "Explique-moi l'Atelier.", go: "guide" },
        { me: "C'est tout, merci.", go: "fin" },
      ] },
    fin: { expr: "heureuse", say: (c) => [`Bonne création${qui(c)} ! Je suis là si ça coince.`, "Au boulot ! Moi je retourne à mes moteurs.", "*fait un salut avec sa clé à molette* À tout à l'heure."], choices: [{ me: "Rei, attends…", go: "menu" }] },
  },
};
