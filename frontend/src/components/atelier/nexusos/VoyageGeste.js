// Voyage, dans le dock de l'Atelier : chez qui aller, qui est là, à qui écrire, qui inviter.
import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { IoAdd, IoAirplaneOutline, IoChatbubbleOutline, IoColorPaletteOutline, IoFileTrayOutline, IoPersonAddOutline, IoReaderOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { cp, ouvrirDiscussion, useCp } from "@/components/compagnie/etat";
import { actif } from "@/components/voyage/terminal/base";
import Battants from "@/components/voyage/terminal/Battants";
import { habitPorte, styleLieu } from "@/components/voyage/terminal/lieu";
import "@/components/voyage/terminal/porte.css";
import "@/components/compagnie/compagnie.css";
import { METIERS, prixDe } from "@/lib/metiers";
import { imageDe } from "@/pages/Travailler";
import { ouvrirMots } from "@/components/compagnie/MotsBureau";
import { fond } from "./gestesCommun";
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

// qui sait faire quoi, dans toutes les Stations : on cherche un métier, on voit des services, on arrive chez l'artiste
const useServices = () => useQuery({ queryKey: ["voyage-services"], queryFn: () => api.get("/voyage/services").then((r) => (Array.isArray(r.data) ? r.data : [])), staleTime: 120000, retry: 1 });
const chezLui = (o) => window.location.assign(`${o.adresse.replace(/\/$/, "")}/services?s=${o.id}`);
const image = (o) => { const u = imageDe({ ...o, image: o.image?.startsWith("/api/") && !o.image.startsWith("/api/~") ? `/api/~${o.station}${o.image.slice(4)}` : o.image }); return u ? { backgroundImage: `url(${JSON.stringify(u)})` } : undefined; };
function Metier({ g }) {
  const { data, isError, refetch } = useServices(); const M = METIERS.find((m) => m[0] === g); const L = (data || []).filter((o) => o.genre === g);
  return <><h1>{M?.[1] || "Services"}</h1>{isError ? <button type="button" className="gs-go mc-go" onClick={() => refetch()}>Réessayer</button> : !data ? <p className="mc-p">Un instant…</p> : !L.length ? <p className="mc-p">Personne ne propose ça pour l'instant.</p>
    : <div className="vg-d vg-s">{L.map((o) => <button type="button" key={o.station + o.id} style={image(o)} onClick={() => chezLui(o)} data-testid={`vg-s-${o.station}-${o.id}`}><span><b>{o.titre}</b><small>{o.artiste}</small><small>{prixDe(o)}</small></span></button>)}</div>}</>;
}

export default function VoyageGeste({ onClose, poser, etape, setEtape }) {
  const { data: SV = [] } = useServices(); const mets = METIERS.map((m) => [m, SV.filter((o) => o.genre === m[0])]).filter(([, L]) => L.length);
  const { proches, autres, pret } = useProches(); const nav = useNavigate();
  const terminal = useCallback((v) => { try { sessionStorage.setItem("nx-voyage-vue", v); } catch (_) { /* rien */ } nav("/voyage"); }, [nav]);
  const inviter = () => cp.maj({ inviter: true });
  if (etape?.startsWith("metier:")) return <Metier g={etape.slice(7)} />;
  return <><h1>{proches.length ? "Chez qui vas-tu ?" : "Fais venir quelqu'un"}</h1>
    {proches.length > 0 ? <div className="vg-p">{proches.map((x) => <div key={x.s.slug}><PorteDe x={x} data-testid={`vg-${x.s.slug}`} /><p><button type="button" onClick={() => allerChez(x.s, true)}>Sonner à sa porte</button><button type="button" onClick={() => ouvrirDiscussion({ fil: null, v: x.s.slug })}><IoChatbubbleOutline size={19} aria-hidden="true" />Écrire{x.neufs > 0 && <i className="cp-n">{x.neufs}</i>}</button></p></div>)}</div>
      : pret && <button type="button" className="vg-inv" onClick={inviter} data-testid="vg-inviter-grand"><b>Inviter quelqu'un</b><small>Avec ou sans Station. Un lien suffit</small></button>}
    <section data-testid="vg-metiers"><h2>De qui as-tu besoin ?</h2>{mets.length > 0 ? <div className="vg-d">{mets.map(([m, L]) => <button type="button" key={m[0]} style={fond(m[2])} onClick={() => setEtape("metier:" + m[0])} data-testid={`vg-m-${m[0]}`}><span><b>{m[1]}</b><small>{L.length > 1 ? `${L.length} services` : `${L[0].titre}, ${L[0].artiste}`}</small></span></button>)}</div> : <p className="mc-p">Les services des autres artistes arriveront ici.</p>}<div className="mc-l"><button type="button" onClick={() => window.dispatchEvent(new CustomEvent("nx-etape", { detail: { g: "comptes", etape: "services" } }))} data-testid="vg-proposer"><IoAdd size={22} aria-hidden="true" />Proposer ce que je sais faire</button></div></section>
    {autres.length > 0 && <section><h2>Des Stations à découvrir</h2><div className="vg-d">{autres.slice(0, 12).map((s) => <button type="button" key={s.slug} style={styleLieu(s)} onClick={() => allerChez(s)} data-testid={`vg-d-${s.slug}`}><span><b>{s.artiste || s.nom}</b><small>{s.accroche || s.nom}</small></span></button>)}</div></section>}
    <section className="vg-l">{[...(proches.length ? [["inviter", "Inviter quelqu'un", IoPersonAddOutline, inviter]] : []), ["ecrire", "Mes discussions", IoChatbubbleOutline, () => ouvrirDiscussion()], ["mots", "Les mots reçus", IoReaderOutline, () => { onClose?.(); setTimeout(ouvrirMots, 60); }], ["porte", "Ma porte", IoColorPaletteOutline, () => cp.maj({ maPorte: true })], ["visiteurs", "Demandes et visiteurs", IoFileTrayOutline, () => { onClose?.(); terminal("arrivees"); }], ["terminal", "Le terminal, mon passeport", IoAirplaneOutline, () => { onClose?.(); terminal("accueil"); }], ["poser-discussion", "Poser la discussion sur mon bureau", IoAdd, () => poser({ t: "discussion", s: "l" })], ["poser-chez", "Poser les portes de mes proches", IoAdd, () => poser({ t: "chez", s: "m" })]].map(([k, t, I, f]) => <button type="button" key={k} onClick={f} data-testid={`vg-${k}`}><I size={23} aria-hidden="true" />{t}</button>)}</section></>;
}
