import { useEffect, useRef, useState } from "react";
import "./splashVariantes.css";

// Trois démarrages de plus pour Nexus OS, dans le même esprit que « points lumineux » : courts, sobres, un son doux,
// et ils attendent le vrai chargement quand ils servent d'entrée à l'Atelier.
//  - accord : prend les couleurs du thème (fond, accent, texte) ; des points gravitent puis se referment en anneau qui respire ;
//  - goutte : à plat sur l'écran, une goutte se forme, une petite impulsion, l'onde en cercles révèle le nom ;
//  - trait  : un trait fin se trace, le nom se pose en resserrant ses lettres, le point rouge s'allume.
const muet = () => { try { return localStorage.getItem("nexus-muted") === "1"; } catch (_) { return false; } };
const lireTheme = () => {
  const cs = getComputedStyle(document.documentElement); const g = (k, d) => (cs.getPropertyValue(k) || "").trim() || d;
  return { bg: g("--bg-primary", "#0b0d12"), acc: g("--brand", "#e2453a"), tx: g("--text-primary", "#f1ebe0") };
};

function sons(mode) {
  if (muet()) return null;
  try {
    const AC = new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime + 0.05; const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const note = (f, s, d, v, ty = "sine", a = 0.01, f2) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = ty; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + a + d * 0.3); g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v, s + a); g.gain.exponentialRampToValueAtTime(0.0001, s + a + d); o.connect(g).connect(AC.destination); o.start(s); o.stop(s + a + d + 0.05); };
    if (mode === "accord") { [60, 67, 71, 74].forEach((m, i) => note(N(m), t + i * 0.22, 2.4, 0.05, "sine", 0.12)); note(N(48), t, 3, 0.04, "triangle", 0.8); }
    if (mode === "goutte") { note(900, t + 0.55, 0.16, 0.08, "sine", 0.004, 1500); note(1200, t + 0.9, 0.2, 0.07, "sine", 0.004, 380); [76, 83, 88].forEach((m, i) => note(N(m), t + 0.95 + i * 0.09, 2.2, 0.025, "sine", 0.02)); note(N(52), t + 0.92, 2.6, 0.03, "sine", 0.3); }
    if (mode === "trait") { note(N(81), t + 0.1, 1.6, 0.03, "sine", 0.02); note(N(69), t + 1.0, 2.6, 0.04, "sine", 0.2); note(N(76), t + 1.05, 2.4, 0.02, "sine", 0.2); }
    return AC;
  } catch (_) { return null; }
}

