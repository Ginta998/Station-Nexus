// L'objet de la fiche se prend en main (1er janv. 2027, Brichel) : on le fait tourner du doigt, il continue un peu sur sa lancée, et on voit son dos et sa tranche.
// seul : il tourne lentement sur son socle tant qu'on n'y touche pas.
import { useEffect, useRef } from "react";

export default function Tourne({ seul, titre, children }) {
  const ref = useRef(null), m = useRef({ y: 29, x: -3, v: 0, main: null, t: 0, repos: 0 });
  useEffect(() => {
    const s = m.current, calme = window.matchMedia?.("(prefers-reduced-motion:reduce)").matches; let r = 0, avant = 0;
    const debut = performance.now() + 620, tour = (p) => 29 - 360 * (1 - (1 - p) ** 3); // en s'ouvrant il fait un tour : on voit qu'il se tourne
    const pas = (n) => { r = requestAnimationFrame(pas); const d = Math.min(48, n - (avant || n)) / 16.7; avant = n; if (document.hidden) return;
      if (!s.main) {
        if (!calme && !s.t && n > debut) { const p = Math.min(1, (n - debut) / 2100); s.y = tour(p); if (p === 1) { s.t = 1; s.y = 29; } }
        else if (Math.abs(s.v) > 0.04) { s.y += s.v * d; s.v *= 0.955 ** d; s.repos = n; }
        else if (seul && !calme && s.t && n - s.repos > 1400) s.y += 0.34 * d;
      }
      if (document.documentElement.hasAttribute("data-cadence") && !s.main && n - (s.im || 0) < 82) return; s.im = n; const e = ref.current?.querySelector(".xp-ob"), k = s.y.toFixed(1) + "/" + s.x.toFixed(1); if (e && k !== s.vu) { s.vu = k; e.style.setProperty("--ry", s.y.toFixed(1) + "deg"); e.style.setProperty("--rx", s.x.toFixed(1) + "deg"); } };
    r = requestAnimationFrame(pas); return () => cancelAnimationFrame(r);
  }, [seul]);
  const prend = (e) => { const s = m.current; s.t = 1; s.v = 0; s.main = { x: e.clientX, y: e.clientY, n: performance.now() }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const tire = (e) => { const s = m.current, a = s.main; if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y, n = performance.now(), d = Math.max(0.4, (n - a.n) / 16.7); s.y += dx * 0.75; s.x = Math.max(-38, Math.min(38, s.x - dy * 0.4)); s.v = s.v * 0.5 + Math.max(-22, Math.min(22, (dx * 0.75) / d)) * 0.5; s.main = { x: e.clientX, y: e.clientY, n }; };
  const lache = () => { const s = m.current; if (!s.main) return; if (performance.now() - s.main.n > 90) s.v = 0; s.main = null; s.repos = performance.now(); };
  const touche = (e) => { const s = m.current, v = { ArrowLeft: -9, ArrowRight: 9 }[e.key]; if (!v) return; e.preventDefault(); s.t = 1; s.v = v; };
  return <div ref={ref} className={"po-tour" + (seul ? " seul" : "")} tabIndex={0} role="group" aria-label={`Faire tourner ${titre}, avec le doigt ou les flèches`} data-testid="po-tour" onPointerDown={prend} onPointerMove={tire} onPointerUp={lache} onPointerCancel={lache} onKeyDown={touche}>{children}</div>;
}
