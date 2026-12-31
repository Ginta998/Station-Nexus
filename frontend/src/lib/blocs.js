import { useApp } from "@/context/AppContext";
import { useThemeState, themeDef } from "@/lib/themeStore";

// Nexus OS : l'accueil est une suite de blocs. Chaque thème choisit leur ordre, ceux qu'il montre,
// la présentation de chacun et son habillage (largeur, fond, titre, entrée, espacement).
// Sans réglage, on retrouve exactement la Station d'origine.
// v : [clé, nom, description] ; la première présentation est celle d'origine.
export const BLOCS = [
  { key: "entete", label: "En-tête", kj: "頭", v: [["titre", "Titre", "Le nom du thème et sa devise"], ["geant", "Géant", "Le nom du thème en très grand, sur toute la largeur"], ["discret", "Discret", "Une ligne fine, alignée à gauche"]] },
  { key: "une", label: "La une", kj: "一", v: [["plein", "Plein écran", "L'image d'un bord à l'autre, sous le menu"], ["ecran", "Écran", "L'image en grand, le texte dessus, des traits sur le côté"], ["cadre", "Encadrée", "Tirage encadré sous une lampe à tableau"], ["eventail", "Éventail", "La création en grand, les autres dépassent derrière"]] },
  { key: "sortie", label: "Compte à rebours", kj: "次", v: [["carte", "Carte", "L'affiche et le compte à rebours"], ["geant", "Géant", "Les chiffres en très grand, comme au cinéma"], ["bandeau", "Bandeau", "Une ligne fine qui ne prend pas de place"]] },
  { key: "sorties", label: "Dernières sorties", kj: "新", v: [["rangee", "Rangée", "Ce qui vient de sortir, côte à côte"], ["grande", "En grand", "La dernière sortie en grand, les autres dessous"], ["liste", "Liste", "Une ligne par sortie, avec sa date"]] },
  { key: "rapide", label: "Accès rapide", kj: "続", off: true, v: [["cartes", "Cartes", "Les œuvres commencées, en cartes"], ["comptoir", "Comptoir", "Posées comme des objets, avec leur étiquette"], ["vitrines", "Vitrines", "Chaque œuvre tourne sous sa lampe, avec sa fiche"], ["carnet", "Carnet", "Une liste douce, avec la progression de chaque œuvre"]] },
  { key: "explorer", label: "Explorer", kj: "探", v: [["rayons", "Explorer", "La recherche, Ta pile et tes œuvres"]] },
  { key: "univers", label: "Les univers", kj: "世界", off: true, v: [["accordeon", "Accordéon", "Des panneaux côte à côte qui s'ouvrent, chacun mène à son univers"], ["galerie", "Galerie", "Une carte par univers, ses œuvres en éventail"], ["carrousel", "Carrousel", "De grandes cartes qu'on fait glisser, une par univers"]] },
  { key: "journal", label: "Journal de bord", kj: "録", v: [["cartes", "Cartes", "Les derniers billets en cartes"], ["liste", "Liste", "Une ligne par billet, avec sa date"], ["polaroids", "Polaroïds", "Des photos posées de travers, comme sur un bureau"]] },
  { key: "vision", label: "La vision", kj: "志", v: [["manifeste", "Manifeste", "Le texte dans sa carte"], ["citation", "Citation", "Le titre en très grand, centré, sans cadre"], ["lettre", "Lettre", "Une feuille de papier posée sur la page"]] },
  { key: "embarquement", label: "Carte d'embarquement", kj: "搭乗", v: [["billet", "Billet", "Le profil du visiteur en billet"], ["membre", "Carte de membre", "Une carte plastifiée, plus sobre"]] },
  { key: "soutien", label: "Soutien", kj: "援", v: [["appel", "Appel", "Grand titre et bouton"], ["lettre", "Lettre", "Un mot sur papier, plus doux"], ["bandeau", "Bandeau", "Une ligne discrète avec le bouton"]] },
];
// Habillage commun à tous les blocs ("" = comme à l'origine)
export const HAB = {
  largeur: { label: "Largeur", o: [["", "Colonne"], ["plein", "Plein écran"]] },
  fond: { label: "Fond", o: [["", "Aucun"], ["verre", "Verre"], ["plein", "Surface"], ["couleur", "Couleur"], ["papier", "Papier"]] },
  titre: { label: "Titre", o: [["", "Discret"], ["geant", "Géant"], ["kanji", "Kanji"], ["barre", "Barré"], ["centre", "Centré"]] },
  entree: { label: "Entrée", o: [["", "Aucune"], ["fondu", "Fondu"], ["glisse", "Glisse"], ["zoom", "Zoom"]] },
  espace: { label: "Espace", o: [["serre", "Serré"], ["", "Normal"], ["aere", "Aéré"]] },
};
export const OBJ_REPOS = [["", "Immobile"], ["balance", "Balancement"], ["flotte", "Flottement"], ["incline", "Incliné"]];
export const OBJ_SURVOL = [["", "Se lève"], ["eclaire", "S'éclaire"], ["reflet", "Un reflet passe"], ["suit", "Suit le doigt"], ["agrandit", "S'agrandit"], ["tourne", "Tourne"], ["bascule", "Bascule"], ["aucun", "Immobile"]];
// Les cartes et les objets de l'Explorer (30 déc., Brichel : l'éditeur de thème suit les nouvelles vues). "" = d'origine.
export const CARTE = {
  dessin: { label: "Dessin de la carte", o: [["nue", "Nue"], ["nexus", "Nexus"], ["signal", "Signal"], ["sceau", "Sceau"], ["carte", "Carte à tenir"]] },
  forme: { label: "Forme", o: [["theme", "Celle du thème"], ["droits", "Nette"], ["doux", "Douce"], ["ronds", "Ronde"], ["arche", "Arche"], ["coupe", "Tranchée"], ["biseau", "Biseautée"], ["crans", "Pixel"]] },
  matiere: { label: "Matière", o: [["nue", "L'image seule"], ["verre", "Verre"], ["papier", "Papier"], ["bois", "Bois"], ["metal", "Métal"], ["dore", "Dorée"], ["cuir", "Cuir"]] },
  contour: { label: "Contour", o: [["filet", "Filet de lumière"], ["trait", "Trait fin"], ["coins", "Coins"], ["aucun", "Aucun"]] },
  reflet: { label: "Lumière qui passe sur l'œuvre", o: [["passe", "Blanche"], ["irise", "Irisée"], ["doux", "Légère"], ["aucun", "Aucune"]] },
  vedette: { label: "L'œuvre choisie", o: [["avance", "Elle avance un peu"], ["sombre", "Les autres s'assombrissent"], ["aucune", "Comme les autres"]] },
  marque: { label: "Repère sur l'œuvre choisie", o: [["aucun", "Aucun"], ["rayon", "Le rayon s'éclaire"], ["equerres", "Équerres"], ["trait", "Trait"], ["halo", "Halo"], ["fleche", "Flèche"]] },
  pose: { label: "Rangées de cartes", o: [["droites", "De face"], ["eventail", "En éventail"], ["tranches", "Sur la tranche"]] },
  poseo: { label: "Rangées d'objets", o: [["droites", "De face"], ["eventail", "En éventail"], ["tranches", "Sur la tranche"]], d: "tranches" },
  miroir: { label: "Leur reflet au sol", o: [["non", "Non"], ["oui", "Oui"]] },
  fond: { label: "Derrière la rangée", o: [["rien", "Rien"], ["oeuvre", "L'image de l'œuvre choisie"]] },
  lumiere: { label: "Lumière derrière", o: [["aucune", "Aucune"], ["lueur", "Lueur"], ["neon", "Néon"], ["contre", "Contre-jour"], ["sol", "Au sol"], ["lampe", "Lampe"], ["respire", "Qui respire"]] },
  couleur: { label: "Couleur de la lumière", o: [["theme", "Du thème"], ["accent", "Seconde couleur"], ["blanche", "Blanche"], ["chaude", "Chaude"]] },
  force: { label: "Force de la lumière", o: [["douce", "Douce"], ["normale", "Normale"], ["forte", "Forte"]], d: "normale" },
  image: { label: "Image au repos", o: [["nature", "Naturelle"], ["nb", "Noir et blanc"], ["teinte", "Teintée"], ["autres", "Les autres s'assombrissent"]] },
  titre: { label: "Titre", o: [["dessous", "Sous la carte"], ["dessus", "Sur l'image"], ["survol", "Quand on la touche"]] },
  arrivee: { label: "Arrivée", o: [["devoile", "Se dévoile"], ["monte", "Monte"], ["fondu", "Fondu"], ["retourne", "Se retourne"], ["aucune", "Directe"]] },
  taille: { label: "Taille", o: [["petites", "Petites"], ["moyennes", "Moyennes"], ["grandes", "Grandes"]], d: "moyennes" },
  angle: { label: "Objets vus", o: [["face", "De face"], ["leger", "Tournés un peu"], ["plus", "Bien tournés"]], d: "leger" },
};
// Des styles entiers : chaque thème de la Station a le sien, et l'éditeur les propose d'un geste. sv : ce qui se passe quand on touche la carte.
export const STYLES_CARTE = {
  origine: { nom: "Station", sv: "", c: { dessin: "nexus", marque: "rayon", contour: "aucun", fond: "oeuvre" } },
  tenir: { nom: "Carte à tenir", sv: "", c: { dessin: "carte", contour: "aucun" } },
  signal: { nom: "Signal", sv: "", c: { dessin: "signal", marque: "trait", contour: "aucun" } },
  console: { nom: "Console", sv: "", c: { forme: "droits", contour: "aucun", lumiere: "aucune", vedette: "sombre", miroir: "oui", fond: "oeuvre" } },
  eventail: { nom: "Éventail", sv: "", c: { dessin: "sceau", marque: "halo", poseo: "eventail", fond: "oeuvre", forme: "droits", contour: "aucun", lumiere: "aucune", pose: "eventail", vedette: "avance", miroir: "oui" } },
  nexus: { nom: "Nexus", sv: "reflet", c: { dessin: "nexus", marque: "rayon", forme: "coupe", contour: "filet", lumiere: "neon", force: "douce" } },
  cristal: { nom: "Cristal", sv: "suit", c: { reflet: "irise", forme: "ronds", matiere: "verre", contour: "filet", lumiere: "lueur" } },
  brume: { nom: "Brume", sv: "", c: { forme: "arche", contour: "aucun", lumiere: "respire", force: "douce" } },
  astre: { nom: "Astre", sv: "eclaire", c: { forme: "doux", contour: "filet", lumiere: "contre", force: "forte" } },
  tirage: { nom: "Tirage papier", sv: "", c: { reflet: "doux", forme: "droits", matiere: "papier", contour: "aucun", lumiere: "aucune" } },
  estampe: { nom: "Estampe", sv: "", c: { reflet: "doux", forme: "droits", contour: "trait", lumiere: "aucune" } },
  musee: { nom: "Musée", sv: "eclaire", c: { forme: "droits", matiere: "dore", contour: "aucun", lumiere: "lampe", couleur: "chaude" } },
  foyer: { nom: "Foyer", sv: "", c: { forme: "doux", matiere: "bois", contour: "aucun", lumiere: "lueur", couleur: "chaude", force: "douce" } },
  grimoire: { nom: "Grimoire", sv: "bascule", c: { forme: "biseau", matiere: "cuir", contour: "aucun", lumiere: "respire", force: "douce" } },
  borne: { nom: "Borne d'arcade", sv: "agrandit", c: { forme: "crans", contour: "trait", lumiere: "neon" } },
  terminal: { nom: "Terminal", sv: "eclaire", c: { forme: "coupe", contour: "coins", lumiere: "lueur", force: "douce" } },
  seance: { nom: "Salle obscure", sv: "agrandit", c: { forme: "droits", contour: "aucun", lumiere: "sol", image: "autres" } },
  lame: { nom: "Lame", sv: "tourne", c: { forme: "biseau", contour: "trait", lumiere: "contre", force: "douce" } },
};
const STYLE_DE = { "os-ciel": "tirage", "os-salon": "foyer", "os-brume": "brume", "os-royaume": "estampe", "os-maudites": "lame", "os-veilleurs": "lame", "os-samhain": "grimoire", "os-apogee": "nexus", "os-nebuleuse": "cristal", "os-astre": "astre", "os-seance": "seance", "os-tokyo": "nexus", "os-foret": "brume", "os-labo": "terminal", "os-ocean": "cristal", "os-cozy": "foyer", "os-holo": "nexus", "os-tengoku": "lame", "os-sakura": "brume", "os-pluie": "foyer", "os-clairiere": "tirage", "os-prairie": "tirage", "os-cosmos": "cristal", "os-retro": "borne", "os-jardins": "tirage", "os-belle": "musee", "os-grandtour": "tirage", "os-edo": "estampe", "os-soirs": "brume", "os-espaces": "tirage", "os-vienne": "musee", "os-hiver-neige": "tirage", "os-hiver-crepuscule": "musee", "os-hiver-lune": "brume", "os-hiver-villes": "musee", "os-terres": "grimoire", "os-brumes": "nexus", "os-neo": "nexus", "os-estampe": "estampe", "os-nocturne": "astre", "os-nostalgie": "tirage", "os-sanspeur": "grimoire", "os-orbite": "cristal" };
export const styleDe = (cle, raw) => STYLES_CARTE[raw?.style] || STYLES_CARTE[STYLE_DE[cle]] || STYLES_CARTE.origine;
// Le rayon (31 déc., Brichel) : le sien d'origine, exactement comme avant, et ses matières. La planche est une option, avec sa propre matière.
export const ETAGERES = [["", "D'origine"], ["bois", "Bois"], ["verre", "Verre"], ["metal", "Métal"], ["papier", "Papier"], ["planche", "Planche"], ["aucune", "Aucun"]];
export const PLANCHES = [["", "De la Station"], ["bois", "Bois"], ["verre", "Verre"], ["metal", "Métal"], ["papier", "Papier"]];
// Le cadre de la Station (toutes les pages)
export const MENU = {
  pos: { label: "Position", o: [["", "En haut"], ["fixe", "En haut, fixé"], ["dock", "Dock en bas"]] },
  mat: { label: "Matière", o: [["", "D'origine"], ["verre", "Verre"], ["plein", "Plein"], ["papier", "Papier"], ["transparent", "Transparent"], ["cozy", "Cozy (carnet)"], ["holo", "Holo (hologramme)"], ["musee", "Musée (velours et or)"], ["grimoire", "Grimoire (cuir)"], ["borne", "Borne d'arcade"], ["washi", "Washi"], ["terminal", "Terminal"], ["artiste", "Atelier d'artiste (bois)"]] },
  icones: { label: "Icônes", o: [["", "D'origine"], ["arrondi", "Arrondi"], ["pixel", "Pixel"], ["cyber", "Cyber"], ["carnet", "Carnet"], ["8bit", "8-bit"], ["bloc", "Bloc"], ["hud", "HUD"], ["hexa", "Hexa"], ["pinceau", "Pinceau"], ["craie", "Craie"], ["aventure", "Aventure"], ["objets", "Pixel objets"], ["kanji", "Kanji"], ["texte", "Texte"]] },
  cadre: { label: "Boutons", o: [["", "Avec cadre"], ["sans", "Sans cadre"], ["rond", "Ronds"]] },
  tiroir: { label: "Tiroir du menu · matière", o: [["", "Techno"], ["verre", "Verre"], ["papier", "Papier"], ["plein", "Plein"], ["minimal", "Minimal"]] },
  tiroir_pos: { label: "Tiroir du menu · apparition", o: [["", "Glisse du côté"], ["haut", "Tombe du haut"], ["centre", "S'ouvre au centre"], ["plein", "Plein écran"]] },
  voile: { label: "Voile derrière le menu", o: [["", "Flou"], ["sombre", "Sombre"], ["trame", "Trame"], ["aucun", "Rien"]] },
};
// Les fenêtres par-dessus la Station (profil, connexion, partage, lecture, planning…)
export const FENETRES = {
  mat: { label: "Matière des fenêtres", o: [["", "D'origine"], ["techno", "Techno"], ["verre", "Verre"], ["papier", "Papier"], ["plein", "Plein"], ["minimal", "Minimal"]] },
  voile: { label: "Voile derrière les fenêtres", o: [["", "D'origine"], ["flou", "Flou"], ["sombre", "Sombre"], ["trame", "Trame"], ["aucun", "Rien"]] },
  anim: { label: "Apparition des fenêtres", o: [["", "D'origine"], ["monte", "Monte du bas"], ["zoom", "Zoom"], ["fondu", "Fondu"], ["glisse", "Glisse du côté"]] },
};
// Les autres pages (Journal, Planning, Soutien, À propos…)
// Le panneau posé sous le texte des pages, pour qu'il reste lisible sur n'importe quel fond
const LECTURE = [["", "Verre (par défaut)"], ["papier", "Papier"], ["plein", "Plein"], ["aucun", "Aucun (fond nu)"]];
export const PAGES = {
  panneaux: { label: "Panneaux", o: [["", "D'origine"], ["verre", "Verre"], ["papier", "Papier"], ["plein", "Plein"], ["cozy", "Cozy (cadres de bois)"], ["holo", "Holo (cartes holographiques)"], ["musee", "Musée (cadres dorés)"], ["grimoire", "Grimoire (cuir et parchemin)"], ["borne", "Borne d'arcade (CRT)"], ["washi", "Washi (papier japonais)"], ["terminal", "Terminal (phosphore)"], ["artiste", "Atelier d'artiste (toile)"]] },
  titres: { label: "Titres", o: [["", "D'origine"], ["geant", "Géants"], ["centre", "Centrés"], ["barre", "Barrés"]] },
  lecture_a_propos: { label: "Panneau de lecture · À propos", o: LECTURE },
  lecture_journal: { label: "Panneau de lecture · Journal de bord", o: LECTURE },
  lecture_planning: { label: "Panneau de lecture · Planning", o: LECTURE },
  lecture_etagere: { label: "Panneau de lecture · Étagère", o: LECTURE },
  lecture_partager: { label: "Panneau de lecture · Partager", o: LECTURE },
  lecture_autres: { label: "Panneau de lecture · Autres pages", o: LECTURE },
  transition: { label: "Passage d'une page à l'autre", o: [["", "Direct"], ["fondu", "Fondu"], ["voile", "Voile"], ["iris", "Iris"], ["eyecatch", "Eyecatch (anime 80s)"]] },
};
// Le mouvement de la page
export const ANIM = {
  defile: { label: "Défilement", o: [["", "Libre"], ["sections", "Section par section"]] },
  parallaxe: { label: "Parallaxe", o: [["", "Aucune"], ["leger", "Légère"], ["forte", "Forte"]] },
  lancement: { label: "Entrée dans une œuvre (toujours autour de l'objet)", o: [["", "Il s'ouvre"], ["tour", "Il tourne, puis s'ouvre"], ["plongee", "On entre dedans"], ["envol", "Il vient vers toi"], ["feuillette", "On le feuillette"], ["ejecte", "Il s'éjecte"]] },
};
export const DEFAULT_ORDER = BLOCS.map((b) => b.key);
export const blocOf = (k) => BLOCS.find((b) => b.key === k);

