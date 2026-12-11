// La page d'une œuvre suit la Station : claire sur une Station claire, sombre sur une Station sombre.
// Si l'artiste a choisi lui-même (« … › Mode clair / sombre »), son choix l'emporte.
const lum = (s) => {
  const m = String(s || "").match(/\d+(\.\d+)?/g); if (!m || m.length < 3) {
    const h = String(s || "").trim().replace("#", ""); if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return lumRgb(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16));
  }
  return lumRgb(+m[0], +m[1], +m[2]);
};
const lumRgb = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
export function ficheSombre() {
  try { const v = localStorage.getItem("sx_atelier_dark"); if (v === "0") return false; if (v === "1") return true; } catch (_) { /* rien */ }
  try {
    const cs = getComputedStyle(document.documentElement);
    const l = lum(cs.getPropertyValue("--bg-primary")) ?? lum(getComputedStyle(document.body).backgroundColor);
    return l == null ? true : l < 0.5;
  } catch (_) { return true; }
}
export const setFicheSombre = (v) => { try { localStorage.setItem("sx_atelier_dark", v ? "1" : "0"); window.dispatchEvent(new Event("nx-fiche-theme")); } catch (_) { /* rien */ } };
