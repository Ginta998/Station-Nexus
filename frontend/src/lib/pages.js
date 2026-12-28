// L'intérieur d'un livre : la couleur du papier, sa texture, son style (polices, encre, ornements) ; pour un Codex, le cœur des pages et leur liseré.
// Un seul réglage, le même partout (28 déc. 2026, Brichel) : le Manuscrit, « L'objet » d'une œuvre, et le crayon pendant la lecture.
import { lisible } from "@/lib/contraste";
import { CX_ACC, CX_FOND } from "@/lib/jaquette";
import { THEMES as LOOKS, hasLook, lookOf } from "@/data/alexandrie/looks";

export const PTONES = [["blanc", "Blanc", "#fbfaf6"], ["creme", "Crème", "#f3ecdd"], ["ivoire", "Ivoire", "#efe6cf"], ["vieilli", "Vieilli", "#ead9b8"], ["sepia", "Sépia", "#e3cfa8"], ["kraft", "Kraft", "#c9a77c"],
  ["gris", "Gris perle", "#dcd9d2"], ["bleu", "Bleuté", "#e3e9ee"], ["rose", "Rosé", "#f1e2dc"], ["vert", "Vert d'eau", "#e2e8da"], ["ardoise", "Ardoise", "#2b2f35"], ["nuit", "Encre de nuit", "#16130f"], ["noir", "Noir", "#1c1b1d"]];
export const PTEX = [["plain", "Lisse"], ["grain", "Grain"], ["laid", "Vergé"], ["fiber", "Fibres"], ["canvas", "Toile"], ["washi", "Washi"], ["frost", "Glacé"], ["watercolor", "Aquarelle"], ["sand", "Sable"], ["news", "Journal"],
  ["fog", "Brume"], ["vignette", "Bords sombres"], ["candle", "Bougie"], ["film", "Pellicule"], ["screen", "Trame"], ["scan", "Écran"], ["stars", "Étoiles"], ["nebula", "Nébuleuse"], ["deco", "Art déco"], ["rig", "Plaque"], ["circle", "Cercle"]];
export const CX_COEURS = [["", "D'origine"], ["#e7e4dd", "Ivoire"], ["#f4f1ea", "Blanc"], ["#e6d9bf", "Sable"], ["#dde7f0", "Ciel pâle"], ["#151a22", "Fumé"], ["#0f1a2b", "Nuit bleue"], ["#2a1218", "Bordeaux"], ["#13241c", "Forêt"]];
export const CX_LISERES = [["", "D'origine"], ["#8fd3bf", "Vert d'eau"], ["#e0a03c", "Ambre"], ["#ff8fb1", "Rose"], ["#9cc8f2", "Glacier"], ["#b9a6ff", "Lavande"], ["#e0533c", "Braise"], ["#d8b45a", "Or"], ["#eef0f2", "Blanc"]];
export const HEX = /^#[0-9a-f]{6}$/i;
const lumOf = (h) => { const n = parseInt(String(h).slice(1), 16); return ((n >> 16 & 255) * 0.299 + (n >> 8 & 255) * 0.587 + (n & 255) * 0.114) / 255; };
const mix = (h, k) => { const n = parseInt(String(h).slice(1), 16); const f = (v) => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, "0"); return "#" + f(n >> 16 & 255) + f(n >> 8 & 255) + f(n & 255); };

