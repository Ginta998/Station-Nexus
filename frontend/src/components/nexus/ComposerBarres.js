// Les repères de Composer dans la page : au-dessus de chaque bloc et de chaque rangée, et l'endroit où glisser autre chose entre deux.
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoAdd, IoPencil, IoChevronDown, IoChevronUp, IoClose } from "react-icons/io5";
import { compo, deplace, dispoDe, enleve, ouvrirCompo, PERSO, vraieDispo } from "@/lib/accueil";
import "@/components/nexus/composer.css";

// sous la barre du menu quand elle reste en haut de l'écran
export const allerA = (e) => { if (!e) return; const h = document.querySelector(".sx-header"), c = h && getComputedStyle(h), b = c?.position === "sticky" ? h.offsetHeight : 0; window.scrollTo({ top: Math.max(0, e.getBoundingClientRect().top + window.scrollY - b - 14), behavior: window.matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); };
export const versItem = (k) => setTimeout(() => allerA(document.querySelector(`[data-item="${k}"]`)), 110);
export const versRangee = (id) => versItem("r:" + id);
export const regler = (id, et = 1) => { compo({ sel: id, et }); versRangee(id); };
// le crayon d'une rangée : Composer s'ouvre, déjà sur elle
export const crayon = (r) => { ouvrirCompo(); setTimeout(() => regler(r.id), 60); };

// le crayon d'un bloc : sur la ligne de son titre, comme celui d'une rangée ; sans titre, en haut à droite
export function CrayonBloc({ k, v, nom }) {
  const ref = useRef(null), [ou, setOu] = useState(null); useLayoutEffect(() => { const n = ref.current?.parentElement; if (!n) return undefined; const f = () => setOu(n.querySelector(".seclabel") || null); f(); const o = new MutationObserver(f); o.observe(n, { childList: true, subtree: true }); return () => o.disconnect(); }, [v]); // le titre peut arriver après
  const b = <button type="button" className={"nb-cr" + (ou ? " la" : "")} onClick={(e) => { e.stopPropagation(); ouvrirCompo(); setTimeout(() => { compo({ sel: "b:" + k, et: 0 }); versItem(k); }, 60); }} aria-label={`Modifier ${nom}`} title="Modifier ce bloc" data-testid={"bloc-crayon-" + k}><IoPencil size={17} /></button>;
  return <><i ref={ref} hidden />{ou ? createPortal(b, ou) : b}</>;
}

// une ligne fine au-dessus de chaque bloc et de chaque rangée : monter, descendre, retirer, régler
export function Barre({ k, nom, dit, haut, bas, onRegler }) {
  const oter = () => { const remettre = enleve(k); compo({ sel: "" }); toast(`« ${nom} » est retiré`, { duration: 9000, action: { label: "Remettre", onClick: () => { remettre(); versItem(k); } } }); };
  const va = (d) => { deplace(k, d); versItem(k); };
  return (<div className="cbr" data-testid={"compo-bloc-" + k}><span className="cbr-n"><b>{nom}</b>{dit && <small>{dit}</small>}</span>
    <button type="button" disabled={haut} onClick={() => va(-1)} aria-label={`Monter ${nom}`}><IoChevronUp size={17} /></button>
    <button type="button" disabled={bas} onClick={() => va(1)} aria-label={`Descendre ${nom}`}><IoChevronDown size={17} /></button>
    <button type="button" onClick={oter} aria-label={`Retirer ${nom}`} data-testid={"compo-oter-" + k}><IoClose size={17} /></button>
    {onRegler && <button type="button" className="fort" onClick={onRegler} aria-label={`Modifier ${nom}`} data-testid={"compo-regler-" + k}><IoPencil size={15} /></button>}</div>);
}
export const dispoDit = (r, n) => (dispoDe(r).find(([k]) => k === vraieDispo(r, n)) || [])[1] || "";
// entre deux blocs, n'importe où
export const Glisser = ({ i }) => <button type="button" className="cbr-a" onClick={() => compo({ sel: "+" + i, et: 0 })} aria-label="Ajouter ici" data-testid={"compo-ajouter-" + i}><i /><span><IoAdd size={17} />Ajouter</span><i /></button>;
export const Vide = ({ r }) => <p className="cbr-v">{r?.s?.r === "reprendre" ? "Cette rangée paraît dès qu'un visiteur commence une œuvre." : r?.s?.r === "coeurs" ? "Cette rangée paraît dès qu'un visiteur aime une œuvre." : r?.s?.r ? "Cette rangée paraît dès qu'une œuvre sort." : "Choisis des œuvres : la rangée se remplit ici."}</p>;
export const nomPerso = (k) => PERSO[k];