// ce que l'Explorer, la page d'une œuvre et les sorties posent sur leur racine : tout le style est en CSS
// les cartes et les objets n'ont pas la même rangée par défaut : les cartes de face, les objets sur la tranche (Brichel, 31 déc.)
export const lookDe = (look, objets) => (objets ? { ...look, carte: { ...look.carte, pose: look.carte.poseo } } : look);
export const attrsCarte = (r) => ({ "data-sv": r.touche || "leve", "data-ds": r.carte.dessin, "data-mq": r.carte.marque, "data-fo": r.carte.dessin === "nue" ? r.carte.forme : r.carte.dessin === "carte" ? "ronds" : "droits", "data-ma": r.carte.dessin === "nue" ? r.carte.matiere : "nue", "data-ct": r.carte.dessin === "nue" ? r.carte.contour : "aucun", "data-lu": r.carte.lumiere, "data-lc": r.carte.couleur, "data-lf": r.carte.force, "data-im": r.carte.image, "data-ti": r.carte.titre, "data-ar": r.carte.arrivee, "data-an": r.carte.angle, "data-et": ["planche", "aucune"].includes(r.etagere) ? r.etagere : "bac", "data-pm": r.planche || "", "data-rf": r.carte.reflet, "data-ve": r.carte.vedette, "data-po": r.carte.pose, "data-mi": r.carte.miroir, "data-fd": r.carte.fond });

