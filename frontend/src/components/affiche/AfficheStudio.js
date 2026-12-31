import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { mediaUrl } from "@/lib/api";
import { useCouche } from "@/lib/couches";
import { ouvrirStudio } from "@/components/affiche/studio";
import ChoisirImage from "@/components/image/ChoisirImage";
import "@/components/affiche/studio.css";

// 24 déc. (Brichel) : à la publication, on met une image, ou on va plus loin et on compose l'affiche.
// oeuvre { titre, sous, accroche, genre, credits, signe, images } ; depart : les réglages d'une affiche déjà faite ;
// onGarder({ poster, une, reglages, sources, oeuvre }) : une promesse ; l'atelier se ferme quand elle est tenue.
export default function AfficheStudio({ oeuvre, depart = null, vers = "debout", onGarder, onClose }) {
  const r = useRef(null), st = useRef(null), f = useRef({}); f.current = { onGarder, onClose };
  const [quete, setQuete] = useState(null); const queteR = useRef(null); queteR.current = quete; const repondre = (x) => { const c = queteR.current; setQuete(null); c?.ok(x); };
  useCouche(true, () => { if (st.current && !st.current.retour()) return false; f.current.onClose(); return true; });
  useEffect(() => {
    const c = getComputedStyle(document.documentElement).getPropertyValue("--brand").trim(), m = /^#([\da-f]{6})$/i.exec(c); if (m) { const n = parseInt(m[1], 16), l = 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255); r.current.style.setProperty("--survif", l > 150 ? "#121212" : "#fff"); }
    const s = (st.current = ouvrirStudio(r.current, { oeuvre, depart, vers, fermer: () => f.current.onClose(), garder: (x) => f.current.onGarder(x), erreur: (t) => toast.error(t), choisir: (quoi) => new Promise((ok) => setQuete({ ok, quoi })) }));
    const k = (e) => { if (e.key === "Escape" && !queteR.current) { e.stopImmediatePropagation(); if (s.retour()) f.current.onClose(); } }; window.addEventListener("keydown", k, true);
    return () => { window.removeEventListener("keydown", k, true); s.detruire(); st.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{createPortal(<div className="afx" ref={r} role="dialog" aria-modal="true" aria-label="L'affiche" data-testid="affiche-studio" />, document.body)}{quete && <ChoisirImage titre={quete.quoi === "fond" ? "Le fond" : quete.quoi === "logo" ? "Le logo du titre" : quete.quoi === "large" ? "L'image en paysage" : "Ton image"} station={quete.quoi === "large" ? "image" : quete.quoi} onPrendre={(x, credit) => repondre({ x: typeof x === "string" ? mediaUrl(x) : x, credit })} onClose={() => repondre(null)} />}</>;
}
