import { useQuery } from "@tanstack/react-query";
import { getLegalInfo } from "@/lib/api";
import { LEGAL, tvaOf } from "@/lib/legal";
import { ICI } from "@/lib/station";
import { api } from "@/lib/api";

// Valeurs légales = valeurs par défaut du code + ce que l'admin a renseigné (Paramètres → Admin).
export function useLegal() {
  const { data } = useQuery({ queryKey: ["legal-info"], queryFn: getLegalInfo, staleTime: 300000, retry: 0 });
  const filled = Object.fromEntries(Object.entries(data || {}).filter(([k, x]) => k !== "updated_at" && typeof x === "string" && x.trim()));
  // sur une Station hébergée, ses mentions disent qui l'édite ; l'identité de la plateforme reste celle de Station Nexus
  const { data: st } = useQuery({ queryKey: ["station-fiche", ICI], queryFn: () => api.get(`/stations/${ICI}`).then((r) => r.data), enabled: !!ICI, staleTime: 600000, retry: 0 });
  const { data: com } = useQuery({ queryKey: ["commissions"], queryFn: () => api.get("/finances/commissions").then((r) => r.data), staleTime: 600000, retry: 0 });
  const v = { ...LEGAL, ...filled, ...(com ? { commission_vente: String(com.commission_vente).replace(".", ","), commission_abonnement: String(com.commission_abonnement).replace(".", ",") } : {}) };
  const station = ICI && st ? { station_hebergee: "1", station_nom: st.nom || ICI, station_artiste: st.artiste || st.nom || ICI } : {};
  return { ...v, ...station, tva_mention: tvaOf(v) };
}
