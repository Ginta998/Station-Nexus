import { useEffect, useState } from "react";
import { playVoix } from "@/lib/sound";
import { nomDe, SORTES } from "@/lib/recompenses";
import "@/components/equipe/quetes.css";

// La bannière de quête, façon FF14 : « Quête acceptée » (un trait de lumière, un accord qui monte),
// « Quête terminée » (la récompense se dévoile). Simple, fluide, deux à quatre secondes, puis elle s'efface.
export default function QuestBanner() {
  const [b, setB] = useState(null);
  useEffect(() => {
    let t = 0;
    const f = (e) => { const d = e.detail || {}; clearTimeout(t); setB({ ...d, k: Date.now() }); playVoix("rei", d.sorte === "fin" ? "quete_fin" : "quete_accepte"); t = setTimeout(() => setB(null), d.sorte === "fin" ? 5200 : 3200); };
    window.addEventListener("nx-quest-banner", f); return () => { clearTimeout(t); window.removeEventListener("nx-quest-banner", f); };
  }, []);
  if (!b) return null;
  const r = b.recompense && b.recompense.type !== "aucune" ? b.recompense : null;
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
