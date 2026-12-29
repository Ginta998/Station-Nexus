// Le planning public (refait le 28 déc. 2026, Brichel : « la page planning est vraiment moche et je ne peux rien supprimer »).
// 29 déc. (« si j'ai dix sorties, comment on fait ? ») : le calendrier en haut, la prochaine et son compte à rebours, puis toutes les suivantes en liste serrée. L'artiste règle et supprime ici même ; ce qui est passé ne se montre qu'à lui, replié.
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoArrowBack, IoCalendarOutline, IoCheckmark, IoChevronBack, IoChevronDown, IoChevronForward, IoCreateOutline, IoNotificationsOutline, IoTrashOutline } from "react-icons/io5";
import { deleteRoadmap, getCreation, getSettings, listCategories, listCreations } from "@/lib/api";
import { finie, useDates } from "@/lib/sorties";
import { enablePush, getNotifPref, isSubscribed, pushSupported } from "@/lib/push";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import MobileMenu from "@/components/MobileMenu";
import ReglerSortie from "@/components/nexus/ReglerSortie";
import { imageDe, quandDe, useCompte } from "@/components/nexus/ProchaineSortie";
import { heureDe } from "@/components/atelier/nexusos/oeuvres";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { versManuscrit } from "@/lib/versAtelier";
import "@/components/nexus/planning.css";

const OeuvreFiche = lazy(() => import("@/components/OeuvreFiche"));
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

const Maj = (t) => t[0].toUpperCase() + t.slice(1); const cleJour = (d) => jr(d instanceof Date ? d : new Date(d));
// le calendrier : chaque sortie est à son jour, avec son affiche. L'artiste touche un jour vide pour y programmer.
function Calendrier({ dates, mois, setMois, choisi, choisir, neuf }) {
  const par = useMemo(() => { const m = {}; dates.forEach((d) => { if (d.at) (m[cleJour(d.at)] ||= []).push(d); }); return m; }, [dates]); const y = mois.getFullYear(), k = mois.getMonth(), vide = (new Date(y, k, 1).getDay() + 6) % 7, n = new Date(y, k + 1, 0).getDate(), auj = cleJour(new Date());
  const apres = dates.filter((d) => d.at && new Date(d.at) >= new Date(y, k + 1, 1)).length; const va = (q) => { setMois(new Date(y, k + q, 1)); choisir(""); };
  return <section className="plc" data-testid="planning-calendrier"><header><h2>{Maj(mois.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }))}</h2><button type="button" className="plp-ic" onClick={() => va(-1)} aria-label="Le mois d'avant"><IoChevronBack size={24} /></button><button type="button" className="plp-ic" onClick={() => va(1)} aria-label={apres ? `Le mois d'après, ${apres} à venir` : "Le mois d'après"} data-testid="mois-apres"><IoChevronForward size={24} /></button></header>
    <div className="plc-s" aria-hidden="true">{["L", "M", "M", "J", "V", "S", "D"].map((l, i) => <span key={i}>{l}</span>)}</div>
    <div className="plc-g">{Array.from({ length: vide }, (_, i) => <i key={"v" + i} />)}{Array.from({ length: n }, (_, i) => { const D = new Date(y, k, i + 1), c = cleJour(D), L = par[c] || [], im = L[0] && imageDe(L[0], 240), passe = c < auj, dire = D.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
      return <button type="button" key={c} className={[L.length && "a", c === auj && "auj", passe && "passe", choisi === c && "ici"].filter(Boolean).join(" ")} disabled={!L.length && (!neuf || passe)} style={im ? { backgroundImage: `url("${im}")` } : undefined} aria-label={L.length ? `${dire} : ${L.map((d) => d.titre).join(", ")}` : `Programmer le ${dire}`} aria-pressed={choisi === c} onClick={() => (L.length ? choisir(choisi === c ? "" : c) : neuf(D))} data-testid={`jour-${c}`}><b>{i + 1}</b>{L.length > 0 && !im && <em>{L[0].titre}</em>}{L.length > 1 && <small>+{L.length - 1}</small>}</button>; })}</div></section>; }

