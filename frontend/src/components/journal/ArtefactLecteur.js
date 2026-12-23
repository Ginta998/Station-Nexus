import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { IoArrowBack } from "react-icons/io5";
import "@/lib/api"; // pose window.__NX_API, que l'artefact lit
import { ARTEFACT_DE } from "@/lib/journalSortes";
import { useCouche } from "@/lib/couches";
import "@/components/journal/lecture.css";

// Un livret ou une présentation, ouvert dans son artefact : en lecture (tout le monde), ou en choix (l'artiste, depuis l'éditeur du journal).
// Le document passe par window.__NX_DOC (même adresse) ; l'artefact répond par message : « fermer », ou « journal » avec la copie à garder.
export default function ArtefactLecteur({ format, doc = null, choix = false, onClose, onDoc, onEdit }) {
  const A = ARTEFACT_DE[format]; const ref = useRef(null); const f = useRef({}); f.current = { onClose, onDoc, onEdit };
  const pose = useRef(false); if (!pose.current) { pose.current = true; window.__NX_DOC = doc ? { art: A.art, doc } : null; }
  useCouche(true, () => f.current.onClose());
  useEffect(() => {
    const m = (e) => { if (e.origin !== window.location.origin || e.source !== ref.current?.contentWindow || e.data?.nx !== "module") return;
      if (e.data.type === "fermer") f.current.onClose(); if (e.data.type === "modifier") f.current.onEdit?.(); if (e.data.type === "journal" && e.data.art === A.art && e.data.doc) f.current.onDoc?.(e.data); };
    window.addEventListener("message", m); const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("message", m); document.body.style.overflow = o; window.__NX_DOC = null; };
  }, [A.art]);
  return createPortal(
    <div className={"jr-artefact" + (choix ? " choix" : "")} role="dialog" aria-modal="true" aria-label={A.n} data-testid={`journal-artefact-${format}`}>
      {choix && <div className="jr-artefact-h"><button className="jr-rond t" onClick={onClose} data-testid="journal-artefact-retour"><IoArrowBack size={18} /> Retour à l'entrée</button></div>}
      <iframe ref={ref} title={A.n} src={`${process.env.PUBLIC_URL || ""}/modules/${A.dossier}/index.html?mode=${choix ? "atelier&choix=1" : "lecteur" + (onEdit ? "&modif=1" : "")}`} allow="fullscreen" />
    </div>, document.body);
}
