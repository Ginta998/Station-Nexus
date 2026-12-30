import { bgUrl, posterUrl } from "@/lib/api";
import { texteAffiche } from "@/lib/affiche/texte";
// Les modèles d'affiche, aussi pour Partager (30 déc. 2026, Brichel : « plein de modèles de visuels avaient disparu »).
// Chaque modèle prend l'image et les mots de l'œuvre ; il se peint dans le format demandé, sur l'appareil.
const TAILLES = { story: [1080, 1920], post: [1080, 1350], carre: [1080, 1080] };
let atelier = null; const A = () => atelier || (atelier = import("@/lib/affiche/atelier"));
const PRETS = new Map();
export const imagesDe = (c) => (!c?.id ? [] : [c.has_bg ? bgUrl(c.id, c.updated_at) : "", c.has_poster ? posterUrl(c.id, c.updated_at, 1400) : ""].filter(Boolean).slice(0, 1));
export async function modelesPartage(c) { const a = await A(); const im = imagesDe(c), L = im.length ? await a.lue(im[0]) : null; return a.modeles(L?.coul || [], L ? "entier" : "sans", 1).filter((m) => m.cle !== "derriere"); }
async function prete(c, m, dit) { const k = [c.id, c.updated_at, m.cle, dit.sous, dit.accroche].join("|"); if (!PRETS.has(k)) { if (PRETS.size > 60) PRETS.delete(PRETS.keys().next().value); const im = imagesDe(c); PRETS.set(k, A().then((a) => a.pret({ ...m.a, mv: "non", ...(im.length ? { entier: 1 } : { sans: 1 }) }, { ...texteAffiche(c, dit.auteur), ...(m.cle === "bandeau" ? { credits: "" } : {}), ...(dit.sous ? { sous: dit.sous } : {}), ...(dit.accroche !== undefined ? { accroche: dit.accroche } : {}), images: im }))); } return PRETS.get(k); }
export async function visuel(c, m, taille, dit = {}, large = 0) { const a = await A(), S = await prete(c, m, dit), [w, h] = TAILLES[taille] || TAILLES.story, k = large ? large / w : 1; return a.enImage(S, { w: Math.round(w * k), h: Math.round(h * k) }); }
export const enBlob = (u) => fetch(u).then((r) => r.blob());
// l'aperçu en grand passe avant les miniatures
let prise = 0; export const occupe = (n) => { prise = n; }; export const quandLibre = async () => { for (let i = 0; prise && i < 40; i++) await new Promise((r) => setTimeout(r, 80)); };
