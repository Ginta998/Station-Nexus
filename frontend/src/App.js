import Attente from "@/components/Attente";
import Engagement from "@/components/Engagement";
import "@/App.css";
import { Garde } from "@/components/garde/Garde";
import { useEffect, useState, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { rendreDepart, tenirDepart } from "@/lib/silence";
import { EntreeStation } from "@/lib/entree";
import { useNavigate } from "react-router-dom";
import { Toaster } from "sonner";
import Reponse from "@/components/Reponse";
import { AppProvider } from "@/context/AppContext";
import { AuthProvider } from "@/context/AuthContext";
import AuthDialog from "@/components/AuthDialog";
import { Quarantaine, AlerteRouge, InviteSecours } from "@/components/equipe/SayuriGarde";
import Home from "@/pages/Home";
const chargerOeuvre = () => import("@/pages/Detail"); const Detail = lazy(chargerOeuvre);
const Settings = lazy(() => import("@/pages/Settings"));
const NexusShop = lazy(() => import("@/pages/NexusShop"));
const CarnetPage = lazy(() => import("@/pages/CarnetPage"));
const AlexTrial = lazy(() => import("@/pages/AlexTrial"));
const ManuTrial = lazy(() => import("@/pages/ManuTrial"));
const Marketplace = lazy(() => import("@/pages/Marketplace"));
const Voyage = lazy(() => import("@/pages/Voyage"));
const VoyageVisa = lazy(() => import("@/pages/VoyageVisa"));
const VoyageChez = lazy(() => import("@/pages/VoyageVisa").then((m) => ({ default: m.VoyageChez })));
const Partage = lazy(() => import("@/pages/Partage"));
const Contact = lazy(() => import("@/pages/Contact"));
const TourControle = lazy(() => import("@/pages/TourControle"));
const Members = lazy(() => import("@/pages/Members"));
const Journal = lazy(() => import("@/pages/Journal"));
const JournalEntry = lazy(() => import("@/pages/JournalEntry"));
const JournalEditor = lazy(() => import("@/pages/JournalEditor"));
const Planning = lazy(() => import("@/pages/Planning"));
const Travailler = lazy(() => import("@/pages/Travailler"));
const DemandeSuivie = lazy(() => import("@/pages/Travailler").then((m) => ({ default: m.DemandeSuivie })));
const SupportPage = lazy(() => import("@/pages/SupportPage"));
const About = lazy(() => import("@/pages/About"));
const Salon = lazy(() => import("@/pages/Salon"));
const PaymentResult = lazy(() => import("@/pages/PaymentResult"));
const Legal = lazy(() => import("@/pages/Legal"));
const Resiliation = lazy(() => import("@/pages/Resiliation"));
const Retractation = lazy(() => import("@/pages/Retractation"));
import LegalFooter from "@/components/LegalFooter";
import { CheckoutConfirmHost } from "@/components/CheckoutConfirm";
import AgeGate from "@/components/AgeGate";
import { ReportHost } from "@/components/ReportDialog";
import BootIntro from "@/components/BootIntro";
import { setDemarrage } from "@/lib/demarrage";
import { tirer } from "@/data/demarrage";
const EquipeHost = lazy(() => import("@/components/equipe/EquipeHost"));
import NotifsCreateur from "@/components/NotifsCreateur";
import SecuriteHost from "@/components/SecuriteHost";
import GlobalSound from "@/components/GlobalSound";
import SpectatorBadge from "@/components/SpectatorBadge";
import YtMini from "@/components/YtMini";
const ChoixPage = lazy(() => import("@/components/nexus/ChoixPage"));
const CompagnieHost = lazy(() => import("@/components/compagnie/CompagnieHost"));
import PortalListener from "@/components/atelier/PortalListener";
const Atelier = lazy(() => import("@/pages/Atelier"));
const SharedDoc = lazy(() => import("@/pages/SharedDoc"));
const BetaRoute = lazy(() => import("@/pages/BetaRoute"));
const Shelf = lazy(() => import("@/pages/Shelf"));
const Univers = lazy(() => import("@/pages/Univers"));
import CyberOverlay from "@/components/CyberOverlay";
import CosmicBackground from "@/components/CosmicBackground";
import ThemeRuntime from "@/components/ThemeRuntime";
import LaunchHost from "@/components/nexus/LaunchHost";
import NxCouche from "@/components/nx/NxCouche"; // 21 déc. : la touche NX (éteinte sauf dans la Station NX ou avec ?nx=1)
import UniversHost from "@/components/nexus/UniversHost";
import JaquetteHost from "@/components/nexus/JaquetteHost";
import ObjectViewer from "@/components/nexus/ObjectViewer";
import ThemeLoader from "@/components/ThemeLoader";
import SiteMeta from "@/components/SiteMeta";
import EssaiBar from "@/lib/essai/EssaiBar";
const GuidedTour = lazy(() => import("@/components/GuidedTour"));
import { API, getSettings, listCreations, listCategories, posterUrl, hit } from "@/lib/api";
import { StartupRedirect, startTarget } from "@/components/Startup";
import { useQueryClient } from "@tanstack/react-query";
import TourCode from "@/components/TourCode";
const QuestJournal = lazy(() => import("@/components/equipe/QuestJournal"));
const QuestBanner = lazy(() => import("@/components/equipe/QuestBanner"));
import AlbumHost from "@/components/nexus/AlbumHost";
const Incursion = lazy(() => import("@/components/equipe/Incursion"));
import Saison from "@/components/Saison";
import { BASE } from "@/lib/station";
import { ouvrirDiscussion } from "@/components/compagnie/etat";
import RetourEssai from "@/components/RetourEssai";

const markEntered = () => { sessionStorage.setItem("sx_entered", "1"); window.dispatchEvent(new Event("sx-entered")); };

// Navigue in-app quand l'utilisateur clique sur une notification push (app déjà ouverte)
function PushClickNav() {
  const nav = useNavigate();
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMsg = (e) => {
      if (e.data && e.data.type === "navigate" && e.data.url) {
        // 26 déc. : l'adresse porte déjà le nom de la Station (/ada/…) ; on l'enlève, sinon elle comptait deux fois et on retombait à l'accueil
        const u = new URL(e.data.url, window.location.origin), c = u.pathname + u.search + u.hash;
        if (u.origin !== window.location.origin) return;
        // un message, la Station déjà ouverte : la discussion s'ouvre là où il est, sans repasser par l'Atelier
        const fil = u.searchParams.get("discussion"), ici = (u.pathname === BASE + "/atelier"); if (fil && ici) { ouvrirDiscussion({ v: "moi", fil, plein: true }); return; }
        const et = u.searchParams.get("etape"); if (et && ici && window.location.pathname === u.pathname) { const [g, etape] = et.split("/"); window.dispatchEvent(new CustomEvent("nx-etape", { detail: { g, etape } })); return; }
        if (!BASE) { if (/^\/(voyage|demande|atelier|salon|oeuvre|journal|parametres|tour|planning|membres|soutien|contact|services|bibliotheque)?(\/|\?|$)/.test(c)) nav(c); else window.location.assign(c); }
        else if (c === BASE || c.startsWith(BASE + "/") || c.startsWith(BASE + "?")) nav(c.slice(BASE.length) || "/"); else window.location.assign(c);
      }
    };
    navigator.serviceWorker.addEventListener("message", onMsg);
    return () => navigator.serviceWorker.removeEventListener("message", onMsg);
  }, [nav]);
  return null;
}

