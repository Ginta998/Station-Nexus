import { useSyncExternalStore } from "react";
import { api } from "@/lib/api";
import { THEMES } from "@/lib/themes";
import { decorOf } from "@/lib/decors";

// Bibliothèques de l'Atelier de thèmes
export const FONTS = ["Space Grotesk", "Orbitron", "Rajdhani", "Audiowide", "Exo 2", "Oxanium", "Chakra Petch", "Syncopate", "Michroma", "Unbounded", "Sora", "Outfit", "Manrope", "Cinzel", "Cormorant Garamond", "Playfair Display", "Marcellus", "DM Serif Display", "Shippori Mincho", "Noto Serif JP", "Zen Kaku Gothic New", "Bebas Neue", "Anton", "Righteous", "Monoton", "Major Mono Display", "IBM Plex Mono", "JetBrains Mono", "VT323", "Press Start 2P",
  "Syne", "Lexend", "Teko", "Jura", "Aldrich", "Electrolize", "Quantico", "Zen Dots", "Turret Road", "Share Tech Mono", "Nova Mono", "Bungee", "Staatliches",
  "Fraunces", "Spectral", "EB Garamond", "IM Fell English", "Bodoni Moda", "Cormorant", "Forum", "Italiana", "Gloock",
  "Dela Gothic One", "Yuji Syuku", "RocknRoll One", "Reggae One", "Hina Mincho", "Caveat", "Fredoka"];
export const FX = [["stars", "Étoiles"], ["particles", "Particules"], ["snow", "Neige"], ["rain", "Pluie"], ["petals", "Pétales"], ["embers", "Braises"], ["fireflies", "Lucioles"], ["fog", "Brouillard"]];
// Curseurs personnalisés d'un thème (les formes custom prennent la couleur d'accent au runtime).
export const CURSORS = [["default", "Système"], ["crosshair", "Viseur"], ["glow", "Halo"], ["ring", "Anneau"], ["dot", "Point"], ["etoile", "Étoile"], ["cozy", "Main douce (Cozy)"]];
export const KEY_SOUNDS = [["none", "Aucun"], ["lavender", "Lavender (enregistré)"], ["cozy-candy", "Cozy Candy (enregistré)"], ["mecanique", "Clavier mécanique"], ["machine", "Machine à écrire"], ["bulle", "Bulle"], ["cristal", "Cristal"], ["laser", "Laser"], ["doux", "Feutré"], ["8bit", "Rétro 8-bit"], ["goutte", "Goutte d'eau"]];
// Habillages : la matière de toute la Station d'un coup (panneaux des pages, barre de menu, fenêtres, curseur).
// Indépendants du thème : n'importe quel thème peut porter Cozy, Holo ou Musée.
export const HABILLAGES = [
  { key: "", label: "Selon le thème", hint: "Chaque réglage reste tel que le thème le définit" },
  { key: "nexus", label: "Classique Nexus", hint: "Le look d'origine de la Station : panneaux nets, aucune matière ajoutée", set: { pages: { panneaux: "" }, menu: { mat: "" }, fenetres: { mat: "" }, cursor: "default" } },
  { key: "cozy", label: "Cozy", hint: "Cadres de bois, carnet à spirale, petite main", set: { pages: { panneaux: "cozy" }, menu: { mat: "cozy" }, fenetres: { mat: "papier" }, cursor: "cozy" } },
  { key: "holo", label: "Holo", hint: "Cartes holographiques, barre lumineuse", set: { pages: { panneaux: "holo" }, menu: { mat: "holo" }, fenetres: { mat: "techno" }, cursor: "glow" } },
  { key: "musee", label: "Musée", hint: "Or martelé, moulures, velours", set: { pages: { panneaux: "musee" }, menu: { mat: "musee" }, fenetres: { mat: "plein" }, cursor: "default" } },
  { key: "papier", label: "Papier", hint: "Feuilles crème, grain d'imprimerie", set: { pages: { panneaux: "papier" }, menu: { mat: "papier" }, fenetres: { mat: "papier" } } },
  { key: "verre", label: "Verre", hint: "Verre dépoli, transparences", set: { pages: { panneaux: "verre" }, menu: { mat: "verre" }, fenetres: { mat: "verre" } } },
  { key: "grimoire", label: "Grimoire", hint: "Cuir cousu, coins de laiton, parchemin", set: { pages: { panneaux: "grimoire" }, menu: { mat: "grimoire" }, fenetres: { mat: "papier" }, cursor: "default" } },
  { key: "borne", label: "Borne d'arcade", hint: "Cadres de jeu, hachures jaunes, écran CRT", set: { pages: { panneaux: "borne" }, menu: { mat: "borne" }, fenetres: { mat: "plein" }, cursor: "default" } },
  { key: "washi", label: "Washi", hint: "Papier japonais, bords déchirés, sceau rouge", set: { pages: { panneaux: "washi" }, menu: { mat: "washi" }, fenetres: { mat: "papier" }, cursor: "default" } },
  { key: "terminal", label: "Terminal", hint: "Phosphore vert, cadres ASCII, balayage", set: { pages: { panneaux: "terminal" }, menu: { mat: "terminal" }, fenetres: { mat: "plein" }, cursor: "default" } },
  { key: "relief", label: "Relief", hint: "Interface douce en relief : surfaces modelées par la lumière, sans un seul trait", set: { pages: { panneaux: "relief" }, menu: { mat: "verre" }, fenetres: { mat: "verre" }, cursor: "default" } },
  { key: "artiste", label: "Atelier d'artiste", hint: "Bois veiné, laiton, toile de lin", set: { pages: { panneaux: "artiste" }, menu: { mat: "artiste" }, fenetres: { mat: "papier" }, cursor: "default" } },
  { key: "gothique", label: "Gothique", hint: "Laque noire, filets d'argent, capitales gravées", set: { pages: { panneaux: "gothique" }, menu: { mat: "gothique" }, fenetres: { mat: "plein" }, cursor: "default" } },
];
export const applyHabillage = (t, key) => { const h = HABILLAGES.find((x) => x.key === key); if (!h?.set) return { ...t, habillage: "" };
  return { ...t, habillage: key, pages: { ...(t.pages || {}), ...h.set.pages }, menu: { ...(t.menu || {}), ...h.set.menu }, fenetres: { ...(t.fenetres || {}), ...h.set.fenetres }, ...(h.set.cursor != null ? { cursor: h.set.cursor } : {}) }; };
