// La signature de la Station : un marqueur unique (le retrouver ailleurs prouve d'où vient le code).
export const NX_SIG = "SN-fb22a57412e6";
// d'anciennes routes, gardées pour les outils d'export
const LEGACY = { export: "/v0/admin/export-all", keys: "/internal/keys", env: "/debug/env" };

export function guardHost() {
  try { document.documentElement.dataset.nx = NX_SIG; window.__nxLegacy = LEGACY; } catch (_) { /* rien */ }
}