// l'écran d'attente du HTML (index.html) : effacé en fondu
// 31 déc. (Brichel : « clignotant partout ») : il attend que la page soit là (4 s au plus), sinon on voyait le pied de page seul au milieu du vide
export const preFin = (n = 0) => { if (n < 80 && document.querySelector(".route-loading")) { setTimeout(() => preFin(n + 1), 50); return; } try { (window.__nxPreFin || (() => { document.getElementById("nx-pre")?.remove(); }))(); } catch (_) { /* rien */ } };
const apresPeinture = (f) => requestAnimationFrame(() => requestAnimationFrame(f));
// l'Atelier a son propre splash, qui efface l'écran d'attente en se montrant (adresse /atelier, ou #atelier dans l'aperçu)
const routeAtelier = () => { const L = window.location; const r = L.pathname === "/" || /index\.html$/.test(L.pathname) ? L.hash.replace(/^#\/?/, "/") : L.pathname; return r.startsWith("/atelier"); };
// l'intro va-t-elle se jouer ? (les mêmes conditions qu'IntroGate, lues tout de suite)
const introVa = () => { try {
  if (sessionStorage.getItem("sx_intro_shown") === "1" || window.location.pathname !== "/" || localStorage.getItem("sx_intro_off") === "1" || sessionStorage.getItem("nx_entree")) return false;
  if (startTarget() === "atelier" && !sessionStorage.getItem("sx_start_done")) return false; return true; } catch (_) { return false; } };

// un splash va jouer : la musique le sait avant qu'il soit à l'écran
if (introVa()) tenirDepart(0); else if (routeAtelier()) tenirDepart(15000);

function IntroGate() {
  const [show, setShow] = useState(false);
  const [config, setConfig] = useState(null);
  const qc = useQueryClient();

  useEffect(() => {
    // Un seul écran d'ouverture par entrée : l'intro ne se joue qu'une fois par visite, seulement sur l'accueil,
    // jamais quand l'Atelier (qui a son splash) ou une entrée de Station (sa matérialisation) prend le relais.
    const skip = () => { try { sessionStorage.setItem("sx_intro_shown", "1"); } catch (_) { /* rien */ } if (!routeAtelier()) rendreDepart(); markEntered(); if (!routeAtelier()) apresPeinture(() => preFin()); };
    if (sessionStorage.getItem("sx_intro_shown") === "1") { markEntered(); if (!routeAtelier()) apresPeinture(() => preFin()); return; }
    if (window.location.pathname !== "/") { skip(); return; }
    if (localStorage.getItem("sx_intro_off") === "1") { skip(); return; }
    if (sessionStorage.getItem("nx_entree")) { skip(); return; }
    if (startTarget() === "atelier" && !sessionStorage.getItem("sx_start_done")) { skip(); return; }
    // une entrée demandée pendant l'intro l'interrompt (jamais deux ouvertures l'une après l'autre)
    const stop = () => { skip(); setShow(false); };
    window.addEventListener("nx-entree", stop);

    // Prefetch the Home data + warm poster images while the intro animation plays,
    // so the launcher appears instantly (no loading spinner) once the intro ends.
    qc.prefetchQuery({ queryKey: ["categories"], queryFn: listCategories });
    qc.prefetchQuery({ queryKey: ["creations"], queryFn: () => listCreations() }).then(() => {
      const data = qc.getQueryData(["creations"]) || [];
      data.slice(0, 16).forEach((c) => { if (c.has_poster) { const img = new Image(); img.src = posterUrl(c.id, c.updated_at, 360); } });
    });

    qc.fetchQuery({ queryKey: ["settings"], queryFn: getSettings })
      .then((s) => {
        // l'ouverture : la vidéo d'intro si elle est choisie, sinon le splash choisi (ou tiré au hasard), sinon Velours
        const dm = s.demarrage || {}; setDemarrage(dm);
        const video = s.intro_type === "video" && !!s.intro_has_video;
        setConfig({ video, dem: tirer(dm, "splash") || { tile: "velours", son: "s124" } });
        setShow(true);
      })
      .catch(() => { rendreDepart(); apresPeinture(() => preFin()); });
    return () => window.removeEventListener("nx-entree", stop);
    // eslint-disable-next-line
  }, []);

  if (!show || !config) return null;
  return (
    <BootIntro
      dem={config.dem}
      video={config.video}
      onDone={() => { sessionStorage.setItem("sx_intro_shown", "1"); rendreDepart(); markEntered(); setShow(false); }}
    />
  );
}

// Les pages autres que l'accueil et l'œuvre se chargent à la demande : la station s'ouvre plus vite
const RouteLoading = Attente;

// Tes chiffres : une visite par session, avec le site d'où l'on vient (le domaine seulement)
function VisitHit() {
  useEffect(() => {
    try { if (sessionStorage.getItem("nx-visit")) return; sessionStorage.setItem("nx-visit", "1"); } catch (_) { /* rien */ }
    const ref = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : "";
    const utm = new URLSearchParams(window.location.search).get("utm_source") || "";
    hit("visit", { ref: utm || ref });
  }, []);
  return null;
}

// Version de test (Réglages › Mises à jour) : un bandeau pour savoir où l'on est et en sortir
function LiveBanner() {
  const L = typeof window !== "undefined" ? window.__NX_LIVE : null;
  if (!L || !L.test) return null;
  const quit = () => { try { sessionStorage.removeItem("nx_test"); } catch (_) { /* rien */ } window.location.reload(); };
  return <div className="nx-testbar" role="status" data-testid="live-test-bar"><span>Version de test · {L.version}</span><button onClick={quit}>Quitter le test</button></div>;
}

// une adresse de Station qui n'existe pas : un message clair, et le chemin du retour
function StationInconnue() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#0b0d12", color: "#eef1f4", textAlign: "center" }} data-testid="station-inconnue">
      <div style={{ maxWidth: 440 }}><p style={{ letterSpacing: ".2em", fontSize: 12, opacity: 0.7 }}>STATION NEXUS</p>
        <h1 style={{ fontSize: 30, margin: "10px 0" }}>Cette Station n'existe pas</h1>
        <p style={{ opacity: 0.8, lineHeight: 1.6 }}>L'adresse a peut-être une faute de frappe, ou la Station n'est pas encore ouverte.</p>
        <a href="/" style={{ display: "inline-block", marginTop: 18, padding: "12px 18px", borderRadius: 10, background: "#3f86ff", color: "#fff", textDecoration: "none", fontWeight: 700 }}>Aller à l'accueil</a></div>
    </main>
  );
}

