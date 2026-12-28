// Avant qu'une œuvre soit visible : deux cases à cocher, toujours les mêmes, au même endroit (28 déc. 2026, Brichel).
// `await confirmer({ id, titre, mot })` rend vrai quand l'artiste a coché les deux et publié ; faux s'il ferme. Le serveur refuse aussi sans elles.
// Avec `faire` (une vraie mise en ligne), il garde ensuite appuyé pour sceller : `faire()` publie, et le sceau attend sa réussite.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoClose } from "react-icons/io5";
import { api, posterUrl } from "@/lib/api";
import { useCouche } from "@/lib/couches";
import SceauPublier from "./SceauPublier";
import "./engagement.css";

let ouvrir = null;
export const confirmer = (d) => new Promise((r) => { if (ouvrir) ouvrir({ ...d, fini: r }); else r(false); });

const CASES = [
  ["porno", "Je confirme : il n'y a pas de pornographie.", "Elle est interdite, même dans une œuvre classée 18+."],
  ["ia", "Je confirme : il n'y a pas d'IA générative.", "Aucun film, animation, vidéo, visuel, illustration, affiche ou musique créé par une intelligence artificielle."],
];

function Fenetre({ d, fermer }) {
  const [ok, setOk] = useState({}); const [rouge, setRouge] = useState(false); const [att, setAtt] = useState(false); const [img, setImg] = useState(false); const R = useRef(null); const avant = useRef(document.activeElement); const [geste, setGeste] = useState(false); const fait = useRef(false), cours = useRef(false), veut = useRef(false);
  const sortir = useRef(() => { if (cours.current) veut.current = true; else fermer(fait.current); }).current; // pendant l'envoi, on attend la réponse du serveur avant de fermer
  const L = [].concat(d.id || []), aff = L.length === 1 ? posterUrl(L[0], d.n, 600) : "", pret = CASES.every(([k]) => ok[k]);
  useCouche(true, sortir);
  useEffect(() => { R.current?.querySelector("input")?.focus({ preventScroll: true }); const a = avant.current; return () => a?.focus?.({ preventScroll: true }); }, []);
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); sortir(); return; } if (e.key !== "Tab" || !R.current) return; const L = [...R.current.querySelectorAll("button,input")], i = L.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === L.length - 1) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [sortir]);
  const engager = async () => { try { for (const id of L) await api.put(`/creations/${id}/engagement`, { porno: false, ia: false }); return true; } catch (x) { const t = x?.response?.data?.detail; toast.error(typeof t === "string" ? t : "Ta confirmation n'a pas pu être gardée. Réessaie."); return false; } };
  const lancer = async () => { cours.current = true; try { if (await engager()) { await d.faire(); fait.current = true; } } catch (x) { const t = x?.response?.data?.detail; toast.error(typeof t === "string" ? t : "La mise en ligne n'a pas abouti. Réessaie."); } cours.current = false; if (veut.current) fermer(fait.current); return fait.current; };
  const valider = async (e) => { e.preventDefault(); if (att) return; const m = CASES.find(([k]) => !ok[k]); if (m) { setRouge(true); R.current.querySelector(`#eng-${m[0]}`)?.focus(); return; }
    if (d.faire) { setGeste(true); return; }
    setAtt(true); if (await engager()) fermer(true); else setAtt(false); };
  if (geste) return createPortal(<SceauPublier titre={d.titre} n={L.length} mot={d.mot} lancer={lancer} fermer={sortir} />, document.body);
  return createPortal(<div className="eng-v" onPointerDown={(e) => { if (e.target === e.currentTarget) fermer(false); }}>
    <form className={"eng" + (img ? " img" : "") + (pret ? " pret" : "")} role="dialog" aria-modal="true" aria-labelledby="eng-t" ref={R} onSubmit={valider} noValidate data-testid="engagement">
      <header>
        {aff && <img className="eng-f" src={aff} alt="" aria-hidden="true" onLoad={() => setImg(true)} onError={() => setImg(false)} />}
        {img && <img className="eng-a" src={aff} alt="" />}
        <div><p id="eng-t">Avant de publier</p><h2>{d.titre || "Ton œuvre"}</h2></div>
        <button type="button" onClick={() => fermer(false)} aria-label="Fermer"><IoClose size={24} /></button>
      </header>
      {CASES.map(([k, t, s]) => { const manque = rouge && !ok[k]; return <label key={k} className={"eng-c" + (ok[k] ? " oui" : "") + (manque ? " non" : "")}><input id={`eng-${k}`} type="checkbox" checked={!!ok[k]} onChange={(e) => setOk({ ...ok, [k]: e.target.checked })} aria-invalid={manque} aria-describedby={`eng-${k}-s`} data-testid={`eng-${k}`} /><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.6l4.6 4.6L19.2 7.4" pathLength="1" /></svg></i><span><b>{t}</b><small id={`eng-${k}-s`}>{s}</small>{manque && <em role="alert">Coche cette case pour pouvoir publier.</em>}</span></label>; })}
      <footer><button type="submit" disabled={att} data-testid="eng-publier">{att ? "Un instant…" : d.faire ? "Continuer" : d.mot || "Publier"}</button></footer>
    </form></div>, document.body);
}

export default function Engagement() {
  const [d, setD] = useState(null); const D = useRef(null); D.current = d;
  useEffect(() => { ouvrir = (x) => { D.current?.fini(false); setD({ ...x, n: Date.now() }); }; return () => { ouvrir = null; }; }, []);
  const [fermer] = useState(() => (v) => { const x = D.current; setD(null); x?.fini(v); });
  return d ? <Fenetre key={d.n} d={d} fermer={fermer} /> : null;
}
