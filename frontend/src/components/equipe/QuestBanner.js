import { useEffect, useState } from "react";
import { playVoix, playMoment } from "@/lib/sound";
import { nomDe, SORTES, OU_REC, sortDe } from "@/lib/recompenses";
import { sortStyle } from "@/lib/prives";
import { momentNX } from "@/lib/nx";
import "@/components/equipe/quetes.css";
import { StationMark } from "@/components/StationLogo";
import { THEMES } from "@/lib/themes";
import { albumCover, albumOf } from "@/lib/albums";
import { decorOf } from "@/lib/decors";
import { PAGES } from "@/components/atelier/groups";

// la couleur de la cérémonie : celle de la Station si elle est franche, sinon l'or (une tour en noir et blanc ne doit pas donner une fête grise)
const OR = "#f5c76a";
function vive() {
  try {
    const el = document.querySelector(".tc") || document.body; const v = getComputedStyle(el).getPropertyValue("--brand").trim();
    const c = document.createElement("canvas").getContext("2d"); c.fillStyle = "#000"; c.fillStyle = v || OR; const hx = c.fillStyle;
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hx); if (!m) return OR;
    const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const l = (mx + mn) / 2; const sat = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
    return sat < 0.35 || l < 0.25 || l > 0.85 ? OR : hx;
  } catch (_) { return OR; }
}

// l'image de la récompense : la pochette, le décor, les couleurs du thème ou le signe de l'artefact
function Visuel({ r }) {
  if (r.type === "album") { const src = albumCover(albumOf(r.id)); if (src) return <img className="qbx-v" src={src} alt="" />; }
  if (r.type === "fond") { const d = decorOf(r.id); if (d?.thumb) return <img className="qbx-v" src={d.thumb} alt="" />; }
  if (r.type === "theme") {
    const t = THEMES.find((x) => x.key === r.id); const [a, b2, c] = t?.swatch || ["#111", "#e2453a", OR];
    return <span className="qbx-v th" style={{ "--a": a, "--b": b2, "--c": c }}><b>{t?.kanji || "彩"}</b></span>;
  }
  // 21 déc. : un artefact, un thème ou une récompense sans image reçoit son sort (pack de sorts) ; sans le pack, son signe
  const sp = r.type !== "album" && r.type !== "fond" ? sortStyle(sortDe(r), 64) : null;
  if (sp) return <span className="qbx-v sort" style={sp} />;
  if (r.type === "artefact") { const p = Object.values(PAGES).find((x) => x.module === r.id); const I = p?.Icon; return <span className="qbx-v ar">{I ? <I /> : null}<b>{p?.kj || "器"}</b></span>; }
  return <span className="qbx-v ar"><b>賞</b></span>;
}

// La bannière de quête, façon FF14 : « Quête acceptée » (un trait de lumière, un accord qui monte),
// « Quête terminée » (la récompense se dévoile). Simple, fluide, deux à quatre secondes, puis elle s'efface.
export default function QuestBanner() {
  const [b, setB] = useState(null);
  useEffect(() => { if (!document.getElementById("qbx-fonts")) { const l = document.createElement("link"); l.id = "qbx-fonts"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Michroma&family=JetBrains+Mono:wght@500;700&display=swap"; document.head.append(l); } }, []);
  useEffect(() => {
    let t = 0;
    const f = (e) => { const d = e.detail || {}; clearTimeout(t); setB({ ...d, k: Date.now() }); if (d.sorte === "fin" && d.recompense?.type === "artefact") playMoment("artefact"); else playVoix("rei", d.sorte === "fin" ? "quete_fin" : "quete_accepte"); if (d.sorte !== "fin") t = setTimeout(() => setB(null), 3200); };
    window.addEventListener("nx-quest-banner", f); return () => { clearTimeout(t); window.removeEventListener("nx-quest-banner", f); };
  }, []);
  // 21 déc. : avec la touche NX, la cérémonie est aussi scellée (la lumière d'Élise passe derrière le sceau des Sentinelles)
  useEffect(() => { if (b && b.sorte === "fin") momentNX("quete", { titre: b.titre || "" }); }, [b]);
  if (!b) return null;
  const r = b.recompense && b.recompense.type !== "aucune" ? b.recompense : null;
  // la quête accomplie : la cérémonie, aux couleurs du Nexus (la couleur du thème, coins coupés, HUD, code-barres, grain).
  // Le sceau des Sentinelles (Bunny au pinceau) frappe l'écran, le titre s'écrit, puis la récompense arrive comme une fiche.
  if (b.sorte === "fin") {
    const code = String(Math.abs([...String(b.titre || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % 10000).padStart(4, "0");
    const barres = [...String(b.titre || "NEXUS")].slice(0, 26).map((c, i) => <i key={i} style={{ "--w": 1 + (c.charCodeAt(0) % 3) }} />);
    return (
      <div className="qbx" style={{ "--qa": vive() }} key={b.k} role="status" aria-live="polite" onClick={(e) => e.target === e.currentTarget && setB(null)} data-testid="quest-banner">
        <i className="qbx-flash" aria-hidden="true" /><i className="qbx-rayons" aria-hidden="true" />{Array.from({ length: 14 }, (_, i) => <i key={i} className="qbx-eclat" style={{ "--i": i }} aria-hidden="true" />)}<i className="qbx-scan" aria-hidden="true" /><i className="qbx-grain" aria-hidden="true" />
        <div className="qbx-box">
          <i className="qbx-c tl" /><i className="qbx-c tr" /><i className="qbx-c bl" /><i className="qbx-c br" />
          <div className="qbx-hud"><span>NEXUS · JOURNAL DES QUÊTES</span><span>Q-{code}</span></div>
          <div className="qbx-sceau" aria-hidden="true"><i className="qbx-onde" /><i className="qbx-onde b" />{r && sortStyle(sortDe(r), 120) && <i className="qbx-sort" style={sortStyle(sortDe(r), 120)} />}<StationMark tex="pinceau" expr="etoiles" wink={false} /></div>
          <p className="qbx-k"><span>QUÊTE</span> <span>ACCOMPLIE</span></p>
          <p className="qbx-t" aria-label={b.titre}>{[...String(b.titre || "")].map((c, i) => <span key={i} style={{ "--i": i }} aria-hidden="true">{c}</span>)}</p>
          {r && <div className="qbx-r"><Visuel r={r} /><div><span>RÉCOMPENSE OBTENUE · {SORTES[r.type]?.toUpperCase()}</span><b>{nomDe(r)}</b><small>{OU_REC[r.type] || ""}</small></div></div>}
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
