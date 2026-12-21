import { useEffect, useRef, useState } from "react";
import { IoArrowBack } from "react-icons/io5";

/* Les jeux de la Station, dans l'Arcade (21 déc.) : une étagère de boîtes NX ; un jeu s'ouvre dans l'Arcade même.
   Les jeux vivent dans public/modules/jeux (échecs, dames, Duel de sorts, Mémoire, Puissance 4, Huit américain, Yams, morpion). */
export const JEUX_STATION = [
  ["echecs", "Échecs", "♞", "linear-gradient(135deg,#3b2a5a,#151027)"], ["dames", "Dames", "⛂", "linear-gradient(135deg,#7a4a2a,#2c170c)"],
  ["duel", "Duel de sorts", "✦", "linear-gradient(135deg,#2b3d8c,#0b1238)"], ["memoire", "Mémoire des sorts", "◈", "linear-gradient(135deg,#1f6b6b,#082a2a)"],
  ["p4", "Puissance 4", "●", "linear-gradient(135deg,#2c5a8c,#0f2440)"], ["huit", "Huit américain", "♠", "linear-gradient(135deg,#1e6b3c,#08250f)"],
  ["yams", "Yams", "⚄", "linear-gradient(135deg,#9a5a12,#3a1d02)"], ["morpion", "Morpion", "✕", "linear-gradient(135deg,#8c2b3d,#2e0a12)"],
];

export function ArcadeJeuxEtagere({ onOpen }) {
  return (
    <section className="ar-jst" aria-label="Jeux de la Station" data-testid="arcade-jeux-station">
      <div className="ar-jst-tete"><p className="ar-eyebrow mono">JEUX DE LA STATION · TOUJOURS LÀ</p><h2>Les jeux de la Station</h2><p className="ar-sub">Huit jeux pour jouer tout de suite, à deux sur le même écran ou contre la Station.</p></div>
      <div className="ar-jst-rang">
        {JEUX_STATION.map(([id, nom, ic, g]) => (
          <button key={id} className="ar-jst-boite" style={{ "--g": g }} onClick={() => onOpen(id)} data-testid={`arcade-jeu-${id}`}>
            <span className="ar-jst-couv"><i className="ar-jst-cr" aria-hidden="true" /><b aria-hidden="true">{ic}</b><em>STATION</em></span>
            <span className="ar-jst-nom">{nom}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function ArcadeJeu({ id, onClose }) {
  const ref = useRef(null); const [h, setH] = useState(720);
  useEffect(() => { const fit = () => { const el = ref.current; if (!el) return; const top = el.getBoundingClientRect().top; setH(Math.max(480, window.innerHeight - Math.max(0, top) - (window.innerWidth > 760 ? 20 : 80))); };
    fit(); const t = setTimeout(fit, 250); window.addEventListener("resize", fit); return () => { clearTimeout(t); window.removeEventListener("resize", fit); }; }, []);
  const nom = (JEUX_STATION.find((x) => x[0] === id) || [])[1] || "Jeu";
  return (
    <section className="ar-jst-ouvert" data-testid={`arcade-jeu-ouvert-${id}`}>
      <div className="ar-jst-barre"><button className="ar-b ghost" onClick={onClose}><IoArrowBack size={15} /> Arcade</button><b>{nom}</b></div>
      <iframe ref={ref} title={nom} src={`${process.env.PUBLIC_URL || ""}/modules/jeux/index.html?mode=atelier&dans=arcade&jeu=${id}`} style={{ height: h }} />
    </section>
  );
}