const dans = (d) => { const n = Math.round((new Date(d.at).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5); return n <= 0 ? "Aujourd'hui" : n === 1 ? "Demain" : `Dans ${n} jours`; };
// une sortie en grand : son affiche emplit le fond, puis ses mots et son compte à rebours
function Grande({ d, moi, ouvrir, regler, prevenir, titre }) { const c = useCompte(d.at || 0), im = imageDe(d, 900), mot = d.texte || d.suite;
  return <section className={"plx" + (im ? "" : " sans")} data-testid="planning-next" aria-label={titre}>{im && <span className="plx-f" aria-hidden="true" style={{ backgroundImage: `url("${im}")` }} />}
    {im && <button type="button" className="plp-aff" onClick={() => ouvrir(d)} disabled={!d.it || d.cachee} aria-label={`Voir ${d.titre}`}><img src={im} alt="" /></button>}
    <div className="plx-t"><p className="plp-q">{Maj(quandDe(d))}</p><h2 data-testid="planning-next-title">{d.titre}</h2>{d.genre === "suite" && d.suite && <p className="plx-u">{d.suite}</p>}{mot && mot !== (d.genre === "suite" && d.suite) && <p className="plp-s" data-testid="planning-mot">{mot}</p>}{moi && d.cachee && <p className="plp-s seul">Toi seul vois cette sortie.</p>}{d.deja && <p className="plp-s seul" data-testid="planning-deja">Attention, elle est déjà ouverte à ton public.</p>}
      {d.at && (c.zero ? <p className="plp-now" data-testid="planning-countdown">{d.jour ? "C'est aujourd'hui" : "C'est l'heure"}</p> : <div className="plp-c" data-testid="planning-countdown" role="timer" aria-label={`${c.j} jours, ${c.h} heures, ${c.m} minutes`}>{[[c.j, c.j > 1 ? "jours" : "jour"], [c.h, "heures"], [c.m, "min"], [c.s, "sec"]].map(([n, t]) => <span key={t}><b key={n}>{n}</b><small>{t}</small></span>)}</div>)}
      <div className="plp-bs">{moi ? <button type="button" className="plp-b" onClick={() => regler(d.cachee ? { ...d, montrer: true } : d)} data-testid="planning-regler"><IoCreateOutline size={20} aria-hidden="true" />{d.deja ? "Ouvrir sa page" : d.cachee ? "La montrer à mon public" : d.at ? "Modifier" : "Choisir la date"}</button> : <button type="button" className="plp-b" onClick={prevenir.fait ? undefined : prevenir.faire} disabled={prevenir.fait || prevenir.att} data-testid="planning-prevenir">{prevenir.fait ? <><IoCheckmark size={21} aria-hidden="true" />Tu seras prévenu</> : <><IoNotificationsOutline size={21} aria-hidden="true" />{prevenir.att ? "Un instant…" : "Préviens-moi"}</>}</button>}<Agenda d={d} /></div></div></section>; }

function Ligne({ d, moi, ouvrir, regler, n }) { const im = imageDe(d, 300), t = d.at && new Date(d.at), va = d.it && !d.cachee, mot = d.texte || d.suite;
  return <li className={d.cachee ? "cachee" : ""} style={{ "--n": Math.min(n, 8) }} data-testid={`planning-${d.cle}`} {...(moi ? pressMenu(() => ({ title: d.titre, entries: [{ label: "Modifier", onClick: () => regler(d) }, ...(va ? [{ label: "Voir l'œuvre", onClick: () => ouvrir(d) }] : [])] })) : {})}>
    <button type="button" className="plp-o" onClick={() => (va ? ouvrir(d) : moi && regler(d))} disabled={!va && !moi}><span className="plp-v" style={im ? { backgroundImage: `url("${im}")` } : undefined}>{!im && (d.titre || "?")[0]}</span><span>{(t || d.quand) && <small>{[t ? Maj(t.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })) : d.quand, t && !d.jour && heureDe(d.at)].filter(Boolean).join(", ")}</small>}<b>{d.titre}</b>{mot && <em>{mot}</em>}{t && <u>{dans(d)}</u>}{moi && d.cachee && <i>Toi seul la vois</i>}{d.deja && <i>Déjà ouverte à ton public</i>}</span></button>
    {moi ? <button type="button" className="plp-ic" onClick={() => regler(d)} aria-label={`Modifier ${d.titre}`} data-testid={`modifier-${d.cle}`}><IoCreateOutline size={21} aria-hidden="true" /></button> : <Agenda d={d} court />}</li>; }

