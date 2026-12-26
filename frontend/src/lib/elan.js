// Ce qu'Inès regarde pour proposer une seule chose à faire aujourd'hui (data/equipe/agir.js). Rien d'inventé : tout vient de la Station.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, listCreations } from "@/lib/api";
import { useCp } from "@/components/compagnie/etat";
const J = 864e5;
export const dans = (iso) => { const a = new Date(), b = new Date(iso); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); const n = Math.round((b - a) / J); return n === 0 ? "aujourd'hui" : n === 1 ? "demain" : n === -1 ? "hier" : n < 0 ? `il y a ${-n} jours` : new Date(iso).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); };
export function lireElan({ L, sorties, s, neufs, t = Date.now() }) {
  if (!Array.isArray(L) || !sorties || !s) return null; // pas encore tout lu : elle ne devine pas
  const vis = L.filter((x) => !x.brouillon && !x.coming_soon), aff = (x) => x.has_poster || (x.poster || "").length > 4;
  const pr = L.filter((x) => x.next_release?.at && new Date(x.next_release.at) - t < 7 * J && new Date(x.next_release.at) > t).sort((a, b) => String(a.next_release.at).localeCompare(String(b.next_release.at)))[0];
  const rec = (sorties.recent || [])[0], neuf = rec && t - new Date(rec.at) < 7 * J ? rec : null;
  const br = L.find((x) => x.brouillon && aff(x) && (x.units_count > 0 || x.has_film || x.launch_url || x.film_url)), sa = vis.find((x) => !aff(x));
  return { oeuvres: vis.length, commandes: s.demandes || 0, messages: neufs || 0,
    bientot: pr ? { id: pr.id, titre: pr.title, quand: dans(pr.next_release.at) } : null, neuf: neuf ? { id: neuf.id + (neuf.uid || ""), titre: neuf.titre, quand: dans(neuf.at) } : null,
    pret: br ? { id: br.id, titre: br.title } : null, silence: !(sorties.recent || []).length && !pr, sansAffiche: sa ? { id: sa.id, titre: sa.title } : null,
    sansPrix: vis.length > 0 && !vis.some((x) => x.is_paid || (x.acces && x.acces !== "libre")) && !s.une_fois && !s.mois, sansService: !s.travail };
}
export function useElan(actif) {
  const { neufs } = useCp(); const o = { enabled: !!actif, staleTime: 60e3, retry: 0 };
  const { data: L } = useQuery({ queryKey: ["creations", "all"], queryFn: () => listCreations(), enabled: !!actif });
  const { data: sorties } = useQuery({ ...o, queryKey: ["sorties", "elan"], queryFn: () => api.get("/sorties", { params: { days: 31 } }).then((r) => r.data) });
  const { data: s } = useQuery({ ...o, queryKey: ["admin-soutien"], queryFn: () => api.get("/admin/soutien").then((r) => r.data) });
  return useMemo(() => (actif ? lireElan({ L, sorties, s, neufs }) : null), [actif, L, sorties, s, neufs]);
}
