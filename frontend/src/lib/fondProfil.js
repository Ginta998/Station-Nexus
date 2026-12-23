// 23 déc. (Brichel : « faire un profil sans importer de zip ») : la Station compose elle-même les fonds larges d'un profil.
// Trois mises en page : le personnage découpé sur un aplat, l'image en grand volet à droite, ou l'image seule.
// Tout se calcule sur l'appareil, à partir de ses images ; rien d'inventé, on ne retouche pas le dessin.
export const LW = 1920, LH = 1080, PW = 1080, PH = 1920;
export const KANJI = [["龍", "Dragon"], ["炎", "Flamme"], ["光", "Lumière"], ["森", "Forêt"], ["海", "Mer"], ["空", "Ciel"], ["夜", "Nuit"], ["夢", "Rêve"], ["花", "Fleur"], ["影", "Ombre"], ["月", "Lune"], ["星", "Étoile"], ["風", "Vent"], ["雷", "Foudre"], ["雪", "Neige"], ["刀", "Sabre"], ["武", "Guerrier"], ["鬼", "Démon"], ["王", "Roi"], ["心", "Cœur"], ["絆", "Lien"], ["旅", "Voyage"], ["街", "Ville"], ["音", "Son"]];
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const lum = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
export const loin = (a, b) => { const [h, s, l] = tsl(rvb(a)), [H, S, K] = tsl(rvb(b)); if (s < 0.16 || S < 0.16) return s < 0.16 && S < 0.16 ? Math.abs(l - K) > 0.3 : true; return Math.min(Math.abs(h - H), 360 - Math.abs(h - H)) > 22; };
export const clair = (h) => lum(rvb(h)) > 150;
export const hexe = (c) => "#" + c.map((v) => Math.round(borne(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const rvb = (h) => [1, 3, 5].map((i) => parseInt(String(h).slice(i, i + 2), 16) || 0);
const tsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0; let h = 0; if (d) h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, s, l]; };
const versRvb = ([h, s, l]) => { const a = s * Math.min(l, 1 - l); const f = (n) => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4)]; };
const toile = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

