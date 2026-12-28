// Le planning public (refait le 28 déc. 2026, Brichel : « la page planning est vraiment moche et je ne peux rien supprimer »).
// La prochaine sortie en grand, puis les suivantes, mois par mois. L'artiste règle et supprime ici même ; ce qui est passé ne se montre qu'à lui, replié.
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoArrowBack, IoCalendarOutline, IoChevronDown, IoCreateOutline, IoTrashOutline } from "react-icons/io5";
import { deleteRoadmap, getSettings, listCreations } from "@/lib/api";
import { finie, useDates } from "@/lib/sorties";
import { useApp } from "@/context/AppContext";
import MobileMenu from "@/components/MobileMenu";
import ReglerSortie from "@/components/nexus/ReglerSortie";
import { imageDe, quandDe, useCompte } from "@/components/nexus/ProchaineSortie";
import { heureDe } from "@/components/atelier/nexusos/oeuvres";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { versAtelier } from "@/lib/versAtelier";
import "@/components/nexus/planning.css";

const p2 = (n) => String(n).padStart(2, "0"); const jr = (d) => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}`;
const utc = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
// l'agenda : à l'heure dite quand elle existe, sinon la journée entière
const bornes = (d) => { const a = new Date(d.at); if (d.jour) { const b = new Date(a); b.setDate(b.getDate() + 1); return [jr(a), jr(b)]; } return [utc(a), utc(new Date(+a + 36e5))]; };
const nomDe = (d) => [d.titre, d.genre === "suite" && d.suite].filter(Boolean).join(", ");
const google = (d) => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: nomDe(d), dates: bornes(d).join("/"), details: d.texte || d.suite || "" })}`;
function fichier(d) { const [a, b] = bornes(d), v = d.jour ? ";VALUE=DATE" : "", net = (x) => String(x || "").replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  const t = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Station Nexus//Planning//FR", "BEGIN:VEVENT", `UID:${d.cle}@station-nexus`, `DTSTAMP:${utc(new Date())}`, `DTSTART${v}:${a}`, `DTEND${v}:${b}`, `SUMMARY:${net(nomDe(d))}`, d.texte ? `DESCRIPTION:${net(d.texte)}` : "", "END:VEVENT", "END:VCALENDAR"].filter(Boolean).join("\r\n");
  const u = URL.createObjectURL(new Blob([t], { type: "text/calendar;charset=utf-8" })), l = document.createElement("a"); l.href = u; l.download = `${nomDe(d).replace(/[^\p{L}\d]+/gu, "-") || "sortie"}.ics`; l.click(); URL.revokeObjectURL(u); }

function Agenda({ d, court }) { const [o, setO] = useState(false); if (!d.at) return null;
  return <div className={"plp-ag" + (court ? " court" : "")} onClick={(e) => e.stopPropagation()}><button type="button" className={court ? "plp-ic" : "plp-b doux"} onClick={() => setO(!o)} aria-expanded={o} aria-label={`Mettre ${d.titre} dans mon agenda`} data-testid={`agenda-${d.cle}`}><IoCalendarOutline size={21} aria-hidden="true" />{!court && "Dans mon agenda"}</button>
    {o && <div className="plp-m" role="menu"><a role="menuitem" href={google(d)} target="_blank" rel="noopener noreferrer" onClick={() => setO(false)}>Google Agenda</a><button type="button" role="menuitem" onClick={() => { fichier(d); setO(false); }}>Un autre agenda</button></div>}</div>; }

