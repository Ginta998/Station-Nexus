// En haut de la bulle : deux onglets, l'Équipe ou les Messages. Jamais les deux ensemble (25 déc., Brichel : « là, c'est trop mélangé »).
// Sous l'onglet Messages, la rangée des gens ; sous l'onglet Équipe, la rangée des filles.
import { useEffect, useRef } from "react";
import { IoChatbubbleOutline, IoClose, IoListOutline, IoPeopleOutline, IoSparklesOutline } from "react-icons/io5";
import { EQUIPE, faceUrl } from "@/data/equipe";
import { AIDE } from "@/data/equipe/aide";
import { neufElise } from "@/data/equipe/agir";
import { relever } from "@/data/equipe/defenses";
import { TYPES_QUETE } from "@/lib/questTypes";
import { cleDe, ouvrirDiscussion, ouvrirEquipe, useCp, useGens } from "./etat";
import { Tete } from "./Discussion";

// ce que chacune sait faire, en un mot (l'ordre : celle du lieu d'abord)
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
// le « ! » d'une quête, au-dessus de celle qui en a une (quetes : { ines: "secondaire" })
const Q = ({ t }) => (t === "neuf" ? <i className="fi-q" style={{ "--qt": TYPES_QUETE.artefact.couleur }} title={neufElise()} aria-label={neufElise()}>!</i> : t ? <i className="fi-q" style={{ "--qt": TYPES_QUETE[t]?.couleur }} title="Elle a une quête pour toi" aria-label="une quête">!</i> : null);
export function Filles({ qui, onQui, quetes = {} }) {
  useEffect(relever, []);
  return <nav className="gn fi" aria-label="À qui parler" data-testid="filles">{FILLES.map((k) => <button type="button" key={k} className={k === qui ? "on" : ""} aria-current={k === qui} onClick={() => k !== qui && onQui(k)} data-testid={`fi-${k}`}><img src={faceUrl(k, "sourire")} alt="" draggable="false" /><span>{EQUIPE[k].nom.split(" ")[0]}</span>{k !== qui && <Q t={quetes[k] || (k === "elise" && neufElise() ? "neuf" : "")} />}</button>)}</nav>;
}
// chef : celle du lieu où l'on est, elle passe devant ; les autres restent juste en dessous
export function Choix({ onQui, onFermer, quetes = {}, chef = "mina" }) {
  useEffect(relever, []); // Sayuri relit ses relevés pendant qu'on choisit
  return <section className="eq-bulle ch-e" role="dialog" aria-label="Parler à l'Équipe" data-testid="equipe-choix"><header><h2>À qui veux-tu parler ?</h2><button type="button" className="cp-ic" onClick={onFermer} aria-label="Fermer"><IoClose size={23} /></button></header>
    <div>{[chef, ...FILLES.filter((k) => k !== chef)].map((k) => <button type="button" key={k} className={k === chef ? "chef" : ""} onClick={() => onQui(k)} data-testid={`ch-${k}`}><span className="ch-p"><img src={faceUrl(k, "sourire")} alt="" draggable="false" /><Q t={quetes[k] || (k === "elise" && neufElise() ? "neuf" : "")} /></span><span><b>{EQUIPE[k].nom.split(" ")[0]}</b><small>{AIDE[k].liste}</small></span></button>)}</div></section>;
}
// cinq visages au plus (26 déc., Brichel : « il y a trop de bulles »), puis toutes ses conversations d'un geste
const MAX = 5;
export default function Gens({ ici }) {
  const L = useGens(); if (!L.length) return null;
  const cur = L.find((x) => cleDe(x) === ici); let V = L.slice(0, MAX); if (cur && !V.includes(cur)) V = [...V.slice(0, MAX - 1), cur];
  const reste = L.filter((x) => !V.includes(x)).reduce((n, x) => n + x.f.neufs, 0);
  return <nav className="gn" aria-label="Mes discussions" data-testid="gens">
    {V.map((x) => { const on = ici === cleDe(x); return <button type="button" key={cleDe(x)} className={on ? "on" : ""} aria-current={on} onClick={() => !on && aller(x)} data-testid={`gn-${x.f.fil}`}>{x.tous ? <span className="cp-tete"><IoPeopleOutline size={20} /></span> : <Tete nom={x.nom} photo={x.photo} la={x.f.la} />}<span>{x.salon ? "Salon" : x.tous ? "Invités" : x.nom.split(" ")[0]}</span>{x.f.neufs > 0 && !on && <i className="cp-n">{x.f.neufs}</i>}</button>; })}
    <button type="button" className="tous" onClick={() => ouvrirDiscussion({ plein: true })} aria-label={`Tous tes messages${reste ? `, ${reste} non lus` : ""}`} data-testid="gn-tous"><span className="cp-tete"><IoListOutline size={22} /></span><span>Tous</span>{reste > 0 && <i className="cp-n">{reste > 9 ? "9+" : reste}</i>}</button></nav>;
}
