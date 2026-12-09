import { SECRETS } from "@/data/equipe/secrets";
import { QUETES } from "@/data/equipe/quetes";

// Le niveau de lien avec chacune. Il monte avec les conversations (une seule compte toutes les cinq secondes),
// les secrets vus (2 points) et les quêtes finies où elle joue (3 points). Les points sont recopiés dans la mémoire
// (m.lienP) pour que le Marketplace et le Nexus Shop (public/equipe/equipe.js, NXEq.lien) affichent le même niveau.
export const NIVEAUX = [
  [0, "Inconnu·e"], [3, "De passage"], [8, "Habitué·e"], [16, "Proche"], [28, "Confident·e"], [45, "Famille"],
];
export function pointsLien(m, who) {
  const talks = ((m && m.talks) || {})[who] || 0;
  const seen = (m && m.seen) || {};
  const secrets = SECRETS.filter((s) => s.who === who && seen[s.id]).length;
  const q = (m && m.q) || {};
  const quetes = QUETES.filter((Q) => q[Q.id] === "fin" && (Q.steps || []).some((s) => s.who === who)).length;
  const aff = ((m && m.aff) || {})[who] || 0; // les réponses qui lui ont plu (ou déplu)
  return Math.max(0, talks + secrets * 2 + quetes * 3 + aff);
}
export function lienDe(m, who) {
  const p = Math.max(pointsLien(m, who), ((m && m.lienP) || {})[who] || 0); let n = 0;
  NIVEAUX.forEach(([s], i) => { if (p >= s) n = i; });
  const s0 = NIVEAUX[n][0]; const s1 = NIVEAUX[n + 1] ? NIVEAUX[n + 1][0] : null;
  return { n, nom: NIVEAUX[n][1], points: p, prochain: s1, part: s1 ? (p - s0) / (s1 - s0) : 1, suivant: NIVEAUX[n + 1] ? NIVEAUX[n + 1][1] : null };
}
// recopie les points dans la mémoire (lue par les pages hors de React)
export function noterLien(m, who) { const p = pointsLien(m, who); m.lienP = m.lienP || {}; if (m.lienP[who] !== p) { m.lienP[who] = p; return true; } return false; }
// les cinq losanges du niveau, pour un en-tête
export const losanges = (n) => "◆".repeat(n) + "◇".repeat(Math.max(0, NIVEAUX.length - 1 - n));
