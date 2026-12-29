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
// 29 déc. (Brichel : « j'ai l'impression d'avoir que les mêmes codex ») : sans choix à lui, chaque codex reçoit sa matière,
// son accent et sa police selon sa cote. Deux voisins n'ont jamais la même matière ; un livre garde toujours la sienne.
const CX_SUITE = ["lames", "circuit", "ceram", "fume", "strates", "cristal", "holo"];
const CX_ACCS = ["", "#e2a23a", "#d7484f", "#6fb7a8", "#b9a6ff"];
const CX_POL = ["", "Michroma", "Cinzel", "Bebas Neue", "Marcellus", "Unbounded", "Spectral", "Space Grotesk"];
export function codexAuto(b) {
  const n = +(String(b?.cote || "").match(/(\d+)\s*$/)?.[1] || 0) || [...String(b?.title || b?.id || "")].reduce((a, c) => a + c.charCodeAt(0), 0);
  const a = CX_ACCS[n % CX_ACCS.length], f = CX_POL[n % CX_POL.length];
  return { cxa: "1", codex: CX_SUITE[n % CX_SUITE.length], ...(a ? { bandeC: a } : {}), ...(f ? { font: f } : {}) };
}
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
// 29 déc. (Brichel) : « une reliure ne doit en aucun cas gâcher l'artwork ». Les reliures « art » laissent l'image entière :
// un livre cartonné, sa matière, le pli du dos. Rien n'est écrit dessus. Les autres encadrent l'image (ou s'en passent).
export const RELIURES = [
  { k: "plein", art: true, label: "Image pleine", hint: "Cartonné, l'image d'un bord à l'autre, le pli du dos", sw: "linear-gradient(90deg,#5b2320 0 10%,#2a0f0e 10% 15%,#b5463a 15%)" },
  { k: "dostoile", art: true, label: "Dos toilé", hint: "L'image entière, un dos de toile tissée", sw: "linear-gradient(90deg,#7a1f22 0 26%,#3a0d0f 26% 30%,#c9785c 30%)" },
  { k: "doscuir", art: true, label: "Dos cuir", hint: "L'image entière, un dos de cuir à nerfs", sw: "linear-gradient(90deg,#4a2a18 0 26%,#d9b25a 26% 29%,#8a9a7b 29%)" },
  { k: "couture", art: true, label: "Couture visible", hint: "L'image entière, le dos cousu au fil", sw: "repeating-linear-gradient(180deg,transparent 0 5px,#f1e7d2 5px 6px) 0 0/28% 100% no-repeat,linear-gradient(90deg,#22303f 0 28%,#7c93a8 28%)" },
  { k: "tissu", art: true, label: "Imprimé sur toile", hint: "L'image entière, on sent le tissage", sw: "repeating-linear-gradient(0deg,rgba(255,255,255,.22) 0 1px,transparent 1px 3px),linear-gradient(135deg,#6f7f5c,#c9a86a)" },
  { k: "tranchor", art: true, label: "Tranche dorée", hint: "L'image entière, les pages dorées", sw: "linear-gradient(90deg,#20304a 0 84%,#e8c873 84%)" },
  { k: "gaufre", label: "Gaufrée", hint: "Blanche en relief, fenêtre en arche", sw: "#ece6d8" },
  { k: "dore", old: true, label: "Dorée", hint: "Feuille d'or, quatre vitraux", sw: "#c9a24a" },
  { k: "nuit", old: true, label: "Cuir de nuit", hint: "Cuir sombre, médaillon ovale", sw: "#221a16" },
  { k: "toile", label: "Toile", hint: "Toile brute, titre estampé, planche collée", sw: "#2f4a3a" },
  { k: "grimoire", label: "Grimoire", hint: "Vieux cuir grené, coins rivetés, fermoirs", sw: "#3b2418" },
  { k: "japonaise", label: "Japonaise", hint: "Couture apparente, titre sur étiquette", sw: "#e9e1cf" },
  { k: "deco", old: true, label: "Art déco", hint: "Nuit et or, éventail géométrique", sw: "#121212" },
  { k: "ornement", old: true, label: "Ornement", hint: "Ivoire gaufré ton sur ton, médaillon", sw: "#eeebe4" },
  { k: "cathedrale", old: true, label: "Cathédrale", hint: "Bordeaux, découpe dorée en rosace", sw: "#4a0f17" },
  { k: "astral", old: true, label: "Astral", hint: "Noir, gravure d'or, hublot rond", sw: "#0d0d10" },
  { k: "motif", label: "Toile à motif", hint: "Toile, un motif au trait, titre au fer", sw: "#23395b" },
];
// 29 déc. : Brichel garde Gaufrée, Japonaise, Toile, Grimoire et Toile à motif ; les « old » ne se choisissent plus, mais un livre qui en porte une la garde
export const RELIURES_CHOIX = (cur) => RELIURES.filter((r) => !r.old || r.k === cur);
// Les étuis (pour une reliure « dans un étui ») : etuiS (dessin), etuiC (couleur), etuiI (dorure)
export const ETUIS = [
  { k: "image", art: true, label: "Illustré", hint: "L'artwork entier sur l'étui", sw: "linear-gradient(135deg,#7a2e1f,#d9a25a)" },
  { k: "cristal", art: true, label: "Transparent", hint: "Un plexi clair, le livre se voit entier", sw: "linear-gradient(115deg,rgba(255,255,255,.7),rgba(170,200,225,.45) 40%,rgba(255,255,255,.6))" },
  { k: "demi", art: true, label: "Demi-étui", hint: "Il tient le bas, l'artwork dépasse", sw: "linear-gradient(180deg,#b5623a 0 64%,#23262d 64%)" },
  { k: "fenetre", art: true, label: "À fenêtre", hint: "Du carton uni, une grande fenêtre", sw: "linear-gradient(#b5623a,#b5623a) center/62% 66% no-repeat,#1d2a3a" },
  { k: "", label: "Rayons", hint: "Cercles et rayons dorés au trait", sw: "#2a2018" },
  { k: "rosace", label: "Rosace", hint: "Une rosace découpée, la couverture derrière", sw: "#4a0f17" },
  { k: "lune", label: "Lune", hint: "Croissant, étoiles et orbites", sw: "#14213d" },
  { k: "gaufre", label: "Gaufré", hint: "Ton sur ton, motif en relief", sw: "#eeebe4" },
  { k: "uni", label: "Uni", hint: "Toile unie, titre au fer", sw: "#1f3a2c" },
  { k: "m-assorti", label: "Assorti au livre", hint: "Le motif et la toile de la reliure", sw: "#23395b" },
  ...MOTIFS.map((m) => ({ k: "m-" + m.k, label: m.label, hint: m.hint, sw: "#2a2a2e" })),
];
export const artRel = (k) => !!RELIURES.find((r) => r.k === k)?.art;
// Ce qu'on choisit en premier : l'objet. Un livre relié et un livre dans un étui sont deux objets à part (29 déc.)
export const OBJETS = [["livre", "Livre broché"], ["relie", "Livre relié"], ["etui", "Livre en étui"], ...FORMATS.filter(([k]) => k !== "livre")];
export const objetOf = (sp, fmt) => (fmt !== "livre" ? fmt : !sp?.reliure || sp.reliure === "aucune" ? "livre" : sp.etui === "oui" ? "etui" : "relie");
// la police et l'accent donnés d'office à un codex ne suivent pas le livre quand il change d'objet
const sansCx = (x) => { if (!x.cxa) return x; const { cxa, codex, font, bandeC, ...r } = x; return r; };
export const versObjet = (y, o) => { const x = o === "codex" ? y : sansCx(y); return o === "livre" ? { ...x, format: "livre", reliure: "aucune", etui: "" }
  : o === "relie" || o === "etui" ? { ...x, format: "livre", reliure: x.reliure && x.reliure !== "aucune" ? x.reliure : "plein", etui: o === "etui" ? "oui" : "non", ...(o === "etui" && x.etui !== "oui" && !x.etuiS ? { etuiS: "image" } : {}) }
    : { ...x, format: o }; };
