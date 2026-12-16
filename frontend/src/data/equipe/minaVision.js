// Mina, l'hôtesse du Nexus, sur la page « À propos » (la vision et la chronologie) : elle explique ce qu'est la Station.
// Elle vouvoie toujours, chaleureuse et précise. Sans IA : des répliques écrites.
export const MINA_VISION = {
  id: "mina_vision",
  start: () => "bonjour",
  nodes: {
    bonjour: { expr: "sourire",
      say: ["Bienvenue à bord. Je suis Mina, l'hôtesse du Nexus. Ici, le créateur raconte pourquoi cette Station existe. Je vous fais la visite ?",
        "Bonjour. Vous êtes au bon endroit pour comprendre la Station. Une question, et je vous réponds en deux phrases."],
      next: "menu" },
    menu: { expr: "neutre", say: ["Par où commençons-nous ?", "Je vous écoute."],
      choices: [
        { me: "C'est quoi, une Station ?", go: "station" },
        { me: "Pourquoi pas un réseau social de plus ?", go: "reseau" },
        { me: "Et pour les artistes, l'argent ?", go: "argent" },
        { me: "Il y a de l'IA, ici ?", go: "ia" },
        { me: "Et demain, ça devient quoi ?", go: "demain" },
        { me: "Comment c'est né ?", go: "chrono" },
        { me: "Je lis tranquillement.", go: "fin" },
      ] },
    station: { expr: "heureuse", say: "Un lieu à soi, entièrement dédié à un univers. Pas une page de profil, pas un Linktree plus joli : des œuvres qu'on prend en main comme des objets, un monde pour chacune, et un créateur qu'on peut soutenir directement.", next: "station2" },
    station2: { expr: "sourire", say: "Imaginez Steam, mais pour l'art. Chaque artiste a sa Station, et un jour, toutes les Stations se visiteront les unes les autres. Je serai à l'accueil.", next: "menu" },
    reseau: { expr: "serieuse", say: "Parce qu'un fil qui défile ne garde rien. Ici, on vient voir une œuvre, on s'assoit, on écoute la musique de son monde, et on revient. Une Station se visite, elle ne se scrolle pas.", next: "menu" },
    argent: { expr: "neutre", say: "Les artistes vendent leurs œuvres et reçoivent des soutiens, directement. La Station prend une petite part pour vivre, et rien d'autre. Ce qu'un artiste crée reste à lui, avec son nom dessus. Toujours.", next: "menu" },
    ia: { expr: "serieuse", say: "Non. Ni pour vous parler, ni pour vous protéger, ni dans les outils des artistes. Nous sommes des répliques écrites à la main, et les défenses de Sayuri sont des règles. Ici, une œuvre garde le nom de celle ou celui qui l'a faite.", next: "menu" },
    demain: { expr: "heureuse", say: "Des Stations pour des milliers d'artistes, qu'on visitera les unes après les autres. D'abord les artistes des conventions, puis un grand hall pour tout découvrir. *Elle baisse la voix.* Le reste, je n'ai pas le droit de le dire.", next: "menu" },
    chrono: { expr: "heureuse", say: "Tout est dans « La chronologie », l'onglet juste à côté de la vision. Des années de sites d'abord, puis une Station rouge en juillet, le cosmos, l'Atelier, les objets, le Shop… et nous. *Elle sourit.* Prenez votre temps, c'est un musée.", next: "menu" },
    fin: { expr: "sourire", say: ["Avec plaisir. Je reste à l'accueil si vous avez besoin.", "Très bien. Bonne lecture."], choices: [{ me: "Une question, finalement…", go: "menu" }] },
  },
};
