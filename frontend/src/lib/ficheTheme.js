// Comme le Nexus Shop : sombre par défaut, jamais selon le thème de la Station. Seul ton choix (« … › Mode clair ») change ça.
export function ficheSombre() {
  try { return localStorage.getItem("sx_atelier_dark") !== "0"; } catch (_) { return true; }
}
export const setFicheSombre = (v) => { try { localStorage.setItem("sx_atelier_dark", v ? "1" : "0"); window.dispatchEvent(new Event("nx-fiche-theme")); } catch (_) { /* rien */ } };
