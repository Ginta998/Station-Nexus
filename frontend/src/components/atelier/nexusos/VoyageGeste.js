// Voyage, dans le dock de l'Atelier : chez qui aller, qui est là, à qui écrire, qui inviter.
import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { IoAdd, IoAirplaneOutline, IoChatbubbleOutline, IoColorPaletteOutline, IoFileTrayOutline, IoPersonAddOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { cp, ouvrirDiscussion, useCp } from "@/components/compagnie/etat";
import { actif } from "@/components/voyage/terminal/base";
import Battants from "@/components/voyage/terminal/Battants";
import { habitPorte, styleLieu } from "@/components/voyage/terminal/lieu";
import "@/components/voyage/terminal/porte.css";
import "@/components/compagnie/compagnie.css";
import "./voyage.css";

// les Stations où j'ai un visa (mes proches), et celles qui restent à découvrir ; les mêmes données que la compagnie
export function useProches() {
  const { user } = useAuth(); const { data: conv } = useCp();
  const pq = useQuery({ queryKey: ["vt-passeport", user?.id], queryFn: () => api.get("/voyage/passeport").then((r) => r.data), enabled: !!user, retry: false, staleTime: 60000 });
  const dq = useQuery({ queryKey: ["vt-dest", user?.id], queryFn: () => api.get("/voyage/destinations").then((r) => r.data), enabled: !!user, retry: false, staleTime: 300000 });
  return useMemo(() => { const D = (dq.data || []).filter((s) => !s.chez_toi && !s.ici && s.adresse), V = pq.data?.visas || {}; const proches = D.filter((s) => actif(V[s.slug])).map((s) => { const f = (conv?.[s.slug]?.fils || []).find((x) => x.hote); return { s, la: !!f?.la, neufs: f?.neufs || 0 }; }).sort((a, b) => b.la - a.la || b.neufs - a.neufs); return { proches, autres: D.filter((s) => !actif(V[s.slug])), pret: !!dq.data || dq.isError }; }, [dq.data, dq.isError, pq.data, conv]);
}
export const allerChez = (s, porte) => window.location.assign(`${s.adresse.replace(/\/$/, "")}/${porte ? "voyage/chez" : ""}`);
export const PorteDe = ({ x, onClick, ...r }) => { const h = habitPorte(x.s); return <button type="button" className={"pte mini" + (x.la ? " la" : "") + h.className} style={h.style} onClick={onClick || (() => allerChez(x.s))} {...r}><Battants s={x.s} /><span className="ch-t"><b>{x.s.artiste || x.s.nom}</b><small>{x.la ? "Dans son Atelier" : x.s.nom}</small></span></button>; };

export default function VoyageGeste({ onClose, poser }) {
  const { proches, autres, pret } = useProches(); const nav = useNavigate();
  const terminal = useCallback((v) => { try { sessionStorage.setItem("nx-voyage-vue", v); } catch (_) { /* rien */ } nav("/voyage"); }, [nav]);
  const inviter = () => cp.maj({ inviter: true });
  return <><h1>{proches.length ? "Chez qui vas-tu ?" : "Fais venir quelqu'un"}</h1>
    {proches.length > 0 ? <div className="vg-p">{proches.map((x) => <div key={x.s.slug}><PorteDe x={x} data-testid={`vg-${x.s.slug}`} /><p><button type="button" onClick={() => allerChez(x.s, true)}>Sonner à sa porte</button><button type="button" onClick={() => ouvrirDiscussion({ fil: null, v: x.s.slug })}><IoChatbubbleOutline size={19} aria-hidden="true" />Écrire{x.neufs > 0 && <i className="cp-n">{x.neufs}</i>}</button></p></div>)}</div>
      : pret && <button type="button" className="vg-inv" onClick={inviter} data-testid="vg-inviter-grand"><b>Inviter quelqu'un</b><small>Avec ou sans Station. Un lien suffit</small></button>}
    {autres.length > 0 && <section><h2>Des Stations à découvrir</h2><div className="vg-d">{autres.slice(0, 12).map((s) => <button type="button" key={s.slug} style={styleLieu(s)} onClick={() => allerChez(s)} data-testid={`vg-d-${s.slug}`}><span><b>{s.artiste || s.nom}</b><small>{s.accroche || s.nom}</small></span></button>)}</div></section>}
    <section className="vg-l">{[...(proches.length ? [["inviter", "Inviter quelqu'un", IoPersonAddOutline, inviter]] : []), ["ecrire", "Mes discussions", IoChatbubbleOutline, () => ouvrirDiscussion()], ["porte", "Ma porte", IoColorPaletteOutline, () => cp.maj({ maPorte: true })], ["visiteurs", "Demandes et visiteurs", IoFileTrayOutline, () => { onClose?.(); terminal("arrivees"); }], ["terminal", "Le terminal, mon passeport", IoAirplaneOutline, () => { onClose?.(); terminal("accueil"); }], ["poser-discussion", "Poser la discussion sur mon bureau", IoAdd, () => poser({ t: "discussion", s: "l" })], ["poser-chez", "Poser les portes de mes proches", IoAdd, () => poser({ t: "chez", s: "m" })]].map(([k, t, I, f]) => <button type="button" key={k} onClick={f} data-testid={`vg-${k}`}><I size={23} aria-hidden="true" />{t}</button>)}</section></>;
}
