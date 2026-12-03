import { useEffect, useRef } from "react";
import { LOGO } from "@/lib/logoPaths";
import { StationMark, StationWord, StationTagline } from "@/components/StationLogo";

// Splash public « Genèse » : une galaxie naît d'un point de lumière, tourne, puis ses étoiles
// viennent dessiner la silhouette du lapin Stationexus. Onde de choc, le lapin net apparaît, puis le nom de la Station.
// Toutes les couleurs viennent du thème actif (--brand, --brand-2).

const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const out = (x) => 1 - Math.pow(1 - x, 3);
const clamp = (x) => Math.max(0, Math.min(1, x));

// Lit une couleur CSS (hex, rgb, nom) et la rend visible sur fond sombre.
function readColor(name, fallback) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  const c = document.createElement("canvas").getContext("2d");
  c.fillStyle = fallback; c.fillStyle = raw;
  const s = c.fillStyle;
  let rgb = s.startsWith("#") ? [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) : (s.match(/\d+/g) || [255, 255, 255]).slice(0, 3).map(Number);
  const lum = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
  if (lum < 0.35) { const k = (0.35 - lum) / 0.35 * 0.75 + 0.25; rgb = rgb.map((v) => Math.round(v + (255 - v) * k)); }
  return rgb;
}

// Petite tache lumineuse prérendue (bien plus rapide qu'un dégradé par particule).
function sprite([r, g, b]) {
  const c = document.createElement("canvas"); c.width = c.height = 32;
  const x = c.getContext("2d"); const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, `rgba(255,255,255,1)`); gr.addColorStop(0.22, `rgba(${r},${g},${b},.95)`); gr.addColorStop(0.55, `rgba(${r},${g},${b},.22)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return c;
}

// Points de la silhouette du lapin (corps + visière), à l'échelle de l'écran : la tête fait 2,4 R de haut.
const BUN = { x: 286, y: 64, w: 430, h: 570 };
function targets(R) {
  const pts = []; const hb = R * 2.4; const k = hb / BUN.h; const S = Math.ceil(hb) + 4;
  const off = document.createElement("canvas"); off.width = off.height = S;
  const o = off.getContext("2d"); o.translate((S - BUN.w * k) / 2, 2); o.scale(k, k); o.translate(-BUN.x, -BUN.y);
  o.fillStyle = "#fff"; o.fill(new Path2D(LOGO.body), "evenodd"); o.fill(new Path2D(LOGO.inner), "evenodd");
  const d = o.getImageData(0, 0, S, S).data; const step = Math.max(2, Math.round(hb / 150));
  for (let y = 0; y < S; y += step) for (let x = 0; x < S; x += step) if (d[(y * S + x) * 4 + 3] > 90) pts.push([x - S / 2, y - S / 2 - R * 0.05, 0]);
  return pts;
}

export function GenesisAnim({ children }) {
  const cv = useRef(null); const root = useRef(null);
  useEffect(() => {
    const el = cv.current; if (!el) return undefined;
    const g = el.getContext("2d");
    const dpr = Math.min(window.innerWidth < 700 ? 1.25 : 1.5, window.devicePixelRatio || 1);
    // Géométrie mesurée sur le canvas lui-même : le dessin et le texte partagent les mêmes coordonnées
    // (zoom aA, barre d'adresse du téléphone, rotation). Le titre et le bouton sont posés par variables CSS.
    let W = 0, H = 0, m = 1, cx = 0, cy = 0, R = 1;
    const fit = () => {
      W = el.clientWidth; H = el.clientHeight; el.width = W * dpr; el.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const th = root.current?.querySelector(".gx-title")?.offsetHeight || 80; const rh = 150; // titre, puis bienvenue + bouton
      R = Math.max(34, Math.min(Math.min(W, H * 0.9) * 0.21, (H - th - rh - 64) / 2.64));
      cy = Math.max(R * 1.32 + 14, Math.min(H * 0.35, H - 20 - rh - th - R * 1.32)); cx = W / 2; m = R / 0.21;
      const st = root.current?.style; if (!st) return;
      st.setProperty("--gx-cy", `${cy}px`); st.setProperty("--gx-r", `${R}px`);
      st.setProperty("--gx-ty", `${cy + R * 1.32}px`); st.setProperty("--gx-ry", `${Math.min(cy + R * 1.32 + th + 22, H - rh + 10)}px`);
    };
    fit();
    const A = readColor("--brand", "#3f86ff"), B = readColor("--brand-2", "#4fd6ff");
    root.current?.style.setProperty("--gx-a", `rgb(${A})`); root.current?.style.setProperty("--gx-b", `rgb(${B})`);
    const spr = [sprite(A), sprite(B), sprite([255, 255, 255])];
    const deep = A.map((v) => Math.round(2 + v * 0.03)).join(",");
    const small = W < 700; const N = small ? 620 : 1400;
    // rayons et cibles en proportion (de m et de R) : un redimensionnement ne casse rien
    const P = Array.from({ length: N }, (_, i) => {
      const arm = i % 3; const r = Math.pow(Math.random(), 0.55) * 0.5;
      return {
        r, a: (arm / 3) * Math.PI * 2 + r / 0.11 + (Math.random() - 0.5) * 0.55,
        w: 0.55 + 1.6 * (1 - r / 0.5), t: null, d: Math.random() * 0.35,
        s: 0.6 + Math.random() * 1.5, c: i % 7 === 0 ? 2 : i % 2, ph: Math.random() * 6.28,
        vx: 0, vy: 0,
      };
    });
    const stars = Array.from({ length: small ? 120 : 200 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now(); let raf = 0; let placed = false;
    // Les cibles (silhouette du lapin) sont posées juste avant la convergence
    const place = () => { if (placed) return; placed = true; const goal = targets(R).sort(() => Math.random() - 0.5); goal.slice(0, Math.min(goal.length, N - 120)).forEach((q, i) => { P[i].t = [q[0] / R, q[1] / R, q[2]]; }); };

    // Le trait net : le lapin en SVG (.gx-bun) apparaît par-dessus ; ici une simple lueur derrière lui
    const drawCrisp = (t, k) => {
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6);
      gr.addColorStop(0, `rgba(${A},${0.22 * k})`); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);
    };

    const frame = (now) => {
      const t = reduce ? 4 : (now - t0) / 1000;
      if (t > 1.35) place();
      g.globalCompositeOperation = "source-over";
      g.fillStyle = `rgba(${deep},.34)`; g.fillRect(0, 0, W, H); // traînées
      // Étoiles qui viennent vers nous, de plus en plus vite pendant la naissance de la galaxie
      const sp = 0.05 + 0.5 * Math.exp(-Math.pow((t - 1.6) / 0.6, 2));
      g.fillStyle = "#fff";
      for (const s of stars) {
        s.z -= sp * 0.016; if (s.z <= 0.02) { s.z = 1; s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; }
        const k = 0.5 / s.z; const x = W / 2 + s.x * W * k * 0.5, y = H / 2 + s.y * H * k * 0.5;
        g.globalAlpha = Math.min(0.85, (1 - s.z) * 1.1); g.fillRect(x, y, 1.2 + (1 - s.z) * 1.2, 1.2 + (1 - s.z) * 1.2);
      }
      g.globalAlpha = 1;
      // Lueur centrale
      const glow = clamp(t / 0.5) * (t < 2.55 ? 1 : 1.2 - 0.35 * clamp((t - 2.55) / 1));
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, m * 0.55);
      gr.addColorStop(0, `rgba(${A},${0.28 * glow})`); gr.addColorStop(0.5, `rgba(${B},${0.08 * glow})`); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(0, 0, W, H);

      g.globalCompositeOperation = "lighter";
      const birth = out(clamp((t - 0.25) / 1.15));
      const spin = t * 0.9;
      const crisp = out(clamp((t - 2.5) / 0.9));
      for (const p of P) {
        const a = p.a + spin * p.w; const rr = p.r * m * birth;
        let x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.92;
        let alpha = clamp((t - 0.2 - p.d * 0.6) / 0.4);
        const e = ease(clamp((t - 1.45 - p.d) / 1.05));
        if (p.t) {
          // Vers la silhouette : trajectoire courbe (on garde l'élan de la rotation)
          const bx = cx + p.t[0] * R, by = cy + p.t[1] * R;
          const sw = Math.sin(e * Math.PI) * (rr * 0.35 + 30);
          const nx = -(by - y), ny = bx - x; const nl = Math.hypot(nx, ny) || 1;
          x = x + (bx - x) * e + (nx / nl) * sw; y = y + (by - y) * e + (ny / nl) * sw;
          if (e >= 1) { x += Math.sin(t * 3 + p.ph) * 0.4; y += Math.cos(t * 2.6 + p.ph) * 0.4; }
          // une fois le trait net apparu, les particules s'effacent en poussière qui scintille
          alpha *= e >= 1 ? (1 - 0.82 * crisp) * (0.7 + 0.3 * Math.sin(t * 4 + p.ph)) : 1;
        } else if (t > 2.55) {
          // Étincelles soufflées par l'onde de choc
          if (!p.vx) { const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1; const f = 6 + Math.random() * 10; p.vx = (dx / l) * f; p.vy = (dy / l) * f; p.x = x; p.y = y; }
          p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.vy *= 0.97; x = p.x; y = p.y; alpha *= 1 - clamp((t - 2.55) / 1.2);
        }
        if (alpha <= 0.01) continue;
        const z = p.s * (p.t ? 0.5 + 0.5 * (1 - e) : 1) * (small ? 0.6 : 1) * 5.2;
        g.globalAlpha = alpha; g.drawImage(spr[p.c], x - z / 2, y - z / 2, z, z);
      }
      g.globalAlpha = 1;
      if (crisp > 0) drawCrisp(t, crisp);
      raf = requestAnimationFrame(frame);
    };
    g.fillStyle = `rgb(${deep})`; g.fillRect(0, 0, W, H);
    raf = requestAnimationFrame(frame);
    const onResize = () => { fit(); g.fillStyle = `rgb(${deep})`; g.fillRect(0, 0, W, H); };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, []);

  return (
    <div className="gx-root" ref={root}>
      <canvas ref={cv} className="gx-cv" aria-hidden="true" />
      <div className="gx-rays" />
      <div className="gx-shock" /><div className="gx-shock b" />
      <div className="gx-flash" />
      <div className="gx-bun"><StationMark tex="pinceau" expr="emerveille" wink={false} className="gx-b1" /><StationMark tex="pinceau" expr="clin" wink={false} className="gx-b2" /></div>
      <div className="gx-title">
        <div className="gx-word2 bx-w-rise" style={{ "--t": "2750ms" }}><StationWord letters /></div>
        <div className="gx-sub"><StationTagline /></div>
      </div>
      {children}
    </div>
  );
}
