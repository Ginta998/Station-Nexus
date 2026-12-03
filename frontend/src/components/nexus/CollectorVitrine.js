import { useEffect, useRef, useState } from "react";
import { Face } from "@/components/atelier/AlexCore";
import Box3D from "@/components/nexus/Box3D";
import { ETUIS } from "@/lib/jaquette";
import "@/components/nexus/launch.css";
import { Etui, RELIURES, useFoil, edOf, roman } from "@/components/atelier/AlexEdition";

// Le coffret à volumes : l'œuvre (chapitres, épisodes) partagée en tomes rangés debout dans une boîte,
// tranches en dégradé (ivoire → gris → noir). Le couvercle (la reliure) se soulève ; toucher un tome ouvre son premier chapitre.
const TONES = ["#efe9dc", "#e4ddcd", "#d5cfc2", "#bdb8ae", "#9c9890", "#6f6c66", "#2e2d2b"];
export function Coffret({ b, cover, units = [], onOpen }) {
  const [open, setOpen] = useState(false);
  const n = Math.max(2, Math.min(7, units.length >= 14 ? 7 : Math.ceil(units.length / 2) || 2));
  const per = Math.max(1, Math.ceil(units.length / n));
  const vols = Array.from({ length: n }, (_, i) => ({ i, from: i * per, to: Math.min(units.length, (i + 1) * per) - 1 })).filter((v) => v.from < Math.max(units.length, n));
  const tone = (i) => TONES[Math.round((i / Math.max(1, vols.length - 1)) * (TONES.length - 1))];
  return (
    <div className={"cf" + (open ? " open" : "")} data-testid="nw-coffret">
      <div className="cf-box">
        <div className="cf-tray">
          {vols.map((v) => { const t = tone(v.i); const dark = v.i / Math.max(1, vols.length - 1) > 0.55; const u = units[v.from];
            return (
              <button key={v.i} type="button" className="cf-vol" style={{ "--t": t, color: dark ? "#ece6da" : "#2b2722" }} onClick={() => onOpen?.(v.from)} disabled={!open} title={u?.title || ""} data-testid={`nw-coffret-v${v.i}`}>
                <b>{b.title}</b>
                <small>{u?.title ? u.title : `Tome ${v.i + 1}`}</small>
                <span className="cf-lbl">{b.emblem || "核"}<br />{roman(v.i + 1)}</span>
              </button>
            ); })}
        </div>
        <div className="cf-lid" onClick={() => setOpen(true)}><Face b={b} cover={cover} /></div>
      </div>
      <button type="button" className="nw-act cf-toggle" onClick={() => setOpen((o) => !o)} data-testid="nw-coffret-toggle">{open ? "Refermer le coffret" : "Ouvrir le coffret"}</button>
    </div>
  );
}


// La vitrine de l'édition collector d'une œuvre : le livre relié tourne lentement dans le vide, son étui debout à côté.
// On le fait tourner au doigt ou à la souris ; il reprend sa rotation tout seul.
export default function CollectorVitrine({ b, cover, onSupport, units = [], onOpenUnit }) {
  const [view, setView] = useState("livre");
  useFoil();
  // la rotation passe par des variables CSS (pas de nouveau rendu à chaque image)
  const obj = useRef(null); const r = useRef({ x: -6, y: -24 });
  const drag = useRef(null); const idle = useRef(0);
  const put = () => { const el = obj.current; if (el) { el.style.setProperty("--rx", r.current.x + "deg"); el.style.setProperty("--ry", r.current.y + "deg"); } };
  useEffect(() => {
    put(); let raf = 0; let last = performance.now();
    const tick = (t) => { const dt = Math.min(64, t - last); last = t; if (!drag.current && t - idle.current > 1500) { r.current.y += dt * 0.018; put(); } raf = requestAnimationFrame(tick); };
    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const down = (e) => { drag.current = { x: e.clientX, y: e.clientY, r: { ...r.current } }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const move = (e) => { const d = drag.current; if (!d) return; r.current = { y: d.r.y + (e.clientX - d.x) * 0.6, x: Math.max(-40, Math.min(40, d.r.x - (e.clientY - d.y) * 0.3)) }; put(); };
  const up = () => { drag.current = null; idle.current = performance.now(); };
  const ed = edOf(b); const st = RELIURES.find((s) => s.k === ed?.style);
  return (
    <div className="cv-wrap" data-testid="nw-collector">
      {view === "coffret" ? <div className="cv-stage cf-stage"><Coffret b={b} cover={cover} units={units} onOpen={onOpenUnit} /></div> :
      <div className="cv-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {ed?.etui && <div className="cv-etui"><Etui b={b} em={b.emblem} cover={cover} /></div>}
        <div className="cv-obj nx-ov-obj" ref={obj}><Box3D b={b} cover={cover} full /></div>
        <i className="cv-floor" aria-hidden="true" />
      </div>}
      <div className="cv-txt">
        <p className="mono cv-k">ÉDITION COLLECTOR · 装丁</p>
        <h2>{b.title}</h2>
        {b.sub && <p className="cv-sub">{b.sub}</p>}
        <ul className="cv-specs">
          <li><b>Couverture</b><span>{st?.label || "Reliée"} · {st?.hint || ""}</span></li>
          <li><b>Tranche</b><span>À médaillons dorés</span></li>
          <li><b>Tranches</b><span>Dorées à la feuille, signet de tissu</span></li>
          {ed?.etui && <li><b>Étui</b><span>{(ETUIS.find((e) => e.k === (b.spine?.etuiS || "")) || ETUIS[0]).label} · {(ETUIS.find((e) => e.k === (b.spine?.etuiS || "")) || ETUIS[0]).hint.toLowerCase()} ; le livre en sort à l'ouverture</span></li>}
        </ul>
        {units.length > 1 && <div className="cv-views" role="tablist">{[["livre", "Le livre"], ["coffret", `Le coffret · ${Math.min(7, Math.max(2, units.length >= 14 ? 7 : Math.ceil(units.length / 2)))} tomes`]].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? "on" : ""} onClick={() => setView(k)} data-testid={`nw-collector-${k}`}>{l}</button>)}</div>}
        <small className="mono cv-hint">{view === "coffret" ? "OUVRE LE COFFRET, PUIS TOUCHE UN TOME POUR LE LIRE" : "FAIS-LE TOURNER DU DOIGT OU À LA SOURIS"}</small>
        {onSupport && <button className="nw-act" onClick={onSupport} data-testid="nw-collector-support">Soutenir la station</button>}
      </div>
    </div>
  );
}