// un visiteur demande à être prévenu : les notifications de son appareil, comme dans ses réglages
function usePrevenir() { const { user, openAuth } = useAuth(); const [fait, setFait] = useState(false), [att, setAtt] = useState(false);
  useEffect(() => { let v = true; if (user && getNotifPref() === "all") isSubscribed().then((x) => v && setFait(!!x)).catch(() => {}); return () => { v = false; }; }, [user]);
  const faire = async () => { if (!pushSupported()) { toast("Ce navigateur ne reçoit pas les notifications", { description: "Sur iPhone, ajoute d'abord la Station à ton écran d'accueil. Sinon, mets la date dans ton agenda." }); return; } if (!user) { openAuth(); return; }
    setAtt(true); try { await enablePush("all"); setFait(true); toast.success("Tu seras prévenu des prochaines sorties"); } catch (e) { toast.error(e.message === "denied" ? "Les notifications sont bloquées. Autorise-les dans les réglages de ton navigateur." : "Les notifications ne s'activent pas ici. Mets la date dans ton agenda."); } setAtt(false); };
  return { fait, att, faire }; }

// ce qui est passé : l'artiste seul le voit, et l'efface
function Passees({ L, relire }) { const [o, setO] = useState(false); const [sur, setSur] = useState(""); const [att, setAtt] = useState(false);
  const oter = async (k, X) => { if (sur !== k) { setSur(k); return; } setAtt(true); try { for (const d of X) await deleteRoadmap(d.e.id); toast.success(X.length > 1 ? `${X.length} dates supprimées` : "C'est supprimé"); } catch (_) { toast.error("Tout n'a pas pu être supprimé. Réessaie."); } setSur(""); setAtt(false); relire(); };
  return <section className="plp-p" data-testid="planning-passees"><button type="button" className="plp-pt" aria-expanded={o} onClick={() => setO(!o)} data-testid="passees-pli"><span>Passées <small>{L.length}</small></span><em>Toi seul les vois</em><IoChevronDown size={20} aria-hidden="true" /></button>
    {o && <><ul>{L.map((d) => <li key={d.cle}><span><b>{d.titre}</b><small>{[d.suite, new Date(d.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })].filter(Boolean).join(", ")}</small></span><button type="button" className={"plp-ic" + (sur === d.cle ? " sur" : "")} disabled={att} onClick={() => oter(d.cle, [d])} aria-label={sur === d.cle ? `Touche encore pour supprimer ${d.titre}` : `Supprimer ${d.titre}`} data-testid={`supprimer-${d.cle}`}>{sur === d.cle ? "Supprimer ?" : <IoTrashOutline size={21} aria-hidden="true" />}</button></li>)}</ul>
      {L.length > 1 && <button type="button" className={"plp-b doux" + (sur === "tout" ? " sur" : "")} disabled={att} onClick={() => oter("tout", L)} data-testid="passees-tout"><IoTrashOutline size={19} aria-hidden="true" />{att ? "Un instant…" : sur === "tout" ? `Touche encore : ${L.length} dates supprimées pour de bon` : "Tout supprimer"}</button>}</>}</section>; }

