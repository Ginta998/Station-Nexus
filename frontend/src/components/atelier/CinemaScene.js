import { useEffect, useRef, useState } from "react";
import { IoChevronBack, IoChevronForward, IoPlay } from "react-icons/io5";

// La scène « À l'affiche » du Cinéma (Nexus OS, repris de l'essai) : les cassettes défilent seules, toutes les 6,5 s,
// en pause au survol, quand une fiche est ouverte ou si l'animation est réduite. On les fait aussi glisser au doigt ou aux flèches.
export default function CinemaScene({ list, Tape, onPlay, onOpen, pause }) {
  const [i, setI] = useState(0); const [survol, setSurvol] = useState(false); const n = list.length; const drag = useRef(null);
  const reduit = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => { if (n < 2 || survol || pause || reduit) return undefined; const t = setInterval(() => setI((v) => (v + 1) % n), 6500); return () => clearInterval(t); }, [n, survol, pause, reduit]);
  if (n < 2) return null;
  const aller = (k) => setI(((k % n) + n) % n); const r = list[i];
  return (
    <section className="cn-sc" onMouseEnter={() => setSurvol(true)} onMouseLeave={() => setSurvol(false)} tabIndex={0} aria-label="À l'affiche" data-testid="cinema-scene"
      onKeyDown={(e) => { if (e.key === "ArrowRight") aller(i + 1); else if (e.key === "ArrowLeft") aller(i - 1); else if (e.key === "Enter") onPlay(r); }}
      onPointerDown={(e) => { drag.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - (drag.current ?? e.clientX); drag.current = null; if (Math.abs(d) > 40) aller(i + (d < 0 ? 1 : -1)); }}>
      <div className="cn-sc-scene">{list.map((x, k) => { let d = k - i; if (d > n / 2) d -= n; if (d < -n / 2) d += n; if (Math.abs(d) > 3) return null; return (
        <div key={x.id} className={"cn-sc-it" + (d === 0 ? " on" : "")} style={{ "--d": d, "--ad": Math.abs(d), zIndex: 10 - Math.abs(d) }} onClickCapture={(e) => { if (d !== 0) { e.stopPropagation(); e.preventDefault(); aller(k); } }}>{Tape(x)}</div>); })}</div>
      <div className="cn-sc-tx" key={r.id}><small className="mono">{r.kind === "serie" ? "SÉRIE" : "FILM"}{r.year ? " · " + r.year : ""}{r.director ? " · DE " + String(r.director).toUpperCase() : ""}</small><b>{r.title}</b>
        <span className="cn-sc-a"><button className="cn-btn main" onClick={() => onPlay(r)}><IoPlay size={16} /> Regarder</button><button className="cn-btn" onClick={() => onOpen(r)}>La fiche</button>
          <button className="cn-btn ic" onClick={() => aller(i - 1)} aria-label="Précédente"><IoChevronBack size={16} /></button><button className="cn-btn ic" onClick={() => aller(i + 1)} aria-label="Suivante"><IoChevronForward size={16} /></button></span>
        <span className="cn-sc-p" aria-hidden="true">{list.map((x, k) => <i key={x.id} className={k === i ? "on" : ""} />)}</span></div>
    </section>
  );
}