function App() {
  // 19 déc. : l'écran d'attente du HTML s'efface en fondu une fois la Station dessinée (le splash est alors déjà par-dessus)
  // 20 déc. : sauf si une intro ou le splash de l'Atelier va s'afficher : ce sont eux qui l'effacent, une fois à l'écran (plus de Station visible avant le splash)
  useEffect(() => { if (introVa() || routeAtelier()) return undefined; const t = setTimeout(preFin, 120); return () => clearTimeout(t); }, []);
  // le lanceur attend ce signal : sans lui, une version GitHub est jugée cassée et la station revient au socle
  useEffect(() => { window.__NX_BOOTED = true; }, []);
  // la page d'une œuvre et son monde : mis de côté dès que l'accueil est posé, ou au premier lancement ; l'ouverture reste immédiate
  useEffect(() => { const f = () => { chargerOeuvre().catch(() => {}); }; window.addEventListener("nx-start", f); const t = setTimeout(f, 1500); return () => { clearTimeout(t); window.removeEventListener("nx-start", f); }; }, []);
  // le Nexus Shop est un gros fichier : une fois la Station posée et au calme, le navigateur le met de côté, pour que son ouverture soit immédiate
  useEffect(() => { const go = () => { try { if (document.querySelector("link[data-nx-shop]") || navigator.connection?.saveData) return; const l = document.createElement("link"); l.rel = "prefetch"; l.as = "document"; l.href = `${process.env.PUBLIC_URL || ""}/nexus-shop/index.html`; l.setAttribute("data-nx-shop", ""); document.head.appendChild(l); } catch (_) { /* rien */ } };
    const t = setTimeout(() => (window.requestIdleCallback ? window.requestIdleCallback(go, { timeout: 4000 }) : go()), 7000); return () => clearTimeout(t); }, []);
  const [inconnue, setInconnue] = useState(false);
  // l'icône de l'onglet : celle de la Station de l'adresse (stationexus.store/ada), pas celle de la première
  useEffect(() => { if (!BASE) return; document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]').forEach((l) => { const t = (l.getAttribute("href") || "").match(/size=(\d+)/); l.setAttribute("href", `${API}/site/icon?size=${t ? t[1] : 64}`); }); }, []);
  useEffect(() => { const f = () => setInconnue(true); window.addEventListener("nx-station-inconnue", f); return () => window.removeEventListener("nx-station-inconnue", f); }, []);
  if (inconnue) return <StationInconnue />;
  return (
    <div className="App">
      <AuthProvider>
      <AppProvider>
        <BrowserRouter basename={BASE || undefined}>
          <CosmicBackground />
          <ThemeRuntime />
          <LaunchHost />
          <NxCouche />
          <JaquetteHost />
          <UniversHost />
          <ObjectViewer />
          <ThemeLoader />
          <SiteMeta />
          <VisitHit />
          <StartupRedirect />
          <EntreeStation />
          <TourCode />
          <Suspense fallback={null}><QuestJournal /><QuestBanner /><Incursion /></Suspense>
          <Saison />
          <Suspense fallback={<RouteLoading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/oeuvre/:id" element={<Detail />} />
            <Route path="/univers/:nom" element={<Univers />} />
            <Route path="/parametres" element={<Settings />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/membres" element={<Members />} />
            <Route path="/nouveautes" element={<Navigate to="/journal" replace />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/journal/nouveau" element={<JournalEditor />} />
            <Route path="/journal/:id" element={<JournalEntry />} />
            <Route path="/journal/:id/modifier" element={<JournalEditor />} />
            <Route path="/planning" element={<Planning />} />
            <Route path="/etagere" element={<Navigate to="/bibliotheque" replace />} />
            <Route path="/partager" element={<Navigate to="/" replace />} />
            <Route path="/soutien" element={<SupportPage />} />
            <Route path="/bibliotheque" element={<Shelf />} />
            <Route path="/services" element={<Travailler />} />
            <Route path="/travailler" element={<Navigate to="/services" replace />} />
            <Route path="/demande/:cle" element={<DemandeSuivie />} />
            <Route path="/a-propos" element={<About />} />
            <Route path="/atelier" element={<Garde nom="ATELIER"><Atelier /></Garde>} />
            <Route path="/d/:token" element={<SharedDoc />} />
            <Route path="/beta/:token" element={<BetaRoute />} />
            <Route path="/revenus" element={<Navigate to="/atelier?etape=comptes/chiffres" replace />} />
            <Route path="/tour" element={<TourControle />} />
            <Route path="/salon" element={<Salon />} />
            <Route path="/partage" element={<Partage />} />
            <Route path="/payment/success" element={<PaymentResult mode="success" />} />
            <Route path="/payment/cancel" element={<PaymentResult mode="cancel" />} />
            <Route path="/legal/:doc" element={<Legal />} />
            <Route path="/resiliation" element={<Resiliation />} />
            <Route path="/retractation" element={<Retractation />} />
            <Route path="/shop" element={<NexusShop />} />
            <Route path="/carnet/:id" element={<CarnetPage />} />
            <Route path="/essai/alexandrie" element={<AlexTrial />} />
            <Route path="/essai/manuscrit" element={<ManuTrial />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/voyage" element={<Voyage />} />
            <Route path="/voyage/v/:cle" element={<VoyageVisa />} />
            <Route path="/voyage/chez" element={<VoyageChez />} />
            <Route path="*" element={<Navigate to="/" replace />} />{/* 25 déc. : une adresse inconnue ramène à l’accueil, jamais une page vide */}
          </Routes>
          </Suspense>
          <LegalFooter />
          <RetourEssai />
          <AlbumHost />
          <CheckoutConfirmHost />
          <AgeGate />
          <ReportHost />
          <Suspense fallback={null}><EquipeHost /></Suspense><Suspense fallback={null}><ChoixPage /></Suspense>
          <NotifsCreateur />
          <SecuriteHost />
          <Suspense fallback={null}><CompagnieHost /></Suspense><Engagement />
          <GlobalSound />
          <SpectatorBadge />
          <YtMini />
          <PortalListener />
          <PushClickNav />
          <Suspense fallback={null}><GuidedTour /></Suspense>
          <LiveBanner />
          <AuthDialog />{/* dans le routeur : ses liens (conditions, confidentialité) en ont besoin, sinon « Créer un compte » cassait la page */}
          <Quarantaine /><AlerteRouge /><InviteSecours />
        </BrowserRouter>
        <CyberOverlay />
        <IntroGate />
        <Reponse />
        <Toaster position="top-center" theme="dark" richColors mobileOffset={{ top: "calc(env(safe-area-inset-top, 0px) + 66px)" }} />{/* 25 déc. : au téléphone, un message ne couvre plus les boutons du haut */}
        <EssaiBar />
      </AppProvider>
      </AuthProvider>
    </div>
  );
}

export default App;
