import { useEffect, useMemo, useRef, useState } from "react";
import { jouerEntree } from "@/lib/entree";
import { nxActif } from "@/lib/nx";
import CoeurNX from "@/components/nx/CoeurNX";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoChatbubblesOutline, IoCompassOutline, IoChevronForward, IoMegaphoneOutline, IoMapOutline, IoFlashOutline, IoArrowBack, IoPeopleOutline, IoFlagOutline, IoShieldHalfOutline, IoServerOutline, IoListOutline, IoGridOutline, IoCheckboxOutline, IoWalletOutline, IoTrashOutline, IoSparklesOutline, IoRibbonOutline, IoConstructOutline } from "react-icons/io5";
import { useApp } from "@/context/AppContext";
import { api, getTour, getTourComptes, getTourStockage, getNuke, askNuke, cancelNuke } from "@/lib/api";
import { ReportsAdmin } from "@/components/PrivacyTools";
import { BackupBox } from "@/pages/Settings";
import SecuriteView from "@/components/atelier/SecuriteView";
import { Journal, useDoubleCle } from "@/components/atelier/SecuriteOutils";
import Dialogue from "@/components/equipe/Dialogue";
import { SAYURI_TOUR } from "@/data/equipe/sayuri";
import TourEquipe from "@/pages/TourEquipe";
import TourLicences from "@/pages/TourLicences";
import TourFonctionnement from "@/pages/TourFonctionnement";
import TourARemplir, { useResteARemplir } from "@/pages/TourARemplir";
import Visage from "@/components/equipe/Visage";
import Compte from "@/components/tour/Compte";
import { DepotDA } from "@/components/tour/MarqueDA";
import TourFinances from "@/pages/TourFinances";
import TourProblemes from "@/pages/TourProblemes";
import TourNouveautes from "@/pages/TourNouveautes";
import TourVision from "@/pages/TourVision";
import TourQuetes, { Cinematiques } from "@/pages/TourQuetes";
import { DirectionArtistique } from "@/pages/TourVision";
import TourEvenements from "@/pages/TourEvenements";
import TourVerifications from "@/pages/TourVerifications";
import Demarrage from "@/components/settings/Demarrage";
import "@/pages/tour.css";
import CHANGELOG from "@/data/changelog.json";

// Apparence : les six couleurs du Nexus Shop et de la Marketplace. Le choix est partagé (clé nx-app) : changé ici, il change là-bas aussi.
const PALS = [["rouge", "Rouge", false], ["rouge", "Rouge", true], ["mono", "Noir & blanc", false], ["mono", "Blanc & noir", true], ["bleu", "Bleu", false], ["bleu", "Bleu", true]];
const TC = [["#0a0a0a", "#f1ebe0", "#e2453a"], ["#f1ebe0", "#0e0e0e", "#d42b1e"], ["#0a0a0a", "#f1ebe0", "#f1ebe0"], ["#f1ebe0", "#0e0e0e", "#0e0e0e"], ["#0a0a0a", "#f1ebe0", "#3b6fe0"], ["#f1ebe0", "#0e0e0e", "#1856a8"]];
const lireApp = () => { try { return { pal: "rouge", clair: false, ...JSON.parse(localStorage.getItem("nx-app") || "{}") }; } catch (_) { return { pal: "rouge", clair: false }; } };
function Apparence({ app, setApp }) {
  const [open, setOpen] = useState(false);
  const boite = useRef(null);
  // 18 déc. (grand test) : le menu Apparence se ferme avec Échap, en cliquant ailleurs, ou en changeant d'onglet (il restait ouvert par-dessus)
  useEffect(() => { if (!open) return undefined; const k = (e) => { if (e.key === "Escape") setOpen(false); }; const d = (e) => { if (boite.current && !boite.current.contains(e.target)) setOpen(false); };
    window.addEventListener("keydown", k); document.addEventListener("pointerdown", d, true); return () => { window.removeEventListener("keydown", k); document.removeEventListener("pointerdown", d, true); }; }, [open]);
  const cur = PALS.findIndex((p) => p[0] === app.pal && p[2] === !!app.clair);
  const choisir = (i) => { const n = { ...lireApp(), pal: PALS[i][0], clair: PALS[i][2] }; try { localStorage.setItem("nx-app", JSON.stringify(n)); } catch (_) { /* rien */ } setApp(n); };
  return (
    <div className="tc-app" ref={boite}>
      <button className="tc-appb" onClick={() => setOpen((o) => !o)} aria-expanded={open} data-testid="tc-app"><span /><b>Apparence</b></button>
      {open && <div className="tc-appp" role="dialog" aria-label="Apparence de la tour">
        <h4>Couleurs</h4>
        <div className="tc-apc">{PALS.map((p, i) => <button key={i} className={i === cur ? "on" : ""} onClick={() => choisir(i)} title={`${p[1]} ${p[2] ? "clair" : "sombre"}`} data-testid={`tc-pal-${i}`}><span style={{ background: TC[i][0] }}><i style={{ background: TC[i][1] }} /><i style={{ background: TC[i][2] }} /></span><small>{p[1]}<br />{p[2] ? "clair" : "sombre"}</small></button>)}</div>
        <p>Les mêmes couleurs que le Nexus Shop et la Marketplace : ton choix vaut pour les trois.</p>
      </div>}
    </div>
  );
}

