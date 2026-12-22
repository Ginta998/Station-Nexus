// 21 déc. : les ressources achetées (sorts, cristaux, jeux, lueurs, squelette du Mannequin), hors du dépôt public.
// Elles restent dans src/assets/prives (ignoré par git) et partent seulement dans le site construit. Les artefacts
// (public/modules/*) les lisent par window.NX_PRIVES ; si le dossier est vide, chacun garde son propre dessin.
import { DECORS } from "./decors";
import PIECES from "@/assets/jeux/pieces.webp"; // les pièces d'échecs de la Station (à nous : rendues par tools/jeux)

const ctx = require.context("@/assets/prives", false, /\.(webp|bin|json)$/);
const urls = {}; let index = {};
// une adresse complète : les artefacts vivent dans public/modules/<dossier>/, une adresse relative s'y perdrait
const complete = (u) => { try { return /^data:/.test(u) ? u : new URL(u, document.baseURI).href; } catch (_) { return u; } };
ctx.keys().forEach((k) => { const n = k.replace("./", ""); if (n === "index.json") index = ctx(k); else urls[n] = complete(ctx(k)); });

urls["pieces.webp"] = complete(PIECES);
index = { ...index, pieces: { cols: 6, n: 12 } };
export const prive = (nom) => urls[nom] || "";
export const grille = (nom) => index[nom] || null;
export const aDesPrives = () => Object.keys(urls).length > 1;

// une icône de sort (n : 0..99), en style CSS prêt à poser ; null sans le pack
export function sortStyle(n, taille = 40) {
  const g = index.sorts, u = urls["sorts.webp"]; if (!g || !u) return null;
  const i = ((n % g.n) + g.n) % g.n, rows = Math.ceil(g.n / g.cols), k = taille / g.cell;
  return { backgroundImage: `url(${u})`, backgroundSize: `${g.cols * taille}px ${rows * taille}px`, backgroundPosition: `${-(i % g.cols) * taille}px ${-Math.floor(i / g.cols) * taille}px`, width: taille, height: taille, borderRadius: 10 * k };
}

try { window.NX_PRIVES = Object.freeze({ url: prive, grille, liste: Object.keys(urls) }); } catch (_) { /* rien */ }
// 22 déc. : les fonds Espace (décors réservés) prêtés à la salle des splashs pour les splashs NX ; vide si le dossier est absent
try { const E = {}; DECORS.filter((d) => /^esp-\d+$/.test(d.id) && d.full).forEach((d) => { E[d.id] = complete(d.full); }); window.NX_ESPACE = Object.freeze(E); } catch (_) { /* rien */ }
