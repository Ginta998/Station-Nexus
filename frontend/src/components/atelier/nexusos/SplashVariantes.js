import { useEffect, useRef, useState } from "react";
import { playSon } from "@/lib/sound";
import { faceUrl } from "@/data/equipe";
import "./splashVariantes.css";

// Trois démarrages de plus pour Nexus OS (refaits le 17 déc.) : peu de gestes, beaucoup d'air, et le son vient du sound design
// de la Station (les sons enregistrés, choisis dans Réglages › Démarrage), plus aucun son fabriqué par le code.
//  - accord : aux couleurs du thème ; un anneau fin se trace, douze points s'y posent, le nom apparaît dessous ;
//  - goutte : un point de lumière, une impulsion, une onde fine qui s'élargit et révèle le nom ;
//  - trait  : un trait se trace depuis le centre, les lettres se posent une à une, un petit carré rouge conclut.
export const SONS_VARIANTES = { accord: ["s019", "s124", "s126"], goutte: ["s130", "s069", "s131"], trait: ["s125", "s127", "s128"], pinceau: ["s134", "s128", "s070"], reflet: ["s124", "s069", "s070"], eclats: ["s019", "s130", "s124"] };
// 18 déc. (Brichel) : des démarrages musicaux, aux instruments Candy. Chaque splash est une petite composition (2 à 4 sons posés
// sur ce qu'on voit) : une nappe qui monte, l'instrument qui suit le geste, puis un point. Le son choisi dans Réglages › Démarrage
// remplace l'instrument principal (le premier de la liste ci-dessus). Tout reste en do majeur et ses voisins.
export const COMPO = {
  accord: [["s003", 0, 0.55], ["s019", 0.45, 0.85], ["s132", 1.05, 0.6]], // la nappe chaude, les pizzicati sur les douze points, l'accord sur le nom
  goutte: [["s069", 0, 0.6], ["s130", 0.7, 0.9], ["s070", 0.95, 0.55]], // le piano lointain, la tongue drum sur l'impulsion, le Rhodes dans l'onde
  trait: [["s017", 0, 0.45], ["s125", 0.75, 0.85], ["s034", 1.9, 0.7]], // le souffle du trait, le Rhodes sous les lettres, la cloche sur le carré
  // 18 déc., d'après les inspirations de Brichel (le pinceau d'un logo, le reflet qui glisse sur un nom, les éclats de verre)
  pinceau: [["s066", 0, 0.5], ["s134", 0.35, 0.85], ["s131", 1.7, 0.6]], // le souffle, la pluck longue sous le coup de pinceau, les cloches sur l'étiquette
  reflet: [["s003", 0, 0.5], ["s124", 0.6, 0.7], ["s127", 2.0, 0.75]], // la nappe chaude, l'arpège pendant que le reflet glisse, le Rhodes quand le nom s'allume
  eclats: [["s079", 0, 0.7], ["s019", 0.5, 0.8], ["s002", 2.15, 0.7]], // le souffle de lumière, les pizzicati sur les éclats, l'accord signature sur le nom
};
export const jouerCompo = (mode, lead) => { const L = COMPO[mode] || []; const ids = L.map(([id], i) => (i === 1 && lead && lead !== SONS_VARIANTES[mode]?.[0] ? lead : id));
  const tms = L.map(([, t, g], i) => setTimeout(() => { try { playSon(ids[i], { gain: g }); } catch (_) { /* pas de son */ } }, t * 1000)); return () => tms.forEach(clearTimeout); };
const muet = () => { try { return localStorage.getItem("nexus-muted") === "1"; } catch (_) { return false; } };
const lireTheme = () => {
  const cs = getComputedStyle(document.documentElement); const g = (k, d) => (cs.getPropertyValue(k) || "").trim() || d;
  return { bg: g("--bg-primary", "#0b0d12"), acc: g("--brand", "#e2453a"), tx: g("--text-primary", "#f1ebe0") };
};
// le tracé du « N » de pinceau (des points le long de trois coups : montée, diagonale, montée), avec l'épaisseur qui varie
const PIN = (() => { const L = []; const seg = (a, b, n, w0, w1) => { for (let i = 0; i < n; i++) { const q = i / n; L.push([a[0] + (b[0] - a[0]) * q + Math.sin(q * 3.1) * 0.02, a[1] + (b[1] - a[1]) * q, w0 + (w1 - w0) * Math.sin(q * Math.PI) ** 0.6 + 0.2]); } };
  seg([0.08, 0.95], [0.16, 0.08], 70, 0.9, 1.4); seg([0.16, 0.08], [0.78, 0.92], 110, 1.1, 1.8); seg([0.78, 0.92], [0.92, 0.05], 70, 1.0, 0.6); return L; })();