export const PALETTES = [
  ["Nuit cobalt", ["#04060d", "#070b15", "#3f86ff", "#4fd6ff", "#eaf1ff", "#8392a8"]],
  ["Synthwave", ["#0d0221", "#150535", "#ff2a6d", "#05d9e8", "#f6e8ff", "#a48fc7"]],
  ["Sakura", ["#0a0609", "#140a10", "#ff4f7b", "#ffc4d4", "#ffeef3", "#b58a97"]],
  ["Forge", ["#0b0604", "#170c07", "#ff6a1a", "#ffc14a", "#fff1e0", "#b4937a"]],
  ["Émeraude", ["#030906", "#07140d", "#3ddc84", "#a6f4c5", "#e8fff1", "#86a895"]],
  ["Améthyste", ["#08040f", "#110a1e", "#a35cff", "#e0b3ff", "#f4eaff", "#9b8bb0"]],
  ["Glace", ["#060b10", "#0b141c", "#8fd4f0", "#d6f2ff", "#eef9ff", "#89a4b4"]],
  ["Or noir", ["#050505", "#0d0c0a", "#e6be6e", "#f5d98a", "#f7f1e3", "#9c927e"]],
  ["Papier", ["#efe9dc", "#e5ddcb", "#1a1611", "#8c7a46", "#1a1611", "#6c6150"]],
  ["Opera rouge", ["#0a0406", "#16080c", "#fa1e4e", "#ff7a93", "#ffecef", "#b08b93"]],
];
export const GRADIENTS = [["#0d0221", "#ff2a6d", "#05d9e8"], ["#04060d", "#14306b", "#4fd6ff"], ["#0a0609", "#5a1030", "#ffc4d4"], ["#0b0604", "#6a1d05", "#ffb03a"], ["#030906", "#0d4a2a", "#a6f4c5"], ["#08040f", "#3a1470", "#e0b3ff"], ["#000000", "#1a1a1a", "#555555"], ["#10002b", "#240046", "#ff9e00"]];
const VAR_MAP = { bg: "--bg-primary", bg2: "--bg-secondary", brand: "--brand", brand2: "--brand-2", text: "--text-primary", text2: "--text-secondary", border: "--border-c" };
const BLANK = {
  name: "Nouveau thème", kanji: "新", tagline: "", base: "abysse", enabled: true, public: false,
  colors: { bg: "#04060d", bg2: "#070b15", brand: "#3f86ff", brand2: "#4fd6ff", text: "#eaf1ff", text2: "#8392a8", border: "rgba(170,195,235,.16)" },
  font_display: "Space Grotesk", font_body: "Space Grotesk", transform: "none", spacing: 0.01,
  radius: 10, border_w: 1, blur: 12, shadow: 40, cursor: "default",
  bg: { type: "scene", url: "", g: ["#04060d", "#14306b", "#4fd6ff"], angle: 160, dim: 30 },
  fx: {}, fx_color: "#ffffff", sfx_pack: "auto", click_url: "", key_sound: "none", key_url: "", ambience_id: "",
};
const pal = (n) => PALETTES.find((p) => p[0] === n)[1];
const col = (c) => ({ bg: c[0], bg2: c[1], brand: c[2], brand2: c[3], text: c[4], text2: c[5], border: "rgba(255,255,255,.12)" });
// Modèles Nexus OS : des univers complets (scène composée, blocs, menu, mouvement, polices, sons), pas seulement des couleurs.
const KEYS = ["entete", "une", "sortie", "sorties", "rapide", "explorer", "univers", "journal", "vision", "embarquement", "soutien"];
const hab = (all = {}, per = {}) => Object.fromEntries(KEYS.map((k) => [k, { ...all, ...(per[k] || {}) }]));
const compose = (layers) => ({ type: "compose", layers, g: layers.ciel || ["#0b1530", "#3b4a7a", "#e9a37a"], angle: 180, dim: 0 });
export const PRESETS = [
  { key: "os-ciel", name: "Grand Large", kanji: "夏", tagline: "L'été n'a pas de fin ici", base: "albatre", sfx_pack: "s-minimal",
    colors: { bg: "#eaf1f4", bg2: "#fbf8f1", brand: "#cf4f36", brand2: "#2f7fa8", text: "#1f2a33", text2: "#5a6873", border: "rgba(31,42,51,.14)" },
    font_display: "Playfair Display", font_body: "Manrope", radius: 14, blur: 10, shadow: 18, souris: "profondeur",
    bg: compose({ decor: "ocean-plage", decors: ["ocean-baie", "ocean-falaises", "ete-plaine", "ocean-calme"], decorMode: "visite", nuages: 0, brume: 0, grain: 0, vignette: 0 }),
    fx: {}, key_sound: "doux",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu" }, { vision: { espace: "aere" }, soutien: { espace: "aere" }, journal: { titre: "centre" }, univers: { titre: "centre" } }), repos: "flotte", survol: "", etagere: "papier" },
    menu: { pos: "fixe", mat: "papier", icones: "pixel" }, anim: { parallaxe: "leger", lancement: "" } },
  { key: "os-salon", name: "Lanterne", kanji: "灯", tagline: "La dernière lampe encore allumée", base: "aurum", sfx_pack: "s-piano",
    colors: { bg: "#17110d", bg2: "#231a13", brand: "#e2a45c", brand2: "#c9775b", text: "#f3e6d2", text2: "#b9a58c", border: "rgba(243,230,210,.12)" },
    font_display: "Cormorant Garamond", font_body: "Manrope", radius: 10, blur: 10, shadow: 50, souris: "lampe",
    bg: compose({ decor: "", ciel: ["#110b08", "#291a11", "#5b3722"], astre: { f: "soleil", c: "#ffb66c", x: 18, y: 78, t: 260, h: 95 }, brume: 20, grain: 28, vignette: 60 }),
    fx: { particles: 12 }, fx_color: "#ffcf8a", key_sound: "machine",
    blocs: { v: { une: "cadre", rapide: "comptoir", univers: "accordeon", journal: "liste", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "barre" }), repos: "balance", survol: "eclaire", etagere: "bois" },
    menu: { icones: "bloc", mat: "plein" }, anim: { lancement: "" } },
  { key: "os-brume", name: "Heure mauve", kanji: "霞", tagline: "Juste avant que le monde se réveille", base: "albatre", sfx_pack: "s-cristal",
    colors: { bg: "#f1ecf3", bg2: "#fbf8fb", brand: "#8f63a8", brand2: "#df907f", text: "#2c2433", text2: "#6c6274", border: "rgba(44,36,51,.12)" },
    font_display: "Shippori Mincho", font_body: "Zen Kaku Gothic New", radius: 18, blur: 10, shadow: 14, souris: "profondeur",
    bg: compose({ decor: "nuages-rose", decors: ["nuages-turquoise", "nuages-blanc", "nuages-blanc-or"], decorMode: "minutes", decorMin: 8, brume: 45, grain: 0, vignette: 0, lum: 108, sat: 85 }),
    fx: { petals: 18 }, fx_color: "#f4c3cf", key_sound: "cristal",
    blocs: { v: { entete: "geant", une: "ecran", rapide: "carnet", univers: "galerie", journal: "polaroids", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }, { vision: { espace: "aere" } }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { pos: "dock", mat: "verre", icones: "arrondi" }, anim: { parallaxe: "leger", lancement: "envol" } },
  { key: "os-royaume", name: "Citadelle de givre", kanji: "城", tagline: "Les sommets gardent les vieilles histoires", base: "aurum", sfx_pack: "s-crepuscule",
    colors: { bg: "#141a24", bg2: "#1e2633", brand: "#c9a24d", brand2: "#9a3a2f", text: "#efe7d4", text2: "#aab0bb", border: "rgba(201,162,77,.22)" },
    font_display: "IM Fell English", font_body: "EB Garamond", radius: 4, blur: 10, shadow: 45, souris: "profondeur",
    bg: compose({ decor: "sommet", decors: ["hiver-sapins", "hiver-banquise", "hiver-plaine", "hiver-sapins-aube"], decorMode: "visite", lum: 62, sat: 90, brume: 25, grain: 10, vignette: 55 }),
    fx: { snow: 25 }, fx_color: "#ffffff", key_sound: "machine",
    ambient: [{ id: "rec-vent", vol: 0.35 }], blocs: { v: { une: "cadre", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "lettre", soutien: "lettre", embarquement: "membre" }, off: [], hab: hab({ entree: "glisse", titre: "barre" }), repos: "incline", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "plein", icones: "aventure" }, anim: { parallaxe: "leger", lancement: "tour" } },
  { key: "os-maudites", name: "Akatsuki", kanji: "暁", tagline: "Quand la lune rougit, la mer se tait", base: "neant", sfx_pack: "s-ames",
    colors: { bg: "#08070a", bg2: "#120f14", brand: "#c0302f", brand2: "#d7c3a0", text: "#ece4dc", text2: "#9b8f88", border: "rgba(192,48,47,.22)" },
    font_display: "Cinzel", font_body: "Spectral", radius: 2, blur: 8, shadow: 60, souris: "profondeur",
    bg: compose({ decor: "ocean-nuit", decors: ["ocean-gris", "ete-pic-nuit"], decorMode: "visite", teinte: 150, sat: 120, lum: 70, brume: 35, grain: 18, vignette: 75 }),
    fx: { embers: 30 }, fx_color: "#ff6a3a", key_sound: "mecanique",
    blocs: { v: { une: "ecran", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "citation" }, off: [], hab: hab({ entree: "fondu", titre: "kanji" }), repos: "incline", survol: "tourne", etagere: "metal" },
    menu: { pos: "", mat: "transparent", icones: "cyber" }, anim: { parallaxe: "forte", lancement: "plongee" } },
  // 21 déc. : cinq thèmes sur les fonds Espace et Chaordic, cinq décors au plus chacun (décors réservés : masqués là où ils ne sont pas)
  { key: "os-veilleurs", habillage: "gothique", name: "Les Veilleurs", kanji: "影", tagline: "Les flammes froides veillent sur ce qui dort", base: "neant", sfx_pack: "s-ames",
    colors: { bg: "#07060a", bg2: "#100e15", brand: "#b9c3d6", brand2: "#7d5bd1", text: "#ebe8f1", text2: "#9a95a8", border: "rgba(185,195,214,.2)" },
    font_display: "Cinzel", font_body: "Spectral", radius: 2, blur: 8, shadow: 60, souris: "profondeur",
    bg: compose({ decor: "cha-07", decors: ["cha-06", "cha-05", "cha-03", "cha-11"], decorMode: "visite", teinte: 0, sat: 90, lum: 80, brume: 30, grain: 20, vignette: 80 }),
    fx: { embers: 14 }, fx_color: "#9db4ff", key_sound: "mecanique",
    blocs: { v: { une: "ecran", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "citation" }, off: [], hab: hab({ entree: "fondu", titre: "kanji" }), repos: "incline", survol: "tourne", etagere: "metal" },
    menu: { pos: "", mat: "gothique", icones: "cyber" }, anim: { parallaxe: "forte", lancement: "plongee" }, pages: { panneaux: "gothique", titres: "centre", transition: "voile" } },
  { key: "os-samhain", habillage: "grimoire", name: "Samhain", kanji: "灯", tagline: "Les lanternes sourient, la forêt retient son souffle", base: "neant", sfx_pack: "s-grimoire",
    colors: { bg: "#0c0604", bg2: "#170c07", brand: "#ff7a1f", brand2: "#b04ad8", text: "#f3e6d6", text2: "#a8907a", border: "rgba(255,122,31,.22)" },
    font_display: "IM Fell English", font_body: "Spectral", radius: 4, blur: 8, shadow: 55, souris: "lampe",
    bg: compose({ decor: "cha-08", decors: ["cha-02", "cha-09", "cha-01", "cha-10"], decorMode: "visite", teinte: 0, sat: 105, lum: 85, brume: 25, grain: 22, vignette: 78 }),
    fx: { embers: 20 }, fx_color: "#ff8a3a", key_sound: "mecanique",
    blocs: { v: { une: "ecran", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "citation" }, off: [], hab: hab({ entree: "fondu", titre: "kanji" }), repos: "incline", survol: "tourne", etagere: "bois" },
    menu: { pos: "fixe", mat: "grimoire", icones: "carnet" }, anim: { parallaxe: "forte", lancement: "feuillette" }, pages: { panneaux: "grimoire", titres: "centre", transition: "voile" } },
  { key: "os-apogee", habillage: "holo", name: "Apogée", kanji: "昇", tagline: "Tout en haut de l’orbite, la Terre se lève", base: "neptune", sfx_pack: "s-scifi",
    colors: { bg: "#03070d", bg2: "#081321", brand: "#4fc3ff", brand2: "#9fe7ff", text: "#e8f4ff", text2: "#8aa4bd", border: "rgba(79,195,255,.2)" },
    font_display: "Michroma", font_body: "Sora", radius: 10, blur: 14, shadow: 40, souris: "profondeur",
    bg: compose({ decor: "esp-08", decors: ["esp-05", "esp-09", "esp-03", "esp-10"], decorMode: "visite", teinte: 0, sat: 100, lum: 92, brume: 10, grain: 8, vignette: 60 }),
    fx: { stars: 6 }, fx_color: "#9fe7ff", key_sound: "doux",
    blocs: { v: { une: "ecran", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "citation" }, off: [], hab: hab({ entree: "fondu", titre: "kanji" }), repos: "incline", survol: "tourne", etagere: "metal" },
    menu: { pos: "", mat: "holo", icones: "hud" }, anim: { parallaxe: "forte", lancement: "envol" }, pages: { panneaux: "holo", titres: "centre", transition: "voile" } },
  { key: "os-nebuleuse", habillage: "verre", name: "Nébuleuse", kanji: "雲", tagline: "Des nuages où naissent les étoiles", base: "singularite", sfx_pack: "s-cristal",
    colors: { bg: "#07050f", bg2: "#100c1d", brand: "#b48cff", brand2: "#4fe0c8", text: "#efeaff", text2: "#9d93b8", border: "rgba(180,140,255,.22)" },
    font_display: "Unbounded", font_body: "Manrope", radius: 16, blur: 18, shadow: 30, souris: "ondes",
    bg: compose({ decor: "esp-14", decors: ["esp-02", "esp-11", "esp-07", "esp-01"], decorMode: "visite", teinte: 0, sat: 105, lum: 92, brume: 12, grain: 10, vignette: 55 }),
    fx: { particles: 8 }, fx_color: "#c9b0ff", key_sound: "doux",
    blocs: { v: { une: "ecran", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "citation" }, off: [], hab: hab({ entree: "fondu", titre: "kanji" }), repos: "incline", survol: "tourne", etagere: "verre" },
    menu: { pos: "", mat: "verre", icones: "arrondi" }, anim: { parallaxe: "forte", lancement: "plongee" }, pages: { panneaux: "verre", titres: "centre", transition: "voile" } },
  { key: "os-astre", habillage: "nexus", name: "Astre ardent", kanji: "陽", tagline: "Un soleil qui brûle au bord du monde", base: "helios", sfx_pack: "s-heros",
    colors: { bg: "#0a0604", bg2: "#150d08", brand: "#ff8c2e", brand2: "#ffd36a", text: "#fbefe2", text2: "#b39a84", border: "rgba(255,140,46,.22)" },
    font_display: "Oxanium", font_body: "Inter", radius: 6, blur: 10, shadow: 45, souris: "profondeur",
    bg: compose({ decor: "esp-12", decors: ["esp-06", "esp-15", "esp-13", "esp-04"], decorMode: "visite", teinte: 0, sat: 105, lum: 90, brume: 8, grain: 12, vignette: 65 }),
    fx: { embers: 14 }, fx_color: "#ffb15a", key_sound: "mecanique",
    blocs: { v: { une: "ecran", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "citation" }, off: [], hab: hab({ entree: "fondu", titre: "kanji" }), repos: "incline", survol: "tourne", etagere: "metal" },
    menu: { pos: "", mat: "transparent", icones: "hexa" }, anim: { parallaxe: "forte", lancement: "ejecte" } },
  { key: "os-seance", name: "Dernière séance", kanji: "映", tagline: "La salle s'éteint, l'affiche s'allume", base: "akira", sfx_pack: "s-moderne",
    colors: { bg: "#0d0d0d", bg2: "#171717", brand: "#e5432d", brand2: "#f0b51e", text: "#f6eee2", text2: "#a89f94", border: "rgba(246,238,226,.14)" },
    font_display: "Bebas Neue", font_body: "Inter", transform: "uppercase", radius: 0, blur: 6, shadow: 40, souris: "ondes",
    bg: compose({ decor: "", ciel: ["#0a0a0a", "#141010", "#24110f"], astre: { f: "", c: "#fff1d0", x: 50, y: -8, t: 100, h: 0 }, rayons: 35, grain: 30, vignette: 70 }),
    fx: {}, key_sound: "mecanique",
    blocs: { v: { une: "ecran", sortie: "geant", rapide: "comptoir", univers: "accordeon", journal: "cartes", vision: "citation" }, off: ["entete"], hab: hab({ entree: "glisse", titre: "geant" }), repos: "", survol: "tourne", etagere: "aucune" },
    menu: { pos: "", mat: "transparent", icones: "8bit" }, anim: { parallaxe: "leger", lancement: "tour" } },
  { key: "os-tokyo", sfx_pack: "s-scifi", name: "Ville néon", kanji: "雨", tagline: "Les flaques gardent la couleur des enseignes", base: "megapole", colors: col(pal("Nuit cobalt")), font_display: "Chakra Petch", font_body: "Rajdhani", radius: 6, blur: 10, shadow: 50, souris: "profondeur",
    bg: compose({ decor: "ville-nuit", decors: ["ville-minuit", "ville-violette", "ville-bleue", "ville-rose"], decorMode: "minutes", decorMin: 10, brume: 25, grain: 10, vignette: 40 }),
    fx: { rain: 60 }, fx_color: "#9fd8ff", key_sound: "mecanique",
    blocs: { v: { une: "ecran", rapide: "comptoir", univers: "galerie" }, off: [], hab: hab({ entree: "glisse" }, { journal: { fond: "verre" }, vision: { fond: "verre" } }), survol: "eclaire", etagere: "verre" },
    menu: { pos: "fixe", mat: "verre", icones: "hud" }, anim: { parallaxe: "leger", lancement: "plongee" } },
  { key: "os-foret", sfx_pack: "s-grimoire", name: "Hotaru", kanji: "蛍", tagline: "Les lucioles connaissent le chemin", base: "biome", colors: col(pal("Émeraude")), font_display: "Marcellus", font_body: "Manrope", radius: 14, blur: 10, shadow: 30, souris: "lucioles",
    bg: compose({ decor: "foret-peinte", decors: ["ete-foret", "ete-sapins"], decorMode: "visite", lum: 42, sat: 80, teinte: 0, brume: 30, grain: 8, vignette: 55 }),
    fx: {}, fx_color: "#d8ff8a", key_sound: "goutte",
    blocs: { v: { une: "cadre", rapide: "carnet", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { mat: "verre", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "" } },
  { key: "os-labo", habillage: "terminal", name: "Protocole", kanji: "研", tagline: "Rien n'entre ici sans être mesuré", base: "labo", sfx_pack: "s-minimal", souris: "labo",
    bg: { type: "scene" }, fx: {},
    blocs: { v: { une: "ecran", rapide: "vitrines", univers: "galerie", journal: "liste", vision: "manifeste", embarquement: "membre", soutien: "bandeau" }, off: [], hab: hab({ entree: "glisse", titre: "barre" }), repos: "", survol: "tourne", etagere: "metal" },
    menu: { pos: "", mat: "terminal", icones: "8bit" }, anim: { lancement: "tour" } },
  { key: "os-ocean", name: "Marée d'ambre", kanji: "海", tagline: "Le soleil fond dans l'eau", base: "neptune", sfx_pack: "s-sirene",
    colors: { bg: "#151826", bg2: "#1f2335", brand: "#f2a36b", brand2: "#9ec5e8", text: "#f4ede6", text2: "#a7a9b8", border: "rgba(244,237,230,.14)" },
    font_display: "DM Serif Display", font_body: "Manrope", radius: 16, blur: 10, shadow: 30, souris: "profondeur",
    bg: compose({ decor: "ocean-couchant", decors: ["ocean-baie-aube", "ocean-calme", "ete-plaine-or", "ocean-nuit"], decorMode: "heure", brume: 0, grain: 0, vignette: 25 }),
    fx: {}, key_sound: "lavender",
    blocs: { v: { une: "ecran", rapide: "comptoir", univers: "accordeon", journal: "polaroids", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu" }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { icones: "arrondi", pos: "dock", mat: "verre" }, anim: { parallaxe: "leger", lancement: "envol" } },

  // ===== Lot du 2 décembre : thèmes complets tirés des packs reçus (décors animés, tableaux, interfaces Cozy et Holo, sons enregistrés) =====
  { key: "os-cozy", habillage: "cozy", name: "Cozy", kanji: "暖", tagline: "Un plaid, un thé, la pluie qui tape doucement", base: "biome", sfx_pack: "s-bois",
    colors: { bg: "#fbefdc", bg2: "#fff8ea", brand: "#d9785a", brand2: "#5fae9a", text: "#4a2f24", text2: "#8a6a55", border: "rgba(122,72,52,.22)" },
    font_display: "Fredoka", font_body: "Lexend", radius: 6, blur: 8, shadow: 22, souris: "lucioles", cursor: "cozy",
    bg: compose({ decor: "windrise", decors: ["anim-prairie", "anim-foret-rose", "anim-pluie"], decorMode: "heure", grain: 6, vignette: 10, lum: 104 }),
    fx: { petals: 8 }, fx_color: "#ffd1b8", key_sound: "lavender",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "carnet", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "cozy", icones: "objets" }, anim: { parallaxe: "leger", lancement: "ejecte" }, pages: { panneaux: "cozy", titres: "centre", transition: "fondu" } },
  { key: "os-holo", habillage: "holo", name: "Holo", kanji: "映", tagline: "Toute la Station tient dans un rayon de lumière", base: "megapole", sfx_pack: "s-scifi",
    colors: { bg: "#020b0c", bg2: "#051a1b", brand: "#2ff0c8", brand2: "#7fd8ff", text: "#dffcf6", text2: "#7fb3ab", border: "rgba(47,240,200,.22)" },
    font_display: "Oxanium", font_body: "Rajdhani", transform: "uppercase", spacing: 0.04, radius: 12, blur: 14, shadow: 40, souris: "labo", cursor: "glow",
    bg: compose({ decor: "ville-lointaine", decors: ["anim-tour-nuit", "feony-galaxie", "feony-cristaux"], decorMode: "visite", teinte: 0, sat: 90, lum: 70, grain: 10, vignette: 55 }),
    fx: { particles: 18 }, fx_color: "#2ff0c8", key_sound: "laser",
    blocs: { v: { entete: "geant", une: "ecran", rapide: "vitrines", univers: "carrousel", journal: "liste", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "glisse", titre: "barre" }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { pos: "fixe", mat: "holo", icones: "hud" }, anim: { parallaxe: "forte", lancement: "plongee" }, pages: { panneaux: "holo", titres: "barre", transition: "iris" } },
  // 29 déc. (Brichel) : interface noire, blanc cassé et rouge, jamais d'habillage papier. Les peintures et le pixel art gardent leurs vraies couleurs : jamais recoloriés (« on dirait du sang »).
  { key: "os-tengoku", habillage: "", name: "Tengoku", kanji: "天", tagline: "Noir d'encre, blanc cassé, une touche de rouge", base: "neant", sfx_pack: "s-sacre",
    colors: { bg: "#0b0909", bg2: "#151112", brand: "#e8474a", brand2: "#efe6d4", text: "#f3ecdf", text2: "#b3a99b", border: "rgba(243,236,223,.13)" },
    font_display: "Shippori Mincho", font_body: "Zen Kaku Gothic New", radius: 4, blur: 12, shadow: 40, souris: "profondeur",
    bg: compose({ decor: "anim-sakura-nuit", decors: ["anim-sakura", "estampe-006", "estampe-005", "estampe-036"], decorMode: "visite", cadre: { "anim-sakura-nuit": "42% 100%", "anim-sakura": "42% 100%", "estampe-006": "80% 100%", "estampe-005": "42% 100%", "estampe-036": "72% 100%" }, zoom: { "estampe-006": 1.09, "estampe-036": 1.09 }, grain: 0, vignette: 0 }),
    fx: { petals: 6 }, fx_color: "#f6dfe0", key_sound: "doux",
    blocs: { v: { entete: "discret", une: "ecran", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ fond: "plein", entree: "fondu", titre: "kanji" }), repos: "", survol: "eclaire", etagere: "verre" },
    menu: { pos: "fixe", mat: "verre", icones: "kanji" }, anim: { parallaxe: "leger", lancement: "envol" }, pages: { panneaux: "verre", titres: "barre", transition: "fondu" } },
  { key: "os-sakura", name: "Étang aux lanternes", kanji: "桜", tagline: "Le jour les pétales, la nuit les lanternes", base: "tengoku", sfx_pack: "s-sirene",
    colors: { bg: "#0f0d1c", bg2: "#1a1630", brand: "#ff8fb1", brand2: "#ffd48a", text: "#fff1f5", text2: "#b9a8c4", border: "rgba(255,143,177,.2)" },
    font_display: "Shippori Mincho", font_body: "Zen Kaku Gothic New", radius: 14, blur: 12, shadow: 30, souris: "lucioles",
    bg: compose({ decor: "anim-sakura", decors: ["anim-sakura", "anim-sakura-nuit", "anim-sakura-nuit"], decorMode: "heure", grain: 0, vignette: 20 }),
    fx: { petals: 18 }, fx_color: "#ffc4d4", key_sound: "cristal",
    blocs: { v: { entete: "geant", une: "cadre", rapide: "carnet", univers: "accordeon", journal: "polaroids", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { pos: "dock", mat: "verre", icones: "kanji" }, anim: { parallaxe: "leger", lancement: "envol" }, pages: { panneaux: "verre", titres: "centre", transition: "fondu" } },
  { key: "os-pluie", name: "Pluie à la fenêtre", kanji: "雨", tagline: "Une bougie, des livres, et l'orage qui passe", base: "neant", sfx_pack: "s-piano",
    colors: { bg: "#0d1014", bg2: "#161b22", brand: "#e7b46a", brand2: "#8fb6d9", text: "#e8e4dc", text2: "#9aa1a9", border: "rgba(231,180,106,.16)" },
    font_display: "Fraunces", font_body: "Lexend", radius: 10, blur: 10, shadow: 45, souris: "lampe",
    bg: compose({ decor: "anim-pluie", grain: 12, vignette: 40 }),
    fx: { rain: 25 }, fx_color: "#bcd3ea", key_sound: "machine",
    ambient: [{ id: "rec-pluie-vitre", vol: 0.5 }], blocs: { v: { entete: "discret", une: "cadre", rapide: "carnet", univers: "galerie", journal: "liste", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "barre" }), repos: "balance", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "plein", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "plein", titres: "barre", transition: "fondu" } },
  { key: "os-clairiere", name: "Clairière", kanji: "森", tagline: "Les toiles d'araignée gardent la rosée du matin", base: "biome", sfx_pack: "s-grimoire",
    colors: { bg: "#08120f", bg2: "#10201b", brand: "#f0a37a", brand2: "#9fe3d0", text: "#ecf4ee", text2: "#93ab9f", border: "rgba(159,227,208,.18)" },
    font_display: "Cinzel", font_body: "EB Garamond", radius: 8, blur: 12, shadow: 40, souris: "lucioles",
    bg: compose({ decor: "anim-clairiere", decors: ["feony-champignons", "anim-foret-rose"], decorMode: "visite", brume: 15, vignette: 45 }),
    fx: { fireflies: 22, fog: 12 }, fx_color: "#fff0b0", key_sound: "doux",
    blocs: { v: { une: "cadre", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "barre" }), repos: "incline", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "papier", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "papier", titres: "barre", transition: "voile" } },
  { key: "os-prairie", name: "Grand Air", kanji: "野", tagline: "Le vent tourne les pages à ta place", base: "biome", sfx_pack: "s-heros",
    colors: { bg: "#eef4ea", bg2: "#fbfdf7", brand: "#3f8f5a", brand2: "#e9a23b", text: "#1f2b22", text2: "#5d6c61", border: "rgba(31,43,34,.14)" },
    font_display: "Righteous", font_body: "Lexend", radius: 18, blur: 10, shadow: 20, souris: "profondeur",
    bg: compose({ decor: "anim-prairie", decors: ["anim-foret-rose", "anim-ville-foret", "windrise"], decorMode: "heure", vignette: 10 }),
    fx: { fireflies: 8 }, fx_color: "#fff6b0", key_sound: "doux",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "", etagere: "papier" },
    menu: { pos: "dock", mat: "verre", icones: "pixel" }, anim: { parallaxe: "leger", lancement: "ejecte" }, pages: { panneaux: "papier", titres: "centre", transition: "fondu" } },
  { key: "os-cosmos", name: "Cosmos", kanji: "宙", tagline: "Les cristaux chantent quand une étoile naît", base: "singularite", sfx_pack: "s-crepuscule",
    colors: { bg: "#070512", bg2: "#100b24", brand: "#c48bff", brand2: "#7fe0ff", text: "#f1ebff", text2: "#9e95b8", border: "rgba(196,139,255,.2)" },
    font_display: "Unbounded", font_body: "Sora", radius: 16, blur: 16, shadow: 40, souris: "ondes",
    bg: compose({ decor: "feony-galaxie", decors: ["feony-cristaux", "anim-tour-nuit"], decorMode: "visite", vignette: 40 }),
    fx: { stars: 40 }, fx_color: "#e0c8ff", key_sound: "cristal",
    blocs: { v: { entete: "geant", une: "ecran", rapide: "vitrines", univers: "carrousel", journal: "liste", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "glisse", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { pos: "dock", mat: "verre", icones: "hexa" }, anim: { parallaxe: "forte", lancement: "envol" }, pages: { panneaux: "verre", titres: "centre", transition: "iris" } },
  { key: "os-retro", habillage: "borne", name: "Borne 8-bit", kanji: "遊", tagline: "Insère une pièce, la ville s'allume", base: "megapole", sfx_pack: "s-retro",
    colors: { bg: "#0b0716", bg2: "#160e2b", brand: "#ff5ea8", brand2: "#ffd23f", text: "#f8f0ff", text2: "#a99bc4", border: "rgba(255,94,168,.22)" },
    font_display: "Bungee", font_body: "Share Tech Mono", radius: 2, blur: 6, shadow: 50, souris: "labo", cursor: "crosshair",
    bg: compose({ decor: "ville-violette", decors: ["ville-minuit", "anim-tour-nuit", "ville-lointaine"], decorMode: "visite", grain: 14, vignette: 45 }),
    fx: { stars: 20 }, fx_color: "#ffd23f", key_sound: "8bit",
    blocs: { v: { entete: "geant", une: "ecran", rapide: "vitrines", univers: "carrousel", journal: "liste", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "glisse", titre: "barre" }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { pos: "", mat: "borne", icones: "objets" }, anim: { parallaxe: "forte", lancement: "plongee" }, pages: { panneaux: "borne", titres: "geant", transition: "iris" } },
  // Galeries : les tableaux du domaine public défilent toutes les quelques minutes (une dizaine par thème au plus)
  { key: "os-jardins", habillage: "papier", name: "Jardins de Vienne", kanji: "苑", tagline: "Le lilas fleurit sur la place des Héros", base: "albatre", sfx_pack: "s-piano",
    colors: { bg: "#f4efe4", bg2: "#fbf8f0", brand: "#6d4c8e", brand2: "#4f7f5b", text: "#2a2330", text2: "#6b6270", border: "rgba(42,35,48,.14)" },
    font_display: "Cormorant Garamond", font_body: "Lexend", radius: 10, blur: 10, shadow: 40, souris: "lucioles",
    bg: compose({ decor: "vienne-008", decors: ["vienne-012", "vienne-016", "vienne-020", "vienne-031", "vienne-002", "vienne-018"], decorMode: "minutes", decorMin: 4, grain: 12, vignette: 35 }),
    fx: { petals: 6 }, fx_color: "#e6cfee", key_sound: "doux",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "papier", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "papier", titres: "centre", transition: "voile" } },
  { key: "os-belle", habillage: "musee", name: "Belle Époque", kanji: "華", tagline: "Velours, lustres, et le thé chez Gloppe", base: "aurum", sfx_pack: "s-heros",
    colors: { bg: "#160d10", bg2: "#22151a", brand: "#e2b866", brand2: "#b0405a", text: "#f6ead8", text2: "#b9a690", border: "rgba(226,184,102,.2)" },
    font_display: "Playfair Display", font_body: "Cormorant Garamond", radius: 2, blur: 10, shadow: 40, souris: "lampe",
    bg: compose({ decor: "vienne-027", decors: ["vienne-033", "vienne-035", "vienne-037", "vienne-019", "vienne-025", "vienne-029"], decorMode: "minutes", decorMin: 4, grain: 12, vignette: 35 }),
    fx: { particles: 8 }, fx_color: "#ffe0a0", key_sound: "machine",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "musee", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "tour" }, pages: { panneaux: "musee", titres: "centre", transition: "voile" } },
  { key: "os-grandtour", habillage: "papier", name: "Grand Tour", kanji: "旅", tagline: "Rome, Prague, Capri : une malle, un carnet", base: "tengoku", sfx_pack: "s-crepuscule",
    colors: { bg: "#e9dcbf", bg2: "#f3e9d2", brand: "#8a3b2a", brand2: "#3d5a6e", text: "#33241a", text2: "#6f5a44", border: "rgba(90,55,30,.22)" },
    font_display: "IM Fell English", font_body: "Spectral", radius: 2, blur: 10, shadow: 40, souris: "profondeur",
    bg: compose({ decor: "vienne-026", decors: ["vienne-021", "vienne-022", "vienne-023", "vienne-036", "vienne-038", "nostalgie-009", "nostalgie-132", "nostalgie-068", "nostalgie-012"], decorMode: "visite", decorMin: 4, grain: 12, vignette: 35 }),
    fx: {}, fx_color: "#8a3b2a", key_sound: "machine",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "papier", icones: "pinceau" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "papier", titres: "barre", transition: "voile" } },
  { key: "os-edo", habillage: "washi", name: "Edo", kanji: "江", tagline: "Le pont de Nihonbashi au petit matin", base: "tengoku", sfx_pack: "s-sirene",
    colors: { bg: "#f1e9d8", bg2: "#f9f4e8", brand: "#b3352b", brand2: "#24406b", text: "#1d1a16", text2: "#675e50", border: "rgba(29,26,22,.15)" },
    font_display: "Shippori Mincho", font_body: "Zen Kaku Gothic New", radius: 2, blur: 10, shadow: 40, souris: "profondeur",
    bg: compose({ decor: "estampe-005", decors: ["estampe-008", "estampe-010", "estampe-016", "estampe-018", "estampe-019"], decorMode: "minutes", decorMin: 4, grain: 12, vignette: 35 }),
    fx: { rain: 8 }, fx_color: "#9db4cf", key_sound: "doux",
    ambient: [{ id: "rec-pluie-douce", vol: 0.3 }], blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "washi", icones: "kanji" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "washi", titres: "barre", transition: "voile" } },
  { key: "os-soirs", habillage: "verre", name: "Lanternes du soir", kanji: "灯", tagline: "Bleu de nuit, reflets d'argent, et seules les lanternes sont chaudes", base: "abysse", sfx_pack: "s-crepuscule",
    colors: { bg: "#070d1c", bg2: "#0f1830", brand: "#c9d4e6", brand2: "#f0a850", text: "#e9eef7", text2: "#8f9db6", border: "rgba(201,212,230,.2)" },
    font_display: "Cormorant", font_body: "Spectral", radius: 12, blur: 10, shadow: 40, souris: "lampe",
    bg: compose({ decor: "nocturne-001", decors: ["nocturne-018", "nocturne-048", "nocturne-092", "nocturne-100", "nocturne-140", "nocturne-063", "nocturne-103"], decorMode: "minutes", decorMin: 5, grain: 12, vignette: 35 }),
    fx: { fireflies: 10 }, fx_color: "#f0a850", key_sound: "doux",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "verre", icones: "craie" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "verre", titres: "centre", transition: "voile" } },
  { key: "os-espaces", habillage: "papier", name: "Grands Espaces", kanji: "峰", tagline: "Yosemite à l'heure dorée, et personne à des lieues", base: "frontiere", sfx_pack: "s-heros",
    colors: { bg: "#17120c", bg2: "#231b12", brand: "#e8a54b", brand2: "#7fb0a0", text: "#f5ecdc", text2: "#b8a78e", border: "rgba(232,165,75,.18)" },
    font_display: "Fraunces", font_body: "Lexend", radius: 8, blur: 10, shadow: 40, souris: "profondeur",
    bg: compose({ decor: "nostalgie-007", decors: ["nostalgie-001", "nostalgie-030", "nostalgie-040", "nostalgie-073", "nostalgie-078", "nostalgie-113", "nostalgie-118"], decorMode: "minutes", decorMin: 4, grain: 12, vignette: 35 }),
    fx: { particles: 6 }, fx_color: "#ffe2b0", key_sound: "machine",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "papier", icones: "arrondi" }, anim: { parallaxe: "leger", lancement: "envol" }, pages: { panneaux: "papier", titres: "centre", transition: "voile" } },
  { key: "os-vienne", habillage: "musee", name: "Vienne 1900", kanji: "舞", tagline: "Une valse dans les rues de la vieille ville", base: "aurum", sfx_pack: "s-heros",
    colors: { bg: "#f3ede1", bg2: "#fbf7ee", brand: "#8c2f39", brand2: "#b8892c", text: "#2b221c", text2: "#6d6052", border: "rgba(43,34,28,.16)" },
    font_display: "Playfair Display", font_body: "Cormorant Garamond", radius: 4, blur: 8, shadow: 30, souris: "profondeur",
    bg: compose({ decor: "vienne-005", decors: ["vienne-007", "vienne-009", "vienne-011", "vienne-013", "vienne-017", "vienne-028", "vienne-032", "vienne-034"], decorMode: "minutes", decorMin: 4, grain: 10, vignette: 30 }),
    fx: {}, key_sound: "machine",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "musee", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "musee", titres: "centre", transition: "voile" } },
  { key: "os-hiver-neige", habillage: "papier", name: "Première neige", kanji: "雪", tagline: "Le matin où tout est devenu blanc", base: "aurum", sfx_pack: "s-crepuscule",
    colors: { bg: "#eef1f4", bg2: "#f8fafc", brand: "#3d6f9e", brand2: "#c9a24a", text: "#1d2733", text2: "#5f6d7c", border: "rgba(29,39,51,.14)" },
    font_display: "Cormorant Garamond", font_body: "Lexend", radius: 4, blur: 10, shadow: 34, souris: "profondeur",
    bg: compose({ decor: "hiver-001", decors: ["hiver-003", "hiver-005", "hiver-011", "hiver-016", "hiver-020", "hiver-021", "hiver-032", "hiver-035", "hiver-040"], decorMode: "minutes", decorMin: 4, grain: 10, vignette: 32 }),
    fx: { particles: 8 }, fx_color: "#ffffff", key_sound: "doux",
      blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "papier", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "papier", titres: "centre", transition: "voile" } },
  { key: "os-hiver-crepuscule", habillage: "musee", name: "Crépuscule d'hiver", kanji: "暮", tagline: "Le soleil bas sur la neige, l'heure dorée", base: "aurum", sfx_pack: "s-crepuscule",
    colors: { bg: "#1b1310", bg2: "#2a1d17", brand: "#e9874a", brand2: "#f1c27d", text: "#f6e9dc", text2: "#c2a88f", border: "rgba(233,135,74,.2)" },
    font_display: "Fraunces", font_body: "Lexend", radius: 4, blur: 10, shadow: 34, souris: "profondeur",
    bg: compose({ decor: "hiver-014", decors: ["hiver-023", "hiver-024", "hiver-025", "hiver-028", "hiver-030", "hiver-039", "hiver-041", "hiver-049", "hiver-055"], decorMode: "minutes", decorMin: 4, grain: 10, vignette: 32 }),
    fx: { particles: 8 }, fx_color: "#ffd9b0", key_sound: "lavender",
      blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "musee", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "musee", titres: "centre", transition: "voile" } },
  { key: "os-hiver-lune", habillage: "verre", name: "Clair de lune", kanji: "月", tagline: "La neige bleue, la lune, le silence", base: "abysse", sfx_pack: "s-crepuscule",
    colors: { bg: "#0a0f1a", bg2: "#121a2a", brand: "#9fc3ff", brand2: "#e8d7a8", text: "#e6edf8", text2: "#8d9bb3", border: "rgba(159,195,255,.18)" },
    font_display: "Playfair Display", font_body: "Lexend", radius: 4, blur: 10, shadow: 34, souris: "profondeur",
    bg: compose({ decor: "hiver-006", decors: ["hiver-004", "hiver-010", "hiver-013", "hiver-026", "hiver-031", "hiver-044"], decorMode: "minutes", decorMin: 4, grain: 10, vignette: 32 }),
    fx: { particles: 8 }, fx_color: "#cfe1ff", key_sound: "cristal",
      blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "verre", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "verre", titres: "centre", transition: "iris" } },
  { key: "os-hiver-villes", habillage: "musee", name: "Villes sous la neige", kanji: "街", tagline: "Les boulevards, les canaux, les lampes qui s'allument", base: "aurum", sfx_pack: "s-crepuscule",
    colors: { bg: "#f2ede4", bg2: "#fbf8f2", brand: "#7a2f2f", brand2: "#b38a3c", text: "#2a231d", text2: "#6b6053", border: "rgba(42,35,29,.15)" },
    font_display: "Playfair Display", font_body: "Cormorant Garamond", radius: 4, blur: 10, shadow: 34, souris: "profondeur",
    bg: compose({ decor: "hiver-036", decors: ["hiver-007", "hiver-012", "hiver-038", "hiver-042", "hiver-043", "hiver-045", "hiver-047", "hiver-061"], decorMode: "minutes", decorMin: 4, grain: 10, vignette: 32 }),
    fx: { particles: 8 }, fx_color: "#fff3d6", key_sound: "machine",
      blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "musee", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "musee", titres: "centre", transition: "voile" } },
  { key: "os-terres", habillage: "grimoire", name: "Terres lointaines", kanji: "遠", tagline: "Des cités au bout du monde, l'or du soir sur les ruines", base: "tengoku", sfx_pack: "s-crepuscule",
    colors: { bg: "#16110c", bg2: "#241b12", brand: "#e0a24a", brand2: "#8fb3a0", text: "#f5ead8", text2: "#b9a68b", border: "rgba(224,162,74,.2)" },
    font_display: "Cinzel", font_body: "Lexend", radius: 4, blur: 10, shadow: 34, souris: "profondeur",
    bg: compose({ decor: "licinio-02", decors: ["licinio-01", "licinio-04", "licinio-40", "licinio-43"], decorMode: "minutes", decorMin: 4, grain: 10, vignette: 32 }),
    fx: { particles: 8 }, fx_color: "#ffe0a8", key_sound: "mecanique",
      blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "grimoire", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "grimoire", titres: "centre", transition: "voile" } },
  { key: "os-brumes", habillage: "holo", name: "Mondes de brume", kanji: "霧", tagline: "Des forêts de pierre, des cathédrales dans le brouillard", base: "abysse", sfx_pack: "s-crepuscule",
    colors: { bg: "#071012", bg2: "#0d1b1e", brand: "#7fd6c7", brand2: "#a9b8ff", text: "#e3f3ef", text2: "#86a8a2", border: "rgba(127,214,199,.2)" },
    font_display: "Oxanium", font_body: "Rajdhani", radius: 4, blur: 10, shadow: 34, souris: "profondeur",
    bg: compose({ decor: "licinio-06", decors: ["licinio-12", "licinio-14", "licinio-16", "licinio-27"], decorMode: "minutes", decorMin: 4, grain: 10, vignette: 32 }),
    fx: { particles: 8 }, fx_color: "#bff5ea", key_sound: "laser",
      blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "holo", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "holo", titres: "centre", transition: "iris" } },
  { key: "os-neo", habillage: "relief", name: "Néo", kanji: "柔", tagline: "Une interface douce, modelée par la lumière, une lueur orange", base: "megapole", sfx_pack: "s-crepuscule",
    colors: { bg: "#2a2140", bg2: "#2f2547", brand: "#ff8a3d", brand2: "#b59cff", text: "#efe9ff", text2: "#a99cc9", border: "rgba(255,138,61,.18)" },
    font_display: "Space Grotesk", font_body: "Manrope", radius: 4, blur: 10, shadow: 34, souris: "profondeur",
    bg: compose({ decor: "licinio-16", decors: ["licinio-21", "licinio-27"], decorMode: "minutes", decorMin: 4, grain: 10, vignette: 32 }),
    fx: { particles: 8 }, fx_color: "#ff9b58", key_sound: "cozy-candy",
      blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "verre", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "relief", titres: "centre", transition: "fondu" } },
  { key: "os-estampe", habillage: "washi", name: "Estampe", kanji: "富", tagline: "Trente-six vues, et toujours la montagne", base: "tengoku", sfx_pack: "s-cristal",
    colors: { bg: "#efe6d2", bg2: "#f8f2e4", brand: "#2b4c7e", brand2: "#c0392b", text: "#1e1b16", text2: "#6a6153", border: "rgba(30,27,22,.16)" },
    font_display: "Shippori Mincho", font_body: "Zen Kaku Gothic New", radius: 2, blur: 6, shadow: 22, souris: "profondeur",
    bg: compose({ decor: "estampe-006", decors: ["estampe-007", "estampe-009", "estampe-015", "estampe-020", "estampe-021", "estampe-036"], decorMode: "minutes", decorMin: 4, grain: 14, vignette: 25 }),
    fx: { petals: 6 }, fx_color: "#f4c9c3", key_sound: "doux",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "carnet", univers: "accordeon", journal: "liste", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "barre" }), repos: "", survol: "eclaire", etagere: "papier" },
    menu: { pos: "fixe", mat: "washi", icones: "kanji" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "washi", titres: "barre", transition: "voile" } },
  { key: "os-nocturne", name: "Nocturne", kanji: "月", tagline: "Les peintres veillaient sous la même lune", base: "neant", sfx_pack: "s-crepuscule",
    colors: { bg: "#070a12", bg2: "#0e1422", brand: "#e9cf8a", brand2: "#8aa7d9", text: "#eef0f4", text2: "#98a0b0", border: "rgba(233,207,138,.16)" },
    font_display: "Cormorant", font_body: "Spectral", radius: 6, blur: 12, shadow: 50, souris: "lampe",
    bg: compose({ decor: "nocturne-003", decors: ["nocturne-005", "nocturne-009", "nocturne-016", "nocturne-029", "nocturne-066", "nocturne-052", "nocturne-033"], decorMode: "minutes", decorMin: 5, grain: 12, vignette: 50 }),
    fx: { stars: 12 }, fx_color: "#fff4d6", key_sound: "doux",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "carnet", univers: "accordeon", journal: "liste", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "balance", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "plein", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "plein", titres: "centre", transition: "fondu" } },
  { key: "os-nostalgie", habillage: "artiste", name: "Nostalgie", kanji: "懐", tagline: "Des vallées qu'on a peut-être rêvées", base: "albatre", sfx_pack: "s-minimal",
    colors: { bg: "#f2ece0", bg2: "#faf6ee", brand: "#a5603a", brand2: "#5b7f6a", text: "#2a241e", text2: "#6c6256", border: "rgba(42,36,30,.15)" },
    font_display: "Fraunces", font_body: "EB Garamond", radius: 6, blur: 8, shadow: 24, souris: "profondeur",
    bg: compose({ decor: "nostalgie-025", decors: ["nostalgie-031", "nostalgie-035", "nostalgie-038", "nostalgie-045", "nostalgie-103", "nostalgie-008", "nostalgie-080"], decorMode: "minutes", decorMin: 4, grain: 12, vignette: 30 }),
    fx: {}, key_sound: "machine",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "", etagere: "papier" },
    menu: { pos: "fixe", mat: "artiste", icones: "pinceau" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "artiste", titres: "centre", transition: "fondu" } },
  { key: "os-sanspeur", habillage: "grimoire", name: "Sans peur", kanji: "闇", tagline: "L'orage, le feu, et quelqu'un qui écrit quand même", base: "neant", sfx_pack: "s-sacre",
    colors: { bg: "#09070a", bg2: "#140f12", brand: "#d9573b", brand2: "#c9b18a", text: "#efe6dc", text2: "#9b8f86", border: "rgba(217,87,59,.18)" },
    font_display: "IM Fell English", font_body: "Spectral", radius: 2, blur: 8, shadow: 60, souris: "lampe",
    bg: compose({ decor: "nocturne-078", decors: ["nocturne-015", "nocturne-138", "nocturne-171", "nocturne-120"], decorMode: "visite", lum: 90, grain: 20, vignette: 65 }),
    fx: { embers: 14, fog: 20 }, fx_color: "#ffb08a", key_sound: "machine",
    ambient: [{ id: "rec-averse", vol: 0.4 }, { id: "rec-vent", vol: 0.25 }], blocs: { v: { une: "cadre", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "glisse", titre: "barre" }), repos: "incline", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "grimoire", icones: "aventure" }, anim: { parallaxe: "leger", lancement: "tour" }, pages: { panneaux: "grimoire", titres: "barre", transition: "voile" } },
  { key: "os-orbite", habillage: "verre", name: "Orbite 1987", kanji: "軌", tagline: "Nuit bleue, câbles orange, et une étoile au bout du doigt", base: "singularite", sfx_pack: "s-retro",
    colors: { bg: "#070c24", bg2: "#0e1838", brand: "#ff8a3d", brand2: "#7fb4ff", text: "#eef2ff", text2: "#9aa8d4", border: "rgba(127,180,255,.22)" },
    font_display: "Audiowide", font_body: "Chakra Petch", radius: 14, blur: 12, shadow: 40, souris: "ondes", cursor: "etoile",
    bg: compose({ decor: "anim-tour-nuit", decors: ["feony-galaxie", "ville-minuit"], decorMode: "visite", grain: 10, vignette: 40 }),
    fx: { stars: 14 }, fx_color: "#ffd6a8", key_sound: "mecanique",
    blocs: { v: { entete: "geant", une: "ecran", rapide: "vitrines", univers: "carrousel", journal: "liste", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "glisse", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { pos: "dock", mat: "verre", icones: "objets" }, anim: { parallaxe: "leger", lancement: "envol" }, pages: { panneaux: "verre", titres: "centre", transition: "eyecatch" } },
  // Les deux thèmes de la palette officielle Stationexus : bleu, crème, une pointe de rouge
  { key: "os-stx-creme", habillage: "papier", name: "Stationexus Crème", kanji: "兎", tagline: "La palette officielle, côté papier", base: "albatre", sfx_pack: "s-minimal",
    colors: { bg: "#f3e9d6", bg2: "#fbf8f1", brand: "#1856a8", brand2: "#c8241c", text: "#16233d", text2: "#5d6473", border: "rgba(24,86,168,.18)" },
    font_display: "Michroma", font_body: "Lexend", radius: 12, blur: 10, shadow: 24, souris: "profondeur",
    bg: compose({ decor: "", ciel: ["#f7f0e2", "#f3e9d6", "#ecdfc6"], astre: { t: 0 }, grain: 14, vignette: 18 }),
    fx: {}, fx_color: "#1856a8", key_sound: "doux",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "vitrines", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "papier", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "papier", titres: "centre", transition: "voile" } },
  { key: "os-stx-bleu", habillage: "verre", name: "Stationexus Bleu", kanji: "藍", tagline: "La palette officielle, côté nuit bleue", base: "neptune", sfx_pack: "s-minimal",
    colors: { bg: "#123f7e", bg2: "#1856a8", brand: "#f3e9d6", brand2: "#e2453a", text: "#fbf6ea", text2: "#bcc9e0", border: "rgba(243,233,214,.22)" },
    font_display: "Michroma", font_body: "Lexend", radius: 12, blur: 12, shadow: 30, souris: "profondeur",
    bg: compose({ decor: "", ciel: ["#0d3570", "#1856a8", "#2a6cc0"], astre: { t: 0 }, grain: 12, vignette: 30 }),
    fx: { stars: 6 }, fx_color: "#f3e9d6", key_sound: "doux",
    blocs: { v: { entete: "discret", une: "ecran", rapide: "vitrines", univers: "carrousel", journal: "liste", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "glisse", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { pos: "fixe", mat: "verre", icones: "objets" }, anim: { parallaxe: "leger", lancement: "envol" }, pages: { panneaux: "verre", titres: "centre", transition: "voile" } },
  // Le lapin « Cool » : anthracite, bleu-vert et une pointe d'orange
  { key: "os-stx-anthracite", habillage: "verre", name: "Stationexus Anthracite", kanji: "炭", tagline: "Anthracite, bleu-vert et une pointe d'orange", base: "neptune", sfx_pack: "s-minimal",
    colors: { bg: "#232425", bg2: "#2e3032", brand: "#2f9aa5", brand2: "#e0621f", text: "#efeae0", text2: "#a9b4b5", border: "rgba(47,154,165,.24)" },
    font_display: "Michroma", font_body: "Lexend", radius: 12, blur: 12, shadow: 34, souris: "profondeur",
    bg: compose({ decor: "", ciel: ["#1c1d1e", "#26292b", "#2c3436"], astre: { t: 0 }, grain: 16, vignette: 34 }),
    fx: {}, fx_color: "#e0621f", key_sound: "mecanique",
    blocs: { v: { entete: "discret", une: "ecran", rapide: "vitrines", univers: "carrousel", journal: "liste", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "glisse", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { pos: "fixe", mat: "verre", icones: "objets" }, anim: { parallaxe: "leger", lancement: "envol" }, pages: { panneaux: "verre", titres: "centre", transition: "voile" } },
];
// Modèles pour démarrer un thème à soi : pas des copies des 10 thèmes, des univers qui vivent avec le temps.
// Chacun porte une collection de décors (matin, journée, crépuscule, nuit — ou au hasard, ou en boucle),
// son effet de souris, ses particules, son pack d'icônes, son lancement, ses blocs et ses sons.
const vie = (decors, mode = "heure", over = {}) => compose({ decor: decors[0], decors: decors.slice(1), decorMode: mode, decorPublic: true, ...over });
export const MODELES = [
  { key: "m-cote", name: "Côte sauvage", kanji: "潮", tagline: "La marée suit l'horloge", base: "neptune", sfx_pack: "s-sirene",
    colors: { bg: "#0f1c2b", bg2: "#16283b", brand: "#ffb27a", brand2: "#7fd3e6", text: "#f3f1ea", text2: "#a9b8c4", border: "rgba(243,241,234,.14)" },
    font_display: "DM Serif Display", font_body: "Manrope", radius: 18, blur: 14, shadow: 30, souris: "profondeur",
    bg: vie(["ocean-baie-aube", "ocean-plage", "ocean-couchant", "ocean-plage-nuit"], "heure", { brume: 10, vignette: 25 }),
    fx: { particles: 10 }, fx_color: "#fff4dc", key_sound: "goutte",
    blocs: { v: { entete: "geant", une: "ecran", rapide: "carnet", univers: "galerie", journal: "polaroids", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", fond: "verre" }, { vision: { espace: "aere" } }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { pos: "dock", mat: "verre", icones: "arrondi" }, anim: { parallaxe: "forte", lancement: "envol" }, pages: { panneaux: "verre", titres: "centre", transition: "fondu" } },
  { key: "m-col", name: "Col des neiges", kanji: "雪", tagline: "Le refuge s'allume quand le soleil tombe", base: "aurum", sfx_pack: "s-cristal",
    colors: { bg: "#121722", bg2: "#1b2230", brand: "#9fd0ff", brand2: "#e8b06a", text: "#eef3fa", text2: "#a2adbd", border: "rgba(159,208,255,.2)" },
    font_display: "Cinzel", font_body: "EB Garamond", radius: 6, blur: 12, shadow: 45, souris: "lampe",
    bg: vie(["hiver-sapins-aube", "hiver-sapins", "hiver-lac", "hiver-nuit"], "heure", { brume: 20, grain: 8, vignette: 45 }),
    fx: { snow: 35 }, fx_color: "#ffffff", key_sound: "machine",
    ambient: [{ id: "rec-tempete", vol: 0.25 }], blocs: { v: { entete: "titre", une: "cadre", sortie: "bandeau", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "lettre", soutien: "bandeau", embarquement: "membre" }, off: [], hab: hab({ entree: "glisse", titre: "barre" }), repos: "incline", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "plein", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "tour" }, pages: { panneaux: "plein", titres: "barre", transition: "voile" } },
  { key: "m-boulevard", name: "Boulevard néon", kanji: "街", tagline: "La ville change d'humeur toutes les heures", base: "megapole", sfx_pack: "s-scifi",
    colors: { bg: "#0b0b16", bg2: "#141427", brand: "#ff4fa3", brand2: "#3fe0ff", text: "#f4f0ff", text2: "#9d98b8", border: "rgba(255,79,163,.22)" },
    font_display: "Oxanium", font_body: "Rajdhani", transform: "uppercase", radius: 4, blur: 10, shadow: 55, souris: "labo",
    bg: vie(["ville-rose", "ville-bleue", "ville-crepuscule", "ville-minuit"], "heure", { grain: 12, vignette: 45 }),
    fx: { rain: 45 }, fx_color: "#9fe9ff", key_sound: "mecanique",
    blocs: { v: { entete: "discret", une: "ecran", sortie: "geant", rapide: "comptoir", univers: "galerie", journal: "cartes", vision: "manifeste" }, off: [], hab: hab({ entree: "glisse", titre: "geant", fond: "verre" }), repos: "", survol: "tourne", etagere: "metal" },
    menu: { pos: "", mat: "transparent", icones: "hexa" }, anim: { parallaxe: "forte", lancement: "plongee" }, pages: { panneaux: "verre", titres: "geant", transition: "iris" } },
  { key: "m-vacances", name: "Grandes vacances", kanji: "夏", tagline: "Des lucioles quand la nuit tombe sur la plaine", base: "biome", sfx_pack: "s-bois",
    colors: { bg: "#13201a", bg2: "#1b2c23", brand: "#ffd45c", brand2: "#7ee08a", text: "#f6f4e8", text2: "#b4bda9", border: "rgba(255,212,92,.2)" },
    font_display: "Righteous", font_body: "Lexend", radius: 20, blur: 10, shadow: 25, souris: "lucioles",
    bg: vie(["ete-plaine", "ete-pic", "ete-plaine-or", "ete-pic-nuit"], "heure", { vignette: 20 }),
    fx: { fireflies: 18 }, fx_color: "#fff3a0", key_sound: "doux",
    blocs: { v: { entete: "geant", une: "cadre", rapide: "cartes", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "balance", survol: "eclaire", etagere: "papier" },
    menu: { pos: "dock", mat: "verre", icones: "pixel" }, anim: { parallaxe: "leger", lancement: "ejecte" }, pages: { panneaux: "papier", titres: "centre", transition: "fondu" } },
  { key: "m-nuages", name: "Mer de nuages", kanji: "雲", tagline: "Au-dessus de tout, le ciel tourne", base: "albatre", sfx_pack: "s-cristal",
    colors: { bg: "#1d1a2b", bg2: "#28243a", brand: "#f6a6c1", brand2: "#a9c7ff", text: "#f7f2fa", text2: "#b8b0c6", border: "rgba(246,166,193,.2)" },
    font_display: "Shippori Mincho", font_body: "Zen Kaku Gothic New", radius: 22, blur: 16, shadow: 20, souris: "profondeur",
    bg: vie(["nuages-rose", "nuages-blanc", "nuages-blanc-or", "nuages-lune"], "heure", { brume: 30, lum: 104 }),
    fx: { petals: 14 }, fx_color: "#ffd1e0", key_sound: "cristal",
    blocs: { v: { entete: "geant", une: "ecran", rapide: "carnet", univers: "accordeon", journal: "polaroids", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "kanji" }, { vision: { espace: "aere" } }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { pos: "dock", mat: "verre", icones: "kanji" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "verre", titres: "centre", transition: "iris" } },
  { key: "m-lointain", name: "Terres lointaines", kanji: "旅", tagline: "Chaque visite, un autre bout du monde", base: "aurum", sfx_pack: "s-heros",
    colors: { bg: "#1a140f", bg2: "#251c15", brand: "#e9a25a", brand2: "#7fb0a6", text: "#f2e8da", text2: "#b5a591", border: "rgba(233,162,90,.2)" },
    font_display: "IM Fell English", font_body: "Spectral", radius: 8, blur: 10, shadow: 40, souris: "lampe",
    bg: vie(["desert", "sommet", "foret-peinte", "ete-orage", "ocean-falaises"], "visite", { grain: 18, vignette: 50 }),
    fx: { embers: 14 }, fx_color: "#ffb36b", key_sound: "machine",
    blocs: { v: { entete: "titre", une: "ecran", rapide: "carnet", univers: "accordeon", journal: "liste", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "glisse", titre: "barre" }), repos: "incline", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "papier", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "papier", titres: "barre", transition: "voile" } },
  { key: "m-archipel", name: "Archipel", kanji: "島", tagline: "On change d'île toutes les six minutes", base: "neptune", sfx_pack: "s-sirene",
    colors: { bg: "#f0f4f1", bg2: "#fbfbf7", brand: "#1f8a8a", brand2: "#e0794c", text: "#1c2a2a", text2: "#5b6b69", border: "rgba(28,42,42,.14)" },
    font_display: "Fraunces", font_body: "Manrope", radius: 16, blur: 10, shadow: 16, souris: "profondeur",
    bg: vie(["ocean-falaises", "ocean-baie", "ete-maison", "ocean-calme", "ete-ciel"], "minutes", { decorMin: 6, vignette: 0 }),
    fx: {}, key_sound: "doux",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu" }, { journal: { titre: "centre" } }), repos: "flotte", survol: "eclaire", etagere: "papier" },
    menu: { pos: "fixe", mat: "papier", icones: "bloc" }, anim: { parallaxe: "leger", lancement: "" }, pages: { panneaux: "papier", titres: "centre", transition: "fondu" } },
  { key: "m-orage", name: "Avant l'orage", kanji: "嵐", tagline: "Le ciel gronde, on clique, il répond", base: "neant", sfx_pack: "s-sacre",
    colors: { bg: "#0d1014", bg2: "#161b21", brand: "#d9e45a", brand2: "#8aa0b8", text: "#e9edf1", text2: "#97a3ae", border: "rgba(217,228,90,.18)" },
    font_display: "Bebas Neue", font_body: "Inter", transform: "uppercase", radius: 2, blur: 8, shadow: 60, souris: "ondes",
    bg: vie(["ete-orage", "ocean-gris", "hiver-glace", "nuages-lune"], "visite", { lum: 82, sat: 85, brume: 25, grain: 20, vignette: 70 }),
    fx: { rain: 70, fog: 25 }, fx_color: "#cfd9e6", key_sound: "mecanique",
    ambient: [{ id: "rec-averse", vol: 0.45 }], blocs: { v: { entete: "discret", une: "ecran", sortie: "geant", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "manifeste" }, off: [], hab: hab({ entree: "glisse", titre: "geant" }), repos: "", survol: "tourne", etagere: "metal" },
    menu: { pos: "", mat: "plein", icones: "8bit" }, anim: { parallaxe: "forte", lancement: "plongee" }, pages: { panneaux: "plein", titres: "geant", transition: "voile" } },
  // Les scènes animées des thèmes classiques, habillées autrement
  { key: "m-glacier", name: "Glacier éternel", kanji: "氷", tagline: "Le froid garde tout intact", base: "glacier", sfx_pack: "s-cristal", souris: "lampe",
    colors: { bg: "#070d12", bg2: "#0f1a22", brand: "#8fd4f0", brand2: "#d6f2ff", text: "#eaf6fb", text2: "#9bb3c0", border: "rgba(143,212,240,.18)" },
    bg: { type: "scene", scene: "glacier", tune: { lum: 105, vit: 70 } }, fx: { snow: 30 }, fx_color: "#e8f6ff", key_sound: "cristal", font_display: "Cinzel", font_body: "Spectral",
    ambient: [{ id: "rec-vent", vol: 0.3 }], blocs: { v: { entete: "titre", une: "cadre", rapide: "vitrines", univers: "accordeon", journal: "liste", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "barre" }), repos: "incline", survol: "eclaire", etagere: "verre" },
    menu: { pos: "fixe", mat: "verre", icones: "bloc" }, anim: { parallaxe: "leger", lancement: "tour" }, pages: { panneaux: "verre", titres: "barre", transition: "voile" } },
  { key: "m-abysse", name: "Grand fond", kanji: "淵", tagline: "Plus on descend, plus ça brille", base: "abysse", sfx_pack: "s-sirene", souris: "profondeur",
    colors: { bg: "#04060d", bg2: "#0b1222", brand: "#4fd6ff", brand2: "#3f86ff", text: "#e8f0ff", text2: "#93a3c0", border: "rgba(79,214,255,.18)" },
    bg: { type: "scene", scene: "abysse", tune: { vit: 80 } }, fx: { particles: 22 }, fx_color: "#7ff0ff", key_sound: "goutte", font_display: "Unbounded", font_body: "Manrope",
    blocs: { v: { entete: "geant", une: "ecran", rapide: "cartes", univers: "galerie", journal: "polaroids", vision: "citation", soutien: "bandeau" }, off: [], hab: hab({ entree: "zoom", fond: "verre" }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { pos: "dock", mat: "verre", icones: "hexa" }, anim: { parallaxe: "forte", lancement: "plongee" }, pages: { panneaux: "verre", titres: "centre", transition: "iris" } },
  { key: "m-elysium", name: "Champs Élysées", kanji: "楽", tagline: "Le jardin des héros au repos", base: "olympe", sfx_pack: "s-heros", souris: "lucioles",
    colors: { bg: "#0b0b0d", bg2: "#16161a", brand: "#e8d9a8", brand2: "#9aa3b1", text: "#f1eee6", text2: "#a9a69c", border: "rgba(232,217,168,.18)" },
    bg: { type: "scene", scene: "olympe" }, fx: { petals: 16 }, fx_color: "#ffe9a8", key_sound: "doux", font_display: "Cormorant Garamond", font_body: "EB Garamond",
    blocs: { v: { entete: "titre", une: "ecran", rapide: "carnet", univers: "accordeon", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "balance", survol: "eclaire", etagere: "papier" },
    menu: { pos: "fixe", mat: "papier", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "papier", titres: "centre", transition: "fondu" } },
  { key: "m-supernova", name: "Supernova", kanji: "爆", tagline: "Une étoile meurt, une Station naît", base: "supernova", sfx_pack: "s-scifi", souris: "ondes",
    colors: { bg: "#0a0503", bg2: "#170b06", brand: "#ff5a1a", brand2: "#ffab4a", text: "#fff0e2", text2: "#c09a80", border: "rgba(255,90,26,.22)" },
    bg: { type: "scene", scene: "supernova" }, fx: { embers: 26 }, fx_color: "#ffb36b", key_sound: "mecanique", font_display: "Anton", font_body: "Inter", transform: "uppercase",
    blocs: { v: { entete: "geant", une: "ecran", sortie: "geant", rapide: "comptoir", univers: "galerie", journal: "cartes", vision: "manifeste" }, off: [], hab: hab({ entree: "glisse", titre: "geant" }), repos: "", survol: "tourne", etagere: "metal" },
    menu: { pos: "", mat: "plein", icones: "cyber" }, anim: { parallaxe: "forte", lancement: "plongee" }, pages: { panneaux: "plein", titres: "geant", transition: "iris" } },
  { key: "m-yorha", name: "Unité 2B", kanji: "機", tagline: "Gloire à l'humanité", base: "yorha", sfx_pack: "s-minimal", souris: "labo",
    colors: { bg: "#d9d2c0", bg2: "#e6e0d0", brand: "#4a4436", brand2: "#8c1d1d", text: "#1a1712", text2: "#5a5446", border: "rgba(26,23,18,.2)" },
    bg: { type: "scene", scene: "yorha" }, fx: {}, key_sound: "machine", font_display: "Michroma", font_body: "Rajdhani",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "vitrines", univers: "galerie", journal: "liste", vision: "manifeste", embarquement: "membre", soutien: "bandeau" }, off: [], hab: hab({ entree: "glisse", titre: "barre" }), repos: "", survol: "tourne", etagere: "metal" },
    menu: { pos: "fixe", mat: "plein", icones: "hud" }, anim: { parallaxe: "leger", lancement: "tour" }, pages: { panneaux: "plein", titres: "barre", transition: "voile" } },
  { key: "m-aincrad", name: "Château flottant", kanji: "城", tagline: "Cent étages, une seule vie", base: "aincradnight", sfx_pack: "s-heros", souris: "lucioles",
    colors: { bg: "#050a16", bg2: "#0c1426", brand: "#39a8ff", brand2: "#ff9a3c", text: "#eaf2ff", text2: "#94a6c4", border: "rgba(57,168,255,.2)" },
    bg: { type: "scene", scene: "aincradnight" }, fx: { fireflies: 16 }, fx_color: "#bfe6ff", key_sound: "cristal", font_display: "Marcellus", font_body: "Lexend",
    blocs: { v: { entete: "titre", une: "ecran", rapide: "vitrines", univers: "galerie", journal: "polaroids", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "zoom" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "dock", mat: "verre", icones: "pixel" }, anim: { parallaxe: "forte", lancement: "envol" }, pages: { panneaux: "verre", titres: "centre", transition: "fondu" } },
  { key: "m-frontiere", name: "Frontière", kanji: "境", tagline: "Au bord de la carte, il reste à écrire", base: "frontiere", sfx_pack: "s-grimoire", souris: "lampe",
    colors: { bg: "#0d0806", bg2: "#1a110c", brand: "#e8692a", brand2: "#4fd6c6", text: "#f6ece2", text2: "#b39c88", border: "rgba(232,105,42,.2)" },
    bg: { type: "scene", scene: "frontiere" }, fx: { particles: 8 }, fx_color: "#ffd8a0", key_sound: "machine", font_display: "IM Fell English", font_body: "Spectral",
    blocs: { v: { entete: "titre", une: "ecran", rapide: "carnet", univers: "accordeon", journal: "liste", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "barre" }), repos: "incline", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "papier", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "papier", titres: "barre", transition: "voile" } },
  { key: "m-helios", name: "Hélios", kanji: "陽", tagline: "Tout tourne autour d'une seule lumière", base: "helios", sfx_pack: "s-crepuscule", souris: "profondeur",
    colors: { bg: "#0a0806", bg2: "#17120c", brand: "#d9a62e", brand2: "#e8524a", text: "#f7efe0", text2: "#b5a58a", border: "rgba(217,166,46,.2)" },
    bg: { type: "scene", scene: "helios" }, fx: { embers: 12 }, fx_color: "#ffd36a", key_sound: "doux", font_display: "Bodoni Moda", font_body: "Manrope",
    blocs: { v: { entete: "geant", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "cartes", vision: "citation", soutien: "bandeau" }, off: [], hab: hab({ entree: "zoom", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "verre" },
    menu: { pos: "dock", mat: "verre", icones: "bloc" }, anim: { parallaxe: "forte", lancement: "envol" }, pages: { panneaux: "verre", titres: "centre", transition: "iris" } },
  // Campus (Konett, CC BY 4.0) et chambres (décors réservés : masqués s'ils ne sont pas là). Aucun décor fait par IA.
  { key: "k-dorm", habillage: "cozy", name: "Dortoir", kanji: "寮", tagline: "La lumière tourne avec la journée, la lampe prend le relais", base: "albatre", sfx_pack: "s-bois",
    colors: { bg: "#f6efe4", bg2: "#fffaf2", brand: "#d0643f", brand2: "#5a8fb0", text: "#2c241d", text2: "#6e6255", border: "rgba(44,36,29,.14)" },
    font_display: "Fredoka", font_body: "Lexend", radius: 16, blur: 10, shadow: 35, souris: "profondeur",
    bg: vie(["konett-dortoir", "konett-dortoir", "konett-dortoir-lampe", "konett-dortoir-lune"], "heure", { grain: 6, vignette: 20 }),
    fx: { particles: 6 }, fx_color: "#fff1d6", key_sound: "lavender",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "carnet", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "cozy", icones: "arrondi" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "cozy", titres: "centre", transition: "fondu" } },
  { key: "k-nuit", habillage: "verre", name: "Nuit blanche", kanji: "夜", tagline: "Encore un chapitre, la lune peut attendre", base: "neant", sfx_pack: "s-crepuscule",
    colors: { bg: "#0e1020", bg2: "#171a30", brand: "#9fb3ff", brand2: "#ffc37a", text: "#eceffd", text2: "#9aa1c2", border: "rgba(159,179,255,.18)" },
    font_display: "Cormorant Garamond", font_body: "Lexend", radius: 14, blur: 10, shadow: 35, souris: "lampe",
    bg: vie(["konett-dortoir-lune", "konett-dortoir-lampe"], "minutes", { decorMin: 6, grain: 8, vignette: 40 }),
    fx: { stars: 10 }, fx_color: "#dfe6ff", key_sound: "doux",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "carnet", univers: "accordeon", journal: "liste", vision: "citation", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "verre", icones: "craie" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "verre", titres: "centre", transition: "voile" } },
  { key: "k-ecole", habillage: "papier", name: "Lycée", kanji: "学", tagline: "La cloche sonne, le préau se vide", base: "albatre", sfx_pack: "s-cristal",
    colors: { bg: "#eef4ec", bg2: "#fbfdf9", brand: "#3f8f5a", brand2: "#e07a5f", text: "#1f2a22", text2: "#5c6b60", border: "rgba(31,42,34,.14)" },
    font_display: "Outfit", font_body: "Lexend", radius: 14, blur: 10, shadow: 35, souris: "profondeur",
    bg: vie(["konett-lycee"], "", { grain: 4, vignette: 15 }),
    fx: { petals: 8 }, fx_color: "#ffd9e2", key_sound: "cozy-candy",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "comptoir", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "papier", icones: "arrondi" }, anim: { parallaxe: "leger", lancement: "envol" }, pages: { panneaux: "papier", titres: "centre", transition: "fondu" } },
  { key: "k-rue", habillage: "verre", name: "Le quartier", kanji: "町", tagline: "Le chemin du retour, sac sur l'épaule", base: "albatre", sfx_pack: "s-moderne",
    colors: { bg: "#eef2f6", bg2: "#fbfcfe", brand: "#d1495b", brand2: "#2e86ab", text: "#1d2430", text2: "#5c6676", border: "rgba(29,36,48,.14)" },
    font_display: "Sora", font_body: "Manrope", radius: 12, blur: 10, shadow: 35, souris: "profondeur",
    bg: vie(["konett-quartier"], "", { grain: 4, vignette: 15 }),
    fx: {}, fx_color: "#ffffff", key_sound: "doux",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "vitrines", univers: "galerie", journal: "cartes", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "verre", icones: "arrondi" }, anim: { parallaxe: "leger", lancement: "envol" }, pages: { panneaux: "verre", titres: "centre", transition: "fondu" } },
  { key: "m-chambre-bleue", habillage: "verre", name: "Chambre bleue", kanji: "青", tagline: "Le soleil traverse la pièce, puis la lampe de bureau", base: "abysse", sfx_pack: "s-piano", prive: true,
    colors: { bg: "#0f1a26", bg2: "#16243a", brand: "#f0a35e", brand2: "#7fb6d9", text: "#eef3f8", text2: "#9fb0c2", border: "rgba(127,182,217,.18)" },
    font_display: "Fraunces", font_body: "Lexend", radius: 12, blur: 10, shadow: 35, souris: "lampe",
    bg: vie(["ch-bleue-matin", "ch-bleue-jour", "ch-bleue-soir", "ch-bleue-nuit"], "heure", { grain: 6, vignette: 30 }),
    fx: { particles: 5 }, fx_color: "#ffe2b8", key_sound: "doux",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "carnet", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "verre", icones: "carnet" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "verre", titres: "centre", transition: "fondu" } },
  { key: "m-studio-vert", habillage: "cozy", name: "Studio vert", kanji: "緑", tagline: "Des plantes, un lit fait, la journée devant soi", base: "biome", sfx_pack: "s-bois", prive: true,
    colors: { bg: "#f1f5ee", bg2: "#fbfdf9", brand: "#4e8f6a", brand2: "#d98b4e", text: "#1f2a24", text2: "#5b6a60", border: "rgba(31,42,36,.14)" },
    font_display: "Fredoka", font_body: "Manrope", radius: 16, blur: 10, shadow: 35, souris: "profondeur",
    bg: vie(["ch-verte-matin", "ch-verte-jour", "ch-verte-soir", "ch-verte-nuit"], "heure", { grain: 6, vignette: 20 }),
    fx: { particles: 4 }, fx_color: "#fff4d6", key_sound: "lavender",
    blocs: { v: { entete: "discret", une: "cadre", rapide: "carnet", univers: "galerie", journal: "polaroids", vision: "lettre", soutien: "lettre" }, off: [], hab: hab({ entree: "fondu", titre: "centre" }), repos: "flotte", survol: "eclaire", etagere: "bois" },
    menu: { pos: "fixe", mat: "cozy", icones: "arrondi" }, anim: { parallaxe: "leger", lancement: "feuillette" }, pages: { panneaux: "cozy", titres: "centre", transition: "fondu" } },
  // Les thèmes Nexus OS arrivés depuis la 0.81 servent aussi de modèles : on part de leur ambiance pour faire la sienne
  ...["os-cozy", "os-holo", "os-tengoku", "os-sakura", "os-pluie", "os-clairiere", "os-prairie", "os-cosmos", "os-retro", "os-jardins", "os-belle", "os-vienne", "os-estampe", "os-nocturne", "os-nostalgie", "os-sanspeur", "os-grandtour", "os-edo", "os-soirs", "os-espaces", "os-orbite", "os-stx-creme", "os-stx-bleu", "os-stx-anthracite", "os-hiver-neige", "os-hiver-crepuscule", "os-hiver-lune", "os-hiver-villes", "os-terres", "os-brumes", "os-neo"]
    .map((k) => PRESETS.find((p) => p.key === k)).filter(Boolean).map((p) => ({ ...p, key: "mo-" + p.key.slice(3), from: p.key })),
];
// Comment chaque thème habille les autres pages
const PAGES_OF = { "os-ciel": ["papier", "centre", "fondu"], "os-salon": ["plein", "barre", "fondu"], "os-brume": ["verre", "centre", "iris"], "os-royaume": ["plein", "barre", "voile"], "os-maudites": ["verre", "geant", "iris"],
  "os-seance": ["plein", "geant", "voile"], "os-tokyo": ["verre", "barre", "voile"], "os-foret": ["verre", "centre", "fondu"], "os-labo": ["terminal", "barre", "voile"], "os-ocean": ["verre", "centre", "fondu"] };
PRESETS.forEach((p) => { const g = PAGES_OF[p.key]; if (g) p.pages = { panneaux: g[0], titres: g[1], transition: g[2] }; });
// Fond chargé (tableau, pixel art, scène animée, vidéo) : sans surface, le texte devient illisible.
// Tout bloc et toute page laissés « sans fond » reçoivent du verre par défaut (un choix explicite reste respecté).
export const bgBusy = (bg) => !!bg && (bg.type === "compose" ? !!(bg.layers?.decor || bg.layers?.decors?.length) : bg.type !== "gradient" && bg.type !== "color");
// La matière suit la DA du thème : papier pour les habillages de papier, surface pleine pour les habillages solides, verre sinon.
const FOND_DA = { papier: "papier", washi: "papier", grimoire: "papier", cozy: "papier", artiste: "papier", musee: "plein", borne: "plein", terminal: "plein", holo: "plein" };
const lisible = (p) => {
  if (!bgBusy(p.bg)) return p;
  const f = FOND_DA[p.habillage] || "verre";
  const hb = p.blocs?.hab;
  if (hb) KEYS.forEach((k) => { hb[k] = { ...(hb[k] || {}) }; if (!hb[k].fond) hb[k].fond = f; });
  else if (p.blocs) p.blocs.hab = hab({ fond: f });
  p.pages = { ...(p.pages || {}) }; if (!p.pages.panneaux) p.pages.panneaux = f === "papier" ? "papier" : f;
  return p;
};
PRESETS.forEach(lisible); MODELES.forEach(lisible);
// 31 déc. : le rayon vient du style du thème (lib/blocs.js), pour aller avec ses cartes ; l'artiste le change dans l'éditeur
[...PRESETS, ...MODELES].forEach((t) => { if (t.blocs) delete t.blocs.etagere; });
for (let i = MODELES.length - 1; i >= 0; i--) { const L = MODELES[i].bg?.layers; if (MODELES[i].prive && !(L && decorOf(L.decor))) MODELES.splice(i, 1); }
// Les 10 thèmes Nexus OS, intégrés au code : on peut les retoucher (la retouche est enregistrée par-dessus)
export const isOsKey = (k) => typeof k === "string" && k.startsWith("os-");
const OS_BY_KEY = Object.fromEntries(PRESETS.map((p) => [p.key, p]));
export const osTheme = (k) => OS_BY_KEY[k] || null;
export const newTheme = (over = {}) => ({ ...BLANK, ...over, colors: { ...BLANK.colors, ...(over.colors || {}) }, bg: { ...BLANK.bg, ...(over.bg || {}) }, fx: { ...(over.fx || {}) } });

// Store partagé (thèmes en base + brouillon d'aperçu)
// Cache local : le thème retouché s'applique dès le démarrage, sans flash du thème d'origine
const CACHE = "nx-themes-cache";
let state = { docs: [], hidden: [], draft: null };
try { const c = JSON.parse(localStorage.getItem(CACHE)); if (c?.docs) state = { ...state, docs: c.docs, hidden: c.hidden || [], leger: !!c.leger }; } catch (_) {}
const subs = new Set();
const emit = (p) => {
  state = { ...state, ...p }; subs.forEach((f) => f());
  if (p.docs) try { localStorage.setItem(CACHE, JSON.stringify({ docs: state.docs, hidden: state.hidden, leger: state.leger })); } catch (_) {}
};
const sub = (f) => { subs.add(f); return () => subs.delete(f); };
export const useThemeState = () => useSyncExternalStore(sub, () => state);
export const docDe = (key) => state.docs.find((x) => x.key === key);
export const poserDoc = (d) => emit({ docs: [...state.docs.filter((x) => x.key !== d.key), d] }); // à l'écran tout de suite ; l'envoi est fait par celui qui appelle
export const setDraft = (draft) => emit({ draft });
export async function loadThemes(admin) {
  try {
    if (admin) { const docs = (await api.get("/admin/themes")).data; emit({ docs, hidden: docs.filter((d) => d.enabled === false).map((d) => d.key) }); const l = (await api.get("/themes")).data; if (!!l.leger !== !!state.leger) emit({ docs: state.docs, leger: !!l.leger }); }
    else { const d = (await api.get("/themes")).data; emit({ docs: d.themes, hidden: d.hidden, leger: !!d.leger }); }
  } catch (_) {}
}
export const saveTheme = async (t) => { const d = (await api.put(`/admin/themes/${t.key}`, t)).data; emit({ docs: [...state.docs.filter((x) => x.key !== t.key), d] }); return d; };
// une récompense de quête : un thème d'origine (masqué par défaut) apparaît dans la liste, sans toucher au reste de son réglage
export const debloquerTheme = async (key) => { const d = state.docs.find((x) => x.key === key); if (d && (d.purged || (d.enabled === true && !d.deleted))) return d; /* supprimé définitivement : ne revient pas */ return saveTheme({ ...(d || { key }), enabled: true, deleted: false }); };
export const deleteTheme = async (key) => { await api.delete(`/admin/themes/${key}`); emit({ docs: state.docs.filter((x) => x.key !== key) }); };
export const isCustomKey = (k) => typeof k === "string" && k.startsWith("c-");
export const themeDef = (key, s = state) => {
  const d = s.draft?.key === key ? s.draft : s.docs.find((x) => x.key === key);
  if (isOsKey(key)) return d ? { ...OS_BY_KEY[key], ...d } : OS_BY_KEY[key] || null;
  return d || null;
};
export const baseOf = (key) => { const d = themeDef(key); return isCustomKey(key) || isOsKey(key) ? d?.base || "abysse" : key; };
// Scène animée du fond : celle choisie dans l'éditeur, sinon celle du thème de base
export const sceneOf = (key) => { const d = themeDef(key); return (d?.bg?.type || "scene") === "scene" && d?.bg?.scene ? d.bg.scene : baseOf(key); };
const swatchOf = (d) => [d.colors?.bg, d.colors?.brand, d.colors?.brand2];

// Liste fusionnée pour tous les sélecteurs de thèmes
// Les thèmes d'origine sont masqués par défaut : les 10 thèmes Nexus OS montrent ce que la Station sait faire.
// Un thème d'origine redevient visible quand on l'active dans Nexus OS.
export const DEFAULT_MASKED = THEMES.map((t) => t.key);
// un nouvel artiste commence avec six thèmes ; les autres s'allument quand on veut
export const THEMES_DEPART = ["os-ciel", "os-salon", "os-brume", "os-clairiere", "os-pluie", "os-nocturne"];
export const osList = (s = state) => PRESETS.map((p) => { const d = s.docs.find((x) => x.key === p.key); const t = d ? { ...p, ...d } : p; return { key: p.key, name: t.name, kanji: t.kanji, tagline: t.tagline, swatch: t.colors ? swatchOf(t) : THEMES.find((x) => x.key === t.base)?.swatch || [], enabled: (d?.enabled ?? (!s.leger || THEMES_DEPART.includes(p.key))) !== false && !d?.deleted, deleted: !!d?.deleted }; });
export function useThemeList() {
  const s = useThemeState();
  const over = (t) => { const d = s.docs.find((x) => x.key === t.key); return d?.colors ? { ...t, name: d.name || t.name, kanji: d.kanji || t.kanji, tagline: d.tagline || t.tagline, swatch: swatchOf(d) } : t; };
  const masked = (t) => DEFAULT_MASKED.includes(t.key) && !s.docs.some((d) => d.key === t.key && d.enabled === true);
  const os = osList(s).filter((t) => t.enabled && !s.hidden.includes(t.key));
  const gone = (k) => s.docs.some((d) => d.key === k && d.deleted);
  const builtins = THEMES.filter((t) => !s.hidden.includes(t.key) && !masked(t) && !gone(t.key)).map(over);
  const customs = s.docs.filter((d) => isCustomKey(d.key) && d.enabled !== false).map((d) => ({ key: d.key, name: d.name, kanji: d.kanji, tagline: d.tagline || "Thème personnalisé", swatch: swatchOf(d) }));
  return [...os, ...builtins, ...customs];
}

// Valeurs CSS d'un thème
export function cssVars(d) {
  const v = {};
  Object.entries(VAR_MAP).forEach(([k, n]) => { if (d.colors?.[k]) v[n] = d.colors[k]; });
  if (d.font_display) v["--font-display"] = `"${d.font_display}",sans-serif`;
  if (d.font_body) v["--font-body"] = `"${d.font_body}",sans-serif`;
  if (d.transform) v["--display-transform"] = d.transform;
  if (d.spacing != null) v["--display-spacing"] = d.spacing + "em";
  if (d.radius != null) v["--radius-base"] = d.radius + "px";
  if (d.border_w != null) v["--border-width"] = d.border_w + "px";
  if (d.shadow != null) v["--shadow-1"] = `0 10px ${Math.round(d.shadow * 0.7)}px color-mix(in srgb,${d.colors?.brand || "var(--brand)"} ${Math.round(d.shadow * 0.5)}%,transparent)`;
  if (d.blur != null) v["--nx-blur"] = d.blur + "px";
  return v;
}
export const fontHref = (fs) => `https://fonts.googleapis.com/css2?${[...new Set(fs.filter(Boolean))].map((f) => `family=${f.replace(/ /g, "+")}:wght@400;600;700`).join("&")}&display=swap`;

// Sons du clavier synthétisés (façon Opera GX)
let ctx;
// le son du clavier choisi par chacun (dans ce navigateur) : il passe avant celui du thème ; vide = celui du thème
export const clavierPerso = () => { try { return localStorage.getItem("nx-clavier") || ""; } catch (_) { return ""; } };
export const setClavierPerso = (k) => { try { if (k) localStorage.setItem("nx-clavier", k); else localStorage.removeItem("nx-clavier"); } catch (_) { /* rien */ } window.dispatchEvent(new Event("nx-clavier")); };
export function keySound(kind, vol = 0.5, enter = false, touche = "") {
  if (!kind || kind === "none") return;
  // les claviers enregistrés ; tant que leur son n'est pas arrivé (ou sur une Station qui ne les a pas), une frappe feutrée
  if (kind === "lavender" || kind === "cozy-candy") { if (window.__nxClavierEnr?.(kind, touche || (enter ? "Enter" : ""), vol)) return; kind = "doux"; }
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime; const g = ctx.createGain(); g.connect(ctx.destination);
    const osc = (type, f1, f2, d, a = 0.3) => { const o = ctx.createOscillator(); const og = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); og.gain.setValueAtTime(a * vol, t); og.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(og).connect(g); o.start(t); o.stop(t + d + 0.02); };
    const noise = (d, f, a = 0.4, q = 1) => { const b = ctx.createBuffer(1, ctx.sampleRate * d, ctx.sampleRate); const ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length) ** 3; const s = ctx.createBufferSource(); s.buffer = b; const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = q; const ng = ctx.createGain(); ng.gain.value = a * vol; s.connect(bp).connect(ng).connect(g); s.start(t); };
    const j = 0.92 + Math.random() * 0.16;
    if (kind === "mecanique") { noise(0.035, 3200 * j, 0.9, 0.8); osc("triangle", 180 * j, 90, 0.05, 0.25); }
    else if (kind === "machine") { noise(0.03, 2400 * j, 1, 1.4); osc("square", 900 * j, 600, 0.02, 0.06); if (enter) osc("sine", 2100, 2090, 0.6, 0.18); }
    else if (kind === "bulle") osc("sine", 700 * j, 1400 * j, 0.08, 0.35);
    else if (kind === "cristal") { osc("sine", 2600 * j, 2550, 0.25, 0.12); osc("sine", 3900 * j, 3850, 0.18, 0.05); }
    else if (kind === "laser") osc("sawtooth", 1800 * j, 120, 0.09, 0.08);
    else if (kind === "doux") noise(0.05, 1200 * j, 0.6, 0.5);
    else if (kind === "8bit") osc("square", 880 * j * (enter ? 1.5 : 1), 880 * j, 0.05, 0.08);
    else if (kind === "goutte") osc("sine", 1300 * j, 400, 0.12, 0.3);
  } catch (_) {}
}
