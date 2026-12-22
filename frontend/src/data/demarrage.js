// Le démarrage de la Station : ce qui se choisit dans Paramètres › Apparence › Démarrage.
// Les scènes vivent dans public/demarrage (la salle des splashs) ; leurs vignettes sont réunies dans une planche (public/demarrage/planche.webp, 5 colonnes).
// Seuls les sons gardés par Brichel figurent ici.
export const SPLASHS = [
  { id: "feu", n: "Mise à feu", g: "Puissance", d: "Le compte à rebours, le réacteur s'allume, Bunny ouvre les yeux", sons: ["c55", "c56"] },
  { id: "gate", n: "Black Gate", g: "Puissance", d: "Six verrous sautent, la porte s'ouvre en iris, Bunny s'avance à contre-jour", sons: ["c20", "c58"] },
  { id: "signal", n: "Signal", g: "Puissance", d: "La transmission grésille, Bunny se recompose, la Station passe en ligne", sons: ["c15", "c60"] },
  { id: "saut", n: "Saut hyperspatial", g: "Puissance", d: "Les étoiles s'étirent, la sortie claque, le logo freine", sons: ["c16", "c61", "c62"] },
  { id: "asm", n: "Assemblage", g: "Puissance", d: "Le laser scanne, les plaques s'emboîtent, les yeux s'allument", sons: ["c48", "c64"] },
  { id: "lune", n: "Apesanteur", g: "Puissance", d: "Bunny arrive d'un grand bond lent, comme sur la Lune", sons: ["c51", "c68"] },
  { id: "holo", n: "Hologramme", g: "Puissance", d: "Un socle projette Bunny en lumière, il grésille et devient solide", sons: ["c74", "c52"] },
  { id: "orbite", n: "Orbite", g: "Puissance", d: "La caméra tourne autour de Bunny, des anneaux gravitent", sons: ["c54", "c77"] },
  { id: "velours", n: "Velours", g: "Station", d: "Bunny sort du flou, dans la lumière", sons: ["s124", "s070", "s132", "c03"] },
  { id: "refletb", n: "Reflet", g: "Station", d: "Bunny dans le noir : un éclat de lumière glisse sur lui et l'allume par derrière", sons: ["s127", "s124"] },
  { id: "verre", n: "Verre", g: "Station", d: "Une vitre dépolie s'efface en biais, Bunny apparaît net", sons: ["s126", "s066"] },
  { id: "aube", n: "Aube", g: "Station", d: "La ligne s'ouvre, l'étoile file jusqu'au nez", sons: ["s062"] },
  // 22 déc. : les splashs NX, validés dans les Prototypes ; l'espace est choisi selon la couleur du thème, le splash reste sombre
  { id: "nxcoeur", n: "Allumage du Cœur", g: "NX", d: "L'anneau de laiton se referme, une lumière bat deux fois puis éclate ; Bunny apparaît dans l'anneau", sons: ["c74", "c52"], esp: "horizon" },
  { id: "nxconst", n: "Constellation", g: "NX", d: "Les étoiles se relient en fils de lumière et dessinent Bunny, qui s'éveille", sons: ["c43", "s127"], esp: "astre" },
  { id: "nxneb", n: "Nébuleuse", g: "NX", d: "On traverse une nébuleuse ; au cœur, quand le voile se dissipe, Bunny apparaît", sons: ["c54", "c77"], esp: "nebuleuse" },
  { id: "nxfente", n: "Fente", g: "NX", d: "Une fente de lumière s'ouvre dans le noir, les voiles s'écartent sur l'espace", sons: ["c20", "c58"], esp: "astre" },
  { id: "nxeclipse", n: "Éclipse", g: "NX", d: "Un astre sombre passe devant une couronne de lumière, puis s'efface sur Bunny", sons: ["c52", "c74"], esp: "nebuleuse" },
  // 22 déc. : deux anciens splashs de Bunny revenus à la demande de Brichel, refaits dans la salle (toujours sombres)
  { id: "sakura", n: "Sakura", g: "Bunny", d: "Un pétale de cerisier tombe, Bunny le suit des yeux, il se pose sur son nez… atchoum !", sons: ["s130", "s124"], esp: "astre" },
  { id: "nuancier", n: "Nuancier", g: "Bunny", d: "Bunny traverse les couleurs de tous les thèmes de la Station, une expression à chaque fois", sons: ["s127", "c03"], esp: "nebuleuse" },
];
// le fond Espace d'un splash NX selon la couleur du thème (mêmes teintes mesurées que public/demarrage/nx-splashs.js)
const FONDS_NX = { horizon: { "esp-12": 16, "esp-06": 37, "esp-05": 198, "esp-08": 202 }, nebuleuse: { "esp-13": 15, "esp-07": 30, "esp-01": 27, "esp-02": 261, "esp-03": 201, "esp-14": 180 }, astre: { "esp-15": 33, "esp-09": 192, "esp-10": 191, "esp-11": 167 } };
const teinteHex = (h) => { const n = parseInt(String(h || "").replace("#", "").slice(0, 6), 16) || 0, R = (n >> 16) / 255, G = ((n >> 8) & 255) / 255, B = (n & 255) / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn; if (!d) return 0; let t = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; return (t * 60 + 360) % 360; };
export function espacePour(fam, acc) { const F = FONDS_NX[fam]; if (!F) return ""; const h = teinteHex(acc); let best = "", bd = 999;
  Object.entries(F).forEach(([id, fh]) => { let d = Math.abs(h - fh) % 360; d = Math.min(d, 360 - d); if (d < bd) { bd = d; best = id; } }); return best; }
