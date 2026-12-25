// Sur la Station : les œuvres des autres artistes où l'on a travaillé, et que l'on a acceptées (backend/credits_vivants.py).
import { useQuery } from "@tanstack/react-query";
import { api, API } from "@/lib/api";
import "@/components/stationsAmies.css";
export const afficheDe = (u) => API.replace(/\/api(\/~[^/]+)?$/, "") + u;
export default function CreditsIci() {
  const { data = [] } = useQuery({ queryKey: ["credits-ici"], queryFn: () => api.get("/credits/ici").then((r) => r.data), staleTime: 10 * 60e3, retry: 0 });
  if (!Array.isArray(data) || !data.length) return null;
  return <section className="sam cri" aria-labelledby="cri-t" data-testid="credits-ici"><h2 id="cri-t">Avec d'autres artistes</h2>
    <div className="cri-l">{data.map((x) => <a key={x.id} href={x.lien}><span style={x.affiche ? { backgroundImage: `url(${JSON.stringify(afficheDe(x.affiche))})` } : undefined} aria-hidden="true">{!x.affiche && x.titre[0]}</span><b>{x.titre}</b><small>{[x.role, x.artiste && `chez ${x.artiste}`].filter(Boolean).join(", ")}</small></a>)}</div></section>;
}
