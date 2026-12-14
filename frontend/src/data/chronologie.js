// La Chronologie de Station Nexus (Tour › Vision › La Chronologie) : les grandes étapes, comme les salles d'un musée.
// Reconstituée avec l'historique du code (876 enregistrements depuis le 16 juillet 2026), le journal des versions et les
// captures de Brichel. Pour ajouter une étape : une entrée de plus, dans l'ordre. Elle est publique (À propos de la Station) et
// dans la tour. Les images vivent sur le serveur (backend/docs_vision/chronologie) ; les affiches d'autres œuvres, les
// photos qui ne sont pas à nous et les visages des membres y sont floutés.
//   date : ce qu'on affiche ; mois : pour la frise (AAAA-MM) ; son : la bande-son de l'époque, si elle a changé ;
//   images : [fichier, légende, "tel" ou "pc"].

export const CHAPITRES = [
  { k: "rouge", c: "#e2453a", n: "I", t: "La première Station", d: "Été – octobre 2026", x: "Un launcher rouge, une lapine guide, et déjà l'idée fixe : qu'on lance une œuvre comme on lance un jeu." },
  { k: "cosmos", c: "#3d7bff", n: "II", t: "Le cosmos", d: "Octobre 2026", x: "La Station quitte l'ère PS2 et part dans l'espace : des thèmes cosmiques, des sons, une carte." },
  { k: "atelier", c: "#e0a86a", n: "III", t: "L'Atelier", d: "Fin octobre – novembre 2026", x: "Derrière la vitrine, un lieu pour créer : le Pont, les univers, Alexandrie." },
  { k: "objets", c: "#c77b4a", n: "IV", t: "Les objets", d: "Novembre 2026", x: "Les œuvres deviennent des choses qu'on prend en main : livres, VHS, cassettes, mondes." },
  { k: "os", c: "#4fc3c0", n: "V", t: "Nexus OS", d: "Fin novembre – début décembre 2026", x: "Chacun compose sa Station. Les thèmes deviennent des mondes, le lapin devient une marque." },
  { k: "shop", c: "#ff5a4e", n: "VI", t: "Le Shop et les artefacts", d: "Décembre 2026", x: "L'extérieur de la Station ouvre ses portes : une boutique d'outils fabriqués à la main." },
  { k: "equipe", c: "#c0392b", n: "VII", t: "L'Équipe et le monde", d: "Décembre 2026", x: "Cinq femmes, un monde qui efface les noms, et des quêtes pour le défendre." },
  { k: "voix", c: "#9b7bff", n: "VIII", t: "La voix et les gardiennes", d: "Mi-décembre 2026", x: "La Station trouve son son, ses façons de circuler, et ses défenses." },
];