// Réglage complet (avec les valeurs par défaut) à partir de ce qui est stocké dans le thème
export function resolveBlocs(raw = {}, cle = "") {
  // 24 déc. (Brichel) : « Dernières sorties » prend la place d'« Accès rapide », qui vit maintenant dans « Ta pile » (onglet En cours).
  // Un thème enregistré avant ne connaît pas la section : elle prend la place de l'autre. Ensuite, ce que l'éditeur choisit est respecté.
  const avant = !(raw.order || []).includes("sorties"); const known = (raw.order || []).filter((k) => blocOf(k));
  if (avant && known.length) { const i = known.indexOf("rapide"); known.splice(i < 0 ? Math.min(known.length, known.indexOf("une") + 1) : i, 0, "sorties"); }
  const order = [...known, ...DEFAULT_ORDER.filter((k) => !known.includes(k))];
  const off = new Set((raw.off || BLOCS.filter((b) => b.off).map((b) => b.key)).filter((k) => blocOf(k))); if (avant) off.add("rapide");
  const v = Object.fromEntries(BLOCS.map((b) => [b.key, b.v.some(([k]) => k === raw.v?.[b.key]) ? raw.v[b.key] : b.v[0][0]]));
  // anciens réglages lourds retirés : rideau → glisse, flou → fondu
  const OLD = { rideau: "glisse", flou: "fondu" };
  const hab = Object.fromEntries(BLOCS.map((b) => { const h = { ...(raw.hab?.[b.key] || {}) }; if (OLD[h.entree]) h.entree = OLD[h.entree]; return [b.key, h]; }));
  const sty = styleDe(cle, raw.carte), choix = Object.fromEntries(Object.entries(CARTE).filter(([k, { o }]) => o.some(([x]) => x === raw.carte?.[k])).map(([k]) => [k, raw.carte[k]]));
  const carte = Object.fromEntries(Object.entries(CARTE).map(([k, { o, d }]) => [k, choix[k] || sty.c[k] || d || o[0][0]]));
  return { order, off, v, hab, carte, choix, style: raw.carte?.style || "", touche: raw.carte?.touche ?? sty.sv, toucheMis: raw.carte?.touche, repos: raw.repos || "", survol: raw.survol || "", etagere: ETAGERES.some(([k]) => k === raw.etagere) ? raw.etagere : "", planche: raw.planche || "" };
}
export const toRaw = (r) => ({ order: r.order, off: [...r.off], v: r.v, hab: r.hab, repos: r.repos, survol: r.survol, etagere: r.etagere, ...(r.planche ? { planche: r.planche } : {}), carte: { ...r.choix, ...(r.style ? { style: r.style } : {}), ...(r.toucheMis !== undefined ? { touche: r.toucheMis } : {}) } });

// Les blocs du thème actif
export function useBlocs() {
  const { theme } = useApp();
  const s = useThemeState();
  return resolveBlocs(themeDef(theme, s)?.blocs || {}, themeDef(theme, s)?.origine || theme);
}
