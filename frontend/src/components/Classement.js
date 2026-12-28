import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "@/context/AuthContext";
import { IoFlagOutline, IoWarningOutline } from "react-icons/io5";
import { openReport } from "@/components/ReportDialog";
import "@/components/classement.css";

// ============ La classification des œuvres, la règle de la Station et les signalements ============
// Tous publics, 10+, 12+, 16+, 18+ (comme la signalétique française), et ce qui justifie le classement.
// Le flou de la couverture n'existe que pour le 18+, et seulement si l'artiste le demande.
// Règle de la Station : aucun contenu pornographique, et aucune création audiovisuelle faite par IA générative (28 déc. 2026, Brichel).
// Le texte n'est pas visé (trop difficile à prouver). Dans l'Atelier, pour chercher une idée, l'artiste fait ce qu'il veut : la règle porte sur ce que le public voit.

export const RATINGS = [["tp", "Tous publics", "Pour tout le monde"], ["10", "10+", "Déconseillé aux moins de 10 ans"], ["12", "12+", "Déconseillé aux moins de 12 ans"], ["16", "16+", "Déconseillé aux moins de 16 ans"], ["18", "18+", "Réservé aux adultes"]];
export const TOPICS = [["violence", "Violence"], ["sexe", "Sexualité suggérée"], ["langage", "Langage cru"], ["drogue", "Drogues, alcool"], ["peur", "Scènes qui font peur"], ["sensible", "Thèmes sensibles"]];
export const RULE = "Deux choses sont interdites dans les Stations : la pornographie, même classée 18+, et l'IA générative (image, illustration, vidéo, animation, film ou musique). Une œuvre signalée est examinée, puis retirée si c'est le cas.";
export const CONFIRME = "Je confirme : pas de pornographie, pas d'IA générative, et la classification est juste.";
const K = "nx-18ok";
// l'âge confirmé vaut pour la session (et lève le flou partout d'un coup)
export const adultOk = () => { try { return sessionStorage.getItem(K) === "1"; } catch (_) { return false; } };
export const setAdultOk = () => { try { sessionStorage.setItem(K, "1"); } catch (_) { /* rien */ } document.documentElement.classList.add(K); };
if (typeof document !== "undefined" && adultOk()) document.documentElement.classList.add(K);

// l'icône : un hublot sombre, l'âge au centre, une jauge qui se remplit avec l'âge (vert, jaune, orange, rouge, rouge sombre)
const RC = { tp: ["#2fb35a", 1], 10: ["#f2c230", 0.2], 12: ["#f08c2e", 0.4], 16: ["#e2452b", 0.75], 18: ["#c0141f", 1] };
export function RatingBadge({ r, size = 24, className = "" }) {
  if (!r || !RC[r]) return null;
  const [c, f] = RC[r]; const R = 21; const L = 2 * Math.PI * R; const lab = RATINGS.find((x) => x[0] === r)[2];
  return (
    <span className={`nx-rate r-${r} ${className}`} style={{ width: size, height: size }} title={lab} role="img" aria-label={lab}>
      <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
        <circle cx="24" cy="24" r="23.5" fill="#101217" />
        <circle cx="24" cy="24" r={R} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="4" />
        <circle cx="24" cy="24" r={R} fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${L * f} ${L}`} transform="rotate(-90 24 24)" />
        {r === "18" && <circle cx="24" cy="24" r="15" fill="none" stroke={c} strokeWidth="1.2" />}
        <text x="24" y={r === "tp" ? 28.5 : 30} textAnchor="middle" fill="#fff" fontFamily="Inter,system-ui,sans-serif" fontWeight="800" fontSize={r === "tp" ? 13 : 17} letterSpacing="-.5">{r === "tp" ? "TP" : r}</text>
      </svg>
    </span>
  );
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
  // un compte majeur passe sans question (sa date de naissance est connue) ; un compte mineur ne passe pas
  const { user } = useAuth() || {}; const adult = !!user && user.is_minor === false; const minor = !!user && user.is_minor === true;
  useEffect(() => { if (adult) { setAdultOk(); onOk(); } }, [adult]); // eslint-disable-line react-hooks/exhaustive-deps
  if (adult) return null;
  if (minor) return createPortal(
    <div className="cl-gate" role="dialog" aria-modal="true" aria-label="Œuvre réservée aux adultes" data-testid="age-gate">
      <div className="cl-gbox"><RatingBadge r="18" size={64} /><h2>{title}</h2><p>Cette œuvre est réservée aux adultes : elle n'est pas accessible depuis ton compte.</p><div className="cl-gact"><button className="cl-pri" onClick={onBack}>Revenir</button></div></div>
    </div>, document.body);
  return createPortal(
    <div className="cl-gate" role="dialog" aria-modal="true" aria-label="Œuvre réservée aux adultes" data-testid="age-gate">
      <div className="cl-gbox">
        <RatingBadge r="18" size={64} />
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

