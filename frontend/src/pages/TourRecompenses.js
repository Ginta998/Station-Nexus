import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getSettings, updateSettings } from "@/lib/api";
import { QUETES } from "@/data/equipe/quetes";
import { CATALOGUE, SORTES, recompenseDe, nomDe, ARTEFACTS } from "@/lib/recompenses";

// Tour de contrôle › Équipe › Récompenses : une récompense par quête, réglée en deux clics.
// Ce qui est promis à une quête n'est plus en vente au Nexus Shop (pour un artefact) et reste caché jusqu'à la fin de la quête.
// Le compteur en haut garde un œil sur le Shop : il ne doit jamais se vider au profit des quêtes.
export default function TourRecompenses() {
  const qc = useQueryClient();
  const { data: settings, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [busy, setBusy] = useState(false);
  if (!settings) return null;
  const actuel = Object.fromEntries(QUETES.map((Q) => [Q.id, recompenseDe(Q, settings) || { type: "aucune", id: "" }]));
  const save = async (qid, r) => {
    setBusy(true);
    try { await updateSettings({ ...settings, quetes_recompenses: { ...(settings.quetes_recompenses || {}), [qid]: r } }); await refetch(); qc.invalidateQueries({ queryKey: ["settings"] }); toast.success("Récompense enregistrée"); }
    catch (_) { toast.error("Enregistrement impossible"); }
    setBusy(false);
  };
  const usage = {}; Object.entries(actuel).forEach(([qid, r]) => { if (r.type !== "aucune") (usage[`${r.type}:${r.id}`] = usage[`${r.type}:${r.id}`] || []).push(qid); });
  const artReserves = ARTEFACTS.filter(([id]) => usage[`artefact:${id}`]).length;
  return (
    <div className="tr" data-testid="tour-recompenses">
      <p className="tq-sub">Une seule récompense par quête, comme dans FF14 : elle s'affiche sur la carte de la quête avant de l'accepter, et dans la bannière à la fin. Ce qui est promis à une quête reste caché jusqu'à ce qu'elle soit finie ; un artefact promis n'est plus en vente au Nexus Shop.</p>
      <p className={"tr-shop" + (artReserves > 4 ? " warn" : "")}>Nexus Shop : <b>{ARTEFACTS.length - artReserves}</b> artefacts sur {ARTEFACTS.length} restent en vente{artReserves ? `, ${artReserves} réservé${artReserves > 1 ? "s" : ""} aux quêtes` : ""}.{artReserves > 4 ? " C'est beaucoup : le Shop se vide." : ""}</p>
      <div className="tr-list">{QUETES.map((Q) => { const r = actuel[Q.id]; const dbl = r.type !== "aucune" && (usage[`${r.type}:${r.id}`] || []).length > 1; return (
        <div key={Q.id} className="tr-row">
          <b>{Q.titre}<small>{Q.type === "secondaire" ? "secondaire" : "histoire"}</small></b>
          <select value={r.type} disabled={busy} onChange={(e) => { const t = e.target.value; save(Q.id, { type: t, id: t === "aucune" ? "" : CATALOGUE[t][0]?.id || "" }); }} data-testid={`tr-type-${Q.id}`}>
            {Object.entries(SORTES).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
          {r.type !== "aucune" && <select value={r.id} disabled={busy} onChange={(e) => save(Q.id, { type: r.type, id: e.target.value })} data-testid={`tr-id-${Q.id}`}>
            {CATALOGUE[r.type].map((x) => <option key={x.id} value={x.id}>{x.nom}{(usage[`${r.type}:${x.id}`] || []).some((q) => q !== Q.id) ? " (déjà promis)" : ""}</option>)}</select>}
          <em className={dbl ? "warn" : ""}>{r.type === "aucune" ? "pas de récompense" : dbl ? "promis à deux quêtes" : r.type === "artefact" ? "retiré de la vente au Shop jusqu'à la quête" : `${nomDe(r)}, caché jusqu'à la fin de la quête`}</em>
        </div>); })}</div>
    </div>
  );
}
