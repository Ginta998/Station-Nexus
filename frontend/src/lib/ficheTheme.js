// Comme le Nexus Shop : sombre par défaut, jamais selon le thème de la Station. Seul ton choix (« … › Mode clair ») change ça.
export function ficheSombre() {
  try { return localStorage.getItem("sx_atelier_dark") !== "0"; } catch (_) { return true; }
}
export const setFicheSombre = (v) => { try { localStorage.setItem("sx_atelier_dark", v ? "1" : "0"); window.dispatchEvent(new Event("nx-fiche-theme")); } catch (_) { /* rien */ } };

// Trois ambiances, comme les Paramètres : Blanc (soleil), Beige (crépuscule), Noir (lune)
export const FICHE_MODES = [["blanc", "Blanc"], ["beige", "Beige"], ["noir", "Noir"]];
export function ficheMode() {
  try { const m = localStorage.getItem("sx_atelier_mode"); if (m === "blanc" || m === "beige" || m === "noir") return m; return localStorage.getItem("sx_atelier_dark") === "0" ? "beige" : "noir"; } catch (_) { return "noir"; }
}
export const setFicheMode = (m) => { try { localStorage.setItem("sx_atelier_mode", m); localStorage.setItem("sx_atelier_dark", m === "noir" ? "1" : "0"); window.dispatchEvent(new Event("nx-fiche-theme")); } catch (_) { /* rien */ } };
export const nextFicheMode = (m) => ({ noir: "blanc", blanc: "beige", beige: "noir" }[m] || "noir");
