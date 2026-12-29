import { useEffect, useRef, useState } from "react";
import { jouerCale, picSon } from "@/lib/sound";
import "./splashVariantes.css";

// Trois démarrages de plus pour Nexus OS (refaits le 17 déc.) : peu de gestes, beaucoup d'air, et le son vient du sound design
// de la Station (les sons enregistrés, choisis dans Réglages › Démarrage), plus aucun son fabriqué par le code.
//  - accord : aux couleurs du thème ; un anneau fin se trace, douze points s'y posent, le nom apparaît dessous ;
//  - goutte : un point de lumière, une impulsion, une onde fine qui s'élargit et révèle le nom ;
//  - trait  : un trait se trace depuis le centre, les lettres se posent une à une, un petit carré rouge conclut.
export const SONS_VARIANTES = { accord: ["s019", "s124", "s126"], goutte: ["s130", "s069", "s131"], trait: ["s125", "s127", "s128"], reflet: ["s127", "s069", "s070"] };
// 18 déc. (Brichel) : des démarrages musicaux, aux instruments Candy. Chaque splash est une petite composition (2 à 4 sons posés
// sur ce qu'on voit) : une nappe qui monte, l'instrument qui suit le geste, puis un point. Le son choisi dans Réglages › Démarrage
// remplace l'instrument principal (le premier de la liste ci-dessus). Tout reste en do majeur et ses voisins.
export const COMPO = {
  accord: [["s003", 0, 0.55], ["s019", 0.45, 0.85], ["s132", 1.05, 0.6]], // la nappe chaude, les pizzicati sur les douze points, l'accord sur le nom
  goutte: [["s069", 0, 0.6], ["s130", 0.7, 0.9], ["s070", 0.95, 0.55]], // le piano lointain, la tongue drum sur l'impulsion, le Rhodes dans l'onde
  trait: [["s017", 0, 0.45], ["s125", 0.75, 0.85], ["s034", 1.9, 0.7]], // le souffle du trait, le Rhodes sous les lettres, la cloche sur le carré
  // 18 déc., d'après les inspirations de Brichel (le pinceau d'un logo, le reflet qui glisse sur un nom, les éclats de verre)
  reflet: [["s127", 2.0, 0.8]], // Brichel : seulement la deuxième partie, le Rhodes quand le nom s'allume
};
export const jouerCompo = (mode, lead) => { const L = COMPO[mode] || []; const li = L.length > 1 ? 1 : 0; const ids = L.map(([id], i) => (i === li && lead && lead !== SONS_VARIANTES[mode]?.[0] ? lead : id));
  // 29 déc. : un son choisi pose son moment fort sur celui de l'image (CLE) ; la composition d'origine garde ses attaques. Tout est programmé d'un coup, à l'échantillon près.
  const L2 = L.map(([, t, g], i) => (ids[i] !== L[i][0] ? jouerCale(ids[i], { dans: CLE[mode] ?? t, gain: g }) : jouerCale(ids[i], { dans: t, gain: g, sur: "debut" }))); return (s = 0.5) => L2.forEach((f) => f(s)); };
// l'instant fort de chaque entrée : l'impulsion de la goutte, les lettres du trait, le nom qui s'allume
const CLE = { accord: 1.05, goutte: 0.85, trait: 1.05, reflet: 2.05 };
export const sonsPrets = (ids) => Promise.race([Promise.all(ids.map((i) => picSon(i))), new Promise((r) => setTimeout(r, 900))]);
const muet = () => { try { return localStorage.getItem("nexus-muted") === "1"; } catch (_) { return false; } };
const lireTheme = () => {
  const cs = getComputedStyle(document.documentElement); const g = (k, d) => (cs.getPropertyValue(k) || "").trim() || d;
  return { bg: g("--bg-primary", "#0b0d12"), acc: g("--brand", "#e2453a"), tx: g("--text-primary", "#f1ebe0") };
};
const doux = (k) => { const x = Math.max(0, Math.min(1, k)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }; // in-out
const sortie = (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);

export function NexusSplashVariante({ mode = "trait", son = "", onFin, attendre = false, sortir = false, onPasser }) {
  // 20 déc. : le splash est à l'écran : l'écran d'attente du HTML s'efface en fondu enchaîné
  const cv = useRef(null); const [fin, setFin] = useState(false); const [th] = useState(() => lireTheme());
  const finir = useRef(() => {}); finir.current = () => { if (fin) return; setFin(true); setTimeout(() => onFin?.(), 1250); };
  const att = useRef(attendre); att.current = attendre;
  const couper = useRef(null); const passe = useRef(false); const passer = () => { passe.current = true; couper.current?.(0.35); couper.current = null; if (attendre) onPasser?.(); else finir.current(); }; // passer coupe aussi le son
  useEffect(() => { if (sortir) finir.current(); }, [sortir]);
  useEffect(() => {
    const c = cv.current; if (!c) return undefined; const cx = c.getContext("2d"); let raf = 0; let alive = true;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = c.clientWidth || window.innerWidth, H = c.clientHeight || window.innerHeight; c.width = W * dpr; c.height = H * dpr; cx.scale(dpr, dpr);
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
      if (mode === "reflet") {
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
        cx.globalAlpha = 0.55; cx.fillStyle = th.tx; cx.fillRect(X - L, cy, L * 2, 1);
        ecrire(Y - fs * 0.2, th.tx, t, 0.8, 0.08);
        const kc = sortie((t - 1.9) / 0.5); if (kc > 0) { cx.globalAlpha = kc; cx.fillStyle = th.acc; const s = 6; cx.fillRect(X - s / 2, cy + 14 + (1 - kc) * 6, s, s); }
      }
      cx.globalAlpha = 1;
      if (t >= DUREE && !window.__nxSplashFini) { window.__nxSplashFini = true; window.dispatchEvent(new Event("nx-splash-anim-fin")); } // l'Atelier attend la fin de l'animation pour entrer
      if (t < DUREE || att.current) raf = requestAnimationFrame(draw); else finir.current();
    };
    let stopCompo = () => {};
    const go = () => { if (!muet() && !passe.current) { stopCompo = jouerCompo(mode, son); couper.current = stopCompo; } t0 = performance.now(); raf = requestAnimationFrame(draw); };
    const tm = setTimeout(() => Promise.all([Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 700))]), muet() ? 0 : sonsPrets([...(COMPO[mode] || []).map((x) => x[0]), son].filter(Boolean))]).then(() => { if (!alive) return; go(); window.__nxSplashDessine = true; setTimeout(() => window.__nxPreFin?.(), 60); }), 100);
    const k = (e) => { if (["Escape", "Enter", " "].includes(e.key)) passer(); }; window.addEventListener("keydown", k);
    return () => { alive = false; cancelAnimationFrame(raf); clearTimeout(tm); stopCompo(); window.removeEventListener("keydown", k); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={"nxs2 m-" + mode + (fin ? " fin" : "")} style={(mode === "accord" || mode === "trait") && th ? { "--s-bg": th.bg, "--s-tx": th.tx, "--s-acc": th.acc } : undefined} aria-label="Nexus OS démarre" onPointerDown={passer} data-testid={"nxs2-" + mode}>
      <canvas ref={cv} />
      <button className="nxs2-passer" onClick={passer}>PASSER ›</button>
    </div>
  );
}

export const VARIANTES = ["accord", "goutte", "trait", "reflet"];
export default function NexusLoaderVariante({ mode, son, leaving, onSkip }) {
  return <NexusSplashVariante mode={mode} son={son} attendre={!leaving} sortir={!!leaving} onPasser={onSkip} />;
}
