// Les images du livre, sans quitter la Station : la 1re, la 4e, la couverture à plat et le livre en 3D (PNG).
// La couverture est la même que pour l'écran et le PDF (CoverFlat, dessinée en millimètres) : on la photographie
// avec html2canvas, puis on écrit le dos à la main (html2canvas ne sait pas écrire à la verticale) et on monte le volume.
import html2canvas from "html2canvas";
import { MM, PT_MM } from "@/lib/impression";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// la couverture entière, à plat, à ~300 dpi (moins pour les très grands formats, pour rester léger)
async function flatCanvas(element, dims) {
  const { createRoot } = await import("react-dom/client");
  const box = document.createElement("div"); box.style.cssText = "position:fixed;left:-99999px;top:0;pointer-events:none"; document.body.append(box);
  const root = createRoot(box); root.render(element);
  await wait(250); try { await document.fonts.ready; } catch (_) { /* rien */ }
  await Promise.all([...box.querySelectorAll("img")].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; }))));
  const pxmm = Math.min(300 / 25.4, 6000 / dims.totalW);
  let cv;
  try { cv = await html2canvas(box.firstElementChild, { scale: pxmm / MM, useCORS: true, backgroundColor: null, logging: false }); }
  finally { root.unmount(); box.remove(); }
  return { cv, pxmm };
}

// le dos, écrit à la main sur le canevas (même règle que l'écran : se lit de bas en haut en France)
function spineText(cv, pxmm, dims, { title, author, font, ink, dir }) {
  if (!dims.spineText) return;
  const g = cv.getContext("2d"); const { w, h, spine: s, bleed: b } = dims;
  const cx = (b + w + s / 2) * pxmm, cy = (b + h / 2) * pxmm, half = (h / 2 - 8) * pxmm;
  const pt = Math.min(11, (s * 0.5) / PT_MM); const px = pt * PT_MM * pxmm;
  g.save(); g.translate(cx, cy); g.rotate(dir === "us" ? Math.PI / 2 : -Math.PI / 2); g.fillStyle = ink; g.textBaseline = "middle";
  g.font = `600 ${px}px "${font}",serif`; g.textAlign = "left"; g.fillText(title, -half, 0, half * 1.3);
  if (author) { g.font = `${px * 0.8}px "${font}",serif`; g.textAlign = "right"; g.fillText(author.toUpperCase(), half, 0, half * 0.6); }
  g.restore();
}

const crop = (cv, pxmm, x, y, w, h) => { const o = document.createElement("canvas"); o.width = Math.round(w * pxmm); o.height = Math.round(h * pxmm); o.getContext("2d").drawImage(cv, Math.round(x * pxmm), Math.round(y * pxmm), o.width, o.height, 0, 0, o.width, o.height); return o; };

// le livre en volume : la 1re de face, le dos en biais, une ombre au sol, sur un fond doux tiré de la couverture
function mockup(front, spine, dims, { bg = "#e9e2d6", transparent = false } = {}) {
  const S = 1800, o = document.createElement("canvas"); o.width = S; o.height = S; const g = o.getContext("2d");
  if (!transparent) { const gr = g.createRadialGradient(S * 0.5, S * 0.42, 50, S * 0.5, S * 0.5, S * 0.75); gr.addColorStop(0, lighten(bg, 0.55)); gr.addColorStop(1, lighten(bg, 0.25)); g.fillStyle = gr; g.fillRect(0, 0, S, S); }
  const H = S * 0.66, Wf = (H * dims.w) / dims.h * 0.94; const Ws = Math.max(14, (H * dims.spine) / dims.h * 0.55), dy = H * 0.035;
  const x0 = (S - Wf - Ws) / 2, y0 = (S - H) / 2 - S * 0.02;
  // l'ombre au sol
  g.save(); g.filter = "blur(28px)"; g.fillStyle = "rgba(0,0,0,.32)"; g.beginPath(); g.ellipse(x0 + (Ws + Wf) / 2 + 30, y0 + H + 16, (Ws + Wf) * 0.56, 34, 0, 0, Math.PI * 2); g.fill(); g.restore();
  // le dos, en biais, un peu dans l'ombre
  // (en trapèze : le bord loin de nous est plus court, en haut comme en bas, tranche par tranche)
  const cols = Math.max(2, Math.round(Ws));
  for (let i = 0; i < cols; i++) { const t = i / cols; const inset = dy * (1 - t); const sx = (t * spine.width), sw = Math.max(1, spine.width / cols);
    g.drawImage(spine, sx, 0, sw, spine.height, x0 + i * (Ws / cols), y0 + inset, Ws / cols + 0.6, H - 2 * inset); }
  g.save(); g.beginPath(); g.moveTo(x0, y0 + dy); g.lineTo(x0 + Ws, y0); g.lineTo(x0 + Ws, y0 + H); g.lineTo(x0, y0 + H - dy); g.closePath();
  const sh = g.createLinearGradient(x0, 0, x0 + Ws, 0); sh.addColorStop(0, "rgba(0,0,0,.42)"); sh.addColorStop(1, "rgba(0,0,0,.18)"); g.fillStyle = sh; g.fill(); g.restore();
  // la 1re, avec la charnière marquée et un léger reflet
  g.drawImage(front, x0 + Ws, y0, Wf, H);
  const hl = g.createLinearGradient(x0 + Ws, 0, x0 + Ws + Wf, 0); hl.addColorStop(0, "rgba(0,0,0,.30)"); hl.addColorStop(0.03, "rgba(255,255,255,.16)"); hl.addColorStop(0.06, "rgba(0,0,0,.08)"); hl.addColorStop(0.5, "rgba(255,255,255,.05)"); hl.addColorStop(1, "rgba(0,0,0,.10)");
  g.fillStyle = hl; g.fillRect(x0 + Ws, y0, Wf, H);
  return o;
}
function lighten(hex, k) { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim()); if (!m) return "#ece6dc"; const n = parseInt(m[1], 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * k)); return `rgb(${c.join(",")})`; }

// tout d'un coup : { front, back, flat, mock } en canevas
export async function coverImages({ element, dims, title, author, font, ink, bg, dir }) {
  const { cv, pxmm } = await flatCanvas(element, dims);
  spineText(cv, pxmm, dims, { title, author, font, ink, dir });
  const { w, h, spine: s, bleed: b } = dims;
  const front = crop(cv, pxmm, b + w + s, b, w, h), back = crop(cv, pxmm, b, b, w, h), spine = crop(cv, pxmm, b + w, b, Math.max(s, 0.5), h);
  // la couverture d'ebook : 1600 × 2560 px (le rapport 1,6 recommandé par Amazon KDP), la 1re recadrée au centre
  const eb = document.createElement("canvas"); eb.width = 1600; eb.height = 2560; { const g = eb.getContext("2d"); const k = Math.max(1600 / front.width, 2560 / front.height); g.fillStyle = bg || "#1d2433"; g.fillRect(0, 0, 1600, 2560); g.drawImage(front, (1600 - front.width * k) / 2, (2560 - front.height * k) / 2, front.width * k, front.height * k); }
  return { front, back, flat: cv, mock: mockup(front, spine, dims, { bg }), ebook: eb, pxmm };
}

// enregistrer un canevas en PNG (dans la Station) ; renvoie aussi l'URL pour l'afficher (appui long sur téléphone)
export const toPngUrl = (cv) => new Promise((r) => cv.toBlob((bl) => r(bl ? URL.createObjectURL(bl) : cv.toDataURL("image/png")), "image/png"));
export function downloadUrl(url, name) { const a = document.createElement("a"); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); }