export const ETAPES = [
  // ---------- I · La première Station ----------
  { id: "launcher", ch: "rouge", mois: "2026-07", date: "Juillet 2026", titre: "Le launcher rouge",
    texte: "Le 16 juillet, le premier enregistrement. La Station est un launcher cinématique de mes créations : des rangées Films, Livres, À venir et Tengoku Dōjō, une croix directionnelle et un bouton OK comme sur une console, et le grand bouton « Lancer ». On parcourt ses œuvres comme une ludothèque, au doigt, à la souris ou au clavier.",
    points: ["Catégories en onglets", "Croix directionnelle", "Compte à rebours de la prochaine sortie"],
    son: "La première bande-son : des musiques arcade, à la façon des menus PlayStation.",
    images: [["rouge-accueil", "L'accueil : USF à la une, la croix et le bouton OK", "tel"], ["rouge-salon", "« Le salon de la Stationexus est ouvert ! »", "tel"]] },
  { id: "bunny", ch: "rouge", mois: "2026-08", date: "Été 2026", titre: "Cosmic Bunny, la première guide",
    texte: "Une astronaute à oreilles de lapin fait visiter : une visite guidée en quatorze étapes, des conseils dans une bulle (« Conseil suivant »), et le droit de la faire taire (« Je parle trop ? Chut ! »). Elle deviendra la mascotte, puis le logo.",
    points: ["Visite guidée en 14 étapes", "Conseils page par page", "Elle se tait quand on veut"],
    images: [["rouge-visite", "« Coucou toi et bienvenue sur la Stationexus ! »", "tel"], ["rouge-bunny-fiche", "Bunny sur la fiche d'USF : « Accroche ta ceinture »", "tel"]] },
  { id: "fiches", ch: "rouge", mois: "2026-09", date: "Septembre 2026", titre: "Les fiches et la lecture",
    texte: "Chaque œuvre a sa fiche : le pitch, « Reprendre » au bon chapitre, une ambiance musicale qui accompagne la lecture, partager, mettre en favori. Les chapitres d'USF s'enchaînent, avec « En cours de lecture » et des commentaires par chapitre.",
    points: ["Reprendre là où on s'est arrêté", "Musique d'ambiance par œuvre", "Commentaires par chapitre"],
    images: [["rouge-fiche", "United Sanctum Force : chapitres, ambiance, favori", "tel"]] },
  { id: "soutien", ch: "rouge", mois: "2026-09", date: "Septembre 2026", titre: "L'abonnement et le soutien",
    texte: "Le cœur économique arrive : l'Abonnement Nexus et ses trois paliers, Soutien, Mécène et Légende. Le message de soutien s'écrit de ma main, et Bunny explique pourquoi s'abonner aide à sortir de nouvelles œuvres.",
    points: ["Soutien 5 €, Mécène 10 €, Légende 15 €", "Message de soutien modifiable", "Résiliable à tout moment"],
    images: [["rouge-abonnement", "« Station Nexus, c'est mon univers de créations »", "tel"], ["rouge-paliers", "Les trois paliers", "tel"]] },
  { id: "communaute", ch: "rouge", mois: "2026-09", date: "Septembre 2026", titre: "Le Salon, les membres et le planning",
    texte: "La Station devient un lieu où l'on revient : un Salon pour discuter, des messages privés, la page Membres (chaque compte devient un profil, le 24 septembre), et le Planning des sorties, avec l'ajout à son agenda.",
    points: ["Salon et messages privés", "Compte = profil", "Planning avec .ics et Google Agenda"],
    images: [["planning", "Le Planning : « Nous sommes le mercredi 23 septembre »", "tel"], ["membres", "Les Membres (visages floutés)", "tel"], ["menu", "Le menu de la première Station", "tel"]] },
  { id: "bigpicture", ch: "rouge", mois: "2026-10", date: "11 octobre 2026", titre: "Façon Big Picture",
    texte: "L'accueil est refait façon Steam Big Picture, avec un bouton Personnaliser inspiré de Decky. Les épisodes passent en grande affiche avec un menu déroulant, façon plateforme de streaming, et la reprise de lecture se met en avant.",
    points: ["Accueil personnalisable", "Épisodes en grande affiche", "« Reprendre la lecture »"],
    images: [["mono-accueil", "L'accueil en thème monochrome", "tel"], ["episodes-images", "Les épisodes d'USF en grandes images (photos floutées)", "tel"]] },

  // ---------- II · Le cosmos ----------
  { id: "cosmique", ch: "cosmos", mois: "2026-10", date: "23 octobre 2026", titre: "La Station cosmique",
    texte: "Un nouveau visage, futuriste : seize thèmes cosmiques (Abysse, Neptune, Glacier, Singularité, Elysium…, puis Olympe et Aurum), chacun avec sa phrase animée, de nouveaux sons d'interface et des effets sur les cartes. On explore en Rails, en Carte ou en Arcade, avec un journal de bord et une carte d'embarquement.",
    points: ["Seize thèmes cosmiques", "Rails, Carte, Arcade", "Carte d'embarquement du visiteur"],
    son: "La musique devient futuriste : des nappes spatiales, plus d'arcade.",
    images: [["cosmos-rouge", "Les Rails, en thème rouge", "tel"], ["cosmos-bleu", "Journal de bord et carte d'embarquement, en thème bleu (images floutées)", "tel"]] },

  // ---------- III · L'Atelier ----------
  { id: "atelier", ch: "atelier", mois: "2026-10", date: "27 – 29 octobre 2026", titre: "L'Atelier 工房 et le Pont",
    texte: "Derrière la Station publique, un cockpit rien qu'à moi. Le Pont de commandement : mes univers, mes notes, le cap du jour, et un briefing du matin préparé par Bunny. Le 29 octobre, mes bibles entrent d'un coup : douze univers, dix-sept œuvres, environ cent quarante fiches.",
    points: ["Pont de commandement", "Univers importés des bibles", "Journal de bord récent"],
    images: [["atelier-pont", "« Bonsoir, Brichel. » Le Pont et le briefing", "tel"], ["atelier-univers", "Univers actifs (images floutées)", "tel"], ["atelier-journal", "Le journal de bord récent", "tel"]] },
  { id: "radio", ch: "atelier", mois: "2026-10", date: "31 octobre 2026", titre: "Radio Nexus et les documents",
    texte: "La Radio Nexus s'installe, et la musique de la Station ne se mélange plus avec elle. Chaque thème a ses sons d'ambiance. Les documents prennent des mises en page façon Gamma, l'éditeur gagne ses outils, et le Salon a son lecteur cinéma.",
    points: ["Radio Nexus", "Sons d'ambiance par thème", "Documents mis en page"],
    images: [["atelier-note", "L'éditeur de notes de l'Atelier", "tel"]] },
  { id: "labo", ch: "atelier", mois: "2026-11", date: "11 novembre 2026", titre: "La direction Laboratoire",
    texte: "Inspiré du Rhine Lab d'Arknights, l'Atelier prend un démarrage d'instrument (« Vérification des accès », « Accès autorisé ») et un Index des archives. Le même jour, la Station se met en règle : mentions légales, conditions, données personnelles.",
    points: ["Thèmes Laboratoire clair et graphite", "Index des archives (Ctrl K)", "Conformité légale"] },
  { id: "alexandrie", ch: "atelier", mois: "2026-11", date: "13 novembre 2026", titre: "Alexandrie",
    texte: "Une bibliothèque tenue par Nérodus : neuf salles, des volumes reliés de toutes les épaisseurs, des boîtiers VHS usés, des artworks à la place des couvertures. Des livres de lore, d'histoire, de cinéma ou de philosophie, écrits pour être lus comme de vrais livres.",
    points: ["Neuf salles", "Volumes et VHS", "Des livres longs, racontés"] },

  // ---------- IV · Les objets ----------
  { id: "objets", ch: "objets", mois: "2026-11", date: "18 novembre 2026", titre: "Les œuvres deviennent des objets",
    texte: "L'Expérience Nexus (核) : sur les rayons, une œuvre de face, les autres en tranche. Livres, VHS, vinyles, cassettes. Lancer une œuvre, c'est sortir l'objet du rayon : il arrive de trois quarts, pivote, puis s'ouvre sur son monde, comme le menu d'un jeu.",
    points: ["Rayons, tranches et objets", "Lancer comme un jeu", "Le monde de chaque œuvre"] },
  { id: "mondes", ch: "objets", mois: "2026-11", date: "19 novembre 2026", titre: "Un seul lecteur, des mondes",
    texte: "Un seul beau lecteur pour les chapitres, les épisodes et le journal de bord, avec la musique insérée dans le texte. Douze mondes à naviguer, la cassette façon BioShock pour les enregistrements, la vidéothèque VHS, et la passerelle entre l'Atelier et la Station.",
    points: ["Lecteur unique", "Cassettes et VHS", "Atelier ↔ Station"] },

  // ---------- V · Nexus OS ----------
  { id: "nexusos", ch: "os", mois: "2026-11", date: "25 – 26 novembre 2026", titre: "Nexus OS",
    texte: "Composer sa Station comme des Lego : blocs, décors peints, lumières, fenêtres d'univers. Les portraits de profil arrivent avec leurs crédits, et la Station se met à jour toute seule depuis GitHub. Dans l'Atelier, la Nexus Arcade ouvre avec la Game Boy Advance, puis douze consoles.",
    points: ["L'éditeur de Station", "Portraits et crédits", "Nexus Arcade"] },
  { id: "pixel", ch: "os", mois: "2026-12", date: "2 décembre 2026", titre: "Les thèmes pixel et les tableaux",
    texte: "Le look change en profondeur : treize thèmes de plus, des tableaux du domaine public, des décors animés en pixel art (mer, neige, nuit, salles de classe), des icônes à choisir. L'Atelier se resserre, de vingt pages à douze, et le Cinéma prend ses quartiers.",
    points: ["Décors animés en pixel art", "Tableaux du domaine public", "Les albums de la Station"],
    son: "La musique passe en albums : des compositeurs d'itch.io (AlkaKrab, Towball…), un album par ambiance, crédités.",
    images: [["accueil-pixel", "La Station en thème pixel « Grand Large » (affiche floutée)", "pc"], ["atelier-pixel", "Le Pont de l'Atelier sous un ciel pixel", "pc"]] },
  { id: "lapin", ch: "os", mois: "2026-12", date: "3 décembre 2026", titre: "Le lapin Stationexus",
    texte: "Stationexus a sa marque : Cosmic Bunny au pinceau, la palette officielle (crème, anthracite, une pointe de rouge), le lettrage Kusanagi et cinq écrans de démarrage. La page Vision arrive avec la Boussole : être le Steam de l'art.",
    points: ["Logo au pinceau", "Police Kusanagi", "La Boussole"] },

  // ---------- VI · Le Shop et les artefacts ----------
  { id: "shop", ch: "shop", mois: "2026-12", date: "6 décembre 2026", titre: "Le Nexus Shop ouvre",
    texte: "L'extérieur de la Station : une boutique façon kiosque, avec ses cartouches étiquetées en impression tramée, sa propre musique et Élise au comptoir. Les modules deviennent des artefacts, des outils fabriqués à la main. Le premier : le Carnet.",
    points: ["Cartouches et lots de thèmes", "Artefacts testables pour de vrai", "Le Carnet"],
    images: [["shop", "Le Nexus Shop, Élise et la cartouche Cinéma", "pc"]] },
  { id: "manuscrit", ch: "shop", mois: "2026-12", date: "7 décembre 2026", titre: "Le Manuscrit et le Codex",
    texte: "Écrire un roman ou un scénario dans la Station : un plan en parties et en scènes, l'immersion, la machine à écrire et son bruit de touches. Et un nouvel objet, le Codex, un livre de verre et de métal, pour le versant « 2000 ans dans le futur ».",
    points: ["Roman, feuilleton, scénario", "Machine à écrire", "Le Codex"] },
  { id: "artefacts", ch: "shop", mois: "2026-12", date: "10 décembre 2026", titre: "Tous les artefacts",
    texte: "Onze artefacts de plus s'installent : Commandes, Stand, Sorties, Presse, Kit de promotion, Podcasts, Galerie… L'Atelier les range par familles. Les musiciens ont leur album : titres, paroles, crédits, extraits de trente secondes.",
    points: ["Onze artefacts", "Rangés par familles", "L'album des musiciens"] },

  // ---------- VII · L'Équipe et le monde ----------
  { id: "equipe", ch: "equipe", mois: "2026-12", date: "8 décembre 2026", titre: "L'Équipe Nexus arrive",
    texte: "Cinq femmes remplacent Bunny, une par lieu : Sayuri la Sentinelle, Rei à l'Atelier, Élise au Shop, Inès sur la Station, Mina au Marketplace. Elles parlent en visual novel, sans aucune IA. La tour de contrôle ouvre, avec la double clé, le journal et le filigrane.",
    points: ["Cinq voix différentes", "Sans IA", "La tour de contrôle"],
    images: [["tour-equipe", "La tour › Équipe", "pc"], ["tour-accueil", "Sayuri à l'accueil de la tour", "pc"]] },
  { id: "effacement", ch: "equipe", mois: "2026-12", date: "8 – 10 décembre 2026", titre: "Le monde de l'Effacement",
    texte: "Elles ont une histoire : un monde où les artistes perdent leur nom. Des secrets qui se débloquent avec le temps, des scènes croisées, des quêtes à accepter, puis les Effaceurs en personne (Nemor, Vesper, Lazare, Silence, Petit-Gris, Blanc-Seing) et l'Ordre du Black Gate. Quand un Effaceur entre, la musique se rembobine à l'envers.",
    points: ["Secrets et scènes croisées", "Trente quêtes", "Les Effaceurs et leurs incursions"],
    images: [["tour-quetes", "Les quêtes, rangées par couleur", "pc"], ["tour-cinematiques", "Les cinématiques, au même endroit", "pc"]] },
  { id: "voyage", ch: "equipe", mois: "2026-12", date: "9 décembre 2026", titre: "Le Voyage entre Stations",
    texte: "Un spatioport : les départs sur un tableau à volets, un visa en Codex, l'embarquement avec Mina, l'arrivée choisie par l'hôte. Chaque Station a son adresse, et une seule plateforme les héberge toutes, comme Steam.",
    points: ["Visas et passeport", "Une adresse par Station", "Une plateforme pour toutes"],
    images: [["voyage-pixel", "Le terminal du Voyage, sous un décor pixel", "pc"]] },

  // ---------- VIII · La voix et les gardiennes ----------
  { id: "mondes2", ch: "voix", mois: "2026-12", date: "12 décembre 2026", titre: "Les mondes refaits",
    texte: "Quinze mondes pour les œuvres (Veillée, Manifeste, Fresque, Néon, Cozy, Manoir…), chacun avec son accueil, son menu, ses sons et son ouverture. Sur ordinateur, le menu reste à gauche, comme dans un jeu, jusqu'à l'ultra-wide.",
    points: ["Quinze mondes", "Menu à gauche sur PC", "Éditeur de monde"] },
  { id: "candy", ch: "voix", mois: "2026-12", date: "13 décembre 2026", titre: "La Station trouve sa voix",
    texte: "Candy, d'Ocular Sounds, devient l'identité sonore : des accords en do majeur qui s'enchaînent, des jingles au piano, aux cordes, aux cloches. Next Gen UI pour les machines. Les bips fabriqués par le code s'en vont, un par un.",
    points: ["Candy pour l'identité", "Next Gen UI pour l'interface", "Fin des sons synthétisés"],
    son: "Candy et Next Gen UI : de vrais sons de studio, pensés comme une seule voix." },
  { id: "navigations", ch: "voix", mois: "2026-12", date: "13 – 14 décembre 2026", titre: "Trois façons de circuler",
    texte: "L'Atelier se parcourt comme on veut : le Hall, le Lanceur ou l'Antre, en plus du Classique. Un verre réglable façon Apple, trois façons d'ouvrir une appli (page entière, panneau rapide au clic droit, côte à côte en glissant), et des menus qu'on modifie soi-même.",
    points: ["Hall, Lanceur, Antre", "Côte à côte jusqu'à trois", "Verre réglable"],
    images: [["nav-hall", "Le Hall (images floutées)", "pc"], ["nav-lanceur", "Le Lanceur", "pc"], ["nav-antre", "L'Antre", "pc"]] },
  { id: "gardiennes", ch: "voix", mois: "2026-12", date: "14 décembre 2026", titre: "Sayuri garde les portes",
    texte: "Les défenses passent à l'épreuve de vraies attaques. Punk durcit ses énigmes contre les robots, Sayuri ferme d'elle-même devant une vraie attaque et sonne l'alerte rouge, et la question de secours protège chaque compte. Toujours sans IA.",
    points: ["Quarantaine automatique", "Alerte rouge", "Question de secours"],
    images: [["securite", "La page Sécurité de Sayuri", "pc"], ["tour-rapport", "Le rapport, sur téléphone", "tel"]] },
];