// les éclats : position finale, vitesse d'arrivée, rotation, taille, retard, et le visage qu'ils portent
const EC = [[-0.55, -0.2, -1.4, 0.3, -0.45, 0.9, 0.5, 0.05, 0], [0.5, -0.35, 1.3, -0.2, -0.4, 0.8, 0.45, 0.35, 1], [-0.2, 0.3, -0.6, 1.2, -0.42, 1.0, 0.4, 0.65, 2], [0.35, 0.25, 1.4, 0.8, -0.38, 0.7, 0.42, 0.95, 3], [0, -0.05, 0.2, -1.4, -0.44, 1.1, 0.55, 1.2, 4]].map(([x, y, vx, vy, r, w, h, d, f]) => ({ x, y, vx, vy, r, w, h, d, f }));
const VIS = typeof Image !== "undefined" ? ["rei", "sayuri", "elise", "ines", "mina"].map((who) => { const im = new Image(); try { im.src = faceUrl(who, "sourire"); } catch (_) { /* rien */ } return im; }) : [];
const doux = (k) => { const x = Math.max(0, Math.min(1, k)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }; // in-out
const sortie = (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);

export function NexusSplashVariante({ mode = "trait", son = "", onFin, attendre = false, sortir = false, onPasser }) {
  const cv = useRef(null); const [fin, setFin] = useState(false); const [th] = useState(() => lireTheme());
  const finir = useRef(() => {}); finir.current = () => { if (fin) return; setFin(true); setTimeout(() => onFin?.(), 900); };
  const att = useRef(attendre); att.current = attendre;
  const passer = () => (attendre ? onPasser?.() : finir.current());
  useEffect(() => { if (sortir) finir.current(); }, [sortir]);
  useEffect(() => {
    const c = cv.current; if (!c) return undefined; const cx = c.getContext("2d"); let raf = 0; let alive = true;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = window.innerWidth, H = window.innerHeight; c.width = W * dpr; c.height = H * dpr; cx.scale(dpr, dpr);
    const fs = Math.min(W * 0.05, 30); const X = W / 2, Y = H / 2; const fonte = `300 ${fs}px "Space Grotesk",sans-serif`;
    const reduit = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const mot = "NEXUS OS"; cx.font = fonte; const esp = fs * 0.55; const larg = [...mot].map((ch) => cx.measureText(ch).width); const total = larg.reduce((a, b) => a + b, 0) + esp * (mot.length - 1);
    // le nom, lettre par lettre, large et léger ; l'interlettrage se resserre doucement
    const ecrire = (y, col, t, debut, pas) => {
      cx.font = fonte; cx.textBaseline = "middle"; cx.textAlign = "left"; const ks = 1 - sortie((t - debut) / 1.6); const e = esp * (1 + ks * 0.5);
      let x0 = X - (total + (e - esp) * (mot.length - 1)) / 2;
      [...mot].forEach((ch, i) => { const k = sortie((t - debut - i * pas) / 0.7); if (k > 0) { cx.globalAlpha = k; cx.fillStyle = col; cx.fillText(ch, x0, y); } x0 += larg[i] + e; });
      cx.globalAlpha = 1;
    };
    const DUREE = 3.4; let t0 = 0;
    const draw = (now) => {
      if (!alive) return; const t = reduit ? DUREE : Math.max(0, (now - t0) / 1000); cx.clearRect(0, 0, W, H);
      if (mode === "pinceau") {
        // un grand coup de pinceau trace un « N » de calligraphie, la lumière s'y allume, puis une petite étiquette se pose à côté
        const S0 = Math.min(W, H) * 0.34, ox = X - S0 * 0.45, oy = Y - S0 * 0.5; const P = PIN;
        const k = doux(Math.min(1, t / 1.45)); const n = Math.floor(P.length * k);
        const lum = sortie((t - 1.2) / 0.9); const ac = th?.acc || "#3a6fd8";
        cx.save(); cx.shadowColor = ac; cx.shadowBlur = 18 + lum * 26;
        for (let i = 0; i < n; i++) { const [px, py, w] = P[i]; const q = i / P.length; cx.globalAlpha = 0.85 * (0.55 + 0.45 * Math.sin(q * 9 + 1) ** 2);
          cx.fillStyle = ac; cx.beginPath(); cx.ellipse(ox + px * S0, oy + py * S0, w * S0 * 0.06, w * S0 * 0.035, -0.6, 0, 6.29); cx.fill(); }
        if (lum > 0) { cx.globalAlpha = lum * 0.9; cx.shadowBlur = 8; for (let i = 0; i < P.length; i += 2) { const [px, py, w] = P[i]; cx.fillStyle = "#eaf2ff"; cx.beginPath(); cx.ellipse(ox + px * S0, oy + py * S0, w * S0 * 0.022, w * S0 * 0.012, -0.6, 0, 6.29); cx.fill(); } }
        cx.restore();
        const ke = sortie((t - 1.75) / 0.7); if (ke > 0) { const ex = X + S0 * 0.62, ey = Y + S0 * 0.06; cx.globalAlpha = ke; cx.fillStyle = "#f1ebe0"; cx.fillRect(ex, ey - 9, 74, 18); cx.fillStyle = "#0b0d12"; cx.font = `700 9px "Space Grotesk",sans-serif`; cx.textBaseline = "middle"; cx.textAlign = "left"; cx.fillText("NEXUS OS", ex + 8, ey + 0.5); }
      } else if (mode === "reflet") {
        // le nom, sombre ; un éclat de lumière le traverse de gauche à droite et l'allume derrière lui
        const fs2 = Math.min(W * 0.11, 68); cx.font = `600 ${fs2}px "Cormorant Garamond","Playfair Display",Georgia,serif`; cx.textAlign = "center"; cx.textBaseline = "middle";
        const mot2 = "NEXUS OS"; const lw = cx.measureText(mot2).width; const x0 = X - lw / 2 - 40, x1 = X + lw / 2 + 40;
        const kx = doux(Math.max(0, Math.min(1, (t - 0.35) / 1.6))); const gx = x0 + (x1 - x0) * kx; const allume = sortie((t - 1.9) / 0.8);
        cx.globalAlpha = 0.16 + 0.1 * sortie(t / 0.6); cx.fillStyle = "#c9cdd6"; cx.fillText(mot2, X, Y);
        cx.save(); cx.beginPath(); cx.rect(0, 0, gx, H); cx.clip(); const gr = cx.createLinearGradient(gx - 260, 0, gx, 0); gr.addColorStop(0, `rgba(241,235,224,${0.35 + 0.65 * allume})`); gr.addColorStop(1, "rgba(255,255,255,.95)");
        cx.globalAlpha = 1; cx.fillStyle = gr; cx.fillText(mot2, X, Y); cx.restore();
        if (allume > 0) { cx.globalAlpha = allume; cx.fillStyle = "#f6f2ea"; cx.fillText(mot2, X, Y); }
        const ga = Math.sin(Math.min(1, kx) * Math.PI) * (1 - allume * 0.9); if (ga > 0.01) { cx.save(); cx.globalCompositeOperation = "lighter";
          const rg = cx.createRadialGradient(gx, Y, 0, gx, Y, fs2 * 0.9); rg.addColorStop(0, `rgba(255,255,255,${0.95 * ga})`); rg.addColorStop(0.25, `rgba(190,210,255,${0.35 * ga})`); rg.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = rg; cx.fillRect(gx - fs2, Y - fs2, fs2 * 2, fs2 * 2);
          const lg = cx.createLinearGradient(gx - W * 0.3, 0, gx + W * 0.3, 0); lg.addColorStop(0, "rgba(0,0,0,0)"); lg.addColorStop(0.5, `rgba(200,220,255,${0.5 * ga})`); lg.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = lg; cx.fillRect(gx - W * 0.3, Y - 1, W * 0.6, 2); cx.restore(); }
      } else if (mode === "eclats") {
        // des éclats de verre bleuté glissent en biais, l'Équipe passe dedans, puis tout se range en quatre signes et le nom s'allume
        const ac = "#3d7bff"; const kp = Math.min(1, t / 2.0);
        EC.forEach((e, i) => { const d = t - e.d; if (d < 0 || d > 1.9) return; const k = sortie(d / 1.1), o = d < 1.5 ? 1 : 1 - (d - 1.5) / 0.4; const x = X + (e.x + (1 - k) * e.vx) * W * 0.5, y = Y + (e.y + (1 - k) * e.vy) * H * 0.5;
          cx.save(); cx.translate(x, y); cx.rotate(e.r); cx.globalAlpha = Math.max(0, o) * 0.92; const w = e.w * Math.min(W, H) * 0.42, h = e.h * Math.min(W, H) * 0.42;
          cx.beginPath(); cx.moveTo(-w / 2 + h * 0.3, -h / 2); cx.lineTo(w / 2, -h / 2); cx.lineTo(w / 2 - h * 0.3, h / 2); cx.lineTo(-w / 2, h / 2); cx.closePath(); cx.save(); cx.clip();
          const im = VIS[e.f]; if (im && im.complete && im.naturalWidth) { const sc = Math.max(w / im.naturalWidth, h / im.naturalHeight) * 1.1; cx.drawImage(im, -im.naturalWidth * sc / 2, -im.naturalHeight * sc / 2, im.naturalWidth * sc, im.naturalHeight * sc); }
          const g = cx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, "rgba(61,123,255,.55)"); g.addColorStop(0.6, "rgba(10,20,60,.35)"); g.addColorStop(1, "rgba(160,200,255,.4)"); cx.fillStyle = g; cx.fillRect(-w / 2, -h / 2, w, h); cx.restore();
          cx.strokeStyle = "rgba(170,205,255,.85)"; cx.lineWidth = 1.2; cx.stroke(); cx.restore(); });
        const ks = sortie((t - 1.95) / 0.6), flash = t > 2.5 && t < 3.0 ? Math.sin(((t - 2.5) / 0.5) * Math.PI) : 0;
        if (ks > 0) { const sz = Math.min(W, H) * 0.045, gap = sz * 2.6; cx.save(); cx.strokeStyle = "#cfe0ff"; cx.lineWidth = 2; cx.shadowColor = ac; cx.shadowBlur = 14; cx.globalAlpha = ks * (1 - sortie((t - 2.7) / 0.4));
          [-1.5, -0.5, 0.5, 1.5].forEach((m, i) => { const x = X + m * gap, y = Y - sz * 1.2 + (1 - ks) * 30; cx.beginPath();
            if (i === 0) { cx.moveTo(x, y - sz); cx.lineTo(x + sz, y); cx.lineTo(x, y + sz); cx.lineTo(x - sz, y); cx.closePath(); } else if (i === 1) cx.arc(x, y, sz * 0.9, 0, 6.29); else if (i === 2) { cx.moveTo(x, y - sz); cx.lineTo(x + sz, y + sz * 0.8); cx.lineTo(x - sz, y + sz * 0.8); cx.closePath(); } else cx.rect(x - sz * 0.85, y - sz * 0.85, sz * 1.7, sz * 1.7);
            cx.stroke(); }); cx.restore(); }
        if (flash > 0) { cx.save(); cx.globalCompositeOperation = "lighter"; const rg = cx.createRadialGradient(X, Y - 10, 0, X, Y - 10, W * 0.5); rg.addColorStop(0, `rgba(120,170,255,${0.8 * flash})`); rg.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = rg; cx.fillRect(0, 0, W, H); cx.restore(); }
        if (t > 2.6) ecrire(Y, "#e8f0ff", t, 2.6, 0.05);
      } else if (mode === "accord") {
        const R = Math.min(W, H) * 0.11; const cy = Y - fs * 1.4; const kr = doux(t / 1.3); const souffle = t > 1.6 ? Math.sin((t - 1.6) * 1.8) * 0.012 : 0;
        cx.strokeStyle = th.acc; cx.lineWidth = 1.2; cx.globalAlpha = 0.9; cx.beginPath(); cx.arc(X, cy, R * (1 + souffle), -Math.PI / 2, -Math.PI / 2 + kr * Math.PI * 2); cx.stroke();
        cx.fillStyle = th.acc;
        for (let i = 0; i < 12; i++) { const k = sortie((t - 0.5 - i * 0.06) / 0.8); if (k <= 0) continue; const a = -Math.PI / 2 + (i / 12) * Math.PI * 2; const r = R * (1 + souffle) + (1 - k) * R * 0.6;
          cx.globalAlpha = k; cx.beginPath(); cx.arc(X + Math.cos(a) * r, cy + Math.sin(a) * r, i % 3 ? 1.6 : 2.6, 0, 6.29); cx.fill(); }
        ecrire(cy + R + fs * 2.2, th.tx, t, 1.0, 0.07);
      } else if (mode === "goutte") {
        const cy = Y; const tp = 0.7; // le point de lumière, une impulsion, puis l'onde
        const kp = sortie(t / 0.5); const pouls = t > tp && t < tp + 0.35 ? 1 + Math.sin(((t - tp) / 0.35) * Math.PI) * 0.8 : 1; const fade = t > tp + 0.3 ? Math.max(0, 1 - (t - tp - 0.3) / 0.8) : 1;
        cx.globalAlpha = kp * fade; cx.fillStyle = "#eaf2ff"; cx.beginPath(); cx.arc(X, cy, 3.2 * pouls, 0, 6.29); cx.fill();
        const Rm = Math.max(W, H) * 0.7;
        for (let i = 0; i < 2; i++) { const ti = t - tp - 0.1 - i * 0.45; if (ti <= 0) continue; const k = sortie(ti / 2.4); const r = k * Rm; const a = (1 - k) * (i ? 0.25 : 0.6);
          if (a > 0.005) { cx.globalAlpha = a; cx.strokeStyle = "#cfe0ff"; cx.lineWidth = 1; cx.beginPath(); cx.arc(X, cy, r, 0, 6.29); cx.stroke(); } }
        const ti = t - tp - 0.1; if (ti > 0) { const r = sortie(ti / 2.4) * Rm; cx.save(); cx.beginPath(); cx.arc(X, cy, Math.max(0.01, r), 0, 6.29); cx.clip(); ecrire(cy, "#eef4ff", t, tp + 0.25, 0.04); cx.restore(); }
      } else {
        const cy = Y + fs * 1.3; const kt = doux(t / 1.2); const L = Math.min(W * 0.3, 300) * kt;
        cx.globalAlpha = 0.55; cx.fillStyle = "#f1ebe0"; cx.fillRect(X - L, cy, L * 2, 1);
        ecrire(Y - fs * 0.2, "#f1ebe0", t, 0.8, 0.08);
        const kc = sortie((t - 1.9) / 0.5); if (kc > 0) { cx.globalAlpha = kc; cx.fillStyle = "#e2453a"; const s = 6; cx.fillRect(X - s / 2, cy + 14 + (1 - kc) * 6, s, s); }
      }
      cx.globalAlpha = 1;
      if (t >= DUREE && !window.__nxSplashFini) { window.__nxSplashFini = true; window.dispatchEvent(new Event("nx-splash-anim-fin")); } // l'Atelier attend la fin de l'animation pour entrer
      if (t < DUREE || att.current) raf = requestAnimationFrame(draw); else finir.current();
    };
    let stopCompo = () => {};
    const go = () => { if (!muet()) stopCompo = jouerCompo(mode, son); t0 = performance.now(); raf = requestAnimationFrame(draw); };
    const tm = setTimeout(() => (document.fonts ? document.fonts.ready : Promise.resolve()).then(go), 100);
    const k = (e) => { if (["Escape", "Enter", " "].includes(e.key)) passer(); }; window.addEventListener("keydown", k);
    return () => { alive = false; cancelAnimationFrame(raf); clearTimeout(tm); stopCompo(); window.removeEventListener("keydown", k); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={"nxs2 m-" + mode + (fin ? " fin" : "")} style={mode === "accord" && th ? { "--s-bg": th.bg, "--s-tx": th.tx, "--s-acc": th.acc } : undefined} aria-label="Nexus OS démarre" onPointerDown={passer} data-testid={"nxs2-" + mode}>
      <canvas ref={cv} />
      <button className="nxs2-passer" onClick={passer}>PASSER ›</button>
    </div>
  );
}

export const VARIANTES = ["accord", "goutte", "trait", "pinceau", "reflet", "eclats"];
export default function NexusLoaderVariante({ mode, son, leaving, onSkip }) {
  return <NexusSplashVariante mode={mode} son={son} attendre={!leaving} sortir={!!leaving} onPasser={onSkip} />;
}