// La tour de contrôle : diriger toute la Station d'un seul endroit (comptes, modération, sécurité, données).
// La Station de l'artiste, elle, reste un lieu de création : la gestion de la plateforme se fait ici.
const ONGLETS = [
  { k: "vue", t: "Vue d'ensemble", I: IoGridOutline }, { k: "remplir", t: "À remplir", I: IoCheckboxOutline }, { k: "finances", t: "Finances", I: IoWalletOutline }, { k: "nouveautes", t: "Nouveautés", I: IoFlashOutline }, { k: "vision", t: "Vision", I: IoCompassOutline }, { k: "sentinelle", t: "Sentinelle", I: IoShieldHalfOutline },
  { k: "comptes", t: "Comptes", I: IoPeopleOutline }, { k: "problemes", t: "Problèmes", I: IoChatbubblesOutline }, { k: "moderation", t: "Modération", I: IoFlagOutline },
  { k: "equipe", t: "Équipe", I: IoSparklesOutline }, { k: "quetes", t: "Quêtes", I: IoMapOutline }, { k: "une", t: "Une du Nexus", I: IoMegaphoneOutline }, { k: "licences", t: "Licences", I: IoRibbonOutline }, { k: "dev", t: "Dev", I: IoConstructOutline }, { k: "donnees", t: "Données", I: IoServerOutline }, { k: "journal", t: "Journal", I: IoListOutline },
];
// six espaces au lieu de seize onglets ; chaque espace a ses pages (onglets du dessous)
const GROUPES = [
  { k: "accueil", t: "Accueil", I: IoGridOutline, p: ["vue", "remplir"] },
  { k: "gens", t: "Communauté", I: IoPeopleOutline, p: ["comptes", "problemes", "moderation", "une"] },
  { k: "argent", t: "Argent", I: IoWalletOutline, p: ["finances", "licences"] },
  { k: "histoire", t: "Équipe", I: IoSparklesOutline, p: ["equipe", "quetes", "cine"] },
  { k: "projet", t: "Projet", I: IoCompassOutline, p: ["vision", "da", "demarrage", "carte", "nouveautes", "dev"] },
  { k: "securite", t: "Sécurité", I: IoShieldHalfOutline, p: ["sentinelle", "verifs", "code", "donnees", "journal"] },
];
const NOMS = { ...Object.fromEntries(ONGLETS.map((o) => [o.k, o.t])), verifs: "Vérifications", vue: "Accueil", code: "Code de la tour", da: "Direction artistique", carte: "Carte", cine: "Cinématiques", demarrage: "Démarrage" };

const groupeDe = (k) => GROUPES.find((g) => g.p.includes(k)) || GROUPES[0];

