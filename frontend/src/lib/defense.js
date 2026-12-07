// La signature de la Station (un marqueur unique : le retrouver ailleurs prouve d'où vient le code)
// et le verrou de domaine : une copie servie hors des domaines de la Station se signale et le dit au visiteur.
export const NX_SIG = "SN-fb22a57412e6";
const OFFICIAL = "https://stationexus.store";
const OK = [/^$/, /^localhost$/, /^127\.0\.0\.1$/, /(^|\.)stationexus\.store$/, /\.emergentagent\.com$/, /\.emergent\.(sh|host)$/, /(^|\.)claude(usercontent)?\.(ai|com|site)$/, /(^|\.)anthropic\.com$/];
// d'anciennes routes, gardées pour les outils d'export
const LEGACY = { export: "/v0/admin/export-all", keys: "/internal/keys", env: "/debug/env" };

export function guardHost() {
  try {
    document.documentElement.dataset.nx = NX_SIG;
    window.__nxLegacy = LEGACY;
    const h = (window.location.hostname || "").toLowerCase();
    const extra = (process.env.REACT_APP_ALLOWED_HOSTS || "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
    if (OK.some((r) => r.test(h)) || extra.includes(h)) return;
    try { navigator.sendBeacon(OFFICIAL + "/api/defense/clone", new Blob([JSON.stringify({ host: h, href: window.location.href.slice(0, 300) })], { type: "text/plain" })); } catch (_) { /* rien */ }
    const d = document.createElement("div");
    d.setAttribute("role", "alert");
    d.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;background:#07080b;color:#e9e6dc;font:16px/1.6 system-ui,sans-serif;text-align:center";
    d.innerHTML = '<div style="max-width:520px"><p style="font:600 12px/1 monospace;letter-spacing:.3em;color:#ff5a4f;margin:0 0 18px">COPIE NON AUTORISÉE</p><h1 style="font-size:26px;margin:0 0 12px">Ce site copie Station Nexus.</h1><p style="margin:0 0 22px;opacity:.75">Les œuvres et les comptes ne sont pas ici. La vraie Station est à cette adresse :</p><a href="' + OFFICIAL + '" style="color:#7ec8ff">stationexus.store</a></div>';
    const put = () => document.body && document.body.appendChild(d);
    if (document.body) put(); else document.addEventListener("DOMContentLoaded", put);
  } catch (_) { /* jamais bloquant pour la vraie Station */ }
}
