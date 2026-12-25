// Sur l'accueil : ce que l'artiste propose, si sa page est ouverte. Quelqu'un qui aime ses œuvres n'a pas à chercher comment lui demander.
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api, getSettings } from "@/lib/api";
import { Service } from "@/pages/Travailler";
export default function ServicesIci() {
  const nav = useNavigate(); const { data: s } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const { data: p } = useQuery({ queryKey: ["offres"], queryFn: () => api.get("/offres").then((r) => r.data), staleTime: 300000, retry: 1 });
  if (!p?.ouvert || !p.offres?.length) return null;
  return <section className="sv sv-ici" data-testid="services-ici"><h2>{p.titre || `Travailler avec ${s?.name || "l'artiste"}`}</h2><div className={`sv-g m${Math.min(p.offres.length, 3)}`}>{p.offres.slice(0, 3).map((o) => <Service key={o.id} o={o} onClick={() => nav(`/services?s=${o.id}`)} id={`si-${o.id}`} />)}</div>{p.offres.length > 3 && <button type="button" className="sv-lien" onClick={() => nav("/services")}>Voir tous les services</button>}</section>;
}