export default function Planning() {
  const nav = useNavigate(), qc = useQueryClient(); const { sfx, isAdmin } = useApp(); const [regle, setRegle] = useState(null); const [mois, setMois] = useState(null); const [j, setJ] = useState(""); const prevenir = usePrevenir(); const [fiche, setFiche] = useState(null); const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories, enabled: !!isAdmin });
  const { data: creations = [], isLoading } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations(), refetchOnMount: "always" }); const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const { dates, attente } = useDates(creations, isAdmin); const relire = () => ["roadmap", "sorties", "creations", "admin-calendrier"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const { L, sans, passees } = useMemo(() => ({ L: dates.filter((d) => d.at && !finie(d)), sans: dates.filter((d) => !d.at), passees: dates.filter((d) => d.genre === "event" && d.at && finie(d)).reverse() }), [dates]);
  const prochaine = L[0] || null, M = mois || (prochaine ? new Date(new Date(prochaine.at).getFullYear(), new Date(prochaine.at).getMonth(), 1) : new Date(new Date().getFullYear(), new Date().getMonth(), 1)), duJour = j ? dates.filter((d) => d.at && cleJour(d.at) === j) : null;
  const ouvrir = (d) => { if (!d.it) return; sfx("select"); window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: d.it.id } })); }; const versPage = (d) => { setRegle(null); getCreation(d.it.id).then((c) => setFiche({ c, sec: d.genre === "suite" ? "content" : "date" })).catch(() => toast.error("Sa page ne s'ouvre pas. Réessaie.")); }; const regler = (d) => { sfx("select"); if (d.page) versPage(d); else setRegle(d); };
  const intro = settings?.planning_intro || "", mienne = intro && !/^Voici la feuille de route de la station/.test(intro); // le texte d'origine disait ce que la page montre déjà
  const liste = (X) => <ul>{X.map((d, n) => <Ligne key={d.cle} n={n} d={d} moi={isAdmin} ouvrir={ouvrir} regler={regler} />)}</ul>;
  return <div className="plp" data-testid="planning-page"><nav><button type="button" className="plp-ic" onClick={() => { sfx("back"); if (window.history.length > 1) nav(-1); else nav("/"); }} aria-label="Retour" data-testid="planning-back"><IoArrowBack size={23} /></button><MobileMenu /></nav>
    <header><div><h1 data-testid="planning-title">{settings?.planning_title || "Planning des sorties"}</h1>{mienne && <p data-testid="planning-intro">{intro}</p>}</div>{isAdmin && <button type="button" className="plp-b" onClick={() => regler("neuf")} data-testid="planning-programmer"><IoAdd size={22} aria-hidden="true" />Programmer une sortie</button>}</header>
    <div className="plp-2"><Calendrier dates={dates} mois={M} setMois={setMois} choisi={j} choisir={setJ} neuf={isAdmin ? (D) => { sfx("select"); setRegle({ neuf: true, le: D }); } : null} />
    <div className="plp-d" key={j}>{(isLoading || attente) && !dates.length ? <p className="plp-vide" role="status">Un instant…</p> : duJour?.length ? <>{duJour.map((d) => <Grande key={d.cle + d.at} d={d} moi={isAdmin} ouvrir={ouvrir} regler={regler} prevenir={prevenir} titre="Ce jour-là" />)}</>
      : prochaine ? <Grande key={prochaine.cle + prochaine.at} d={prochaine} moi={isAdmin} ouvrir={ouvrir} regler={regler} prevenir={prevenir} titre="La prochaine sortie" /> : <p className="plp-vide" data-testid="planning-empty">Aucune date pour l'instant.</p>}</div></div>
    {L.length > 1 && <section className="plp-l suite"><h2>Ensuite <small>{L.length - 1}</small></h2>{liste(L.slice(1))}</section>}
    {sans.length > 0 && <section className="plp-l suite"><h2>Sans date précise</h2>{liste(sans)}</section>}
    {isAdmin && passees.length > 0 && <Passees L={passees} relire={relire} />}
    {regle && <ReglerSortie d={regle === "neuf" || regle.neuf ? null : regle} le={regle.le} creations={creations} onClose={() => setRegle(null)} versPage={versPage} />}
    {fiche && <Suspense fallback={null}><OeuvreFiche key={fiche.c.id} initial={fiche.c} sec={fiche.sec} categories={cats} onClose={() => { setFiche(null); relire(); }} onSaved={relire} nav={nav} onManuscrit={(id) => { setFiche(null); versManuscrit(nav, id); }} /></Suspense>}
  </div>;
}
