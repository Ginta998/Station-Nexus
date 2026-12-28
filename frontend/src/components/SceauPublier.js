// Publier : on garde appuyé (28 déc. 2026, Brichel ; repris du prototype NX « Le geste »). Le cercle entier est le bouton, Bunny dort dedans :
// tant qu'on tient, l'anneau se charge et la lumière monte en lui. Il se réveille quand l'œuvre est vraiment en ligne. Relâcher trop tôt ne fait rien.
import { useEffect, useRef, useState } from "react";
import { IoClose } from "react-icons/io5";
import { sonsSceau } from "@/lib/sound";
import { eco } from "@/lib/eco";
import { BunnyRig } from "@/components/StationLogo";

const DUREE = 1500;
const calme = () => eco() || (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
const vib = (m) => { try { navigator.vibrate?.(m); } catch (_) { /* rien */ } };
// les étincelles du sceau : un petit canvas, seulement à ce moment-là
function etinceler(cv, cadre) {
  if (!cv || !cadre || calme()) return; const c = cv.getContext("2d"), R = cv.getBoundingClientRect(), g = cadre.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1);
  cv.width = R.width * k; cv.height = R.height * k; c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = "round"; const col = getComputedStyle(cadre).color, x = g.left + g.width / 2 - R.left, y = g.top + g.height / 2 - R.top;
  let P = Array.from({ length: 70 }, () => { const a = Math.random() * Math.PI * 2, s = 5.5 * (0.4 + Math.random()); return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, w: 1 + Math.random() * 1.6 }; });
  const pas = () => { if (!cv.isConnected) return; c.clearRect(0, 0, cv.width, cv.height); P = P.filter((p) => p.l > 0); c.strokeStyle = col;
    for (const p of P) { p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.05; p.l -= 0.018; c.globalAlpha = Math.max(0, p.l); c.lineWidth = p.w; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 3, p.y - p.vy * 3); c.stroke(); }
    if (P.length) requestAnimationFrame(pas); }; requestAnimationFrame(pas);
}

// `lancer()` fait la publication : elle rend vrai quand l'œuvre est en ligne, faux si le serveur a refusé
export default function SceauPublier({ titre, n = 1, mot = "Publier", lancer, fermer }) {
  const [e, setE] = useState("pret"); const [k, setK] = useState(0); // pret → charge → envoi → scelle
  const E = useRef("pret"), raf = useRef(0), voix = useRef(null), cv = useRef(null), cadre = useRef(null), bouton = useRef(null); const va = (x) => { E.current = x; setE(x); };
  useEffect(() => { bouton.current?.focus({ preventScroll: true }); return () => { cancelAnimationFrame(raf.current); voix.current?.stop(); }; }, []);
  useEffect(() => { if (e !== "scelle") return undefined; const t = setTimeout(fermer, 4600); return () => clearTimeout(t); }, [e, fermer]);
  const finir = async () => { cancelAnimationFrame(raf.current); voix.current?.stop(); setK(1); va("envoi"); const ok = await lancer(); if (!cadre.current) return; if (!ok) { va("pret"); setK(0); return; } va("scelle"); sonsSceau.verrou(); sonsSceau.carillon(); vib([24, 30, 40]); etinceler(cv.current, cadre.current); };
  const tenir = () => { if (E.current !== "pret") return; va("charge"); voix.current = sonsSceau.charge(DUREE / 1000); vib(6); const t0 = performance.now(); const pas = (t) => { if (E.current !== "charge") return; const x = Math.max(0, Math.min(1, (t - t0) / DUREE)); setK(x); if (x >= 1) finir(); else raf.current = requestAnimationFrame(pas); }; raf.current = requestAnimationFrame(pas); };
  const lacher = () => { if (E.current !== "charge") return; cancelAnimationFrame(raf.current); voix.current?.stop(); va("pret"); setK(0); };
  const touche = (x) => (x.key === " " || x.key === "Enter") && (x.preventDefault(), true);
  return <div className={"sc-p " + e} role="dialog" aria-modal="true" aria-label={`Publier ${titre}`} data-testid="sceau" onClick={e === "scelle" ? fermer : undefined}>
    <canvas ref={cv} aria-hidden="true" />
    {e !== "scelle" && <button type="button" className="sc-x" onClick={fermer} disabled={e === "envoi"} aria-label="Fermer"><IoClose size={26} /></button>}
    <h2>{titre}</h2>
    <div className="sc-g" ref={cadre}>
      <svg viewBox="-200 -200 400 400" aria-hidden="true">
        <circle className="sc-f" r="150" /><circle className="sc-a" r="150" pathLength="1" transform="rotate(-90)" strokeDasharray={`${k} 2`} opacity={k ? 1 : 0} />
        <g className="sc-l">{Array.from({ length: 36 }, (_, i) => <line key={i} y1="-160" y2={i % 3 ? -174 : -196} strokeWidth={i % 3 ? 1 : 2} transform={`rotate(${i * 10})`} />)}</g>
      </svg>
      <button ref={bouton} type="button" className="sc-b" disabled={e === "envoi" || e === "scelle"} data-testid="sceau-publier" aria-describedby="sc-aide" aria-label={mot} onContextMenu={(x) => x.preventDefault()}
        onPointerDown={(x) => { if (x.button) return; try { x.currentTarget.setPointerCapture(x.pointerId); } catch (_) { /* rien */ } tenir(); }} onPointerUp={lacher} onPointerCancel={lacher} onLostPointerCapture={lacher}
        onKeyDown={(x) => { if (touche(x) && !x.repeat) tenir(); }} onKeyUp={(x) => { if (touche(x)) lacher(); }} onBlur={lacher} onClick={(x) => { if (!x.detail && E.current === "pret") finir(); }}>
        <span className="sc-bu"><BunnyRig className="dort" expr="endormi" /><i style={{ clipPath: `inset(${((1 - k) * 100).toFixed(1)}% 0 0 0)` }}><BunnyRig expr={e === "scelle" ? "rieur" : "endormi"} /></i></span>
      </button>
    </div>
    <p id="sc-aide" className="sc-m" aria-live="polite">{e === "scelle" ? <><b>En ligne</b>{n > 1 ? `Tes ${n} œuvres sont sur ta Station` : "Ton œuvre est sur ta Station"}</> : e === "envoi" ? <><b>{mot}</b>Un instant…</> : <><b>{mot}</b>Garde appuyé sur Bunny</>}</p>
  </div>;
}
