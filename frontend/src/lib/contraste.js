// La lisibilité, calculée : une couleur garde sa teinte et s'éclaircit (ou s'assombrit) jusqu'à se lire sur son fond.
const RVB = (h) => { const n = parseInt(String(h).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const HEX = (c) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
export const estHex = (h) => /^#[0-9a-f]{6}$/i.test(h || "");
export const clarte = (h) => { const [r, v, b] = RVB(h).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * v + 0.0722 * b; };
export const contraste = (a, b) => { const x = clarte(a), y = clarte(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const deTeinte = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return HEX([f(0), f(8), f(4)]); };
// min : 4,5 pour un petit texte, 7 pour le texte qu'on lit longtemps (WCAG)
export function lisible(c, fond, min = 4.5) {
  if (!estHex(c) || !estHex(fond) || contraste(c, fond) >= min) return c;
  const vers = contraste("#ffffff", fond) > contraste("#000000", fond) ? 255 : 0, d = RVB(c);
  for (let k = 0.05; k < 1; k += 0.05) { const x = HEX(d.map((v) => v + (vers - v) * k)); if (contraste(x, fond) >= min) return x; }
  return vers ? "#ffffff" : "#000000";
}
