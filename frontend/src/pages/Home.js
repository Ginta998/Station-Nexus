import AttentePage from "@/components/Attente";
import { confirmer } from "@/components/Engagement";
import { Attente } from "@/components/Reponse";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useCallback, lazy, Suspense, Fragment } from "react";
import PorteAtelier from "@/components/compagnie/Chez";
import { useNavigate, useLocation } from "react-router-dom";
import { versAtelier } from "@/lib/versAtelier";
import { sansBrouillon } from "@/lib/versAtelier";
import EtatListe from "@/components/nexus/EtatListe";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IoPlay, IoSearch, IoCreateOutline, IoTrashOutline, IoStar, IoStarOutline, IoArrowForward, IoOptionsOutline } from "react-icons/io5";
import AfficheVive from "@/components/affiche/AfficheVive";
import UneReglages from "@/components/nexus/UneReglages";
import { lireUne, dureeDe, vidOf, enAffiche, imageUne, dansLesDates, rangUne, estAnnonce, annonceDe, reglageDe, heroAnnonce, versAnnonce } from "@/lib/une";
import { toast } from "sonner";
import { bgUrl, api, listCreations, listCategories, deleteCreation, getMembershipPlan, getSettings, updateSettings, posterUrl, listJournal, listJournalCategories, mediaUrl } from "@/lib/api";
import { fmtDate as fmtJournalDate } from "@/components/journal/JournalParts";
import Banniere from "@/components/home/Banniere";
import HomeVision from "@/components/HomeVision";
import { useThemeList, useThemeState, themeDef } from "@/lib/themeStore";
import { decorOf } from "@/lib/decors";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import UnePleine from "@/components/nexus/UnePleine";
import Modifier from "@/components/nexus/Modifier";
import "@/components/nexus/accueil.css";
import { useEntitlements } from "@/lib/useEntitlements";
import TopBar from "@/components/TopBar";
// l'éditeur d'œuvre (admin) ne se charge qu'à l'ouverture
const OeuvreFiche = lazy(() => import("@/components/OeuvreFiche"));
import { versManuscrit } from "@/lib/versAtelier";
import { repriseFiche } from "@/lib/repriseFiche";
import StationSearch from "@/components/StationSearch";
import JournalOverlay from "@/components/journal/JournalOverlay";
import ProfileDialog from "@/components/ProfileDialog";
import HomeCustomizer from "@/components/home/HomeCustomizer";
import NexusHome from "@/components/nexus/NexusHome";
import { ContextMenuHost, pressMenu } from "@/components/atelier/ContextMenu";
import { useExperience } from "@/lib/experience";
import { useBlocs, blocOf } from "@/lib/blocs";
import { aVenir, useProchaine, useSorties } from "@/lib/sorties";
import ProchaineSortie from "@/components/nexus/ProchaineSortie";
import ReglerSortie from "@/components/nexus/ReglerSortie";
import UneEventail from "@/components/nexus/UneEventail";
import { blocsAccueil, compo, estNote, estRangee, FICHES, glisse, habDe, idDe, kanjiDe, nomDe, oeuvresDe, ouvrirCompo, pageDe, pageVue, rangeesDepart, useAccueil, useCompo } from "@/lib/accueil";
import { genresDe, RangeeDePage, vueDe } from "@/components/nexus/Explorer";
import { liberer } from "@/lib/verrou";
import { Barre, CrayonBloc, dispoDit, Glisser, regler, versItem } from "@/components/nexus/ComposerBarres";
import { enCartes } from "@/components/nexus/Vignette";
import HomeBloc, { setBlocAdmin } from "@/components/nexus/HomeBlocs";
import { clsFond, FondBloc } from "@/components/nexus/FondBloc";
import { UneDeborde } from "@/components/nexus/Anime";
import { Soutien, TexteImage } from "@/components/nexus/BlocsLibres";
import UniversWindow from "@/components/nexus/UniversWindow";
import { createPortal } from "react-dom";
// le panneau de Mon accueil : demandé d'avance pour l'artiste, et redemandé si le réseau a lâché (1er janv. 2027 : « Ajouter » ne répondait pas tant qu'il n'était pas arrivé)
const prendsCompo = () => import("@/components/nexus/Composer").catch(() => new Promise((r) => setTimeout(r, 1200)).then(() => import("@/components/nexus/Composer")));
const Composer = lazy(prendsCompo);
const ThemeStudio = lazy(() => import("@/components/ThemeStudio"));

const JOURNAL_SECTIONS = [
  { tag: "NOUVEAUTÉS", title: "Les dernières sorties", sub: "ACTUALITÉS · STATION", route: "/journal", c1: "#2b3a60", c2: "#0a1020" },
  { tag: "PLANNING", title: "Prochaines sorties", sub: "LE PLANNING", route: "/planning", c1: "#4a2367", c2: "#140a22" },
  { tag: "COULISSES", title: "Dans l'atelier", sub: "MAKING-OF · CARNET", route: "/journal", c1: "#5a1e12", c2: "#1a0805" },
  { tag: "LA STATION", title: "À propos", sub: "MANIFESTE · BRICHEL", route: "/a-propos", c1: "#1f3a4a", c2: "#0a141a" },
];

/* ---------- Poster (carte affiche, style maquette) ---------- */
function Poster({ it, idx, catLabel, soon, isAdmin, featured, onOpen, onEdit, onDelete, onFeature }) {
  const img = it.has_poster ? posterUrl(it.id, it.updated_at, 360) : null;
  const key = String(it.id || it.title || "x");
  const init = (it.title || "?").replace(/[^A-Za-zÀ-ÿ0-9]/g, "").slice(0, 1).toUpperCase() || "✦";
  const hue = [...key].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  const style = img
    ? { backgroundImage: `url(${img})` }
    : { "--c1": `hsl(${hue} 52% 30%)`, "--c2": `hsl(${(hue + 36) % 360} 58% 11%)` };
  return (
    <article className="poster" onClick={onOpen} {...(isAdmin ? pressMenu(() => ({ title: it.title, entries: [
      { label: "Ouvrir", icon: <IoPlay size={14} />, onClick: onOpen },
      { label: "Modifier la création", icon: <IoCreateOutline size={14} />, onClick: onEdit },
      { label: featured ? "Retirer de la une" : "Mettre à la une", icon: featured ? <IoStar size={14} /> : <IoStarOutline size={14} />, onClick: onFeature },
      "-",
      { label: "Supprimer", icon: <IoTrashOutline size={14} />, danger: true, onClick: onDelete },
    ] })) : {})}>
      <div className={"art" + (img ? " pimg" : "")} style={style}>
        <span className="pm">{String(idx).padStart(3, "0")}</span>
        <span className="pt a" />
        <span className="fxl" aria-hidden="true" />
        <span className="wmk">{init}</span>
        <div className="ptt">{it.title}</div>
        <span className={"pst" + (soon ? " soon" : "")}>{soon ? "À VENIR" : "DISPO"}</span>
        {isAdmin && (
          <div className="padm" onClick={(e) => e.stopPropagation()}>
            <button className={featured ? "on" : ""} title="Mettre à la une" onClick={onFeature}>{featured ? <IoStar size={13} /> : <IoStarOutline size={13} />}</button>
            <button title="Modifier" onClick={onEdit}><IoCreateOutline size={13} /></button>
            <button title="Supprimer" onClick={onDelete}><IoTrashOutline size={13} /></button>
          </div>
        )}
      </div>
      <div className="pcap">
        {catLabel && <div className="pcat">{catLabel}</div>}
        <div className="ct">{it.title}</div>
        {it.tagline && <div className="cs">{it.tagline}</div>}
      </div>
    </article>
  );
}

