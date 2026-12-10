import { useEffect, useState } from "react";
import { playVoix } from "@/lib/sound";
import { nomDe, SORTES, OU_REC } from "@/lib/recompenses";
import "@/components/equipe/quetes.css";

// La bannière de quête, façon FF14 : « Quête acceptée » (un trait de lumière, un accord qui monte),
// « Quête terminée » (la récompense se dévoile). Simple, fluide, deux à quatre secondes, puis elle s'efface.
export default function QuestBanner() {
  const [b, setB] = useState(null);
  useEffect(() => {
    let t = 0;
    const f = (e) => { const d = e.detail || {}; clearTimeout(t); setB({ ...d, k: Date.now() }); playVoix("rei", d.sorte === "fin" ? "quete_fin" : "quete_accepte"); if (d.sorte !== "fin") t = setTimeout(() => setB(null), 3200); };
    window.addEventListener("nx-quest-banner", f); return () => { clearTimeout(t); window.removeEventListener("nx-quest-banner", f); };
  }, []);
  if (!b) return null;
  const r = b.recompense && b.recompense.type !== "aucune" ? b.recompense : null;
  // la quête accomplie : la cérémonie, comme dans FF14 (le voile, le grand titre doré qui s'allume, la récompense qui se pose)
  if (b.sorte === "fin") return (
    <div className="qbf" key={b.k} role="status" aria-live="polite" onClick={(e) => e.target === e.currentTarget && setB(null)} data-testid="quest-banner">
      <div className="qbf-glow" aria-hidden="true" />
      <div className="qbf-box">
        <div className="qbf-orn" aria-hidden="true"><i /><em>◆</em><i /></div>
        <p className="qbf-k">QUÊTE ACCOMPLIE</p>
        <p className="qbf-t">{b.titre}</p>
        <div className="qbf-orn" aria-hidden="true"><i /><em>◆</em><i /></div>
        {r && <div className="qbf-r"><span>RÉCOMPENSE OBTENUE</span><b>{nomDe(r)}</b><small>{SORTES[r.type]} · {OU_REC[r.type] || ""}</small></div>}
        {b.souvenir && <p className="qbf-s">Souvenir : « {b.souvenir} »</p>}
        <div className="qbf-acts">
          {r && <button type="button" onClick={() => { setB(null); window.dispatchEvent(new CustomEvent("nx-journal", { detail: { voir: "recompenses" } })); }} data-testid="qbf-voir">Voir mes récompenses</button>}
          <button type="button" className="q2" onClick={() => setB(null)}>Continuer</button>
        </div>
      </div>
    </div>
  );
  return (
    <div className={"qb " + (b.sorte === "fin" ? "qb-fin" : "qb-acc")} key={b.k} role="status" aria-live="polite" onClick={() => setB(null)} data-testid="quest-banner">
      <div className="qb-line" />
      <p className="qb-k">{b.sorte === "fin" ? "QUÊTE TERMINÉE" : "QUÊTE ACCEPTÉE"}</p>
      <p className="qb-t">{b.titre}</p>
      {r && <div className="qb-r"><span>{b.sorte === "fin" ? "Récompense obtenue" : "Récompense"}</span><b>{nomDe(r)}</b><small>{SORTES[r.type]}</small></div>}
      {b.sorte === "fin" && b.souvenir && <p className="qb-s">Souvenir : « {b.souvenir} »</p>}
      <div className="qb-line" />
    </div>
  );
}
