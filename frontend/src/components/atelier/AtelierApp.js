import { setModules } from "@/lib/modulesEtat";
import { useEffect, useRef, useState } from "react";
import { IoClose, IoSettingsOutline, IoExitOutline, IoSearch, IoExpandOutline, IoContractOutline } from "react-icons/io5";
import { LiveBunny } from "@/components/StationLogo";
import { NxIcon, useAtelierIconPack } from "@/lib/icons";
import { useApp } from "@/context/AppContext";
import { isPortrait } from "@/lib/portraits";
import { useAtelier } from "@/lib/atelier";
import ProfileDialog from "@/components/ProfileDialog";
import { useAtelierTheme } from "@/lib/atTheme";
import { SoundBtn, ThemeBtn } from "@/components/StationMenu";
import QuartierView from "@/components/atelier/QuartierView";
import ManuscritView from "@/components/atelier/Manuscrit";
import SecuriteView from "@/components/atelier/SecuriteView";
import UniverseView from "@/components/atelier/UniverseView";
import UniversesHub from "@/components/atelier/UniversesHub";
import TemplatesPage from "@/components/atelier/TemplatesPage";
import ItemsGrid from "@/components/atelier/ItemsGrid";
import CockpitView from "@/components/atelier/CockpitView";
import AtelierSettings from "@/components/atelier/AtelierSettings";
import ItemEditor from "@/components/atelier/ItemEditor";
import UniverseForm from "@/components/atelier/UniverseForm";
import CommandPalette from "@/components/atelier/CommandPalette";
import DropDialog from "@/components/atelier/DropDialog";
import { Player } from "@/components/atelier/AppScreens";
import "@/components/atelier/mobile.css";
import { BureauView, SalonView } from "@/components/atelier/BureauSalon";
import CinemaView from "@/components/atelier/CinemaView";
import { GroupTabs, useAtelierMenu, entryLabel, entrySub, EntryIcon, pageOf, pageMenu, PAGES, pageLabel } from "@/components/atelier/groups";
import MenuEditor from "@/components/atelier/MenuEditor";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { faceUrl } from "@/data/equipe";
import EquipeAtelier from "@/components/equipe/EquipeAtelier";
import FileViewer from "@/components/atelier/FileViewer";
import { ContextMenuHost, itemDrop } from "@/components/atelier/ContextMenu";
import { dropToUniverse } from "@/components/atelier/itemActions";
import { ShortcutBar, runShortcut } from "@/components/atelier/Shortcuts";
import BunnyBrains from "@/components/atelier/BunnyBrains";
import BunnyPanel from "@/components/atelier/BunnyPanel";
import FocusView from "@/components/atelier/FocusView";
import RadioView, { useRadio, RadioEngine, RadioBar, RadioMini } from "@/components/atelier/Radio";
import { CreationsHome, Rapatriement, NouvelleCreation } from "@/components/atelier/Creations";
import { ControleStation } from "@/components/atelier/Controle";
import OeuvreForm from "@/components/atelier/OeuvreForm";
import { navModeDe } from "@/components/atelier/Coques";
import { NavHome, NavPageRail, NavLauncher, isNav, useRailStyle } from "@/components/atelier/navs/Navs";
import { PanneauRapide, CoteACote, useGlisse, useArbre, poser, appliGeste, APP_MIME } from "@/components/atelier/navs/Volets";
import { useCoque } from "@/components/atelier/Coques";
// la page Vision est sortie de l'Atelier : elle vit dans la tour de contrôle, avec les documents du projet
function VisionDemenage() {
  const go = () => { try { sessionStorage.setItem("nx-tour-onglet", "vision"); } catch (_) { /* rien */ } window.dispatchEvent(new CustomEvent("nx-go-tour")); };
  return (<section className="at-view"><header className="at-head"><p className="at-eyebrow mono">// VISION</p><h1>La Vision est dans la tour</h1><p className="at-sub">La Boussole, les pistes et tous les documents du projet (vision, récit, outils) sont maintenant réunis dans la tour de contrôle. Les pistes s'ouvrent toujours ici, dans l'éditeur.</p></header>
    <button className="at-btn" onClick={go} data-testid="vision-vers-tour">Ouvrir la tour de contrôle › Vision</button></section>);
}
// la page Dev a déménagé dans la tour de contrôle (les paramètres ultimes) : un panneau y renvoie
function DevDemenage() {
  const go = () => { try { sessionStorage.setItem("nx-tour-onglet", "dev"); } catch (_) { /* rien */ } window.dispatchEvent(new CustomEvent("nx-go-tour")); };
  return (<section className="at-view"><header className="at-head"><p className="at-eyebrow mono">// DEV</p><h1>La page Dev a déménagé</h1><p className="at-sub">Fonctionnement, patch notes, backlog et carte sont maintenant dans la tour de contrôle, avec Rei pour expliquer. La tour, ce sont les paramètres ultimes de la Station.</p></header>
    <button className="at-btn" onClick={go} data-testid="dev-vers-tour">Ouvrir la tour de contrôle › Dev</button></section>);
}
import MobileLauncher from "@/components/atelier/MobileLauncher";
import { useLabFx } from "@/components/atelier/labFx";
import { TextSizeButton } from "@/components/TextSizeButton";
import { LabDialogHost } from "@/components/atelier/LabDialog";
import Alexandrie from "@/components/atelier/Alexandrie";
import ArcadeView from "@/components/atelier/ArcadeView";
import JournalView from "@/components/atelier/JournalView";
import CarnetView from "@/components/atelier/CarnetView";
import ModuleArrival from "@/components/atelier/ModuleArrival";
import ModuleFrame, { MODULE_PAGES, ArtefactEnPause, useEtatArtefacts } from "@/components/atelier/ModuleFrame";
import { ESSAI_PAGES } from "@/lib/essai/boot";
import NewsletterView from "@/components/atelier/NewsletterView";
import StatsView from "@/components/atelier/StatsView";
import PublishView from "@/components/atelier/PublishView";
import NetworkView from "@/components/atelier/NetworkView";
import { PublishHost, oeuvreOfCreation, oeuvreFromCreation, goStation } from "@/components/atelier/StationLink";
import { getCreation } from "@/lib/api";

