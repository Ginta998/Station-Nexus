// Mes outils (31 déc. 2026, Brichel) : tout ce que l'artiste règle sur son accueil tient derrière un seul bouton.
// La page, elle, reste celle que les visiteurs voient : ni bandeau, ni bouton de réglage entre les œuvres.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoAlbumsOutline, IoCalendarOutline, IoClose, IoColorPaletteOutline, IoCreateOutline, IoDocumentTextOutline, IoImageOutline, IoMegaphoneOutline, IoTextOutline } from "react-icons/io5";
import { ouvrirCompo } from "@/lib/accueil";

export default function MesOutils({ une, sortie, sortieDit, annoncer, brouillons, publier, enCours }) {
  const [on, setOn] = useState(false); const pan = useRef(null), bt = useRef(null);
  useEffect(() => { if (!on) return undefined; pan.current?.querySelector("button")?.focus({ preventScroll: true }); const k = (e) => { if (e.key === "Escape") { setOn(false); bt.current?.focus({ preventScroll: true }); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [on]);
  // en haut de la page, le bouton dit son nom ; en descendant, il s'efface pour laisser les œuvres ; on remonte un peu, il revient
  const [et, setEt] = useState(""); useEffect(() => { let y0 = window.scrollY; const f = () => { const y = window.scrollY; if (Math.abs(y - y0) < 8) return; setEt(y < 260 ? "" : y > y0 ? " pt loin" : " pt"); y0 = y; }; window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  const n = brouillons.length, va = (f) => () => { setOn(false); f(); };
  const T = [
    ["compo-ouvrir", IoAlbumsOutline, "Composer mon accueil", "Ce que je montre : mes rangées, leur ordre", ouvrirCompo],
    ["compo-theme", IoColorPaletteOutline, "Changer le thème", "À quoi ça ressemble : cartes, couleurs, sons", () => window.dispatchEvent(new Event("nx-studio"))],
    ["une-regler", IoImageOutline, "La une", "L'œuvre ou l'annonce en plein écran", une],
    ["outil-sortie", IoCalendarOutline, "La prochaine sortie", sortieDit, sortie],
    ["outil-nom", IoTextOutline, "Le nom de la Station", "Le titre, la phrase, leur taille", () => window.dispatchEvent(new Event("nx-banniere"))],
    annoncer && ["outil-annoncer", IoMegaphoneOutline, "Annoncer une sortie", "Ma dernière sortie, à la une", annoncer],
  ].filter(Boolean);
  return createPortal(<div className={"mo" + (on ? " on" : "")}>
    <button type="button" ref={bt} className={"mo-b" + et} aria-label="Modifier mon accueil" onClick={() => setOn(true)} aria-expanded={on} data-testid="mes-outils"><IoCreateOutline size={22} aria-hidden="true" /><span>Modifier</span>{n > 0 && <i aria-label={`${n} en brouillon`}>{n}</i>}</button>
    <div className="mo-v" onClick={() => setOn(false)} aria-hidden="true" />
    <section className="mo-p" ref={pan} role="dialog" aria-label="Modifier mon accueil" inert={on ? undefined : ""}>
      <header><h2>Modifier mon accueil</h2><button type="button" className="mo-x" onClick={() => setOn(false)} aria-label="Fermer"><IoClose size={26} /></button></header>
      <div className="mo-g">{T.map(([id, Ic, b, s, f]) => <button type="button" key={id} onClick={va(f)} data-testid={id}><Ic size={30} aria-hidden="true" /><b>{b}</b><small>{s}</small></button>)}</div>
      {n > 0 && <div className="mo-br" data-testid="home-brouillons"><IoDocumentTextOutline size={24} aria-hidden="true" /><span><b>{n} brouillon{n > 1 ? "s" : ""}</b><small>{brouillons.slice(0, 3).map((c) => c.title).join(", ")}{n > 3 ? "…" : ""}. Tes visiteurs ne {n > 1 ? "les" : "le"} voient pas.</small></span><button type="button" disabled={enCours} onClick={va(publier)} data-testid="home-publier-tout">{enCours ? "Mise en ligne…" : "Mettre en ligne"}</button></div>}
    </section></div>, document.body);
}
