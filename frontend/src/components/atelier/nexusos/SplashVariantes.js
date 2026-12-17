import { useEffect, useRef, useState } from "react";
import "./splashVariantes.css";

// Trois démarrages de plus pour Nexus OS, dans le même esprit que « points lumineux » : courts, sobres, futuristes,
// et chaque geste de l'image tombe sur une note (la musique et le dessin suivent le même temps : 1 battement = 0,3 s).
// Ils attendent le vrai chargement quand ils servent d'entrée à l'Atelier.
//  - accord : les couleurs du thème ; des points spiralent et ferment un anneau quart par quart, un cadran se trace, le nom se pose ;
//  - goutte : à plat sur l'écran ; une goutte se forme, une impulsion, trois ondes en cercles, chacune avec sa note, révèlent le nom ;
//  - trait  : un trait se trace avec ses graduations, les lettres arrivent une à une sur un arpège, le point rouge conclut.
const B = 0.3; // un battement
const muet = () => { try { return localStorage.getItem("nexus-muted") === "1"; } catch (_) { return false; } };
const lireTheme = () => {
  const cs = getComputedStyle(document.documentElement); const g = (k, d) => (cs.getPropertyValue(k) || "").trim() || d;
  return { bg: g("--bg-primary", "#0b0d12"), acc: g("--brand", "#e2453a"), tx: g("--text-primary", "#f1ebe0") };
};
const sortie = (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 4); // ease-out doux
const expo = (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, k)));
const N = (m) => 440 * Math.pow(2, (m - 69) / 12);

// un petit studio : réverbération synthétique, cloches, nappes, souffle filtré, clics
function studio() {
  const AC = new (window.AudioContext || window.webkitAudioContext)();
  const out = AC.createDynamicsCompressor(); out.threshold.value = -18; out.ratio.value = 3; out.connect(AC.destination);
  const sec = AC.createGain(); sec.gain.value = 0.9; sec.connect(out);
  const rev = AC.createConvolver(); const L = Math.floor(AC.sampleRate * 2.6); const ir = AC.createBuffer(2, L, AC.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); }
  rev.buffer = ir; const wet = AC.createGain(); wet.gain.value = 0.32; rev.connect(wet).connect(out);
  const voie = (pan = 0) => { const p = AC.createStereoPanner ? AC.createStereoPanner() : AC.createGain(); if (p.pan) p.pan.value = pan; p.connect(sec); p.connect(rev); return p; };
  const t0 = AC.currentTime + 0.06;
  const ton = (f, t, d, v, o = {}) => { const s = t0 + t; const os = AC.createOscillator(), g = AC.createGain(); os.type = o.type || "sine"; os.frequency.setValueAtTime(f, s); if (o.glisse) os.frequency.exponentialRampToValueAtTime(o.glisse, s + (o.gt || d * 0.4)); if (o.detune) os.detune.value = o.detune;
    const a = o.a ?? 0.01; g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v, s + a); g.gain.exponentialRampToValueAtTime(0.0001, s + a + d); os.connect(g).connect(voie(o.pan || 0)); os.start(s); os.stop(s + a + d + 0.1); };
  const cloche = (f, t, v, pan = 0) => { ton(f, t, 2.4, v, { pan }); ton(f * 2.76, t, 0.7, v * 0.28, { pan }); ton(f * 5.4, t, 0.25, v * 0.12, { pan }); ton(f * 1.002, t, 2.6, v * 0.5, { pan, detune: 6 }); };
  const nappe = (fs, t, d, v) => fs.forEach((f, i) => { ton(f, t, d, v, { a: 0.6, type: "triangle", pan: (i % 2 ? 0.3 : -0.3), detune: i * 3 }); ton(f, t, d, v * 0.6, { a: 0.8, pan: (i % 2 ? -0.2 : 0.2), detune: -4 }); });
  const souffle = (t, d, f1, f2, v, pan = 0) => { const s = t0 + t; const n = AC.createBufferSource(); const b = AC.createBuffer(1, Math.floor(AC.sampleRate * (d + 0.2)), AC.sampleRate); const x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    n.buffer = b; const bp = AC.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 2.2; bp.frequency.setValueAtTime(f1, s); bp.frequency.exponentialRampToValueAtTime(f2, s + d); const g = AC.createGain(); g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v, s + d * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    n.connect(bp).connect(g).connect(voie(pan)); n.start(s); n.stop(s + d + 0.1); };
  const clic = (t, v, f = 3200, pan = 0) => ton(f, t, 0.03, v, { a: 0.001, type: "square", pan });
  return { AC, ton, cloche, nappe, souffle, clic };
}
function musique(mode) {
  if (muet()) return null;
  try {
    const S = studio();
    if (mode === "accord") { // une neuvième majeure qui s'ouvre quart par quart, puis une cloche aiguë quand le nom se pose
      S.nappe([N(48), N(55)], 0, 3.4, 0.03);
      [N(60), N(64), N(67), N(71)].forEach((f, i) => S.cloche(f, B * (1 + i), 0.05, [-0.5, -0.15, 0.15, 0.5][i]));
      S.cloche(N(74), B * 5, 0.04, 0); S.cloche(N(86), B * 5.5, 0.018, 0.2); S.souffle(B * 4.6, 0.8, 600, 5000, 0.015);
    }
    if (mode === "goutte") { // la goutte se forme (glissé doux), l'impulsion (plic), trois ondes, trois notes
      S.ton(N(76), 0, 0.5, 0.025, { a: 0.35, glisse: N(83), gt: 0.45 });
      S.ton(1500, B * 2.5, 0.12, 0.08, { a: 0.003, glisse: 420, gt: 0.09 });
      [N(64), N(71), N(76)].forEach((f, i) => S.cloche(f, B * 2.6 + i * B * 0.85, 0.05, [-0.4, 0.4, 0][i]));
      S.nappe([N(52), N(59)], B * 2.6, 3, 0.022);
    }
    if (mode === "trait") { // le souffle du trait et ses graduations, l'arpège des lettres, la note grave du point rouge
      S.souffle(0, B * 3, 300, 4200, 0.03, 0);
      for (let i = 0; i < 8; i++) S.clic(0.15 + i * B * 0.33, 0.012 * (1 - i / 10), 2600 + i * 150, i % 2 ? 0.4 : -0.4);
      [69, 72, 76, 79, 81, 84, 88, 91].forEach((m, i) => S.ton(N(m), B * 3 + i * B * 0.28, 1.1, 0.03, { a: 0.006, pan: -0.6 + i * 0.17 }));
      S.cloche(N(45), B * 6.2, 0.06, 0); S.nappe([N(57), N(64)], B * 6.2, 2.4, 0.018);
    }
    return S.AC;
  } catch (_) { return null; }
}

