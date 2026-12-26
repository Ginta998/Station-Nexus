import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, API } from "@/lib/api";
import { allerChez } from "@/components/voyage/proches";
import "@/components/stationsAmies.css";

// Les Stations amies, choisies par l'artiste (Voyage › Arrivées › Ton affiche) : le chemin des lecteurs d'une Station à l'autre,
// tant qu'il n'y a pas de Marketplace. Chaque carte mène à la Station amie, à sa propre adresse.
export default function StationsAmies() {
  const { data = [] } = useQuery({ queryKey: ["stations-amies"], queryFn: () => api.get("/voyage/amies").then((r) => r.data), staleTime: 10 * 60e3, retry: 0 });
  // essai depuis Tour › Nouveautés : on descend jusqu'ici
  useEffect(() => { if (!data.length) return; try { if (sessionStorage.getItem("nx-defile") === "stations-amies") { sessionStorage.removeItem("nx-defile"); setTimeout(() => document.querySelector("[data-testid=stations-amies]")?.scrollIntoView({ behavior: "smooth", block: "center" }), 600); } } catch (_) { /* rien */ } }, [data.length]);
  if (!data.length) return null;
  return (
    <section className="sam" aria-labelledby="sam-t" data-testid="stations-amies">
      <h2 id="sam-t">Stations amies</h2>
      <p className="sam-sous">Les Stations que l'artiste vous recommande.</p>
      <div className="sam-l">{data.map((s) => { const c = s.couleurs?.length ? s.couleurs : ["#0b0d12", "#4a6078"]; return (
        <a key={s.slug} className="sam-c" href={s.adresse} rel="noopener" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); allerChez(s); }} style={{ backgroundImage: s.banniere ? `linear-gradient(180deg,transparent 30%,rgba(0,0,0,.85)),url(${API}/voyage/banniere/${s.slug}?v=${s.banniere})` : `linear-gradient(180deg,transparent 30%,rgba(0,0,0,.7)),linear-gradient(135deg,${c[0]},${c[1] || c[0]})` }}>
          <b>{s.nom}</b><span>{s.artiste}</span>{s.accroche && <em>{s.accroche}</em>}
        </a>
      ); })}</div>
    </section>
  );
}
