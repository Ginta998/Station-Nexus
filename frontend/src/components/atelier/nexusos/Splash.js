import { useEffect, useRef, useState } from "react";
import { jouerCale, picSon } from "@/lib/sound";
import { getDemarrage } from "@/lib/demarrage";
import "./splash.css";

// Le démarrage de Nexus OS : « NEXUS OS » se compose en points lumineux, sur une composition Candy, puis le bureau.
// Il part tout seul (on arrive de la Station : le son peut jouer) ; un toucher ou Échap le passe.
// le son choisi pour l'entrée « Nexus OS » (Réglages › Démarrage) prend la place du piano de la composition (19 déc.)
const sonChoisi = () => { const d = getDemarrage() || {}; return d.atelier_mode === "aleatoire" ? d.apool_nexusos || "" : (d.atelier || "nexusos") === "nexusos" ? d.atelier_son || "" : ""; };
export function NexusSplash({ onFin, attendre = false, sortir = false, onPasser, son }) {
  // 20 déc. : le splash est à l'écran : l'écran d'attente du HTML s'efface en fondu enchaîné
  const cv = useRef(null); const [fin, setFin] = useState(false); const [sous, setSous] = useState(false); const sousR = useRef(null);
  const finir = useRef(() => {}); finir.current = () => { if (fin) return; setFin(true); setTimeout(() => onFin?.(), 1250); };
  const couper = useRef(null); const passe = useRef(false); const passer = () => { passe.current = true; couper.current?.(0.35); couper.current = null; if (attendre) onPasser?.(); else finir.current(); }; // passer coupe aussi le son
  useEffect(() => { if (sortir) finir.current(); }, [sortir]);
  useEffect(() => {
    const c = cv.current; if (!c) return undefined; const cx = c.getContext("2d"); let raf = 0; let alive = true; let t0 = 0;
    const muet = () => { try { return localStorage.getItem("nexus-muted") === "1"; } catch (_) { return false; } };
    // 18 déc. : plus de synthé fabriqué par le code ; une composition Candy (le souffle qui rassemble les points, le piano qui les pose, les cloches sur le nom)
    let tms = []; const lead = son !== undefined ? son : sonChoisi(); const accord = () => { if (muet() || passe.current) return; const n0 = Date.now(); if (window.__nxSplashSon && n0 - window.__nxSplashSon < 5000) return; window.__nxSplashSon = n0; /* 20 déc. : une seule fois, même si deux démarrages se suivent */ /* 29 déc. : un son choisi pose son moment fort quand le nom est écrit (1,35 s) */ tms = (lead ? [["s017", 0, 0.5, "debut"], [lead, 1.35, 0.9, "pic"]] : [["s017", 0, 0.5, "debut"], ["s124", 0.55, 0.85, "debut"], ["s131", 1.35, 0.55, "debut"]]).map(([id, dans, gain, sur]) => jouerCale(id, { dans, gain, sur })); couper.current = (s) => tms.forEach((f) => f(s)); };
    const go = () => {
      // 18 déc. : suit le thème (clair ou sombre). 20 déc. : relue pendant l'animation (le thème arrive souvent après le début)
      // et toujours lisible sur le fond : si l'encre est trop proche du fond, on prend le sombre ou le clair (Brichel : « blanc sur blanc, illisible »)
      const lu = (v) => { const m = String(v).trim().match(/^#([0-9a-f]{6})$/i) ? [parseInt(v.trim().slice(1, 3), 16), parseInt(v.trim().slice(3, 5), 16), parseInt(v.trim().slice(5, 7), 16)] : (String(v).match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number); return m.length === 3 ? (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255 : null; };
      const lireEncre = () => { const cs = getComputedStyle(document.documentElement); const e = (cs.getPropertyValue("--text-primary") || "").trim() || "#f1ebe0"; const fond = getComputedStyle(c.parentElement).backgroundColor;
        const le = lu(e), lf = lu(fond); if (le == null || lf == null || Math.abs(le - lf) > 0.35) return e; return lf > 0.5 ? "#16130f" : "#f1ebe0"; };
      let encre = lireEncre(), nImg = 0; let W = 0, H = 0, step = 5, P = [];
      // la composition se refait si l'écran change de taille (rotation, barre du navigateur, police de l'interface) : jamais d'image étirée
      const composer = () => { const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(c.clientWidth || 0, 200) || window.innerWidth, h = Math.max(c.clientHeight || 0, 200) || window.innerHeight; if (w === W && h === H) return; W = w; H = h; P = []; /* 19 déc. : la vraie taille (avec le zoom de l'interface, innerWidth décentrait le nom) */ c.width = W * dpr; c.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const off = document.createElement("canvas"), ox = off.getContext("2d"); const fs = Math.min(W * 0.14, 150); off.width = W; off.height = fs * 1.4;
      ox.fillStyle = "#fff"; ox.font = `700 ${fs}px "Space Grotesk",sans-serif`; ox.textAlign = "center"; ox.textBaseline = "middle"; ox.fillText("NEXUS OS", W / 2, fs * 0.7);
      step = Math.max(5, Math.round(fs / 13)); const d = ox.getImageData(0, 0, W, off.height).data; const y0 = H / 2 - fs * 0.7 - 10;
      for (let y = 0; y < off.height; y += step) for (let x = 0; x < W; x += step) { if (d[(y * W + x) * 4 + 3] > 140) { const a = Math.random() * 6.28, r = 40 + Math.random() * Math.max(W, H) * 0.5; P.push({ x, y: y + y0, sx: W / 2 + Math.cos(a) * r, sy: H / 2 + Math.sin(a) * r, dl: (x / W) * 0.55 + Math.random() * 0.25 }); } }
      if (sousR.current) { sousR.current.style.top = H / 2 + fs * 0.62 + "px"; sousR.current.nextSibling.style.top = H / 2 + fs * 0.62 + 34 + "px"; } }; composer();
      accord(); t0 = performance.now();
      const f = (now) => { if (!alive) return; const t = (now - t0) / 1000; cx.clearRect(0, 0, W, H); if (++nImg % 12 === 0) { encre = lireEncre(); composer(); }
        for (const p of P) { const k = Math.min(1, Math.max(0, (t - p.dl) / 0.9)), e = 1 - Math.pow(1 - k, 3); const x = p.sx + (p.x - p.sx) * e, y = p.sy + (p.y - p.sy) * e;
          const glow = t > 1.7 ? 0.55 + 0.45 * Math.sin((t - 1.7) * 3 + p.x * 0.02) : 1; cx.globalAlpha = Math.min(1, k * 1.4) * glow; cx.fillStyle = encre; cx.beginPath(); cx.arc(x, y, step * 0.34, 0, 6.29); cx.fill(); }
        cx.globalAlpha = 1; if (t > 1.35) setSous(true); if (t >= 3.4 && !window.__nxSplashFini) { window.__nxSplashFini = true; window.dispatchEvent(new Event("nx-splash-anim-fin")); } if (t < 3.4 || attendre) raf = requestAnimationFrame(f); else finir.current(); };
      raf = requestAnimationFrame(f);
    };
    const t = setTimeout(() => Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, ...(muet() ? [] : ["s017", lead || "s124", lead ? "" : "s131"].filter(Boolean).map((x) => picSon(x)))]), new Promise((r) => setTimeout(r, 900))]).then(() => { if (!alive) return; go(); window.__nxSplashDessine = true; setTimeout(() => window.__nxPreFin?.(), 60); }), 120);
    const k = (e) => { if (["Escape", "Enter", " "].includes(e.key)) passer(); }; window.addEventListener("keydown", k);
    return () => { alive = false; cancelAnimationFrame(raf); clearTimeout(t); window.removeEventListener("keydown", k); tms.forEach((f) => f(0.5)); };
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