// { look, paper: { tone | hex, tex, cxPage, cxTint } } → ce que lit le lecteur. L'encre suit le papier : le texte reste lisible quelle que soit la couleur.
export function paperSpec(M) {
  const P = M.paper || {}; const over = {}; const c = HEX.test(P.hex || "") ? P.hex : (PTONES.find((x) => x[0] === P.tone) || [])[2];
  if (c) { const dark = lumOf(c) < 0.5; Object.assign(over, { p: c, p2: mix(c, dark ? 0.06 : -0.06), p3: mix(c, dark ? 0.12 : -0.15), ink: dark ? "#ece6d9" : "#211c15", ink2: dark ? mix(c, 0.62) : mix(c, -0.6) }); }
  if (P.tex) over.tex = P.tex;
  if (!M.look && !Object.keys(over).length) return null;
  if (!M.look) Object.assign(over, { d: "Cormorant Garamond", r: "Spectral" });
  return { theme: M.look || undefined, over };
}
export const interieurDe = (M) => ({ look: paperSpec(M) || null, cxInt: M.paper?.cxPage || M.paper?.cxTint ? { cxPage: M.paper.cxPage || "", cxTint: M.paper.cxTint || "" } : null });
// …et l'inverse : ce qui est déjà choisi sur l'œuvre. `defaut` : le style qu'elle prend toute seule (celui de son monde).
export function pagesDe(item, defaut = "") {
  const I = item?.reader_interieur || {}, o = I.look?.over || {}, t = o.p && PTONES.find((x) => x[2] === o.p); const seul = !I.look;
  return { look: seul ? (LOOKS[item?.reader_look] ? item.reader_look : LOOKS[defaut] ? defaut : "") : I.look.theme || "", paper: { ...(t ? { tone: t[0] } : o.p ? { hex: o.p } : {}), ...(o.tex ? { tex: o.tex } : {}), ...(I.cxInt?.cxPage ? { cxPage: I.cxInt.cxPage } : {}), ...(I.cxInt?.cxTint ? { cxTint: I.cxInt.cxTint } : {}) } };
}
// les couleurs du confort de lecture (Aa) : les mêmes que dans alexandrie.css
const FOND_LU = { clair: "#fbfaf6", sepia: "#f1e4c8", nuit: "#16171b" };
// l'accent et l'encre pâle tels qu'ils se lisent sur ce qui est vraiment derrière le texte : le papier, la matière du Codex, ou le fond choisi par le lecteur
export function couleursLues({ look, cx = "", coeur = "", fond = "", teinte = "#7a1a1a" }) {
  const F = FOND_LU[fond] || (cx ? (HEX.test(coeur) ? coeur : CX_FOND[cx]) : look?.p || "#f3ecdd");
  const A = cx ? CX_ACC[cx] : look?.acc || teinte;
  return { "--acc-lu": lisible(A, F, 3), "--acct-lu": lisible(A, F, 5.8), ...(FOND_LU[fond] ? { "--ink2-lu": lisible(look?.ink2 || "#6d6457", F, 5) } : {}) };
}
// un livre d'Alexandrie a déjà ses pages à lui : tant qu'on garde son style, on ne remplace que ce qu'on change (ses accents, ses polices restent)
export const pagesDeLivre = (b) => ({ look: lookOf(b)?.key || "", paper: {}, de: lookOf(b)?.key || "" });
export function livreAvecPages(b, M) {
  if (!M || (M.de !== undefined && M.de !== (lookOf(b)?.key || ""))) return b; // le thème du livre a été changé depuis dans son texte : c'est lui qui compte
  const S = paperSpec(M), o = b.look || (hasLook(b.id) ? { like: b.id } : null), { cxInt } = interieurDe(M);
  return { ...b, look: M.look && M.look === lookOf(b)?.key ? { ...o, over: { ...(o?.over || {}), ...(S?.over || {}) } } : S || { over: {} }, ...(cxInt ? { cxInt } : {}) };
}
// le Manuscrit relié suit : sinon il remettrait l'ancien intérieur à la prochaine publication
export async function pagesVersManuscrit(cid, M) {
  const { atelierApi, bootstrapAvecAttente, pickItem } = await import("@/lib/atelier"); const ms = ((await bootstrapAvecAttente())?.items || []).find((i) => i.kind === "document" && i.fields?.manuscrit?.creation_id === cid); if (!ms) return false;
  const O = ms.fields.manuscrit, { tone, hex, tex, cxPage, cxTint, ...reste } = O.paper || {}; // eslint-disable-line no-unused-vars
  await atelierApi.updateItem(ms.id, pickItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...O, look: M.look || "", paper: { ...reste, ...M.paper } } } })); return true;
}
export async function garderPages(cid, M) {
  const { api } = await import("@/lib/api"); await api.put(`/creations/${cid}/pages`, interieurDe(M));
  try { await pagesVersManuscrit(cid, M); } catch (_) { return "sans-manuscrit"; } return "ok";
}