// Les modèles de BD et de manga : chacun les siens (réglage « mod »)
export const MODELES = {
  bd: [["", "Album cartonné", "Dos toilé, l'image entière"], ["franco", "Franco-belge", "Le titre en haut, en grandes lettres"], ["comics", "Comics", "Souple et agrafé, le cartouche dans le coin"], ["integrale", "Intégrale", "Épaisse, dos de cuir à filets dorés"], ["roman", "Roman graphique", "Souple et mat, le titre sous l'image"]],
  manga: [["", "Tankōbon", "Blanc, bande de couleur, le titre sous l'image"], ["image", "Image pleine", "La jaquette entière, le tome dans le coin"], ["obi", "Avec bande", "L'image entière et sa bande de papier"], ["deluxe", "Édition deluxe", "Un fin bord crème autour de l'image"], ["vertical", "Titre vertical", "Le titre sur le côté, à la japonaise"]],
};
export const modOf = (sp, fmt) => (MODELES[fmt]?.some(([k]) => k && k === sp?.mod) ? sp.mod : "");
// L'ancienne « édition » ({ edition: { style, etui } }) devient une reliure
export const legacyRel = (j) => { if (!j?.edition) return j; const { edition, ...r } = j; return edition?.style && !r.reliure ? { ...r, reliure: edition.style, etui: edition.etui ? "oui" : "" } : r; };
export const relOf = (sp) => (sp?.reliure && sp.reliure !== "aucune" && (!sp.format || sp.format === "livre") ? { style: sp.reliure, etui: sp.etui === "oui", reflet: sp.reflet !== "non" } : null);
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
  { k: "manga", label: "Rouge et blanc", hint: "Blanc, bande rouge, gros titre", v: { style: "moderne", color: "#f6f4ef", ink: "#16130f", font: "Anton", bande: "oui", bandeC: "#d7262f", titre: "haut", titreFond: "bande", titreC: "#fbf6ec" } },
  { k: "pulp", label: "Pulp", hint: "Ocre et rouge, titre qui claque", v: { style: "toile", color: "#d9b45a", ink: "#7a1414", font: "Bebas Neue", bande: "oui", bandeC: "#7a1414", titre: "bas", titreFond: "ombre", titreC: "#ffd54a" } },
  { k: "cuir", label: "Bordeaux et or", hint: "Bordeaux, titre doré", v: { style: "cuir", color: "#4a1d14", ink: "#d9b45a", font: "Cinzel", bande: "non", titre: "milieu", titreFond: "ombre", titreC: "#d9b45a" } },
  { k: "minimal", label: "Minimal", hint: "Aplat clair, la couverture parle seule", v: { style: "moderne", color: "#f4f1ea", ink: "#222222", font: "Space Grotesk", bande: "non", titre: "" } },
  { k: "neon", label: "Néon", hint: "Nuit, encre cyan, bande rose", v: { style: "moderne", color: "#0b0b16", ink: "#3fe0ff", font: "Michroma", bande: "oui", bandeC: "#ff4fa3", titre: "auto", titreFond: "ombre", titreC: "#9fe9ff" } },
  // des couvertures composées (couv) : la mise en page de la 1re, avec ou sans image
  { k: "typo", label: "Typographique", hint: "Crème, double filet, titre en couleur", v: { style: "", color: "#f1e8d4", ink: "#222222", font: "Playfair Display", bande: "non", bandeC: "#b3271f", couv: "typo" } },
  { k: "imgbande", label: "Poche à image", hint: "L'image en grand, le titre sur un bandeau", v: { style: "poche", color: "#2b3a4a", ink: "#f4efe4", font: "Playfair Display", bande: "non", bandeC: "#f4efe4", couv: "bandeau" } },
  { k: "bandes", label: "Trois bandes", hint: "Deux bandes de couleur, le titre au milieu", v: { style: "", color: "#f3efe6", ink: "#1b1b1b", font: "Playfair Display", bande: "non", bandeC: "#c8642c", couv: "bandes" } },
  { k: "etroit", label: "Grand format", hint: "Titre en haut, image en bas", v: { style: "moderne", color: "#ebe6dc", ink: "#1b1b1b", font: "Cormorant Garamond", bande: "non", bandeC: "#8a9a7b", couv: "etroit" } },
  { k: "obi", label: "Bunko à bande", hint: "Une bande de papier et son accroche", v: { style: "moderne", color: "#9fb3c8", ink: "#1b1b1b", font: "Shippori Mincho", bande: "non", bandeC: "#d7262f", couv: "obi" } },
  { k: "cassette", label: "Noir et orange", hint: "Noir, bande orange, étiquette", v: { style: "moderne", color: "#1a1a1a", ink: "#f1e7d2", font: "Rajdhani", bande: "oui", bandeC: "#e2a23a", titre: "bas", titreFond: "bande", titreC: "#fbf6ec" } },
];

