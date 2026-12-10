import { useEffect, useState } from "react";
import { playVoix } from "@/lib/sound";
import { nomDe, SORTES, OU_REC } from "@/lib/recompenses";
import "@/components/equipe/quetes.css";
import { StationMark } from "@/components/StationLogo";

// La bannière de quête, façon FF14 : « Quête acceptée » (un trait de lumière, un accord qui monte),
// « Quête terminée » (la récompense se dévoile). Simple, fluide, deux à quatre secondes, puis elle s'efface.
export default function QuestBanner() {
  const [b, setB] = useState(null);
  useEffect(() => { if (!document.getElementById("qbx-fonts")) { const l = document.createElement("link"); l.id = "qbx-fonts"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Michroma&family=JetBrains+Mono:wght@500;700&display=swap"; document.head.append(l); } }, []);
  useEffect(() => {
    let t = 0;
    const f = (e) => { const d = e.detail || {}; clearTimeout(t); setB({ ...d, k: Date.now() }); playVoix("rei", d.sorte === "fin" ? "quete_fin" : "quete_accepte"); if (d.sorte !== "fin") t = setTimeout(() => setB(null), 3200); };
    window.addEventListener("nx-quest-banner", f); return () => { clearTimeout(t); window.removeEventListener("nx-quest-banner", f); };
  }, []);
  if (!b) return null;
  const r = b.recompense && b.recompense.type !== "aucune" ? b.recompense : null;
  // la quête accomplie : la cérémonie, aux couleurs du Nexus (la couleur du thème, coins coupés, HUD, code-barres, grain).
  // Le sceau des Sentinelles (Bunny au pinceau) frappe l'écran, le titre s'écrit, puis la récompense arrive comme une fiche.
  if (b.sorte === "fin") {
    const code = String(Math.abs([...String(b.titre || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % 10000).padStart(4, "0");
    const barres = [...String(b.titre || "NEXUS")].slice(0, 26).map((c, i) => <i key={i} style={{ "--w": 1 + (c.charCodeAt(0) % 3) }} />);
    return (
      <div className="qbx" key={b.k} role="status" aria-live="polite" onClick={(e) => e.target === e.currentTarget && setB(null)} data-testid="quest-banner">
        <i className="qbx-flash" aria-hidden="true" /><i className="qbx-scan" aria-hidden="true" /><i className="qbx-grain" aria-hidden="true" />
        <div className="qbx-box">
          <i className="qbx-c tl" /><i className="qbx-c tr" /><i className="qbx-c bl" /><i className="qbx-c br" />
          <div className="qbx-hud"><span>NEXUS · JOURNAL DES QUÊTES</span><span>Q-{code}</span></div>
          <div className="qbx-sceau" aria-hidden="true"><i className="qbx-onde" /><i className="qbx-onde b" /><StationMark tex="pinceau" expr="etoiles" wink={false} /></div>
          <p className="qbx-k"><span>QUÊTE</span> <span>ACCOMPLIE</span></p>
          <p className="qbx-t" aria-label={b.titre}>{[...String(b.titre || "")].map((c, i) => <span key={i} style={{ "--i": i }} aria-hidden="true">{c}</span>)}</p>
          {r && <div className="qbx-r"><div className="qbx-rb" aria-hidden="true">{barres}</div><div><span>RÉCOMPENSE OBTENUE · {SORTES[r.type]?.toUpperCase()}</span><b>{nomDe(r)}</b><small>{OU_REC[r.type] || ""}</small></div></div>}
          {b.souvenir && <p className="qbx-s"><span>SOUVENIR</span>« {b.souvenir} »</p>}
          <div className="qbx-acts">
            {r && <button type="button" onClick={() => { setB(null); window.dispatchEvent(new CustomEvent("nx-journal", { detail: { voir: "recompenses" } })); }} data-testid="qbf-voir">Voir mes récompenses</button>}
            <button type="button" className="q2" onClick={() => setB(null)}>Continuer</button>
          </div>
          <div className="qbx-pied" aria-hidden="true"><span>STATION NEXUS · SENTINELLES</span><span className="qbx-bc">{barres}</span></div>
        </div>
      </div>
    );
  }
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