export default function Home() {
  const THEMES = useThemeList();
  const nav = useNavigate();
  const { isAdmin, sfx, theme, playAmbient } = useApp();
  const [tapeId, setTapeId] = useState(""); // une cassette du journal s'écoute sur place
  const nexus = useExperience() === "nexus"; // en Nexus, une entrée se lit directement (livre, VHS, vinyle, cassette)
  const openJournal = (e) => { sfx("select"); if (e.format === "cassette" || nexus) setTapeId(e.id); else nav(`/journal/${e.id}`); };
  const { user, openAuth } = useAuth();
  const { membershipActive } = useEntitlements();

  const { data: all = [], refetch, isLoading, isError, failureCount } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations(), select: sansBrouillon, refetchInterval: (q) => (q.state.status === "error" ? 8000 : false) });
  const etatListe = { charge: isLoading, echecs: failureCount, erreur: isError && !all.length, reessayer: refetch }; // en panne, l'accueil le dit et réessaie seul
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const qc = useQueryClient();
  const enPanne = useRef(false);
  useEffect(() => { if (isError) enPanne.current = true; else if (enPanne.current && !isLoading) { enPanne.current = false; qc.refetchQueries({ type: "active", predicate: (q) => q.state.status === "error" }); } }, [isError, isLoading, qc]); // le serveur revient : le reste (réglages, journal, catégories) revient avec lui
  // 19 déc. (Brichel, en visiteur : « Aucune création ») : une création en brouillon n'existe que pour toi ; on te le dit ici, avec un bouton
  const { data: brouillons = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations(), select: (l) => (l || []).filter((x) => x.brouillon), enabled: !!isAdmin });
  const [miseEnLigne, setMiseEnLigne] = useState(false);
  const aPublier = brouillons.filter((c) => !c.sort_le); // une œuvre programmée attend son jour : « Tout publier » ne l'ouvre pas en avance (29 déc.)
  const toutEnLigne = async () => { if (!(await confirmer({ id: aPublier.map((c) => c.id), titre: aPublier.map((c) => c.title).join(", "), mot: "Tout publier", faire: async () => { for (const c of aPublier) await api.put(`/creations/${c.id}/brouillon`, { brouillon: false }); } }))) return; setMiseEnLigne(true); try { await refetch(); } catch (_) { /* la page se remettra à jour toute seule */ } setMiseEnLigne(false); };
  const { data: memberPlan } = useQuery({ queryKey: ["membership-plan"], queryFn: getMembershipPlan });
  const { data: settings, refetch: refetchSettings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  useEffect(() => { const on = () => refetchSettings(); window.addEventListener("sx-settings", on); return () => window.removeEventListener("sx-settings", on); }, [refetchSettings]);
  const { data: homeJournal = [] } = useQuery({ queryKey: ["journal", "home"], queryFn: () => listJournal({ home: 1, limit: 4 }).then((l) => l.filter((e) => e.published)) });
  const { data: journalCats = [] } = useQuery({ queryKey: ["journal-cats"], queryFn: listJournalCategories });

  const [view, setView] = useState("rails");      // rails | map | arcade
  const [query] = useState(""); // la recherche passe par le panneau (StationSearch)
  const [searchOpen, setSearchOpen] = useState(false);
  // Ctrl/Cmd + K : la recherche de la station
  useEffect(() => { const k = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen(true); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);
  const [mapCat, setMapCat] = useState("__all__");
  const [arcCat, setArcCat] = useState("__all__");
  const [arcSel, setArcSel] = useState(0);
  const [studioOpen, setStudioOpen] = useState(false); // true, ou la section de l'éditeur où arriver
  useEffect(() => { const h = (e) => { compo({ on: false, sel: "" }); setStudioOpen(typeof e.detail === "string" && e.detail ? e.detail : true); }; window.addEventListener("nx-studio", h); return () => window.removeEventListener("nx-studio", h); }, []);
  useEffect(() => { if (!isAdmin) return undefined; const t = setTimeout(() => prendsCompo().catch(() => {}), 1500); return () => clearTimeout(t); }, [isAdmin]);
  useEffect(() => { if (!isAdmin) return undefined; const h = () => { setStudioOpen(false); ouvrirCompo(); }; window.addEventListener("nx-composer", h); return () => window.removeEventListener("nx-composer", h); }, [isAdmin]);
  const [univOpen, setUnivOpen] = useState(""); // fenêtre d'un univers
  useEffect(() => { const h = (e) => { sfx("select"); setUnivOpen(e.detail?.name || ""); }; window.addEventListener("nx-univers", h); return () => window.removeEventListener("nx-univers", h); }, []); // eslint-disable-line -- Nexus OS (admin) ouvert par-dessus l'accueil
  const experience = useExperience();
  // Nexus OS : le thème choisit l'ordre des blocs de l'accueil, ceux qu'il montre et leur présentation
  const blocsT = useBlocs(), acc = useAccueil(), { on: compose_, sel: compoSel } = useCompo(), compose = compose_ && isAdmin && experience === "nexus"; const blocs = useMemo(() => blocsAccueil(blocsT, acc), [blocsT, acc]);
  // Sans les rayons Nexus à l'écran (accueil classique, ou bloc Explorer masqué), les objets des blocs ouvrent l'œuvre ici
  const noNexus = experience !== "nexus";
  useEffect(() => { liberer(); }, []);
  const sxRef = useRef(null);
  // Blocs déjà apparus (.vu) et blocs à l'écran (.ecran) : gardés ici pour que React ne les efface pas quand le thème change en direct
  const seenRef = useRef(new Set()); const visRef = useRef(new Set());
  // Entrées au défilement : chaque bloc reçoit .vu juste AVANT d'arriver à l'écran (22 déc. : avant, il fallait 5 % de sa hauteur
  // visible, soit ~150 px de vide pour l'Explorer, puis les étagères surgissaient d'un coup)
  const sorties = useSorties(all); const { isLoading: sortiesQ } = useQuery({ queryKey: ["sorties"], queryFn: () => api.get("/sorties").then((r) => r.data), staleTime: 5 * 60e3, retry: 1 }); const { ready: compteLu } = useAuth();
  const [trop, setTrop] = useState(false); useEffect(() => { const t = setTimeout(() => setTrop(true), 5000); return () => clearTimeout(t); }, []); // un serveur lent ne retient jamais l'accueil plus de cinq secondes
  const habKey = JSON.stringify([acc.page, acc.rangees?.map((r) => r.id), blocs.order, [...blocs.off], blocs.hab, all.length, sorties.length > 0]);
  // (l'accueil peut s'afficher après coup, au retour d'un monde : on attend qu'il soit là, et un filet montre ce qui est déjà à l'écran)
  useEffect(() => {
    let io = null; let tries = 0; let t = null; let safe = null;
    const show = (e) => { e.classList.add("vu"); seenRef.current.add(e.dataset.bloc); };
    const arm = () => {
      const root = sxRef.current; if (!root) { if (tries++ < 30) t = setTimeout(arm, 250); return; }
      const els = [...root.querySelectorAll('.nb[class*="nb-in-"]:not(.vu)')]; if (!els.length) return;
      if (!("IntersectionObserver" in window)) { els.forEach(show); return; }
      io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { rootMargin: "0px 0px 12% 0px", threshold: 0 });
      els.forEach((e) => io.observe(e));
      safe = setTimeout(() => els.forEach((e) => { const r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) show(e); }), 1800);
    };
    arm();
    return () => { clearTimeout(t); clearTimeout(safe); io?.disconnect(); };
  }, [habKey]);
  // Un bloc hors de l'écran met ses animations en pause (classe .ecran quand il est visible)
  useEffect(() => {
    const root = sxRef.current; if (!root || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver((es) => es.forEach((e) => { e.target.classList.toggle("ecran", e.isIntersecting); if (e.isIntersecting) visRef.current.add(e.target.dataset.bloc); else visRef.current.delete(e.target.dataset.bloc); }), { rootMargin: "120px 0px" });
    root.querySelectorAll(".nb").forEach((e) => io.observe(e)); return () => io.disconnect();
  }, [habKey, all.length]);

  const requireProfile = () => { if (!user) { toast.info("Crée un compte pour sauvegarder ton profil partout."); openAuth(); } else setProfileOpen(true); };
  // Le thème en cours d'édition (pas encore enregistré) n'est pas dans la liste : on prend son brouillon
  const themeDraft = useThemeState().draft;
  const themeMeta = useMemo(() => THEMES.find((t) => t.key === theme) || (themeDraft?.key === theme ? themeDraft : null) || THEMES[0], [theme, THEMES, themeDraft]);
  const catLabelByKey = useMemo(() => Object.fromEntries(cats.map((c) => [c.key, c.label])), [cats]);
  const catKanjiByKey = useMemo(() => Object.fromEntries(cats.map((c) => [c.key, c.kanji])), [cats]);
  // LA UNE = uniquement les créations étoilées (multi). Compat : ancien champ unique.
  const featuredIds = useMemo(() => {
    const arr = Array.isArray(settings?.featured_ids) ? settings.featured_ids.filter(Boolean) : [];
    if (arr.length) return arr;
    return settings?.featured_creation_id ? [settings.featured_creation_id] : [];
  }, [settings]);
  const isFeatured = (id) => featuredIds.includes(id);
  const featuredIdsR = useRef(featuredIds); featuredIdsR.current = featuredIds;
  const featuredId = featuredIds[0] || "";
  const isSoon = aVenir;

  // recherche globale
  const filtered = useMemo(() => {
    let list = [...all].sort((a, b) => (a.order || 0) - (b.order || 0));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((x) => (x.title + " " + (x.tagline || "") + " " + (x.synopsis || "")).toLowerCase().includes(q));
    }
    return list;
  }, [all, query]);

  // rails groupés par catégorie, dans l'ordre choisi dans les paramètres
  const rails = useMemo(() => {
    return [...cats]
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((c) => ({ ...c, items: filtered.filter((x) => x.category === c.key) }))
      .concat(cats.length || filtered.length ? [{ key: "__autres__", label: cats.length ? "Autres créations" : "Créations", order: 999, items: filtered.filter((x) => !cats.some((c) => c.key === x.category)) }] : []) // une création dont le rayon n'existe pas (ou plus) reste visible
      .filter((r) => r.items.length);
  }, [cats, filtered]);

  // LA UNE : SEULEMENT les créations étoilées, dans l'ordre d'ajout de l'étoile.
  const une = useMemo(() => lireUne(settings), [settings]); const de = useRef({}); // le hasard : tiré une fois par visite
  const heroes = useMemo(() => {
    if (!featuredIds.length && !une.annonces.length) return [];
    const byId = Object.fromEntries(all.map((x) => [x.id, x]));
    const L = rangUne(une, featuredIds).map((id) => (estAnnonce(id) ? ((a) => a && heroAnnonce(a, byId[a.oeuvre]))(annonceDe(une, id)) : byId[id])).filter((x) => x && dansLesDates(reglageDe(une, x.id))).slice(0, 14);
    return une.ordre === "hasard" ? [...L].sort((a, b) => (de.current[a.id] ??= Math.random()) - (de.current[b.id] ??= Math.random())) : L;
  }, [all, featuredIds, une]);

  useEffect(() => { if (heroIdx >= heroes.length) setHeroIdx(0); }, [heroes.length, heroIdx]);
  // 19 déc. : la une se règle comme un écran de cinéma (UneReglages) : chaque œuvre a son temps, son image ou sa bande-annonce
  const [uneOpen, setUneOpen0] = useState(false); // true, ou { ecran } / { sortie } pour arriver au bon endroit
  // tout se règle dans le même panneau, celui de Composer (1er janv. 2027, Brichel) ; l'ancien accueil garde le sien
  const setUneOpen = useCallback((v) => { if (!v || experience !== "nexus") { setUneOpen0(v); return; } ouvrirCompo(); setTimeout(() => { compo({ sel: "b:une", et: 1, depart: typeof v === "object" ? v : null }); versItem("une"); }, 60); }, [experience]);
  useEffect(() => { if (!isAdmin) return undefined; const f = () => { try { if (sessionStorage.getItem("nx-une") !== "1") return; sessionStorage.removeItem("nx-une"); } catch (_) { return; } setUneOpen(true); }; window.addEventListener("nx-une", f); return () => window.removeEventListener("nx-une", f); }, [isAdmin]); // Mina y emmène, déjà sur l'accueil (lib/agirEquipe.js) ; d'ailleurs, l'effet suivant s'en charge
  // arrivé depuis « Promouvoir » : le réglage de la une s'ouvre tout seul, sur l'annonce de l'œuvre choisie
  useEffect(() => { if (!isAdmin || !settings || isLoading) return; try { const v = sessionStorage.getItem("nx-une"); if (!v) return; sessionStorage.removeItem("nx-une"); setUneOpen(v === "1" ? true : { sortie: JSON.parse(v) }); } catch (_) { /* rien */ } }, [isAdmin, !!settings, isLoading]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const f = (e) => setUneOpen({ sortie: e.detail }); window.addEventListener("nx-annoncer", f); return () => window.removeEventListener("nx-annoncer", f); }, [setUneOpen]);
  const ytDe = (h) => { const s = h && une.slides[h.id]; const v = s && vidOf(s.yt); return v && !window.__NX_PREVIEW ? { v, entier: s.mode === "entier", debut: +s.debut || 0, d: dureeDe(une, h.id) } : null; };
  const heroYt = ytDe(heroes[heroIdx]);
  useEffect(() => {
    if (heroes.length < 2) return undefined;
    const h = heroes[heroIdx]; const y = ytDe(h); const suivant = () => setHeroIdx((i) => (i + 1) % heroes.length);
    if (y && y.entier) { // en entier : on attend la fin de la bande-annonce (le lecteur YouTube le dit), 10 minutes au plus
      const fin = (e) => { if (!/youtube/.test(e.origin || "")) return; let d = e.data; try { d = typeof d === "string" ? JSON.parse(d) : d; } catch (_) { return; } if ((d?.event === "onStateChange" && d.info === 0) || (d?.event === "infoDelivery" && d.info?.playerState === 0)) suivant(); };
      window.addEventListener("message", fin); const t = setTimeout(suivant, 600000); return () => { window.removeEventListener("message", fin); clearTimeout(t); };
    }
    const t = setTimeout(suivant, (h ? dureeDe(une, h.id) : une.defaut) * 1000); return () => clearTimeout(t);
  }, [heroes, heroIdx, une]); // eslint-disable-line react-hooks/exhaustive-deps
  const hero = heroes[heroIdx];
  const tr = useRef({ la: 0, sort: -1 }); if (tr.current.la !== heroIdx) tr.current = { la: heroIdx, sort: tr.current.la }; // celle qui part, pour le passage
  const uneS = (hero && reglageDe(une, hero.id)) || {}; const uneVa = !hero?.annonce || versAnnonce(hero.annonce); // une annonce sans lien ne montre pas de bouton
  const glisseR = useRef(null);
  const doigt = { onTouchStart: (e) => { glisseR.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, onTouchEnd: (e) => { const g = glisseR.current; if (!g || heroes.length < 2) return; const dx = e.changedTouches[0].clientX - g.x, dy = e.changedTouches[0].clientY - g.y; if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return; g.fait = true; setHeroIdx((i) => (i + (dx < 0 ? 1 : heroes.length - 1)) % heroes.length); } };

  // ARCADE : œuvres avec affiche, filtrées
  const arcItems = useMemo(() => {
    let list = filtered.filter((x) => x.has_poster);
    if (arcCat !== "__all__") list = list.filter((x) => x.category === arcCat);
    return list;
  }, [filtered, arcCat]);
  useEffect(() => { setArcSel(0); }, [arcCat]);
  const arcCur = arcItems[arcSel];
  // Garde la tuile sélectionnée visible (clavier, clic, flèches) — sinon on finit "bloqué" hors écran.
  const arcRailRef = useRef(null);
  useEffect(() => {
    const rail = arcRailRef.current; if (!rail || view !== "arcade") return;
    if (arcSel <= 0) { rail.scrollTo({ left: 0, behavior: "smooth" }); return; }
    if (arcSel >= arcItems.length - 1) { rail.scrollTo({ left: rail.scrollWidth, behavior: "smooth" }); return; }
    const tile = rail.children[arcSel];
    if (tile && tile.scrollIntoView) tile.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [arcSel, view, arcItems.length]);

  // clavier (navigation arcade)
  const onKey = useCallback((e) => {
    if (editorOpen || view !== "arcade" || experience === "nexus") return;
    if (e.key === "ArrowRight") { e.preventDefault(); sfx("nav"); setArcSel((i) => Math.min(i + 1, arcItems.length - 1)); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); sfx("nav"); setArcSel((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && arcCur) { window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: arcCur.id } })); }
  }, [editorOpen, view, arcItems.length, arcCur, sfx, nav, experience]);
  useEffect(() => { window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [onKey]);

  useEffect(() => {
    const open = () => setProfileOpen(true);
    window.addEventListener("sx-open-profile", open);
    return () => window.removeEventListener("sx-open-profile", open);
  }, []);

  // actions
  const pushRecent = (id) => { try { const r = JSON.parse(localStorage.getItem("sx_recent") || "[]"); const nx = [id, ...r.filter((x) => x !== id)].slice(0, 8); localStorage.setItem("sx_recent", JSON.stringify(nx)); } catch (_) {} };
  const open = (id) => { pushRecent(id); if (all.some((c) => c.id === id)) { window.dispatchEvent(new CustomEvent("nx-start", { detail: { id } })); return; } sfx("select"); nav(`/oeuvre/${id}`); };
  const ouvrirUne = (h) => { const a = h?.annonce; if (!a) { open(h.id); return; } if (a.lien) { if (/^https:/.test(a.lien)) window.open(a.lien, "_blank", "noopener"); else nav(a.lien); return; }
    if (a.oeuvre) window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: a.oeuvre, unite: /^(chapter|episode)$/.test(a.unite || "") ? { unit: a.unite, uid: a.uid || "", index: (a.index || 1) - 1 } : null } })); };
  // l'Atelier crée, la Station publie : créer ou modifier ouvre l'Atelier
  const openCreate = () => versAtelier(nav, { nouvelle: true });
  const [editSec, setEditSec] = useState("");
  const openEditItem = (it, sec = "") => { setEditing(it); setEditSec(sec); setEditorOpen(true); }; // modifier : le même éditeur, sur place, tout de suite
  // un rechargement : la page de l'œuvre se rouvre où tu étais
  const repris = useRef(false); const locR = useLocation();
  useEffect(() => { if (repris.current || !isAdmin || !all?.length) return; repris.current = true; const cid = repriseFiche(locR.pathname); const it = cid && all.find((x) => x.id === cid); if (it) openEditItem(it); }, [isAdmin, all]); // eslint-disable-line react-hooks/exhaustive-deps
  // les objets des blocs (accès rapide, univers…) ont aussi Modifier et Mettre à la une au clic droit, pour l'admin
  useEffect(() => { setBlocAdmin(isAdmin ? { edit: (it, sec) => openEditItem(it, sec), feature: (it) => setFeaturedItemR.current?.(it), featured: (id) => featuredIdsR.current.includes(id) } : null); return () => setBlocAdmin(null); }, [isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps
  const doDeleteItem = async (it) => {
    if (!it || !window.confirm(`Supprimer « ${it.title} » ?`)) return;
    await deleteCreation(it.id); toast.success("Supprimé"); refetch();
  };
  const setFeaturedItem = async (it) => {
    if (!settings || !it) return;
    const cur = Array.isArray(settings.featured_ids) ? settings.featured_ids.filter(Boolean)
      : (settings.featured_creation_id ? [settings.featured_creation_id] : []);
    const on = cur.includes(it.id);
    const nextArr = on ? cur.filter((x) => x !== it.id) : [...cur, it.id];
    // On écrit la liste ET l'ancien champ (1er élément) pour rester compatible backend.
    await updateSettings({ ...settings, featured_ids: nextArr, featured_creation_id: nextArr[0] || "" });
    toast.success(on ? "Retirée de la une" : "⭐ Mise à la une ✓");
    refetchSettings();
  };
  const setFeaturedItemR = useRef(null); setFeaturedItemR.current = setFeaturedItem;

  const ambiance = (it) => { try { sfx("select"); if (playAmbient && it) playAmbient(it.id); } catch (_) {} };

  // ---- Carte : positions des catégories autour d'un centre ----
  const mapNodes = useMemo(() => {
    const n = cats.length;
    const nodes = cats.map((c, i) => {
      const ang = (i / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2;
      return { key: c.key, label: c.label, kanji: c.kanji, x: 50 + Math.cos(ang) * 32, y: 50 + Math.sin(ang) * 32 };
    });
    nodes.push({ key: "__all__", label: "Tout", kanji: "全", x: 50, y: 50 });
    return nodes;
  }, [cats]);
  const mapItems = useMemo(() => (mapCat === "__all__" ? filtered : filtered.filter((x) => x.category === mapCat)), [filtered, mapCat]);

  // ---- prochaine sortie / reprendre / journal ----
  const toutes = useMemo(() => (isAdmin ? [...all, ...brouillons] : all), [all, brouillons, isAdmin]); const prochaine = useProchaine(toutes, isAdmin); const [regle, setRegle] = useState(null);
  const resumeItems = useMemo(() => {
    let ids = []; try { ids = JSON.parse(localStorage.getItem("sx_recent") || "[]"); } catch (_) {}
    return ids.map((id) => all.find((x) => x.id === id)).filter(Boolean).slice(0, 6);
  }, [all]);

  const compte = <ProchaineSortie s={prochaine} kanji={themeMeta.kanji} admin={isAdmin && compose} ouvrir={open} planning={() => nav("/planning")} relire={() => { refetch(); ["sorties", "roadmap"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); }} programmer={() => setRegle("neuf")} regler={(x) => setRegle(x.cachee ? { ...x, montrer: true } : x)} />;
  const formeUne = { cadre: "cadre", eventail: "eventail", affiche: "eventail", plein: "plein", ecran: "ecran", deborde: "deborde" }[acc.mod.une || settings?.demarrage?.une_forme || une.forme || blocs.v.une] || "plein"; /* sans choix de l'artiste, chaque thème a la sienne ; l'ancienne « Affiche » est devenue l'éventail */ const evt = formeUne === "eventail"; const debout = (h) => h && !h.annonce && !h.has_bg && !enAffiche(h, une); const heroImg = imageUne(hero, une) || null; const uneLarge = heroes.some((h) => enAffiche(h, une)); // une affiche composée : l'écran passe en 16/9, rien n'est coupé

  // 30 déc. (Brichel) : « Écran » est un carrousel plein cadre, le texte sur l'image, des traits sur le côté qui se remplissent jusqu'à la suivante
  const plein = formeUne === "plein" && !!heroImg;

  let gi = 0; // compteur d'index global pour les affiches

  // Barre de l'explorateur (recherche, thèmes, choix de la vue) : la même en Classique et en Nexus
  const explorerBar = (<>
        {/* EXPLORER */}
        <div className="seclabel sx-explore-head">
          <div className="lt"><h2>Explorer</h2><span className="kj">探</span></div>
          {experience === "nexus" ? null : <span className="all mono">RAILS · CARTE · ARCADE</span>}
        </div>

        {/* RECHERCHE */}
        <div className="sx-search">
          <button type="button" className="field sx-search-open" onClick={() => { sfx("nav"); setSearchOpen(true); }} data-testid="home-search-open">
            <IoSearch size={18} style={{ color: "var(--brand)" }} />
            <span>Chercher une œuvre, un chapitre</span>
            <kbd>Ctrl K</kbd>
          </button>
        </div>

        {/* VIEW TOGGLE */}
        {experience !== "nexus" && <div className="vtog">
          {[["rails", "⊞ Rails"], ["map", "✦ Carte"], ["arcade", "▶ Vitrine"]].map(([v, label]) => (
            <button key={v} aria-pressed={view === v} onClick={() => { sfx("nav"); setView(v); }}>{label}</button>
          ))}
        </div>}

  </>);


  // Les blocs de l'accueil (Nexus OS) : chacun est rendu à sa place selon l'ordre du thème
  const heroCat = hero ? hero.annonce ? hero.annonce.sur || "Annonce" : `${catLabelByKey[hero.category] || hero.category || "Station"}${isFeatured(hero.id) ? " · À la une" : ""}` : "";
  const videoUne = heroYt && <div className="vp-yt" key={hero.id + heroYt.v} data-testid="une-video"><iframe title={`Bande-annonce · ${hero.title}`} allow="autoplay; encrypted-media" onLoad={(e) => { try { e.currentTarget.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1 }), "*"); } catch (_) { /* rien */ } }}
                  src={`https://www.youtube-nocookie.com/embed/${heroYt.v}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}${heroYt.debut ? `&start=${heroYt.debut}` : ""}${!heroYt.entier ? `&end=${heroYt.debut + heroYt.d + 1}` : ""}`} /></div>;
  // le journal encore vide montre les images de la Station (ses œuvres, puis les décors de son thème), jamais un carré de couleur
  const calJ = themeDef(theme)?.bg?.layers || {}, tuiles = [...new Set([...all.filter((x) => x.has_bg && !x.coming_soon).slice(0, 2).map((x) => bgUrl(x.id, x.updated_at)), ...[calJ.decor, ...(calJ.decors || [])].map(decorOf).filter(Boolean).map((d) => d.thumb || d.full)])].slice(0, 4);
  // toucher l'image de la une ouvre la fiche de l'œuvre, comme partout ; « Entrer » y va tout de suite
  const ficheUne = (h) => { if (glisseR.current?.fait) { glisseR.current = null; return; } if (experience === "nexus" && !h.annonce) window.dispatchEvent(new CustomEvent("nx-fiche", { detail: { id: h.id } })); else ouvrirUne(h); };
  const crayonUne = (th) => isAdmin && !compose && <button type="button" className={"unp-cr" + (th ? " th" : "")} onClick={(e) => { e.stopPropagation(); ouvrirCompo(); setTimeout(() => { compo({ sel: "b:une", et: 0 }); versItem("une"); }, 60); }} aria-label="Modifier la une" title="Modifier la une" data-testid="une-regler"><IoCreateOutline size={20} /></button>;
  // la une garde la même hauteur d'une œuvre à l'autre : la plus longue décide, et la page dessous ne bouge plus
  const uneR = useRef(null), hautR = useRef({ c: "", h: 0 }); const heroCle = `${formeUne}|${experience}|${theme}`;
  useLayoutEffect(() => { const e = uneR.current, m = e?.querySelector(".hmeta"); if (!m || evt) { e?.style.removeProperty("--hm"); return; } const M = hautR.current, c = heroCle + "|" + window.innerWidth; if (M.c !== c) { M.c = c; M.h = 0;
      const k = m.cloneNode(true), t = k.querySelector("h1"), p = k.querySelector("p"); k.style.cssText = `position:absolute;visibility:hidden;min-height:0;left:0;top:0;width:${m.offsetWidth}px`; e.append(k); heroes.forEach((h) => { if (t) t.textContent = h.title; if (p) p.textContent = reglageDe(une, h.id).phrase || h.tagline || h.synopsis || ""; M.h = Math.max(M.h, k.offsetHeight); }); k.remove(); } e.style.setProperty("--hm", "0px"); M.h = Math.max(M.h, m.offsetHeight); e.style.setProperty("--hm", M.h + "px"); }, [hero?.id, heroCle, evt, hero?.title, uneS.phrase, window.innerWidth]); // eslint-disable-line react-hooks/exhaustive-deps
  const reglerNom = () => { ouvrirCompo(); setTimeout(() => { if (!shownBlocs.includes("entete")) glisse(0, "entete"); compo({ sel: "b:entete", et: 1 }); versItem("entete"); }, 60); };
  const S = {
    entete: (<>
          {/* LA BANNIÈRE : le nom de la Station, un sous-titre, une image ou non (à la place du nom et de la phrase du thème) */}
          <Banniere isAdmin={isAdmin} onCrayon={experience === "nexus" ? () => reglerNom() : undefined} />
    </>),
    une: (<>
          {uneOpen && isAdmin && <UneReglages depart={typeof uneOpen === "object" ? uneOpen : null} sorties={sorties} settings={settings} all={all} featured={featuredIds} onClose={() => setUneOpen(false)} onChange={(n) => qc.setQueryData(["settings"], n)} onOuvrir={openEditItem} onFait={() => refetch()} />}
          {/* LA UNE */}
          {hero && plein && <UnePleine heroes={heroes} idx={heroIdx} sort={tr.current.sort} une={une} video={videoUne || null} doigt={doigt} duree={heroYt?.entier ? 0 : dureeDe(une, hero.id)} enTete={(acc.page || blocs.order.filter((k) => !blocs.off.has(k))).indexOf("une") === 0}
            sur={hero.annonce ? heroCat : `${catLabelByKey[hero.category] || "Station"} · À la une`} admin={crayonUne()} onFiche={() => ficheUne(hero)} bouton={uneVa ? uneS.bouton || (hero.annonce ? "Découvrir" : "Entrer") : ""} onAller={(i) => { sfx("nav"); setHeroIdx(i); }} onOuvrir={() => { if (glisseR.current?.fait) { glisseR.current = null; return; } ouvrirUne(hero); }} onAmbiance={hero.annonce ? null : () => ambiance(hero)} />}
          {hero && !plein && (
            <section ref={uneR} className={"hero p-" + (une.passage || "fondu") + (evt ? " une-ev" : (formeUne === "cadre" ? " une-cadre" : "") + (uneLarge ? " une-large" : "") + (enAffiche(hero, une) && !heroYt ? " une-aff" : "")) + (uneS.titre === "non" ? " sans-titre" : "")}>
              {evt ? <UneEventail heroes={heroes} idx={heroIdx} une={une} video={videoUne || null} doigt={doigt} onAller={(i) => { sfx("nav"); setHeroIdx(i); }} onOuvrir={ficheUne}
                surMot={(h) => (h.annonce ? h.annonce.sur || "Annonce" : catLabelByKey[h.category] || "")} /> : formeUne === "deborde" ? <UneDeborde heroes={heroes} idx={heroIdx} une={une} doigt={doigt} onAller={(i) => { sfx("nav"); setHeroIdx(i); }} onOuvrir={ficheUne} /> :
              <div className={"viewport" + (heroImg ? " himg" : "")} {...doigt} onClick={() => ficheUne(hero)}
                style={{ background: `radial-gradient(85% 120% at 74% 6%, var(--glow), transparent 55%), linear-gradient(160deg, var(--bg-secondary), var(--bg-primary))` }}>
                {heroes.map((h, i) => {
                  const im = imageUne(h, une, 900);
                  return im ? (
                    <div key={h.id} className={"vp-slot" + (i === heroIdx ? " la" : i === tr.current.sort ? " sort" : "")}>
                      <div className="vp-blur" style={{ backgroundImage: `url(${im})` }} />
                      <div className="vp-img" style={{ backgroundImage: `url(${im})` }} />
                      {i === heroIdx && !heroYt && enAffiche(h, une) && <AfficheVive it={h} kind="une" ajuste="contain" />}
                    </div>
                  ) : null;
                })}
                {videoUne}
                {!heroYt && <><div className="vp-shade" />
                <span className="idx mono">{String(heroIdx + 1).padStart(3, "0")} / {String(heroes.length).padStart(2, "0")}</span>
                <span className="tick t1" /><span className="tick t2" />
                {!heroImg && <div className="ring" />}
                {!heroImg && <div className="k2">{hero.kanji || themeMeta.kanji}</div>}
                <div className="film" aria-hidden="true" /><div className="scan" />
                {heroes.length > 1 && <div className="hdots">{heroes.map((h, i) => <i key={h.id} className={i === heroIdx ? "on" : ""} onClick={(e) => { e.stopPropagation(); sfx("nav"); setHeroIdx(i); }} />)}</div>}</>}
              </div>}
              <div className="hmeta herofade" key={hero.id}>
                {heroes.length > 1 && !evt && <div className="hdots hdots-yt hdots-une">{heroes.map((h, i) => <i key={h.id} className={i === heroIdx ? "on" : ""} onClick={(e) => { e.stopPropagation(); sfx("nav"); setHeroIdx(i); }} />)}</div>}
                {!evt && <div className="cat mono"><b>{hero.annonce ? heroCat : catLabelByKey[hero.category] || hero.category || "STATION"}</b>{isFeatured(hero.id) ? " · À LA UNE" : ""}</div>}
                {uneS.titre !== "non" && !evt && <h1>{hero.title}</h1>}
                <p>{uneS.phrase || hero.tagline || hero.synopsis || ""}</p>
                <div className="herobtns">
                  {uneVa && <span className="btn p" onClick={() => ouvrirUne(hero)}>{uneS.bouton || (hero.annonce ? "Découvrir" : "Entrer dans l'univers")} <span className="ar">→</span></span>}
                  {!hero.annonce && <span className="btn s" onClick={() => ambiance(hero)}><span className="ar">▷</span> Ambiance</span>}{experience === "nexus" && crayonUne(true)}
                </div>
                {memberPlan?.enabled && !membershipActive && (
                  <div className="herobtns">
                    <span className="btn s" onClick={() => { sfx("select"); nav("/soutien"); }} style={{ borderColor: "var(--accent)", color: "var(--accent)" }}>
                      Soutiens la station <IoArrowForward size={15} />
                    </span>
                  </div>
                )}
              </div>
            </section>
          )}
    </>),
    sortie: compte,
    rapide: <HomeBloc k="rapide" v={blocs.v.rapide} all={all} cats={cats} featured={featuredIds} />,
    explorer: (<>
          {/* REPRENDRE */}
          {experience !== "nexus" && blocs.off.has("rapide") && resumeItems.length > 0 && (
            <section className="sx-resume">
              <div className="seclabel"><div className="lt"><h2>Reprendre</h2><span className="kj">続</span></div></div>
              <div className="resume">
                {resumeItems.map((it) => (
                  <article key={it.id} className="rcard" onClick={() => open(it.id)}>
                    <div className={"rv2" + (it.has_poster ? " bimg" : "")} style={it.has_poster ? { backgroundImage: `url(${posterUrl(it.id, it.updated_at, 360)})` } : undefined}><span className="play">▶</span></div>
                    <div className="ri"><div className="rt">{it.title}</div><div className="rs mono">{(catLabelByKey[it.category] || "").toUpperCase()}</div></div>
                  </article>
                ))}
              </div>
            </section>
          )}


          {experience !== "nexus" && (<>
          {explorerBar}

          {filtered.length === 0 && <EtatListe etat={etatListe} query={query} />}

          {/* ---------- RAILS ---------- */}
          {view === "rails" && (
            <div>
              {rails.map((r) => (
                <section className="rail" key={r.key}>
                  <div className="seclabel">
                    <div className="lt"><h2>{r.label}</h2><span className="kj">{r.kanji}</span></div>
                    <span className="all mono">{r.items.length} ŒUVRE{r.items.length > 1 ? "S" : ""}</span>
                  </div>
                  <div className="scroller">
                    {r.items.map((it) => (
                      <Poster key={it.id} it={it} idx={++gi} catLabel={r.label} soon={isSoon(it)} isAdmin={isAdmin}
                        featured={isFeatured(it.id)} onOpen={() => open(it.id)}
                        onEdit={() => openEditItem(it)} onDelete={() => doDeleteItem(it)} onFeature={() => setFeaturedItem(it)} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* ---------- CARTE ---------- */}
          {view === "map" && (
            <div>
              <div className="seclabel" style={{ marginTop: 14 }}>
                <div className="lt"><span className="mono" style={{ fontSize: 9.5, letterSpacing: ".14em", color: "var(--faint)" }}>// CHOISIS UN SECTEUR</span></div>
              </div>
              <div className="const">
                <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
                  {mapNodes.filter((n) => n.key !== "__all__").map((n) => (
                    <line key={n.key} x1="50%" y1="50%" x2={`${n.x}%`} y2={`${n.y}%`} stroke="var(--border-c)" strokeWidth="1" />
                  ))}
                </svg>
                {mapNodes.map((n) => (
                  <div key={n.key} className={"cnode" + (mapCat === n.key ? " sel" : "")}
                    onClick={() => { sfx("select"); setMapCat(n.key); }}
                    style={{ position: "absolute", left: `${n.x}%`, top: `${n.y}%`, transform: "translate(-50%,-50%)", cursor: "pointer", textAlign: "center" }}>
                    <div className="cdisc">{n.kanji}</div>
                    <div className="cnm">{n.label}</div>
                  </div>
                ))}
              </div>
              <div className="mapres">
                <div className="scroller">
                  {mapItems.map((it) => (
                    <Poster key={it.id} it={it} idx={++gi} catLabel={catLabelByKey[it.category]} soon={isSoon(it)} isAdmin={isAdmin}
                      featured={isFeatured(it.id)} onOpen={() => open(it.id)}
                      onEdit={() => openEditItem(it)} onDelete={() => doDeleteItem(it)} onFeature={() => setFeaturedItem(it)} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------- ARCADE ---------- */}
          {view === "arcade" && (
            <div className="arc">
              <div className="arc-filters">
                {[{ key: "__all__", label: "Tout" }, ...cats].map((c) => (
                  <button key={c.key} className={"arc-chip" + (arcCat === c.key ? " on" : "")} onClick={() => { sfx("nav"); setArcCat(c.key); }}>{c.label}</button>
                ))}
              </div>
              <div className="arc-stage">
                {arcCur && <div className="arc-bgblur" key={"b" + arcCur.id} style={{ backgroundImage: `url(${posterUrl(arcCur.id, arcCur.updated_at, 160)})` }} />}
                {arcCur && <div className="arc-bgimg" key={"i" + arcCur.id} style={{ backgroundImage: `url(${posterUrl(arcCur.id, arcCur.updated_at, 900)})` }} />}
                <div className="arc-shade" />
                <div className="arc-info">
                  <div className="arc-k mono">◆ {arcCur ? (catKanjiByKey[arcCur.category] || themeMeta.kanji) : themeMeta.kanji}</div>
                  <h2>{arcCur ? arcCur.title : "—"}</h2>
                  <div className="arc-sub">{arcCur ? `${(catLabelByKey[arcCur.category] || "").toUpperCase()} · ${arcCur.tagline || ""}` : "Aucune affiche dans ce secteur"}</div>
                  {arcCur && <span className="arc-play" onClick={() => open(arcCur.id)}><IoPlay size={14} style={{ marginRight: 6 }} /> Ouvrir</span>}
                </div>
              </div>
              <div className="arc-railwrap">
                <button className="arc-nav prev" aria-label="Précédent" onClick={() => { sfx("nav"); setArcSel((i) => Math.max(0, i - 1)); }}>‹</button>
                <div className="arc-rail" ref={arcRailRef}>
                  {arcItems.map((it, i) => (
                    <div key={it.id} className={"arc-tile" + (i === arcSel ? " on" : "")}
                      style={{ backgroundImage: `url(${posterUrl(it.id, it.updated_at, 360)})` }}
                      onClick={() => { sfx("nav"); setArcSel(i); }} />
                  ))}
                </div>
                <button className="arc-nav next" aria-label="Suivant" onClick={() => { sfx("nav"); setArcSel((i) => Math.min(arcItems.length - 1, i + 1)); }}>›</button>
              </div>
            </div>
          )}

          </>)}
    </>),
    univers: <HomeBloc k="univers" v={blocs.v.univers} all={all} cats={cats} featured={featuredIds} />,
    journal: (<>
          {/* ---------- JOURNAL DE BORD ---------- */}
          <section className="sx-journal">
            <div className="seclabel"><div className="lt"><h2>Journal de bord</h2><span className="kj">録</span></div><span className="all mono" data-testid="home-journal-all" onClick={() => { sfx("nav"); nav("/journal"); }}>TOUT VOIR →</span></div>
            <div className="bts" data-testid="home-journal">
              {homeJournal.length ? homeJournal.map((e) => {
                const c = journalCats.find((k) => k.id === e.category_id);
                return (
                  <article key={e.id} className="btc" data-testid={`home-journal-${e.id}`} onClick={() => openJournal(e)}>
                    <div className={"bv" + (e.cover ? " bimg" : "")} style={e.cover ? { backgroundImage: `url(${mediaUrl(e.cover)})`, backgroundSize: "cover", backgroundPosition: "center" } : { "--c1": c?.color || "#2b3a60", "--c2": "#0a1020" }}><span className="tag">{(c?.name || "JOURNAL").toUpperCase()}</span></div>
                    <div className="bi"><div className="bt">{e.title}</div><div className="bs">{fmtJournalDate(e.date).toUpperCase()}</div></div>
                  </article>
                );
              }) : JOURNAL_SECTIONS.map((s, i) => (
                <article key={s.title} className="btc" onClick={() => { sfx("select"); nav(s.route); }}>
                  <div className={"bv" + (tuiles[i] ? " bimg" : "")} style={tuiles[i] ? { backgroundImage: `url("${tuiles[i]}")`, backgroundSize: "cover", backgroundPosition: "center" } : { "--c1": s.c1, "--c2": s.c2 }}><span className="tag">{s.tag}</span></div>
                  <div className="bi"><div className="bt">{s.title}</div><div className="bs">{s.sub}</div></div>
                </article>
              ))}
            </div>
          </section>
    </>),
    vision: <HomeVision nexus={experience === "nexus"} />,
    embarquement: (<>
          {/* ---------- CARTE D'EMBARQUEMENT ---------- */}
          <section className="sx-pass-wrap">
            <div className="seclabel"><div className="lt"><h2>Carte d'embarquement</h2><span className="kj">搭乗</span></div></div>
            <div className="boarding" data-testid="home-boarding-pass" onClick={() => { sfx("select"); if (!user) openAuth("register"); else setProfileOpen(true); }}>
              <div className="bp-main">
                <div className="bp-k mono">STATION NEXUS · EMBARQUEMENT</div>
                <div className="bp-name">{membershipActive ? "Membre à bord" : "Explorateur libre"}</div>
                <div className="bp-subline mono">{membershipActive ? "ACCÈS COMPLET À TOUS LES UNIVERS" : "ACCÈS LIBRE · SOUTIENS POUR EMBARQUER"}</div>
                <div className="bp-row">
                  <div className="bp-c"><b>{all.length}</b><span>UNIVERS</span></div>
                  <div className="bp-c"><b>{cats.length}</b><span>SECTEURS</span></div>
                  {prochaine?.at && <div className="bp-c"><b>{new Date(prochaine.at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }).toUpperCase()}</b><span>PROCHAINE SORTIE</span></div>}
                </div>
              </div>
              <div className="bp-stub">
                <div className="bp-k mono">PORTE</div>
                <div className="bp-gate">{membershipActive ? "A1" : "—"}</div>
                <span className="bp-cta">{!user ? "Créer mon compte" : "Mon profil"} <IoArrowForward size={14} /></span>
              </div>
            </div>
          </section>
    </>),
    soutien: (<>
          {/* ---------- SOUTIEN À LA STATION ---------- */}
          <Soutien v={blocs.v.soutien} kanji={themeMeta.kanji} all={all} nom={settings?.name || "cette Station"} compose={compose} />
    </>),
  };
  // La page entière est une seule liste : les blocs et les rangées, dans l'ordre que l'artiste veut
  const nexusOn = experience === "nexus";
  const rayonsL = useMemo(() => [...cats].sort((a, b) => (a.order || 0) - (b.order || 0)).map((c) => ({ key: c.key, label: c.label, kanji: c.kanji, list: all.filter((x) => x.category === c.key).sort((a, b) => (a.order || 0) - (b.order || 0)).map((it) => ({ id: it.id, it })) })).filter((r) => r.list.length), [cats, all]);
  const plan = useMemo(() => (nexusOn ? pageDe(blocs, acc, rangeesDepart({ vue: vueDe(settings), montres: genresDe(settings, rayonsL), objets: !!settings && !enCartes(settings), look: blocs })) : { page: blocs.order.filter((k) => !blocs.off.has(k) && k !== "sorties"), rangees: [] }), [nexusOn, blocs, acc, settings, rayonsL]);
  if (nexusOn) pageVue(plan);
  const parId = useMemo(() => Object.fromEntries(plan.rangees.map((r) => [r.id, r])), [plan]), premiereR = plan.page.find((k) => estRangee(k) && parId[idDe(k)] && !parId[idDe(k)].s.r);
  const shownBlocs = plan.page;
  // 22 déc. (Brichel : « des étagères qui pop d'un coup, pas très agréable ») : chaque bloc retient sa hauteur.
  // Tant que les œuvres et les réglages arrivent, il garde sa place ; il se remplit ensuite sans rien pousser.
  const pret = !isLoading && !!settings;
  const ecranT = typeof window !== "undefined" && window.innerWidth < 600 ? "t" : "p";
  const hRef = useRef(null);
  if (hRef.current === null) { try { hRef.current = JSON.parse(localStorage.getItem("nx_nb_h") || "{}") || {}; } catch (_) { hRef.current = {}; } }
  useEffect(() => {
    if (!pret) return undefined;
    const t = setTimeout(() => { const root = sxRef.current; if (!root) return; const m = {};
      root.querySelectorAll(".nb[data-bloc]").forEach((e) => { const h = Math.round(e.getBoundingClientRect().height); if (h > 0) m[e.dataset.bloc] = h; });
      try { localStorage.setItem("nx_nb_h", JSON.stringify({ ...hRef.current, [ecranT]: m })); } catch (_) { /* rien */ } }, 2500);
    return () => clearTimeout(t);
  }, [pret, habKey, ecranT]);
  const garde = (k) => { const h = !pret && hRef.current?.[ecranT]?.[k]; return h ? { minHeight: h } : undefined; };
  // Habillage du bloc : présentation, largeur, fond, titre, entrée, espace
  const nbCls = (k) => { const h = blocs.hab[k] || {}; return ["nb", "nb-" + (estNote(k) ? "texte" : k), "nb-v-" + blocs.v[k], h.largeur && "nb-w-" + h.largeur, h.fond && "nb-f-" + h.fond, h.titre && "nb-t-" + h.titre, h.entree && "nb-in-" + h.entree, h.espace && "nb-s-" + h.espace, acc.hab[k]?.fond === "" || (acc.hab[k]?.fond === undefined && acc.hab.tous?.fond === "") ? "nb-nu" : "", h.nom === "non" && "nb-st", clsFond(h).trim(), seenRef.current.has(k) && "vu", visRef.current.has(k) && "ecran"].filter(Boolean).join(" "); };
  const nbClsR = (k) => { const e = blocs.hab.explorer || {}, h = { ...e, ...habDe(acc, k) }, nu = habDe(acc, k).fond === ""; return ["nb nb-explorer nb-v-rayons", h.fond && "nb-f-" + h.fond, h.entree && "nb-in-" + h.entree, h.espace && "nb-s-" + h.espace, nu && "nb-nu"].filter(Boolean).join(" ") + " nb-rangee" + clsFond(h) + (seenRef.current.has(k) ? " vu" : "") + (visRef.current.has(k) ? " ecran" : ""); };
  const objR = (r) => oeuvresDe(r, rayonsL, rayonsL.flatMap((x) => x.list), { reprendre: [], coeurs: [], nouveautes: [] });
  const barre = (k, i) => { const r = estRangee(k) && parId[idDe(k)], n = shownBlocs.length; return r ? <Barre k={k} nom={nomDe(r, rayonsL, objR(r).length)} dit={dispoDit(r, r.s.r ? 9 : objR(r).length)} haut={!i} bas={i === n - 1} onRegler={() => regler(r.id)} /> : <Barre k={k} nom={(estNote(k) && acc.notes[k]?.t) || blocOf(k).label} haut={!i} bas={i === n - 1} dit={blocOf(k).v.find(([x]) => x === blocs.v[k])?.[1]} onRegler={() => { compo({ sel: "b:" + k, et: 0 }); versItem(k); }} />; };
  // « Modifier » : chaque réglage de l'accueil avec l'image de ce qu'il montre aujourd'hui, jamais deux fois la même
  const lignesModifier = () => {
    const prises = new Set(), prend = (...L) => { const u = L.filter(Boolean).find((x) => !prises.has(x)); if (u) prises.add(u); return u || ""; };
    const oeuvre = (it, w = 900) => (!it ? "" : it.has_bg || it.has_poster ? imageUne(it, une, w) : ""), autres = () => all.filter((x) => x.has_bg).map((x) => oeuvre(x)), debout = (it) => !!it && !it.has_bg && !enAffiche(it, une);
    const def = themeDef(theme), cal = def?.bg?.layers || {}, decors = [cal.decor, ...(cal.decors || [])].map(decorOf).filter(Boolean).map((d) => d.full || d.thumb), neuve = sorties?.[0];
    const jour = (d) => new Date(d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }), va = (n, detail) => () => window.dispatchEvent(new CustomEvent(n, { detail }));
    const n = aPublier.length; return [
      { id: "composer", nom: "Composer la page", kanji: "列", image: prend(...decors, ...autres()), dit: "L'ordre, les rangées, ce que je glisse entre", f: ouvrirCompo },
      { id: "une", nom: "La une", kanji: "表", image: prend(heroImg, oeuvre(hero), ...autres()), flou: debout(hero), dit: hero ? hero.title : "Rien à la une", f: () => setUneOpen(true) },
      { id: "sortie", nom: "La prochaine sortie", kanji: "来", image: prend(oeuvre(prochaine?.it), ...decors, ...autres()), flou: debout(prochaine?.it), dit: prochaine ? [prochaine.titre, prochaine.at && jour(prochaine.at)].filter(Boolean).join(", ") : "Aucune date", f: () => setRegle(prochaine || "neuf") },
      { id: "theme", nom: "Le thème", kanji: "彩", image: prend(...decors), dit: themeMeta.name, f: va("nx-studio") },
      { id: "effets", nom: "Les effets", kanji: "効", image: prend(...autres(), ...decors), dit: "Ombres, grain, lucioles, braises, titres de chapitre", f: va("nx-studio", "effets") },

      { id: "nom", nom: "Le nom de la Station", kanji: "名", image: prend(...decors, ...autres()), dit: settings?.banniere_titre || settings?.name || "Station", f: reglerNom },
      { id: "fiche", nom: "La fiche d'une œuvre", kanji: "頁", image: prend(...autres(), ...decors), dit: `${FICHES.find(([k]) => k === acc.ftype)[1]}, ${acc.fiche === "plein" ? "en plein écran" : "en panneau"}`, f: () => { ouvrirCompo(); setTimeout(() => compo({ sel: "fiche" }), 60); } },
      neuve && { id: "annonce", nom: "Annoncer une sortie", kanji: "報", image: prend(oeuvre(neuve.it), ...autres()), flou: debout(neuve.it), dit: neuve.it?.title || "Ta dernière sortie", f: va("nx-annoncer", neuve) },
      n > 0 && { id: "brouillons", nom: n > 1 ? `Mes ${n} brouillons` : "Mon brouillon", kanji: "稿", image: prend(...aPublier.map((x) => oeuvre(x)), ...autres()), flou: debout(aPublier[0]), dit: n > 1 ? "Tout mettre en ligne" : aPublier[0].title, f: () => (n > 1 ? toutEnLigne() : openEditItem(aPublier[0])) },
    ].filter(Boolean);
  };
  const outils = isAdmin && experience === "nexus" && !compose && <Modifier lignes={lignesModifier()} />;
  const sxCls = "sx-exp" + (experience === "nexus" ? " acx" + (blocs.sol != null ? " solm" + (blocs.sol < 60 ? " solb" : "") : "") : "") + (blocs.repos ? " ob-r-" + blocs.repos : "") + (blocs.survol ? " ob-h-" + blocs.survol : "") + (blocs.etagere ? " et-" + blocs.etagere : "");

  // 31 déc. (Brichel : « clignotant partout ») : l'accueil paraît d'un bloc, une fois ses œuvres et ses réglages lus ; en panne, il se montre et le dit
  const attend = (!pret || sortiesQ || !compteLu) && !trop && !failureCount && !isError;
  return (
    <div className={attend ? "home-attend" : undefined} style={{ minHeight: "calc(100vh / var(--uiz, 1))", background: "transparent", color: "var(--text-primary)", position: "relative" }}>{attend && <AttentePage />}
      <div style={{ position: "relative", zIndex: 1, overflowX: "clip" }}>{/* la une et le rayon vont d'un bord à l'autre : rien ne doit élargir la page d'un téléphone */}
      <TopBar onAdd={openCreate} onProfile={requireProfile} />
      {searchOpen && <StationSearch onClose={() => setSearchOpen(false)} />}
      {tapeId && <JournalOverlay id={tapeId} onClose={() => setTapeId("")} />}
      {regle && <ReglerSortie d={regle === "neuf" ? null : regle} creations={toutes} onClose={() => setRegle(null)} versPage={(d) => openEditItem(d.it, d.genre === "suite" ? "content" : "date")} />}

      <div className={sxCls} ref={sxRef} style={blocs.sol != null ? { "--so": blocs.sol + "%" } : undefined}>
        {!shownBlocs.includes("sortie") && settings?.home_countdown_enabled !== false && prochaine?.at && !prochaine.cachee && <div className={nbCls("sortie")}>{compte}</div>}
        {!isAdmin && !shownBlocs.includes("une") && <PorteAtelier />}
        {(() => { let rang = -1; const corps = shownBlocs.map((k, i) => { const r = estRangee(k) && parId[idDe(k)]; if (estRangee(k) && !r) return null; if (r && !r.s.r) rang++; return <Fragment key={k}>{compose && <><Glisser i={i} /><div className="cbr-w" data-item={k}>{barre(k, i)}</div></>}{r
          ? <div className={nbClsR(k)} data-bloc={k} data-item={compose ? undefined : k} data-label={nomDe(r, rayonsL, 2)} style={garde(k)}><FondBloc h={{ ...blocs.hab.explorer, ...habDe(acc, k) }} /><div className="nx-root ax-view"><RangeeDePage r={r} rang={r.s.r ? -1 : rang} premiere={k === premiereR} /></div></div>
          : <div className={nbCls(k)} data-bloc={k} data-label={blocOf(k).label} style={garde(k)}><FondBloc h={blocs.hab[k]} />{estNote(k) ? <TexteImage k={k} v={blocs.v[k] || "cote"} compose={compose} /> : S[k]}{isAdmin && nexusOn && !compose && !["une", "entete"].includes(k) && <CrayonBloc nom={blocOf(k).label} k={k} v={blocs.v[k]} />}</div>}{k === "une" && !isAdmin && <PorteAtelier />}</Fragment>; });
          const bout = compose && <Glisser i={shownBlocs.length} />, rien = !all.length && <EtatListe etat={etatListe} query="" />;
          return nexusOn ? <NexusHome all={all} cats={cats} settings={settings} sorties={sorties} fiche={acc.fiche} ftype={acc.ftype} onChercher={() => { sfx("nav"); setSearchOpen(true); }} onEditItem={isAdmin ? openEditItem : undefined} onFeature={isAdmin ? setFeaturedItem : undefined} isFeatured={isFeatured}>{corps}{bout}{rien}</NexusHome> : corps; })()}
      </div>

      </div>

      {outils}
      {noNexus && <ContextMenuHost />}
      {editorOpen && editing && <Suspense fallback={<Attente />}><OeuvreFiche key={editing.id} initial={editing} categories={cats} sec={editSec || undefined} onClose={() => setEditorOpen(false)} onSaved={refetch} nav={nav} onManuscrit={(id) => { setEditorOpen(false); versManuscrit(nav, id); }} /></Suspense>}
      <ProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} />
      {univOpen && createPortal(<UniversWindow name={univOpen} all={all} cats={cats} onClose={() => setUnivOpen("")} />, document.body)}
      {compose && <Suspense fallback={createPortal(<><div className="cpo-bas"><span>Mon accueil arrive…</span></div>{compoSel && <aside className="cpo" aria-busy="true"><header><strong>Un instant…</strong></header></aside>}</>, document.body)}><Composer all={all} cats={cats} plan={plan} blocs={blocs} forme={formeUne} reglerUne={(depart, fermer) => <UneReglages dans depart={depart} sorties={sorties} settings={settings} all={all} featured={featuredIds} onClose={fermer} onChange={(n) => qc.setQueryData(["settings"], n)} onOuvrir={openEditItem} onFait={() => refetch()} />} /></Suspense>}
      {studioOpen && createPortal(<Suspense fallback={<Attente />}><ThemeStudio section={studioOpen} onClose={() => setStudioOpen(false)} /></Suspense>, document.body)}
      <HomeCustomizer open={customizerOpen} onClose={() => setCustomizerOpen(false)} isAdmin={isAdmin} onSaveDefault={() => {}} saving={false} />
    </div>
  );
}

