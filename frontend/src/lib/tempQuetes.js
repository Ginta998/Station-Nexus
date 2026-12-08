// Les quêtes temporaires : on les prend maintenant, ou elles partent, et ne reviennent que bien plus tard.
// Fenêtre déterministe (pas de serveur, la même pour tout le monde) :
//   temp: { periode: 40, dure: 4, decal: 0 }  → ouverte 4 jours tous les 40 jours ;
//   temp: { du: "12-01", au: "12-31" }        → une saison, chaque année.
// Une fois acceptée, la quête reste à toi, même après la fin de la fenêtre.
const J = 864e5;
const numJour = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / J);
const md = (d) => String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export function tempOuverte(T, d = new Date()) {
  if (!T) return true;
  if (T.du) { const x = md(d); return T.du <= T.au ? x >= T.du && x <= T.au : x >= T.du || x <= T.au; }
  return (numJour(d) + (T.decal || 0)) % T.periode < T.dure;
}
// combien de jours il reste avant qu'elle parte (0 = c'est le dernier jour)
export function tempReste(T, d = new Date()) {
  if (!T) return null;
  if (T.du) { let n = 0; const x = new Date(d); while (n < 400) { x.setDate(x.getDate() + 1); if (!tempOuverte(T, x)) return n; n++; } return n; }
  return T.dure - 1 - ((numJour(d) + (T.decal || 0)) % T.periode);
}
// quand elle reviendra (en jours), si elle est fermée
export function tempRevient(T, d = new Date()) {
  if (!T) return 0; let n = 0; const x = new Date(d); while (n < 400 && !tempOuverte(T, x)) { x.setDate(x.getDate() + 1); n++; } return n;
}
export const tempMot = (T) => { const r = tempReste(T); return r == null ? "" : r <= 0 ? "Dernier jour : elle part ce soir." : `Elle part dans ${r + 1} jours, et ne reviendra que bien plus tard.`; };
