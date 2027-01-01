import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSettings } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { useThemeState, themeDef } from "@/lib/themeStore";

// Nexus OS : l'accueil est une suite de blocs. Chaque thème choisit leur ordre, ceux qu'il montre,
// la présentation de chacun et son habillage (largeur, fond, titre, entrée, espacement).
// Sans réglage, on retrouve exactement la Station d'origine.
// v : [clé, nom, description] ; la première présentation est celle d'origine.
export const BLOCS = [
  { key: "entete", label: "En-tête", kj: "頭", v: [["titre", "Titre", "Le nom du thème et sa devise"], ["geant", "Géant", "Le nom du thème en très grand, sur toute la largeur"], ["discret", "Discret", "Une ligne fine, alignée à gauche"], ["bord", "D'un bord à l'autre", "Le nom remplit toute la largeur"], ["magazine", "Magazine", "Le nom en grand à gauche, la phrase à côté d'un trait"], ["generique", "Générique", "Le nom espacé entre deux traits fins"], ["vertical", "Vertical", "Le nom debout, la phrase à côté"]] },
  { key: "une", label: "La une", kj: "一", v: [["plein", "Plein écran", "L'image d'un bord à l'autre, sous le menu"], ["ecran", "Écran", "L'image en haut, le texte dessous, dans une même carte"], ["cadre", "Encadrée", "Tirage encadré sous une lampe à tableau"], ["eventail", "Éventail", "La création en grand, les autres dépassent derrière"]] },
  { key: "sortie", label: "Compte à rebours", kj: "次", v: [["carte", "Carte", "L'affiche et le compte à rebours"], ["geant", "Géant", "Les chiffres en très grand, comme au cinéma"], ["bandeau", "Bandeau", "Une ligne fine qui ne prend pas de place"]] },
  { key: "sorties", label: "Dernières sorties", kj: "新", v: [["rangee", "Rangée", "Ce qui vient de sortir, côte à côte"], ["grande", "En grand", "La dernière sortie en grand, les autres dessous"], ["liste", "Liste", "Une ligne par sortie, avec sa date"]] },
  { key: "rapide", label: "Accès rapide", kj: "続", off: true, v: [["cartes", "Cartes", "Les œuvres commencées, en cartes"], ["comptoir", "Comptoir", "Posées comme des objets, avec leur étiquette"], ["vitrines", "Vitrines", "Chaque œuvre tourne sous sa lampe, avec sa fiche"], ["carnet", "Carnet", "Une liste douce, avec la progression de chaque œuvre"]] },
  { key: "explorer", label: "Mes œuvres", kj: "探", v: [["rayons", "Mes œuvres", "Les rangées composées sur l'accueil"]] },
  { key: "univers", label: "Les univers", kj: "世界", off: true, v: [["accordeon", "Accordéon", "Des panneaux côte à côte qui s'ouvrent, chacun mène à son univers"], ["galerie", "Galerie", "Une carte par univers, ses œuvres en éventail"], ["carrousel", "Carrousel", "De grandes cartes qu'on fait glisser, une par univers"]] },
  { key: "journal", label: "Journal de bord", kj: "録", v: [["cartes", "Cartes", "Les derniers billets en cartes"], ["liste", "Liste", "Une ligne par billet, avec sa date"], ["polaroids", "Polaroïds", "Des photos posées de travers, comme sur un bureau"]] },
  { key: "vision", label: "La vision", kj: "志", v: [["manifeste", "Manifeste", "Le texte dans sa carte"], ["citation", "Citation", "Le titre en très grand, centré, sans cadre"], ["lettre", "Lettre", "Une feuille de papier posée sur la page"]] },
  { key: "embarquement", label: "Carte d'embarquement", kj: "搭乗", v: [["billet", "Billet", "Le profil du visiteur en billet"], ["membre", "Carte de membre", "Une carte plastifiée, plus sobre"]] },
  { key: "soutien", label: "Soutien", kj: "援", v: [["appel", "Appel", "Grand titre et bouton"], ["lettre", "Lettre", "Un mot sur papier, plus doux"], ["bandeau", "Bandeau", "Une ligne discrète avec le bouton"], ["cartes", "Tes cartes", "Toutes tes cartes de soutien, à faire glisser"], ["main", "En main", "Tes cartes tenues en éventail"], ["seule", "Une carte", "Ta première carte en grand, à côté du texte"], ["coupon", "Le coupon", "Le coupon du soutien une seule fois"]] },
];
// Le bloc que l'artiste écrit, autant de fois qu'il veut : sa clé commence par « t: »
export const TEXTE = { key: "t:", label: "Texte et image", kj: "文", v: [["cote", "Image à gauche", "Le texte à côté"], ["droite", "Image à droite", "Le texte à côté"], ["dessus", "Image au-dessus", "En grand, le texte dessous"], ["fond", "Sur l'image", "Le texte posé dessus"], ["mot", "Un mot", "Centré, pour dire bienvenue"], ["papier", "Sur papier", "Une feuille avec sa photo"], ["deborde", "Qui déborde", "L'image sort du cadre"]] };
// Habillage commun à tous les blocs ("" = comme à l'origine)
export const HAB = {
  largeur: { label: "Largeur", o: [["", "Colonne"], ["plein", "Plein écran"]] },
  fond: { label: "Fond", o: [["", "Aucun"], ["verre", "Verre"], ["plein", "Surface"], ["couleur", "Couleur"], ["papier", "Papier"], ["image", "Une image"]] },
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
// c : les cartes · o : ce que les objets font autrement · et : la matière du rayon. L'éditeur (onglet Cartes) les règle à part ; Composer, lui, ne touche jamais au style.
export const STYLES_CARTE = {
  origine: { nom: "Nexus", et: "", c: { dessin: "nexus", marque: "rayon", contour: "aucun" } },
  signal: { nom: "Signal", et: "", c: { dessin: "signal", marque: "trait", contour: "aucun" }, o: { dessin: "signal", marque: "trait" } },
  tenir: { nom: "Carte à tenir", et: "", c: { dessin: "carte", contour: "aucun" }, o: { marque: "halo", reflet: "doux" } },
  eventail: { nom: "Sceau", et: "", c: { dessin: "sceau", marque: "halo", contour: "aucun" }, o: { marque: "halo" } },
  console: { nom: "Console", et: "", c: { forme: "droits", contour: "aucun", vedette: "avance", miroir: "oui" }, o: { marque: "rayon", miroir: "non" } },
  nexus: { nom: "Nexus Apogée", et: "verre", c: { dessin: "nexus", marque: "equerres", reflet: "irise", contour: "aucun" }, o: { marque: "equerres" } },
  cristal: { nom: "Cristal", et: "verre", c: { forme: "ronds", matiere: "verre", reflet: "irise", marque: "halo", contour: "aucun" }, o: { marque: "halo", reflet: "irise" } },
  brume: { nom: "Brume", et: "verre", c: { dessin: "carte", marque: "halo", reflet: "irise", contour: "aucun" }, o: { marque: "halo", reflet: "doux" } },
  astre: { nom: "Astre", et: "metal", c: { dessin: "sceau", marque: "halo", reflet: "irise", contour: "aucun" }, o: { marque: "halo", reflet: "irise" } },
  tirage: { nom: "Tirage papier", et: "papier", c: { reflet: "doux", forme: "droits", matiere: "papier", marque: "trait", contour: "aucun" }, o: { marque: "trait", reflet: "doux" } },
  estampe: { nom: "Estampe", et: "papier", c: { dessin: "sceau", marque: "rayon", reflet: "aucun", contour: "aucun" }, o: { marque: "rayon", reflet: "aucun" } },
  musee: { nom: "Musée", et: "bois", c: { forme: "droits", matiere: "dore", marque: "rayon", reflet: "doux", vedette: "avance", contour: "aucun" }, o: { marque: "rayon", reflet: "doux", vedette: "avance" } },
  foyer: { nom: "Foyer", et: "bois", c: { dessin: "carte", reflet: "doux", contour: "aucun" }, o: { marque: "rayon", reflet: "doux" } },
  grimoire: { nom: "Grimoire", et: "bois", c: { dessin: "sceau", marque: "rayon", reflet: "doux", vedette: "avance", contour: "aucun" }, o: { marque: "rayon", reflet: "doux", vedette: "avance" } },
  borne: { nom: "Borne d'arcade", et: "metal", c: { dessin: "signal", marque: "fleche", contour: "aucun" }, o: { dessin: "signal", marque: "fleche" } },
  terminal: { nom: "Terminal", et: "metal", c: { dessin: "nexus", marque: "equerres", reflet: "doux", contour: "aucun" }, o: { marque: "equerres", reflet: "doux" } },
  seance: { nom: "Salle obscure", et: "metal", c: { dessin: "signal", marque: "fleche", vedette: "avance", contour: "aucun" }, o: { dessin: "signal", marque: "fleche", vedette: "avance" } },
  lame: { nom: "Laque", et: "bois", c: { dessin: "sceau", marque: "rayon", reflet: "doux", contour: "aucun" }, o: { marque: "rayon", reflet: "doux" } },
};
// Les ambiances d'une rangée (1er janv. 2027, Brichel : « je n'arrive pas à faire la différence ») : chacune change le fond, la matière du cadre, la lumière et le rayon ensemble.
// Les thèmes n'en posent aucune d'eux-mêmes ; les dessins de cartes (Signal, Sceau, Carte à tenir…) restent à part, dans « Carte ».
const A = (nom, sc, et, c, o, pm) => ({ nom, st: { style: "console", sc, et, ...(pm ? { pm } : {}), c: { miroir: "non", ...c }, o: { marque: "aucun", ...o } } });
export const AMBIANCES = {
  nexus: { nom: "Nexus", st: { style: "nexus" } },
  epure: A("Épurée", "", "aucune", { marque: "aucun", reflet: "aucun" }, { reflet: "aucun" }),
  musee: A("Musée", "musee", "aucune", { matiere: "dore", marque: "aucun", reflet: "doux" }, { reflet: "doux" }),
  bibli: A("Bibliothèque", "bibli", "planche", { matiere: "bois", marque: "aucun", reflet: "aucun" }, { reflet: "aucun" }, "bois"),
  grimoire: A("Grimoire", "grimoire", "aucune", { matiere: "cuir", lumiere: "respire", couleur: "chaude", force: "forte", marque: "aucun" }, { lumiere: "respire", couleur: "chaude", force: "forte" }),
  tirage: A("Tirages", "tirage", "aucune", { matiere: "papier", marque: "aucun", reflet: "aucun" }, { reflet: "aucun" }),
  salle: A("Salle obscure", "salle", "aucune", { vedette: "sombre", marque: "aucun", reflet: "aucun" }, { vedette: "sombre", reflet: "aucun" }),
  neon: A("Néon", "neon", "aucune", { lumiere: "neon", force: "forte", marque: "aucun" }, { lumiere: "neon", force: "forte" }),
  cristal: A("Cristal", "cristal", "planche", { forme: "ronds", matiere: "verre", reflet: "irise", marque: "aucun" }, { reflet: "irise" }, "verre"),
  arcade: A("Arcade", "arcade", "aucune", { forme: "crans", contour: "trait", marque: "fleche", reflet: "aucun" }, { marque: "fleche", reflet: "aucun" }),
  miroir: A("Miroir noir", "miroir", "aucune", { miroir: "oui", marque: "aucun" }, { miroir: "oui" }),
  argent: A("Noir et blanc", "argent", "aucune", { image: "nb", marque: "aucun", reflet: "aucun" }, { image: "nb", reflet: "aucun" }),
  estampe: A("Estampe", "estampe", "aucune", { forme: "arche", marque: "aucun", reflet: "aucun" }, { reflet: "aucun" }),
};
const STYLE_DE = { "os-ciel": "tenir", "os-salon": "foyer", "os-brume": "brume", "os-royaume": "estampe", "os-maudites": "lame", "os-veilleurs": "grimoire", "os-samhain": "grimoire", "os-apogee": "nexus", "os-nebuleuse": "cristal", "os-astre": "astre", "os-seance": "seance", "os-tokyo": "origine", "os-foret": "console", "os-labo": "terminal", "os-ocean": "cristal", "os-cozy": "foyer", "os-holo": "nexus", "os-tengoku": "origine", "os-sakura": "brume", "os-pluie": "foyer", "os-clairiere": "tenir", "os-prairie": "tenir", "os-cosmos": "cristal", "os-retro": "borne", "os-jardins": "tirage", "os-belle": "musee", "os-grandtour": "tirage", "os-edo": "estampe", "os-soirs": "eventail", "os-espaces": "tirage", "os-vienne": "musee", "os-hiver-neige": "tenir", "os-hiver-crepuscule": "musee", "os-hiver-lune": "brume", "os-hiver-villes": "musee", "os-terres": "grimoire", "os-brumes": "nexus", "os-neo": "origine", "os-estampe": "estampe", "os-nocturne": "console", "os-nostalgie": "tirage", "os-sanspeur": "grimoire", "os-orbite": "cristal", "os-stx-creme": "tirage", "os-stx-bleu": "origine", "os-stx-anthracite": "console",
  "m-cote": "cristal", "m-col": "tenir", "m-boulevard": "signal", "m-vacances": "tenir", "m-nuages": "brume", "m-lointain": "grimoire", "m-archipel": "cristal", "m-orage": "console", "m-glacier": "nexus", "m-abysse": "cristal", "m-elysium": "musee", "m-supernova": "astre", "m-yorha": "terminal", "m-aincrad": "eventail", "m-frontiere": "lame", "m-helios": "astre", "k-dorm": "foyer", "k-nuit": "signal", "k-ecole": "tirage", "k-rue": "origine", "m-chambre-bleue": "brume", "m-studio-vert": "foyer", abysse: "origine" };
// la touche de chacun : repère et lumière (le troisième mot, la matière du rayon, n'est plus imposé : le rayon d'origine partout, les matières au choix dans l'éditeur). Deux thèmes ne se ressemblent jamais tout à fait, même dans la même famille (31 déc., Brichel)
const TOUCHE = { "os-ciel": "aucun passe origine", "os-clairiere": "rayon doux bois", "os-prairie": "halo doux origine", "os-hiver-neige": "aucun doux verre", "m-col": "trait doux metal", "m-vacances": "halo passe bois", "os-nebuleuse": "halo irise verre", "os-ocean": "rayon irise verre", "os-cosmos": "equerres irise metal", "os-orbite": "fleche irise metal", "m-cote": "rayon doux verre", "m-archipel": "halo doux verre", "m-abysse": "rayon passe metal", "os-jardins": "trait doux papier", "os-grandtour": "rayon passe bois", "os-espaces": "aucun doux bois", "os-nostalgie": "halo doux papier", "os-stx-creme": "rayon aucun origine", "k-ecole": "fleche aucun papier", "os-salon": "halo doux bois", "os-cozy": "trait aucun bois", "os-pluie": "rayon passe verre", "k-dorm": "halo aucun bois", "m-studio-vert": "rayon irise bois", "os-brume": "halo irise verre", "os-sakura": "halo doux verre", "os-hiver-lune": "rayon irise metal", "m-nuages": "aucun irise verre", "m-chambre-bleue": "trait irise verre", "os-veilleurs": "rayon aucun metal", "os-samhain": "halo passe bois", "os-terres": "rayon doux bois", "m-lointain": "trait doux bois", "os-sanspeur": "halo doux papier", "os-belle": "rayon passe bois", "os-vienne": "halo doux bois", "os-hiver-crepuscule": "rayon doux metal", "os-hiver-villes": "trait passe verre", "m-elysium": "halo irise papier", "os-apogee": "equerres irise verre", "os-holo": "halo irise verre", "os-brumes": "rayon irise origine", "m-glacier": "trait irise verre", "os-tokyo": "rayon passe origine", "os-neo": "aucun doux origine", "os-stx-bleu": "halo passe verre", "k-rue": "fleche passe metal", "os-foret": "halo doux bois", "os-nocturne": "rayon doux origine", "os-stx-anthracite": "aucun passe metal", "m-orage": "trait passe metal", "os-royaume": "trait doux verre", "os-edo": "trait aucun papier", "os-estampe": "rayon aucun papier", "os-maudites": "trait passe metal", "os-tengoku": "rayon passe bois", "m-frontiere": "fleche doux metal", "os-astre": "halo irise metal", "m-supernova": "equerres irise origine", "m-helios": "rayon irise bois", "os-labo": "equerres doux metal", "m-yorha": "trait aucun papier", "os-soirs": "halo passe origine", "m-aincrad": "equerres passe verre", "m-boulevard": "trait passe origine", "k-nuit": "halo irise verre", "os-seance": "fleche passe metal", "os-retro": "fleche doux origine" };
const REPERES = ["halo", "rayon", "trait", "equerres", "aucun"], LUMIERES = ["passe", "doux", "irise"], RAYONS = ["origine", "verre", "bois", "metal"];
const nombre = (cle) => [...String(cle || "")].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 11);
const avecTouche = (sty, cle, raw) => { if (STYLES_CARTE[raw?.style] || !cle) return sty; const n = nombre(cle), t = TOUCHE[cle]?.split(" ") || (/^c-/.test(cle) ? [REPERES[n % 5], LUMIERES[(n >> 4) % 3], RAYONS[(n >> 7) % 4]] : null); return t ? { ...sty, et: "origine", c: { ...sty.c, marque: t[0], reflet: t[1] }, o: { ...sty.o, marque: t[0], reflet: t[1] } } : sty; };
// un thème créé par l'artiste, un profil ou un ancien thème : son style vient de sa matière, sinon de ses couleurs ; toujours le même pour un même thème
const PAR_MATIERE = { papier: "tirage", washi: "estampe", grimoire: "grimoire", cozy: "foyer", musee: "musee", borne: "borne", terminal: "terminal", holo: "nexus", artiste: "musee", gothique: "lame", relief: "tenir", verre: "cristal" };
const clair = (h) => { const m = /^#([0-9a-f]{6})$/i.exec(h || ""); if (!m) return false; const n = parseInt(m[1], 16); return ((n >> 16) * 3 + ((n >> 8) & 255) * 6 + (n & 255)) / 10 > 140; };
export const styleAuto = (cle, def) => { const m = PAR_MATIERE[def?.habillage] || PAR_MATIERE[def?.pages?.panneaux]; if (m) return m; if (!def?.colors) return "origine"; /* les anciens thèmes gardent le look de la Station */ const L = clair(def?.colors?.bg) ? ["tenir", "tirage", "estampe"] : ["origine", "astre", "signal", "console", "eventail", "nexus", "lame"]; return L[[...String(cle || "")].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % L.length]; };
export const cleStyle = (cle, raw, def) => (STYLES_CARTE[raw?.style] ? raw.style : STYLE_DE[cle] || styleAuto(cle, def));
export const styleDe = (cle, raw, def) => STYLES_CARTE[cleStyle(cle, raw, def)] || STYLES_CARTE.origine;
// Le rayon (31 déc., Brichel) : le sien d'origine, exactement comme avant, et ses matières. La planche est une option, avec sa propre matière.
export const ETAGERES = [["origine", "D'origine"], ["bois", "Bois"], ["verre", "Verre"], ["metal", "Métal"], ["papier", "Papier"], ["planche", "Planche"], ["aucune", "Aucun"]];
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
// Le côté anime des années 80 et 90 : chaque effet s'allume à part
export const ANIME = {
  carton: { label: "Titre du chapitre en grand, et « À suivre »", o: [["", "Non"], ["oui", "Oui"]] },
};
export const DEFAULT_ORDER = BLOCS.map((b) => b.key);
export const blocOf = (k) => (k?.startsWith?.("t:") ? TEXTE : BLOCS.find((b) => b.key === k));

// ce que l'Explorer, la page d'une œuvre et les sorties posent sur leur racine : tout le style est en CSS
// les cartes et les objets n'ont pas la même rangée par défaut : les cartes de face, les objets sur la tranche (Brichel, 31 déc.)
// pose : la disposition d'une rangée, choisie dans Composer ; sans elle, celle que le thème avait avant
export const lookDe = (look, objets, pose) => { const c = objets ? look.objet : look.carte; return { ...look, carte: { ...c, pose: pose || (objets ? c.poseo : c.pose) } }; };
// Le style choisi dans Composer, pour une rangée ou pour toutes : { style, c, o, et, touche }. Sans lui, celui du thème.
export const avecStyle = (look, st) => { if (!st) return look; const s = STYLES_CARTE[st.style], plein = (src) => Object.fromEntries(Object.entries(CARTE).map(([k, { o, d }]) => [k, src?.[k] || d || o[0][0]]));
  const c = { ...(s ? plein(s.c) : look.carte), ...st.c }, o = { ...(s ? { ...plein(s.c), dessin: "nue", miroir: "non", ...s.o } : look.objet), ...st.o }; return { ...look, carte: c, objet: o, ...(st.et !== undefined ? { etagere: st.et } : {}), ...(st.pm !== undefined ? { planche: st.pm } : {}), ...(st.sc !== undefined ? { scene: st.sc } : {}), ...(st.touche !== undefined ? { touche: st.touche } : {}) }; };
export const attrsCarte = (r) => ({ "data-sv": r.touche || "leve", "data-ds": r.carte.dessin, "data-mq": r.carte.marque, "data-fo": r.carte.dessin === "nue" ? r.carte.forme : r.carte.dessin === "carte" ? "ronds" : "droits", "data-ma": r.carte.dessin === "nue" ? r.carte.matiere : "nue", "data-ct": r.carte.dessin === "nue" ? r.carte.contour : "aucun", "data-lu": r.carte.lumiere, "data-lc": r.carte.couleur, "data-lf": r.carte.force, "data-im": r.carte.image, "data-ti": r.carte.titre, "data-ar": r.carte.arrivee, "data-an": r.carte.angle, "data-et": r.etagere || "origine", "data-pm": r.planche || "", "data-sc": r.scene || undefined, "data-rf": r.carte.reflet, "data-ve": r.carte.vedette, "data-po": r.carte.pose, "data-mi": r.carte.miroir, "data-fd": r.carte.fond });

// Réglage complet (avec les valeurs par défaut) à partir de ce qui est stocké dans le thème
export function resolveBlocs(raw = {}, cle = "", def = null) {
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
  const sty = avecTouche(styleDe(cle, raw.carte, def), cle, raw.carte), choix = Object.fromEntries(Object.entries(CARTE).filter(([k, { o }]) => o.some(([x]) => x === raw.carte?.[k])).map(([k]) => [k, raw.carte[k]]));
  const carte = Object.fromEntries(Object.entries(CARTE).map(([k, { o, d }]) => [k, choix[k] || sty.c[k] || d || o[0][0]]));
  // les objets ont leurs réglages à eux ; avant, ils suivaient les cartes : un choix déjà fait reste
  const garde = (src) => Object.fromEntries(Object.entries(CARTE).filter(([k, { o }]) => o.some(([x]) => x === src?.[k])).map(([k]) => [k, src[k]]));
  const choixO = raw.objet ? garde(raw.objet) : Object.fromEntries(Object.entries(choix).filter(([k]) => ["angle", "marque", "reflet", "vedette", "fond", "taille", "arrivee", "pose", "poseo", "lumiere", "couleur", "force"].includes(k)));
  const objet = Object.fromEntries(Object.entries(CARTE).map(([k, { o, d }]) => [k, choixO[k] || sty.o?.[k] || (k === "dessin" ? "nue" : k === "miroir" ? "non" : k === "taille" ? carte.taille : sty.c[k]) || d || o[0][0]]));
  const et = ETAGERES.some(([k]) => k === raw.etagere) ? raw.etagere : "";
  return { order, off, v, hab, carte, objet, choix, choixO, etagereMis: et, style: raw.carte?.style || "", touche: raw.carte?.touche ?? "", toucheMis: raw.carte?.touche, repos: raw.repos || "", survol: raw.survol || "", etagere: (et || (sty.et === "papier" && def?.colors && !clair(def.colors.bg) ? "" : sty.et) || "").replace("origine", ""), planche: raw.planche || "", sol: Number.isFinite(raw.sol) ? Math.max(0, Math.min(100, raw.sol)) : null };
}
export const toRaw = (r) => ({ order: r.order, off: [...r.off], v: r.v, hab: r.hab, repos: r.repos, survol: r.survol, etagere: r.etagereMis, ...(r.planche ? { planche: r.planche } : {}), ...(r.sol != null ? { sol: r.sol } : {}), carte: { ...r.choix, ...(r.style ? { style: r.style } : {}), ...(r.toucheMis !== undefined ? { touche: r.toucheMis } : {}) }, objet: r.choixO });

// Les blocs du thème actif
// La mise en page n'appartient pas au thème qu'on regarde (1er janv. 2027, Brichel : « tu changes de thème et tout s'envole »).
// Elle vient de ce que l'artiste a gardé, sinon du thème de sa Station. Un visiteur qui change de thème change l'ambiance : la page reste.
// Dans l'éditeur, le thème qu'on retouche montre sa page à lui.
const defautLu = () => { try { return JSON.parse(localStorage.getItem("sx_theme_srv") || "{}").def || ""; } catch (_) { return ""; } };
export function sourcePage(s, theme, defaut) {
  const g = s.docs.find((x) => x.key === "accueil")?.garde, ici = s.draft && s.draft.key === theme;
  if (!ici && g?.b) return resolveBlocs(g.b, g.cle || "", themeDef(g.cle, s));
  const k = ici || !defaut ? theme : defaut, def = themeDef(k, s); return resolveBlocs(def?.blocs || {}, def?.origine || k, def);
}
// la page telle qu'elle est, avec tout ce que le thème lui donnait
export const figee = (r, cle) => ({ cle, b: { ...toRaw(r), etagere: r.etagere || "origine", carte: { ...r.carte, touche: r.touche }, objet: { ...r.objet } } });
// Le thème habille (1er janv. 2027, Brichel : « le thème peut changer le type, mais jamais les objets ni la mise en page ») : dessin des cartes, rayon, bande, titres.
// La place de chaque chose vient de la page de l'artiste (r) : ses blocs, leur modèle, leur largeur, la pose et la taille des œuvres.
export function habille(r, theme, s) {
  const ici = themeDef(theme, s), sol = ici?.blocs?.sol, t = resolveBlocs(ici?.blocs || {}, ici?.origine || theme, ici);
  const hab = Object.fromEntries(Object.entries(r.hab).map(([k, h]) => [k, { ...t.hab[k], largeur: h.largeur, espace: h.espace }])), place = (a, b) => ({ ...a, pose: b.pose, poseo: b.poseo, taille: b.taille });
  return { ...t, order: r.order, off: r.off, v: r.v, hab, carte: place(t.carte, r.carte), objet: place(t.objet, r.objet), sol: Number.isFinite(sol) ? Math.max(0, Math.min(100, sol)) : null };
}
export function useBlocs() {
  const { theme } = useApp();
  const s = useThemeState(), { data: st } = useQuery({ queryKey: ["settings"], queryFn: getSettings, staleTime: 60000 }), defaut = st ? st.default_theme || "" : defautLu();
  return useMemo(() => habille(sourcePage(s, theme, defaut), theme, s), [s.docs, s.draft, theme, defaut]); // eslint-disable-line react-hooks/exhaustive-deps
}