// Modèles pour les cassettes VHS : boîtiers, pas reliures
export const JAQ_PRESETS_VHS = [
  { k: "videoclub", label: "Vidéoclub 90", hint: "Bleu et jaune, bande rouge", v: { style: "location", color: "#1d3f8f", ink: "#ffe14d", font: "Anton", bande: "oui", bandeC: "#e2231a", titre: "bas", titreFond: "bande", titreC: "#ffe14d" } },
  { k: "noir", label: "Boîtier noir", hint: "Plastique noir, titre en haut", v: { style: "boitier", color: "#c4472f", ink: "#f1e7d2", font: "Bebas Neue", bande: "oui", bandeC: "#111111", titre: "haut", titreFond: "ombre", titreC: "#fbf6ec" } },
  { k: "clamshell", label: "Clamshell", hint: "Boîtier blanc des dessins animés", v: { style: "clamshell", color: "#efeae0", ink: "#1b3a8a", font: "Playfair Display", bande: "non", titre: "bas", titreFond: "bande", titreC: "#fbf6ec" } },
  { k: "collector", label: "Collector", hint: "Bande dorée, titre en relief", v: { style: "collector", color: "#b8a06a", ink: "#1a1712", font: "Cinzel", bande: "non", titre: "milieu", titreFond: "ombre", titreC: "#f3e2b0" } },
  { k: "scifi", label: "Science-fiction 80", hint: "Noir profond, néons", v: { style: "boitier", color: "#0b0b16", ink: "#ff4fa3", font: "Michroma", bande: "oui", bandeC: "#3fe0ff", titre: "haut", titreFond: "aucun", titreC: "#9fe9ff" } },
  { k: "horreur", label: "Horreur", hint: "Rouge sang sur noir", v: { style: "location", color: "#120808", ink: "#d7262f", font: "Anton", bande: "oui", bandeC: "#d7262f", titre: "haut", titreFond: "ombre", titreC: "#efe6d0" } },
];

// un livre d'Alexandrie avec sa jaquette : ses réglages à lui, et pour un codex la matière qui lui revient (partout la même : salle, bureau, lecteur)
export function habiller(b, sp) {
  const f = sp?.format || b.format || (b.room === "lore" ? "codex" : ""); const auto = f === "codex" && !relOf(sp) && !sp?.codex ? codexAuto(b) : null;
  if (!sp && !auto) return b;
  const s2 = { ...(auto || {}), ...(sp || {}) }; const r = relOf(s2);
  return { ...b, spine: s2, ...(s2.format ? { format: s2.format } : {}), ...(r ? { edition: r, format: "livre" } : {}) };
}