// le volet de côté : l'Atelier se charge dans une petite fenêtre (?cote=page), qui se comporte comme un écran étroit
const COTE = (() => { try { return new URLSearchParams(window.location.search).get("cote") || ""; } catch (_) { return ""; } })();
if (COTE) { try { document.documentElement.classList.add("nx-en-cote"); } catch (_) { /* rien */ } }
const Dock = ({ icon, label, sub, on, onClick, testid, color, kanji, badge, drop, menu, geste }) => (
  <button className={"at-dock-b" + (on ? " on" : "")} onClick={onClick} data-testid={testid} title={label} {...(drop ? itemDrop(drop) : {})} {...(menu ? pressMenu(menu) : {})} {...(geste || {})}>
    <span className="ic" style={color ? { color } : undefined}>{kanji ? <b>{kanji}</b> : icon}</span>
    <span className="tx"><span className="lb">{label}{badge > 0 && <span className="bd">{badge}</span>}</span>{sub && <span className="sb mono">// {sub}</span>}</span>
  </button>
);
const soundBtn = { borderColor: "var(--line)", borderRadius: "10px", color: "var(--text-primary)", background: "transparent" };

function FsBtn() {
  const fp = useAtelierIconPack();
  const [fs, setFs] = useState(typeof document !== "undefined" && !!document.fullscreenElement);
  useEffect(() => { const h = () => setFs(!!document.fullscreenElement); document.addEventListener("fullscreenchange", h); return () => document.removeEventListener("fullscreenchange", h); }, []);
  const toggle = () => { try { if (document.fullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen)?.call(document); else { const el = document.documentElement; (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el); } } catch (_) {} };
  return <button className="at-icon at-fs at-fsb" onClick={toggle} title={fs ? "Quitter le plein écran" : "Plein écran"} data-testid="atelier-fullscreen">{fs ? <NxIcon pack={fp || undefined} name="reduire" size={18}><IoContractOutline size={17} /></NxIcon> : <NxIcon pack={fp || undefined} name="plein" size={18}><IoExpandOutline size={17} /></NxIcon>}</button>;
}

function ShipClock() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);
  return <span className="at-shipclock mono" data-testid="atelier-shipclock">{t.toLocaleTimeString("fr-FR")} · AN {t.getFullYear() + 2000}</span>;
}

