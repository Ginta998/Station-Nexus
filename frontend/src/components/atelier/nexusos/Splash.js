import { useEffect, useRef, useState } from "react";

// Le démarrage de Nexus OS : « NEXUS OS » se compose en points lumineux, un accord doux, puis le bureau.
// Il part tout seul (on arrive de la Station : le son peut jouer) ; un toucher ou Échap le passe.
export function NexusSplash({ onFin, attendre = false, sortir = false, onPasser }) {
  const cv = useRef(null); const [fin, setFin] = useState(false); const [sous, setSous] = useState(false); const sousR = useRef(null);
  const finir = useRef(() => {}); finir.current = () => { if (fin) return; setFin(true); setTimeout(() => onFin?.(), 900); };
  const passer = () => (attendre ? onPasser?.() : finir.current());
  useEffect(() => { if (sortir) finir.current(); }, [sortir]);
  useEffect(() => {
    const c = cv.current; if (!c) return undefined; const cx = c.getContext("2d"); let raf = 0; let alive = true; let t0 = 0;
    const muet = () => { try { return localStorage.getItem("nexus-muted") === "1"; } catch (_) { return false; } };
    let AC = null; const accord = () => { if (muet()) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); const N = (m) => 440 * Math.pow(2, (m - 69) / 12); const t = AC.currentTime + 0.05;
      const note = (f, s, d, v, ty = "sine", a = 0.01) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v, s + a); g.gain.exponentialRampToValueAtTime(0.0001, s + a + d); o.connect(g).connect(AC.destination); o.start(s); o.stop(s + a + d + 0.05); };
      [57, 64, 69, 73, 76].forEach((m, i) => { note(N(m), t + i * 0.16, 2.6 - i * 0.25, 0.06, "sine", 0.08); note(N(m) * 2.003, t + i * 0.16, 1.4, 0.012, "sine", 0.05); }); note(N(45), t, 3.2, 0.05, "triangle", 0.6); note(N(88), t + 1.05, 2.4, 0.02, "sine", 0.02); } catch (_) { /* pas de son */ } };
    const go = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = window.innerWidth, H = window.innerHeight; c.width = W * dpr; c.height = H * dpr; cx.scale(dpr, dpr);
      const off = document.createElement("canvas"), ox = off.getContext("2d"); const fs = Math.min(W * 0.14, 150); off.width = W; off.height = fs * 1.4;
      ox.fillStyle = "#fff"; ox.font = `700 ${fs}px "Space Grotesk",sans-serif`; ox.textAlign = "center"; ox.textBaseline = "middle"; ox.fillText("NEXUS OS", W / 2, fs * 0.7);
      const step = Math.max(5, Math.round(fs / 13)), d = ox.getImageData(0, 0, W, off.height).data, P = []; const y0 = H / 2 - fs * 0.7 - 10;
      for (let y = 0; y < off.height; y += step) for (let x = 0; x < W; x += step) { if (d[(y * W + x) * 4 + 3] > 140) { const a = Math.random() * 6.28, r = 40 + Math.random() * Math.max(W, H) * 0.5; P.push({ x, y: y + y0, sx: W / 2 + Math.cos(a) * r, sy: H / 2 + Math.sin(a) * r, dl: (x / W) * 0.55 + Math.random() * 0.25 }); } }
      if (sousR.current) { sousR.current.style.top = H / 2 + fs * 0.62 + "px"; sousR.current.nextSibling.style.top = H / 2 + fs * 0.62 + 34 + "px"; }
      accord(); t0 = performance.now();
      const f = (now) => { if (!alive) return; const t = (now - t0) / 1000; cx.clearRect(0, 0, W, H);
        for (const p of P) { const k = Math.min(1, Math.max(0, (t - p.dl) / 0.9)), e = 1 - Math.pow(1 - k, 3); const x = p.sx + (p.x - p.sx) * e, y = p.sy + (p.y - p.sy) * e;
          const glow = t > 1.7 ? 0.55 + 0.45 * Math.sin((t - 1.7) * 3 + p.x * 0.02) : 1; cx.globalAlpha = Math.min(1, k * 1.4) * glow; cx.fillStyle = "#f1ebe0"; cx.beginPath(); cx.arc(x, y, step * 0.34, 0, 6.29); cx.fill(); }
        cx.globalAlpha = 1; if (t > 1.35) setSous(true); if (t < 3.4 || attendre) raf = requestAnimationFrame(f); else finir.current(); };
      raf = requestAnimationFrame(f);
    };
    const t = setTimeout(() => (document.fonts ? document.fonts.ready : Promise.resolve()).then(go), 120);
    const k = (e) => { if (["Escape", "Enter", " "].includes(e.key)) passer(); }; window.addEventListener("keydown", k);
    return () => { alive = false; cancelAnimationFrame(raf); clearTimeout(t); window.removeEventListener("keydown", k); try { AC && setTimeout(() => AC.close(), 4000); } catch (_) { /* rien */ } };
  }, []);
  return (
    <div className={"nxos-splash" + (fin ? " fin" : "")} aria-label="Nexus OS démarre" onPointerDown={passer} data-testid="nxos-splash">
      <canvas ref={cv} />
      <span ref={sousR} className={"sp-sous" + (sous ? " on" : "")}>STATION NEXUS · ATELIER</span>
      <span className={"sp-barre" + (sous ? " on" : "")}><i style={{ width: sous ? "100%" : 0 }} /></span>
      <button className="sp-passer" onClick={passer}>PASSER ›</button>
    </div>
  );
}

// l'entrée de l'Atelier « Nexus OS » : le même démarrage, qui attend le vrai chargement (données, code, images) puis s'efface
export default function NexusLoader({ leaving, onSkip }) {
  return <NexusSplash attendre={!leaving} sortir={!!leaving} onPasser={onSkip} />;
}
