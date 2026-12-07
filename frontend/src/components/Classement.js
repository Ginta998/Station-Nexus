import { createPortal } from "react-dom";
import { IoFlagOutline, IoWarningOutline } from "react-icons/io5";
import { openReport } from "@/components/ReportDialog";
import "@/components/classement.css";

// ============ La classification des œuvres, la règle de la Station et les signalements ============
// Tous publics, 10+, 12+, 16+, 18+ (comme la signalétique française), et ce qui justifie le classement.
// Le flou de la couverture n'existe que pour le 18+, et seulement si l'artiste le demande.
// Règle de la Station : aucun contenu pornographique, sous aucune forme. Une œuvre signalée est examinée et retirée.

export const RATINGS = [["tp", "Tous publics", "Pour tout le monde"], ["10", "10+", "Déconseillé aux moins de 10 ans"], ["12", "12+", "Déconseillé aux moins de 12 ans"], ["16", "16+", "Déconseillé aux moins de 16 ans"], ["18", "18+", "Réservé aux adultes"]];
export const TOPICS = [["violence", "Violence"], ["sexe", "Sexualité suggérée"], ["langage", "Langage cru"], ["drogue", "Drogues, alcool"], ["peur", "Scènes qui font peur"], ["sensible", "Thèmes sensibles"]];
export const RULE = "Règle de la Station : aucun contenu pornographique, sous aucune forme, même classé 18+. Une œuvre signalée est examinée et retirée.";
const K = "nx-18ok";
// l'âge confirmé vaut pour la session (et lève le flou partout d'un coup)
export const adultOk = () => { try { return sessionStorage.getItem(K) === "1"; } catch (_) { return false; } };
export const setAdultOk = () => { try { sessionStorage.setItem(K, "1"); } catch (_) { /* rien */ } document.documentElement.classList.add(K); };
if (typeof document !== "undefined" && adultOk()) document.documentElement.classList.add(K);

export function RatingBadge({ r, className = "" }) {
  if (!r || !RATINGS.some((x) => x[0] === r)) return null;
  return <span className={`nx-rate r-${r} ${className}`} title={RATINGS.find((x) => x[0] === r)[2]} aria-label={RATINGS.find((x) => x[0] === r)[2]}>{r === "tp" ? "TP" : r}</span>;
}

// le choix du classement : le niveau, ce qui le justifie, le flou (18+), la règle
export function RatingFields({ rating = "", topics = [], blur = false, set, compact = false }) {
  const tg = (k) => set({ topics: topics.includes(k) ? topics.filter((x) => x !== k) : [...topics, k] });
  return (
    <div className={"cl-f" + (compact ? " c" : "")}>
      <div className="cl-levels" role="radiogroup" aria-label="La classification">
        {RATINGS.map(([k, n, d]) => <button type="button" key={k} role="radio" aria-checked={rating === k} className={rating === k ? "on" : ""} onClick={() => set({ rating: k, ...(k !== "18" ? { blur: false } : {}) })} data-testid={`rating-${k}`}><RatingBadge r={k} /><span><b>{n}</b><small>{d}</small></span></button>)}
      </div>
      {rating && rating !== "tp" && <><p className="cl-l">Pourquoi (facultatif, montré au public)</p>
        <div className="cl-topics">{TOPICS.map(([k, n]) => <button type="button" key={k} className={topics.includes(k) ? "on" : ""} onClick={() => tg(k)}>{n}</button>)}</div></>}
      {rating === "18" && <label className="cl-blur"><input type="checkbox" checked={!!blur} onChange={(e) => set({ blur: e.target.checked })} data-testid="rating-blur" /><span><b>Flouter la couverture</b><small>Elle reste floue tant que le visiteur n'a pas confirmé avoir 18 ans.</small></span></label>}
      <p className="cl-rule"><IoWarningOutline size={15} /><span>{RULE}</span></p>
    </div>
  );
}

// l'entrée d'une œuvre 18+ : on confirme son âge, ou on revient
export function AgeGate({ title, onOk, onBack }) {
  return createPortal(
    <div className="cl-gate" role="dialog" aria-modal="true" aria-label="Œuvre réservée aux adultes" data-testid="age-gate">
      <div className="cl-gbox">
        <RatingBadge r="18" className="big" />
        <h2>{title}</h2>
        <p>Cette œuvre est réservée aux adultes. En continuant, tu confirmes avoir 18 ans ou plus.</p>
        <div className="cl-gact"><button className="cl-gh" onClick={onBack}>Revenir</button><button className="cl-pri" onClick={() => { setAdultOk(); onOk(); }} data-testid="age-ok">J'ai 18 ans, continuer</button></div>
      </div>
    </div>, document.body);
}

// ce que le public voit : le classement, ses raisons, et « Signaler »
export function RatingNote({ it, kind = "oeuvre" }) {
  return (
    <div className="cl-note" data-testid="rating-note">
      <p className="mono cl-k">CLASSIFICATION</p>
      {it?.rating ? <p className="cl-n"><RatingBadge r={it.rating} /> <b>{RATINGS.find((x) => x[0] === it.rating)?.[2]}</b></p> : <p className="cl-n"><b>Non classée</b></p>}
      {(it?.rating_topics || []).length > 0 && <p className="cl-d">{it.rating_topics.map((t) => TOPICS.find((x) => x[0] === t)?.[1]).filter(Boolean).join(" · ")}</p>}
      <button className="cl-rep" onClick={() => openReport({ target_type: kind, target_id: it.id, label: it.title })} data-testid="report-open"><IoFlagOutline size={13} /> Signaler cette œuvre</button>
    </div>
  );
}

