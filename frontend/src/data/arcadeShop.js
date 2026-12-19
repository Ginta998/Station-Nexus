// Le Shop de l'Arcade : ce qui s'y trouve légalement, en plus du catalogue libre.
// - PEPITES : des homebrews gratuits reconnus, cherchés par leur titre dans le catalogue libre (Homebrew Hub) ;
//   seuls ceux qui y sont vraiment apparaissent, et ils s'installent en un clic.
// - SOURCE : des jeux gratuits que leurs créateurs distribuent eux-mêmes (on va les prendre chez eux, puis « Mes fichiers »).
// - BOUTIQUES : là où l'on achète des jeux rétro neufs AVEC leur fichier (ROM vendue par le créateur ou son éditeur).
// Les liens « chez le créateur » passent par la recherche d'itch.io : jamais d'adresse inventée.
export const PEPITES = ["Tobu Tobu Girl", "Tobu Tobu Girl Deluxe", "Deadeus", "Libbet and the Magic Floor", "Porklike", "µCity", "Shock Lobster", "Gelatinous: Humanity Lost", "Dangan GB", "Black Castle", "Varooom 3D", "Blastah", "Feline", "Spacegulls", "Böbl", "Super JetPak DX", "Geometrix", "Adjustris", "Into the Blue", "Tuff", "Quartet", "Pocket Pom", "Cavern", "Infinity", "Kudzu", "Rocket Man", "Sushi Nights", "Yars Revenge", "Galactic Wars", "Mona and the Witch's Hat", "Dino's Offline Adventure", "Gravity Hook"];

const itch = (q) => `https://itch.io/search?q=${encodeURIComponent(q)}`;
export const SOURCE = [
  { title: "µCity Advance", by: "skylyrac", platform: "gba", note: "Bâtir une ville, sur GBA", url: itch("µCity Advance") },
  { title: "Skyland", by: "evanbowman", platform: "gba", note: "Stratégie en temps réel", url: itch("Skyland GBA evanbowman") },
  { title: "Minicraft for GBA", by: "Vulcalien", platform: "gba", note: "Survie, en pixels", url: itch("Minicraft for GBA") },
  { title: "Goodboy Galaxy (démo)", by: "Goodboy Galaxy", platform: "gba", note: "Exploration et plateformes", url: itch("Goodboy Galaxy demo") },
  { title: "Spacegulls", by: "Morphcat Games", platform: "nes", note: "Plateformes à deux, fichier inclus", url: itch("Spacegulls Morphcat") },
  { title: "Tobu Tobu Girl Deluxe", by: "Tangram Games", platform: "gbc", note: "Plateformes d'arcade, en couleur", url: itch("Tobu Tobu Girl Deluxe") },
  { title: "Deadeus", by: "IZMA", platform: "gb", note: "Horreur, sur Game Boy", url: itch("Deadeus IZMA") },
];

export const BOUTIQUES = [
  { title: "itch.io · Game Boy", note: "Des centaines de jeux Game Boy neufs, beaucoup gratuits, le fichier en téléchargement", url: "https://itch.io/games/tag-gameboy-rom", platform: "gb" },
  { title: "itch.io · Game Boy Advance", note: "Les créations GBA d'aujourd'hui", url: "https://itch.io/games/tag-gameboy-advance/tag-homebrew", platform: "gba" },
  { title: "itch.io · NES", note: "Jeux NES neufs ; certains vendus avec leur ROM", url: "https://itch.io/games/tag-nes/tag-homebrew", platform: "nes" },
  { title: "Incube8 Games", note: "Éditions numériques : le fichier du jeu, vendu par l'éditeur", url: "https://incube8games.com/collections/digital-editions", platform: "gbc" },
  { title: "Mega Cat Studios", note: "Éditeur de jeux rétro neufs ; ROM sur demande pour certains", url: "https://megacatstudios.com", platform: "nes" },
];
