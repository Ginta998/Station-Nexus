// Détourer une image quand on le demande (29 déc. 2026, Brichel). Rien d'une IA : un calcul, sur l'appareil, sans rien envoyer.
// On part d'une idée (les bords sont le fond, le milieu est le sujet), on apprend les couleurs de chacun, puis chaque point rejoint
// celui dont le chemin est le plus court sans franchir de contour. Un coup de doigt « garder » ou « enlever » relance le calcul.
const toile = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const borne = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const PETIT = 340, GRAND = 1300;

// la moyenne autour de chaque point, en deux passages
function flou(A, w, h, r) { const B = new Float32Array(A.length), C = new Float32Array(A.length); for (let j = 0; j < h; j++) { let s = 0, n = 0; const o = j * w; for (let i = -r; i < w; i++) { if (i + r < w) { s += A[o + i + r]; n++; } if (i - r - 1 >= 0) { s -= A[o + i - r - 1]; n--; } if (i >= 0) B[o + i] = s / n; } }
  for (let i = 0; i < w; i++) { let s = 0, n = 0; for (let j = -r; j < h; j++) { if (j + r < h) { s += B[(j + r) * w + i]; n++; } if (j - r - 1 >= 0) { s -= B[(j - r - 1) * w + i]; n--; } if (j >= 0) C[j * w + i] = s / n; } } return C; }