// le code de la tour : ses chiffres ne sont jamais gardés, seulement leur empreinte (salée), dans la config de l'Atelier (admin seul)
function CodeTour() {
  const [a, setA] = useState(""); const [b, setB] = useState(""); const [busy, setBusy] = useState(false);
  const ok = /^\d{4,8}$/.test(a) && a === b;
  const enregistrer = async () => {
    setBusy(true);
    try { const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("nexus-tour:" + a)); const h = [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
      await api.put("/atelier/config", { tour_code: h }); try { localStorage.setItem("nx-tour-h", h); } catch (_) { /* rien */ } window.dispatchEvent(new Event("nx-tour-h")); setA(""); setB(""); toast.success("Nouveau code enregistré"); }
    catch (_) { toast.error("Le code n'a pas pu être changé"); }
    setBusy(false);
  };
  return (
    <div className="tc-card tc-code" data-testid="tc-code">
      <p><b>Le code qui ouvre la tour</b>, partout dans la Station : tape-le au clavier, ou fais un appui long en haut de l'écran sur téléphone.</p>
      <label>Nouveau code<input inputMode="numeric" autoComplete="off" maxLength={8} value={a} onChange={(e) => setA(e.target.value.replace(/\D/g, ""))} placeholder="4 à 8 chiffres" /></label>
      <label>Encore une fois<input inputMode="numeric" autoComplete="off" maxLength={8} value={b} onChange={(e) => setB(e.target.value.replace(/\D/g, ""))} /></label>
      <div className="tc-acts"><button className="tc-btn pri" disabled={!ok || busy} onClick={enregistrer}>Changer le code</button></div>
    </div>
  );
}

const when = (x) => (x ? new Date(x).toLocaleString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "");

