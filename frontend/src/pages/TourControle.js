import { useEffect, useMemo, useRef, useState } from "react";
import { jouerEntree } from "@/lib/entree";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoArrowBack, IoPeopleOutline, IoLibraryOutline, IoFlagOutline, IoShieldHalfOutline, IoBanOutline, IoMailOutline, IoServerOutline, IoListOutline, IoGridOutline, IoTrashOutline, IoSparklesOutline, IoRibbonOutline, IoConstructOutline } from "react-icons/io5";
import { useApp } from "@/context/AppContext";
import { getTour, getTourComptes, getNuke, askNuke, cancelNuke } from "@/lib/api";
import { ReportsAdmin } from "@/components/PrivacyTools";
import { BackupBox } from "@/pages/Settings";
import SecuriteView from "@/components/atelier/SecuriteView";
import { Journal, useDoubleCle } from "@/components/atelier/SecuriteOutils";
import Dialogue from "@/components/equipe/Dialogue";
import { SAYURI_TOUR } from "@/data/equipe/sayuri";
import TourEquipe from "@/pages/TourEquipe";
import TourLicences from "@/pages/TourLicences";
import TourFonctionnement from "@/pages/TourFonctionnement";
import "@/pages/tour.css";

// La tour de contrôle : diriger toute la Station d'un seul endroit (comptes, modération, sécurité, données).
// La Station de l'artiste, elle, reste un lieu de création : la gestion de la plateforme se fait ici.
const ONGLETS = [
  { k: "vue", t: "Vue d'ensemble", I: IoGridOutline }, { k: "sentinelle", t: "Sentinelle", I: IoShieldHalfOutline },
  { k: "comptes", t: "Comptes", I: IoPeopleOutline }, { k: "moderation", t: "Modération", I: IoFlagOutline },
  { k: "equipe", t: "Équipe", I: IoSparklesOutline }, { k: "licences", t: "Licences", I: IoRibbonOutline }, { k: "fonctionnement", t: "Fonctionnement", I: IoConstructOutline }, { k: "donnees", t: "Données", I: IoServerOutline }, { k: "journal", t: "Journal", I: IoListOutline },
];
const when = (x) => (x ? new Date(x).toLocaleString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "");

