// La Chronologie de Station Nexus (Tour › Vision › La Chronologie) : les grandes étapes, comme les salles d'un musée.
// Reconstituée avec l'historique du code (876 enregistrements depuis le 16 juillet 2026), le journal des versions et les
// captures de Brichel. Pour ajouter une étape : une entrée de plus, dans l'ordre. Elle est publique (À propos de la Station) et
// dans la tour. Les images vivent sur le serveur (backend/docs_vision/chronologie) ; les affiches d'autres œuvres, les
// photos qui ne sont pas à nous et les visages des membres y sont floutés.
//   date : ce qu'on affiche ; mois : pour la frise (AAAA-MM) ; son : la bande-son de l'époque, si elle a changé ;
//   images : [fichier, légende, "tel" ou "pc"].

// les captures du chapitre X partent avec la version du site (src/assets/chronologie) : pas besoin de mettre à jour le serveur
import cRayonsPc from "@/assets/chronologie/rayons-pc.webp";
import cRayonsTel from "@/assets/chronologie/rayons-tel.webp";
import cEssaiPc from "@/assets/chronologie/essai-pc.webp";
import cUnePc from "@/assets/chronologie/une-pc.webp";
import cRangeesPc from "@/assets/chronologie/rangees-pc.webp";
import cRangeesTel from "@/assets/chronologie/rangees-tel.webp";
import cComposerTel from "@/assets/chronologie/composer-tel.webp";
import cThemeTel from "@/assets/chronologie/theme-tel.webp";

export const CHAPITRES = [
  { k: "origines", c: "#c9b28f", n: "0", t: "Les années de recherche", d: "Avant 2026", x: "Bien avant la Station, des sites, des bibliothèques, des essais ratés. Un seul rêve qui revient : un lieu où l'on entre dans les œuvres." },
  { k: "rouge", c: "#e2453a", n: "I", t: "La première Station", d: "Été – octobre 2026", x: "Un launcher rouge, une lapine guide, et déjà l'idée fixe : qu'on lance une œuvre comme on lance un jeu." },
  { k: "cosmos", c: "#3d7bff", n: "II", t: "Le cosmos", d: "Octobre 2026", x: "La Station quitte l'ère PS2 et part dans l'espace : des thèmes cosmiques, des sons, une carte." },
  { k: "atelier", c: "#e0a86a", n: "III", t: "L'Atelier", d: "Fin octobre – novembre 2026", x: "Derrière la vitrine, un lieu pour créer : le Pont, les univers, Alexandrie." },
  { k: "objets", c: "#c77b4a", n: "IV", t: "Les objets", d: "Novembre 2026", x: "Les œuvres deviennent des choses qu'on prend en main : livres, VHS, cassettes, mondes." },
  { k: "os", c: "#4fc3c0", n: "V", t: "Nexus OS", d: "Fin novembre – début décembre 2026", x: "Chacun compose sa Station. Les thèmes deviennent des mondes, le lapin devient une marque." },
  { k: "shop", c: "#ff5a4e", n: "VI", t: "Le Shop et les artefacts", d: "Décembre 2026", x: "L'extérieur de la Station ouvre ses portes : une boutique d'outils fabriqués à la main." },
  { k: "equipe", c: "#c0392b", n: "VII", t: "L'Équipe et le monde", d: "Décembre 2026", x: "Cinq femmes, un monde qui efface les noms, et des quêtes pour le défendre." },
  { k: "voix", c: "#9b7bff", n: "VIII", t: "La voix et les gardiennes", d: "Mi-décembre 2026", x: "La Station trouve son son, ses façons de circuler, et ses défenses." },
  { k: "atelieros", c: "#6fd3c8", n: "IX", t: "L'Atelier devient Nexus OS", d: "16 – 18 décembre 2026", x: "Plus de mises en page imposées : un bureau vierge, des widgets, un dock et des fenêtres. Chaque créateur fait de son Atelier son propre ordinateur." },
  { k: "accueil", c: "#6b8cff", n: "X", t: "L'accueil qu'on compose", d: "30 – 31 décembre 2026", x: "Les rayons des débuts laissent la place à des rangées. Chaque artiste choisit ce qu'il montre, dans l'ordre qu'il veut." },
];