export function NexusSplashVariante({ mode = "trait", onFin, attendre = false, sortir = false, onPasser }) {
  const cv = useRef(null); const [fin, setFin] = useState(false); const [th] = useState(() => (mode === "accord" ? lireTheme() : null));
  const finir = useRef(() => {}); finir.current = () => { if (fin) return; setFin(true); setTimeout(() => onFin?.(), 800); };
  const att = useRef(attendre); att.current = attendre;
  const passer = () => (attendre ? onPasser?.() : finir.current());
  useEffect(() => { if (sortir) finir.current(); }, [sortir]);
  useEffect(() => {
    const c = cv.current; if (!c) return undefined; const cx = c.getContext("2d"); let raf = 0; let alive = true; let AC = null;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = window.innerWidth, H = window.innerHeight; c.width = W * dpr; c.height = H * dpr; cx.scale(dpr, dpr);
    const fs = Math.min(W * 0.1, 96); const cxm = W / 2, cym = H / 2; const fonte = `600 ${fs}px "Space Grotesk",sans-serif`;
    const reduit = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const pts = Array.from({ length: 64 }, (_, i) => ({ a: (i / 64) * Math.PI * 2, r0: 80 + Math.random() * Math.max(W, H) * 0.45, sp: 0.4 + Math.random() * 0.8, dl: Math.random() * 0.6 }));
    let t0 = 0;
    const draw = (now) => {
      if (!alive) return; const t = reduit ? 3 : Math.max(0, (now - t0) / 1000); cx.clearRect(0, 0, W, H);
      if (mode === "accord") {
        const R = Math.min(W, H) * 0.16; cx.fillStyle = th.acc;
        for (const p of pts) { const k = Math.min(1, Math.max(0, (t - p.dl) / 1.3)), e = 1 - Math.pow(1 - k, 3); const a = p.a + (1 - e) * p.sp * 3 + t * 0.15;
          const r = p.r0 + (R - p.r0) * e + (t > 1.9 ? Math.sin(t * 2.2) * 4 : 0); cx.globalAlpha = Math.min(1, k * 1.6); cx.beginPath(); cx.arc(cxm + Math.cos(a) * r, cym - fs * 0.6 + Math.sin(a) * r, 2.6, 0, 6.29); cx.fill(); }
        const k2 = Math.min(1, Math.max(0, (t - 1.5) / 0.8)); cx.globalAlpha = k2; cx.fillStyle = th.tx; cx.font = fonte; cx.textAlign = "center"; cx.textBaseline = "middle";
        cx.fillText("NEXUS OS", cxm, cym - fs * 0.6 + Math.min(W, H) * 0.16 + fs * 1.05);
      } else if (mode === "goutte") {
        // à plat, sur l'écran : une goutte se forme, une petite impulsion, et l'onde (des cercles) révèle le nom
        const R0 = Math.min(W, H) * 0.035; const tg = 0.9; // la goutte se forme puis se contracte
        if (t < tg + 0.25) {
          const k = Math.min(1, t / 0.55); const e = 1 - Math.pow(1 - k, 3); const pouls = t > 0.55 ? 1 - Math.sin(Math.min(1, (t - 0.55) / 0.35) * Math.PI) * 0.22 : 1;
          const fade = t > tg ? 1 - (t - tg) / 0.25 : 1; const r = R0 * e * pouls;
          cx.globalAlpha = Math.max(0, fade); cx.fillStyle = "#dcebff"; cx.beginPath(); // une goutte vue de face : un rond surmonté d'une pointe
          cx.moveTo(cxm, cym - fs * 0.15 - r * 2.1); cx.bezierCurveTo(cxm + r * 0.45, cym - fs * 0.15 - r * 1.2, cxm + r, cym - fs * 0.15 - r * 0.6, cxm + r, cym - fs * 0.15);
          cx.arc(cxm, cym - fs * 0.15, r, 0, Math.PI); cx.bezierCurveTo(cxm - r, cym - fs * 0.15 - r * 0.6, cxm - r * 0.45, cym - fs * 0.15 - r * 1.2, cxm, cym - fs * 0.15 - r * 2.1); cx.fill();
          cx.globalAlpha = Math.max(0, fade) * 0.7; cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(cxm - r * 0.35, cym - fs * 0.15 - r * 0.2, r * 0.22, 0, 6.29); cx.fill();
        }
        const tt = t - tg;
        if (tt > 0) {
          const Rm = Math.hypot(W, H) * 0.5;
          for (let i = 0; i < 3; i++) { const ti = tt - i * 0.18; if (ti <= 0) continue; const r = Math.pow(ti / 1.6, 0.7) * Rm; const a = Math.max(0, 0.6 * (1 - ti / 1.6)); if (a <= 0) continue; cx.strokeStyle = `rgba(200,225,255,${a})`; cx.lineWidth = 2 - i * 0.5; cx.beginPath(); cx.arc(cxm, cym - fs * 0.15, r, 0, 6.29); cx.stroke(); }
          const rv = Math.pow(Math.min(1, tt / 1.6), 0.7) * Rm; cx.save(); cx.beginPath(); cx.arc(cxm, cym - fs * 0.15, rv, 0, 6.29); cx.clip();
          cx.globalAlpha = Math.min(1, tt / 0.5); cx.fillStyle = "#eef6ff"; cx.font = fonte; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("NEXUS OS", cxm, cym - fs * 0.15); cx.restore();
        }
      } else {
        const lg = Math.min(1, t / 0.9); const e = 1 - Math.pow(1 - lg, 3); const L = Math.min(W * 0.36, 360) * e; cx.globalAlpha = 1; cx.fillStyle = "rgba(241,235,224,.55)"; cx.fillRect(cxm - L, cym + fs * 0.5, L * 2, 1);
        const k = Math.min(1, Math.max(0, (t - 0.7) / 1.1)), ek = 1 - Math.pow(1 - k, 3); cx.globalAlpha = ek; cx.fillStyle = "#f1ebe0"; cx.font = fonte; cx.textAlign = "center"; cx.textBaseline = "alphabetic";
        try { cx.letterSpacing = `${(1 - ek) * fs * 0.5}px`; } catch (_) { /* navigateur sans letterSpacing */ }
        cx.fillText("NEXUS OS", cxm, cym + fs * 0.25); try { cx.letterSpacing = "0px"; } catch (_) { /* rien */ }
        if (t > 1.6) { cx.globalAlpha = Math.min(1, (t - 1.6) / 0.3); cx.fillStyle = "#e2453a"; const s = 7; cx.fillRect(cxm - s / 2, cym + fs * 0.5 + 16, s, s); }
      }
      cx.globalAlpha = 1;
      if (t < 3.4 || att.current) raf = requestAnimationFrame(draw); else finir.current();
    };
    const go = () => { AC = sons(mode); t0 = performance.now(); raf = requestAnimationFrame(draw); };
    const tm = setTimeout(() => (document.fonts ? document.fonts.ready : Promise.resolve()).then(go), 100);
    const k = (e) => { if (["Escape", "Enter", " "].includes(e.key)) passer(); }; window.addEventListener("keydown", k);
    return () => { alive = false; cancelAnimationFrame(raf); clearTimeout(tm); window.removeEventListener("keydown", k); try { AC && setTimeout(() => AC.close(), 4000); } catch (_) { /* rien */ } };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={"nxs2 m-" + mode + (fin ? " fin" : "")} style={th ? { "--s-bg": th.bg, "--s-tx": th.tx, "--s-acc": th.acc } : undefined} aria-label="Nexus OS démarre" onPointerDown={passer} data-testid={"nxs2-" + mode}>
      <canvas ref={cv} />
      <span className="nxs2-sous">STATION NEXUS · ATELIER</span>
      <button className="nxs2-passer" onClick={passer}>PASSER ›</button>
    </div>
  );
}

export const VARIANTES = ["accord", "goutte", "trait"];
export default function NexusLoaderVariante({ mode, leaving, onSkip }) {
  return <NexusSplashVariante mode={mode} attendre={!leaving} sortir={!!leaving} onPasser={onSkip} />;
}