export const ATELIERS = [
  { id: "nexusos", n: "Nexus OS", d: "« NEXUS OS » se compose en points lumineux, un accord doux, puis ton bureau", sons: [] },
  { id: "reflet", n: "Reflet", d: "Un éclat de lumière glisse sur le nom et l'allume derrière lui", sons: ["s127", "s069", "s070"] },,
  { id: "refletb", n: "Reflet de Bunny", d: "Bunny dans le noir : un éclat de lumière glisse sur lui et l'allume par derrière", sons: ["s127", "s124"] },
  { id: "velours", n: "Velours", d: "Bunny sort du flou, dans la lumière, et joue avec la saison", sons: ["s124", "s070", "s132", "c03"] },
  { id: "aube", n: "Aube", d: "La ligne s'ouvre, l'étoile file jusqu'au nez de Bunny", sons: ["s062"] },
  { id: "goutte", n: "Goutte", d: "Un point de lumière, une impulsion, et l'onde fait apparaître le nom", sons: ["s130", "s069", "s131"] },
  { id: "trait", n: "Trait", d: "Un trait fin se trace, les lettres se posent une à une, un point rouge conclut", sons: ["s125", "s127", "s128"] },
  { id: "labo", n: "Laboratoire", d: "Le splash d'origine : anneaux lents, vérification des accès, vrai chargement", sons: ["labo", "c12", "c09"] },
  { id: "sas", n: "Sas", d: "Deux portes lourdes s'ouvrent sur l'espace de création", sons: ["c11", "c09", "c12"] },
  { id: "calques", n: "Table lumineuse", d: "Le croquis, l'encrage, la couleur : trois calques se calent", sons: ["c42"] },
  { id: "neons", n: "Néons", d: "Les tubes s'allument un par un en grésillant", sons: ["c43"] },
  { id: "antre", n: "Antre mental", d: "Le lac intérieur : la lumière forme Bunny au-dessus de son reflet", sons: ["c84"] },
];
export const SHOP_SONS = ["s079"];
export const UNIVERS = [
  { id: "futur", n: "Futuriste", sons: ["c04", "c27"] }, { id: "cosmos", n: "Cosmos", sons: ["s066", "c28"] }, { id: "sakura", n: "Sakura", sons: ["s130"] }, { id: "retro", n: "Rétro", sons: ["s062", "s066"] },
  { id: "peinture", n: "Peinture", sons: ["s066"] }, { id: "cozy", n: "Cozy", sons: ["s070"] }, { id: "fantasy", n: "Fantasy", sons: ["c04", "c33"] }, { id: "dark", n: "Dark fantasy", sons: ["s064", "c34"] },
];
export const LANCEMENT_SONS = ["c37", "c08", "s069", "s003", "s126", "s017", "s124", "s132", "s127"];

// le splash ou l'entrée de l'Atelier à jouer : celui choisi, ou un tirage parmi la sélection
// 18 déc. (Brichel) : scènes retirées ; si elles étaient choisies, on revient au démarrage par défaut
const RETIRES = ["combat", "pinceau", "eclats", "accord", "hangar"];
export function tirer(dm = {}, quoi = "splash") {
  const pre = quoi === "splash" ? "pool_" : "apool_", mode = dm[quoi + "_mode"];
  if (RETIRES.includes(dm[quoi]) || dm["suppr_" + quoi + "_" + dm[quoi]]) dm = { ...dm, [quoi]: "" };
  if (mode === "aleatoire") { const pool = Object.keys(dm).filter((k) => k.startsWith(pre) && !RETIRES.includes(k.slice(pre.length)) && !dm["suppr_" + quoi + "_" + k.slice(pre.length)]).map((k) => ({ tile: k.slice(pre.length), son: dm[k] })); if (pool.length) return pool[Math.floor(Math.random() * pool.length)]; }
  return dm[quoi] ? { tile: dm[quoi], son: dm[quoi + "_son"] || "" } : null;
}

// la place de chaque vignette dans la planche
export const PLANCHE = ["feu", "gate", "signal", "saut", "asm", "combat", "lune", "holo", "orbite", "velours", "verre", "aube", "labo", "sas", "calques", "neons", "antre", "u-futur", "u-cosmos", "u-sakura", "u-retro", "u-peinture", "u-cozy", "u-fantasy", "u-dark", "hangar"];
const VIG = { refletb: "velours" }; // une scène sans vignette propre prend celle de sa voisine
export const vignette = (id) => { const i = PLANCHE.indexOf(VIG[id] || id); if (i < 0) return {}; const C = 5, R = Math.ceil(PLANCHE.length / C), c = i % C, r = Math.floor(i / C);
  return { backgroundImage: `url(${(process.env.PUBLIC_URL || "").replace(/\/$/, "")}/demarrage/planche.webp)`, backgroundSize: `${C * 100}% ${R * 100}%`, backgroundPosition: `${(c / (C - 1)) * 100}% ${R > 1 ? (r / (R - 1)) * 100 : 0}%` }; };