function Vue({ d, go }) {
  const tiles = [
    { I: IoPeopleOutline, n: d?.comptes, t: "comptes", s: d ? `+${d.comptes_7j} cette semaine` : "", go: "comptes" },
    { I: IoLibraryOutline, n: d?.oeuvres, t: "œuvres", s: "dans la Station" },
    { I: IoMailOutline, n: d?.abonnes_news, t: "abonnés", s: "à la newsletter" },
    { I: IoFlagOutline, n: d?.signalements, t: "signalements", s: "à traiter", warn: d?.signalements > 0, go: "moderation" },
    { I: IoShieldHalfOutline, n: d?.suspects, t: "suspectes", s: "visites à examiner", warn: d?.suspects > 0, go: "sentinelle" },
    { I: IoBanOutline, n: d?.bloques, t: "bloquées", s: "sur ta décision", go: "sentinelle" },
  ];
  return (<>
    {d?.nuke && <div className="tc-alert"><IoTrashOutline /><span><b>Suppression totale programmée</b> le {when(d.nuke.at)}. Tu peux encore l'annuler, dans Données.</span><button onClick={() => go("donnees")}>Voir</button></div>}
    <div className="tc-tiles">{tiles.map(({ I, n, t, s, warn, go: g }) => (
      <button key={t} className={"tc-tile" + (warn ? " warn" : "")} onClick={g ? () => go(g) : undefined} disabled={!g}><I size={20} /><b>{n ?? "…"}</b><span>{t}</span><small>{s}</small></button>))}</div>
    <h2 className="tc-h">Dernières actions</h2>
    <ul className="tc-last">{(d?.journal || []).map((x, i) => <li key={x.id || i}><span>{when(x.at)}</span><b>{x.kind === "action" ? `${x.method} ${String(x.path || "").replace(/^\/api\//, "")}` : x.kind.replace(/_/g, " ")}</b></li>)}
      {d && !(d.journal || []).length && <li><b>Rien encore.</b></li>}</ul>
  </>);
}

function Comptes() {
  const [q, setQ] = useState(""); const [skip, setSkip] = useState(0);
  const { data } = useQuery({ queryKey: ["tour-comptes", q, skip], queryFn: () => getTourComptes(q, skip), keepPreviousData: true });
  const rows = data?.comptes || [];
  return (<>
    <input className="tc-search" value={q} onChange={(e) => { setQ(e.target.value); setSkip(0); }} placeholder="Chercher un nom ou un e-mail…" />
    <p className="tc-muted">{data ? `${data.total} compte${data.total > 1 ? "s" : ""}` : "…"}</p>
    <div className="tc-table">{rows.map((u) => (
      <div key={u.id} className="tc-row"><b>{u.name || "—"}</b><span>{u.email}</span>
        <small>{when(u.created_at)}</small>
        <i>{u.is_admin && <em className="adm">admin</em>}{u.totp_on && <em>double clé</em>}{u.mineur && <em className="min">mineur</em>}{u.email_verified === false && <em>e-mail non vérifié</em>}</i></div>))}</div>
    {data && data.total > 50 && <div className="tc-pages"><button disabled={!skip} onClick={() => setSkip(Math.max(0, skip - 50))}>‹ Précédents</button><button disabled={skip + 50 >= data.total} onClick={() => setSkip(skip + 50)}>Suivants ›</button></div>}
  </>);
}

function Donnees() {
  const { data, refetch } = useQuery({ queryKey: ["nuke"], queryFn: getNuke });
  const [open, setOpen] = useState(false); const [name, setName] = useState(""); const [phrase, setPhrase] = useState(""); const [code, setCode] = useState("");
  const { data: dc } = useDoubleCle();
  const n = data?.nuke;
  return (<>
    <h2 className="tc-h">Télécharger toute la Station</h2>
    <div className="tc-card"><BackupBox /></div>
    <h2 className="tc-h danger">Tout supprimer</h2>
    <div className="tc-card danger">
      {n ? (<>
        <p><b>Suppression programmée le {when(n.at)}.</b> D'ici là, rien n'a bougé : tu peux annuler à tout moment. Ensuite, le contenu de la Station sera effacé (œuvres, journal, Atelier, Salon, réglages). Les comptes, les preuves d'achat que la loi impose de garder et le journal de sécurité restent.</p>
        <button className="tc-btn" onClick={async () => { await cancelNuke(); toast.success("Suppression annulée : la Station reste telle quelle"); refetch(); }} data-testid="nuke-cancel">Annuler la suppression</button></>)
      : !open ? (<>
        <p>Effacer tout le contenu de la Station. Rien ne disparaît tout de suite : il y a un délai de grâce de {data?.grace_days ?? 7} jours, pendant lequel tu peux changer d'avis. Télécharge la Station avant.</p>
        <button className="tc-btn danger" onClick={() => setOpen(true)} data-testid="nuke-open">Je veux tout supprimer…</button></>)
      : (<form onSubmit={async (e) => { e.preventDefault(); try { await askNuke(name, phrase, code); toast.success("Suppression programmée. Tu peux encore l'annuler."); setOpen(false); refetch(); } catch (x) { toast.error(x?.response?.data?.detail || "Refusé"); } }}>
        <p>1. Tape le nom de ta Station : <b>{data?.station}</b></p>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={data?.station} data-testid="nuke-name" />
        <p>2. Tape <b>SUPPRIMER TOUT</b></p>
        <input value={phrase} onChange={(e) => setPhrase(e.target.value)} placeholder="SUPPRIMER TOUT" data-testid="nuke-phrase" />
        {dc?.on && <><p>3. Le code de ta double clé</p><input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" placeholder="123456" /></>}
        <div className="tc-acts"><button type="button" className="tc-btn" onClick={() => setOpen(false)}>Non, je garde tout</button><button className="tc-btn danger" disabled={!name || phrase.trim().toUpperCase() !== "SUPPRIMER TOUT"}>Programmer la suppression</button></div>
      </form>)}
      <p className="tc-muted">Les fichiers lourds (vidéos, musiques importées) restent sur le stockage après la suppression : ils se retirent depuis le service de stockage.</p>
    </div>
  </>);
}

export default function TourControle() {
  const { realAdmin } = useApp(); const nav = useNavigate();
  const [tab, setTab] = useState("vue");
  const { data } = useQuery({ queryKey: ["tour"], queryFn: getTour, enabled: !!realAdmin, refetchInterval: 60000 });
  // l'entrée : la même matérialisation que le Nexus Shop. La tour fait partie de la Station ; le voile s'ouvre quand elle est prête derrière.
  // comme le Nexus Shop : la tour prend tout l'écran (le décor et le menu de la Station s'effacent), avec ses polices à elle
  const { enterMediaMode, exitMediaMode } = useApp();
  useEffect(() => {
    if (!realAdmin) return undefined;
    enterMediaMode?.();
    let l = document.getElementById("tc-fonts"); if (!l) { l = document.createElement("link"); l.id = "tc-fonts"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Michroma&family=Lexend:wght@300;400;500;600&family=JetBrains+Mono:wght@500;700&display=swap"; document.head.appendChild(l); }
    return () => exitMediaMode?.();
  }, [realAdmin]); // eslint-disable-line react-hooks/exhaustive-deps
  const pret = useRef(null);
  useEffect(() => {
    if (!realAdmin) return undefined;
    const wait = new Promise((r) => { pret.current = r; }); const t = setTimeout(() => pret.current?.(), 2600);
    try { if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) jouerEntree("futur", { title: "Tour de contrôle", sub: "Sécurité · Comptes · Équipe", wait }); } catch (_) { /* on entre sans cinématique */ }
    return () => clearTimeout(t);
  }, [realAdmin]);
  useEffect(() => { if (data) setTimeout(() => pret.current?.(), 300); }, [data]);
  const ctx = useMemo(() => ({ nb: data?.oeuvres || 0, h: new Date().getHours(), comptes: data?.comptes || 0, sem: data?.comptes_7j || 0, sig: data?.signalements || 0, sus: data?.suspects || 0, nuke: !!data?.nuke }), [data]);
  if (!realAdmin) return <main className="tc tc-closed"><p>La tour de contrôle est réservée à l'administration de la Station.</p><button className="tc-btn" onClick={() => nav("/")}>Revenir à la Station</button></main>;
  return (
    <main className="tc" data-testid="tour-controle">
      <header className="tc-top">
        <button className="tc-back" onClick={() => nav(-1)} aria-label="Retour"><IoArrowBack /></button>
        <div><h1>Tour<i>/</i>de contrôle</h1><p className="tc-eyebrow">{String(data?.station || "Station Nexus").toUpperCase()} · <b>SALLE DE COMMANDE</b> · SAYURI TESLA</p></div>
      </header>
      <nav className="tc-tabs" role="tablist">{ONGLETS.map(({ k, t, I }, n) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)} data-testid={`tc-tab-${k}`}><i>{String(n + 1).padStart(2, "0")}</i><I size={16} />{t}</button>)}</nav>
      <div className="tc-body">
        {tab === "vue" && <div className="tc-split"><div><Vue d={data} go={setTab} /></div><aside className="tc-say"><Dialogue who="sayuri" script={SAYURI_TOUR} ctx={ctx} place="tour" creator inline onAction={(a) => setTab(a)} testid="tc-sayuri" key={data ? "ok" : "w"} /></aside></div>}
        {tab === "sentinelle" && <SecuriteView />}
        {tab === "comptes" && <Comptes />}
        {tab === "moderation" && <div className="tc-card"><ReportsAdmin /></div>}
        {tab === "donnees" && <Donnees />}
        {tab === "journal" && <Journal />}
        {tab === "equipe" && <TourEquipe />}
        {tab === "licences" && <TourLicences />}
        {tab === "fonctionnement" && <TourFonctionnement />}
      </div>
    </main>
  );
}