// L'accueil de la tour : Sayuri dit ce qu'il y a à faire (chaque point s'ouvre d'un geste), puis la carte de la Station.
// Les chiffres tiennent sur une ligne ; le détail est dans chaque page.
function Accueil({ d, go, ctx }) {
  const { data: f } = useQuery({ queryKey: ["tour-finances", new Date().getFullYear()], queryFn: () => api.get("/admin/finances").then((r) => r.data), retry: 0 });
  const r = useResteARemplir();
  const [parler, setParler] = useState(false);
  const fAlerte = f && (f.seuils.some((s) => s.etat !== "ok") || f.scenario_tva.etat !== "ok");
  const pl = (n, a, b) => `${n} ${n > 1 ? b : a}`;
  // Sayuri propose les nouveautés de la dernière version, jusqu'à ce que tu sois passé les voir
  const nouv = (() => { try { if (localStorage.getItem("nx-tour-vu") === CHANGELOG.version) return 0; } catch (_) { /* rien */ } return (CHANGELOG.patches?.[0]?.groups?.Nouveau || []).length; })();
  const todo = [
    d?.nuke && { I: IoTrashOutline, t: "Une suppression totale est programmée", s: `le ${when(d.nuke.at)} · tu peux l'annuler`, go: "donnees", urg: true },
    d?.problemes > 0 && { I: IoChatbubblesOutline, t: pl(d.problemes, "personne a un problème", "personnes ont un problème"), s: "Dit à Mina", go: "problemes", urg: true },
    d?.signalements > 0 && { I: IoFlagOutline, t: pl(d.signalements, "signalement à traiter", "signalements à traiter"), s: "Modération", go: "moderation", urg: true },
    d?.suspects > 0 && { I: IoShieldHalfOutline, t: pl(d.suspects, "visite suspecte", "visites suspectes"), s: "à examiner avec moi", go: "sentinelle", urg: true },
    fAlerte && { I: IoWalletOutline, t: "Un seuil de revenus approche", s: "Finances", go: "finances", urg: true },
    r.prochain && { I: IoCheckboxOutline, t: r.prochain.t, s: `À remplir · encore ${r.reste} sur ${r.total}`, go: "remplir" },
    nouv > 0 && { I: IoFlashOutline, t: `Version ${CHANGELOG.version} : du neuf à essayer`, s: "Chacune a son bouton « Essayer » : elle t'emmène pile au bon endroit", go: "nouveautes" },
  ].filter(Boolean);
  const urg = todo.filter((x) => x.urg).length;
  const phrase = d?.nuke ? "Avant tout le reste : la suppression totale. Je préfère qu'on la regarde ensemble."
    : urg ? (urg > 1 ? `${urg} choses demandent ton attention. Je les ai mises dans l'ordre.` : "Une chose demande ton attention. Le reste peut attendre.")
    : nouv && todo.length === 1 ? "Rien d'urgent. Rei a livré une nouvelle version : je te montre ce qui a changé ?"
    : todo.length ? (nouv ? "Rien d'urgent. Il y a du neuf à essayer, et l'ouverture à préparer, un point après l'autre." : "Rien d'urgent. Il reste à préparer l'ouverture, un point après l'autre.")
    : "Rien d'urgent, rien en retard. La carte est à jour.";
  const chiffres = [
    [f ? <><Compte v={Math.round(f.total / 100)} /> €</> : "…", "revenus", "finances"],
    [d?.comptes ?? "…", "comptes", "comptes"],
    [d?.oeuvres ?? "…", "œuvres", null],
    [d?.abonnes_news ?? "…", "abonnés", null],
    [d?.bloques ?? "…", "bloquées", "sentinelle"],
  ];
  return (
    <div className="tb" data-testid="tour-accueil">
      <section className="tb-brief">
        <button type="button" className="tb-face" onClick={() => setParler(!parler)} aria-expanded={parler} aria-label="Parler à Sayuri" data-testid="tb-sayuri">
          <Visage who="sayuri" expr={d?.nuke ? "inquiete" : urg ? "serieuse" : "neutre"} />
        </button>
        <div className="tb-dit">
          <small>SAYURI TESLA · SENTINELLE</small>
          <p>{d ? phrase : "J'allume les écrans…"}</p>
          <ol className="tb-todo">
            {todo.map((x, i) => (
              <li key={x.t} style={{ "--i": i }}><button type="button" className={x.urg ? "urg" : ""} onClick={() => go(x.go)} data-testid={`tb-todo-${x.go}`}>
                <x.I size={20} /><span><b>{x.t}</b><small>{x.s}</small></span><IoChevronForward size={18} />
              </button></li>))}
            <li style={{ "--i": todo.length }}><DepotDA compact /></li>
          </ol>
        </div>
      </section>
      {parler && <div className="tb-parler"><Dialogue who="sayuri" script={SAYURI_TOUR} ctx={ctx} place="tour" creator inline onAction={(a) => go(a)} testid="tc-sayuri" /></div>}
      <div className="tb-chiffres">{chiffres.map(([n, t, g]) => (
        <button key={t} type="button" disabled={!g} onClick={g ? () => go(g) : undefined}><b>{typeof n === "number" ? <Compte v={n} /> : n}</b><span>{t}</span></button>))}</div>
      <section className="tb-carte">
        <header><h2 className="tc-h">La carte</h2><button type="button" className="tc-btn" onClick={() => go("carte")}>Plein écran</button></header>
        <CarteTour plan />
      </section>
    </div>
  );
}

