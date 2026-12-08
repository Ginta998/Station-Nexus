// La vie de la Station contre l'emprise du Black Gate : plus la Station est animée (tu crées, tu publies, tes œuvres s'accumulent,
// le public te soutient), moins les Effaceurs ont de pouvoir : ils viennent plus rarement et se chassent plus vite.
// Tout se calcule sur la mémoire de l'Équipe (m) : m.gx = les jours où tu as créé (30 derniers), m.nbo = nombre d'œuvres, m.sout = soutiens.
const jour = (t = Date.now()) => new Date(t).toLocaleDateString("sv-SE");
export function noterGeste(m) { const d = jour(); const l = (m.gx || []).filter((x) => Date.now() - new Date(x) < 30 * 864e5); if (l[l.length - 1] !== d || l.filter((x) => x === d).length < 5) l.push(d); m.gx = l.slice(-60); }
export function vitalite(m) {
  const jours14 = new Set((m.gx || []).filter((x) => Date.now() - new Date(x) < 14 * 864e5)).size; // jours actifs sur deux semaines
  const v = Math.min(1, jours14 / 8) * 0.55 + Math.min(1, (m.nbo || 0) / 15) * 0.3 + Math.min(1, (m.sout || 0) / 10) * 0.15;
  return Math.max(0, Math.min(1, v));
}
export const emprise = (m) => 1 - vitalite(m);
// tous les combien de jours un Effaceur peut se montrer (incursion ou passage) : 3 jours si la Station dort, 12 si elle vit
export const intervalleJours = (m) => 3 + Math.round(9 * vitalite(m));
export const peutVenir = (m) => !m.effVu || Date.now() - m.effVu >= intervalleJours(m) * 864e5;
// combien de gestes pour en chasser un
export const gestesPourChasser = (m) => { const v = vitalite(m); return v > 0.7 ? 2 : v < 0.25 ? 4 : 3; };
export const empriseMot = (m) => { const e = emprise(m); return e > 0.66 ? "forte" : e > 0.33 ? "moyenne" : "faible"; };
