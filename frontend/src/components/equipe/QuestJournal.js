import { humeur, MOT_HUMEUR } from "@/lib/affinite";
import { setReglagesQuetes } from "@/components/equipe/memoire";
import { TYPES_QUETE, typeDe } from "@/lib/questTypes";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { getSettings } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { useJournal, questPause, questOffre, MAX_EN_COURS } from "@/components/equipe/memoire";
import { QUETES } from "@/data/equipe/quetes";
import { recompenseDe, nomDe, SORTES, OU_REC, sortDe } from "@/lib/recompenses";
import { sortStyle } from "@/lib/prives";
import { EQUIPE, faceUrl } from "@/data/equipe";
import { INCURSIONS } from "@/data/equipe/incursions";
import { emprise, empriseMot, intervalleJours, gestesPourChasser } from "@/lib/vitalite";
import { lienDe, losanges } from "@/lib/lien";
import "@/components/equipe/quetes.css";

// Le journal des quêtes (façon FF14) : les quêtes en cours (où aller, l'avancée, la récompense qui attend),
// la pause et la reprise, la quête proposée, et celles qui sont finies. S'ouvre depuis le menu, ou chez Rei.
const OU = { atelier: "à l'Atelier", station: "dans ta Station (n'importe quelle page)", securite: "à la Sécurité", tour: "à la tour de contrôle", parametres: "dans les Paramètres" };
export default function QuestJournal() {
  const { realAdmin } = useApp(); const [open, setOpen] = useState(false); const m = useJournal();
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings, enabled: !!realAdmin });
  setReglagesQuetes(settings); // les quêtes créées dans la tour
  useEffect(() => { const f = (e) => { setOpen(true); if (e?.detail?.voir) setTimeout(() => document.getElementById("qj-" + e.detail.voir)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120); }; window.addEventListener("nx-journal", f); return () => window.removeEventListener("nx-journal", f); }, []);
  if (!realAdmin || !open) return null;
  const q = m.q || {}; const p = m.qp || {};
  const ec = QUETES.filter((x) => typeof q[x.id] === "number"); const fin = QUETES.filter((x) => q[x.id] === "fin"); const of = questOffre(m, true);
  const rec = (x) => { const r = recompenseDe(x, settings); return r && r.type !== "aucune" ? <span className="qj-rec">{sortStyle(sortDe(r), 18) && <i className="qj-sort" style={sortStyle(sortDe(r), 18)} aria-hidden="true" />}{SORTES[r.type]} · {nomDe(r)}</span> : <span />; };
  const nom = (w) => EQUIPE[w]?.nom.split(" ")[0] || w;
  // au premier plan de tout (au-dessus du menu), où qu'on l'ouvre
  return createPortal(
    <div className="qj" role="dialog" aria-label="Journal des quêtes" onClick={(e) => e.target === e.currentTarget && setOpen(false)} data-testid="quest-journal">
      <div className="qj-box">
        <div className="qj-h"><div><small>// JOURNAL DES QUÊTES</small><h2>{ec.length} en cours · {fin.length} finie{fin.length > 1 ? "s" : ""}</h2></div><button onClick={() => setOpen(false)} aria-label="Fermer">×</button></div>
        <details className="qj-legende" data-testid="qj-legende"><summary>Les types de quêtes</summary>
          <p className="qj-mina">*Mina, à l'oreillette :* « Chaque quête porte sa couleur. Ainsi, vous savez toujours ce que vous acceptez. »</p>
          <ul>{Object.entries(TYPES_QUETE).map(([k, t]) => <li key={k} style={{ "--qt": t.couleur }}><i className="qj-type">{t.nom}</i>{t.desc}</li>)}</ul>
        </details>
        <h3 id="qj-recompenses">MES RÉCOMPENSES</h3>
        {(() => { const L = fin.map((x) => [x, recompenseDe(x, settings)]).filter(([, r]) => r && r.type !== "aucune");
          return L.length ? <div className="qj-recs" data-testid="qj-recompenses">{L.map(([x, r]) => <div key={x.id} className="qj-rc">{sortStyle(sortDe(r), 44) && <i className="qj-rc-sort" style={sortStyle(sortDe(r), 44)} aria-hidden="true" />}<small>{SORTES[r.type]}</small><b>{nomDe(r)}</b><span>{OU_REC[r.type]}</span><em>de « {x.titre} »</em></div>)}</div>
            : <p className="qj-empty">Chaque quête finie te donne une récompense qu'on ne trouve pas au Nexus Shop. Elles s'afficheront ici, avec l'endroit où les retrouver.</p>; })()}
        <h3>LES LIENS</h3>
        <div className="qj-liens" data-testid="qj-liens">{["mina", "ines", "rei", "elise", "sayuri"].map((w) => { const L = lienDe(m, w); return (
          <div key={w} className="qj-lien" style={{ "--qt": EQUIPE[w]?.couleur }}><img className="qj-face" src={faceUrl(w, L.n >= 3 ? "heureuse" : "sourire")} alt="" /><b>{EQUIPE[w]?.nom.split(" ")[0]}</b><span className="mono">{losanges(L.n)} {L.nom}{humeur(m, w) && <em className={"eq-hum " + humeur(m, w)}> · {MOT_HUMEUR[humeur(m, w)]}</em>}</span>
            <div className="qj-bar"><i style={{ width: `${Math.round(L.part * 100)}%` }} /></div>
            <small>{L.suivant ? `Encore ${L.prochain - L.points} avant « ${L.suivant} »` : "Le lien le plus fort"}</small></div>); })}</div>
        <p className="qj-empty">Le lien grandit avec les conversations, les secrets et les quêtes finies avec elle. Plus il est fort, plus elle se confie. Certaines réponses lui plaisent, d'autres la froissent : elle peut devenir distante quelques jours, ou complice.</p>
        <h3>EN COURS ({ec.length}/{MAX_EN_COURS})</h3>
        {!ec.length && <p className="qj-empty">Aucune quête en cours.</p>}
        {ec.map((x) => { const st = x.steps[q[x.id]]; const pa = !!p[x.id]; return (
          <div key={x.id} className={"qj-q" + (pa ? " pause" : "")} style={{ "--qt": TYPES_QUETE[typeDe(x)].couleur }} data-testid={`qj-${x.id}`}>
            <img className="qj-face qj-face-q" src={faceUrl(st.who, "sourire")} alt={nom(st.who)} />
            <b><i className="qj-type">{TYPES_QUETE[typeDe(x)].nom}</i>{x.titre}</b>
            <p>{pa ? "En pause. Elle t'attend : reprends-la quand tu veux." : `Prochaine étape : aller voir ${nom(st.who)}, ${OU[st.where[0]] || "dans la Station"}.`}</p>
            <div className="qj-bar"><i style={{ width: `${Math.round((q[x.id] / x.steps.length) * 100)}%` }} /></div>
            <div className="qj-row">{rec(x)}<button onClick={() => questPause(x.id, !pa)} data-testid={`qj-pause-${x.id}`}>{pa ? "Reprendre" : "Mettre en pause"}</button></div>
          </div>); })}
        <h3>PROPOSÉE</h3>
        {of ? <div className="qj-q" style={{ "--qt": TYPES_QUETE[typeDe(of)].couleur }}><b><i className="qj-type">{TYPES_QUETE[typeDe(of)].nom}</i>{of.titre}</b><p>{nom(of.steps[0].who)} a quelque chose pour toi : cherche le « ! » {OU[of.steps[0].where[0]] || ""}.</p><div className="qj-row">{rec(of)}</div></div>
          : <p className="qj-empty">{ec.length >= MAX_EN_COURS ? "Termine ou mets en pause une quête : trois à la fois, au plus." : "Rien pour l'instant. Une nouvelle quête arrive au plus une fois par jour."}</p>}
        <h3>TERMINÉES</h3>
        {!fin.length && <p className="qj-empty">Pas encore.</p>}
        {fin.map((x) => <div key={x.id} className="qj-q"><b><i className="qj-type">{TYPES_QUETE[typeDe(x)].nom}</i>{x.titre}</b><div className="qj-row">{rec(x)}{x.recompense?.souvenir && <small>« {x.recompense.souvenir} »</small>}</div></div>)}
        {INCURSIONS.some((i) => i.besoin(m)) && <><h3>LE BLACK GATE</h3>
          <div className="qj-q" data-testid="qj-emprise"><b>Leur emprise : {empriseMot(m)}</b><div className="qj-bar"><i style={{ width: `${Math.round(emprise(m) * 100)}%`, background: "#777" }} /></div>
            <p>Plus ta Station vit (tu crées, tu publies, tes œuvres s'accumulent, le public te soutient), moins ils ont de pouvoir : ils viennent plus rarement (en ce moment, au plus tous les {intervalleJours(m)} jours) et se chassent en {gestesPourChasser(m)} gestes.</p></div>
          {INCURSIONS.filter((i) => i.besoin(m)).map((i) => { const k = (m.incN || {})[i.id] || 0; return (
            <div key={i.id} className="qj-q" data-testid={`qj-inc-${i.id}`}><b>{EQUIPE[i.ennemi]?.nom}</b><p>{i.elle ? "Elle" : "Il"} vient {i.horaire}. {i.faiblesse}</p><div className="qj-row"><small>{k ? `Repoussé${i.elle ? "e" : ""} ${k} fois` : "Jamais repoussé" + (i.elle ? "e" : "")}</small></div></div>); })}</>}
      </div>
    </div>,
    document.body,
  );
}
