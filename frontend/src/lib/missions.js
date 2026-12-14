// Les missions du public : aider l'artiste de la Station. Ce sont elles qui font reculer le Black Gate :
// une Station regardée, commentée, suivie, recommandée est une Station qu'ils ne peuvent pas prendre.
// Tout reste sur l'appareil du visiteur (clé sx_missions) ; rien n'est envoyé.
const K = "sx_missions";
export const lireMissions = () => { try { return { vues: [], jours: [], ...JSON.parse(localStorage.getItem(K) || "{}") }; } catch (_) { return { vues: [], jours: [] }; } };
const ecrire = (x) => { try { localStorage.setItem(K, JSON.stringify(x)); } catch (_) { /* rien */ } };
export function noterMission(k, v) {
  const x = lireMissions();
  if (k === "vue" && v && !x.vues.includes(v)) x.vues = [...x.vues, v].slice(-50);
  if (k === "jour") { const d = new Date().toLocaleDateString("sv-SE"); if (!x.jours.includes(d)) x.jours = [...x.jours, d].slice(-30); }
  if (k === "commente") x.commente = (x.commente || 0) + 1;
  if (k === "abonne") x.abonne = true;
  if (k === "partage") x.partage = true;
  ecrire(x);
}
export const MISSIONS = [
  { id: "regard", titre: "Le premier regard", quoi: "Ouvrir trois œuvres de la Station", fait: (x) => x.vues.length >= 3, compte: (x) => `${Math.min(3, x.vues.length)} / 3` },
  { id: "mot", titre: "Un mot pour l'artiste", quoi: "Laisser un commentaire sur une œuvre", fait: (x) => (x.commente || 0) > 0 },
  { id: "lien", titre: "Garder le lien", quoi: "S'abonner aux nouvelles de la Station", fait: (x) => !!x.abonne },
  { id: "retour", titre: "Revenir", quoi: "Revenir un autre jour", fait: (x) => x.jours.length >= 2, compte: (x) => `${Math.min(2, x.jours.length)} / 2 jours` },
  { id: "voix", titre: "Faire passer le mot", quoi: "Parler de cette Station à quelqu'un", fait: (x) => !!x.partage },
];
export const missionsFaites = () => { const x = lireMissions(); return MISSIONS.filter((m) => m.fait(x)).length; };
