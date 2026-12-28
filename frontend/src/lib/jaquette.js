import { useQuery } from "@tanstack/react-query";
import { getSettings } from "@/lib/api";
import { MOTIFS } from "@/lib/motifs";

// La jaquette d'une œuvre (tranche + couverture) : un style commun à toute la Station (Paramètres › Jaquettes)
// et, œuvre par œuvre, des réglages qui s'en écartent (fiche de la création › Jaquette).
//   style, color, ink, font : la tranche (classique, cuir, toile, poche, moderne ; couleur ; encre ; police)
//   bande : la bande du haut qui dit ce que c'est (LIVRE, SÉRIE, FILM…) — "" (oui) ou "non" ; bandeC : sa couleur
//   titre : le titre sur l'image de couverture — "" (non), "auto", "haut", "milieu", "bas" ; titreFond : "ombre", "bande", "aucun"
// Les objets : la forme sur l'étagère et en 3D. Lecture et son suivent la « famille » (livre, vhs, vinyle).
export const FORMATS = [["livre", "Livre"], ["codex", "Codex"], ["bd", "BD"], ["manga", "Manga"], ["tableau", "Tableau"], ["vhs", "Cassette VHS"], ["vinyle", "Vinyle"], ["cd", "CD"]];
export const FORMAT_KEYS = FORMATS.map(([k]) => k);
// La lecture : un texte se lit en livre (papier) ou en Codex (pages de verre). La VHS est pour les films ; un texte
// rangé en cassette se lit en Codex. La lecture en vinyle n'existe plus : un texte en disque se lit en livre.
export const READ_FORMATS = [["livre", "Livre"], ["codex", "Codex"]];
export const readFmtOf = (f) => (f === "codex" || f === "vhs" ? "codex" : "livre");
// Le Codex : un écrin usiné, des pages de verre ou de strates. Deux familles, sept matières ; pas d'usure, de la précision.
export const CODEX_TEX = [
  { k: "lames", fam: "lames", label: "Lames", hint: "Aluminium brossé, pages de verre au cœur mat", sw: "linear-gradient(165deg,#50565f,#2b2f35 45%,#1a1d21)", tint: "#8fd3bf" },
  { k: "fume", fam: "lames", label: "Lames fumées", hint: "Anodisé noir, verre graphite, cœur ivoire", sw: "linear-gradient(165deg,#2a2c33,#131418 50%,#08090b)", tint: "#b0a6d8" },
  { k: "cristal", fam: "lames", label: "Cristal", hint: "Bloc de cristal, lames claires au biseau prismatique", sw: "linear-gradient(170deg,#4a6078,#1b2633 55%,#0b1017)", tint: "#9cc8f2" },
  { k: "strates", fam: "strates", label: "Strates", hint: "Verre fumé opaque, tirage technique, onglets", sw: "linear-gradient(90deg,#15181d 62%,#e07a3c 62%)", tint: "#e07a3c" },
  { k: "ceram", fam: "strates", label: "Céramique", hint: "Porcelaine mate, aplats d'émail", sw: "linear-gradient(90deg,#2f4a46 62%,#c2643d 62%)", tint: "#c2643d" },
  { k: "holo", fam: "strates", label: "Holo", hint: "Métal gravé, film holographique", sw: "linear-gradient(90deg,#121318 55%,#b9a6ff 64%,#7fe0d6 76%,#ffd58a 88%,#ffb3c7)", tint: "#b9a6ff" },
  { k: "circuit", fam: "strates", label: "Circuit", hint: "Pistes gravées, diodes, une lumière sous les chapitres", sw: "linear-gradient(90deg,#0a1019 62%,#38d6ff 62%)", tint: "#38d6ff" },
];
// la couleur derrière le texte et l'accent d'origine de chaque matière (les mêmes que dans codex.css)
export const CX_FOND = { lames: "#e7e4dd", fume: "#f1ebdf", cristal: "#eef2f6", strates: "#1b212a", ceram: "#ebe6dd", holo: "#24272e", circuit: "#0f1a2b" };
export const CX_ACC = { lames: "#9c5b18", fume: "#6a4d8c", cristal: "#2f6db3", strates: "#e07a3c", ceram: "#c2643d", holo: "#b9a6ff", circuit: "#38d6ff" };
export const cxTex = (sp) => (CODEX_TEX.some((t) => t.k === sp?.codex) ? sp.codex : "lames");
export const cxFam = (t) => (CODEX_TEX.find((x) => x.k === t)?.fam || "lames");
export const cxTint = (t) => CODEX_TEX.find((x) => x.k === t)?.tint || "#8fd3bf";
// les mises en page de couverture (la 1re d'un livre) : composées, avec ou sans image
export const COUVS = [["", "Classique"], ["typo", "Typographique"], ["bandes", "Trois bandes"], ["bandeau", "Bandeau en bas"], ["etroit", "Titre en haut, image en bas"], ["obi", "Bande d'accroche"]];
export const KIND = { album: "ALBUM", chapters: "LIVRE", episodes: "SÉRIE", film: "FILM", game: "JEU", reader: "LECTURE", link: "LIEN" };
export const kindOfCreation = (it, fmt) => (it?.jaquette?.kind || KIND[it?.launch_type] || ({ vhs: "VHS", vinyle: "ALBUM", codex: "CODEX" })[fmt] || "ŒUVRE");
// Reliures : une famille de jaquettes. La reliure se garde dans la jaquette (reliure, etui « oui », reflet « non »)
// et prend ses autres réglages : couleur (le cuir, la toile, le papier), encre (dorures et titre), police, cartouche de tranche (bandeC).
export const RELIURES = [
  { k: "gaufre", label: "Gaufrée", hint: "Blanche en relief, fenêtre en arche", sw: "#ece6d8" },
  { k: "dore", label: "Dorée", hint: "Feuille d'or, quatre vitraux", sw: "#c9a24a" },
  { k: "nuit", label: "Cuir de nuit", hint: "Cuir sombre, médaillon ovale", sw: "#221a16" },
  { k: "toile", label: "Toile", hint: "Toile brute, titre estampé, planche collée", sw: "#2f4a3a" },
  { k: "grimoire", label: "Grimoire", hint: "Cuir, coins et fermoirs de métal", sw: "#3b2418" },
  { k: "japonaise", label: "Japonaise", hint: "Couture apparente, titre sur étiquette", sw: "#e9e1cf" },
  { k: "deco", label: "Art déco", hint: "Nuit et or, éventail géométrique", sw: "#121212" },
  { k: "ornement", label: "Ornement", hint: "Ivoire gaufré ton sur ton, médaillon", sw: "#eeebe4" },
  { k: "cathedrale", label: "Cathédrale", hint: "Bordeaux, découpe dorée en rosace", sw: "#4a0f17" },
  { k: "astral", label: "Astral", hint: "Noir, gravure d'or, hublot rond", sw: "#0d0d10" },
  { k: "motif", label: "Toile à motif", hint: "Toile, un motif au trait, titre au fer", sw: "#23395b" },
];
// Les étuis (pour une reliure « dans un étui ») : etuiS (dessin), etuiC (couleur), etuiI (dorure)
export const ETUIS = [
  { k: "", label: "Rayons", hint: "Cercles et rayons dorés au trait", sw: "#2a2018" },
  { k: "rosace", label: "Rosace", hint: "Une rosace découpée, la couverture derrière", sw: "#4a0f17" },
  { k: "lune", label: "Lune", hint: "Croissant, étoiles et orbites", sw: "#14213d" },
  { k: "gaufre", label: "Gaufré", hint: "Ton sur ton, motif en relief", sw: "#eeebe4" },
  { k: "uni", label: "Uni", hint: "Toile unie, titre au fer", sw: "#1f3a2c" },
  { k: "m-assorti", label: "Assorti au livre", hint: "Le motif et la toile de la reliure", sw: "#23395b" },
  ...MOTIFS.map((m) => ({ k: "m-" + m.k, label: m.label, hint: m.hint, sw: "#2a2a2e" })),
];
// L'ancienne « édition » ({ edition: { style, etui } }) devient une reliure
export const legacyRel = (j) => { if (!j?.edition) return j; const { edition, ...r } = j; return edition?.style && !r.reliure ? { ...r, reliure: edition.style, etui: edition.etui ? "oui" : "" } : r; };
export const relOf = (sp) => (sp?.reliure && sp.reliure !== "aucune" && (!sp.format || ["livre", "bd", "manga"].includes(sp.format)) ? { style: sp.reliure, etui: sp.etui === "oui", reflet: sp.reflet !== "non" } : null);
// Une œuvre reliée devient un livre (même si c'était une série ou un album)
export const edOfIt = (it, def) => { const r = relOf({ ...(def || {}), ...(legacyRel(it?.jaquette) || {}) }); return r ? { edition: r, format: "livre" } : {}; };
export const mergeJaq = (def, own) => { const j = { ...(def || {}), ...(legacyRel(own) || {}) }; Object.keys(j).forEach((k) => (j[k] === "" || j[k] == null) && delete j[k]); return Object.keys(j).length ? j : undefined; };
export function useJaqDefault() {
  const { data } = useQuery({ queryKey: ["settings"], queryFn: getSettings, staleTime: 60000 });
  return data?.jaquette || null;
}

