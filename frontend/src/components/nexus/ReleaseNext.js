import { useEffect, useState } from "react";
import { IoNotificationsOutline, IoNotifications, IoClose } from "react-icons/io5";
import { usePrevenir } from "@/components/nexus/Previens";

/*
  La prochaine sortie de l'œuvre, dans son monde : un compte à rebours, et « Préviens-moi ».
  Avec un compte, un clic suffit ; sinon on laisse son email. À l'heure dite, une notification et un email partent tout seuls.
  Si les soutiens ont une avant-première, on le dit (et on mène à la page Soutenir du monde).
*/
const left = (ms) => {
  if (ms <= 0) return null;
  const s = Math.floor(ms / 1000); const d = Math.floor(s / 86400); const h = Math.floor((s % 86400) / 3600); const m = Math.floor((s % 3600) / 60); const sec = s % 60;
  return { d, h, m, s: sec };
};
const pad = (n) => String(n).padStart(2, "0");
const day = (iso) => new Date(iso).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export default function ReleaseNext({ item, onSupport, compact = false }) {
  const nr = item?.next_release;
  const p = usePrevenir(nr ? item.id : "", nr?.at || "");
  const [now, setNow] = useState(Date.now());
  const [email, setEmail] = useState("");
  const [hide, setHide] = useState(false);
  useEffect(() => { if (!nr) return undefined; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [nr]);
  if (!nr || hide) return null;
  const at = new Date(nr.at).getTime(); const L = left(at - now);
  const unit = nr.unit === "episode" ? "Épisode" : (item.unit_label ? item.unit_label.replace(/s$/, "") : "Chapitre");
  return (
    <aside className={"nw-next" + (compact ? " compact" : "")} data-testid="nw-next" aria-label="Prochaine sortie">
      <button className="nw-next-x" onClick={() => setHide(true)} aria-label="Masquer"><IoClose size={13} /></button>
      <p className="nw-next-k">PROCHAINE SORTIE</p>
      <p className="nw-next-t">{nr.unit === "oeuvre" ? <b>{item.title}</b> : <b>{unit} {nr.index}</b>}{nr.title ? ` · ${nr.title}` : ""}</p>
      {L ? (
        <div className="nw-next-c" aria-live="polite">
          {L.d > 0 && <span><b>{L.d}</b><small>j</small></span>}
          <span><b>{pad(L.h)}</b><small>h</small></span><span><b>{pad(L.m)}</b><small>min</small></span><span><b>{pad(L.s)}</b><small>s</small></span>
        </div>
      ) : <p className="nw-next-now">C'est l'heure : recharge la page.</p>}
      <p className="nw-next-d">{day(nr.at)}</p>
      {nr.early_at && new Date(nr.early_at).getTime() > now - 1 && (
        <p className="nw-next-e">Les soutiens{nr.early_tier_name ? ` (${nr.early_tier_name} et au-dessus)` : ""} le lisent dès le {day(nr.early_at)}. {onSupport && <button onClick={onSupport}>Soutenir la station</button>}</p>
      )}
      {p.demande === "compte" && !p.fait && <button className="nw-next-go" onClick={p.compte}>Créer un compte pour être prévenu</button>}
      {p.demande === "mail" && !p.fait && <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && p.faire(email || " ")} placeholder="ton@email.fr" aria-label="Ton adresse email" autoFocus data-testid="nw-next-email" />}
      <button className={"nw-next-go" + (p.fait ? " on" : "")} disabled={p.att} onClick={() => p.faire(p.demande === "mail" ? email || " " : "")} data-testid="nw-next-watch">
        {p.fait ? <><IoNotifications size={15} /> Tu seras prévenu</> : <><IoNotificationsOutline size={15} /> {p.demande === "mail" ? "Valider" : "Préviens-moi"}</>}
      </button>
      {p.fait && p.suivre && <button className={"nw-next-go" + (p.suite ? " on" : "")} role="checkbox" aria-checked={p.suite} disabled={p.att} onClick={p.suivre} data-testid="nw-next-suite">{p.suite ? "Tu suis aussi la suite" : "Et la suite aussi"}</button>}
    </aside>
  );
}