export function NexusSplashVariante({ mode = "trait", onFin, attendre = false, sortir = false, onPasser }) {
  const cv = useRef(null); const [fin, setFin] = useState(false); const [th] = useState(() => (mode === "accord" ? lireTheme() : null));
  const finir = useRef(() => {}); finir.current = () => { if (fin) return; setFin(true); setTimeout(() => onFin?.(), 900); };
  const att = useRef(attendre); att.current = attendre;
  const passer = () => (attendre ? onPasser?.() : finir.current());
  useEffect(() => { if (sortir) finir.current(); }, [sortir]);
  useEffect(() => {
    const c = cv.current; if (!c) return undefined; const cx = c.getContext("2d"); let raf = 0; let alive = true; let AC = null;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = window.innerWidth, H = window.innerHeight; c.width = W * dpr; c.height = H * dpr; cx.scale(dpr, dpr);
    const fs = Math.min(W * 0.085, 84); const X = W / 2, Y = H / 2; const fonte = `500 ${fs}px "Space Grotesk",sans-serif`; const mono = `500 10px "JetBrains Mono",ui-monospace,monospace`;
    const reduit = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const mot = "NEXUS OS"; cx.font = fonte; const larg = [...mot].map((ch) => cx.measureText(ch).width); const total = larg.reduce((a, b) => a + b, 0);
    // le nom, lettre par lettre : chaque lettre arrive à son instant, l'ensemble se resserre
    const ecrire = (y, col, t, debut, pas, serre = 0.35) => {
      cx.font = fonte; cx.textBaseline = "middle"; cx.textAlign = "left"; const ks = 1 - sortie((t - debut) / 1.2); let x0 = X - total / 2 - ks * serre * fs * 1.4;
      [...mot].forEach((ch, i) => { const k = sortie((t - debut - i * pas) / 0.55); if (k > 0) { cx.globalAlpha = k; cx.fillStyle = col; cx.fillText(ch, x0, y + (1 - k) * 7); } x0 += larg[i] + ks * serre * fs * 0.4; });
      cx.globalAlpha = 1;
    };
    const legende = (y, col, t, debut, txt) => { const k = sortie((t - debut) / 0.8); if (k <= 0) return; cx.font = mono; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillStyle = col; cx.globalAlpha = k * 0.55;
      try { cx.letterSpacing = `${3 + (1 - k) * 6}px`; } catch (_) { /* rien */ } cx.fillText(txt, X, y); try { cx.letterSpacing = "0px"; } catch (_) { /* rien */ } cx.globalAlpha = 1; };
    const pts = Array.from({ length: 72 }, (_, i) => ({ a: i * 2.39996, q: Math.floor(((i * 2.39996) % 6.2832) / 1.5708), r0: Math.max(W, H) * (0.35 + (i % 7) * 0.05) }));
    let t0 = 0;
    const draw = (now) => {
      if (!alive) return; const t = reduit ? 4 : Math.max(0, (now - t0) / 1000); cx.clearRect(0, 0, W, H);
      if (mode === "accord") {
        const R = Math.min(W, H) * 0.13; const cy = Y - fs * 0.55; const respire = t > B * 6 ? Math.sin((t - B * 6) * 1.6) * 0.015 : 0;
        cx.fillStyle = th.acc; // les points, quart par quart, sur les quatre notes
        for (const p of pts) { const k = expo((t - B * (1 + p.q) + B * 0.9) / (B * 1.2)); const a = p.a + (1 - k) * 2.2;
          const r = (p.r0 + (R - p.r0) * k) * (1 + respire); cx.globalAlpha = Math.min(1, k * 1.3) * (t > B * 6 ? 0.85 + 0.15 * Math.sin(t * 3 + p.a) : 1); cx.beginPath(); cx.arc(X + Math.cos(a) * r, cy + Math.sin(a) * r, 2.1, 0, 6.29); cx.fill(); }
        const kd = sortie((t - B * 4.4) / (B * 2.4)); // le cadran : un cercle fin qui se trace, ses 60 graduations
        if (kd > 0) { const Rc = R * 1.32; cx.globalAlpha = 0.5; cx.strokeStyle = th.tx; cx.lineWidth = 1; cx.beginPath(); cx.arc(X, cy, Rc, -Math.PI / 2, -Math.PI / 2 + kd * 6.2832); cx.stroke();
          for (let i = 0; i < 60 * kd; i++) { const a = -Math.PI / 2 + (i / 60) * 6.2832; const l = i % 5 ? 3 : 7; cx.globalAlpha = i % 5 ? 0.25 : 0.55; cx.beginPath(); cx.moveTo(X + Math.cos(a) * (Rc + 4), cy + Math.sin(a) * (Rc + 4)); cx.lineTo(X + Math.cos(a) * (Rc + 4 + l), cy + Math.sin(a) * (Rc + 4 + l)); cx.stroke(); } }
        ecrire(cy + R * 1.32 + fs * 1.05, th.tx, t, B * 5, 0.045);
        legende(cy + R * 1.32 + fs * 1.85, th.acc, t, B * 6.5, "NEXUS OS · STATION NEXUS · 4026");
      } else if (mode === "goutte") {
        const cy = Y - fs * 0.1; const R0 = Math.min(W, H) * 0.032; const tg = B * 2.5;
        if (t < tg + 0.3) { // la goutte, de face, qui se forme puis se contracte
          const k = sortie(t / (B * 2)); const pouls = t > B * 2 ? 1 - Math.sin(Math.min(1, (t - B * 2) / (B * 0.5)) * Math.PI) * 0.25 : 1;
          const f = t > tg ? 1 - (t - tg) / 0.3 : 1; const r = Math.max(0.01, R0 * k * pouls); const top = cy - r * 2.15;
          cx.globalAlpha = Math.max(0, f); const gr = cx.createLinearGradient(X, top, X, cy + r); gr.addColorStop(0, "#f4f9ff"); gr.addColorStop(1, "#a9cdf5"); cx.fillStyle = gr; cx.beginPath();
          cx.moveTo(X, top); cx.bezierCurveTo(X + r * 0.42, cy - r * 1.25, X + r, cy - r * 0.6, X + r, cy); cx.arc(X, cy, r, 0, Math.PI); cx.bezierCurveTo(X - r, cy - r * 0.6, X - r * 0.42, cy - r * 1.25, X, top); cx.fill();
          cx.globalAlpha = Math.max(0, f) * 0.8; cx.fillStyle = "#fff"; cx.beginPath(); cx.ellipse(X - r * 0.36, cy - r * 0.25, r * 0.16, r * 0.26, -0.4, 0, 6.29); cx.fill();
        }
        const Rm = Math.hypot(W, H) * 0.55; // trois ondes, chacune sur sa note
        for (let i = 0; i < 3; i++) { const ti = t - tg - i * B * 0.85; if (ti <= 0) continue; const r = expo(ti / 2.2) * Rm; const a = Math.max(0, 0.7 * (1 - ti / 2.2));
          if (a > 0) { cx.strokeStyle = `rgba(200,226,255,${a})`; cx.lineWidth = 1.6 - i * 0.35; cx.beginPath(); cx.arc(X, cy, r, 0, 6.29); cx.stroke(); } }
        const tr = t - tg; if (tr > 0) { const rv = expo(tr / 2.2) * Rm; cx.save(); cx.beginPath(); cx.arc(X, cy, Math.max(0.01, rv), 0, 6.29); cx.clip(); ecrire(cy, "#eef6ff", t, tg + 0.05, 0.035, 0.15); cx.restore(); }
        const kl = sortie((t - B * 5) / (B * 2)); // une fine échelle sous le nom
        if (kl > 0) { cx.strokeStyle = "rgba(200,226,255,.35)"; cx.lineWidth = 1; const L = total * 0.62 * kl; cx.beginPath(); cx.moveTo(X - L, cy + fs * 0.85); cx.lineTo(X + L, cy + fs * 0.85); cx.stroke();
          for (let i = -6; i <= 6; i++) { const x = X + (i / 6) * L; cx.globalAlpha = kl * (i % 3 ? 0.3 : 0.7); cx.beginPath(); cx.moveTo(x, cy + fs * 0.85); cx.lineTo(x, cy + fs * 0.85 + (i % 3 ? 3 : 6)); cx.stroke(); } cx.globalAlpha = 1; }
        legende(cy + fs * 1.45, "#cfe3ff", t, B * 6, "ONDE 01 · NEXUS OS");
      } else {
        const cy = Y + fs * 0.62; const kt = sortie(t / (B * 3)); const L = Math.min(W * 0.34, 360) * kt;
        cx.fillStyle = "rgba(241,235,224,.6)"; cx.fillRect(X - L, cy, L * 2, 1); // le trait, ses deux étincelles, ses graduations
        if (kt < 1) { cx.save(); cx.shadowColor = "#fff"; cx.shadowBlur = 12; cx.fillStyle = "#fff"; [X - L, X + L].forEach((x) => { cx.beginPath(); cx.arc(x, cy + 0.5, 1.8, 0, 6.29); cx.fill(); }); cx.restore(); }
        for (let i = 1; i <= 8; i++) { const k = sortie((t - 0.15 - (i - 1) * B * 0.33) / 0.3); if (k <= 0) continue; const d = (i / 8) * Math.min(W * 0.34, 360); cx.globalAlpha = k * 0.5;
          [X - d, X + d].forEach((x) => cx.fillRect(x, cy - (i % 4 ? 3 : 6), 1, i % 4 ? 3 : 6)); }
        cx.globalAlpha = 1;
        ecrire(cy - fs * 0.62, "#f1ebe0", t, B * 3, B * 0.28, 0.5);
        if (t > B * 6.2) { const k = sortie((t - B * 6.2) / 0.35); const s = 7 * (1 + (1 - k) * 0.8); cx.globalAlpha = k; cx.save(); cx.fillStyle = "#e2453a"; cx.shadowColor = "#e2453a"; cx.shadowBlur = 14 * (1 - k * 0.6); cx.fillRect(X - s / 2, cy + 16, s, s); cx.restore(); cx.globalAlpha = 1; }
        legende(cy + 46, "#f1ebe0", t, B * 7, "SYS.NX · 4026 · EN LIGNE");
      }
      cx.globalAlpha = 1;
      if (t < 3.8 || att.current) raf = requestAnimationFrame(draw); else finir.current();
    };
    const go = () => { AC = musique(mode); t0 = performance.now() + 60; raf = requestAnimationFrame(draw); };
    const tm = setTimeout(() => (document.fonts ? document.fonts.ready : Promise.resolve()).then(go), 100);
    const k = (e) => { if (["Escape", "Enter", " "].includes(e.key)) passer(); }; window.addEventListener("keydown", k);
    return () => { alive = false; cancelAnimationFrame(raf); clearTimeout(tm); window.removeEventListener("keydown", k); try { AC && setTimeout(() => AC.close(), 4000); } catch (_) { /* rien */ } };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={"nxs2 m-" + mode + (fin ? " fin" : "")} style={th ? { "--s-bg": th.bg, "--s-tx": th.tx, "--s-acc": th.acc } : undefined} aria-label="Nexus OS démarre" onPointerDown={passer} data-testid={"nxs2-" + mode}>
      <canvas ref={cv} />
      <button className="nxs2-passer" onClick={passer}>PASSER ›</button>
    </div>
  );
}

export const VARIANTES = ["accord", "goutte", "trait"];
export default function NexusLoaderVariante({ mode, leaving, onSkip }) {
  return <NexusSplashVariante mode={mode} attendre={!leaving} sortir={!!leaving} onPasser={onSkip} />;
}
