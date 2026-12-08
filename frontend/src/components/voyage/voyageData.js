// L'artefact Voyage : les niveaux de visa et les durées, partagés par le guichet public et l'Atelier de l'hôte.
export const NIVEAUX_VISA = [
  { k: "regard", nom: "Regard", court: "Voir l'Atelier", desc: "Tes mondes et tes fiches, en lecture seule, sans les endroits masqués." },
  { k: "notes", nom: "Notes", court: "Laisser des notes", desc: "Tout le Regard, et des notes laissées à l'hôte, qu'il lit et range." },
  { k: "coulisses", nom: "Coulisses", court: "Les coulisses", desc: "Tout le reste, plus les brouillons (l'inbox) et les manuscrits." },
  { k: "ensemble", nom: "Ensemble", court: "Créer à plusieurs", desc: "Tout, et la table commune, où l'on écrit à plusieurs." },
];
export const DUREES_VISA = [["24h", "24 heures"], ["7j", "7 jours"], ["30j", "30 jours"], ["resident", "Carte de résident"]];
export const nomNiveau = (k) => NIVEAUX_VISA.find((n) => n.k === k)?.nom || k;
export const nomDuree = (k) => (DUREES_VISA.find((d) => d[0] === k) || [k, k])[1];
export const STATUTS_VISA = { demande: "En attente", actif: "En cours", expire: "Expiré", refuse: "Refusé", revoque: "Retiré" };
export function reste(fin) {
  if (!fin) return "sans limite";
  const ms = new Date(fin).getTime() - Date.now(); if (ms <= 0) return "expiré";
  const h = Math.floor(ms / 36e5); if (h < 48) return `encore ${h} h`;
  return `encore ${Math.floor(h / 24)} jours`;
}
// Le code de porte affiché sur le tableau des arrivées (décoratif, tiré de l'identifiant du visa)
export const porte = (id) => "P" + String(parseInt(String(id || "0").slice(0, 4), 16) % 40 + 1).padStart(2, "0");
