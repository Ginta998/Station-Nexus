// Mes outils (31 déc. 2026, Brichel) : tout ce que l'artiste règle sur son accueil tient derrière un seul bouton.
// La page, elle, reste celle que les visiteurs voient : ni bandeau, ni bouton de réglage entre les œuvres.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoAlbumsOutline, IoCalendarOutline, IoClose, IoColorPaletteOutline, IoCreateOutline, IoDocumentTextOutline, IoImageOutline, IoMegaphoneOutline, IoTextOutline } from "react-icons/io5";
import { ouvrirCompo } from "@/lib/accueil";

export default function MesOutils({ une, sortie, sortieDit, annoncer, brouillons, publier, enCours, ouvrir, supprimer }) {
  const [on, setOn] = useState(false); const pan = useRef(null), bt = useRef(null);
  useEffect(() => { if (!on) return undefined; pan.current?.querySelector("button")?.focus({ preventScroll: true }); const k = (e) => { if (e.key === "Escape") { setOn(false); bt.current?.focus({ preventScroll: true }); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [on]);
  // en haut de la page, le bouton dit son nom ; en descendant, il s'efface pour laisser les œuvres ; on remonte un peu, il revient
  const [et, setEt] = useState(""); useEffect(() => { let y0 = window.scrollY; const f = () => { const y = window.scrollY; if (Math.abs(y - y0) < 8) return; setEt(y < 260 ? "" : y > y0 ? " pt loin" : " pt"); y0 = y; }; window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  const [sur, setSur] = useState(""), [parti, setParti] = useState(""); useEffect(() => { if (!on) setSur(""); }, [on]);
  // la croix range le rappel sans rien supprimer : la pastille s'en va, il reste une ligne pour le retrouver ; un nouveau brouillon le fait revenir
  const [vus, setVus] = useState(() => { try { return JSON.parse(localStorage.getItem("nx-brouillons-ranges") || "[]"); } catch (_) { return []; } }), range = brouillons.length > 0 && brouillons.every((c) => vus.includes(c.id));
  const ranger = (L) => { setVus(L); try { localStorage.setItem("nx-brouillons-ranges", JSON.stringify(L)); } catch (_) { /* rien */ } };
  const n = brouillons.length, va = (f) => () => { setOn(false); f(); };
  const T = [
    ["compo-ouvrir", IoAlbumsOutline, "Composer mon accueil", "Ce que je montre : mes rangées, leur ordre", ouvrirCompo],
    ["compo-theme", IoColorPaletteOutline, "Éditeur de thème", "Couleurs, cartes, fond, sons : créer ou modifier", () => window.dispatchEvent(new Event("nx-studio"))],
    ["une-regler", IoImageOutline, "La une", "L'œuvre ou l'annonce en plein écran", une],
    ["outil-sortie", IoCalendarOutline, "La prochaine sortie", sortieDit, sortie],
    ["outil-nom", IoTextOutline, "Le nom de la Station", "Le titre, la phrase, leur taille", () => window.dispatchEvent(new Event("nx-banniere"))],
    annoncer && ["outil-annoncer", IoMegaphoneOutline, "Annoncer une sortie", "Ma dernière sortie, à la une", annoncer],
  ].filter(Boolean);
  return createPortal(<div className={"mo" + (on ? " on" : "")}>
    <button type="button" ref={bt} className={"mo-b" + et} aria-label="Modifier mon accueil" onClick={() => setOn(true)} aria-expanded={on} data-testid="mes-outils"><IoCreateOutline size={22} aria-hidden="true" /><span>Modifier</span>{n > 0 && !range && <i aria-label={`${n} en brouillon`}>{n}</i>}</button>
    <div className="mo-v" onClick={() => setOn(false)} aria-hidden="true" />
    <section className="mo-p" ref={pan} role="dialog" aria-label="Modifier mon accueil" inert={on ? undefined : ""}>
      <header><h2>Modifier mon accueil</h2><button type="button" className="mo-x" onClick={() => setOn(false)} aria-label="Fermer"><IoClose size={26} /></button></header>
      <div className="mo-g">{T.map(([id, Ic, b, s, f]) => <button type="button" key={id} onClick={va(f)} data-testid={id}><Ic size={30} aria-hidden="true" /><b>{b}</b><small>{s}</small></button>)}</div>
      {range && <button type="button" className="mo-ra" onClick={() => ranger([])} data-testid="brouillons-montrer">{n > 1 ? `Montrer mes ${n} brouillons` : "Montrer mon brouillon"}</button>}
      {n > 0 && !range && <div className="mo-br" data-testid="home-brouillons"><button type="button" className="mo-cx" onClick={() => ranger(brouillons.map((c) => c.id))} aria-label="Ranger ce rappel" title="Ranger ce rappel" data-testid="brouillons-ranger"><IoClose size={24} /></button><p><b>{n > 1 ? `Mes ${n} brouillons` : "Mon brouillon"}</b><small>Tes visiteurs ne {n > 1 ? "les" : "le"} voient pas.</small></p>
        <ul>{brouillons.map((c) => <li key={c.id}><IoDocumentTextOutline size={22} aria-hidden="true" /><span>{c.title || "Sans titre"}</span>
          {sur === c.id ? <div><button type="button" className="non" disabled={!!parti} onClick={async () => { setParti(c.id); await supprimer(c); setParti(""); setSur(""); }} data-testid={`brouillon-oui-${c.id}`}>{parti === c.id ? "Suppression…" : "Supprimer pour de bon"}</button><button type="button" onClick={() => setSur("")}>Garder</button></div>
            : <div><button type="button" onClick={va(() => ouvrir(c))} data-testid={`brouillon-ouvrir-${c.id}`}>Ouvrir</button><button type="button" onClick={() => setSur(c.id)} data-testid={`brouillon-supprimer-${c.id}`}>Supprimer</button></div>}</li>)}</ul>
        {!sur && <button type="button" className="tout" disabled={enCours} onClick={va(publier)} data-testid="home-publier-tout">{enCours ? "Mise en ligne…" : n > 1 ? "Tout mettre en ligne" : "Mettre en ligne"}</button>}</div>}
    </section></div>, document.body);
}