// une image couchée se redresse (quarts de tour) : le reste du code ne voit qu'une image droite
export const ouvrir = async (src, tour = 0) => { const i = await charger(src); if (!i || !tour) return i; const d = tour % 2; const c = toile(d ? i.height : i.width, d ? i.width : i.height); const x = c.getContext("2d"); x.translate(c.width / 2, c.height / 2); x.rotate((tour * Math.PI) / 2); x.drawImage(i, -i.width / 2, -i.height / 2); c.src = src + "#" + tour; return c; };
const charger = (src) => new Promise((ok) => { const i = new Image(); i.crossOrigin = "anonymous"; i.decoding = "async"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

// ce qu'il y a dans l'image : son bord (uni ou non), sa forme, ses couleurs. null si l'image ne se laisse pas lire.
export function lire(im) {
  const k = 160 / Math.max(im.width, im.height); const w = Math.max(8, Math.round(im.width * k)), h = Math.max(8, Math.round(im.height * k)); const c = toile(w, h); const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
  let D; try { D = x.getImageData(0, 0, w, h).data; } catch (_) { return null; }
  const P = (i, j) => { const o = (j * w + i) * 4; return [D[o], D[o + 1], D[o + 2]]; };
  const bord = []; for (let i = 0; i < w; i++) bord.push(P(i, 1), P(i, h - 2)); for (let j = 0; j < h; j++) bord.push(P(1, j), P(w - 2, j));
  // la couleur la plus fréquente du bord
  const seau = {}; bord.forEach((p) => { const q = p.map((v) => v >> 4).join(); (seau[q] = seau[q] || []).push(p); }); const G = Object.values(seau).sort((a, b) => b.length - a.length)[0]; const fond = [0, 1, 2].map((i) => G.reduce((a, p) => a + p[i], 0) / G.length);
  const uni = bord.filter((p) => p.every((v, i) => Math.abs(v - fond[i]) < 26)).length / bord.length; const plat = bord.filter((p) => p.every((v, i) => Math.abs(v - fond[i]) < 12)).length / bord.length; // un papier texturé ne se découpe pas proprement
  // les couleurs : par teinte, pondérées par leur vivacité
  const T = Array.from({ length: 12 }, () => ({ n: 0, s: [0, 0, 0] })); let gris = 0, somme = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = P(i, j); const [t, s, l] = tsl(p); if (uni > 0.5 && p.every((v, q) => Math.abs(v - fond[q]) < 30)) continue; somme++; if (s < 0.18 || l < 0.1 || l > 0.93) { gris++; continue; } const o = T[Math.floor(t / 30) % 12]; const f = s * (1 - Math.abs(l - 0.5)); o.n += f; o.s = o.s.map((v, q) => v + p[q] * f); }
  const vives = T.filter((o) => o.n > 0).sort((a, b) => b.n - a.n).slice(0, 5).map((o) => o.s.map((v) => v / o.n));
  // un aplat ni criard ni sale : on garde la teinte, on règle le reste
  const aplat = (p) => { const [t, s, l] = tsl(p); return hexe(versRvb([t, borne(s, 0.3, 0.74), borne(l, 0.27, 0.5)])); };
  const sombre = gris > somme * 0.8; const nues = vives.map(aplat); const base = uni > 0.5 && tsl(fond)[1] > 0.25 && lum(fond) > 24 && lum(fond) < 235 ? hexe(fond) : "";
  const coul = [...new Set([base, ...(sombre ? ["#3a3c42"] : []), ...nues, "#3a3c42", "#d8d2c4"].filter(Boolean))].slice(0, 6);
  return { uni, fond, coul, style: im.width > im.height * 1.2 && uni < 0.6 ? "plein" : uni > 0.6 && plat > 0.52 ? "decoupe" : "volet" };
}

export function kanjiPour(hex, pris = []) {
  const [t, s, l] = tsl(rvb(hex)); const F = s < 0.16 ? (l > 0.6 ? "雪月風心" : "影刀夜月") : t < 18 || t >= 345 ? "炎刀鬼武" : t < 42 ? "龍旅武心" : t < 68 ? "光雷王音" : t < 165 ? "森風旅心" : t < 200 ? "海風絆街" : t < 250 ? "空海星絆" : t < 292 ? "夜夢星王" : "花夢心音";
  return [...F, ...KANJI.map((k) => k[0])].find((k) => !pris.includes(k)) || F[0];
}

let POLICE = null;
const police = (mot) => { const f = "Shippori Mincho";
  if (!POLICE) { POLICE = new Set(); }
  if (!POLICE.has(mot)) { POLICE.add(mot); const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@800&text=${encodeURIComponent(mot)}&display=block`; document.head.appendChild(l); return new Promise((ok) => { const fin = setTimeout(ok, 2500); l.onload = () => document.fonts.load(`800 200px "${f}"`, mot).catch(() => 0).then(() => { clearTimeout(fin); ok(); }); l.onerror = () => { clearTimeout(fin); ok(); }; }); }
  return document.fonts.load(`800 200px "${f}"`, mot).catch(() => 0); };

// découper : on part des bords et on efface la couleur du fond, sans toucher à ce qui est enfermé dans le dessin
const MEM = new Map();
function decoupe(im, fond) {
  const cle = im.src; if (MEM.has(cle)) return MEM.get(cle);
  const k = Math.min(1.5, 1300 / Math.max(im.width, im.height)); const w = Math.round(im.width * k), h = Math.round(im.height * k); const c = toile(w, h); const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, w, h);
  const I = x.getImageData(0, 0, w, h), D = I.data; const vu = new Uint8Array(w * h); const pile = new Int32Array(w * h); let n = 0; const S = 30;
  const pousse = (p) => { if (vu[p]) return; const o = p * 4; if (Math.abs(D[o] - fond[0]) < S && Math.abs(D[o + 1] - fond[1]) < S && Math.abs(D[o + 2] - fond[2]) < S) { vu[p] = 1; pile[n++] = p; } };
  for (let i = 0; i < w; i++) { pousse(i); pousse((h - 1) * w + i); } for (let j = 0; j < h; j++) { pousse(j * w); pousse(j * w + w - 1); }
  while (n) { const p = pile[--n]; const i = p % w; if (i) pousse(p - 1); if (i < w - 1) pousse(p + 1); if (p >= w) pousse(p - w); if (p < w * (h - 1)) pousse(p + w); }
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = j * w + i; let a = 0, q = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const I2 = i + u, J2 = j + v; if (I2 < 0 || J2 < 0 || I2 >= w || J2 >= h) continue; q++; a += 1 - vu[J2 * w + I2]; }
    const m = borne((a / q - 0.42) * 2.2, 0, 1); D[p * 4 + 3] = vu[p] ? Math.min(D[p * 4 + 3], 255 * m * 0.6) : 255 * Math.max(m, 0.0); if (m > 0.6) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } }
  x.putImageData(I, 0, 0); const r = x1 > x0 && y1 > y0 ? { c, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, droite: x1 > w - 6, gauche: x0 < 5, bas: y1 > h - 6 } : null;
  if (MEM.size > 5) MEM.delete(MEM.keys().next().value); MEM.set(cle, r); return r;
}

let GRAIN = null;
const grain = (x, W, H) => { if (!GRAIN) { GRAIN = toile(180, 180); const g = GRAIN.getContext("2d"); const I = g.createImageData(180, 180); for (let i = 0; i < I.data.length; i += 4) { const v = Math.random() * 255; I.data[i] = I.data[i + 1] = I.data[i + 2] = v; I.data[i + 3] = 11; } g.putImageData(I, 0, 0); } x.fillStyle = x.createPattern(GRAIN, "repeat"); x.fillRect(0, 0, W, H); };
const couvre = (x, im, X, Y, W, H, haut = 0.35) => { const s = Math.max(W / im.width, H / im.height); const w = im.width * s, h = im.height * s; x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.drawImage(im, X + (W - w) / 2, Y + (H - h) * haut, w, h); x.restore(); };

/** composer un fond. o = { style, coul, mot } ; tel : le fond du téléphone ; ech : une miniature */
export async function composer(im, info, o, { tel = false, ech = 1 } = {}) {
  const W = tel ? PW : LW, H = tel ? PH : LH; const c = toile(Math.round(W * ech), Math.round(H * ech)); const x = c.getContext("2d"); x.scale(ech, ech); x.imageSmoothingQuality = "high";
  let style = o.style; let fig = null; if (style === "decoupe") { fig = decoupe(im, info.fond); if (!fig) style = "volet"; }
  if (style === "plein" || (tel && style === "volet")) { couvre(x, im, 0, 0, W, H); grain(x, W, H); return c; }
  const C = rvb(o.coul); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, hexe(C)); g.addColorStop(1, hexe(C.map((v) => v * 0.8))); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const lv = tel ? 0 : Math.round(borne((im.width * H) / im.height, 700, 960)); const libre = style === "volet" ? W - lv : W;
  const mot = [...String(o.mot || "")].slice(0, 3); if (mot.length) { await police(mot.join("")); const l0 = lum(C); x.fillStyle = hexe(C.map((v) => (l0 > 135 ? v * 0.76 : v * 1.16 + 14))); // le signe se lit toujours, même sur du jaune
    const T = tel ? [900, 520, 350][mot.length - 1] : Math.min([860, 480, 330][mot.length - 1], (libre * 0.86) / mot.length); x.font = `800 ${T}px "Shippori Mincho","Hiragino Mincho ProN","Noto Serif JP","Noto Serif CJK JP","Yu Mincho",serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(mot.join(""), tel ? W / 2 : style === "volet" ? libre / 2 : 560, tel ? H * 0.27 : H / 2 + T * 0.02); }
  if (style === "volet") couvre(x, im, W - lv, 0, lv, H);
  else { const s = tel ? Math.min((W * 1.02) / fig.w, (H * 0.72) / fig.h) : Math.min((H * (fig.bas ? 1 : 0.95)) / fig.h, 1000 / fig.w); const w = fig.w * s, h = fig.h * s; const X = tel ? (fig.droite ? W - w : fig.gauche ? 0 : (W - w) / 2) : fig.droite ? W - w : borne(1420 - w / 2, 0, W - w - 40); const Y = fig.bas ? H - h : tel ? H - h - 60 : (H - h) / 2; x.drawImage(fig.c, fig.x, fig.y, fig.w, fig.h, X, Y, w, h); }
  grain(x, W, H); return c;
}
export const enFichier = (c) => new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.88));

// la couleur vive du profil : la plus franche de toutes, assez claire pour se lire
export const accent = (L) => { const V = L.flatMap((i) => i.coul).map(rvb).map(tsl).filter((c) => c[1] > 0.3); if (!V.length) return "#c9a227"; const t = V.sort((a, b) => b[1] - a[1])[0]; return hexe(versRvb([t[0], borne(t[1], 0.55, 0.85), 0.54])); };
// les thèmes les plus proches de cette couleur
export const proches = (hex, T, n = 8) => { const [h, s] = tsl(rvb(hex)); return T.map((t) => { const w = (t.swatch || []).filter((c) => /^#[0-9a-f]{6}$/i.test(c)).map((c) => tsl(rvb(c))).sort((a, b) => b[1] - a[1])[0]; const e = w ? Math.min(Math.abs(w[0] - h), 360 - Math.abs(w[0] - h)) + Math.abs(w[1] - s) * 40 : 400; return [e, t]; }).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]); };
