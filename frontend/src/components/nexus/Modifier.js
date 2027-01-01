// Modifier mon accueil (31 déc. 2026, Brichel) : le bouton vit dans la barre du haut, à côté du thème. Il ouvre une page faite de ses propres images.
// Chaque ligne montre ce qui est là maintenant (l'œuvre à la une, le décor, la date) : on touche l'image, on règle.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { IoClose, IoCreateOutline } from "react-icons/io5";
import { retenir } from "@/lib/verrou";
import { useApp } from "@/context/AppContext";
import "@/components/nexus/modifier.css";

export function ModifierBtn({ btn }) {
  const { isAdmin, sfx } = useApp(); const { pathname } = useLocation(); if (!isAdmin || pathname !== "/") return null;
  return <button type="button" data-testid="modifier-btn" onClick={() => { sfx("nav"); window.dispatchEvent(new Event("nx-modifier")); }} title="Modifier mon accueil" aria-label="Modifier mon accueil" className="p-2.5 border transition-colors" style={btn}><IoCreateOutline size={18} /></button>;
}
export default function Modifier({ lignes }) {
  const [on, setOn] = useState(false), [part, setPart] = useState(""); const ref = useRef(null), avant = useRef(null); const { sfx } = useApp();
  useEffect(() => { const f = () => { avant.current = document.activeElement; setPart(""); setOn(true); }; window.addEventListener("nx-modifier", f); return () => window.removeEventListener("nx-modifier", f); }, []);
  const ferme = () => { setPart("ferme"); setTimeout(() => { setOn(false); setPart(""); avant.current?.focus?.({ preventScroll: true }); }, 260); };
  useEffect(() => { if (!on) return undefined; const rends = retenir(); ref.current?.focus({ preventScroll: true });
    const k = (e) => { if (e.key === "Escape") ferme(); }; window.addEventListener("keydown", k); return () => { rends(); window.removeEventListener("keydown", k); }; }, [on]);
  if (!on) return null;
  // la ligne choisie s'avance, les autres s'éteignent, puis son réglage s'ouvre
  const va = (l) => { if (part) return; if (l.oui !== undefined) { sfx("nav"); l.f(); return; } /* un oui ou non : il change sur place */ sfx("select"); setPart(l.id); setTimeout(() => { setOn(false); setPart(""); l.f(); }, 380); };
  return createPortal(
    <section className={"mdf" + (part ? " part" : "") + (part === "ferme" ? " ferme" : "")} role="dialog" aria-modal="true" aria-label="Modifier mon accueil" ref={ref} tabIndex={-1} data-testid="modifier">
      <header><h2>Mon accueil</h2><button type="button" onClick={ferme} aria-label="Fermer" data-testid="modifier-fermer"><IoClose size={26} /></button></header>
      <div className="mdf-l" style={{ "--n": lignes.length }}>{lignes.map((l, i) => (
        <button type="button" key={l.id} className={part === l.id ? "cette" : ""} style={{ "--i": i }} onClick={() => va(l)} role={l.oui === undefined ? undefined : "switch"} aria-checked={l.oui} data-testid={"mdf-" + l.id}>
          <span className="mdf-im" aria-hidden="true">{l.image ? <img className={l.flou ? "flou" : ""} src={l.image} alt="" draggable={false} /> : null}</span>{l.oui === undefined ? <i lang="ja" aria-hidden="true">{l.kanji}</i> : <span className={"mdf-oui" + (l.oui ? " on" : "")} aria-hidden="true"><em /></span>}
          <span className="mdf-t"><b>{l.nom}</b><small>{l.dit}</small></span><u aria-hidden="true" />
        </button>))}</div>
    </section>, document.body);
}
