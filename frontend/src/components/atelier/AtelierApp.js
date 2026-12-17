import { setModules } from "@/lib/modulesEtat";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { useAtelierIconPack } from "@/lib/icons";
import { useApp } from "@/context/AppContext";
import { useAtelier } from "@/lib/atelier";
import ProfileDialog from "@/components/ProfileDialog";
import { useAtelierTheme } from "@/lib/atTheme";
import QuartierView from "@/components/atelier/QuartierView";
import UniverseView from "@/components/atelier/UniverseView";
import UniversesHub from "@/components/atelier/UniversesHub";
import ItemsGrid from "@/components/atelier/ItemsGrid";
import AtelierSettings from "@/components/atelier/AtelierSettings";
import ItemEditor from "@/components/atelier/ItemEditor";
import UniverseForm from "@/components/atelier/UniverseForm";
import CommandPalette from "@/components/atelier/CommandPalette";
import DropDialog from "@/components/atelier/DropDialog";
import DragCibles from "@/components/atelier/DragCibles";
import { Player } from "@/components/atelier/AppScreens";
import "@/components/atelier/mobile.css";
import { BureauView, SalonView } from "@/components/atelier/BureauSalon";
import { useAtelierMenu, PAGES, pageLabel } from "@/components/atelier/groups";
import MenuEditor from "@/components/atelier/MenuEditor";
import EquipeAtelier from "@/components/equipe/EquipeAtelier";
import FileViewer from "@/components/atelier/FileViewer";
import { ContextMenuHost } from "@/components/atelier/ContextMenu";
import BunnyBrains from "@/components/atelier/BunnyBrains";
import BunnyPanel from "@/components/atelier/BunnyPanel";
import FocusView from "@/components/atelier/FocusView";
import RadioView, { useRadio, RadioEngine, RadioBar, RadioMini } from "@/components/atelier/Radio";
import { CreationsHome, Rapatriement, NouvelleCreation } from "@/components/atelier/Creations";
import { ControleStation } from "@/components/atelier/Controle";
import OeuvreForm from "@/components/atelier/OeuvreForm";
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
import { useLabFx } from "@/components/atelier/labFx";
import { LabDialogHost } from "@/components/atelier/LabDialog";
import ModuleArrival from "@/components/atelier/ModuleArrival";
import ModuleFrame, { MODULE_PAGES, ArtefactEnPause, useEtatArtefacts } from "@/components/atelier/ModuleFrame";
import NexusOS from "@/components/atelier/nexusos/NexusOS";
import { ESSAI_PAGES } from "@/lib/essai/boot";
import { PublishHost, oeuvreOfCreation, oeuvreFromCreation, goStation } from "@/components/atelier/StationLink";
import { getCreation } from "@/lib/api";
// les grandes applis se chargent quand on les ouvre : Nexus OS arrive plus vite
const ManuscritView = lazy(() => import("@/components/atelier/Manuscrit"));
const SecuriteView = lazy(() => import("@/components/atelier/SecuriteView"));
const CockpitView = lazy(() => import("@/components/atelier/CockpitView"));
const CarnetView = lazy(() => import("@/components/atelier/CarnetView"));
const TemplatesPage = lazy(() => import("@/components/atelier/TemplatesPage"));
const CinemaView = lazy(() => import("@/components/atelier/CinemaView"));
const Alexandrie = lazy(() => import("@/components/atelier/Alexandrie"));
const ArcadeView = lazy(() => import("@/components/atelier/ArcadeView"));
const JournalView = lazy(() => import("@/components/atelier/JournalView"));
const NewsletterView = lazy(() => import("@/components/atelier/NewsletterView"));
const StatsView = lazy(() => import("@/components/atelier/StatsView"));
const PublishView = lazy(() => import("@/components/atelier/PublishView"));
const NetworkView = lazy(() => import("@/components/atelier/NetworkView"));

