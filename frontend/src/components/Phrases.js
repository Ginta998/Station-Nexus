import { useLayoutEffect, useRef, useState } from "react";
import { accorder, phrases } from "@/lib/phrases";

// Un résumé qui tient dans sa place : des phrases entières, jamais « … » au milieu d'un mot.
// La hauteur vient de la feuille de style (-webkit-line-clamp). suite : « Lire la suite » ouvre le texte entier, là où il y a la place.
export default function Phrases({ as: T = "p", texte, suite = false, className = "", ...p }) {
  const t = String(texte || "").trim(), ref = useRef(null), larg = useRef(0); const [n, setN] = useState(t); const [reste, setReste] = useState(false); const [ouvert, setOuvert] = useState(false);
  useLayoutEffect(() => {
    const e = ref.current; if (!e || !t || ouvert) return undefined;
    const mesurer = () => { if (!e.clientHeight) return; const avant = e.textContent; let choix = t; const r = accorder((x) => { choix = x; e.textContent = x; }, () => e.scrollHeight <= e.clientHeight + 2 && e.scrollWidth <= e.clientWidth + 2, t); e.textContent = avant; setN(choix); setReste(!r.tout || !r.tient); };
    mesurer(); larg.current = e.clientWidth; let vif = true; document.fonts?.ready?.then(() => vif && mesurer()).catch(() => {});
    const o = new ResizeObserver(() => { if (Math.abs(e.clientWidth - larg.current) > 1) { larg.current = e.clientWidth; mesurer(); } }); o.observe(e);
    return () => { vif = false; o.disconnect(); };
  }, [t, ouvert]);
  if (!t) return null;
  return <><T {...p} ref={ref} className={className} style={ouvert ? { ...p.style, display: "block", WebkitLineClamp: "unset", maxHeight: "none" } : p.style}>{ouvert ? t : n}</T>
    {suite && (reste || ouvert) && <button type="button" className="nx-suite" onClick={(e) => { e.stopPropagation(); setOuvert((v) => !v); }} aria-expanded={ouvert}>{ouvert ? "Réduire" : "Lire la suite"}</button>}</>;
}
// sans mesurer (une image, un dos de couverture) : des phrases entières jusqu'à tant de lettres
export function jusqua(t, max) { let r = ""; for (const x of phrases(t)) { if (r && (r + x).trim().length > max) break; r += x; } return r.trim(); }
