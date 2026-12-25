// La rangée des portraits, posée sur la bulle : les filles et les gens au même endroit. On touche, ou on glisse, pour passer de l'une à l'autre.
import { useRef } from "react";
import { IoAdd, IoPaperPlaneOutline, IoPeopleOutline } from "react-icons/io5";
import { EQUIPE, faceUrl } from "@/data/equipe";
import { cleDe, cp, ouvrirDiscussion, useCp, useGens } from "./etat";
import { Tete } from "./Discussion";

export const versEquipe = () => { cp.maj({ ouvert: false }); window.dispatchEvent(cp.lire().equipe === "rei" ? new CustomEvent("nx-parler", { detail: "rei" }) : new Event("nx-eq-ouvrir")); };
const aller = (x) => ouvrirDiscussion({ v: x.l.v.id, fil: x.f.fil });
// glisser la bulle : la personne d'à côté
export function useGlisse(ici) {
  const L = useGens(), { equipe } = useCp(); const d = useRef(null); if (!L.length) return {};
  const passer = (s) => { const T = [...(equipe ? ["eq"] : []), ...L]; const i = T.findIndex((x) => (ici === "eq" ? x === "eq" : x !== "eq" && cleDe(x) === ici)); const x = T[i + s]; if (i < 0 || !x) return; if (x === "eq") versEquipe(); else aller(x); };
  return { onTouchStart: (e) => { const t = e.touches[0]; d.current = e.target.closest("input,textarea,.mq-onde") ? null : { x: t.clientX, y: t.clientY }; }, onTouchEnd: (e) => { const a = d.current, t = e.changedTouches[0]; d.current = null; if (!a) return; const dx = t.clientX - a.x; if (Math.abs(dx) > 70 && Math.abs(dx) > 2.2 * Math.abs(t.clientY - a.y)) passer(dx < 0 ? 1 : -1); } };
}
export default function Gens({ ici }) {
  const L = useGens(); const { equipe, lieux } = useCp(); const moi = lieux.some((l) => l.moi && l.v.id === "moi"); const m = EQUIPE[equipe];
  if (!L.length && !moi) return null;
  return <nav className="gn" aria-label="À qui parler" data-testid="gens">
    {m && <button type="button" className={ici === "eq" ? "on eq" : "eq"} onClick={() => ici !== "eq" && versEquipe()} aria-current={ici === "eq"} data-testid="gn-equipe"><img src={faceUrl(equipe, "sourire")} alt="" draggable="false" /><span>{m.nom.split(" ")[0]}</span></button>}
    {L.slice(0, 12).map((x) => { const on = ici === cleDe(x); return <button type="button" key={cleDe(x)} className={on ? "on" : ""} aria-current={on} onClick={() => !on && aller(x)} data-testid={`gn-${x.f.fil}`}>{x.tous ? <span className="cp-tete"><IoPeopleOutline size={20} /></span> : <Tete nom={x.nom} photo={x.photo} la={x.f.la} />}<span>{x.tous ? "Tous" : x.nom.split(" ")[0]}</span>{x.f.neufs > 0 && !on && <i className="cp-n">{x.f.neufs}</i>}</button>; })}
    {ici === "eq" && equipe === "rei" && L.some((x) => !x.tous) && <button type="button" onClick={() => window.dispatchEvent(new Event("nx-contacter"))} title="Rei écrit à quelqu'un pour toi" data-testid="gn-contacter"><span className="cp-tete"><IoPaperPlaneOutline size={20} /></span><span>Écrire</span></button>}
    {moi && <button type="button" onClick={() => cp.maj({ inviter: true, ouvert: false })} aria-label="Inviter quelqu'un" data-testid="gn-inviter"><span className="cp-tete"><IoAdd size={22} /></span><span>Inviter</span></button>}</nav>;
}