export const ETAPES = [
  // ---------- 0 · Les années de recherche ----------
  { id: "tengoku-art", ch: "origines", mois: "2024-01", date: "2024", titre: "Tengoku Art, le système de saisons",
    pourquoi: "J'ai toujours eu ce rêve : un lieu où je pourrais immerger les gens dans mes créations. Pendant des années, j'ai fait des sites, des endroits où mettre mes œuvres. Tengoku Art en est un.",
    texte: "Un site Wix sombre, rouge et blanc. Chaque saison explore un univers, et plusieurs artistes y croisent livres, films, musiques, bandes dessinées et tableaux. La saison 1, c'est Born X Burn : un tournoi d'âmes dans le monde astral, et le premier livre, sorti en 2024. Déjà l'envie d'un écosystème où l'on vient « découvrir, collectionner et vivre l'art autrement ».",
    points: ["Des saisons, un univers chacune", "Accueil, créations, boutique", "Born X Burn, le livre"],
    images: [["origine-tengoku-art", "Tengoku Art : la saison 1, Born X Burn", "tel"]] },
  { id: "library", ch: "origines", mois: "2024-06", date: "Avant la Station", titre: "Tengoku Library, mondes, histoires, scènes",
    pourquoi: "Un site vitrine ne suffisait pas : mes univers ont des mondes, des personnages, des scènes, de la musique. Je voulais qu'on puisse s'y perdre, pas seulement les regarder.",
    texte: "Une bibliothèque de mes univers, rangée en Mondes, Histoires et Scènes. Chaque fiche a son pitch, sa vision d'ensemble, ses arcs, ses personnages, son moodboard et sa musique, comme pour Le Monde des Fonctionnaires de la Mort et ses Régulateurs. L'ancêtre des fiches de la Station et de l'Atelier.",
    points: ["Univers, Histoires, Documentaires", "Fiches : pitch, arcs, moodboard, musique"],
    images: [["origine-library", "Tengoku Library : les univers et les histoires", "tel"]] },
  { id: "station-wix", ch: "origines", mois: "2025-06", date: "Avant la Station", titre: "Le premier Station Nexus",
    pourquoi: "J'ai eu plein d'échecs, et j'ai beaucoup appris : sur le code, sur l'expérience des gens, en testant tout et en voyant ce qui ne marchait pas. La Station Nexus d'aujourd'hui est le résultat de ces années de recherche.",
    texte: "Le nom existe déjà : une plateforme en ligne pour faire découvrir les services et les créations d'entrepreneurs, avec une « Station Entrepreneur », une « Station Évènement » et une boutique. L'idée de choisir sa Station est là. Le lieu immersif, pas encore.",
    points: ["« Choisir votre Station »", "Entrepreneurs, évènements, boutique"],
    images: [["origine-station-wix", "Le premier Station Nexus, sur Wix", "tel"]] },
  // ---------- I · La première Station ----------
  { id: "launcher", ch: "rouge", mois: "2026-07", date: "Juillet 2026", titre: "Le launcher rouge",
    pourquoi: "Je voulais un endroit à moi pour toutes mes histoires, au lieu de les éparpiller sur les réseaux. Et je voulais qu'on lance une œuvre comme on lançait un jeu sur nos consoles, avec ce petit frisson d'avant la partie.",
    texte: "Le 16 juillet, le premier enregistrement. La Station est un launcher cinématique de mes créations : des rangées Films, Livres, À venir et Tengoku Dōjō, une croix directionnelle et un bouton OK comme sur une console, et le grand bouton « Lancer ». On parcourt ses œuvres comme une ludothèque, au doigt, à la souris ou au clavier.",
    points: ["Catégories en onglets", "Croix directionnelle", "Compte à rebours de la prochaine sortie"],
    son: "La première bande-son : des musiques arcade, à la façon des menus PlayStation.",
    images: [["rouge-accueil", "L'accueil : USF à la une, la croix et le bouton OK", "tel"], ["rouge-salon", "« Le salon de la Stationexus est ouvert ! »", "tel"]] },
  { id: "bunny", ch: "rouge", mois: "2026-08", date: "Été 2026", titre: "Cosmic Bunny, la première guide",
    pourquoi: "Une Station sans personne dedans, c'est un hall vide. Il fallait quelqu'un pour accueillir, rassurer, montrer le chemin : un guide plutôt qu'une notice.",
    texte: "Une astronaute à oreilles de lapin fait visiter : une visite guidée en quatorze étapes, des conseils dans une bulle (« Conseil suivant »), et le droit de la faire taire (« Je parle trop ? Chut ! »). Elle deviendra la mascotte, puis le logo.",
    points: ["Visite guidée en 14 étapes", "Conseils page par page", "Elle se tait quand on veut"],
    images: [["rouge-visite", "« Coucou toi et bienvenue sur la Stationexus ! »", "tel"], ["rouge-bunny-fiche", "Bunny sur la fiche d'USF : « Accroche ta ceinture »", "tel"]] },
  { id: "fiches", ch: "rouge", mois: "2026-09", date: "Septembre 2026", titre: "Les fiches et la lecture",
    pourquoi: "Lire sur la Station devait être un plaisir, pas une corvée : reprendre où on s'est arrêté, avec la bonne musique, et pouvoir dire ce qu'on a ressenti.",
    texte: "Chaque œuvre a sa fiche : le pitch, « Reprendre » au bon chapitre, une ambiance musicale qui accompagne la lecture, partager, mettre en favori. Les chapitres d'USF s'enchaînent, avec « En cours de lecture » et des commentaires par chapitre.",
    points: ["Reprendre là où on s'est arrêté", "Musique d'ambiance par œuvre", "Commentaires par chapitre"],
    images: [["rouge-fiche", "United Sanctum Force : chapitres, ambiance, favori", "tel"]] },
  { id: "soutien", ch: "rouge", mois: "2026-09", date: "Septembre 2026", titre: "L'abonnement et le soutien",
    pourquoi: "Les artistes ont besoin de vivre de leur art. L'abonnement, c'est un pacte simple : vous soutenez directement mon travail, je crée plus et plus vite.",
    texte: "Le cœur économique arrive : l'Abonnement Nexus et ses trois paliers, Soutien, Mécène et Légende. Le message de soutien s'écrit de ma main, et Bunny explique pourquoi s'abonner aide à sortir de nouvelles œuvres.",
    points: ["Soutien 5 €, Mécène 10 €, Légende 15 €", "Message de soutien modifiable", "Résiliable à tout moment"],
    images: [["rouge-abonnement", "« Station Nexus, c'est mon univers de créations »", "tel"], ["rouge-paliers", "Les trois paliers", "tel"]] },
  { id: "communaute", ch: "rouge", mois: "2026-09", date: "Septembre 2026", titre: "Le Salon, les membres et le planning",
    pourquoi: "Une œuvre vit quand on en parle. Le Salon, les membres et le planning font de la Station un rendez-vous, pas une vitrine qu'on traverse.",
    texte: "La Station devient un lieu où l'on revient : un Salon pour discuter, des messages privés, la page Membres (chaque compte devient un profil, le 24 septembre), et le Planning des sorties, avec l'ajout à son agenda.",
    points: ["Salon et messages privés", "Compte = profil", "Planning avec .ics et Google Agenda"],
    images: [["planning", "Le Planning : « Nous sommes le mercredi 23 septembre »", "tel"], ["membres", "Les Membres (visages floutés)", "tel"], ["menu", "Le menu de la première Station", "tel"]] },
  { id: "bigpicture", ch: "rouge", mois: "2026-10", date: "11 octobre 2026", titre: "Façon Big Picture",
    pourquoi: "Steam Big Picture m'a montré qu'on peut parcourir une bibliothèque comme on entre dans une salle. Je voulais cette sensation de grand écran, même sur téléphone.",
    texte: "L'accueil est refait façon Steam Big Picture, avec un bouton Personnaliser inspiré de Decky. Les épisodes passent en grande affiche avec un menu déroulant, façon plateforme de streaming, et la reprise de lecture se met en avant.",
    points: ["Accueil personnalisable", "Épisodes en grande affiche", "« Reprendre la lecture »"],
    images: [["mono-accueil", "L'accueil en thème monochrome", "tel"], ["episodes-images", "Les épisodes d'USF en grandes images (photos floutées)", "tel"]] },

  // ---------- II · Le cosmos ----------
  { id: "cosmique", ch: "cosmos", mois: "2026-10", date: "23 octobre 2026", titre: "La Station cosmique",
    pourquoi: "La première Station faisait trop « ère PS2 » : basique, old-school. J'ai voulu quelque chose de futuriste, épuré et cinématographique, comme Nier Automata, Stellar Blade ou Starfield, en gardant le 天 comme signature.",
    texte: "Un nouveau visage, futuriste : seize thèmes cosmiques (Abysse, Neptune, Glacier, Singularité, Elysium…, puis Olympe et Aurum), chacun avec sa phrase animée, de nouveaux sons d'interface et des effets sur les cartes. On explore en Rails, en Carte ou en Arcade, avec un journal de bord et une carte d'embarquement.",
    points: ["Seize thèmes cosmiques", "Rails, Carte, Arcade", "Carte d'embarquement du visiteur"],
    son: "La musique devient futuriste : des nappes spatiales, plus d'arcade.",
    images: [["cosmos-rouge", "Les Rails, en thème rouge", "tel"], ["cosmos-bleu", "Journal de bord et carte d'embarquement, en thème bleu (images floutées)", "tel"]] },

  // ---------- III · L'Atelier ----------
  { id: "atelier", ch: "atelier", mois: "2026-10", date: "27 – 29 octobre 2026", titre: "L'Atelier 工房 et le Pont",
    pourquoi: 'Je créais partout à la fois : des notes ici, des bibles là. Il me fallait un cockpit pour mes univers, avant de pouvoir en offrir un aux autres créateurs.',
    texte: "Derrière la Station publique, un cockpit rien qu'à moi. Le Pont de commandement : mes univers, mes notes, le cap du jour, et un briefing du matin préparé par Bunny. Le 29 octobre, mes bibles entrent d'un coup : douze univers, dix-sept œuvres, environ cent quarante fiches.",
    points: ["Pont de commandement", "Univers importés des bibles", "Journal de bord récent"],
    images: [["atelier-pont", "« Bonsoir, Brichel. » Le Pont et le briefing", "tel"], ["atelier-univers", "Univers actifs (images floutées)", "tel"], ["atelier-journal", "Le journal de bord récent", "tel"]] },
  { id: "radio", ch: "atelier", mois: "2026-10", date: "31 octobre 2026", titre: "Radio Nexus et les documents",
    pourquoi: "Créer, c'est aussi écouter. La Radio et les documents mis en page étaient là pour que je n'aie plus besoin de quitter la Station pour travailler.",
    texte: "La Radio Nexus s'installe, et la musique de la Station ne se mélange plus avec elle. Chaque thème a ses sons d'ambiance. Les documents prennent des mises en page façon Gamma, l'éditeur gagne ses outils, et le Salon a son lecteur cinéma.",
    points: ["Radio Nexus", "Sons d'ambiance par thème", "Documents mis en page"],
    images: [["atelier-note", "L'éditeur de notes de l'Atelier", "tel"]] },
  { id: "labo", ch: "atelier", mois: "2026-11", date: "11 novembre 2026", titre: "La direction Laboratoire",
    pourquoi: "La Station était sur la bonne voie mais manquait d'élégance. Le Rhine Lab d'Arknights m'a montré qu'on pouvait être technique et beau à la fois.",
    texte: "Inspiré du Rhine Lab d'Arknights, l'Atelier prend un démarrage d'instrument (« Vérification des accès », « Accès autorisé ») et un Index des archives. Le même jour, la Station se met en règle : mentions légales, conditions, données personnelles.",
    points: ["Thèmes Laboratoire clair et graphite", "Index des archives (Ctrl K)", "Conformité légale"],
    images: [["labo-demarrage", "Le démarrage de l'Atelier : « Vérification des accès »", "pc"]] },
  { id: "alexandrie", ch: "atelier", mois: "2026-11", date: "13 novembre 2026", titre: "Alexandrie",
    pourquoi: "Je veux que la Station nourrisse ceux qui créent. Alexandrie, c'est la bibliothèque que j'aurais voulu avoir : des histoires racontées, pas des résumés.",
    texte: "Une bibliothèque tenue par Nérodus : neuf salles, des volumes reliés de toutes les épaisseurs, des boîtiers VHS usés, des artworks à la place des couvertures. Des livres de lore, d'histoire, de cinéma ou de philosophie, écrits pour être lus comme de vrais livres.",
    points: ["Neuf salles", "Volumes et VHS", "Des livres longs, racontés"],
    images: [["alexandrie", "La bibliothèque : les salles et leurs rayons", "pc"]] },

  // ---------- IV · Les objets ----------
  { id: "objets", ch: "objets", mois: "2026-11", date: "18 novembre 2026", titre: "Les œuvres deviennent des objets",
    pourquoi: "À l'ère de l'IA, tout devient plat et jetable. Je voulais l'inverse : de la texture, du toucher, des objets qu'on a presque envie de sortir de l'écran, comme dans un jazz bar de 2499 à la Cowboy Bebop.",
    texte: "L'Expérience Nexus (核) : sur les rayons, une œuvre de face, les autres en tranche. Livres, VHS, vinyles, cassettes. Lancer une œuvre, c'est sortir l'objet du rayon : il arrive de trois quarts, pivote, puis s'ouvre sur son monde, comme le menu d'un jeu.",
    points: ["Rayons, tranches et objets", "Lancer comme un jeu", "Le monde de chaque œuvre"],
    images: [["experience-nexus", "Les deux expériences au choix : Classique ou Nexus", "pc"]] },
  { id: "mondes", ch: "objets", mois: "2026-11", date: "19 novembre 2026", titre: "Un seul lecteur, des mondes",
    pourquoi: "L'immersion est reine. Un seul beau lecteur pour tout, avec la musique au bon moment, et jamais deux musiques en même temps.",
    texte: "Un seul beau lecteur pour les chapitres, les épisodes et le journal de bord, avec la musique insérée dans le texte. Douze mondes à naviguer, la cassette façon BioShock pour les enregistrements, la vidéothèque VHS, et la passerelle entre l'Atelier et la Station.",
    points: ["Lecteur unique", "Cassettes et VHS", "Atelier ↔ Station"],
    images: [["lecture", "La lecture : un vrai livre, la page qui tourne", "pc"]] },

  // ---------- V · Nexus OS ----------
  { id: "nexusos", ch: "os", mois: "2026-11", date: "25 – 26 novembre 2026", titre: "Nexus OS",
    pourquoi: "Chaque créateur doit pouvoir façonner sa Station comme des Lego, sans dépendre de personne. Nexus OS, c'est la promesse que la Station de demain sera la leur.",
    texte: "Composer sa Station comme des Lego : blocs, décors peints, lumières, fenêtres d'univers. Les portraits de profil arrivent avec leurs crédits, et la Station se met à jour toute seule depuis GitHub. Dans l'Atelier, la Nexus Arcade ouvre avec la Game Boy Advance, puis douze consoles.",
    points: ["L'éditeur de Station", "Portraits et crédits", "Nexus Arcade"],
    images: [["nexus-os", "Nexus OS : les thèmes qu'on compose", "pc"]] },
  { id: "pixel", ch: "os", mois: "2026-12", date: "2 décembre 2026", titre: "Les thèmes pixel et les tableaux",
    pourquoi: "Un thème ne doit pas être une Station repeinte, mais un univers à part entière. Le pixel, les tableaux et la musique d'artistes indépendants donnent à chaque lieu sa propre âme.",
    texte: "Le look change en profondeur : treize thèmes de plus, des tableaux du domaine public, des décors animés en pixel art (mer, neige, nuit, salles de classe), des icônes à choisir. L'Atelier se resserre, de vingt pages à douze, et le Cinéma prend ses quartiers.",
    points: ["Décors animés en pixel art", "Tableaux du domaine public", "Les albums de la Station"],
    son: "La musique passe en albums : des compositeurs d'itch.io (AlkaKrab, Towball…), un album par ambiance, crédités.",
    images: [["accueil-pixel", "La Station en thème pixel « Grand Large » (affiche floutée)", "pc"], ["atelier-pixel", "Le Pont de l'Atelier sous un ciel pixel", "pc"]] },
  { id: "lapin", ch: "os", mois: "2026-12", date: "3 décembre 2026", titre: "Le lapin Stationexus",
    pourquoi: "Station Nexus devait avoir sa propre identité, distincte du Tengoku Dōjō. Cosmic Bunny au pinceau, c'est la mascotte qui devient un visage, et Kusanagi la voix de la marque.",
    texte: "Stationexus a sa marque : Cosmic Bunny au pinceau, la palette officielle (crème, anthracite, une pointe de rouge), le lettrage Kusanagi et cinq écrans de démarrage. La page Vision arrive avec la Boussole : être le Steam de l'art.",
    points: ["Logo au pinceau", "Police Kusanagi", "La Boussole"],
    images: [["marque", "Le logo Stationexus et les humeurs de Bunny", "pc"]] },

  // ---------- VI · Le Shop et les artefacts ----------
  { id: "shop", ch: "shop", mois: "2026-12", date: "6 décembre 2026", titre: "Le Nexus Shop ouvre",
    pourquoi: "Être le Steam de l'art : des outils fabriqués à la main pour aider les artistes à créer et à vivre de leur art. Rien de jetable, rien de gadget.",
    texte: "L'extérieur de la Station : une boutique façon kiosque, avec ses cartouches étiquetées en impression tramée, sa propre musique et Élise au comptoir. Les modules deviennent des artefacts, des outils fabriqués à la main. Le premier : le Carnet.",
    points: ["Cartouches et lots de thèmes", "Artefacts testables pour de vrai", "Le Carnet"],
    images: [["shop", "Le Nexus Shop, Élise et la cartouche Cinéma", "pc"]] },
  { id: "manuscrit", ch: "shop", mois: "2026-12", date: "7 décembre 2026", titre: "Le Manuscrit et le Codex",
    pourquoi: "L'écrit reste au cœur de la Station, j'ai moi-même des livres. Il fallait un vrai bureau d'écrivain, et un objet du futur pour le versant « 2000 ans plus tard ».",
    texte: "Écrire un roman ou un scénario dans la Station : un plan en parties et en scènes, l'immersion, la machine à écrire et son bruit de touches. Et un nouvel objet, le Codex, un livre de verre et de métal, pour le versant « 2000 ans dans le futur ».",
    points: ["Roman, feuilleton, scénario", "Machine à écrire", "Le Codex"],
    images: [["manuscrit", "Le Manuscrit, tel qu'on l'essaie au Nexus Shop", "pc"]] },
  { id: "artefacts", ch: "shop", mois: "2026-12", date: "10 décembre 2026", titre: "Tous les artefacts",
    pourquoi: "Chaque artiste a ses besoins : vendre en convention, faire connaître son travail, montrer ses images. Chacun installe ce qui lui sert, et rien d'autre.",
    texte: "Onze artefacts de plus s'installent : Commandes, Stand, Sorties, Presse, Kit de promotion, Podcasts, Galerie… L'Atelier les range par familles. Les musiciens ont leur album : titres, paroles, crédits, extraits de trente secondes.",
    points: ["Onze artefacts", "Rangés par familles", "L'album des musiciens"],
    images: [["shop-artefacts", "Les artefacts au Shop, rangés par art", "pc"]] },

  // ---------- VII · L'Équipe et le monde ----------
  { id: "equipe", equipe: [["sayuri", "La sécurité et la tour de contrôle", "Parce qu'une Station doit être un bunker."], ["rei", "L'Atelier", "Parce que créer demande des outils qui marchent."], ["elise", "Le Nexus Shop", "Parce que chaque artefact est fabriqué à la main."], ["ines", "La Station et ses œuvres", "Parce qu'une œuvre que personne ne voit n'existe qu'à moitié."], ["mina", "L'accueil et le Marketplace", "Parce qu'il faut quelqu'un pour faire découvrir."]], ch: "equipe", mois: "2026-12", date: "8 décembre 2026", titre: "L'Équipe Nexus arrive",
    pourquoi: "Je voulais remettre de l'humain, sans IA. Cinq personnes, cinq caractères, chacune gardienne d'un lieu. Bunny a ouvert la voie, elles ont pris le relais.",
    texte: "Cinq femmes remplacent Bunny, une par lieu : Sayuri la Sentinelle, Rei à l'Atelier, Élise au Shop, Inès sur la Station, Mina au Marketplace. Elles parlent en visual novel, sans aucune IA. La tour de contrôle ouvre, avec la double clé, le journal et le filigrane.",
    points: ["Cinq voix différentes", "Sans IA", "La tour de contrôle"],
    images: [["tour-equipe", "La tour › Équipe", "pc"], ["tour-accueil", "Sayuri à l'accueil de la tour", "pc"]] },
  { id: "effacement", ch: "equipe", mois: "2026-12", date: "8 – 10 décembre 2026", titre: "Le monde de l'Effacement",
    pourquoi: "Le vrai danger pour les artistes, c'est d'être effacés : oubliés, copiés, noyés dans la masse. Le monde de l'Effacement raconte ce combat, et chaque création devient un acte de résistance.",
    texte: "Elles ont une histoire : un monde où les artistes perdent leur nom. Des secrets qui se débloquent avec le temps, des scènes croisées, des quêtes à accepter, puis les Effaceurs en personne (Nemor, Vesper, Lazare, Silence, Petit-Gris, Blanc-Seing) et l'Ordre du Black Gate. Quand un Effaceur entre, la musique se rembobine à l'envers.",
    points: ["Secrets et scènes croisées", "Trente quêtes", "Les Effaceurs et leurs incursions"],
    images: [["tour-quetes", "Les quêtes, rangées par couleur", "pc"], ["tour-cinematiques", "Les cinématiques, au même endroit", "pc"]] },
  { id: "voyage", ch: "equipe", mois: "2026-12", date: "9 décembre 2026", titre: "Le Voyage entre Stations",
    pourquoi: "Une Station seule finit par s'éteindre. Le Voyage relie les artistes entre eux, pour que le public passe de l'un à l'autre comme on part en vacances.",
    texte: "Un spatioport : les départs sur un tableau à volets, un visa en Codex, l'embarquement avec Mina, l'arrivée choisie par l'hôte. Chaque Station a son adresse, et une seule plateforme les héberge toutes, comme Steam.",
    points: ["Visas et passeport", "Une adresse par Station", "Une plateforme pour toutes"],
    images: [["voyage-pixel", "Le terminal du Voyage, sous un décor pixel", "pc"]] },

  // ---------- VIII · La voix et les gardiennes ----------
  { id: "mondes2", ch: "voix", mois: "2026-12", date: "12 décembre 2026", titre: "Les mondes refaits",
    pourquoi: "Chaque œuvre mérite son monde. Quinze ambiances pour que chacune ait son accueil, sa musique et son ouverture, comme le menu d'un jeu.",
    texte: "Quinze mondes pour les œuvres (Veillée, Manifeste, Fresque, Néon, Cozy, Manoir…), chacun avec son accueil, son menu, ses sons et son ouverture. Sur ordinateur, le menu reste à gauche, comme dans un jeu, jusqu'à l'ultra-wide.",
    points: ["Quinze mondes", "Menu à gauche sur PC", "Éditeur de monde"],
    images: [["monde-oeuvre", "Le monde d'une œuvre : « Choisis ta voie » (affiches floutées)", "pc"]] },
  { id: "candy", ch: "voix", mois: "2026-12", date: "13 décembre 2026", titre: "La Station trouve sa voix",
    pourquoi: "Les sons fabriqués par le code sonnaient faux et agressifs. Une vraie identité sonore, douce et qui élève, c'est ce qui fait qu'on se sent chez soi.",
    texte: "Candy, d'Ocular Sounds, devient l'identité sonore : des accords en do majeur qui s'enchaînent, des jingles au piano, aux cordes, aux cloches. Next Gen UI pour les machines. Les bips fabriqués par le code s'en vont, un par un.",
    points: ["Candy pour l'identité", "Next Gen UI pour l'interface", "Fin des sons synthétisés"],
    images: [["son-candy", "Le son de lancement de chaque œuvre, choisi dans les packs", "pc"]],
    son: "Candy et Next Gen UI : de vrais sons de studio, pensés comme une seule voix." },
  { id: "navigations", ch: "voix", mois: "2026-12", date: "13 – 14 décembre 2026", titre: "Trois façons de circuler",
    pourquoi: "Tout le monde ne travaille pas pareil. Le Hall, le Lanceur et l'Antre laissent chacun choisir sa façon de circuler, sans rien perdre.",
    texte: "L'Atelier se parcourt comme on veut : le Hall, le Lanceur ou l'Antre, en plus du Classique. Un verre réglable façon Apple, trois façons d'ouvrir une appli (page entière, panneau rapide au clic droit, côte à côte en glissant), et des menus qu'on modifie soi-même.",
    points: ["Hall, Lanceur, Antre", "Côte à côte jusqu'à trois", "Verre réglable"],
    images: [["nav-hall", "Le Hall (images floutées)", "pc"], ["nav-lanceur", "Le Lanceur", "pc"], ["nav-antre", "L'Antre", "pc"]] },
  { id: "gardiennes", ch: "voix", mois: "2026-12", date: "14 décembre 2026", titre: "Sayuri garde les portes",
    pourquoi: 'La Station doit être un bunker : personne ne vole une création ici. Mais sans jamais traiter un lecteur comme un suspect. Sayuri ferme la porte aux vraies attaques, et seulement à elles.',
    texte: "Les défenses passent à l'épreuve de vraies attaques. Punk durcit ses énigmes contre les robots, Sayuri ferme d'elle-même devant une vraie attaque et sonne l'alerte rouge, et la question de secours protège chaque compte. Toujours sans IA.",
    points: ["Quarantaine automatique", "Alerte rouge", "Question de secours"],
    images: [["securite", "La page Sécurité de Sayuri", "pc"], ["tour-rapport", "Le rapport, sur téléphone", "tel"]] },

  // ---------- IX · L'Atelier devient Nexus OS ----------
  { id: "atelier-os", ch: "atelieros", mois: "2026-12", date: "16 – 17 décembre 2026", titre: "L'Atelier devient un système",
    pourquoi: "L'Atelier partait sur une mauvaise base : des mises en page imposées, les mêmes pour tout le monde. Un artiste ne travaille pas dans le bureau d'un autre. Je voulais un Atelier pleinement modulaire et personnel, pensé comme un système d'exploitation, entre macOS, Windows et les téléphones, Nothing en tête. Seule l'apparence est un OS : il ne fait tourner que les artefacts de la Station, mais il les fait tourner tous, sans rien perdre.",
    texte: "Une page vierge : le thème ou une image à soi, une plaque de verre, des widgets de toutes tailles (ou aucun), et un dock toujours visible. Chaque artefact devient une appli, avec sa cartouche NX dans « Toutes les applis » et des dossiers en éventail. Les fenêtres s'ouvrent comme sur un ordinateur, se mettent côte à côte, se détachent sur un autre écran ; sur téléphone, elles prennent tout l'écran. Un splash musical, joué avec les instruments Candy, ouvre la session. Le 17 décembre, Nexus OS devient la seule façon de naviguer dans l'Atelier : les Hall, Lanceur et Antre s'effacent.",
    points: ["Bureau vierge et widgets", "Les artefacts deviennent des applis", "Fenêtres et dock"],
    images: [["os-bureau", "Le bureau de Nexus OS : la plaque, les widgets, le dock", "pc"], ["os-fenetres", "Deux applis ouvertes en fenêtres", "pc"], ["os-applis", "Toutes les applis, en cartouches NX", "pc"]] },
  { id: "os-habiter", ch: "atelieros", mois: "2026-12", date: "17 – 18 décembre 2026", titre: "Un bureau qu'on habite",
    pourquoi: "Un ordinateur à soi, ça se règle en le regardant, pas sur des maquettes. Et un lieu de travail doit aussi savoir se taire : ne jamais être illisible, pouvoir devenir calme, laisser respirer.",
    texte: "Chaque widget se décline en plusieurs formes avec son crayon : l'horloge, la radio, la météo, Photo et son diaporama, l'hologramme, les raccourcis. On habille le bureau en direct, le vrai bureau change au-dessus. Le mode Calme fait taire tout ce qui bouge. Rei vit dans le dock et appelle les autres à l'oreillette. La veille efface l'écran tendrement et laisse passer des citations d'artistes. Puis un grand test : dix profils, du créateur pressé au spectateur perdu, sur téléphone, tablette, portable et écran ultra-large.",
    points: ["Widgets à plusieurs formes", "Habiller en direct", "Calme et veille"],
    son: "Les splashs jouent les instruments Candy (piano, cloches, Rhodes) ; plus aucun son fabriqué par le code. Les sons de jeux et les claviers enregistrés restent dans chaque Station.",
    images: [] },
  { id: "os-navigateur", ch: "atelieros", mois: "2026-12", date: "18 décembre 2026", titre: "Le Navigateur et Ma galerie",
    pourquoi: "Créer, c'est aussi chercher : une référence, une vidéo, une image. Je ne voulais plus qu'on quitte son Atelier pour ça, ni qu'on perde ses images d'inspiration dans un dossier.",
    texte: "Nexus Navigateur ouvre Internet dans une fenêtre : onglets, signets, Google, YouTube, Canva, Pinterest. Quand un site refuse de s'ouvrir dans un cadre, il le lit proprement en mode lecture. Ma galerie rassemble ses images, ajoutées par lot, par archive ou depuis SteamGridDB, rangées en collections, et chacune devient un fond d'écran, un diaporama ou un profil tout prêt. Le même jour, Alexandrie accueille des livres-journaux d'artistes du monde entier, de Bashō à Toni Morrison.",
    points: ["Internet dans une fenêtre", "Ma galerie et ses profils", "Les livres-journaux d'Alexandrie"],
    images: [["os-navigateur", "Nexus Navigateur, dans une fenêtre", "pc"]] },

  // ---------- X · L'accueil qu'on compose ----------
  { id: "accueil-rayons", ch: "accueil", mois: "2026-12", date: "30 décembre 2026", titre: "Les rayons ont vieilli",
    pourquoi: "J'ai montré la Station à des gens. Sur téléphone, les rayons passaient. Sur ordinateur, ils faisaient vieillot : figés, et très vides dès qu'il y a peu d'œuvres. Je voulais voir les créations de face, plus modernes, sans perdre le charme des objets.",
    texte: "Jusque-là, chaque genre avait son étagère : une œuvre de face, les autres sur la tranche, et le reste du rayon vide. Le visiteur choisissait entre Rayons, Carte et Vitrine. L'artiste, lui, ne décidait presque rien.",
    points: ["Une étagère par genre", "Une seule œuvre de face", "Du vide sur grand écran"],
    images: [[cRayonsPc, "L'ancien accueil : quatre livres, et le vide à côté (œuvres d'essai)", "pc"], [cRayonsTel, "Le même, sur téléphone", "tel"]] },
  { id: "accueil-essais", ch: "accueil", mois: "2026-12", date: "30 – 31 décembre 2026", titre: "Une Station fictive pour chercher",
    pourquoi: "Je ne voulais pas casser la vraie Station pour chercher. Et je ne voulais pas non plus que la mise en page change toute seule : la main reste à l'artiste.",
    texte: "Tout s'essaie dans la Station d'un artiste inventé, avec soixante œuvres. L'accordéon part, trop compliqué. Les cartes se cherchent en plusieurs dessins : cinq restent, dont le tout premier, celui qu'on a envie de tenir. Les grands chiffres des dernières sorties naissent là. Le rayon d'origine, lui, reste.",
    points: ["Une Station d'essai", "Cinq dessins de cartes", "Le rayon d'origine gardé"],
    images: [[cEssaiPc, "La Station fictive : les dernières sorties en grands chiffres", "pc"]] },
  { id: "accueil-une", ch: "accueil", mois: "2026-12", date: "31 décembre 2026", titre: "La une d'un bord à l'autre",
    pourquoi: "Je voulais qu'on entre dans l'œuvre dès la première seconde, le plus immersif possible.",
    texte: "L'image de l'œuvre prend tout l'écran, sous le menu, sans cadre ni marge. Le titre arrive mot après mot, dans la police de son monde. L'artiste peut y mettre une création ou une annonce.",
    points: ["Toute la largeur de l'écran", "Le titre mot après mot"],
    images: [[cUnePc, "La une, d'un bord à l'autre (œuvre d'essai)", "pc"]] },
  { id: "accueil-composer", ch: "accueil", mois: "2026-12", date: "31 décembre 2026", titre: "Composer mon accueil",
    pourquoi: "Je voulais penser l'accueil par blocs. Un livre mis en vente en grand écran, des films en cartes, mes derniers EP en objets : à chacun de raconter sa Station comme il l'entend.",
    texte: "Sous la une, l'artiste empile ses rangées : il choisit les œuvres, puis cartes ou objets, puis la disposition. Les affiches restent entières, leur titre dessous, jamais dessus. Une seule œuvre peut remplir l'écran. Les objets sont toujours là, les mêmes, dans leur vrai volume.",
    points: ["Des rangées à soi", "Cartes et objets ensemble", "Plus jamais de rayon vide"],
    images: [[cRangeesPc, "Des films en cartes, des livres en objets, sur la même page", "pc"], [cRangeesTel, "Les rangées, sur téléphone", "tel"]] },
  { id: "accueil-deux-menus", ch: "accueil", mois: "2026-12", date: "31 décembre 2026", titre: "Ce que je montre, à quoi ça ressemble",
    pourquoi: "Plus la Station grandit, plus on peut s'y perdre. Il fallait deux portes bien claires, et chaque réglage à un seul endroit.",
    texte: "Composer s'occupe de ce qu'on montre. Le Thème s'occupe de l'apparence : l'éditeur passe de treize onglets à six, avec de grandes images et de grands textes. Changer de thème ne déplace jamais une rangée. Et l'artiste n'a plus qu'un seul bouton sur sa page, « Modifier » : tout le reste est ce que voient ses visiteurs.",
    points: ["Deux menus séparés", "Six onglets au lieu de treize", "Un seul bouton : Modifier"],
    images: [[cComposerTel, "Composer : la disposition d'une rangée", "tel"], [cThemeTel, "Le thème : le dessin des cartes", "tel"]] },
];

// La Chronologie telle que l'admin l'a réécrite (crayon de la page À propos) : textes remplacés, étapes masquées, étapes ajoutées
export function chronoFusion(edits = {}, ajouts = []) {
  const cache = new Set(edits.cache || []);
  const chapitres = CHAPITRES.map((c) => ({ ...c, ...(edits["ch:" + c.k] || {}) }));
  const base = ETAPES.filter((e) => !cache.has(e.id)).map((e) => ({ ...e, ...(edits[e.id] || {}) }));
  const plus = (ajouts || []).filter((a) => a && a.ch && !cache.has(a.id)).map((a) => ({ points: [], ...a, images: a.images || [] }));
  // une étape ajoutée prend place à la fin de son chapitre
  const etapes = chapitres.flatMap((c) => [...base.filter((e) => e.ch === c.k), ...plus.filter((a) => a.ch === c.k)]);
  return { chapitres, etapes };
}
