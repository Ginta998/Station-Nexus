// Mes proches : les Stations où j'ai un visa, et leur porte. Partagé par la page du Voyage et le widget « Chez les autres ».
import { lazy, Suspense, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { cp, useCp } from "@/components/compagnie/etat";
import { actif } from "@/components/voyage/terminal/base";
import Battants from "@/components/voyage/terminal/Battants";
import { habitPorte } from "@/components/voyage/terminal/lieu";
import "@/components/voyage/terminal/porte.css";

// les Stations où j'ai un visa (mes proches), et celles qui restent à découvrir ; les mêmes données que la compagnie
export function useProches() {
  const { user } = useAuth(); const { data: conv } = useCp();
  const pq = useQuery({ queryKey: ["vt-passeport", user?.id], queryFn: () => api.get("/voyage/passeport").then((r) => r.data), enabled: !!user, retry: false, staleTime: 60000 });
  const dq = useQuery({ queryKey: ["vt-dest", user?.id], queryFn: () => api.get("/voyage/destinations").then((r) => r.data), enabled: !!user, retry: false, staleTime: 300000 });
  return useMemo(() => { const D = (dq.data || []).filter((s) => !s.chez_toi && !s.ici && s.adresse), V = pq.data?.visas || {}; const proches = D.filter((s) => actif(V[s.slug])).map((s) => { const f = (conv?.[s.slug]?.fils || []).find((x) => x.hote); return { s, la: !!f?.la, neufs: f?.neufs || 0 }; }).sort((a, b) => b.la - a.la || b.neufs - a.neufs); return { proches, autres: D.filter((s) => !actif(V[s.slug])), pret: !!dq.data || dq.isError }; }, [dq.data, dq.isError, pq.data, conv]);
}
export const ouvrir = (s, porte) => window.location.assign(`${s.adresse.replace(/\/$/, "")}/${porte ? "voyage/chez" : ""}`);
// voyager vers une Station, d'où qu'on parte (le Voyage, le widget, une discussion, une Station amie) : son arrivée se joue toujours,
// la courte quand on est déjà venu. L'image reste à l'écran le temps que la page de l'autre s'ouvre.
const Arrivee = lazy(() => import("@/components/voyage/terminal/Embarquement"));
export const allerChez = (s, porte) => cp.maj({ arrivee: { s, porte } });
export function VoyageRapide() {
  const { arrivee: a } = useCp();
  useEffect(() => { const f = (e) => { if (e.persisted) cp.maj({ arrivee: null }); }; window.addEventListener("pageshow", f); return () => window.removeEventListener("pageshow", f); }, []); // revenu en arrière : l'image s'en va
  return a ? <Suspense fallback={null}><Arrivee s={a.s} etape0={3} tenir onFin={() => ouvrir(a.s, a.porte)} /></Suspense> : null;
}
export const PorteDe = ({ x, onClick, ...r }) => { const h = habitPorte(x.s); return <button type="button" className={"pte mini" + (x.la ? " la" : "") + h.className} style={h.style} onClick={onClick || (() => allerChez(x.s))} {...r}><Battants s={x.s} /><span className="ch-t"><b>{x.s.artiste || x.s.nom}</b><small>{x.la ? "Dans son Atelier" : x.s.nom}</small></span></button>; };