function Grande({ d, moi, ouvrir, regler }) { const c = useCompte(d.at || 0), im = imageDe(d, 900);
  return <section className={"plp-g" + (im ? "" : " sans")} data-testid="planning-next">
    {im && <button type="button" className="plp-aff" onClick={() => ouvrir(d)} disabled={!d.it || d.cachee} aria-label={`Voir ${d.titre}`}><img src={im} alt="" /></button>}
    <div><p className="plp-q">{quandDe(d)}</p><h2 data-testid="planning-next-title">{d.titre}</h2>{d.genre === "suite" && d.suite ? <p className="plp-s">{d.suite}</p> : (d.suite || d.texte) && <p className="plp-s">{d.suite || d.texte}</p>}
      {d.at && (c.zero ? <p className="plp-now" data-testid="planning-countdown">{d.jour ? "C'est aujourd'hui" : "C'est l'heure"}</p> : <div className="plp-c" data-testid="planning-countdown" role="timer" aria-label={`${c.j} jours, ${c.h} heures, ${c.m} minutes`}>{[[c.j, c.j > 1 ? "jours" : "jour"], [c.h, "heures"], [c.m, "min"], [c.s, "sec"]].map(([n, t]) => <span key={t}><b>{n}</b><small>{t}</small></span>)}</div>)}
      {moi && d.cachee && <p className="plp-s">Toi seul vois cette date.</p>}
      <div className="plp-bs">{moi ? <button type="button" className="plp-b" onClick={() => regler(d.cachee ? { ...d, montrer: true } : d)} data-testid="planning-regler"><IoCreateOutline size={20} aria-hidden="true" />{d.cachee ? "La montrer à mon public" : d.at ? "Modifier" : "Choisir la date"}</button> : d.it && <button type="button" className="plp-b" onClick={() => ouvrir(d)}>Découvrir</button>}<Agenda d={d} /></div></div></section>; }

function Ligne({ d, moi, ouvrir, regler }) { const im = imageDe(d, 200), t = d.at && new Date(d.at), va = d.it && !d.cachee;
  return <li className={d.cachee ? "cachee" : ""} data-testid={`planning-${d.cle}`} {...(moi ? pressMenu(() => ({ title: d.titre, entries: [{ label: "Modifier", onClick: () => regler(d) }, ...(va ? [{ label: "Voir l'œuvre", onClick: () => ouvrir(d) }] : [])] })) : {})}>
    {(t || d.quand) && <span className="plp-j">{t ? <><b>{t.getDate()}</b><small>{t.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "")}</small></> : <small>{d.quand}</small>}</span>}
    <button type="button" className="plp-o" onClick={() => (va ? ouvrir(d) : moi && regler(d))} disabled={!va && !moi}><span className="plp-v" style={im ? { backgroundImage: `url("${im}")` } : undefined}>{!im && (d.titre || "?")[0]}</span><span><b>{d.titre}</b>{(d.suite || d.texte) && <em>{d.suite || d.texte}</em>}<small>{[t && !d.jour && heureDe(d.at), moi && d.cachee && "toi seul le vois"].filter(Boolean).join(", ")}</small></span></button>
    {moi ? <button type="button" className="plp-ic" onClick={() => regler(d)} aria-label={`Modifier ${d.titre}`} data-testid={`modifier-${d.cle}`}><IoCreateOutline size={21} aria-hidden="true" /></button> : <Agenda d={d} court />}</li>; }

// ce qui est passé : l'artiste seul le voit, et l'efface
function Passees({ L, relire }) { const [o, setO] = useState(false); const [sur, setSur] = useState(""); const [att, setAtt] = useState(false);
  const oter = async (k, X) => { if (sur !== k) { setSur(k); return; } setAtt(true); try { for (const d of X) await deleteRoadmap(d.e.id); toast.success(X.length > 1 ? `${X.length} dates supprimées` : "C'est supprimé"); } catch (_) { toast.error("Tout n'a pas pu être supprimé. Réessaie."); } setSur(""); setAtt(false); relire(); };
  return <section className="plp-p" data-testid="planning-passees"><button type="button" className="plp-pt" aria-expanded={o} onClick={() => setO(!o)} data-testid="passees-pli"><span>Passées <small>{L.length}</small></span><em>Toi seul les vois</em><IoChevronDown size={20} aria-hidden="true" /></button>
    {o && <><ul>{L.map((d) => <li key={d.cle}><span><b>{d.titre}</b><small>{[d.suite, new Date(d.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })].filter(Boolean).join(", ")}</small></span><button type="button" className={"plp-ic" + (sur === d.cle ? " sur" : "")} disabled={att} onClick={() => oter(d.cle, [d])} aria-label={sur === d.cle ? `Touche encore pour supprimer ${d.titre}` : `Supprimer ${d.titre}`} data-testid={`supprimer-${d.cle}`}>{sur === d.cle ? "Supprimer ?" : <IoTrashOutline size={21} aria-hidden="true" />}</button></li>)}</ul>
      {L.length > 1 && <button type="button" className={"plp-b doux" + (sur === "tout" ? " sur" : "")} disabled={att} onClick={() => oter("tout", L)} data-testid="passees-tout"><IoTrashOutline size={19} aria-hidden="true" />{att ? "Un instant…" : sur === "tout" ? `Touche encore : ${L.length} dates supprimées pour de bon` : "Tout supprimer"}</button>}</>}</section>; }