export default function AtelierApp({ onLeave }) {
  // un module essayé depuis Tour › Nouveautés : visible même s'il n'est pas encore installé
  const [essaiModule] = useState(() => { try { return sessionStorage.getItem("nx-at-essai") || ""; } catch (_) { return ""; } });
  const [profileOpen, setProfileOpen] = useState(false);
  const { sfx, profile } = useApp();
  const at = useAtelier();
  useAtelierTheme(at.config?.at_theme);
  const atPack = useAtelierIconPack();
  // une page demandée depuis ailleurs (ex. Sayuri, dans les Paramètres : « ta page Sécurité »)
  const [view, setView] = useState(() => { if (window.__NX_ESSAI && ESSAI_PAGES[window.__NX_ESSAI]) return { name: ESSAI_PAGES[window.__NX_ESSAI] };
    if (COTE) return { name: COTE }; // l'Atelier ouvert dans le volet de côté : une seule appli, en version réduite
    // un rechargement pendant que la page d'une œuvre était ouverte dans l'Atelier : on la rouvre, au même écran
    try { const r = JSON.parse(sessionStorage.getItem("nx-fiche") || "null"); if (r?.at && r.cid) { sessionStorage.removeItem("nx-fiche"); sessionStorage.setItem("nx-fiche-reprise", JSON.stringify(r)); return { name: "creations", fiche: r.cid }; } } catch (_) { /* rien */ }
    try { const v = sessionStorage.getItem("nx-at-view"); const ms = sessionStorage.getItem("nx-at-ms"); if (v) return ms && v === "manuscrit" ? { name: v, id: ms } : { name: v }; } catch (_) { /* rien */ } return { name: "home" }; });
  // un artefact mis en maintenance (ou indisponible) par l'admin, dans le Nexus Shop : sa page montre Rei et le mot de l'admin, rien d'autre
  const etatsArt = useEtatArtefacts(); const pauseP = (PAGES[view.name]?.module && etatsArt[PAGES[view.name].module]) || null; const vn = pauseP ? "@pause" : view.name;
  // la vue demandée (et le module en essai) restent lisibles le temps de l'entrée : l'Atelier peut se monter deux fois
  useEffect(() => { const t = setTimeout(() => { try { sessionStorage.removeItem("nx-at-view"); sessionStorage.removeItem("nx-at-essai"); sessionStorage.removeItem("nx-at-ms"); } catch (_) { /* rien */ } }, 6000); return () => clearTimeout(t); }, []);
  const [editing, setEditing] = useState(null);
  // une piste ouverte depuis la tour › Vision : l'éditeur s'ouvre dès que les fiches sont là
  useEffect(() => { let id = null; try { id = sessionStorage.getItem("nx-at-edit"); } catch (_) { /* rien */ }
    if (id && at.items?.some((i) => i.id === id)) { try { sessionStorage.removeItem("nx-at-edit"); } catch (_) { /* rien */ } setEditing(id); } }, [at.items]); // eslint-disable-line react-hooks/exhaustive-deps
  const [viewing, setViewing] = useState(null);
  const [uForm, setUForm] = useState(null);
  const [oForm, setOForm] = useState(null);
  const [palette, setPalette] = useState(false);
  const [drop, setDrop] = useState(null);
  const [screen, setScreen] = useState(null);
  const [bunny, setBunny] = useState(false);
  useEffect(() => { if (at.config) setModules(at.config.modules || []); }, [at.config]); // pour les quêtes d'artefacts d'Élise
  // la tour (Nouveautés) peut ouvrir la bulle de Rei pour jouer un event
  useEffect(() => { const f = () => { setBunny(false); setTimeout(() => setBunny(true), 60); }; window.addEventListener("nx-eq-ouvrir-rei", f);
    let t = 0; try { if (sessionStorage.getItem("nx-ouvrir-rei") === "1") { sessionStorage.removeItem("nx-ouvrir-rei"); t = setTimeout(f, 4500); } } catch (_) { /* rien */ }
    return () => clearTimeout(t) || window.removeEventListener("nx-eq-ouvrir-rei", f); }, []);
  const [bnMode, setBnMode] = useState(() => localStorage.getItem("nexus-bunny-m") || "bar");
  const [scrolling, setScrolling] = useState(false);
  useEffect(() => { const on = () => setBnMode(localStorage.getItem("nexus-bunny-m") || "bar"); window.addEventListener("nexus-bunny-m", on); return () => window.removeEventListener("nexus-bunny-m", on); }, []);
  useEffect(() => {
    if (bnMode !== "hide") return;
    let t; const on = () => { setScrolling(true); clearTimeout(t); t = setTimeout(() => setScrolling(false), 900); };
    document.addEventListener("scroll", on, { capture: true, passive: true }); return () => document.removeEventListener("scroll", on, { capture: true });
  }, [bnMode]);
  const [brains, setBrains] = useState(false);
  const [ia, setIa] = useState(false); // le terminal de Rei (l'IA de l'Atelier, ex-Bunny)
  const [focusMode, setFocusMode] = useState(() => window.location.hash === "#focus");
  const radio = useRadio(at);
  const [radioMini, setRadioMini] = useState(() => { try { return localStorage.getItem("nx-radio-mini") === "1"; } catch { return false; } });
  const setRadioSmall = (v) => { setRadioMini(v); sfx?.("select"); try { localStorage.setItem("nx-radio-mini", v ? "1" : "0"); } catch {} };
  useEffect(() => { if (screen || focusMode) radio.pause(); }, [screen, focusMode]); // eslint-disable-line
  // Un jeu de l'Arcade démarre : fondu de la radio (et reprise à la sortie si elle jouait)
  const radioR = useRef(radio); radioR.current = radio; const ducked = useRef(false);
  useEffect(() => { const h = (e) => { if (e.detail?.on) ducked.current = radioR.current.duck() || ducked.current; else if (ducked.current) { ducked.current = false; radioR.current.unduck(); } }; window.addEventListener("nx-game", h); return () => window.removeEventListener("nx-game", h); }, []);
  const [dockOpen, setDockOpen] = useState(() => { try { return localStorage.getItem("nexus-dock") !== "0"; } catch (_) { return true; } });
  const toggleDock = () => setDockOpen((o) => { const n = !o; try { localStorage.setItem("nexus-dock", n ? "1" : "0"); } catch (_) {} return n; });
  const [menuOpen, setMenuOpen] = useState(false);
  // la façon de naviguer (Réglages › Navigation) : Cristal, le Hub (téléphone) ou le Classique
  const [navMode, setNavMode] = useState(() => { try { return navModeDe(localStorage.getItem("nexus-nav-mode")); } catch (_) { return "hub"; } });
  useEffect(() => { const on = () => setNavMode(navModeDe(localStorage.getItem("nexus-nav-mode"))); window.addEventListener("nexus-nav-mode", on); return () => window.removeEventListener("nexus-nav-mode", on); }, []);
  const [petit, setPetit] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width:760px)").matches);
  useEffect(() => { const m = window.matchMedia("(max-width:760px)"); const f = () => setPetit(m.matches); m.addEventListener?.("change", f); return () => m.removeEventListener?.("change", f); }, []);
  useEffect(() => { const f = (e) => { if (e.detail === "rei") setBunny(true); }; window.addEventListener("nx-parler", f); return () => window.removeEventListener("nx-parler", f); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const navHub = navMode === "hub"; const lay = isNav(navMode); const railSt = useRailStyle();
  // navigation classique : le menu de gauche peut aussi être le nouveau (icônes seules, icônes et noms), si tu le choisis
  const railNeuf = !lay && !navHub && !petit && ["icones", "noms"].includes(railSt);
  const setMode = (k) => { try { localStorage.setItem("nexus-nav-mode", k); } catch (_) { /* rien */ } setNavMode(k); window.dispatchEvent(new Event("nexus-nav-mode")); };
  const launch = (s) => { sfx("select"); setScreen(s); };
  const setMini = (s) => setScreen(s && { ...s, mini: true });
  const [dragging, setDragging] = useState(false);
  const pick = useRef(null);
  const pickDefaults = useRef({});
  const go = (v) => { sfx("nav"); window.dispatchEvent(new Event("nx-pt")); setView(v); setPalette(false); setMenuOpen(false); window.history.pushState({ ...window.history.state, atView: v }, ""); };
  // Bouton retour (téléphone / navigateur) : revient à l'écran précédent de l'Atelier au lieu de quitter
  useEffect(() => {
    const on = (e) => { setMenuOpen(false); setView(e.state?.atView || { name: "home" }); };
    window.addEventListener("popstate", on); return () => window.removeEventListener("popstate", on);
  }, []);
  const open = (id, kind) => { sfx("select"); setPalette(false); const x = at.items.find((i) => i.id === id);
    if (x?.fields?.manuscrit) return go({ name: "manuscrit", id }); // un manuscrit s'ouvre dans le Manuscrit, avec ses pages et ses versions
    if ((kind || x?.kind) === "file") setViewing(id); else setEditing(id); };
  const inbox = at.items.filter((i) => !i.universe_id && !i.fields?.template && !i.fields?.alexandrie && !i.fields?.vision);
  const pinned = at.universes.filter((u) => u.pinned);
  const cur = view.name === "universe" ? at.universes.find((u) => u.id === view.id) : null;
  const importDocs = (defaults = {}) => { pickDefaults.current = defaults; pick.current?.click(); };
  // arrivée depuis la station (« Ouvrir dans l'atelier ») : l'œuvre de la création, créée et reliée si elle n'existe pas encore
  useEffect(() => {
    if (!at.data) return;
    let cid = "", tab = ""; try { cid = sessionStorage.getItem("nx-at-open") || ""; tab = sessionStorage.getItem("nx-at-tab") || ""; sessionStorage.removeItem("nx-at-open"); sessionStorage.removeItem("nx-at-tab"); } catch (_) {}
    if (!cid) return;
    (async () => {
      let o = oeuvreOfCreation(at, cid);
      if (!o) { try { const c = await getCreation(cid); o = await oeuvreFromCreation(at, c, at.universes.find((u) => (u.creation_ids || []).includes(cid))?.id || null, true); } catch (_) { return; } }
      setView({ name: "oeuvre", id: o.id, tab: tab || "creer" });
    })();
  }, [!!at.data]); // eslint-disable-line react-hooks/exhaustive-deps
  const ctx = { at, go, open, launch, mini: (s) => setMini(s), editUniverse: setUForm, editOeuvre: setOForm, importDocs, openBrains: () => setBrains(true) };
  const navD = useCoque(ctx); // les données des navigations (œuvres, fiches récentes, tâches, favoris)

  useEffect(() => {
    let depth = 0;
    const has = (e) => [...(e.dataTransfer?.types || [])].some((t) => t === "Files" || t === "text/uri-list");
    const enter = (e) => { if (editing || viewing || !has(e)) return; depth++; setDragging(true); };
    const leave = () => { depth = Math.max(0, depth - 1); if (!depth) setDragging(false); };
    const over = (e) => { if (!editing && has(e)) e.preventDefault(); };
    const dropIt = (e) => {
      if (editing) return;
      e.preventDefault(); depth = 0; setDragging(false);
      const files = [...(e.dataTransfer?.files || [])];
      const text = e.dataTransfer?.getData("text/uri-list") || e.dataTransfer?.getData("text/plain") || "";
      if (files.length || /^https?:/i.test(text)) setDrop({ files, text: files.length ? "" : text, defaults: view.name === "universe" ? { universe_id: view.id } : {} });
    };
    window.addEventListener("dragenter", enter); window.addEventListener("dragleave", leave); window.addEventListener("dragover", over); window.addEventListener("drop", dropIt);
    return () => { window.removeEventListener("dragenter", enter); window.removeEventListener("dragleave", leave); window.removeEventListener("dragover", over); window.removeEventListener("drop", dropIt); };
  }, [editing, viewing, view]);

  useEffect(() => { if (view.name === "universe" && !cur) setView({ name: "universes" }); }, [cur, view.name]);
  useEffect(() => {
    const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); } };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, []);
  // Le menu de l'Atelier (Réglages › Organiser le menu) : des espaces d'une ou plusieurs pages
  const [menu, saveMenu] = useAtelierMenu(at);
  const [menuEd, setMenuEd] = useState(null);
  useEffect(() => { const h = (e) => setMenuEd(e.detail || {}); window.addEventListener("nx-menu-edit", h); return () => window.removeEventListener("nx-menu-edit", h); }, []);
  const menuFor = (p) => pageMenu({ at, menu, save: saveMenu, p, openEditor: setMenuEd });
  const openPage = (p) => (p === "@focus" ? (sfx("select"), setFocusMode(true)) : p === "@bunny" ? (sfx("select"), setBunny((b) => !b)) : p === "@shop" ? (sfx("select"), goStation("/shop")) : go({ name: p }));
  const dockOf = (e) => { const p = e.pages[0]; const here = pageOf(view.name); return (
    <Dock key={e.id} icon={p === "@bunny" && e.pages.length === 1 && !e.icon && !menu.icons?.["@bunny"] ? <img className="eq-mini sm" src={faceUrl("rei", "sourire")} alt="" draggable="false" /> : <EntryIcon e={e} menu={menu} pack={atPack || undefined} />} label={entryLabel(e)} sub={entrySub(e)}
      badge={(e.pages.includes("inbox") ? inbox.length : 0) + (e.pages.includes("tasks") ? at.tasks.filter((t) => !t.done).length : 0)}
      on={(e.pages.includes("@focus") && focusMode) || (e.pages.includes("@bunny") && bunny) || (!focusMode && e.pages.includes(here))}
      onClick={() => openPage(p)} testid={`atelier-nav-${p.replace("@", "")}`} drop={e.pages.includes("universes") || e.pages.includes("inbox") ? dropToUniverse(at, null) : undefined} {...(p.startsWith("@") || p === "home" ? { menu: menuFor(p) } : { geste: appliGeste(p, () => menuFor(p)().entries) })} />); };
  const crumb = { home: "PONT DE COMMANDEMENT", universes: "NEXUS DRIVE", templates: "BIBLIOTHÈQUE", inbox: "INBOX", tasks: "COCKPIT", settings: "RÉGLAGES", bureau: "BUREAU NUMÉRIQUE", salon: "SALON", cinema: "CINÉMA", radio: "RADIO NEXUS", alexandrie: "ALEXANDRIE", arcade: "NEXUS ARCADE", oeuvre: "ŒUVRE", carnet: "CARNETS", devlog: "DEV & PATCH NOTES", securite: "SÉCURITÉ" }[view.name] || (cur?.name || "").toUpperCase();

  useLabFx(view.name + (view.id || ""), sfx);

  // une page de l'Atelier, pour le grand panneau ou pour le volet de côté (version réduite)
  // le volet de côté : une appli en version réduite, à droite, pendant que tu restes sur ta page
  // clic droit : le panneau rapide de l'artefact ; glisser : le côte à côte (3 au plus)
  const [cote, setCote] = useState(null);
  useEffect(() => { const f = (e) => { const d = e.detail; const p = typeof d === "string" ? d : d?.p; if (!p) return setCote(null); if (p === "@shop" || p === "@focus" || p === "@bunny" || p === "home") return; sfx("select"); setCote({ name: p, opts: typeof d === "object" ? d.opts : null }); }; window.addEventListener("nx-cote", f); return () => window.removeEventListener("nx-cote", f); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [arbre, setArbre] = useArbre(); const glisse = useGlisse();
  const coteOk = !COTE && !petit;
  const mettreCote = (p, z = "droite") => { if (lay && vn === "home") return openPage(p); const n = JSON.stringify(arbre).split('"t":"f"').length - 1; if (n >= 3 || JSON.stringify(arbre).includes(`"k":"${p}"`)) return; sfx("select"); setArbre(poser(arbre, "main", z, p)); };
  const pageDe = (view, vn, ctx) => { const cur = view.name === "universe" ? at.universes.find((u) => u.id === view.id) : null; return (<>
          {vn === "universes" && <UniversesHub {...ctx} />}
          {vn === "templates" && <TemplatesPage {...ctx} />}
          {vn === "universe" && cur && <UniverseView {...ctx} universe={cur} />}
          {(vn === "oeuvre" || vn === "creations") && <CreationsHome {...ctx} rap={view.rap} fiche={view.fiche || ""} ouvre={view.ouvre || (vn === "oeuvre" ? view.id : "")} sec={view.sec || ({ creer: "content", publier: "publish", forger: "objet", vitrine: "id" })[view.tab] || ""} />}
          {vn === "rapatriement" && <Rapatriement {...ctx} />}
          {vn === "controle" && <ControleStation {...ctx} />}
          {vn === "nouvelle" && <NouvelleCreation {...ctx} />}
          {vn === "inbox" && (
            <section className="at-view">
              <header className="at-head"><p className="at-eyebrow mono">// IDÉES EN VRAC</p><h1>Inbox</h1><p className="at-sub">Tout ce que tu notes sans univers atterrit ici. Range-le quand tu veux.</p></header>
              <ItemsGrid {...ctx} items={inbox} newDefaults={{ universe_id: null }} empty="Rien en attente — l'esprit est clair." />
            </section>
          )}
          {vn === "tasks" && <CockpitView {...ctx} />}
          {vn === "vision" && <VisionDemenage />}
          {vn === "settings" && <AtelierSettings {...ctx} />}
          {vn === "bureau" && <BureauView {...ctx} launch={launch} />}
          {vn === "salon" && <SalonView {...ctx} launch={launch} mini={(s) => setMini(s)} />}
          {vn === "cinema" && <CinemaView {...ctx} launch={launch} sub={view.sub} rec={view.rec} />}
          {vn === "radio" && <RadioView radio={radio} at={at} />}
          {vn === "alexandrie" && <Alexandrie {...ctx} radio={radio} room={view.room} book={view.book} />}
          {vn === "arcade" && <ArcadeView at={at} start={view.play ? { id: view.play, resume: view.resume, t: view.t } : null} />}
          {vn === "newsletter" && <NewsletterView />}
          {vn === "stats" && <StatsView />}
          {vn === "journal" && <JournalView key={view.edit || "j"} initialEdit={view.edit ?? null} />}
          {vn === "manuscrit" && <ManuscritView at={at} radio={radio} startId={view.id || null} startCh={view.ch || null} />}
          {vn === "carnet" && ((at.config?.modules || []).includes("carnet") || essaiModule === "carnet") && <CarnetView />}
          {vn === "publish" && <PublishView {...ctx} />}
          {vn === "network" && <NetworkView {...ctx} />}
          {vn === "devlog" && <DevDemenage />}
          {vn === "securite" && <SecuriteView at={at} />}
          {MODULE_PAGES[vn] && (at.config?.modules || []).includes(MODULE_PAGES[vn].mod) && <ModuleFrame page={vn} />}
  </>); };
  return (
    <div className={"at-app cov-" + (at.config.cover_ratio || "std") + (lay ? " nav-lay" + (vn === "home" ? " lay-home" : "") + (railSt === "classique" ? " rail-classique" : "") : "") + (railNeuf ? " rail-neuf" : "") + " bnm-" + bnMode + (scrolling ? " is-scrolling" : "") + (radio.pl && !radioMini ? " has-radio" : "") + (cote ? " has-cote" : "") + (coteOk && (arbre.t !== "f" || glisse) ? " has-split" : "") + (menuOpen ? " menu-open" : "") + (navHub ? " nav-hub" : "")} data-testid="atelier-app">
      <div className="at-hudlines" aria-hidden="true" />
      <header className="at-top">
        <div className="at-brand" onClick={() => go({ name: "home" })} role="button" style={{ cursor: "pointer" }} data-testid="atelier-logo-home">{profile?.avatar && <img className={"at-brand-av" + (isPortrait(profile.avatar) ? " px" : "")} src={profile.avatar} alt="" data-testid="atelier-brand-avatar" onClick={(e) => { e.stopPropagation(); setProfileOpen(true); }} title="Mon profil" />}<LiveBunny className="at-mark" /><span><em>ATELIER NEXUS</em><small className="mono">// {crumb}</small></span></div>
        <button className="at-search" onClick={() => { sfx("nav"); setPalette(true); }} data-testid="atelier-search-open"><IoSearch size={15} /><span>Rechercher un univers, une fiche, une scène…</span><kbd className="mono">Ctrl K</kbd></button>
        <div className="at-top-r">
          <ShipClock />
          {radioMini && <RadioMini radio={radio} onOpen={() => go({ name: "radio" })} onExpand={() => setRadioSmall(false)} />}
          <SoundBtn btn={soundBtn} />
          <ThemeBtn btn={soundBtn} />
          <TextSizeButton className="at-icon at-aa" />
          <FsBtn />
          <button className="at-icon" onClick={() => go({ name: "settings" })} title="Réglages de l'Atelier" data-testid="atelier-settings-top"><NxIcon pack={atPack || undefined} name="at-reglages" size={18}><IoSettingsOutline size={17} /></NxIcon></button>
          <button className="at-icon" onClick={() => { sfx("back"); onLeave(); }} title="Retour à la Station" data-testid="atelier-leave-top"><NxIcon pack={atPack || undefined} name="at-quitter" size={18}><IoExitOutline size={17} /></NxIcon></button>
          <button className={"at-burger" + (menuOpen ? " on" : "")} onClick={() => { sfx("nav"); setMenuOpen((o) => !o); }} title="Menu" aria-label="Menu" data-testid="atelier-menu-toggle"><i /><i /><i /></button>
        </div>
      </header>
      <ProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} />

      <div className="at-body">
        {menuOpen && <div className="at-drawer-scrim" onClick={() => setMenuOpen(false)} data-testid="atelier-menu-scrim" />}
        <aside className={"at-dock" + (dockOpen ? "" : " collapsed")} data-testid="atelier-dock" onClick={(e) => e.target.closest(".at-dock-b") && setMenuOpen(false)}>
          <div className="at-dock-head">
            <button className="at-dock-toggle" onClick={toggleDock} title={dockOpen ? "Replier le menu" : "Déployer le menu"} aria-label="Replier ou déployer le menu" data-testid="atelier-dock-toggle">{dockOpen ? "‹‹" : "››"}</button>
          </div>
          {menu.entries.filter((e) => !e.foot).map(dockOf)}
          {pinned.length > 0 && <div className="at-dock-sep mono">ÉPINGLÉS</div>}
          <div className="at-dock-unis">
            {pinned.map((u) => <Dock key={u.id} kanji={u.kanji || u.name[0]} color={u.color} label={u.name} on={view.id === u.id} onClick={() => go({ name: "universe", id: u.id })} testid={`atelier-nav-universe-${u.id}`} drop={dropToUniverse(at, u.id)} />)}
          </div>
          <div className="at-dock-foot">
            {menu.entries.filter((e) => e.foot).map(dockOf)}
            <Dock icon={<NxIcon pack={atPack || undefined} name="at-quitter"><IoExitOutline size={18} /></NxIcon>} label="Station" sub="RETOUR PUBLIC" onClick={() => { sfx("back"); onLeave(); }} testid="atelier-leave" />
          </div>
        </aside>

        <main className="at-main" key={view.name + (view.id || "") + (view.sub || "")}>
          <div className="at-frame" aria-hidden="true"><i /><i /><i /><i /></div>
          <p className="at-coord" aria-hidden="true">X 0000 · Y 0000</p>
          <GroupTabs view={view} go={go} menu={menu} menuFor={menuFor} pack={atPack || undefined} onFocus={() => { sfx("select"); setFocusMode(true); }} onBunny={() => { sfx("select"); setBunny(true); }} badges={{ inbox: inbox.length, tasks: at.tasks.filter((t) => !t.done).length }} />
          {coteOk ? <CoteACote tree={arbre} setTree={setArbre} glisse={glisse} onGrand={(k) => openPage(k)} main={<>
          {pauseP && <ArtefactEnPause nom={pageLabel(view.name)} etat={pauseP} />}
          {vn === "home" && !lay && <QuartierView {...ctx} />}
          {pageDe(view, vn, ctx)}</>} /> : <>
          {pauseP && <ArtefactEnPause nom={pageLabel(view.name)} etat={pauseP} />}
          {vn === "home" && !lay && <QuartierView {...ctx} />}
          {pageDe(view, vn, ctx)}</>}
        </main>
        {coteOk && glisse && lay && vn === "home" && <div className="sp-drop sp-drop-accueil" onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; }} onDrop={(e) => { e.preventDefault(); const p = e.dataTransfer.getData(APP_MIME) || glisse; if (p) openPage(p); }}><div className="sp-zone z-centre" style={{ inset: "12% 18%" }}><span>Dépose ici pour ouvrir {pageLabel(glisse)} ; ensuite, glisse une autre appli pour le côte à côte</span></div></div>}
        {cote && !COTE && <PanneauRapide p={cote.name} opts={cote.opts} D={navD} ctx={ctx} radio={radio} openPage={openPage} petit={petit} onCote={coteOk ? mettreCote : null} onClose={() => { sfx("back"); setCote(null); }} />}
      </div>

      {lay && vn === "home" && !focusMode && <NavHome mode={navMode} ctx={ctx} D={navD} openPage={openPage} radio={radio} pseudo={String(profile?.name || "").trim().split(/\s+/)[0] || "toi"} onLeave={() => { sfx("back"); onLeave(); }} onSearch={() => { sfx("nav"); setPalette(true); }} onBunny={() => { sfx("select"); setBunny(true); }} />}
      {lay && !focusMode && <NavLauncher ctx={ctx} D={navD} view={view} openPage={openPage} onBunny={() => { sfx("select"); setBunny(true); }} run={(x) => runShortcut(x, { at, go, open, launch, action: (v) => (v === "search" ? setPalette(true) : v === "bunny" ? setBunny(true) : setFocusMode(true)) })} />}
      {railNeuf && !focusMode && <NavPageRail mode="classic" ctx={ctx} D={navD} view={view} openPage={openPage} onSearch={() => { sfx("nav"); setPalette(true); }} onLeave={() => { sfx("back"); onLeave(); }} />}
      {lay && vn !== "home" && !focusMode && <NavPageRail mode={navMode} ctx={ctx} D={navD} view={view} openPage={openPage} onSearch={() => { sfx("nav"); setPalette(true); }} onLeave={() => { sfx("back"); onLeave(); }} />}
      <ShortcutBar onBunny={bnMode === "bar" ? () => { sfx("select"); setBunny(true); } : null} at={at} onAdd={() => go({ name: "settings" })} run={(s) => runShortcut(s, { at, go, open, launch, action: (v) => (v === "search" ? setPalette(true) : v === "bunny" ? setBunny(true) : setFocusMode(true)) })} />
      <input ref={pick} type="file" multiple hidden onChange={(e) => { const files = [...e.target.files]; e.target.value = ""; if (files.length) setDrop({ files, text: "", defaults: pickDefaults.current }); }} data-testid="atelier-import-input" />
      {dragging && <div className="at-dropzone" data-testid="atelier-dropzone"><div><b>工</b><p>Dépose ici — tu choisiras où le ranger</p><small className="mono">PDF · WORD · EXCEL · IMAGES · MUSIQUES · VIDÉOS · LIENS · TOUT FICHIER</small></div></div>}
      {drop && <DropDialog at={at} drop={drop} defaults={drop.defaults} open={open} onClose={() => setDrop(null)} />}
      {screen && <Player screen={screen} onClose={() => setScreen(null)} onNavigate={setScreen} />}
      <ModuleArrival modules={at.config?.modules || []} go={go} menu={menu} saveMenu={saveMenu} />
      <RadioEngine radio={radio} />
      {!focusMode && !radioMini && <RadioBar radio={radio} onOpen={() => go({ name: "radio" })} onMini={() => setRadioSmall(true)} />}
      {palette && <CommandPalette {...ctx} onClose={() => setPalette(false)} newUniverse={() => { setPalette(false); setUForm({}); }} />}
      {/* Rei, l'ingénieure de bord, à la place de Bunny : elle connaît ton pseudo, te dit ce qui t'attend, t'emmène où tu veux */}
      {!ia && <EquipeAtelier docked={!!navHub || (lay && petit)} at={at} open={bunny} setOpen={setBunny} pseudo={profile?.name || ""} onAction={(a) => { if (!a) return; if (a === "securite") window.dispatchEvent(new Event("nx-securite")); else if (a === "focus") { sfx("select"); setFocusMode(true); setBunny(false); } else if (a === "search") { setPalette(true); setBunny(false); } else if (a === "ia") { setBunny(false); setIa(true); } else if (a.startsWith("go:")) go({ name: a.slice(3) }); }} />}
      {ia && <BunnyPanel at={at} universeId={view.name === "universe" ? view.id : null} onClose={() => setIa(false)} openBrains={() => setBrains(true)} />}
      {brains && <BunnyBrains onClose={() => setBrains(false)} />}
      {focusMode && <FocusView at={at} onClose={() => setFocusMode(false)} />}
      {navHub && !bunny && !brains && <MobileLauncher ctx={ctx} view={view} onLeave={onLeave} onBunny={() => { sfx("select"); setBunny(true); }} onFocus={() => { sfx("select"); setFocusMode(true); }} onSearch={() => setPalette(true)} bunny={bunny} focusMode={focusMode} />}
      <ContextMenuHost />
      {viewing && <FileViewer at={at} id={viewing} onClose={() => setViewing(null)} edit={(id) => { setViewing(null); setEditing(id); }} />}
      {editing && <ItemEditor {...ctx} id={editing} onClose={() => setEditing(null)} />}
      <PublishHost at={at} />
      {uForm && <UniverseForm {...ctx} universe={uForm} onClose={(u) => { setUForm(null); if (u?.id) setView({ name: "universe", id: u.id }); }} />}
      {oForm && <OeuvreForm {...ctx} oeuvre={oForm} onClose={(o) => { setOForm(null); if (o?.id) setView({ name: "oeuvre", id: o.id }); }} />}
      <LabDialogHost />
      {menuEd && <MenuEditor at={at} menu={menu} save={saveMenu} pack={atPack || undefined} start={menuEd} onClose={() => setMenuEd(null)} />}
    </div>
  );
}
