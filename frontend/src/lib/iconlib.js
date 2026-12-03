import MAN from "@/assets/iconlib/iconlib.json";

// Bibliothèque d'icônes (Pinceau, Craie, Aventure, Pixel) : une planche par jeu, chaque icône un masque
// teinté par le thème. On s'y réfère par « lib:<jeu>:<numéro> ».
const ctx = require.context("@/assets/iconlib", false, /\.webp$/);
const src = (k) => { try { const m = ctx(`./${k}.webp`); return m.default || m; } catch (_) { return ""; } };
export const ICON_LIBS = MAN.map((s) => ({ ...s, src: src(s.key) }));
export function LibIcon({ id, size = 18, style }) {
  const [, k, n] = String(id).split(":"); const s = ICON_LIBS.find((x) => x.key === k); const i = +n;
  if (!s || !(i >= 0 && i < s.n)) return null;
  const c = i % s.cols; const r = Math.floor(i / s.cols); const m = `url(${s.src})`; const ms = `${s.cols * size}px ${s.rows * size}px`; const mp = `${-c * size}px ${-r * size}px`;
  return <span className="nx-ic nxi-img nxi-lib" aria-hidden="true" style={{ width: size, height: size, WebkitMaskImage: m, maskImage: m, WebkitMaskSize: ms, maskSize: ms, WebkitMaskPosition: mp, maskPosition: mp, ...style }} />;
}