export default function Planning() {
  const nav = useNavigate(), qc = useQueryClient(); const { sfx, isAdmin } = useApp(); const [regle, setRegle] = useState(null);
  const { data: creations = [], isLoading } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() }); const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const { dates, attente } = useDates(creations, isAdmin); const relire = () => ["roadmap", "sorties", "creations", "admin-calendrier"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const { prochaine, mois, sans, passees } = useMemo(() => { const A = dates.filter((d) => d.at && !finie(d)), S = dates.filter((d) => !d.at), p = A[0] || S[0] || null, M = []; A.slice(1).forEach((d) => { const t = new Date(d.at), k = t.toLocaleDateString("fr-FR", { month: "long", ...(t.getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}) }); const g = M.find((x) => x.k === k); if (g) g.L.push(d); else M.push({ k, L: [d] }); });
    return { prochaine: p, mois: M, sans: S.filter((d) => d !== p), passees: dates.filter((d) => d.genre === "event" && d.at && finie(d)).reverse() }; }, [dates]);
  const ouvrir = (d) => { if (!d.it) return; sfx("select"); window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: d.it.id } })); }; const regler = (d) => { sfx("select"); setRegle(d); };
  const intro = settings?.planning_intro || "", mienne = intro && !/^Voici la feuille de route de la station/.test(intro); // le texte d'origine disait ce que la page montre déjà
  return <div className="plp" data-testid="planning-page"><nav><button type="button" className="plp-ic" onClick={() => { sfx("back"); if (window.history.length > 1) nav(-1); else nav("/"); }} aria-label="Retour" data-testid="planning-back"><IoArrowBack size={23} /></button><MobileMenu /></nav>
    <header><h1 data-testid="planning-title">{settings?.planning_title || "Planning des sorties"}</h1>{mienne && <p data-testid="planning-intro">{intro}</p>}{isAdmin && <button type="button" className="plp-b" onClick={() => regler("neuf")} data-testid="planning-programmer"><IoAdd size={22} aria-hidden="true" />Programmer une sortie</button>}</header>
    {(isLoading || attente) && !dates.length ? <p className="plp-vide" role="status">Un instant…</p> : prochaine ? <Grande key={prochaine.cle + prochaine.at} d={prochaine} moi={isAdmin} ouvrir={ouvrir} regler={regler} /> : <p className="plp-vide" data-testid="planning-empty">Rien d'annoncé pour l'instant.</p>}
    {mois.map((m) => <section key={m.k} className="plp-l"><h2>{m.k[0].toUpperCase() + m.k.slice(1)}</h2><ul>{m.L.map((d) => <Ligne key={d.cle} d={d} moi={isAdmin} ouvrir={ouvrir} regler={regler} />)}</ul></section>)}
    {sans.length > 0 && <section className="plp-l sans"><h2>Bientôt</h2><ul>{sans.map((d) => <Ligne key={d.cle} d={d} moi={isAdmin} ouvrir={ouvrir} regler={regler} />)}</ul></section>}
    {isAdmin && passees.length > 0 && <Passees L={passees} relire={relire} />}
    {regle && <ReglerSortie d={regle === "neuf" ? null : regle} creations={creations} onClose={() => setRegle(null)} versPage={(d) => versAtelier(nav, { cid: d.it.id, sec: d.genre === "suite" ? "content" : "publish" })} />}
  </div>;
}