// Modèles de jaquette : un clic pose tout (tranche, couleurs, police, bande, titre sur la couverture), on affine ensuite
export const JAQ_PRESETS = [
  { k: "poche", label: "Collection poche", hint: "Fond crème, bande rouge, titre en bandeau", v: { style: "poche", color: "#ece3cf", ink: "#211c16", font: "Playfair Display", bande: "oui", bandeC: "#c4472f", titre: "bas", titreFond: "bande", titreC: "#fbf6ec" } },
  { k: "criterion", label: "Cinémathèque", hint: "Noir mat, titre fin en haut", v: { style: "moderne", color: "#121212", ink: "#f1e7d2", font: "Cormorant Garamond", bande: "non", titre: "haut", titreFond: "aucun", titreC: "#fbf6ec" } },
  { k: "manga", label: "Manga", hint: "Blanc, bande rouge, gros titre", v: { style: "moderne", color: "#f6f4ef", ink: "#16130f", font: "Anton", bande: "oui", bandeC: "#d7262f", titre: "haut", titreFond: "bande", titreC: "#fbf6ec" } },
  { k: "pulp", label: "Pulp", hint: "Ocre et rouge, titre qui claque", v: { style: "toile", color: "#d9b45a", ink: "#7a1414", font: "Bebas Neue", bande: "oui", bandeC: "#7a1414", titre: "bas", titreFond: "ombre", titreC: "#ffd54a" } },
  { k: "cuir", label: "Reliure cuir", hint: "Cuir bordeaux, titre doré", v: { style: "cuir", color: "#4a1d14", ink: "#d9b45a", font: "Cinzel", bande: "non", titre: "milieu", titreFond: "ombre", titreC: "#d9b45a" } },
  { k: "minimal", label: "Minimal", hint: "Aplat clair, la couverture parle seule", v: { style: "moderne", color: "#f4f1ea", ink: "#222222", font: "Space Grotesk", bande: "non", titre: "" } },
  { k: "neon", label: "Néon", hint: "Nuit, encre cyan, bande rose", v: { style: "moderne", color: "#0b0b16", ink: "#3fe0ff", font: "Michroma", bande: "oui", bandeC: "#ff4fa3", titre: "auto", titreFond: "ombre", titreC: "#9fe9ff" } },
  // des couvertures composées (couv) : la mise en page de la 1re, avec ou sans image
  { k: "typo", label: "Typographique", hint: "Crème, double filet, titre en couleur", v: { style: "", color: "#f1e8d4", ink: "#222222", font: "Playfair Display", bande: "non", bandeC: "#b3271f", couv: "typo" } },
  { k: "imgbande", label: "Poche à image", hint: "L'image en grand, le titre sur un bandeau", v: { style: "poche", color: "#2b3a4a", ink: "#f4efe4", font: "Playfair Display", bande: "non", bandeC: "#f4efe4", couv: "bandeau" } },
  { k: "bandes", label: "Trois bandes", hint: "Deux bandes de couleur, le titre au milieu", v: { style: "", color: "#f3efe6", ink: "#1b1b1b", font: "Playfair Display", bande: "non", bandeC: "#c8642c", couv: "bandes" } },
  { k: "etroit", label: "Grand format", hint: "Titre en haut, image en bas", v: { style: "moderne", color: "#ebe6dc", ink: "#1b1b1b", font: "Cormorant Garamond", bande: "non", bandeC: "#8a9a7b", couv: "etroit" } },
  { k: "obi", label: "Bunko à bande", hint: "Une bande de papier et son accroche", v: { style: "moderne", color: "#9fb3c8", ink: "#1b1b1b", font: "Shippori Mincho", bande: "non", bandeC: "#d7262f", couv: "obi" } },
  { k: "cassette", label: "Cassette", hint: "Plastique noir, bande orange, étiquette", v: { style: "moderne", color: "#1a1a1a", ink: "#f1e7d2", font: "Rajdhani", bande: "oui", bandeC: "#e2a23a", titre: "bas", titreFond: "bande", titreC: "#fbf6ec" } },
];