// la carte prend sa vraie hauteur : une seule barre de défilement, celle de la page
function CarteTour({ plan }) {
  const fr = useRef(null); const [h, setH] = useState(0);
  useEffect(() => { const f = (e) => { if (e.source === fr.current?.contentWindow && e.origin === window.location.origin && e.data?.nxCarte) setH(Math.min(6000, e.data.nxCarte)); }; window.addEventListener("message", f); return () => window.removeEventListener("message", f); }, []);
  return <div className="tc-carte"><iframe ref={fr} title="Carte de la Station" scrolling="no" style={h ? { height: h } : undefined} src={`${process.env.PUBLIC_URL || ""}/modules/carte/index.html?mode=atelier&dans=tour${plan ? "&plan=1" : ""}`} allow="fullscreen" /></div>;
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

const mo = (o) => (o >= 2 ** 30 ? (o / 2 ** 30).toFixed(1).replace(".", ",") + " Go" : o >= 2 ** 20 ? Math.round(o / 2 ** 20) + " Mo" : Math.max(1, Math.round(o / 1024)) + " Ko");
// Ce que la Station pèse vraiment : la base pour fixer les quotas
function Stockage() {
  const { data: s } = useQuery({ queryKey: ["tour-stockage"], queryFn: getTourStockage });
  if (!s) return <div className="tc-card"><p className="tc-muted">Pesée de la Station…</p></div>;
  const max = Math.max(...s.lignes.map((l) => l.octets), 1);
  return (<div className="tc-card tc-stock">
    <p className="tc-stock-tot"><b>{mo(s.total)}</b> en tout{s.fichiers ? <> · dont {mo(s.fichiers)} de fichiers lourds</> : null}</p>
    <div className="tc-stock-f">{s.formules.map((f) => <span key={f.nom} className={s.total <= f.octets ? "ok" : "non"}><i style={{ width: Math.min(100, (s.total / f.octets) * 100) + "%" }} /><b>{f.nom}</b> {mo(f.octets)}</span>)}</div>
    <ul className="tc-stock-l">{s.lignes.map((l) => <li key={l.cle}><span>{l.nom}</span><i style={{ width: (l.octets / max) * 100 + "%" }} /><b>{mo(l.octets)}</b></li>)}</ul>
    {s.videos_sans_taille > 0 && <p className="tc-muted">{s.videos_sans_taille} vidéo{s.videos_sans_taille > 1 ? "s" : ""} envoyée{s.videos_sans_taille > 1 ? "s" : ""} avant la pesée : leur poids n'est pas compté. Les nouvelles le seront.</p>}
  </div>);
}

function Donnees() {
  const { data, refetch } = useQuery({ queryKey: ["nuke"], queryFn: getNuke });
  const [open, setOpen] = useState(false); const [name, setName] = useState(""); const [phrase, setPhrase] = useState(""); const [code, setCode] = useState("");
  const { data: dc } = useDoubleCle();
  const n = data?.nuke;
  return (<>
    <h2 className="tc-h">Ce que pèse la Station</h2>
    <Stockage />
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
  const [tab, setTab] = useState(() => { try { const o = new URLSearchParams(window.location.search).get("onglet"); return NOMS[o] ? o : (sessionStorage.getItem("nx-tour-onglet") || "vue"); } catch (_) { return "vue"; } });
  useEffect(() => { try { sessionStorage.removeItem("nx-tour-onglet"); } catch (_) { /* rien */ } }, []);
  const [app, setApp] = useState(lireApp);
  const { data } = useQuery({ queryKey: ["tour"], queryFn: getTour, enabled: !!realAdmin, refetchInterval: 60000 });
  // l'entrée : la même matérialisation que le Nexus Shop. La tour fait partie de la Station ; le voile s'ouvre quand elle est prête derrière.
  // comme le Nexus Shop : la tour prend tout l'écran (le décor et le menu de la Station s'effacent), avec ses polices à elle
  const { enterMediaMode, exitMediaMode } = useApp();
  useEffect(() => { document.body.classList.add("nx-tour-open"); return () => { document.body.classList.remove("nx-tour-open"); delete document.body.dataset.tcPal; delete document.body.dataset.tcClair; }; }, []);
  // les couleurs de la tour valent aussi pour ce qui est posé sur la page (bulles de l'Équipe, quête accomplie, carte)
  useEffect(() => { document.body.dataset.tcPal = app.pal || "rouge"; document.body.dataset.tcClair = app.clair ? "1" : "0"; }, [app]);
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
    // retour d'un essai de nouveauté : on entre directement, sans la cinématique
    let direct = false; try { direct = sessionStorage.getItem("nx-tour-direct") === "1"; sessionStorage.removeItem("nx-tour-direct"); } catch (_) { /* rien */ }
    // 18 déc. (grand test) : la cinématique d'entrée ne se joue qu'une fois par séance ; les allers-retours suivants entrent tout de suite
    let deja = false; try { deja = sessionStorage.getItem("nx-tour-entree") === "1"; sessionStorage.setItem("nx-tour-entree", "1"); } catch (_) { /* rien */ }
    try { if (!direct && !deja && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) jouerEntree("futur", { title: "Tour de contrôle", sub: "Sécurité · Comptes · Équipe", wait }); } catch (_) { /* on entre sans cinématique */ }
    return () => clearTimeout(t);
  }, [realAdmin]);
  useEffect(() => { if (data) setTimeout(() => pret.current?.(), 300); }, [data]);
  const ctx = useMemo(() => ({ nb: data?.oeuvres || 0, h: new Date().getHours(), comptes: data?.comptes || 0, sem: data?.comptes_7j || 0, sig: data?.signalements || 0, sus: data?.suspects || 0, nuke: !!data?.nuke }), [data]);
  if (!realAdmin) return <main className="tc tc-closed"><p>La tour de contrôle est réservée à l'administration de la Station.</p><button className="tc-btn" onClick={() => nav("/")}>Revenir à la Station</button></main>;
  return (
    <main className={`tc pal-${app.pal || "rouge"}${app.clair ? " clair" : ""}`} data-testid="tour-controle">
      <header className="tc-top">
        <button className="tc-back" onClick={() => nav(-1)} aria-label="Retour"><IoArrowBack /></button>
        <div><h1>Tour<i>/</i>de contrôle</h1><p className="tc-eyebrow">{String(data?.station || "Station Nexus").toUpperCase()} · <b>SALLE DE COMMANDE</b> · SAYURI TESLA</p></div>
        <Apparence app={app} setApp={setApp} />
      </header>
      <nav className="tc-tabs tc-groupes" role="tablist">{GROUPES.map(({ k, t, I, p }, n) => <button key={k} role="tab" aria-selected={groupeDe(tab).k === k} className={groupeDe(tab).k === k ? "on" : ""} onClick={() => setTab(p[0])} data-testid={`tc-g-${k}`}><i>{String(n + 1).padStart(2, "0")}</i><I size={16} /><span>{t}</span></button>)}</nav>
      {groupeDe(tab).p.length > 1 && <nav className="nx-seg tc-sous" role="tablist">{groupeDe(tab).p.map((k) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)} data-testid={`tc-tab-${k}`}>{NOMS[k]}</button>)}</nav>}
      <div className="tc-body" key={tab}>
        {tab === "vue" && nxActif() && <CoeurNX d={data} />}
        {tab === "vue" && <Accueil d={data} go={setTab} ctx={ctx} />}
        {tab === "remplir" && <TourARemplir go={setTab} />}
        {tab === "finances" && <TourFinances />}
        {tab === "sentinelle" && <SecuriteView />}
        {tab === "verifs" && <TourVerifications />}
        {tab === "comptes" && <Comptes />}
        {tab === "problemes" && <TourProblemes />}
        {tab === "moderation" && <div className="tc-card"><ReportsAdmin /></div>}
        {tab === "donnees" && <Donnees />}
        {tab === "journal" && <Journal />}
        {tab === "equipe" && <TourEquipe />}
        {tab === "licences" && <TourLicences />}
        {tab === "dev" && <TourFonctionnement />}
        {tab === "nouveautes" && <TourNouveautes go={setTab} />}
        {tab === "vision" && <TourVision />}
        {tab === "quetes" && <TourQuetes go={setTab} />}
        {tab === "une" && <TourEvenements />}
        {tab === "code" && <CodeTour />}
        {tab === "da" && <DirectionArtistique />}
        {tab === "demarrage" && <div className="tc-dem" data-testid="tour-demarrage"><p className="tc-dem-sub">Le démarrage général de Station Nexus. Chaque créateur choisit l'entrée de sa Station et de son Atelier dans les Réglages de l'Atelier.</p><Demarrage part="nexus" /></div>}
        {tab === "cine" && <Cinematiques />}
        {tab === "carte" && <CarteTour />}
      </div>
    </main>
  );
}
