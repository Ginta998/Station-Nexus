import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoCheckmarkCircle, IoCardOutline, IoOpenOutline } from "react-icons/io5";
import { api } from "@/lib/api";
import { urlIci } from "@/lib/station";

// Paramètres d'une Station hébergée : recevoir ses paiements. Le créateur est le vendeur : l'argent arrive sur SON
// compte Stripe ; Station Nexus prélève sa commission au passage. Sans compte ouvert, la Station ne vend rien.
export default function PaiementsCreateur() {
  const { data: d, refetch } = useQuery({ queryKey: ["paiements-compte"], queryFn: () => api.get("/paiements/compte").then((r) => r.data), retry: 0 });
  const [busy, setBusy] = useState(false);
  if (!d || d.plateforme) return null;
  const ouvrir = async () => {
    setBusy(true);
    try { const r = await api.post("/paiements/compte", { retour: urlIci("/parametres") }); window.location.assign(r.data.url); }
    catch (e) { toast.error(e?.response?.data?.detail || "Stripe ne répond pas"); setBusy(false); }
  };
  return (
    <div className="space-y-3" data-testid="paiements-createur">
      {d.pret ? (
        <p className="text-sm flex items-center gap-2" style={{ color: "var(--text-primary)" }}><IoCheckmarkCircle size={18} style={{ color: "#3fbf7f" }} /> Tes paiements sont ouverts : tes ventes et tes abonnements arrivent sur ton compte Stripe.</p>
      ) : (
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          {d.ouvert ? (d.envoye ? "Stripe vérifie tes informations : ça prend en général quelques minutes, parfois un jour." : "Ton compte est créé, mais il manque des informations (identité, IBAN).") : "Pour vendre tes œuvres et proposer des abonnements, ouvre tes paiements. Stripe te demande ton identité et ton IBAN dans son propre formulaire : Station Nexus ne les voit jamais."}
        </p>
      )}
      <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Tu es le vendeur : l'argent arrive sur ton compte, et tu déclares tes revenus selon ton statut (artiste-auteur ou micro-entrepreneur). Commission de Station Nexus : <b style={{ color: "var(--text-primary)" }}>{d.commission_vente} %</b> sur les ventes, <b style={{ color: "var(--text-primary)" }}>{d.commission_abonnement} %</b> sur les abonnements, prélevée automatiquement.</p>
      <div className="flex gap-2 flex-wrap">
        {!d.pret && <button onClick={ouvrir} disabled={busy} className="text-sm px-4 py-2 font-semibold inline-flex items-center gap-2" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }} data-testid="paiements-ouvrir"><IoCardOutline size={16} />{busy ? "…" : d.ouvert ? "Terminer sur Stripe" : "Ouvrir mes paiements"}</button>}
        {d.pret && <a href="https://dashboard.stripe.com" target="_blank" rel="noopener noreferrer" className="text-sm px-4 py-2 border inline-flex items-center gap-2" style={{ color: "var(--text-primary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }}><IoOpenOutline size={15} /> Mon tableau Stripe</a>}
        {d.ouvert && !d.pret && <button onClick={() => refetch()} className="text-sm px-4 py-2 border" style={{ color: "var(--text-primary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }}>Vérifier</button>}
      </div>
    </div>
  );
}