export function ouvrirDecoupe(im) {
  const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, kg = Math.min(1, GRAND / Math.max(iw, ih)), W = Math.max(1, Math.round(iw * kg)), H = Math.max(1, Math.round(ih * kg)), kp = Math.min(1, PETIT / Math.max(W, H)), w = Math.max(2, Math.round(W * kp)), h = Math.max(2, Math.round(H * kp)), N = w * h;
  const source = toile(W, H), sx = source.getContext("2d", { willReadFrequently: true }); sx.imageSmoothingQuality = "high"; sx.drawImage(im, 0, 0, W, H);
  const p = toile(w, h), px = p.getContext("2d", { willReadFrequently: true }); px.imageSmoothingQuality = "high"; px.drawImage(source, 0, 0, w, h); const D = px.getImageData(0, 0, w, h).data;
  const R = new Float32Array(N), V = new Float32Array(N), B = new Float32Array(N), seau = new Uint16Array(N); for (let i = 0; i < N; i++) { R[i] = D[i * 4]; V[i] = D[i * 4 + 1]; B[i] = D[i * 4 + 2]; seau[i] = ((R[i] >> 4) << 8) | ((V[i] >> 4) << 4) | (B[i] >> 4); }
  const T = []; // les coups de doigt : { g: garder ?, r, P: [[x, y], …] } en part de l'image
  const trace = (x, t, ww, hh, k = 1) => { x.lineCap = x.lineJoin = "round"; x.lineWidth = Math.max(1, t.r * 2 * k * ww); x.beginPath(); t.P.forEach(([a, b], i) => (i ? x.lineTo(a * ww, b * hh) : x.moveTo(a * ww, b * hh))); if (t.P.length === 1) x.lineTo(t.P[0][0] * ww + 0.01, t.P[0][1] * hh); x.stroke(); };

  // ce que les couleurs disent : 1 le sujet, 0 le fond
  function couleurs(G, F) { const hs = new Float32Array(4096), hf = new Float32Array(4096); let ns = 0, nf = 0; for (let i = 0; i < N; i++) { if (G[i]) { hs[seau[i]] += G[i]; ns += G[i]; } if (F[i]) { hf[seau[i]] += F[i]; nf += F[i]; } }
    const lisser = (q) => { const o = new Float32Array(4096); for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) for (let c = 0; c < 16; c++) { const v = q[(a << 8) | (b << 4) | c]; if (!v) continue; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) { const A = a + x, E = b + y, Z = c + z; if (A < 0 || E < 0 || Z < 0 || A > 15 || E > 15 || Z > 15) continue; o[(A << 8) | (E << 4) | Z] += v / (1 + 2 * (Math.abs(x) + Math.abs(y) + Math.abs(z))); } } return o; };
    const a = lisser(hs), b = lisser(hf), P = new Float32Array(N); for (let i = 0; i < N; i++) { const u = a[seau[i]] / (ns || 1), v = b[seau[i]] / (nf || 1); P[i] = u + v > 0 ? (u + 1e-6) / (u + v + 2e-6) : 0.5; } return flou(P, w, h, 1); }
  // le chemin le plus court depuis des points de départ : changer de couleur ou franchir un contour coûte cher
  function chemin(G, P) { const d = new Float32Array(N).fill(1e6); for (let i = 0; i < N; i++) if (G[i] >= 1) d[i] = 0; const pas = (i, j, l) => { const e = Math.abs(R[i] - R[j]) + Math.abs(V[i] - V[j]) + Math.abs(B[i] - B[j]), v = d[j] + l * (0.004 + e / 260 + Math.abs(P[i] - P[j]) * 1.6); if (v < d[i]) d[i] = v; };
    for (let n = 0; n < 4; n++) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (x) pas(i, i - 1, 1); if (y) { pas(i, i - w, 1); if (x) pas(i, i - w - 1, 1.4); if (x < w - 1) pas(i, i - w + 1, 1.4); } } for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (x < w - 1) pas(i, i + 1, 1); if (y < h - 1) { pas(i, i + w, 1); if (x < w - 1) pas(i, i + w + 1, 1.4); if (x) pas(i, i + w - 1, 1.4); } } } return d; }
  const mains = () => { const c = toile(w, h), x = c.getContext("2d", { willReadFrequently: true }), M = new Int8Array(N); x.fillStyle = "#000"; x.fillRect(0, 0, w, h); T.forEach((t) => { x.strokeStyle = t.g ? "#ff0000" : "#0000ff"; trace(x, t, w, h); }); const Q = x.getImageData(0, 0, w, h).data; for (let i = 0; i < N; i++) M[i] = Q[i * 4] > 127 ? 1 : Q[i * 4 + 2] > 127 ? -1 : 0; return M; };

  let A = new Float32Array(N); // le masque, en petit
  function calculer() {
    const M = mains(), G = new Float32Array(N), F = new Float32Array(N), e = Math.max(2, Math.round(Math.min(w, h) * 0.025));
    // le fond : le tour de l'image, sans le milieu du bas (un portrait y touche souvent). Une couleur du tour n'est sûre que si elle revient ailleurs sur le tour.
    const bord = new Float32Array(4096); let nb = 0; const tour = (x, y) => x < e || y < e || x >= w - e || (y >= h - e && (x < w * 0.16 || x > w * 0.84)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (tour(x, y)) { bord[seau[y * w + x]]++; nb++; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a = (x / w - 0.5) / 0.24, b = (y / h - 0.52) / 0.3; if (tour(x, y) && (y < h * 0.8 || bord[seau[i]] > nb * 0.004)) F[i] = 1; else if (a * a + b * b < 1) G[i] = 1; }
    for (let i = 0; i < N; i++) if (M[i] > 0) { G[i] = 6; F[i] = 0; } else if (M[i] < 0) { F[i] = 6; G[i] = 0; }
    let P = couleurs(G, F);
    // trois tours : on apprend, on coupe, on réapprend avec la coupe
    for (let n = 0; n < 3; n++) { const gs = new Float32Array(N), fs = new Float32Array(N); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (M[i]) { if (M[i] > 0) gs[i] = 1; else fs[i] = 1; continue; } if (F[i] && P[i] < 0.6) fs[i] = 1; const a = (x / w - 0.5) / 0.34, b = (y / h - 0.52) / 0.42, dans = a * a + b * b < 1; if (n ? A[i] > 0.9 && P[i] > 0.62 && dans : G[i] && P[i] > 0.58) gs[i] = 1; if (n && A[i] < 0.1 && P[i] < 0.3) fs[i] = 1; }
      if (!gs.some((v) => v)) for (let i = 0; i < N; i++) if (G[i]) gs[i] = 1; const ds = chemin(gs, P), df = chemin(fs, P); for (let i = 0; i < N; i++) { const u = df[i] + 0.02, v = ds[i] + 0.02, q = (u * u) / (u * u + v * v); A[i] = borne((q - 0.5) * 2.4 + 0.5 + (P[i] - 0.5) * 0.35); }
      if (n < 2) { const g2 = new Float32Array(N), f2 = new Float32Array(N); for (let i = 0; i < N; i++) { g2[i] = A[i] > 0.7 ? 1 : 0; f2[i] = A[i] < 0.3 ? 1 : 0; if (M[i] > 0) g2[i] = 6; if (M[i] < 0) f2[i] = 6; } P = couleurs(g2, f2); } }
    miettes(M); }
  // les miettes : un îlot minuscule, dans un sens comme dans l'autre, rejoint ce qui l'entoure
  function miettes(M) { for (const s of [1, 0]) { const vu = new Uint8Array(N), Z = []; for (let i = 0; i < N; i++) { if (vu[i] || A[i] > 0.5 !== !!s) continue; const L = [i]; vu[i] = 1; let main = false; for (let k = 0; k < L.length; k++) { const q = L[k], x = q % w; if (M[q]) main = true; for (const v of [x ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q - w, q + w]) if (v >= 0 && v < N && !vu[v] && A[v] > 0.5 === !!s) { vu[v] = 1; L.push(v); } } Z.push({ L, main }); }
    const g = Math.max(0, ...Z.map((z) => z.L.length)); Z.forEach((z) => { if (!z.main && z.L.length < Math.max(N * 0.0012, s ? g * 0.05 : 0)) z.L.forEach((q) => { A[q] = s ? 0 : 1; }); }); } }

  // le masque en grand : il se recale sur les vrais contours de l'image (filtre guidé), puis les traits de la main ont le dernier mot
  const gris = (O, n) => { const g = new Float32Array(n); for (let i = 0; i < n; i++) g[i] = (O[i * 4] * 0.3 + O[i * 4 + 1] * 0.59 + O[i * 4 + 2] * 0.11) / 255; return g; };
  const gp = gris(D, N), grand = sx.getImageData(0, 0, W, H), gG = gris(grand.data, W * H);
  function masque() { const r = 3, eps = 4e-4, mI = flou(gp, w, h, r), mA = flou(A, w, h, r), II = flou(gp.map((v) => v * v), w, h, r), IA = flou(gp.map((v, i) => v * A[i]), w, h, r); let a = new Float32Array(N), b = new Float32Array(N); for (let i = 0; i < N; i++) { a[i] = (IA[i] - mI[i] * mA[i]) / (II[i] - mI[i] * mI[i] + eps); b[i] = mA[i] - a[i] * mI[i]; } a = flou(a, w, h, 2); b = flou(b, w, h, 2);
    const O = new Float32Array(W * H), fx = (w - 1) / Math.max(1, W - 1), fy = (h - 1) / Math.max(1, H - 1); for (let y = 0; y < H; y++) { const v = y * fy, y0 = Math.min(h - 1, v | 0), y1 = Math.min(h - 1, y0 + 1), ty = v - y0; for (let x = 0; x < W; x++) { const u = x * fx, x0 = Math.min(w - 1, u | 0), x1 = Math.min(w - 1, x0 + 1), tx = u - x0, i00 = y0 * w + x0, i10 = y0 * w + x1, i01 = y1 * w + x0, i11 = y1 * w + x1, q = (L) => (L[i00] * (1 - tx) + L[i10] * tx) * (1 - ty) + (L[i01] * (1 - tx) + L[i11] * tx) * ty, i = y * W + x; O[i] = borne((q(a) * gG[i] + q(b) - 0.5) * 3 + 0.5); } }
    if (T.length) { const c = toile(W, H), x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#000"; x.fillRect(0, 0, W, H); T.forEach((t) => { x.strokeStyle = t.g ? "#ff0000" : "#0000ff"; trace(x, t, W, H, 0.8); }); const Q = x.getImageData(0, 0, W, H).data; for (let i = 0; i < O.length; i++) { const g = Q[i * 4] / 255, f = Q[i * 4 + 2] / 255; if (g || f) O[i] = Math.max(O[i] * (1 - f), g); } } return O; }

  let M = null; const refaire = () => { calculer(); M = masque(); };
  // l'aperçu : ce qui part s'efface presque ; on le voit encore, pour pouvoir le reprendre
  function apercu() { const c = toile(W, H), x = c.getContext("2d"), I = new ImageData(new Uint8ClampedArray(grand.data), W, H), O = I.data; for (let i = 0; i < M.length; i++) O[i * 4 + 3] *= 0.13 + 0.87 * M[i]; x.putImageData(I, 0, 0); return c; }
  // l'image découpée : aux bords, on retire la couleur du fond restée dans les points à moitié pleins
  function sortie() { const f = [0, 1, 2].map((k) => { const L = new Float32Array(N), Z = new Float32Array(N); for (let i = 0; i < N; i++) { const q = 1 - A[i] > 0.7 ? 1 : 0; L[i] = [R, V, B][k][i] * q; Z[i] = q; } const l = flou(L, w, h, 5), z = flou(Z, w, h, 5); return l.map((v, i) => (z[i] > 0.02 ? v / z[i] : -1)); }), c = toile(W, H), I = new ImageData(new Uint8ClampedArray(grand.data), W, H), O = I.data; let n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, a = M[i], o = i * 4; if (a > 0.5) n++; if (a > 0.03 && a < 0.97) { const j = Math.min(h - 1, Math.round(y * kp)) * w + Math.min(w - 1, Math.round(x * kp)); if (f[0][j] >= 0) for (let k = 0; k < 3; k++) O[o + k] = (O[o + k] - (1 - a) * f[k][j]) / Math.max(0.25, a); } O[o + 3] *= a; }
    if (n < W * H * 0.004) return Promise.resolve(null); c.getContext("2d").putImageData(I, 0, 0); return new Promise((r) => c.toBlob(r, "image/png")); }
  refaire();
  return { W, H, source, apercu, sortie, get traits() { return T.length; }, ajouter: (t) => { T.push(t); refaire(); }, annuler: () => { T.pop(); refaire(); }, vider: () => { T.length = 0; refaire(); } };
}
