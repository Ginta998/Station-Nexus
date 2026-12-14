import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import "@/components/version-history.css";

const fmt = (iso) => new Date(iso).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const RAISON = { "avant un enregistrement": "Avant un enregistrement", "avant la mise en ligne": "Avant la mise en ligne", "avant le passage en brouillon": "Avant le passage en brouillon", "avant un retour en arrière": "Avant un retour en arrière" };

// L'historique d'une œuvre : chaque enregistrement, chaque mise en ligne ou passage en brouillon garde la version d'avant.
// On revient à n'importe laquelle ; la version actuelle reste à son tour dans l'historique (rien ne se perd).
export default function VersionHistory({ creationId, onRestored }) {
  const [list, setList] = useState(null);
  const [busy, setBusy] = useState("");
  const [sur, setSur] = useState(""); // la version qu'on s'apprête à remettre (on confirme sur place)
  const load = () => api.get(`/creations/${creationId}/versions`).then((r) => setList(r.data)).catch(() => setList([]));
  useEffect(() => { load(); }, [creationId]); // eslint-disable-line

  const restore = async (v) => {
    setBusy(v.id); setSur("");
    try {
      const r = await api.post(`/creations/${creationId}/versions/${v.id}/restore`, {}, { timeout: 120000 });
      toast.success("C'est revenu comme avant"); onRestored?.(r.data); load();
    } catch { toast.error("Retour en arrière impossible"); }
    setBusy("");
  };

  return (
    <div className="vhi" data-testid="version-history">
      <p className="vhi-k">L'HISTORIQUE · LES 20 DERNIERS CHANGEMENTS</p>
      <p className="vhi-dit">Chaque enregistrement, chaque mise en ligne ou passage en brouillon garde la version d'avant. Tu peux revenir à n'importe laquelle : celle d'aujourd'hui restera ici.</p>
      {list === null && <p className="vhi-dit">Chargement…</p>}
      {list?.length === 0 && <p className="vhi-dit">Rien pour l'instant : les versions apparaîtront à chaque changement.</p>}
      <ol className="vhi-l">
        {list?.map((v) => (
          <li key={v.id} className={sur === v.id ? "sur" : ""} data-testid={`version-${v.id}`}>
            <i aria-hidden="true" />
            <div><b>{RAISON[v.raison] || "Une version"}</b><small>{fmt(v.saved_at)}{v.raison ? "" : ""} · {v.brouillon ? "en brouillon" : "sur la Station"}{v.chapters_count ? ` · ${v.chapters_count} chapitre${v.chapters_count > 1 ? "s" : ""}` : ""}{v.episodes_count ? ` · ${v.episodes_count} épisode${v.episodes_count > 1 ? "s" : ""}` : ""}</small></div>
            {sur === v.id
              ? <span className="vhi-q"><button type="button" className="oui" onClick={() => restore(v)} data-testid={`version-ok-${v.id}`}>Revenir ici</button><button type="button" onClick={() => setSur("")}>Non</button></span>
              : <button type="button" className="vhi-go" onClick={() => setSur(v.id)} disabled={!!busy} data-testid={`version-restore-${v.id}`}>{busy === v.id ? "…" : "Revenir"}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
