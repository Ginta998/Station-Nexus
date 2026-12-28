// Avant qu'une œuvre soit visible : deux cases à cocher, toujours les mêmes, au même endroit (28 déc. 2026, Brichel).
// `await confirmer({ id, titre, mot })` rend vrai quand l'artiste a coché les deux et publié ; faux s'il ferme. Le serveur refuse aussi sans elles.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoCheckmark, IoClose } from "react-icons/io5";
import { api } from "@/lib/api";
import { useCouche } from "@/lib/couches";
import "./engagement.css";

let ouvrir = null;
export const confirmer = (d) => new Promise((r) => { if (ouvrir) ouvrir({ ...d, fini: r }); else r(false); });

const CASES = [
  ["porno", "Je confirme : il n'y a pas de pornographie.", "Elle est interdite, même dans une œuvre classée 18+."],
  ["ia", "Je confirme : il n'y a pas d'IA générative.", "Aucun film, animation, vidéo, visuel, illustration, affiche ou musique créé par une intelligence artificielle. Le texte n'est pas concerné."],
];

function Fenetre({ d, fermer }) {
  const [ok, setOk] = useState({}); const [rouge, setRouge] = useState(false); const [att, setAtt] = useState(false); const R = useRef(null); const avant = useRef(document.activeElement);
  useCouche(true, () => fermer(false));
  useEffect(() => { R.current?.querySelector("input")?.focus({ preventScroll: true }); const a = avant.current; return () => a?.focus?.({ preventScroll: true }); }, []);
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); fermer(false); return; } if (e.key !== "Tab") return; const L = [...R.current.querySelectorAll("button,input")], i = L.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === L.length - 1) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [fermer]);
  const valider = async (e) => { e.preventDefault(); if (att) return; const m = CASES.find(([k]) => !ok[k]); if (m) { setRouge(true); R.current.querySelector(`#eng-${m[0]}`)?.focus(); return; }
    setAtt(true); try { for (const id of [].concat(d.id || [])) await api.put(`/creations/${id}/engagement`, { porno: false, ia: false }); fermer(true); } catch (x) { const t = x?.response?.data?.detail; toast.error(typeof t === "string" ? t : "Ta confirmation n'a pas pu être gardée. Réessaie."); setAtt(false); } };
  return createPortal(<div className="eng-v" onPointerDown={(e) => { if (e.target === e.currentTarget) fermer(false); }}>
    <form className="eng" role="dialog" aria-modal="true" aria-labelledby="eng-t" ref={R} onSubmit={valider} noValidate data-testid="engagement">
      <header><h2 id="eng-t">Avant de publier</h2><button type="button" onClick={() => fermer(false)} aria-label="Fermer"><IoClose size={24} /></button></header>
      {d.titre && <p className="eng-o">{d.titre}</p>}
      {CASES.map(([k, t, s]) => { const manque = rouge && !ok[k]; return <label key={k} className={"eng-c" + (ok[k] ? " oui" : "") + (manque ? " non" : "")}><input id={`eng-${k}`} type="checkbox" checked={!!ok[k]} onChange={(e) => setOk({ ...ok, [k]: e.target.checked })} aria-invalid={manque} aria-describedby={`eng-${k}-s`} data-testid={`eng-${k}`} /><i aria-hidden="true">{ok[k] && <IoCheckmark size={24} />}</i><span><b>{t}</b><small id={`eng-${k}-s`}>{s}</small>{manque && <em role="alert">Coche cette case pour pouvoir publier.</em>}</span></label>; })}
      <footer><button type="submit" disabled={att} data-testid="eng-publier">{att ? "Un instant…" : d.mot || "Publier"}</button></footer>
    </form></div>, document.body);
}

export default function Engagement() {
  const [d, setD] = useState(null); const D = useRef(null); D.current = d;
  useEffect(() => { ouvrir = (x) => { D.current?.fini(false); setD({ ...x, n: Date.now() }); }; return () => { ouvrir = null; }; }, []);
  const [fermer] = useState(() => (v) => { const x = D.current; setD(null); x?.fini(v); });
  return d ? <Fenetre key={d.n} d={d} fermer={fermer} /> : null;
}
