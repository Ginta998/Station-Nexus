// La porte de l'autre, en plein écran : deux battants qui portent son image. Derrière, il y a de la lumière.
// Elle bat quand ça sonne, et les battants s'écartent quand on t'ouvre.
import { useState } from "react";
import { createPortal } from "react-dom";
import { IoArrowBack, IoChatbubbleOutline, IoClose, IoCreateOutline, IoNotifications } from "react-icons/io5";
import Mot from "@/components/compagnie/Mot";
import { ouvrirDiscussion } from "@/components/compagnie/etat";
import { habitPorte } from "./lieu";
import Battants from "./Battants";
import "./porte.css";

export default function Porte({ s, porte, sonner, peutEcrire, v, ouvre, onRetour }) {
  const qui = s.artiste || s.nom; const [mot, setMot] = useState(false); const h = habitPorte(s);
  const libre = ouvre || porte === "ouverte"; const t = libre ? "Entre" : { fermee: s.deco?.mot || "Sonne, on vient t'ouvrir", attente: "Ça sonne…", non: `${qui} ne peut pas t'ouvrir maintenant`, absent: "Personne n'a répondu. Ton passage est noté" }[porte] || "";
  return createPortal(<section className={`pte p-${porte}${ouvre ? " ouvre" : ""}${h.className}`} style={h.style} aria-label={`La porte de ${qui}`} data-testid="vt-porte">
    <Battants s={s} />
    <nav>{onRetour && <button type="button" onClick={onRetour} aria-label="Retour à sa Station" title="Retour à sa Station"><IoArrowBack size={24} /></button>}</nav>
    <div className="pte-t"><h2>{qui}</h2><p aria-live="polite">{t}</p>
      {!libre && <button type="button" className="pte-son" onClick={sonner} disabled={porte === "attente"} data-testid="vt-sonner"><IoNotifications size={27} />{porte === "attente" ? "Ça sonne" : porte === "fermee" ? "Sonner" : "Sonner encore"}</button>}
      {!libre && <div><button type="button" onClick={() => ouvrirDiscussion()}><IoChatbubbleOutline size={21} />Discuter</button>{peutEcrire && <button type="button" onClick={() => setMot(true)} data-testid="vt-mot-porte"><IoCreateOutline size={22} />Laisser un mot</button>}</div>}</div>
    {mot && createPortal(<div className="cp mot-feuille ecrit" role="dialog" aria-label={`Un mot pour ${qui}`}><button className="cp-ic mf-x" onClick={() => setMot(false)} aria-label="Fermer"><IoClose size={24} /></button><Mot v={v} qui={qui} onFait={() => setMot(false)} /></div>, document.body)}
  </section>, document.body);
}
