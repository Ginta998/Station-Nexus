// « On te crédite » : quelqu'un t'a mis au générique de son œuvre. Tu acceptes, et elle apparaît aussi sur ta Station.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { dit } from "@/lib/salle";
import { afficheDe } from "@/components/CreditsIci";
export default function CreditsRecus() {
  const qc = useQueryClient(); const { data } = useQuery({ queryKey: ["admin-credits"], queryFn: () => api.get("/admin/credits").then((r) => r.data), staleTime: 60000, retry: 1 });
  const L = (Array.isArray(data) ? data : []).filter((x) => x.statut === "demande"); if (!L.length) return null;
  const rep = async (x, oui) => { try { await api.put(`/admin/credits/${x.id}`, { oui }); ["admin-credits", "credits-ici"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); toast.success(oui ? `« ${x.titre} » apparaît sur ta Station` : "C'est refusé. Ton nom ne mène pas à ta Station."); } catch (e) { toast.error(dit(e, "Ta réponse n'est pas partie. Réessaie.")); } };
  return <section data-testid="credits-recus"><h2>{L.length > 1 ? "Des artistes te créditent" : `${L[0].artiste || "Un artiste"} te crédite`}</h2>{L.map((x) => <article className="cr-r" key={x.id}><span style={x.affiche ? { backgroundImage: `url(${JSON.stringify(afficheDe(x.affiche))})` } : undefined} aria-hidden="true">{!x.affiche && x.titre[0]}</span><div><b>{x.titre}</b><small>{[x.role, x.artiste].filter(Boolean).join(", ")}</small><p>Accepte, et cette œuvre apparaît aussi sur ta Station.</p>
    <div><button className="gs-go" onClick={() => rep(x, true)} data-testid={`credit-oui-${x.id}`}>Accepter</button><button onClick={() => rep(x, false)} data-testid={`credit-non-${x.id}`}>Refuser</button></div></div></article>)}</section>;
}