// le volet de côté : l'Atelier se charge dans une petite fenêtre (?cote=page), qui se comporte comme un écran étroit
const COTE = (() => { try { return new URLSearchParams(window.location.search).get("cote") || ""; } catch (_) { return ""; } })();
if (COTE) { try { document.documentElement.classList.add("nx-en-cote"); } catch (_) { /* rien */ } }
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
  const etatsArt = useEtatArtefacts();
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
  const [bnMode] = useState(() => localStorage.getItem("nexus-bunny-m") || "bar");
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
  const launch = (s) => { sfx("select"); setScreen(s); };
  const setMini = (s) => setScreen(s && { ...s, mini: true });
  const [dragging, setDragging] = useState(false);
  const pick = useRef(null);
  const pickDefaults = useRef({});
  const osApi = useRef(null);
  // Nexus OS : chaque page s'ouvre dans sa fenêtre (sur téléphone, en plein écran)
  const go = (v) => { sfx("nav"); window.dispatchEvent(new Event("nx-pt")); setPalette(false); if (osApi.current) osApi.current.ouvrirVue(v); else setView(v); };
  const open = (id, kind) => { sfx("select"); setPalette(false); const x = at.items.find((i) => i.id === id);
    if (x?.fields?.manuscrit) return go({ name: "manuscrit", id }); // un manuscrit s'ouvre dans le Manuscrit, avec ses pages et ses versions
    if ((kind || x?.kind) === "file") setViewing(id); else setEditing(id); };
  const inbox = at.items.filter((i) => !i.universe_id && !i.fields?.template && !i.fields?.alexandrie && !i.fields?.vision);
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
      const v = { name: "oeuvre", id: o.id, tab: tab || "creer" }; if (osApi.current) osApi.current.ouvrirVue(v); else setView(v);
    })();
  }, [!!at.data]); // eslint-disable-line react-hooks/exhaustive-deps
  const ctx = { at, go, open, launch, mini: (s) => setMini(s), editUniverse: setUForm, editOeuvre: setOForm, importDocs, openBrains: () => setBrains(true) };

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
  useEffect(() => { if (view.name === "home") return undefined; const t = setTimeout(() => osApi.current?.ouvrirVue(view), 60); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); } };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, []);
  // Le menu de l'Atelier (Réglages › Organiser le menu) : des espaces d'une ou plusieurs pages
  const [menu, saveMenu] = useAtelierMenu(at);
  const [menuEd, setMenuEd] = useState(null);
  useEffect(() => { const h = (e) => setMenuEd(e.detail || {}); window.addEventListener("nx-menu-edit", h); return () => window.removeEventListener("nx-menu-edit", h); }, []);
  useLabFx(view.name + (view.id || ""), sfx);

  useEffect(() => { const f = (e) => { const d = e.detail; const p = typeof d === "string" ? d : d?.p; if (p && osApi.current) osApi.current.ouvrirApp(p); }; window.addEventListener("nx-cote", f); return () => window.removeEventListener("nx-cote", f); }, []);
  const pageDe = (view, vn, ctx) => { const cur = view.name === "universe" ? at.universes.find((u) => u.id === view.id) : null; return (<Suspense fallback={<div className="at-view nx-charge" aria-busy="true" />}>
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
          {vn === "settings" && <AtelierSettings {...ctx} sec={view.sec} inline={!!ctx.inline} />}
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
  </Suspense>); };
  // une page de l'Atelier dans une fenêtre de Nexus OS : la même page, ses fonctions, son « go » (qui ouvre la bonne fenêtre)
  const pageOS = (v, k, goW) => { const c = { ...ctx, go: goW || go, inline: true };
    if (v.name === "@pause") { const P = PAGES[k]; return <ArtefactEnPause nom={pageLabel(k)} etat={etatsArt[P?.module]} />; }
    if (v.name === "home") return <QuartierView {...c} />;
    return pageDe(v, v.name, c); };
  const ouvrir = (k) => { sfx("select"); if (k === "@focus") setFocusMode(true); else if (k === "@bunny") setBunny((b) => !b); else if (k === "@shop") goStation("/shop"); };
  return (
    <div className={"at-app nxos-on cov-" + (at.config.cover_ratio || "std") + " bnm-" + bnMode + (radio.pl && !radioMini ? " has-radio" : "")} data-testid="atelier-app">
      <NexusOS at={at} apiRef={osApi} renderPage={pageOS} etats={etatsArt} pseudo={String(profile?.name || "").trim().split(/\s+/)[0] || "toi"} radio={radio} focusMode={focusMode}
        splash={false} radioMini={radioMini ? <RadioMini radio={radio} onOpen={() => go({ name: "radio" })} onExpand={() => setRadioSmall(false)} /> : null}
        onLeave={() => { sfx("back"); onLeave(); }} onSearch={() => { sfx("nav"); setPalette(true); }} onRei={() => { sfx("select"); setBunny((b) => !b); }} onFocus={() => ouvrir("@focus")} onShop={() => ouvrir("@shop")}
        nouvelUnivers={() => setUForm({})} nouvelleOeuvre={() => setOForm({})} ouvrirItem={open} />
      <ProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} />
      <input ref={pick} type="file" multiple hidden onChange={(e) => { const files = [...e.target.files]; e.target.value = ""; if (files.length) setDrop({ files, text: "", defaults: pickDefaults.current }); }} data-testid="atelier-import-input" />
      {dragging && <div className="at-dropzone" data-testid="atelier-dropzone"><div><b>工</b><p>Dépose ici — tu choisiras où le ranger</p><small className="mono">PDF · WORD · EXCEL · IMAGES · MUSIQUES · VIDÉOS · LIENS · TOUT FICHIER</small></div></div>}
      {drop && <DropDialog at={at} drop={drop} defaults={drop.defaults} open={open} onClose={() => setDrop(null)} />}
      <DragCibles at={at} />
      {screen && <Player screen={screen} onClose={() => setScreen(null)} onNavigate={setScreen} />}
      <ModuleArrival modules={at.config?.modules || []} go={go} menu={menu} saveMenu={saveMenu} />
      <RadioEngine radio={radio} />
      {!focusMode && !radioMini && <RadioBar radio={radio} onOpen={() => go({ name: "radio" })} onMini={() => setRadioSmall(true)} />}
      {palette && <CommandPalette {...ctx} onClose={() => setPalette(false)} newUniverse={() => { setPalette(false); setUForm({}); }} />}
      {/* Rei, l'ingénieure de bord : elle connaît ton pseudo, te dit ce qui t'attend, t'emmène où tu veux */}
      {!ia && <EquipeAtelier docked={false} at={at} open={bunny} setOpen={setBunny} pseudo={profile?.name || ""} onAction={(a) => { if (!a) return; if (a === "securite") window.dispatchEvent(new Event("nx-securite")); else if (a === "focus") { sfx("select"); setFocusMode(true); setBunny(false); } else if (a === "search") { setPalette(true); setBunny(false); } else if (a === "ia") { setBunny(false); setIa(true); } else if (a.startsWith("go:")) go({ name: a.slice(3) }); }} />}
      {ia && <BunnyPanel at={at} universeId={null} onClose={() => setIa(false)} openBrains={() => setBrains(true)} />}
      {brains && <BunnyBrains onClose={() => setBrains(false)} />}
      {focusMode && <FocusView at={at} onClose={() => setFocusMode(false)} />}
      <ContextMenuHost />
      {viewing && <FileViewer at={at} id={viewing} onClose={() => setViewing(null)} edit={(id) => { setViewing(null); setEditing(id); }} />}
      {editing && <ItemEditor {...ctx} id={editing} onClose={() => setEditing(null)} />}
      <PublishHost at={at} />
      {uForm && <UniverseForm {...ctx} universe={uForm} onClose={(u) => { setUForm(null); if (u?.id) go({ name: "universe", id: u.id }); }} />}
      {oForm && <OeuvreForm {...ctx} oeuvre={oForm} onClose={(o) => { setOForm(null); if (o?.id) go({ name: "oeuvre", id: o.id }); }} />}
      <LabDialogHost />
      {menuEd && <MenuEditor at={at} menu={menu} save={saveMenu} pack={atPack || undefined} start={menuEd} onClose={() => setMenuEd(null)} />}
    </div>
  );
}
