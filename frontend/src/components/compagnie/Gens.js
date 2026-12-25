// En haut de la bulle : deux onglets, l'Équipe ou les Messages. Jamais les deux ensemble (25 déc., Brichel : « là, c'est trop mélangé »).
// Sous l'onglet Messages, la rangée des gens ; sous l'onglet Équipe, la rangée des filles.
import { useRef } from "react";
import { IoAdd, IoChatbubbleOutline, IoClose, IoPeopleOutline, IoSparklesOutline } from "react-icons/io5";
import { EQUIPE, faceUrl } from "@/data/equipe";
import { cleDe, cp, ouvrirDiscussion, ouvrirEquipe, useCp, useGens } from "./etat";
import { Tete } from "./Discussion";

// ce que chacune sait faire, en un mot (l'ordre : celle du lieu d'abord)
export const SAIT = { mina: "L'accueil, les Stations, le Voyage", rei: "Ton Atelier", ines: "Tes comptes, tes ventes", sayuri: "La sécurité", elise: "Les artefacts" };
const FILLES = ["mina", "rei", "ines", "sayuri", "elise"];
const aller = (x) => ouvrirDiscussion({ v: x.l.v.id, fil: x.f.fil });
// dans les messages, glisser la bulle : la personne d'à côté
export function useGlisse(ici) {
  const L = useGens(); const d = useRef(null); if (L.length < 2) return {};
  const passer = (s) => { const i = L.findIndex((x) => cleDe(x) === ici), x = L[i + s]; if (i >= 0 && x) aller(x); };
  return { onTouchStart: (e) => { const t = e.touches[0]; d.current = e.target.closest("input,textarea,.mq-onde,.gn") ? null : { x: t.clientX, y: t.clientY }; }, onTouchEnd: (e) => { const a = d.current, t = e.changedTouches[0]; d.current = null; if (!a) return; const dx = t.clientX - a.x; if (Math.abs(dx) > 70 && Math.abs(dx) > 2.2 * Math.abs(t.clientY - a.y)) passer(dx < 0 ? 1 : -1); } };
}
export function Onglets({ mode, visiteur }) {
  const { equipe, lieux, neufs } = useCp(); if (!equipe || !lieux.length) return null; // un seul mode possible : pas d'onglets
  const T = [["equipe", visiteur ? EQUIPE[equipe].nom.split(" ")[0] : "Équipe", IoSparklesOutline, ouvrirEquipe], ["messages", "Messages", IoChatbubbleOutline, () => ouvrirDiscussion()]];
  return <div className="bm" role="tablist" aria-label="La bulle" data-testid="bulle-modes">{T.map(([k, t, I, f]) => <button type="button" key={k} role="tab" aria-selected={mode === k} className={mode === k ? "on" : ""} onClick={() => mode !== k && f()} data-testid={`bm-${k}`}><I size={19} aria-hidden="true" />{t}{k === "messages" && neufs > 0 && <i className="cp-n">{neufs > 9 ? "9+" : neufs}</i>}</button>)}</div>;
}
export function Filles({ qui, onQui }) {
  return <nav className="gn fi" aria-label="À qui parler" data-testid="filles">{FILLES.map((k) => <button type="button" key={k} className={k === qui ? "on" : ""} aria-current={k === qui} onClick={() => k !== qui && onQui(k)} data-testid={`fi-${k}`}><img src={faceUrl(k, "sourire")} alt="" draggable="false" /><span>{EQUIPE[k].nom.split(" ")[0]}</span></button>)}</nav>;
}
export function Choix({ onQui, onFermer, quete }) {
  return <section className="eq-bulle ch-e" role="dialog" aria-label="Parler à l'Équipe" data-testid="equipe-choix"><header><h2>À qui veux-tu parler ?</h2><button type="button" className="cp-ic" onClick={onFermer} aria-label="Fermer"><IoClose size={23} /></button></header>
    <div>{FILLES.map((k) => <button type="button" key={k} onClick={() => onQui(k)} data-testid={`ch-${k}`}><img src={faceUrl(k, "sourire")} alt="" draggable="false" /><span><b>{EQUIPE[k].nom.split(" ")[0]}</b><small>{quete === k ? "Elle a une quête pour toi" : SAIT[k]}</small></span></button>)}</div></section>;
}
export default function Gens({ ici }) {
  const L = useGens(); const { lieux } = useCp(); const moi = lieux.some((l) => l.moi && l.v.id === "moi");
  if (!L.length) return null;
  return <nav className="gn" aria-label="Mes discussions" data-testid="gens">
    {L.slice(0, 12).map((x) => { const on = ici === cleDe(x); return <button type="button" key={cleDe(x)} className={on ? "on" : ""} aria-current={on} onClick={() => !on && aller(x)} data-testid={`gn-${x.f.fil}`}>{x.tous ? <span className="cp-tete"><IoPeopleOutline size={20} /></span> : <Tete nom={x.nom} photo={x.photo} la={x.f.la} />}<span>{x.salon ? "Salon" : x.tous ? "Invités" : x.nom.split(" ")[0]}</span>{x.f.neufs > 0 && !on && <i className="cp-n">{x.f.neufs}</i>}</button>; })}
    {moi && <button type="button" onClick={() => cp.maj({ nouveau: {} })} aria-label="Écrire à quelqu'un d'autre" data-testid="gn-nouveau"><span className="cp-tete"><IoAdd size={22} /></span><span>Nouveau</span></button>}</nav>;
}