// Modèles pour les cassettes VHS : boîtiers, pas reliures
export const JAQ_PRESETS_VHS = [
  { k: "videoclub", label: "Vidéoclub 90", hint: "Étiquette de location, bande rouge", v: { style: "location", color: "#1d3f8f", ink: "#ffe14d", font: "Anton", bande: "oui", bandeC: "#e2231a", titre: "bas", titreFond: "bande", titreC: "#ffe14d" } },
  { k: "noir", label: "Boîtier noir", hint: "Plastique noir, titre en haut", v: { style: "boitier", color: "#c4472f", ink: "#f1e7d2", font: "Bebas Neue", bande: "oui", bandeC: "#111111", titre: "haut", titreFond: "ombre", titreC: "#fbf6ec" } },
  { k: "clamshell", label: "Clamshell", hint: "Boîtier blanc des dessins animés", v: { style: "clamshell", color: "#efeae0", ink: "#1b3a8a", font: "Playfair Display", bande: "non", titre: "bas", titreFond: "bande", titreC: "#fbf6ec" } },
  { k: "collector", label: "Collector", hint: "Bande dorée, titre en relief", v: { style: "collector", color: "#b8a06a", ink: "#1a1712", font: "Cinzel", bande: "non", titre: "milieu", titreFond: "ombre", titreC: "#f3e2b0" } },
  { k: "scifi", label: "Science-fiction 80", hint: "Noir profond, néons", v: { style: "boitier", color: "#0b0b16", ink: "#ff4fa3", font: "Michroma", bande: "oui", bandeC: "#3fe0ff", titre: "haut", titreFond: "aucun", titreC: "#9fe9ff" } },
  { k: "horreur", label: "Horreur", hint: "Rouge sang sur noir, étiquette", v: { style: "location", color: "#120808", ink: "#d7262f", font: "Anton", bande: "oui", bandeC: "#d7262f", titre: "haut", titreFond: "ombre", titreC: "#efe6d0" } },
];
