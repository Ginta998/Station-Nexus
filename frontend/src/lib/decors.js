import MAN from "@/assets/decors/decors.json";

// Les décors à calques de Nexus OS (packs CraftPix en licence gratuite et Screaming Brain en CC0).
// Chaque calque est une petite image ; la Station les agrandit nettement et les fait bouger en profondeur.
const ctx = require.context("@/assets/decors", true, /\.webp$/);
const url = (p) => { try { const m = ctx(`./${p}`); return m.default || m; } catch (_) { return ""; } };
export const FAMILLES = [["anime", "Animés"], ["ete", "Été"], ["nuages", "Nuages"], ["ocean", "Océan"], ["hiver", "Hiver"], ["ville", "Ville"], ["peint", "Peints"], ["tableaux", "Tableaux"], ["interieurs", "Intérieurs"], ["espace", "Espace"], ["chaordic", "Chaordic"]];
// Décors réservés (licence « ne pas redistribuer ») : hors du dépôt public, présents seulement là où le site est construit
const ctxP = require.context("@/assets/decors-prives", true, /\.(webp|json)$/);
const PRIV = ctxP.keys().includes("./prives.json") ? (ctxP("./prives.json").default || ctxP("./prives.json")) : [];
const urlP = (p) => { try { const m = ctxP(`./${p}`); return m.default || m; } catch (_) { return ""; } };
export const DECORS = [
  ...MAN.map((d) => ({ ...d, thumb: url(`${d.id}/thumb.webp`), full: url(`${d.id}/full.webp`), layers: d.layers.map((l, i) => ({ ...l, src: url(`${d.id}/${i}.webp`) })) })),
  ...(Array.isArray(PRIV) ? PRIV : []).map((d) => ({ ...d, thumb: urlP(`${d.id}/thumb.webp`), full: urlP(`${d.id}/full.webp`), hd: urlP(`${d.id}/hd.webp`), layers: [] })).filter((d) => d.full),
];
export const decorOf = (id) => DECORS.find((d) => d.id === id) || null;
