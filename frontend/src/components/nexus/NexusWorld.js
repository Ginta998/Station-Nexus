import CollectorVitrine from "@/components/nexus/CollectorVitrine";
import { copierTexte } from "@/lib/copier";
import { jouer as jouerPiste } from "@/lib/albumStore";
const NEWW = ["eclats", "veillee", "odyssee", "grimoire", "cadran", "escadre", "manifeste", "reliques", "cozy", "dossier", "selection", "lacere", "fresque", "brume", "manoir", "base", "sillon", "console", "terminal"];
const LISTW = ["eclats", "veillee", "odyssee", "grimoire", "cadran", "escadre", "manifeste", "reliques", "cozy", "dossier", "selection", "lacere", "fresque", "brume", "manoir", "console", "terminal"]; // les mondes dont les écrans intérieurs gardent leur mise en scène
// Manifeste : un seul curseur (l'étoile) qui suit la ligne choisie, avec un rebond
function MfCursor({ sel, tick, cls = "mf-cur" }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current; const nav = el && el.parentElement; if (!nav) return undefined;
    const place = () => { const b = nav.querySelector("button.on"); if (!b) { el.style.opacity = "0"; return; } el.style.opacity = "1"; el.style.setProperty("--x", b.offsetLeft + "px"); el.style.setProperty("--y", b.offsetTop + "px"); el.style.setProperty("--w", b.offsetWidth + "px"); el.style.setProperty("--h", b.offsetHeight + "px"); };
    place(); const t = setTimeout(place, 420); window.addEventListener("resize", place);
    return () => { clearTimeout(t); window.removeEventListener("resize", place); };
  }, [sel, tick]);
  return <span ref={ref} className={cls} aria-hidden="true"><i key={sel} /></span>;
}
// Pack d'icônes et pack de sons de chaque monde (Nexus OS)
const WPACK = { lacere: "craie", fresque: "pinceau", dossier: "arrondi", selection: "pixel", cozy: "carnet", manifeste: "bloc", escadre: "hexa", veillee: "pinceau", odyssee: "hud", reliques: "aventure", eclats: "cyber", cadran: "", grimoire: "", base: "hud", console: "hud", terminal: "hud" };
const PNAME = { start: "c-lire", resume: "c-lire", launch: "at-manuscrit", coulisses: "at-journal", boutique: "at-shop", neighbors: "at-reseau", making: "journal", credits: "membres", buy: "at-shop", collector: "etagere", support: "soutien", unlock: "c-selection", wish: "etagere", gallery: "voir", trailer: "at-cinema", intention: "c-ecrire", embeds: "partager", share: "partager", quit: "at-quitter" };
// Les rubriques rangées par familles : l'accueil garde cinq lignes
const GROUPS = { boutique: ["buy", "collector", "merch", "unlock"] }; // « Soutenir » reste toujours à l'accueil, bien en vue : c'est le bouton le plus important
// Sélection : la carte choisie vient se placer à l'écran
function SeScroll({ sel }) {
  const ref = useRef(null);
  useLayoutEffect(() => { const row = ref.current && ref.current.parentElement; const c = row && row.querySelector(".se-c.on"); if (!c) return; const x = c.offsetLeft - row.clientWidth * 0.12; row.scrollTo({ left: Math.max(0, x), behavior: "smooth" }); }, [sel]);
  return <span ref={ref} hidden />;
}
// Les sons enregistrés de Nexus OS (vrais instruments, pas de synthèse) : un pack par monde
// la durée maximale d'un son d'interface : un clic doit rester un clic, jamais une « ouverture »
// Les effets de Nexus OS, à petite dose et seulement là où ils apportent quelque chose (coupés en mode économe)
const WFX = { veillee: { fx: { petals: 14 }, c: "#f4c4d2" }, grimoire: { fx: { rain: 34 }, c: "#c9dbe6" }, manoir: { fx: { embers: 7 }, c: "#ffb064" }, cadran: { fx: { stars: 18 }, c: "#f3d9a0" }, escadre: { fx: { stars: 26 }, c: "#cfeaff" }, brume: { fx: { particles: 8 }, c: "#d8d6cf" } };
// Les réglages du créateur pour son monde (éditeur › Monde) : accent, effet et quantité, ouverture
const FX_BASE = { petals: [14, "#f4c4d2"], rain: [34, "#c9dbe6"], embers: [7, "#ffb064"], stars: [20, "#f3d9a0"], particles: [8, "#d8d6cf"], snow: [20, "#ffffff"], fireflies: [10, "#ffe28a"] };
const isHex = (v) => typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v);
const fxOf = (ws, wl) => { const f = wl?.fx; if (f === "none") return null; const q = { peu: 0.5, beaucoup: 2 }[wl?.fx_q] || 1; if (f && FX_BASE[f]) return { fx: { [f]: Math.round(FX_BASE[f][0] * q) }, c: FX_BASE[f][1] }; const d = WFX[ws]; if (!d) return null; return q === 1 ? d : { fx: Object.fromEntries(Object.entries(d.fx).map(([k, v]) => [k, Math.round(v * q)])), c: d.c }; };
// L'ouverture de chaque monde : un vrai décor de Nexus OS sous l'image de l'œuvre, un mouvement de caméra, le titre ; une seconde

const CK = (R) => Math.min(0.15, 1.7 / Math.max(R, 1)); // Cadran : l'écart entre deux titres, en part du rayon
const RQ = { x: null, y: 0, sw: false, drag: false, tick: 0, wh: 0 }; // le glissé au doigt de Reliques
// les mondes « classiques » : le menu d'un côté, la fenêtre de la rubrique survolée de l'autre (sur ordinateur) ; l'artiste choisit le côté du menu
export const CLW = ["manifeste", "lacere", "fresque", "escadre", "cozy", "dossier", "console", "terminal"];
export const MENU_DEF = { terminal: "droite" }; // le côté du menu quand l'artiste n'a rien choisi
const VMW = ["cadran", "escadre", "cozy", "veillee", "odyssee", "grimoire", "console", "terminal"]; // les mondes « liste de haut en bas »
import { relOf, legacyRel } from "@/lib/jaquette";
import { creditsOf, CreditsRoll } from "@/components/nexus/Credits";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { playMoment } from "@/lib/sound";
import { PackIcon } from "@/lib/icons";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import WorldSupport from "@/components/nexus/WorldSupport";
import ReleaseNext from "@/components/nexus/ReleaseNext";
import ShareCardDialog from "@/components/nexus/ShareCardDialog";
import { IoShareSocialOutline, IoSearch, IoClose, IoTvOutline } from "react-icons/io5";
import { IoChatbubbleOutline, IoFilmOutline, IoImagesOutline, IoJournalOutline, IoPlanetOutline, IoLockOpenOutline, IoCartOutline, IoBookmarkOutline, IoPeopleOutline, IoDiamondOutline, IoBulbOutline, IoMenu } from "react-icons/io5";
import { licenseOf } from "@/lib/licenses";
import { IoArrowBack, IoHeart, IoHeartOutline, IoCreateOutline, IoLockClosed, IoChevronBack, IoChevronForward, IoDownloadOutline, IoOpenOutline, IoLinkOutline, IoPlay, IoHomeOutline, IoExitOutline, IoChevronDown, IoGridOutline, IoListOutline, IoEllipsisHorizontal, IoDiscOutline, IoAdd, IoTrashOutline, IoPencil } from "react-icons/io5";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import MondeVivant from "@/components/affiche/MondeVivant";
import { getJournalEntry, mediaUrl, uploadJournalImage, getCreationFull, updateCreation } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { JournalBlocks, fmtDate } from "@/components/journal/JournalParts";
import { ContextMenuHost, pressMenu, showMenu } from "@/components/atelier/ContextMenu";
import { SoundBtn } from "@/components/StationMenu";
import { Face } from "@/components/atelier/AlexCore";
import "@/components/nexus/world.css";
import "@/components/nexus/mondes.css";
import CursorFx from "@/components/CursorFx";
import { ThemeFx } from "@/components/ThemeRuntime";
import TapeObject from "@/components/journal/TapeObject";
import { wtLook } from "@/lib/worldThemes";
import { urlIci } from "@/lib/station";

/*
  Le monde d'une œuvre, en plein écran, comme le menu d'un jeu.
  Chaque bouton ouvre un écran ; chaque écran peut en ouvrir un autre (poupée russe).
  Le fil d'Ariane en haut montre toujours où l'on est ; Échap ou ← remonte d'un cran.
*/

const OVERLAYS = '[data-testid="chapter-reader"],[data-testid="cinema-player"],[data-testid="cosmic-bunny-game"],[data-testid="reader-modal"],[data-testid="world-studio"],[data-testid="editor-dialog"],[data-testid="alex-reader"],[role="menu"],.sx-menu-scrim,.sx-sound-menu';
const typing = (t) => /^(INPUT|TEXTAREA|SELECT)$/.test(t?.tagName) || t?.isContentEditable;
const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
const roman = (i) => ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"][i] || String(i + 1);
// Écran large : le menu de l'œuvre reste en colonne à gauche, la section s'ouvre dans le grand panneau
const WIDE = "(min-width: 1100px)";
// les icônes de la barre du monde « Application »
const DOCK_IC = { share: <IoShareSocialOutline />, support: <IoHeartOutline />, launch: <IoPlay />, trailer: <IoFilmOutline />, gallery: <IoImagesOutline />, making: <IoJournalOutline />, embeds: <IoLinkOutline />, neighbors: <IoPlanetOutline />, unlock: <IoLockOpenOutline /> };
// Grand écran : tout le monde grandit avec l'écran (zoom), base pensée pour 1440×860
const ZM = { z: 1 };
function useWide() {
  const [w, setW] = useState(() => typeof window !== "undefined" && window.matchMedia?.(WIDE).matches);
  useEffect(() => { const m = window.matchMedia?.(WIDE); if (!m) return; const h = () => setW(m.matches); m.addEventListener?.("change", h); return () => m.removeEventListener?.("change", h); }, []);
  return w;
}
// Nombre de colonnes réellement affichées par une grille (pour les flèches du clavier)
const colsOf = (el) => { if (!el) return 1; const t = getComputedStyle(el).gridTemplateColumns; return t && t !== "none" ? t.split(" ").length : 1; };
const VIEW_KEY = "sx_units_view";
// La vue (grille / liste) : le choix du visiteur pour cette œuvre, sinon celui du créateur (atelier), sinon son dernier choix
const readView = (it) => { try { const own = localStorage.getItem(VIEW_KEY + "_" + it.id); const ok = (v) => (v === "list" || v === "grid" || v === "poster" ? v : null); if (ok(own)) return own; if (ok(it.unit_view)) return it.unit_view; return ok(localStorage.getItem(VIEW_KEY)) || "poster"; } catch (_) { return it.unit_view === "list" || it.unit_view === "grid" ? it.unit_view : "poster"; } };
// Taille du texte du monde : réglée par le visiteur (Aa), sinon celle choisie par le créateur
const FS_KEY = "sx_world_fs";
const FS = [["s", "Petit", 0.9], ["m", "Normal", 1], ["l", "Grand", 1.14], ["xl", "Très grand", 1.3]];
const readFs = (it) => { try { return localStorage.getItem(FS_KEY) || it.text_size || "m"; } catch (_) { return it.text_size || "m"; } };

export default function NexusWorld(p) {
  const { item, ws, catLabel, cover, bg, making = [], trailer, launchLabel, progress, onLaunch, locked, unitLocked, onChapter, onEpisode,
    current, unlock, comments, commentsCount = 0, neighbors = [], coverOf, onNeighbor, fav, onFav, onAmbient, ambientOn, onAmbientSetup, isAdmin, onEdit, onExit, onHome, onTrailer, onEntry, sfx: sfx0 = () => {}, intentionUrl, toComments = 0, onEditUnit, onDeleteUnit, wt = null, onAtelier } = p;

  // chaque monde de la refonte a son propre pack de sons (Nexus OS)
  // les sons des mondes : ceux de la page Son (un clic reste un clic), et rien dans un aperçu (la vitrine, les miniatures)
  const sfx = (ev) => (p.preview ? undefined : sfx0(ev));
  const menuPick = item.world_menu || (p.wt && p.wt.menu) || ""; // le choix de l'œuvre, sinon celui du monde modifié
  const mnSide = CLW.includes(ws) ? menuPick || MENU_DEF[ws] || "gauche" : ""; // le côté du menu des mondes classiques
  const wide = useWide();
  const [nz, setNz] = useState(1);
  useEffect(() => { if (p.preview) return undefined; const f = () => { const W = window.innerWidth, H = window.innerHeight; const z = W < 861 ? 1 : Math.max(1, Math.min(2, W / 1280, H / 800)); ZM.z = z; setNz(Math.round(z * 1000) / 1000); }; f(); window.addEventListener("resize", f); return () => { window.removeEventListener("resize", f); ZM.z = 1; }; }, [p.preview]);
  const { toggleWish, isWished } = useApp() || {};
  const [view, setViewS] = useState(() => readView(item));
  const [epDesc, setEpDescS] = useState(() => { try { return localStorage.getItem("sx_ep_desc") !== "0"; } catch (_) { return true; } });
  const setEpDesc = (v) => { setEpDescS(v); try { localStorage.setItem("sx_ep_desc", v ? "1" : "0"); } catch (_) {} };
  const setView = (v) => { setViewS(v); sfx("nav"); try { localStorage.setItem(VIEW_KEY, v); localStorage.setItem(VIEW_KEY + "_" + item.id, v); } catch (_) {} };
  const [fs, setFsS] = useState(() => readFs(item));
  const setFs = (v) => { setFsS(v); sfx("nav"); try { localStorage.setItem(FS_KEY, v); } catch (_) {} };
  const fsScale = (FS.find((x) => x[0] === fs) || FS[1])[2];
  // Choisir un épisode parmi beaucoup : par tranches de 10 (ou 25 au-delà de 100) et par recherche (numéro ou titre)
  const [uq, setUq] = useState(""); const [band, setBand] = useState(-1);
  const isUnits = (item.launch_type === "chapters" && item.chapters?.length > 0) || (item.launch_type === "episodes" && item.episodes?.length > 0);
  const unitWord = item.launch_type === "chapters" && !/pisode/i.test(item.unit_label || "") ? "chapitre" : "épisode"; // un feuilleton garde ses « épisodes »
  const cols = Math.max(0, Math.min(5, Number(item.units_cols) || 0)); // vignettes par ligne choisies dans l'atelier (0 = automatique)
  const pcols = Math.max(0, Math.min(3, Number(item.units_cols_phone) || 0)); // pareil, sur téléphone
  const unitsLabel = item.unit_label || (item.launch_type === "chapters" ? "Chapitres" : "Épisodes");

  // Transition d'entrée propre au thème (rideau, bande qui défile, encre qui se répand…)
  const wl = { ...((p.wt && p.wt.look) || {}), ...(item.world_look || {}) }; const wfx = fxOf(ws, wl); /* un monde créé garde ses réglages ; ceux de l'œuvre passent devant */
  // Tout ce que le créateur règle pour son monde (éditeur › Monde) devient des classes et des variables sur la racine
  const wlFont = (f) => (typeof f === "string" && /^[A-Za-z0-9 ]{2,40}$/.test(f) ? `"${f}",serif` : null);
  const wlVeil = Number.isFinite(+wl.veil) && wl.veil !== "" && wl.veil != null ? Math.max(0, Math.min(95, +wl.veil)) / 100 : null;
  const wlBlur = Number.isFinite(+wl.blur) && +wl.blur > 0 ? Math.min(24, +wl.blur) : 0;
  const wlFilt = wl.img === "nb" || wl.img === "couleur" || wlBlur ? `${wl.img === "nb" ? "grayscale(1) " : ""}${wlBlur ? `blur(${wlBlur}px)` : ""}`.trim() || "none" : null;
  const wlCls = [+wl.ts > 0 && "wl-ts", +wl.ms > 0 && "wl-ms", isHex(wl.hl) && "wl-acc", isHex(wl.bg) && "wl-bg", isHex(wl.title) && "wl-title", isHex(wl.ink) && "wl-ink", isHex(wl.sel) && "wl-sel", wlFont(wl.font_t) && "wl-ft", wlFont(wl.font_b) && "wl-fb", wlFilt && "wl-filt"].filter(Boolean).join(" ");
  const wlSz = { ...(+wl.ts > 0 ? { "--wlt": +wl.ts / 100 } : {}), ...(+wl.ms > 0 ? { "--wlm": +wl.ms / 100 } : {}) };
  const wlSty = { ...wlSz, ...(isHex(wl.hl) ? { "--hl": wl.hl, "--brand": wl.hl, "--epa": wl.hl, "--wl-hl": wl.hl } : {}), ...(isHex(wl.bg) ? { "--wl-bg": wl.bg, "--paper": wl.bg } : {}), ...(isHex(wl.title) ? { "--wl-title": wl.title } : {}), ...(isHex(wl.ink) ? { "--wl-ink": wl.ink } : {}), ...(isHex(wl.sel) ? { "--wl-sel": wl.sel } : {}), ...(wlFont(wl.font_t) ? { "--wl-ft": wlFont(wl.font_t) } : {}), ...(wlFont(wl.font_b) ? { "--wl-fb": wlFont(wl.font_b) } : {}), ...(wlFilt ? { "--wl-filt": wlFilt } : {}) };
  const [intro, setIntro] = useState(() => wl.intro !== "off" && !(typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches));
  useEffect(() => { const t = setTimeout(() => setIntro(false), NEWW.includes(ws) ? 2600 : 1800); return () => clearTimeout(t); }, []);
  // Pendant l'ouverture, le menu attend (ses animations en pause) ; il entre, rubrique après rubrique, quand l'ouverture s'efface.
  const [introHold, setIntroHold] = useState(intro);
  useEffect(() => { if (!introHold) return undefined; const t = setTimeout(() => setIntroHold(false), 2450); return () => clearTimeout(t); }, [introHold]);
  useEffect(() => { if (!intro) setIntroHold(false); }, [intro]);
  // l'ouverture d'un monde : le son du moment « Ouvrir un monde » (page Son), jamais dans un aperçu
  useEffect(() => { if (intro && !p.preview) { try { playMoment("monde_ouvrir"); } catch (_) { /* rien */ } } }, [ws]); // eslint-disable-line react-hooks/exhaustive-deps
  // L'atelier des thèmes peut rejouer la transition d'entrée
  useEffect(() => { if (!wt?.replay) return undefined; setIntro(true); setIntroHold(true); const t = setTimeout(() => setIntro(false), NEWW.includes(ws) ? 2600 : 1800); return () => clearTimeout(t); }, [wt?.replay]);
  const introKey = wt?.intro && wt.intro !== "auto" ? wt.intro : ws;
  const look = wtLook(wt);
  // L'ouverture prend son temps : l'image s'installe d'abord, puis le geste du monde et le titre, ralentis d'un tiers.
  // le titre de l'ouverture tient toujours dans l'écran, quelle que soit sa longueur (mesuré une fois, sur une copie sans animation)
  // le titre de l'ouverture tient toujours dans l'écran : sur deux lignes au plus, et plus petit seulement s'il le faut
  // (mesuré une fois, sur une copie sans animation)
  const ajusteIntro = (el) => { const b = el?.querySelector?.(":scope > b"); if (!b || b.dataset.fit) return; b.dataset.fit = "1";
    try { const max = el.clientWidth * 0.86; const c = b.cloneNode(true);
      c.style.cssText = `position:absolute;visibility:hidden;animation:none;transform:none;filter:none;white-space:normal;width:${max}px;max-width:none;overflow-wrap:normal;word-break:normal`; el.appendChild(c);
      let fs = parseFloat(getComputedStyle(c).fontSize) || 32; let n = 0;
      const trop = () => { const lh = parseFloat(getComputedStyle(c).lineHeight) || fs * 1.1; return c.scrollHeight > lh * 2.3 || c.scrollWidth > max + 1; };
      while (trop() && n < 16 && fs > 16) { fs *= 0.92; c.style.fontSize = fs + "px"; n++; }
      if (n) b.style.fontSize = fs + "px";
      if (c.scrollHeight > (parseFloat(getComputedStyle(c).lineHeight) || fs) * 1.3) { b.style.whiteSpace = "normal"; b.style.maxWidth = max + "px"; }
      c.remove(); } catch (_) { /* rien */ } };
  const slowIntro = (el) => { ajusteIntro(el); if (!el || !NEWW.includes(ws) || !el.querySelectorAll || el.dataset.slow) return; el.dataset.slow = "1"; requestAnimationFrame(() => { try { el.querySelectorAll(".a,.b,b").forEach((n) => n.getAnimations().forEach((a) => { a.playbackRate = 0.7; a.currentTime = -350; })); } catch (e) {} }); };
  const INTRO_TXT = { base: "", brume: item.title, manoir: item.title, eclats: item.title, veillee: item.title, odyssee: item.title, grimoire: item.title, cadran: item.title, escadre: item.title, console: item.title, terminal: item.title, manifeste: item.title, reliques: item.title, cozy: item.title, dossier: "Confidentiel", selection: item.title, lacere: item.title, fresque: item.title, sillon: "", dock: item.kanji || "夜", panorama: "OUVERTURE DE LA BAIE", sommaire: "Édition spéciale", vhs: "▶ PLAY", arcade: "INSERT COIN", cinema: item.title, yorha: "CONNEXION", sengoku: item.kanji || "始", cristal: "", hero: "", eve: "", cathedrale: "", couronne: "", trait: "", survivance: "" };

  // ---------- la pile d'écrans ----------
  const [stack, setStack] = useState([{ k: "home", sel: 0, n: 0 }]);
  const [delAsk, setDelAsk] = useState(null); // suppression d'un chapitre : deuxième clic pour confirmer
  const [leaving, setLeaving] = useState(null); // l'écran qui s'en va, le temps de son animation
  const seq = useRef(1);
  const top = stack[stack.length - 1];
  const change = (next, dir) => {
    setLeaving({ s: top, dir, n: seq.current, depth: stack.length });
    seq.current += 1;
    setStack(next);
  };
  useEffect(() => { if (!leaving) return; const t = setTimeout(() => setLeaving(null), 520); return () => clearTimeout(t); }, [leaving]);
  // La bande-annonce passe par le lecteur de la Station (et coupe la musique d'ambiance), pas par un lecteur dans le monde
  const push = (s) => { if (s.k === "trailer" && onTrailer) { sfx("select"); onTrailer(); return; } sfx("select"); change([...stack, { sel: 0, ...s, n: seq.current }], "f"); };
  // ← et Échap remontent d'un cran ; à l'accueil du monde, ils ne font rien : on sort seulement par « Quitter l'univers »
  const pop = () => { if (stack.length === 1) return; sfx("back"); change(stack.slice(0, -1), "b"); };
  const loc = useLocation(); const navR = useNavigate();
  const exiting = useRef(false);
  // Quitter l'univers : retour au menu principal de la Station (et non à la page précédente)
  const exitWorld = () => { exiting.current = true; sfx("back"); document.getElementById("nx-veil")?.remove(); document.body.style.overflow = ""; if (onHome) onHome(); else onExit(loc.state?.nxw ? 2 : 1); };
  // Le bouton « retour » du téléphone ou du navigateur : il remonte d'un cran dans le monde (ou ferme la lecture ouverte), sans jamais quitter
  const armed = useRef(false); const backRef = useRef(null);
  backRef.current = () => {
    if (document.querySelector(OVERLAYS)) { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); return; }
    pop();
  };
  useEffect(() => {
    if (exiting.current) return;
    const st = loc.state || {};
    if (st.resume || st.trailer) return; // la fiche s'en sert d'abord
    if (st.nxw) { armed.current = true; return; }
    if (armed.current) backRef.current();
    armed.current = true;
    navR(loc.pathname + (loc.search || ""), { state: { nxw: 1 } });
  }, [loc.key]); // eslint-disable-line react-hooks/exhaustive-deps
  const goto = (i) => { if (i >= stack.length - 1) return; sfx("back"); change(stack.slice(0, i + 1), "b"); };
  const replaceAt1 = (s) => { if (s.k === "trailer" && onTrailer) { sfx("select"); onTrailer(); return; } if (stack[1]?.k === s.k && stack.length === 2) return; sfx("select"); change([stack[0], { sel: 0, ...s, n: seq.current }], "f"); };
  const setSel = (i) => setStack((st) => (st[st.length - 1].sel === i ? st : [...st.slice(0, -1), { ...st[st.length - 1], sel: i }]));

  // Le voile du lancement (posé par l'accueil Nexus) s'efface quand le monde est là : pas d'aperçu de la station entre les deux
  useEffect(() => { const v = document.getElementById("nx-veil"); if (!v) return; v.classList.add("gone"); const t = setTimeout(() => v.remove(), 600); return () => clearTimeout(t); }, []);
  // Maison : revenir à l'accueil de l'œuvre (pas quitter le monde)
  const scrollHome = (to) => setTimeout(() => { const w = document.querySelector(".nw-homewrap"); if (!w) return; const cm = to === "cm" ? w.querySelector(".nw-cm") : null; w.scrollTo({ top: cm ? cm.offsetTop - 10 : 0, behavior: "smooth" }); }, stack.length > 1 ? 560 : 30);
  const goWorldHome = (to) => { if (stack.length > 1) change([stack[0]], "b"); scrollHome(to); };
  // « Laisser un mot à l'auteur » depuis la fin de lecture : retour à l'accueil, puis les commentaires
  useEffect(() => { if (toComments) goWorldHome("cm"); }, [toComments]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- ce que contient le monde ----------
  const startLabel = item.coming_soon ? "Bientôt" : launchLabel;
  const sections = useMemo(() => [
    trailer && { k: "trailer", label: "Bande-annonce", desc: "Regarder la bande-annonce dans le monde.", img: bg || cover },
    item.gallery?.length > 0 && { k: "gallery", label: "Moodboard", desc: `${plural(item.gallery.length, "image", "images")} : les visuels, les recherches, l'atmosphère.`, img: item.gallery[0] },
    making.length > 0 && { k: "making", label: "Making of", desc: `${plural(making.length, "entrée", "entrées")} du journal de bord : les coulisses, les intentions, la fabrication.`, img: making.find((e) => e.cover)?.cover ? mediaUrl(making.find((e) => e.cover).cover) : null },
    item.embeds?.length > 0 && { k: "embeds", label: "Réseaux", desc: `${plural(item.embeds.length, "lien", "liens")} vers l'œuvre ailleurs.` },
    neighbors.length > 0 && { k: "neighbors", label: "Autres mondes", desc: "Passer directement dans l'univers d'une autre œuvre.", img: coverOf(neighbors[0]) },
    { k: "credits", label: creditsOf(item).length ? "Générique" : "Licence", desc: creditsOf(item).length ? creditsOf(item).slice(0, 3).map((c) => `${c.role ? c.role + " : " : ""}${c.name}`).join(" · ") : `${licenseOf(item).n} : ${licenseOf(item).d}`, img: cover || bg },
    relOf(legacyRel(item.jaquette)) && { k: "collector", label: "Édition collector", desc: "L'objet relié : sa couverture, sa tranche à médaillons, son étui. Fais-le tourner.", img: cover || bg },
    { k: "support", label: "Soutenir", desc: "Faire vivre la station : les paliers, ce qu'ils donnent, et qui soutient déjà." },
  ].filter(Boolean), [item, making, trailer, neighbors, bg, cover]); // eslint-disable-line

  const units = item.launch_type === "chapters" ? (item.chapters || []) : (item.episodes || []);
  const openUnit = (i, opts) => {
    if (unitLocked(i)) { sfx("nav"); push({ k: "unlock" }); return; }
    item.launch_type === "chapters" ? onChapter(i, opts) : onEpisode(i, opts);
  };
  const start = () => {
    if (item.coming_soon) { toast.info("Bientôt disponible"); return; }
    if (locked && /^(film|reader|link)$/.test(item.launch_type)) { push({ k: "unlock" }); return; }
    if (isUnits) { push({ k: "units", sel: current ?? 0 }); return; }
    onLaunch();
  };

  const homeItems = [
    current != null && progress && { id: "resume", label: "Reprendre", sub: progress.label, desc: `Reprendre là où tu t'étais arrêté : ${progress.label.toLowerCase()}.`, go: () => openUnit(current, { resume: true }), main: true, win: units[current]?.image || cover },
    { id: "launch", label: isUnits ? (current != null && progress ? unitsLabel : startLabel) : startLabel, sub: isUnits ? plural(units.length, unitWord, unitWord + "s") : "", desc: isUnits ? `Choisir parmi ${plural(units.length, unitWord, unitWord + "s")}.` : (item.synopsis || ""), go: start, main: !(current != null && progress), win: cover || bg },
    // Commander l'œuvre (livre papier, édition…) : le lien d'achat de la fiche
    item.buy_url && { id: "buy", label: "Commander", sub: "", desc: "Commander l'œuvre chez l'éditeur ou le vendeur : le lien s'ouvre dans un nouvel onglet.", go: () => { sfx("select"); window.open(item.buy_url, "_blank", "noopener,noreferrer"); } },
    item.coming_soon && toggleWish && { id: "wish", label: isWished?.(item.id) ? "Dans ma liste ✓" : "Ajouter à ma liste", desc: isWished?.(item.id) ? "Elle t'attend sur l'étagère « Ma liste ». Touche pour la retirer." : "Elle rejoint ton étagère « Ma liste » et tu es prévenu à chaque nouvelle du journal de bord.", go: () => { toggleWish(item.id); sfx?.("select"); toast.success(isWished?.(item.id) ? "Retirée de ta liste" : "Ajoutée à ta liste"); } },
    locked && !item.coming_soon && { id: "unlock", label: "Débloquer", sub: unlock?.price, desc: unlock?.desc || "Accès définitif à l'œuvre, ou l'abonnement pour tout le catalogue.", go: () => push({ k: "unlock" }) },
    ...sections.map((s) => ({ id: s.k, label: s.label, desc: s.desc, win: s.img, go: () => push({ k: s.k }) })),
    { id: "share", label: "Partager", desc: "Une belle carte pour une story, un post ou un message, et le lien qui montre l'affiche.", go: () => { sfx("select"); setCard({}); } },
    { id: "quit", label: "Quitter l'univers", desc: "Revenir au menu principal de la Station.", go: exitWorld },
  ].filter(Boolean);

  // ---------- les mondes de la refonte : des rubriques en grand, une barre du haut à eux ----------
  const isNew = NEWW.includes(ws);
  const [hudMenu, setHudMenu] = useState(false);
  // Reliques : la carte ouverte en fiche (elle grandit depuis sa place)
  const [rqOpen, setRqOpen] = useState(null);
  const closeRq = () => { if (!rqOpen || rqOpen.closing) return; sfx("back"); setRqOpen({ ...rqOpen, closing: true }); setTimeout(() => setRqOpen(null), 430); };
  const rootR = useRef(null); const dragR = useRef(null);
  useEffect(() => { // le décor suit la souris (Escadre, Veillée)
    if (ws !== "escadre" && ws !== "veillee") return;
    const el = rootR.current; if (!el) return;
    const mv = (e) => { const p = e.touches ? e.touches[0] : e; el.style.setProperty("--mx", (p.clientX / window.innerWidth - 0.5).toFixed(3)); el.style.setProperty("--my", (p.clientY / window.innerHeight - 0.5).toFixed(3)); };
    window.addEventListener("pointermove", mv, { passive: true }); window.addEventListener("touchmove", mv, { passive: true });
    return () => { window.removeEventListener("pointermove", mv); window.removeEventListener("touchmove", mv); };
  }, [ws]);
  const pad2 = (n) => String(n).padStart(2, "0");
  const bgu = (u) => (u ? { backgroundImage: `url(${JSON.stringify(u)})` } : undefined);
  // l'image de la fenêtre d'une rubrique : l'artiste la choisit (sinon l'image automatique de la rubrique)
  const qcW = useQueryClient(); const [winBusy, setWinBusy] = useState(false);
  const setWinImg = async (key, file) => {
    if (!isAdmin || !item.id || String(item.id).startsWith("apercu")) return; setWinBusy(true);
    try { const url = file ? (await uploadJournalImage(file)).url : ""; const full = await getCreationFull(item.id); const w = { ...(full.win_imgs || {}) }; if (url) w[key] = url; else delete w[key];
      await updateCreation(item.id, { ...full, win_imgs: w }, true); qcW.invalidateQueries(); toast.success(url ? "Image de la fenêtre changée" : "Image automatique remise"); }
    catch (e) { toast.error("Image non enregistrée"); }
    setWinBusy(false);
  };
  const WinEdit = ({ k, has }) => (isAdmin ? <span className="hx-imged" onClick={(e) => e.stopPropagation()}>
    <label title="Changer l'image de cette fenêtre"><input type="file" accept="image/*" hidden onChange={(e) => setWinImg(k, e.target.files?.[0])} />{winBusy ? "Envoi…" : "Changer l'image"}</label>
    {has && <button type="button" onClick={() => setWinImg(k, null)}>Image automatique</button>}</span> : null);
  const ICO = { coulisses: IoFilmOutline, boutique: IoCartOutline, start: IoPlay, resume: IoPlay, launch: IoGridOutline, buy: IoCartOutline, unlock: IoLockOpenOutline, wish: IoBookmarkOutline, trailer: IoFilmOutline, gallery: IoImagesOutline, making: IoJournalOutline, embeds: IoLinkOutline, neighbors: IoPlanetOutline, credits: IoPeopleOutline, collector: IoDiamondOutline, support: IoHeartOutline, share: IoShareSocialOutline, intention: IoBulbOutline };
  const KJ = { coulisses: "幕", boutique: "店", start: "始", resume: "続", launch: item.launch_type === "chapters" ? "読" : "観", buy: "買", unlock: "鍵", wish: "願", trailer: "映", gallery: "画", making: "作", embeds: "網", neighbors: "界", credits: "名", collector: "宝", support: "援", share: "送", intention: "志" };
  // ce qu'il y a dedans, en un chiffre : pour les cartes et les livres
  const COUNT = { start: units.length ? (item.launch_type === "chapters" ? "Chapitre 1" : "Épisode 1") : "", launch: isUnits ? plural(units.length, unitWord, unitWord + "s") : "", resume: progress?.label || "", gallery: plural(item.gallery?.length || 0, "image", "images"), making: plural(making.length, "entrée", "entrées"), neighbors: plural(neighbors.length, "monde", "mondes"), credits: plural(creditsOf(item).length, "nom", "noms"), embeds: plural(item.embeds?.length || 0, "lien", "liens") };
  // le menu façon jeu vidéo : Continuer, Commencer, Chapitres, puis les rubriques
  const gameItems = !isNew ? homeItems : homeItems.flatMap((it) => {
    if (it.id === "resume") return [{ ...it, label: "Continuer", desc: `Reprendre là où tu t'étais arrêté : ${progress.label.toLowerCase()}.` }];
    if (it.id === "launch" && isUnits) return [
      ...(current == null && !unitLocked(0) ? [{ id: "start", label: "Commencer", sub: item.launch_type === "chapters" ? "Chapitre 1" : "Épisode 1", desc: `Ouvrir le premier ${unitWord} et entrer dans l'histoire.`, win: units[0]?.image, go: () => openUnit(0), main: true }] : []),
      { ...it, label: item.launch_type === "chapters" ? "Chapitres" : "Épisodes", desc: `Choisir parmi ${plural(units.length, unitWord, unitWord + "s")}.` }];
    return [it];
  });
  const groupOf = (id) => (wide ? undefined : Object.keys(GROUPS).find((g) => GROUPS[g].includes(id))); // sur ordinateur : pas de menu dans le menu, tout est dans la colonne
  const grouped = !isNew ? gameItems : (() => {
    const out = []; const seen = {};
    gameItems.forEach((it) => {
      if (it.id === "quit" || it.id === "share" || it.id === "wish" || it.id === "credits") return; // « Ma liste » est le cœur de la barre du haut, le générique un bouton en haut aussi
      const g = groupOf(it.id); const members = g ? gameItems.filter((x) => groupOf(x.id) === g) : null;
      if (!g) { out.push(it); return; }
      if (seen[g]) return; seen[g] = true;
      out.push({ id: "boutique", label: "Boutique", desc: "Commander l'œuvre, l'édition collector, les affiches et le merch.", sub: plural(members.length, "rubrique", "rubriques"), go: () => push({ k: "boutique" }) });
    });
    // Toujours les mêmes portes, d'une œuvre à l'autre : Coulisses et Boutique sont là même vides (« bientôt »), juste avant « Autres mondes »
    [].forEach(([g, label, desc]) => {
      if (seen[g]) return;
      const at = out.findIndex((x) => x.id === "neighbors"); const e = { id: g, label, desc, sub: "Bientôt", go: () => push({ k: g }) };
      if (at < 0) out.push(e); else out.splice(at, 0, e);
    });
    // « Autres mondes » ferme toujours la liste
    // puis « Soutenir », toujours visible, juste avant « Autres mondes » qui ferme la liste
    const si = out.findIndex((x) => x.id === "support"); if (si >= 0) out.push(out.splice(si, 1)[0]);
    const ni = out.findIndex((x) => x.id === "neighbors"); if (ni >= 0) out.push(out.splice(ni, 1)[0]);
    return out;
  })();
  const toE = (it, i) => ({ ...it, i, n: pad2(i + 1), img: (item.win_imgs || {})[it.id] || it.win || null, Ic: ICO[it.id] || IoChevronForward, kj: KJ[it.id] || "◆", pn: PNAME[it.id], count: COUNT[it.id] || it.sub || "" });
  const groupE = (g) => { const l = gameItems.filter((x) => groupOf(x.id) === g); return (l.length ? l : [{ id: g + "-vide", label: "Bientôt", desc: g === "boutique" ? "La boutique de cette œuvre ouvre bientôt." : "Les coulisses de cette œuvre arrivent bientôt.", sub: "", lock: true, go: () => {} }]).map(toE); };
  const secE = grouped.filter((it) => it.id !== "quit").map(toE);
  const unitE = units.map((u, i) => ({ id: "u" + i, i, n: pad2(i + 1), label: u.title || `${unitWord[0].toUpperCase() + unitWord.slice(1)} ${i + 1}`, sub: item.launch_type === "chapters" ? `CH. ${pad2(i + 1)}` : `EP. ${pad2(i + 1)}`, desc: u.description || "", img: u.image || null, lock: unitLocked(i), cur: i === current, Ic: unitLocked(i) ? IoLockClosed : IoPlay, pn: "c-lire", kj: String(i + 1), count: i === current && progress ? progress.label : "", go: () => openUnit(i) }));
  const SUBIC = { making: IoJournalOutline, neighbors: IoPlanetOutline, embeds: IoLinkOutline };
  const subE = (scr, its) => its.map((it, i) => ({ ...it, i, n: pad2(i + 1), Ic: SUBIC[scr.k] || IoChevronForward, pn: { making: "journal", neighbors: "at-reseau", embeds: "partager" }[scr.k], kj: String(i + 1), count: it.sub || "", img: it.img || null }));
  const doneRatio = isUnits && units.length && current != null ? Math.min(1, (current + (progress?.inUnit ?? 0)) / units.length) : 0;

  // ---------- chaque écran : son titre (fil d'Ariane), ses éléments (clavier) ----------
  const entryQ = useQuery({ queryKey: ["journal-entry", top.e?.id], queryFn: () => getJournalEntry(top.e.id), enabled: top.k === "entry" && !!top.e?.id });

  const itemsOf = (s) => {
    switch (s.k) {
      case "home": return isNew ? grouped : homeItems;
      case "coulisses": case "boutique": return gameItems.filter((x) => groupOf(x.id) === s.k);
      case "units": return units.map((u, i) => ({ id: "u" + i, idx: i, label: u.title || `${unitWord[0].toUpperCase() + unitWord.slice(1)} ${i + 1}`, sub: item.launch_type === "chapters" ? `CH. ${String(i + 1).padStart(2, "0")}` : `EP. ${String(i + 1).padStart(2, "0")}`, desc: u.description || "", img: u.image, lock: unitLocked(i), mark: current === i, early: !!u.early, sched: isAdmin && !!u.release_at && new Date(u.release_at) > new Date(), go: () => openUnit(i) }));
      case "gallery": return (item.gallery || []).map((g, i) => ({ id: "g" + i, img: g, go: () => push({ k: "image", list: item.gallery, i }) }));
      case "making": return making.map((e) => ({ id: e.id, tape: e.format === "cassette" ? e : null, label: e.title, sub: fmtDate(e.date), desc: e.subtitle || e.excerpt || "", img: e.cover ? mediaUrl(e.cover) : null, go: () => (onEntry ? onEntry(e) : push({ k: "entry", e })) }));
      case "embeds": return (item.embeds || []).map((em, i) => ({ id: "e" + i, label: em.label || (em.platform === "youtube" ? "Voir sur YouTube" : em.platform === "wattpad" ? "Lire sur Wattpad" : "Ouvrir le lien"), sub: (em.platform || "lien").toUpperCase(), desc: em.url, go: () => window.open(em.url, "_blank", "noopener,noreferrer") }));
      case "neighbors": return neighbors.map((c) => ({ id: c.id, label: c.title, sub: c.catLabel || "", desc: c.tagline || c.synopsis || "", img: coverOf(c), box: c, go: () => { sfx("select"); onNeighbor(c.id); } }));
      default: return [];
    }
  };
  const titleOf = (s) => ({
    home: item.title, coulisses: "Coulisses", boutique: "Boutique", units: unitsLabel, gallery: "Moodboard", making: "Making of", entry: s.e?.title || "Entrée", intention: item.intention_title || "Intentions",
    embeds: "Réseaux", comments: "Commentaires", support: "Soutenir la station", collector: "Édition collector", credits: "Générique", neighbors: "Autres mondes", trailer: "Bande-annonce", unlock: "Débloquer", image: `Image ${(s.i || 0) + 1} / ${s.list?.length || 1}`,
  })[s.k];

  const items = itemsOf(top);
  const sel = Math.min(top.sel || 0, Math.max(0, items.length - 1));

  // ---------- clavier / manette ----------
  const keyRef = useRef(null);
  keyRef.current = (e) => {
    if (typing(e.target) || document.querySelector(OVERLAYS)) return;
    const k = e.key;
    if (rqOpen && (k === "Escape" || k === "Backspace")) { e.preventDefault(); closeRq(); return; }
    if (rqOpen && k === "Enter") { e.preventDefault(); const go = rqOpen.go; setRqOpen(null); sfx("select"); go(); return; }
    if (hudMenu && k === "Escape") { e.preventDefault(); setHudMenu(false); return; }
    if (k === "Escape" || (k === "Backspace" && !typing(e.target))) { e.preventDefault(); pop(); return; }
    if (top.k === "image") {
      const n = top.list.length;
      if (k === "ArrowRight") { e.preventDefault(); sfx("nav"); setStack((st) => [...st.slice(0, -1), { ...top, i: (top.i + 1) % n }]); }
      if (k === "ArrowLeft") { e.preventDefault(); sfx("nav"); setStack((st) => [...st.slice(0, -1), { ...top, i: (top.i - 1 + n) % n }]); }
      return;
    }
    if (!items.length) return;
    const gridEl = stage.current?.querySelector(".nw-cur .nw-ugrid, .nw-cur .nw-gal");
    const grid = gridEl ? colsOf(gridEl) : 1;
    let d = 0;
    if (NEWW.includes(ws) && (top.k === "home" || top.k === "units") && (k === "ArrowRight" || k === "ArrowLeft")) { e.preventDefault(); sfx("nav"); setSel(Math.max(0, Math.min(items.length - 1, sel + (k === "ArrowRight" ? 1 : -1)))); return; }
    if (k === "ArrowDown") d = grid; if (k === "ArrowUp") d = -grid;
    if (k === "ArrowRight" && grid > 1) d = 1; if (k === "ArrowLeft" && grid > 1) d = -1;
    if (k === "ArrowLeft" && grid === 1 && stack.length > 1) { e.preventDefault(); pop(); return; }
    if (d) { e.preventDefault(); sfx("nav"); setSel(Math.max(0, Math.min(items.length - 1, sel + d))); return; }
    if (k === "Enter" || (k === "ArrowRight" && grid === 1)) { e.preventDefault(); items[sel]?.go(); }
  };
  useEffect(() => { const h = (e) => keyRef.current(e); window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, []);
  // L'élément choisi reste visible quand on descend la liste
  const stage = useRef(null);
  // (on fait défiler la liste elle-même, jamais la page : sur téléphone, la page ne doit pas bouger)
  useEffect(() => {
    if (top.k === "home") return; // l'accueil tient dans l'écran : on ne le fait pas défiler tout seul
    const el = stage.current?.querySelector(".nw-cur .on"); if (!el) return;
    let box = el.parentElement; while (box && box !== stage.current && !(box.scrollHeight > box.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    if (!box || box === stage.current) return;
    const r = el.getBoundingClientRect(); const b = box.getBoundingClientRect();
    if (r.top < b.top) box.scrollBy({ top: (r.top - b.top) / ZM.z - 8, behavior: "smooth" }); else if (r.bottom > b.bottom) box.scrollBy({ top: (r.bottom - b.bottom) / ZM.z + 8, behavior: "smooth" });
  }, [sel, top.n, top.k]);

  // ---------- menu contextuel ----------
  const link = (hash = "") => { copierTexte(`${urlIci()}/oeuvre/${item.id}${hash}`).catch(() => {}); toast.success("Lien copié"); };
  const [card, setCard] = useState(null); // carte Instagram ouverte : { unit } (ou {} pour l'œuvre)
  const cardOf = (idx) => { const u = units[idx] || {}; return { unit: { kind: item.launch_type === "chapters" ? "chapter" : "episode", index: idx + 1, title: u.title || "", release_at: u.release_at || "" } }; };
  const menuFor = (it) => () => ({ title: it.label || titleOf(top), entries: [
    { label: it.lock ? "Débloquer" : "Ouvrir", icon: it.lock ? <IoLockClosed size={14} /> : <IoPlay size={14} />, onClick: it.go },
    it.img && top.k !== "gallery" && { label: "Voir l'image", icon: <IoOpenOutline size={14} />, onClick: () => push({ k: "image", list: [it.img], i: 0 }) },
    isAdmin && { label: "Modifier l'œuvre", icon: <IoCreateOutline size={14} />, onClick: onEdit },
    { label: it.idx != null && top.k === "units" ? "Partager ce " + unitWord : "Partager l'œuvre", icon: <IoShareSocialOutline size={14} />, onClick: () => setCard(it.idx != null && top.k === "units" ? cardOf(it.idx) : {}) },
    "-",
    { label: "Copier le lien de l'œuvre", icon: <IoLinkOutline size={14} />, onClick: () => link() },
  ].filter(Boolean) });

  // ---------- briques communes ----------
  // Sur téléphone, le menu d'options d'un élément s'ouvre avec ce bouton « ⋯ » (au lieu d'un appui long invisible)
  const More = (it) => (
    <span className="nw-more" role="button" tabIndex={-1} aria-label="Plus d'options" data-testid={`nw-more-${it.id}`}
      onClick={(e) => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); const b = menuFor(it)(); showMenu(r.left, r.bottom, b.entries, b.title); }}><IoEllipsisHorizontal size={16} /></span>
  );
  const Menu = ({ c, className = "", num, col }) => (
    <nav className={"nw-menu " + className} aria-label={titleOf(c.s)}>
      {c.its.map((it, i) => (
        <button key={it.id} className={(i === c.sel ? "on " : "") + (it.main ? "go " : "") + (it.lock ? "lock" : "")} onMouseMove={col ? undefined : () => c.sel !== i && setSel(i)} onFocus={col ? undefined : () => setSel(i)}
          onClick={() => { if (col) { col(it); return; } setSel(i); it.go(); }} {...pressMenu(menuFor(it))} data-testid={`nw-${col ? "col-" : ""}${it.id}`}>
          {it.img && <span className="nw-th" style={{ backgroundImage: `url(${it.img})` }} />}
          {num && <i className="nw-n">{num(i)}</i>}
          <span className="nw-l">{it.tape && <i className="nw-tapei" aria-label="Cassette audio" />}{it.label}</span>
          {it.sub && <small className="nw-s">{it.sub}</small>}
          {it.lock && <IoLockClosed className="nw-lk" size={13} />}
          {it.mark && <em className="nw-mk">EN COURS</em>}
          {!col && c.s.k !== "home" && More(it)}
        </button>
      ))}
    </nav>
  );
  const Prog = () => (progress ? <div className="nw-prog"><span>{progress.label}</span><b><i style={{ width: `${Math.round(progress.ratio * 100)}%` }} /></b></div> : null);
  const year = new Date(item.created_at || Date.now()).getFullYear();
  // Deux accès rapides : « Reprendre » (là où l'on s'est arrêté, avec le visuel et la première phrase de la page)
  // et « Dernière sortie » (le dernier chapitre ou épisode publié), pour y aller en un geste.
  const lastIdx = isUnits && !item.coming_soon ? units.length - 1 : -1;
  const Card = ({ k, kicker, title, sub, img, ratio, excerpt, onGo, testid }) => (
    <button className={"nw-qc q-" + k} onClick={onGo} data-testid={testid}>
      <span className="nw-qc-img" style={img ? { backgroundImage: `url(${img})` } : undefined}><i>{k === "new" ? "NOUVEAU" : "▶"}</i></span>
      <span className="nw-qc-t"><small>{kicker}</small><b>{title}</b>{excerpt ? <q>{excerpt}</q> : <em>{sub}</em>}{ratio != null && <i><u style={{ width: `${Math.round(ratio * 100)}%` }} /></i>}</span>
    </button>
  );
  const Resume = () => {
    const cards = [];
    if (current != null && progress) { const u = units[current] || {}; cards.push(<Card key="r" k="resume" kicker="REPRENDRE" title={u.title || progress.label} sub={progress.label} img={u.image || cover || bg} ratio={progress.inUnit ?? progress.ratio} excerpt={progress.excerpt} onGo={() => openUnit(current, { resume: true })} testid="nw-resume-card" />); }
    if (lastIdx >= 0 && lastIdx !== current && units.length > 1) { const u = units[lastIdx] || {}; cards.push(<Card key="n" k="new" kicker="DERNIÈRE SORTIE" title={u.title || `${unitWord[0].toUpperCase() + unitWord.slice(1)} ${lastIdx + 1}`} sub={`${unitWord[0].toUpperCase() + unitWord.slice(1)} ${lastIdx + 1} / ${units.length}`} img={u.image || cover || bg} onGo={() => openUnit(lastIdx)} testid="nw-latest-card" />); }
    return cards.length ? <div className={"nw-quick n" + cards.length}>{cards}</div> : Prog();
  };

  // ---------- l'écran d'accueil : une mise en page par ambiance ----------
  // La fenêtre façon Nier : l'image et le texte suivent le bouton choisi ; « Reprendre » y montre son visuel
  const Win = (c, cls = "") => {
    const cur = c.cur || {}; const img = (item.win_imgs || {})[cur.id] || cur.win || cover || bg;
    return (
      <section className={"nw-win " + cls} key={"w" + (cur.id || "")} data-testid="nw-win">
        <header><span>{cur.label || item.title}</span>{cur.sub && <small>{cur.sub}</small>}</header>
        <div className="nw-win-in">
          {img && <span className="nw-win-img" style={{ backgroundImage: `url(${img})` }}>{cur.id && <WinEdit k={cur.id} has={!!(item.win_imgs || {})[cur.id]} />}</span>}
          <div className="nw-win-txt">
            <p className="nw-desc">{cur.desc || item.synopsis}</p>
          </div>
        </div>
      </section>
    );
  };
  const Head = ({ k = true, tag = true } = {}) => (<>
    {k && <p className="nw-k">{catLabel} · {year}</p>}
    <h1 className="nw-title" data-testid="detail-title">{item.title}</h1>
    {tag && item.tagline && <p className="nw-tag">{item.tagline}</p>}
  </>);
  // l'écran d'accueil : une mise en page par thème, la même fenêtre partout
  // ===== Les six mondes de la refonte : une même liste (les rubriques, ou les chapitres dans « Lire »), six mises en scène =====
  const IMG_POOL = useMemo(() => { const u = (x) => (typeof x === "string" ? x : x?.url || x?.image || x?.src || x?.img || ""); const l = [...(item.gallery || []), ...(item.intention_images || []), ...units.map((x) => x.image)].map(u).filter((x) => x && typeof x === "string"); return [...new Set(l)].slice(0, 24); }, [item, units]); // eslint-disable-line
  const WorldList = (E, sel0, level) => {
    const sel = Math.max(0, Math.min(sel0 || 0, E.length - 1)); const cur = E[sel] || {};
    const pick = (i) => { if (i !== sel) setSel(i); };
    const enter = (e) => { sfx("select"); e.go(); };
    // les flèches des grilles : précédent / suivant, au doigt comme à la souris (la carte choisie revient au centre)
    const arrows = (cls) => E.length > 1 && <div className={"gr-arw " + cls} role="group" aria-label="Naviguer">
      <button type="button" onClick={(ev) => { ev.stopPropagation(); if (sel > 0) { sfx("nav"); pick(sel - 1); requestAnimationFrame(() => document.querySelector(".lm-b.on")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" })); } }} disabled={sel === 0} aria-label="Précédent" data-testid="gr-prev"><IoChevronBack size={20} /></button>
      <button type="button" onClick={(ev) => { ev.stopPropagation(); if (sel < E.length - 1) { sfx("nav"); pick(sel + 1); requestAnimationFrame(() => document.querySelector(".lm-b.on")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" })); } }} disabled={sel >= E.length - 1} aria-label="Suivant" data-testid="gr-next"><IoChevronForward size={20} /></button>
    </div>;
    const art = bg || cover;
    // la fenêtre des mondes classiques : l'image de la rubrique survolée (la sienne, sinon celle de l'œuvre) ; un clic y entre ; l'artiste peut la changer
    const ecran = (cls = "") => <div className={"cl-ecran " + cls} role="button" tabIndex={-1} onClick={() => enter(cur)} aria-label={cur.label} data-testid="cl-ecran">
      <span key={"e" + (cur.id || "")} className="cl-ecran-img" style={bgu(cur.img || art)} /><i className="cl-ecran-fr" aria-hidden="true" /><WinEdit k={cur.id} has={!!(item.win_imgs || {})[cur.id]} /></div>;
    const clc = mnSide && level === "home" ? " cl-mn mn-" + mnSide : mnSide ? " mn-" + mnSide : "";
    // Sur ordinateur, dans le panneau de droite : de grandes cartes avec image (pas un second menu dans le menu)
    if (wide && level !== "home") {
      const im = (e, i) => (e.img ? bgu(e.img) : (IMG_POOL.length ? bgu(IMG_POOL[i % IMG_POOL.length]) : art ? bgu(art) : undefined));
      return <div className={"pc-cards n" + Math.min(E.length, 4)} data-testid={"pc-cards-" + level}>
        {E.map((e, i) => <button type="button" key={e.id || i} className={"pc-card" + (i === sel ? " on" : "") + (e.lock ? " lock" : "")} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => enter(e)} data-testid={"nw-" + (e.id || i)}>
          <span className="pc-img" style={im(e, i)}>{e.n ? <em>{e.n}</em> : null}{e.lock ? <IoLockClosed size={18} /> : null}</span>
          <span className="pc-tx">{e.count ? <small>{e.count}</small> : null}<b>{e.label}</b>{e.desc ? <span>{e.desc}</span> : null}</span>
        </button>)}
      </div>;
    }
    const xOf = (i) => `${E.length > 1 ? Math.round((i / (E.length - 1)) * 100) : 50}%`;
    // l'image d'une rubrique : la sienne (le making of, l'autre monde, l'épisode…), sinon une image de l'œuvre prise à tour de rôle
    // (moodboard, intentions, images des épisodes ou chapitres), sinon l'affiche cadrée autrement
    const imgOf = (e, i) => { if (e.img) return { ...bgu(e.img) }; const p = IMG_POOL.filter((u) => u !== art); if (p.length && i > 0) return { ...bgu(p[(i - 1) % p.length]) }; return art ? { ...bgu(art), backgroundPosition: `${xOf(i)} 30%` } : undefined; };
    const fitL = (t) => Math.max(String(t || "").length, 6); // la longueur du titre : sur téléphone, sa taille en dépend (une ligne si possible)
    const title = level === "home"
      ? <><p className="nw-k">{catLabel} · {isUnits ? plural(units.length, unitWord, unitWord + "s") : year}</p><h1 className="nw-title" data-testid="detail-title" style={{ "--tl": fitL(item.title) }}>{item.title}</h1>{item.tagline && <p className="nw-tag">{item.tagline}</p>}</>
      : level === "units" ? <><p className="nw-k">{item.title}</p><h1 className="nw-title" style={{ "--tl": fitL(unitsLabel) }}>{unitsLabel}</h1><p className="nw-tag">{plural(units.length, unitWord, unitWord + "s")}{progress ? ` · ${progress.label}` : ""}</p></>
        : <><p className="nw-k">{item.title}</p><h1 className="nw-title" style={{ "--tl": fitL(titleOf({ k: level })) }}>{titleOf({ k: level })}</h1><p className="nw-tag">{plural(E.length, "élément", "éléments")}</p></>;
    const lab = (e) => (level === "units" ? (e.lock ? "Verrouillé" : e.cur ? "Reprendre" : item.launch_type === "chapters" ? "Lire" : "Regarder") : level === "making" ? "Ouvrir" : level === "neighbors" ? "Y aller" : level === "embeds" ? "Ouvrir le lien" : e.id === "launch" || e.id === "resume" || e.id === "start" ? e.label : "Entrer");
    const Icn = ({ e, size }) => (e.lock ? <IoLockClosed size={size} /> : WPACK[ws] && e.pn ? <PackIcon pack={WPACK[ws]} name={e.pn} size={size} /> : <e.Ic size={size} />);
    const prog = isUnits && units.length > 0 && level === "home" && <div className="wx-prog"><span>{progress ? progress.label : `${plural(units.length, unitWord, unitWord + "s")} à découvrir`}</span><b><i style={{ width: `${Math.round(Math.max(0, doneRatio) * 100)}%` }} /></b></div>;
    switch (ws) {
      // ---- MANIFESTE (d'après Persona 3 Reload et Metaphor) : de grands mots empilés en biais, un seul choix en rouge, le personnage en grand
      case "manifeste": return (
        <div className={"nw-home h-mx lv-" + level + clc} data-testid="nw-manifeste">
          <div className="mx-head">{title}</div>
          {level === "home" && ecran("ec-mx")}
          <nav className="mx-list" aria-label={level === "home" ? item.title : titleOf({ k: level })}>
            {E.map((e, i) => <button key={e.id} className={"mx-it" + (i === sel ? " on" : "") + (e.lock ? " lock" : "")} style={{ "--i": i }} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => enter(e)} {...(level === "home" ? pressMenu(menuFor(e)) : {})} data-testid={`nw-${e.id}`}><span className="mx-w">{e.label}</span>{i === sel && (e.count || e.sub) && <small>{e.count || e.sub}</small>}</button>)}
          </nav>
          <p className="mx-desc" key={"d" + cur.id}><b>{cur.label}</b>{cur.desc || ""}</p>
        </div>
      );
      // ---- LACÉRÉ (classique, d'après Dishonored) : des bandes de papier noir déchiré, la choisie en crème ; le mot « Menu » à la verticale
      case "lacere": return (
        <div className={"nw-home h-lc lv-" + level + clc} data-testid="nw-lacere">
          <div className="lc-head">{title}</div>
          {level === "home" && ecran("ec-lc")}
          <div className="lc-block">
            <span className="lc-vert" aria-hidden="true">{level === "home" ? "Menu" : titleOf({ k: level })}</span>
            <nav className="lc-list" aria-label={level === "home" ? item.title : titleOf({ k: level })}>
              {E.map((e, i) => <button key={e.id} className={"lc-it" + (i === sel ? " on" : "") + (e.lock ? " lock" : "")} style={{ "--i": i }} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => enter(e)} {...(level === "home" ? pressMenu(menuFor(e)) : {})} data-testid={`nw-${e.id}`}><b>{e.label}</b>{i === sel && (e.count || e.sub) && <small>{e.count || e.sub}</small>}</button>)}
            </nav>
          </div>
          <p className="lc-desc" key={"d" + cur.id}>{cur.desc || ""}</p>
        </div>
      );
      // ---- FRESQUE (classique, d'après Metaphor et Persona 3 Reload) : de grandes capitales à empattements en cascade, la choisie sur un bandeau blanc qui traverse l'écran
      case "fresque": return (
        <div className={"nw-home h-fq lv-" + level + clc} data-testid="nw-fresque">
          <div className="fq-head">{title}</div>
          {level === "home" && ecran("ec-fq")}
          <nav className="fq-list" aria-label={level === "home" ? item.title : titleOf({ k: level })}>
            {E.map((e, i) => <button key={e.id} className={"fq-it" + (i === sel ? " on" : "") + (e.lock ? " lock" : "")} style={{ "--i": i, "--d": Math.abs(i - sel) }} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => enter(e)} {...(level === "home" ? pressMenu(menuFor(e)) : {})} data-testid={`nw-${e.id}`}>{i === sel && <span className="fq-band" aria-hidden="true" />}<b>{e.label}</b>{i === sel && (e.count || e.sub) && <small>{e.count || e.sub}</small>}</button>)}
          </nav>
          <p className="fq-desc" key={"d" + cur.id}>{cur.desc || ""}</p>
        </div>
      );
      // ---- RELIQUES : de hautes cartes encadrées ; on les fait tourner au doigt ; celle du milieu avance, sa fiche s'ouvre à côté
      case "reliques": {
        const go = (d) => pick(Math.max(0, Math.min(E.length - 1, sel + d)));
        const openRq = (btn, e, i) => {
          const r = btn.getBoundingClientRect(); const R0 = rootR.current ? rootR.current.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
          sfx("select");
          setRqOpen({ id: e.id, rect: { t: (r.top - R0.top) / ZM.z, l: (r.left - R0.left) / ZM.z, r: (R0.width - (r.right - R0.left)) / ZM.z, b: (R0.height - (r.bottom - R0.top)) / ZM.z }, img: imgOf(e, i), kj: e.kj, label: e.label, sub: level === "home" ? "la voie" : (e.sub || e.n), desc: e.desc || (level === "home" ? item.synopsis : ""), count: e.count, n: e.n, total: pad2(E.length), cta: lab(e), lock: e.lock, go: e.go, work: item.title });
        };
        const stepOf = (row) => { const c = row.querySelector(".rq-c"); return c ? c.offsetWidth * (window.innerWidth < 861 ? 0.78 : 0.68) : 160; };
        const down = (ev) => { RQ.x = (ev.clientX / ZM.z); RQ.y = (ev.clientY / ZM.z); RQ.sw = false; RQ.drag = false; };
        const move = (ev) => { if (RQ.x == null) return; const dx = (ev.clientX / ZM.z) - RQ.x, dy = (ev.clientY / ZM.z) - RQ.y; const row = ev.currentTarget; if (!RQ.drag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { RQ.drag = true; try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (_) {} row.classList.add("dragging"); } if (RQ.drag) { const st = stepOf(row); row.style.setProperty("--dg", Math.max(-st * (E.length - 1 - sel + 0.3), Math.min(st * (sel + 0.3), dx)) + "px"); } };
        const up = (ev) => { if (RQ.x == null) return; const row = ev.currentTarget; const dx = (ev.clientX / ZM.z) - RQ.x; RQ.x = null; row.classList.remove("dragging"); row.style.setProperty("--dg", "0px"); if (!RQ.drag) return; RQ.drag = false; RQ.sw = true; const n = Math.round(-dx / stepOf(row)); if (n) { sfx("nav"); go(n); } };
        return (
        <div className={"nw-home h-rq lv-" + level} data-testid="nw-reliques">
          <header className="rq-top"><button onClick={() => go(-1)} aria-label="Précédent" disabled={sel === 0}><kbd>‹</kbd></button><b>{level === "home" ? "CHOISIS TA VOIE" : (level === "units" ? unitsLabel : titleOf({ k: level })).toUpperCase()}</b><span className="rq-pos">{pad2(sel + 1)} / {pad2(E.length)}</span><button onClick={() => go(1)} aria-label="Suivant" disabled={sel >= E.length - 1}><kbd>›</kbd></button></header>
          <div className="rq-info" key={"i" + cur.id}>
            <div className="rq-tt">{title}</div>
            <h2><small>{level === "home" ? "la voie" : cur.sub || cur.n}</small>{cur.label}</h2>
            <p>{cur.desc || (level === "home" ? item.synopsis : "")}</p>
            {cur.count && <p className="rq-stat"><span>{cur.count}</span></p>}
            <button className="rq-go" onClick={(ev) => { const c = level !== "home" && ev.currentTarget.closest(".h-rq")?.querySelector(".rq-c.on"); if (c) openRq(c, cur, sel); else enter(cur); }} data-testid="nw-rq-go">{lab(cur)} <IoChevronForward size={14} /></button>
          </div>
          <div className="rq-row" role="list" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={(ev) => { RQ.x = null; RQ.drag = false; ev.currentTarget.classList.remove("dragging"); ev.currentTarget.style.setProperty("--dg", "0px"); }}>
            {E.map((e, i) => { const d = i - sel; if (Math.abs(d) > 4) return null; return (
              <button key={e.id} role="listitem" className={"rq-c" + (d === 0 ? " on" : "") + (e.lock ? " lock" : "")} style={{ "--d": d, "--ad": Math.abs(d), zIndex: 20 - Math.abs(d) }} onClick={(ev) => { if (RQ.sw) { RQ.sw = false; return; } if (d !== 0) { sfx("nav"); pick(i); return; } if (level === "home") enter(e); else openRq(ev.currentTarget, e, i); }} aria-label={e.label} data-testid={`nw-${e.id}`} draggable={false}>
                <span className="rq-art" style={imgOf(e, i)} /><span className="rq-fr" /><i className="rq-k">{e.kj}</i>
                {e.count && <span className="rq-n">{e.count}</span>}
                <span className="rq-l"><small>{level === "home" ? "la voie" : e.sub || e.n}</small><b>{e.label}</b></span>
              </button>); })}
          </div>
          <div className="rq-dots" aria-hidden="true">{E.map((e, i) => <i key={e.id} className={i === sel ? "on" : ""} />)}</div>
        </div>
      ); }
      // ---- LAMES : une lame par rubrique ; l'affiche découpée sur toutes ; celle qu'on vise s'ouvre et dit ce qu'il y a dedans
      case "eclats": return (
        <div className={"nw-home h-lm lv-" + level} data-testid="nw-eclats">
          <div className="lm-head">{title}</div>
          <div className="lm-strip" style={{ "--n": E.length }}>
            {E.map((e, i) => (
              <button key={e.id} className={"lm-b" + (i === sel ? " on" : "") + (e.lock ? " lock" : "") + (e.cur ? " cur" : "")} style={{ "--i": i }} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => enter(e)} data-testid={`nw-${e.id}`}>
                <span className="lm-img" style={imgOf(e, i)} /><span className="lm-shade" />
                <span className="lm-n">{e.n}</span>
                <span className="lm-lab"><b>{e.lock && <IoLockClosed size={13} />} {e.label}</b>{e.count && <small>{e.count}</small>}</span>
                <span className="lm-open"><span className="lm-desc">{e.desc || (level === "units" ? e.sub : "")}</span><em>{lab(e)} <IoChevronForward size={14} /></em></span>
                {e.cur && <span className="lm-cur">EN COURS</span>}
              </button>))}
          </div>
          {arrows("gr-lm")}
        </div>
      );
      // ---- VEILLÉE, ODYSSÉE, GRIMOIRE, CADRAN, ESCADRE : la même liste de haut en bas, cinq mises en scène
      // ---- DOSSIER (classique) : la fiche du personnel — la photo agrafée à gauche, la feuille à droite, le tampon
      case "dossier": return (
        <div className={"nw-home h-ds lv-" + level + clc} data-testid="nw-dossier">
          <div className="ds-folder">
            <figure className="ds-photo" key={"p" + (cur.img ? cur.id : "x")} onClick={() => enter(cur)}><span style={cur.img ? bgu(cur.img) : bgu(art)} /><WinEdit k={cur.id} has={!!(item.win_imgs || {})[cur.id]} /><i className="ds-tape" aria-hidden="true" /><b className="ds-tag" aria-hidden="true">{cur.kj || item.kanji || "◆"}</b></figure>
            <div className="ds-sheet">
              <header className="ds-hd"><span className="ds-logo" aria-hidden="true">{item.kanji || "✦"}</span><div><small>{level === "home" ? "Dossier de l'œuvre" : titleOf({ k: level })}</small><b>FICHE · {String(catLabel || "œuvre").toUpperCase()}</b></div><em>{pad2(sel + 1)} / {pad2(E.length)}</em></header>
              <div className="ds-title">{title}</div>
              <p className="ds-info">Information</p>
              <nav className="ds-list" aria-label={level === "home" ? item.title : titleOf({ k: level })}>
                <MfCursor sel={sel} tick={level + E.length} cls="ds-cur" />
                {E.map((e, i) => <button key={e.id} className={"ds-it" + (i === sel ? " on" : "") + (e.lock ? " lock" : "")} style={{ "--i": i }} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => enter(e)} {...(level === "home" ? pressMenu(menuFor(e)) : {})} data-testid={`nw-${e.id}`}><i>{e.n}</i><b>{e.label}</b><span className="ds-dots" aria-hidden="true" /><small>{e.cur ? "EN COURS" : e.count || e.sub || ""}</small></button>)}
              </nav>
              <p className="ds-desc" key={"d" + cur.id}>{cur.desc || ""}</p>
              <footer className="ds-ft"><span className="ds-sign">{item.title}</span><span className="ds-stamp">Confidentiel</span></footer>
            </div>
          </div>
        </div>
      );
      // ---- SÉLECTION (grille) : l'écran de choix d'un jeu de rythme — le grand numéro, la carte choisie en grand, les autres en file
      case "selection": {
        const stepS = (row) => { const c = row.querySelector(".se-c:not(.on)"); return c ? c.getBoundingClientRect().width / ZM.z + 14 : 180; }; // la taille vue (la carte est réduite par transformation)
        const down = (ev) => { RQ.x = (ev.clientX / ZM.z); RQ.y = (ev.clientY / ZM.z); RQ.sw = false; RQ.drag = false; };
        const move = (ev) => { if (RQ.x == null) return; const dx = (ev.clientX / ZM.z) - RQ.x, dy = (ev.clientY / ZM.z) - RQ.y; const row = ev.currentTarget; if (!RQ.drag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { RQ.drag = true; try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (_) {} row.classList.add("dragging"); } if (RQ.drag) { const st = stepS(row); row.style.setProperty("--dg", Math.max(-st * (E.length - 1 - sel + 0.3), Math.min(st * (sel + 0.3), dx)) + "px"); } };
        const up = (ev) => { if (RQ.x == null) return; const row = ev.currentTarget; const dx = (ev.clientX / ZM.z) - RQ.x; RQ.x = null; row.classList.remove("dragging"); row.style.setProperty("--dg", "0px"); if (!RQ.drag) return; RQ.drag = false; RQ.sw = true; const n = Math.round(-dx / stepS(row)); if (n) { sfx("nav"); pick(Math.max(0, Math.min(E.length - 1, sel + n))); } };
        return (
          <div className={"nw-home h-se lv-" + level} data-testid="nw-selection">
            <div className="se-head">{title}</div>
            <div className="se-side" aria-hidden="true"><b className="se-num" key={"n" + sel}>{pad2(sel + 1)}</b><span className="se-lab" key={"l" + sel}>{cur.label}</span><small>{cur.count || cur.sub || ""}</small></div>
            <div className="se-row" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={(ev) => { RQ.x = null; RQ.drag = false; ev.currentTarget.classList.remove("dragging"); ev.currentTarget.style.setProperty("--dg", "0px"); }}>
              {E.map((e, i) => { const d = i - sel; if (d < -2 || d > 5) return null; return (
                <button key={e.id} className={"se-c" + (d === 0 ? " on" : "") + (e.lock ? " lock" : "")} style={{ "--xd": d < 0 ? d : d === 0 ? 0 : d - 1, "--big": d > 0 ? 1 : 0, "--i": i }} onClick={() => { if (RQ.sw) { RQ.sw = false; return; } if (d === 0) enter(e); else { sfx("nav"); pick(i); } }} onFocus={() => pick(i)} data-testid={`nw-${e.id}`}>
                  <span className="se-img" style={imgOf(e, i)} /><span className="se-t"><b>{e.label}</b><small>{e.count || e.sub || ""}</small></span>
                  {(e.cur || (level === "units" && i === E.length - 1)) && <em className="se-new">{e.cur ? "En cours" : "Nouveau"}</em>}
                  <span className="se-go"><Icn e={e} size={16} /> {lab(e)}</span>
                </button>); })}
            </div>
            {arrows("gr-se")}
          </div>
        );
      }
      // ---- CENTRÉ : Veillée (le menu d'un conte, l'image encadrée de papier déchiré) et Signal (le menu de science-fiction, des crochets qui glissent)
      case "veillee": case "odyssee": case "brume": case "manoir": return (
        <div className={"nw-home h-ct c-" + ws + " lv-" + level} data-testid={"nw-" + ws}>
          {ws === "veillee" && <p className="ct-top">{level === "home" ? "Menu principal" : titleOf({ k: level })}<span className="ct-orn" aria-hidden="true"><i /><b /><i /></span></p>}
          <div className="ct-frame">
            <span className="ct-art" key={"a" + (level !== "home" && cur.img ? cur.id : "x")} style={level !== "home" && cur.img ? bgu(cur.img) : bgu(art)} aria-hidden="true" />
            <div className="ct-head">{title}</div>
            <nav className="ct-list" aria-label={level === "home" ? item.title : titleOf({ k: level })}>
              <MfCursor sel={sel} tick={level + E.length} cls="ct-cur" />
              {E.map((e, i) => <button key={e.id} className={"ct-it" + (i === sel ? " on" : "") + (e.lock ? " lock" : "")} style={{ "--i": i }} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => enter(e)} {...(level === "home" ? pressMenu(menuFor(e)) : {})} data-testid={`nw-${e.id}`}><b>{e.label}</b></button>)}
            </nav>
            <p className="ct-desc" key={"d" + cur.id}>{cur.desc || cur.count || cur.sub || ""}</p>
            {ws === "odyssee" && <p className="ct-legend" aria-hidden="true"><kbd>Entrée</kbd> Choisir <kbd>Échap</kbd> Retour</p>}
          </div>
        </div>
      );
      // ---- CADRAN, deuxième : Éclipse — l'image dans la lune, les médaillons tout autour ; l'anneau tourne pour amener le choix en haut
      // ---- CADRAN et ÉCLIPSE : une roue (un barillet) qu'on fait tourner au doigt ; un cran par rubrique, le choix toujours au milieu
      case "cadran": case "grimoire": {
        const N = Math.max(1, E.length); const ST = N > 10 ? 11 : 14;
        const cancel = (ev) => { RQ.x = null; RQ.drag = false; ev.currentTarget.classList.remove("dragging"); ev.currentTarget.style.setProperty("--dg", "0"); };
        const dn = (ev) => { RQ.x = (ev.clientX / ZM.z); RQ.y = (ev.clientY / ZM.z); RQ.sw = false; RQ.drag = false; RQ.tick = 0; RQ.hz = false; }; // les deux cadrans tournent comme un barillet, de haut en bas, sur le côté
        const per = (w) => (RQ.hz ? Math.max(48, w.offsetWidth * 0.13) : Math.max(40, (w.querySelector(".cw-it.on")?.offsetHeight || 0) + w.offsetHeight * 0.1));
        const mv = (ev) => { if (RQ.x == null) return; const dx0 = (ev.clientX / ZM.z) - RQ.x; const dy0 = (ev.clientY / ZM.z) - RQ.y; const dy = RQ.hz ? dx0 : dy0; const w = ev.currentTarget; if (!RQ.drag && Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(RQ.hz ? dy0 : dx0)) { RQ.drag = true; try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (_) {} w.classList.add("dragging"); } if (!RQ.drag) return; const g = Math.max(-sel - 0.35, Math.min(N - 1 - sel + 0.35, -dy / per(w))); w.style.setProperty("--dg", g.toFixed(3)); const t = Math.round(g); if (t !== RQ.tick) { RQ.tick = t; sfx("nav"); } };
        const up = (ev) => { if (RQ.x == null) return; const w = ev.currentTarget; RQ.x = null; w.classList.remove("dragging"); const g = parseFloat(w.style.getPropertyValue("--dg") || "0"); w.style.setProperty("--dg", "0"); if (!RQ.drag) return; RQ.drag = false; RQ.sw = true; const n = Math.round(g); if (n) pick(Math.max(0, Math.min(N - 1, sel + n))); };
        const wh = (ev) => { RQ.wh = (RQ.wh || 0) + ev.deltaY; if (Math.abs(RQ.wh) < 50) return; const n = RQ.wh > 0 ? 1 : -1; RQ.wh = 0; const j = Math.max(0, Math.min(N - 1, sel + n)); if (j !== sel) { sfx("nav"); pick(j); } };
        return (
          <div className={"nw-home h-cw w-" + ws + " lv-" + level} data-testid={"nw-" + ws} style={{ "--st": ST + "deg" }}>
            <div className="cw-head">{title}</div>
            <div className="cw-wheel" onPointerDown={dn} onPointerMove={mv} onPointerUp={up} onPointerCancel={cancel} onWheel={wh}>
              <div className="cw-orb" aria-hidden="true"><span className="cw-img" key={"o" + (cur.img ? cur.id : "x")} style={cur.img ? bgu(cur.img) : bgu(art)} /><span className="cw-ring" /><span className="cw-ring r2" /></div>
              <span className="cw-notch" aria-hidden="true" />
              <div className="cw-ctl"><button type="button" onClick={(ev) => { ev.stopPropagation(); if (sel > 0) { sfx("nav"); pick(sel - 1); } }} disabled={sel === 0} aria-label="Rubrique précédente" data-testid="cw-up"><IoChevronForward size={18} style={{ transform: "rotate(-90deg)" }} /></button><button type="button" onClick={(ev) => { ev.stopPropagation(); if (sel < N - 1) { sfx("nav"); pick(sel + 1); } }} disabled={sel >= N - 1} aria-label="Rubrique suivante" data-testid="cw-down"><IoChevronForward size={18} style={{ transform: "rotate(90deg)" }} /></button></div>
              <div className="cw-items">
                {E.map((e, i) => { const d = i - sel; if (Math.abs(d) > 6) return null; return (
                  <button key={e.id} className={"cw-it" + (d === 0 ? " on" : "") + (e.lock ? " lock" : "")} style={{ "--d": d, "--ad": Math.abs(d) }} onClick={() => { if (RQ.sw) { RQ.sw = false; return; } if (d === 0) enter(e); else { sfx("nav"); pick(i); } }} {...(level === "home" ? pressMenu(menuFor(e)) : {})} data-testid={`nw-${e.id}`}>
                    <span className="cw-md">{level !== "home" && e.img ? <span className="cw-th" style={bgu(e.img)} /> : <Icn e={e} size={22} />}</span>
                    <span className="cw-tx"><b>{e.label}</b>{d === 0 && (e.count || e.sub) && <small>{e.count || e.sub}</small>}</span>
                  </button>); })}
              </div>
            </div>
            <div className="cw-info" key={"i" + cur.id}>
              <p className="cw-k">{cur.n} / {pad2(N)}</p>
              <h2>{cur.label}</h2>
              {cur.desc && <p className="cw-d">{cur.desc}</p>}
              <button className="cw-go" onClick={() => enter(cur)} data-testid="nw-cw-go">{lab(cur)} <IoChevronForward size={14} /></button>
            </div>
          </div>
        );
      }
      case "escadre": case "cozy": case "console": case "terminal": {
        const R = E.length > 1 ? E.length - 1 : 1; const hud = ws === "console" || ws === "terminal";
        return (
          <div className={"nw-home h-vm v-" + ws + " lv-" + level + (hud ? (menuPick ? " mn-" + menuPick : "") : clc)} data-testid={"nw-" + ws}>
            {/* Console et Terminal : l'habillage d'un menu de jeu Nexus (crochets aux coins, repère, compteur, hachures) */}
            {hud && <div className="hx-deco" aria-hidden="true"><i className="hx-c tl" /><i className="hx-c tr" /><i className="hx-c bl" /><i className="hx-c br" />
              <span className="hx-id"><b>//</b> SN-{pad2(sel + 1)} <em>↙</em></span><span className="hx-cpt">{pad2(sel + 1)}/{pad2(E.length)}</span><span className="hx-hach" /><span className="hx-fil" /></div>}
            {/* la fenêtre : l'écran montre l'image de la rubrique survolée ; on clique pour y entrer ; l'artiste peut la changer */}
            {hud && <div className="hx-ecran" role="button" tabIndex={-1} onClick={() => enter(cur)} aria-label={cur.label}><span key={"e" + (cur.id || "")} className="hx-ecran-img" style={bgu(cur.img || bg || cover)} /><WinEdit k={cur.id} has={!!(item.win_imgs || {})[cur.id]} /></div>}
            {(ws === "escadre" || ws === "cozy") && level === "home" && ecran("ec-" + ws)}
            {ws === "cadran" && <div className="cd-orb" aria-hidden="true"><span className="cd-img" key={"o" + cur.id} style={cur.img ? bgu(cur.img) : bgu(art)} /><span className="cd-ring" /><span className="cd-ring r2" /></div>}
            <div className="vm-head">{title}</div>
            <nav className="vm-list" style={{ "--k": CK(E.length - 1) }} aria-label={level === "home" ? item.title : titleOf({ k: level })}>
              {E.map((e, i) => (
                <button key={e.id} className={"vm-it" + (i === sel ? " on" : "") + (e.lock ? " lock" : "") + (e.cur ? " cur" : "")} style={{ "--i": i, "--t": i / R, "--f": Math.sqrt(Math.max(0, 1 - (CK(R) * (i - R / 2)) ** 2)) }} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => enter(e)} {...(level === "home" ? pressMenu(menuFor(e)) : {})} data-testid={`nw-${e.id}`}>
                  {level !== "home" && e.img && ws !== "veillee" && ws !== "grimoire" ? <span className="vm-th" style={bgu(e.img)} /> : <span className="vm-ic"><Icn e={e} size={18} /></span>}
                  <span className="vm-tx"><b>{e.label}</b>{(level === "home" ? e.count : e.sub) && <small>{level === "home" ? e.count : e.sub}</small>}</span>
                  {e.cur && <em>EN COURS</em>}
                  <span className="vm-go" aria-hidden="true"><IoChevronForward size={16} /></span>
                </button>))}
            </nav>
            {(ws === "odyssee" || ws === "cadran" || ws === "escadre" || hud) && <aside className="vm-side" key={"s" + cur.id}>
              <p className="vm-k">{cur.n} / {pad2(E.length)}{cur.count && level === "home" ? ` · ${cur.count}` : ""}</p>
              <h2>{cur.label}</h2>
              {(cur.desc || level === "home") && <p className="vm-d">{cur.desc || item.synopsis}</p>}
              <button className="vm-cta" onClick={() => enter(cur)} data-testid="nw-vm-go">{lab(cur)} <IoChevronForward size={14} /></button>
              {level === "home" && prog}
            </aside>}
            {ws === "grimoire" && <b className="gr-giant" aria-hidden="true">{level === "home" ? item.title : titleOf({ k: level })}</b>}
          </div>
        );
      }
      // ---- BASE : l'écran d'accueil d'un jeu mobile ; l'affiche en grand, la tuile « Continuer », les rubriques en mosaïque
      case "base": {
        if (level === "units") return (
          <div className="nw-home h-bs lv-units" data-testid="nw-base">
            <div className="bs-uhead">{title}</div>
            <div className="bs-stages">{E.map((e, i) => (
              <button key={e.id} className={"bs-st" + (i === sel ? " on" : "") + (e.lock ? " lock" : "") + (e.cur ? " cur" : "")} style={{ "--i": i }} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => enter(e)} data-testid={`nw-${e.id}`}>
                <span className="bs-sti" style={imgOf(e, i)} /><b className="bs-stn">{item.launch_type === "chapters" ? "CH" : "EP"}-{e.n}</b>
                <span className="bs-stl">{e.lock && <IoLockClosed size={12} />} {e.label}</span>{e.cur && <em>EN COURS</em>}
              </button>))}</div>
          </div>
        );
        const big = E.find((e) => e.id === "resume") || E.find((e) => e.id === "start") || E.find((e) => e.id === "launch") || E[0];
        const second = E.filter((e) => e !== big && ["launch", "buy", "unlock", "wish", "trailer"].includes(e.id));
        const small = E.filter((e) => e !== big && !second.includes(e));
        const T = (e, cls, extra) => <button key={e.id} className={"bs-t " + cls + (e.i === sel ? " on" : "")} style={{ "--k": e.i }} onMouseEnter={() => pick(e.i)} onFocus={() => pick(e.i)} onClick={() => enter(e)} data-testid={`nw-${e.id}`}>{extra}<i className="bs-kj">{e.kj}</i><b>{e.label}</b>{e.count && <small>{e.count}</small>}</button>;
        return (
          <div className="nw-home h-bs" data-testid="nw-base">
            <div className="bs-res"><span><b>{isUnits ? units.length : "—"}</b>{isUnits ? unitWord + "s" : "format"}</span><span><b>{item.gallery?.length || 0}</b>images</span><span><b>{making.length}</b>coulisses</span><span><b>{commentsCount || 0}</b>avis</span></div>
            <div className="bs-hero"><span className="bs-cut" style={bgu(cover || art)} /><div className="bs-name">{title}</div></div>
            <div className="bs-tiles">
              <button className={"bs-t bs-big" + (big.i === sel ? " on" : "")} onMouseEnter={() => pick(big.i)} onFocus={() => pick(big.i)} onClick={() => enter(big)} data-testid={`nw-${big.id}`}>
                <span className="bs-bigi" style={imgOf(big, 0)} />
                <span className="bs-num">{isUnits ? pad2((current ?? 0) + 1) : "▶"}</span>
                <span className="bs-bigt"><b>{big.label}</b><small>{big.count || big.sub || ""}</small></span>
                <i className="bs-kj">{big.kj}</i>
              </button>
              {second.map((e) => T(e, "bs-mid"))}
              {small.map((e) => T(e, "bs-sm", <span className="bs-ic"><e.Ic size={17} /></span>))}
            </div>
            {making[0] && <button className="bs-news" onClick={() => push({ k: "making" })}><small>DERNIÈRE COULISSE</small><b>{making[0].title}</b></button>}
          </div>
        );
      }
      default: return null;
    }
  };
  const Home = (c) => {
    // les épisodes (ou chapitres) en accès direct, sous le menu : on choisit celui qu'on veut sans passer par « Regarder »
    const eRail = isUnits && units.length > 1 && !["panorama", "sommaire"].includes(ws) && !NEWW.includes(ws) && (
      <div className="nw-erail" data-testid="nw-erail">
        <p className="nw-erail-k">{unitsLabel} · accès direct</p>
        <div className="nw-erail-s" role="list">{units.map((u, i) => (
          <button key={u.id || i} role="listitem" className={"nw-eu" + (i === current ? " cur" : "") + (unitLocked(i) ? " lock" : "")} onClick={() => openUnit(i)} data-testid={`nw-erail-u${i}`}>
            <span className="nw-eu-img" style={{ backgroundImage: `url(${u.image || cover || bg || ""})` }}><i>{String(i + 1).padStart(2, "0")}</i>{unitLocked(i) && <IoLockClosed className="nw-eu-lk" />}</span>
            <span className="nw-eu-t"><b>{u.title || `${unitWord[0].toUpperCase() + unitWord.slice(1)} ${i + 1}`}</b>{i === current && <small>EN COURS</small>}</span>
          </button>))}</div>
      </div>);
    const phoneResume = <div className="nw-quickwrap">{Resume()}{eRail}</div>;
    switch (ws) {
      // ---- Dock : comme une application, l'image en grand et les rubriques en barre fixe en bas (voir plus bas)
      case "dock": return (
        <div className="nw-home h-dock">
          <span className="hd-art" style={cover || bg ? { backgroundImage: `url(${bg || cover})` } : undefined} aria-hidden="true" />
          <span className="hd-rain" aria-hidden="true" /><span className="hd-floor" aria-hidden="true" />
          <span className="hd-sign" aria-hidden="true">{item.kanji || "夜"}<i>ステーション・ネクサス</i></span>
          <div className="hd-txt">{Head()}<p className="hd-syn">{item.synopsis}</p>
            <div className="hd-acts">{homeItems.slice(0, 2).map((it, i) => <button key={it.id} className={"hd-btn" + (i === 0 ? " main" : "")} onClick={it.go} data-testid={`nw-${it.id}`}>{i === 0 && <IoPlay size={15} />}{it.label}{it.sub && <small>{it.sub}</small>}</button>)}</div>
            {phoneResume}
          </div>
        </div>
      );
      // ---- Panorama : le tableau de bord d'une console, l'affiche en fond et tout en rails horizontaux (rubriques, puis les épisodes / chapitres en accès direct)
      case "panorama": return (
        <div className="nw-home h-pano">
          <span className="hp-art" style={bg || cover ? { backgroundImage: `url(${bg || cover})` } : undefined} aria-hidden="true" />
          <span className="hp-grid" aria-hidden="true" /><span className="hp-scan" aria-hidden="true" />
          <div className="hp-head"><p className="hp-tel mono" aria-hidden="true">BAIE {String((item.order ?? 0) + 1).padStart(2, "0")} · AMARRAGE CONFIRMÉ · {isUnits ? `${units.length} ${unitWord.toUpperCase()}S À BORD` : "PRÊT AU LANCEMENT"}</p>{Head()}</div>
          <div className="hp-rail" role="list" data-testid="nw-pano-rail">
            {homeItems.map((it, i) => (
              <button key={it.id} role="listitem" className={"hp-card" + (i === c.sel ? " on" : "") + (i === 0 ? " big" : "")} onMouseEnter={() => setSel(i)} onFocus={() => setSel(i)} onClick={() => { setSel(i); it.go(); }} data-testid={`nw-${it.id}`}>
                <span className="hp-img" style={{ backgroundImage: `url(${it.win || cover || bg || ""})` }}><i className="hp-bay mono">MOD-{String(i + 1).padStart(2, "0")}</i></span>
                <span className="hp-t"><b>{it.label}</b>{it.sub && <small>{it.sub}</small>}</span>
              </button>
            ))}
          </div>
          {isUnits && <>
            <p className="hp-k">{unitsLabel} · accès direct</p>
            <div className="hp-rail units" role="list">
              {units.map((u, i) => (
                <button key={u.id || i} role="listitem" className={"hp-u" + (i === current ? " cur" : "") + (unitLocked(i) ? " lock" : "")} onClick={() => openUnit(i)} data-testid={`nw-pano-u${i}`}>
                  <span className="hp-img" style={{ backgroundImage: `url(${u.image || cover || bg || ""})` }}><i>{String(i + 1).padStart(2, "0")}</i></span>
                  <span className="hp-t"><b>{u.title || `${unitWord[0].toUpperCase() + unitWord.slice(1)} ${i + 1}`}</b>{i === current && <small>EN COURS</small>}</span>
                </button>
              ))}
            </div>
          </>}
        </div>
      );
      // ---- Revue : une seule page qui se lit en défilant, comme un magazine ; un sommaire fixe à gauche saute aux rubriques
      case "sommaire": {
        const jump = (id) => { const el = document.getElementById("nwr-" + id); el?.closest(".nw-homewrap")?.scrollTo({ top: el.offsetTop - 16, behavior: "smooth" }); };
        const secs = [isUnits && ["units", unitsLabel], making.length > 0 && ["making", "Making of"], item.gallery?.length > 0 && ["gallery", "Moodboard"], neighbors.length > 0 && ["neighbors", "Autres mondes"]].filter(Boolean);
        return (
          <div className="nw-home h-revue">
            <nav className="hr-toc" aria-label="Sommaire"><b>AU SOMMAIRE DE CE NUMÉRO</b>{secs.map(([id, t], i) => <button key={id} onClick={() => jump(id)}><i>{String(i + 1).padStart(2, "0")}</i>{t}</button>)}<button onClick={() => goWorldHome("cm")}><i>{String(secs.length + 1).padStart(2, "0")}</i>Commentaires</button><button onClick={() => push({ k: "support" })} data-testid="nw-revue-support"><i>{String(secs.length + 2).padStart(2, "0")}</i>Soutenir la station</button><button onClick={() => setCard({})} data-testid="nw-revue-share"><i>{String(secs.length + 3).padStart(2, "0")}</i>Partager</button></nav>
            <article className="hr-body">
              <header className="hr-mast">
                <div className="hr-paper" aria-hidden="true"><b>La Gazette de la Station</b><span>N° {String((item.order ?? 0) + 1).padStart(3, "0")} · {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · Prix : un regard</span></div>
                <span className="hr-stamp" aria-hidden="true">{item.coming_soon ? "Bientôt" : "Édition spéciale"}</span>
                {Head()}{(cover || bg) && <figure><span style={{ backgroundImage: `url(${cover || bg})` }} /></figure>}<p className="hr-lead">{item.synopsis}</p>
                <div className="hd-acts">{homeItems.slice(0, 2).map((it, i) => <button key={it.id} className={"hd-btn" + (i === 0 ? " main" : "")} onClick={it.go} data-testid={`nw-${it.id}`}>{i === 0 && <IoPlay size={15} />}{it.label}</button>)}</div>
                {phoneResume}
              </header>
              {isUnits && <section id="nwr-units" className="hr-sec"><h2><i>01</i>{unitsLabel}</h2>
                <ol className="hr-units">{units.map((u, i) => (
                  <li key={u.id || i}><button onClick={() => openUnit(i)} className={(i === current ? "cur " : "") + (unitLocked(i) ? "lock" : "")} data-testid={`nw-revue-u${i}`}>
                    <span className="n">{String(i + 1).padStart(2, "0")}</span><span className="t"><b>{u.title || `${unitWord[0].toUpperCase() + unitWord.slice(1)} ${i + 1}`}</b>{u.description && <small>{u.description}</small>}</span>{i === current && <em>EN COURS</em>}{unitLocked(i) && <IoLockClosed size={13} />}
                  </button></li>))}</ol>
              </section>}
              {making.length > 0 && <section id="nwr-making" className="hr-sec"><h2><i>{String(secs.findIndex((x) => x[0] === "making") + 1).padStart(2, "0")}</i>Making of</h2>
                <div className="hr-cards">{itemsOf({ k: "making" }).map((it) => <button key={it.id} onClick={() => onEntry?.(making.find((e) => e.id === it.id))}><span style={it.img ? { backgroundImage: `url(${it.img})` } : undefined} /><b>{it.label}</b><small>{it.sub}</small></button>)}</div>
              </section>}
              {item.gallery?.length > 0 && <section id="nwr-gallery" className="hr-sec"><h2><i>{String(secs.findIndex((x) => x[0] === "gallery") + 1).padStart(2, "0")}</i>Moodboard</h2>
                <div className="hr-gal">{item.gallery.map((g, i) => <button key={i} onClick={() => push({ k: "image", list: item.gallery, i })} style={{ backgroundImage: `url(${g})` }} aria-label={`Image ${i + 1}`} />)}</div>
              </section>}
              {neighbors.length > 0 && <section id="nwr-neighbors" className="hr-sec"><h2><i>{String(secs.findIndex((x) => x[0] === "neighbors") + 1).padStart(2, "0")}</i>Autres mondes</h2>
                <div className="hr-cards">{neighbors.map((n) => <button key={n.id} onClick={() => { sfx("select"); onNeighbor(n.id); }}><span style={{ backgroundImage: `url(${coverOf(n)})` }} /><b>{n.title}</b><small>{n.tagline || ""}</small></button>)}</div>
              </section>}
            </article>
          </div>
        );
      }
      case "cinema": return (
        <div className="nw-home h-cinema">
          <div className="hc-txt">{Head()}{Menu({ c, className: "m-dvd" })}{phoneResume}</div>
          <aside className="hc-side">{Win(c, "w-cinema")}</aside>
        </div>
      );
      case "vhs": return (
        <div className="nw-home h-vhs">
          <div className="hv-main">{Head({ k: false })}{Menu({ c, className: "m-osd", num: (i) => String(i + 1).padStart(2, "0") })}{phoneResume}</div>
          <aside className="hv-side">{Win(c, "w-vhs")}</aside>
        </div>
      );
      case "arcade": return (
        <div className="nw-home h-arcade">
          <p className="nw-k">© {year} STATION NEXUS</p>
          <h1 className="nw-title" data-testid="detail-title">{item.title}</h1>
          {item.tagline && <p className="nw-tag">{item.tagline}</p>}
          <div className="ha-row">{Menu({ c, className: "m-pix" })}{Win(c, "w-arcade")}</div>
          {phoneResume}
          <p className="ha-credit">CREDIT 01 · PLAYER 1</p>
        </div>
      );
      case "yorha": return (
        <div className="nw-home h-yorha">
          <header className="hy-head"><h1 className="nw-title" data-testid="detail-title">{item.title}</h1><span>{catLabel}</span></header>
          <div className="hy-grid">{Menu({ c, className: "m-sq" })}{Win(c, "w-yorha")}</div>
          {phoneResume}
        </div>
      );
      case "eve": return (
        <div className="nw-home h-eve">
          <div className="he-col"><p className="nw-k"><i />{catLabel}<i /></p><h1 className="nw-title" data-testid="detail-title">{item.title}</h1>{item.tagline && <p className="nw-tag">{item.tagline}</p>}{Menu({ c, className: "m-line" })}{phoneResume}</div>
          {Win(c, "w-eve")}
        </div>
      );
      case "cathedrale": return (
        <div className="nw-home h-cath">
          <div className="hk-col"><span className="hk-sigil" aria-hidden="true" />{Head()}{Menu({ c, className: "m-cath" })}{phoneResume}</div>
          {Win(c, "w-cath")}
        </div>
      );
      case "couronne": return (
        <div className="nw-home h-crown">
          <div className="hr-col"><span className="hr-halo" aria-hidden="true" />{Head({ k: false })}{Menu({ c, className: "m-crown" })}{phoneResume}</div>
          {Win(c, "w-crown")}
        </div>
      );
      case "trait": return (
        <div className="nw-home h-trait">
          <div className="ht-art" key={"a" + (c.cur?.id || "")} style={(c.cur?.win || cover) ? { backgroundImage: `url(${c.cur?.win || cover})` } : undefined}><span className="ht-sticker">{c.cur?.label || catLabel}</span></div>
          <div className="ht-col">
            <h1 className="nw-title" data-testid="detail-title"><span>{item.title}</span></h1>
            {item.tagline && <p className="nw-tag">{item.tagline}</p>}
            {Menu({ c, className: "m-pill" })}
            <div className="ht-bubble"><p className="nw-desc" key={c.cur?.id}>{c.cur?.desc || item.synopsis}</p></div>
            {Resume()}
          </div>
        </div>
      );
      case "sengoku": return (
        <div className="nw-home h-sengoku">
          <div className="hs-col"><span className="hs-seal" aria-hidden="true">{item.kanji || "忍"}</span>{item.tagline && <p className="nw-tag">{item.tagline}</p>}{Menu({ c, className: "m-brush" })}{phoneResume}</div>
          {Win(c, "w-sengoku")}
          <h1 className="nw-title hs-title" data-testid="detail-title">{item.title}</h1>
        </div>
      );
      case "survivance": return (
        <div className="nw-home h-surv">
          <div className="hv2-col">{Head()}{Menu({ c, className: "m-surv" })}{phoneResume}</div>
          <div className="hv2-note"><span className="hv2-tape" aria-hidden="true" />{Win(c, "w-surv")}</div>
        </div>
      );
      case "cristal": return (
        <div className="nw-home h-crys">
          <div className="hc3-col">
            <p className="nw-k">{catLabel}</p>
            <h1 className="nw-title" data-testid="detail-title">{item.title}</h1>
            {item.tagline && <p className="nw-tag">{item.tagline}</p>}
            <div className="hc3-menu"><span className="hc3-line" aria-hidden="true" />{Menu({ c, className: "m-crys" })}</div>
            {phoneResume}
          </div>
          {Win(c, "w-crys")}
        </div>
      );
      case "base": case "eclats": case "veillee": case "odyssee": case "grimoire": case "cadran": case "escadre": case "manifeste": case "reliques": case "cozy": case "dossier": case "selection": case "lacere": case "fresque": case "brume": case "manoir": case "console": case "terminal": return WorldList(secE, c.sel, "home");
      // ---- Vinyle : la pochette, le disque qui sort et tourne, la liste des pistes ; en bas, le bandeau qui défile comme des paroles
      case "sillon": {
        const isAlb = item.launch_type === "album" && (item.tracks || []).length > 0;
        const mmss = (d) => (d ? `${Math.floor(d / 60)}:${String(Math.round(d % 60)).padStart(2, "0")}` : "");
        const tracks = isAlb ? item.tracks.map((t, i) => ({ id: "t" + i, n: String(i + 1).padStart(2, "0"), label: t.title || `Titre ${i + 1}`, sub: mmss(t.duration) || "titre", img: cover, lock: t.locked && !t.owned, go: () => { homeItems[0]?.go(); setTimeout(() => jouerPiste(i), 400); } }))
          : isUnits ? units.map((u, i) => ({ id: "u" + i, n: String(i + 1).padStart(2, "0"), label: u.title || `${unitWord[0].toUpperCase() + unitWord.slice(1)} ${i + 1}`, sub: u.duration || (item.launch_type === "chapters" ? `CH. ${String(i + 1).padStart(2, "0")}` : `EP. ${String(i + 1).padStart(2, "0")}`), img: u.image || cover, lock: unitLocked(i), cur: i === current, go: () => openUnit(i) }))
          : homeItems.filter((it) => it.id !== "quit").map((it, i) => ({ id: it.id, n: String(i + 1).padStart(2, "0"), label: it.label, sub: it.sub || "", img: it.win || cover, go: it.go }));
        const extra = isUnits || isAlb ? homeItems.filter((it) => it.id !== "launch" && it.id !== "quit") : [];
        const first = homeItems[0];
        const pos = isUnits && units.length ? ((current ?? 0) + (progress?.inUnit ?? 0)) / units.length : 0;
        return (
          <div className="nw-home h-sillon">
            <span className="s2-mist" aria-hidden="true" />
            <div className="s2-deck">
              <div className="s2-rec" aria-hidden="true">
                <span className="s2-disc"><span className="s2-lab" style={cover ? { backgroundImage: `url(${JSON.stringify(cover)})` } : undefined} /></span>
                <span className="s2-sleeve" style={cover ? { backgroundImage: `url(${JSON.stringify(cover)})` } : undefined}>{!cover && <b>{item.title}</b>}</span>
              </div>
            </div>
            <div className="s2-list">
              <p className="s2-k"><span>{isAlb ? "TITRES" : isUnits ? "SÉLECTION" : "MENU"}</span><i />{catLabel}</p>
              <h1 className="nw-title" data-testid="detail-title">{item.title}</h1>
              {extra.length > 0 && <div className="s2-chips">{extra.map((it) => <button key={it.id} onClick={it.go} data-testid={`nw-${it.id}`}>{it.label}</button>)}</div>}
              <ol className="s2-tracks" data-testid="nw-sillon">
                {tracks.map((t, i) => (
                  <li key={t.id}><button className={(t.cur ? "cur " : "") + (t.lock ? "lock" : "")} style={{ "--i": i }} onClick={() => { sfx("select"); t.go(); }} data-testid={`nw-piste-${t.id}`}>
                    <span className="s2-th" style={t.img ? { backgroundImage: `url(${JSON.stringify(t.img)})` } : undefined} />
                    <span className="s2-tt"><b>{t.label}</b><small>{t.n} · {t.sub}</small></span>
                    {t.cur && <em>EN COURS</em>}
                    <span className="s2-go" aria-hidden="true">{t.lock ? <IoLockClosed size={14} /> : <IoPlay size={14} />}</span>
                  </button></li>))}
              </ol>
            </div>
            <div className="s2-band">
              <div className="s2-now"><b>{(isUnits && current != null ? units[current]?.title : null) || item.title}</b><span className="s2-marq"><span>{[item.tagline, item.synopsis].filter(Boolean).join("   ·   ") || item.title}</span></span></div>
              <div className="s2-time"><span>{isUnits ? String((current ?? 0) + 1).padStart(2, "0") : isAlb ? "01" : "00"}</span><b><i style={{ width: `${Math.round(pos * 100)}%` }} /></b><span>{isUnits ? String(units.length).padStart(2, "0") : isAlb ? String(item.tracks.length).padStart(2, "0") : "01"}</span></div>
              <div className="s2-ctl">
                <button onClick={() => isUnits && current > 0 && openUnit(current - 1)} disabled={!isUnits || !(current > 0)} aria-label="Précédent"><IoChevronBack size={18} /></button>
                <button className="play" onClick={first?.go} aria-label={first?.label || "Lancer"} data-testid="nw-sillon-play"><IoPlay size={18} /></button>
                <button onClick={() => isUnits && current != null && current < units.length - 1 && openUnit(current + 1)} disabled={!isUnits || current == null || current >= units.length - 1} aria-label="Suivant"><IoChevronForward size={18} /></button>
              </div>
            </div>
          </div>
        );
      }
      default: return ( // hero
        <div className="nw-home h-hero">
          <div className="hh-left">{Head({ k: false })}{Menu({ c, className: "m-skew" })}{phoneResume}</div>
          {Win(c, "w-hero")}
        </div>
      );
    }
  };

  // ---------- un sélecteur : la liste à gauche, l'aperçu à droite ----------
  const Selector = ({ c, num, kind }) => { const cur = c.cur; return (
    <div className={"nw-sel s-" + kind}>
      {Menu({ c, className: "nw-list", num: num })}
      <aside className="nw-pane" key={cur?.id}>
        {cur?.box ? <div className="nw-pane-box"><Face b={{ id: cur.box.id, title: cur.box.title, sub: cur.box.tagline || "", format: cur.box.fmt || "livre", emblem: cur.box.kanji || "核", cote: "SN", roomLabel: cur.box.catLabel || "Station", house: "STATION NEXUS" }} cover={cur.img} /></div>
          : cur?.tape ? <span className="nw-pane-img nw-pane-tape"><TapeObject e={cur.tape} /></span>
          : cur?.img ? <span className="nw-pane-img" style={{ backgroundImage: `url(${cur.img})` }} /> : <span className="nw-pane-img none"><b>{cur?.sub}</b></span>}
        <p className="nw-k">{cur?.sub}</p>
        <h2>{cur?.label}</h2>
        {cur?.desc && <p className="nw-desc">{cur.desc}</p>}
        {cur && <button className="nw-act" onClick={cur.go}>{cur.lock ? <><IoLockClosed /> Débloquer</> : cur.tape ? <><IoPlay /> Écouter</> : kind === "units" ? <><IoPlay /> {item.launch_type === "chapters" ? "Lire" : "Regarder"}</> : kind === "neighbors" ? <>Entrer dans ce monde</> : kind === "embeds" ? <><IoOpenOutline /> Ouvrir</> : <>Ouvrir</>}</button>}
      </aside>
    </div>
  ); };


  // ---------- chapitres / épisodes : grille de vignettes ou liste avec visuel ----------
  // ---- Les épisodes et chapitres, façon plateforme (Netflix, Apple TV) : la grande image de celui qu'on choisit, son résumé,
  // « Regarder » ; puis la liste avec vignettes et résumés. Le même écran pour tous les mondes, à leurs couleurs et leurs polices.
  const EpScreen = (c) => {
    const n = unitE.length; const sel = Math.max(0, Math.min(n - 1, c.sel ?? 0)); const e = unitE[sel] || unitE[0];
    const word = unitWord === "chapitre" ? "Chapitre" : "Épisode";
    const nameOf = (u) => { const t = String(u.label || ""); const parts = t.split(/\s[—–-]\s/); return parts.length > 1 ? parts.slice(1).join(" — ") : t; };
    const verb = item.launch_type === "chapters" ? "Lire" : "Regarder";
    const pickU = (i) => { if (i === sel || i < 0 || i >= n) return; sfx("nav"); setSel(i); if (typeof window !== "undefined" && window.innerWidth <= 860) requestAnimationFrame(() => document.querySelector(".ep-hero")?.scrollIntoView({ block: "start", behavior: "smooth" })); };
    const play = (u) => { sfx("select"); u.go(); };
    const pct = e.cur && progress?.inUnit ? Math.round(Math.min(1, progress.inUnit) * 100) : 0;
    return (
      <div className={"nw-homewrap nw-scroll ep-wrap ep-" + ws} data-testid="nw-episodes">
        <div className="ep">
          {(view === "poster" || !wide) && <section className="ep-hero">
            <span className="ep-img" key={"i" + sel} style={e.img ? bgu(e.img) : bgu(bg || cover)} aria-hidden="true" />
            <span className="ep-shade" aria-hidden="true" />
            <div className="ep-info" key={"t" + sel}>
              <p className="ep-k">{word} {e.n}<span> / {pad2(n)}</span>{e.cur && progress ? <em> · {progress.label}</em> : null}</p>
              <h2 className="ep-t">{nameOf(e)}</h2>
              {e.desc ? <p className="ep-d">{e.desc}</p> : null}
              {pct > 0 && <div className="ep-prog" aria-label={`Vu à ${pct} %`}><i style={{ width: pct + "%" }} /></div>}
              <div className="ep-act">
                <button type="button" className="ep-play" onClick={() => play(e)} data-testid="ep-play">{e.lock ? <><IoLockClosed size={16} /> Débloquer</> : <><IoPlay size={16} /> {e.cur ? "Reprendre" : verb}</>}</button>
                <span className="ep-nav">
                  <button type="button" onClick={() => pickU(sel - 1)} disabled={sel === 0} aria-label={word + " précédent"} data-testid="ep-prev"><IoChevronBack size={18} /></button>
                  <button type="button" onClick={() => pickU(sel + 1)} disabled={sel >= n - 1} aria-label={word + " suivant"} data-testid="ep-next"><IoChevronForward size={18} /></button>
                </span>
              </div>
            </div>
          </section>}
          <div className="ep-head"><b>{unitsLabel}</b><small>{plural(n, unitWord, unitWord + "s")}</small>
            <span className="ep-tools">
              {n > 12 && <label className="ep-q"><IoSearch size={14} /><input value={uq} onChange={(ev) => setUq(ev.target.value)} placeholder="N° ou titre" aria-label={`Chercher un ${unitWord}`} data-testid="ep-search" /></label>}
              <button type="button" className={"ep-tg" + (epDesc ? " on" : "")} aria-pressed={epDesc} onClick={() => { sfx("nav"); setEpDesc(!epDesc); }} data-testid="ep-desc">Résumés</button>
              <span className="ep-vt ep-vt3" role="radiogroup" aria-label="Affichage">
                <button type="button" role="radio" aria-checked={view === "poster"} className={view === "poster" ? "on" : ""} onClick={() => setView("poster")} title="Affiche" aria-label="Affiche" data-testid="ep-poster"><IoTvOutline size={16} /></button>
                <button type="button" role="radio" aria-checked={view === "grid"} className={view === "grid" ? "on" : ""} onClick={() => setView("grid")} title="Grille" aria-label="Grille" data-testid="ep-grid"><IoGridOutline size={16} /></button>
                <button type="button" role="radio" aria-checked={view === "list"} className={view === "list" ? "on" : ""} onClick={() => setView("list")} title="Liste" aria-label="Liste" data-testid="ep-list"><IoListOutline size={17} /></button>
              </span>
            </span>
          </div>
          <div className="ep-rail">
          {view === "poster" && wide && n > 3 && <><button type="button" className="ep-ra l" aria-label="Défiler vers la gauche" onClick={(ev) => { const l = ev.currentTarget.parentNode.querySelector(".ep-list"); l && l.scrollBy({ left: -l.clientWidth * 0.8, behavior: "smooth" }); }} data-testid="ep-rail-prev"><IoChevronBack size={26} /></button>
          <button type="button" className="ep-ra r" aria-label="Défiler vers la droite" onClick={(ev) => { const l = ev.currentTarget.parentNode.querySelector(".ep-list"); l && l.scrollBy({ left: l.clientWidth * 0.8, behavior: "smooth" }); }} data-testid="ep-rail-next"><IoChevronForward size={26} /></button></>}
          <ol className={"ep-list " + (view === "list" ? "l" : "g") + (view === "poster" && wide ? " r" : "") + (epDesc ? "" : " nodesc") + (cols ? " c" + cols : "") + (pcols ? " p" + pcols : "")}>
            {unitE.filter((u, i) => { const q = uq.trim().toLowerCase(); return !q || (/^\d+$/.test(q) ? String(i + 1).startsWith(q) : String(u.label).toLowerCase().includes(q)); }).map((u) => { const i = u.i; return (
              <li key={u.id}>
                <button type="button" className={"ep-row" + (i === sel ? " on" : "") + (u.lock ? " lock" : "") + (u.cur ? " cur" : "")} onClick={() => (i === sel ? play(u) : pickU(i))} data-testid={"nw-" + u.id}>
                  <span className="ep-th" style={u.img ? bgu(u.img) : bgu(bg || cover)}><em>{u.n}</em>{u.lock ? <IoLockClosed className="ep-lk" size={16} /> : <IoPlay className="ep-pl" size={18} />}{u.cur && <i className="ep-now">En cours</i>}</span>
                  <span className="ep-tx"><small>{word} {u.n}</small><b>{nameOf(u)}</b>{u.desc ? <span>{u.desc}</span> : null}</span>
                </button>
              </li>); })}
          </ol>
          </div>
        </div>
      </div>
    );
  };
  const Units = (c) => { const step = c.its.length > 100 ? 25 : 10; const bands = c.its.length > 15 ? Math.ceil(c.its.length / step) : 0;
    const q = uq.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const shown = c.its.map((it, i) => [it, i]).filter(([it, i]) => (q ? (/^\d+$/.test(q) ? String(i + 1).startsWith(q) : String(it.label || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(q)) : band < 0 || (i >= band * step && i < (band + 1) * step)));
    return (
    <div className={"nw-units v-" + (view === "list" ? "list" : "grid")} data-testid="nw-units">
      <div className="nw-utools">
        <p className="nw-k">{plural(units.length, unitWord, unitWord + "s")}{current != null ? ` · en cours : ${unitWord} ${current + 1}` : ""}</p>
        {c.its.length > 8 && <label className="nw-uq"><IoSearch size={14} /><input value={uq} onChange={(e) => setUq(e.target.value)} placeholder={`N° ou titre d'${unitWord}`} aria-label={`Chercher un ${unitWord}`} data-testid="nw-unit-search" />{uq && <button type="button" onClick={() => setUq("")} aria-label="Effacer"><IoClose size={13} /></button>}</label>}
        {current != null && c.its.length > 8 && <button type="button" className="nw-ujump" onClick={() => { setUq(""); setBand(Math.floor(current / step)); setTimeout(() => document.querySelector(`[data-testid="nw-${c.its[current]?.id}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" }), 60); }} data-testid="nw-unit-jump">Aller à l'{unitWord === "chapitre" ? "chapitre" : "épisode"} en cours</button>}
        <div className="nw-vt" role="radiogroup" aria-label="Taille du texte" title="Taille du texte">
          {FS.map(([k, l]) => <button key={k} role="radio" aria-checked={fs === k} aria-label={`Texte ${l.toLowerCase()}`} title={`Texte ${l.toLowerCase()}`} className={"nw-fsb f-" + k + (fs === k ? " on" : "")} onClick={() => setFs(k)} data-testid={`nw-fs-${k}`}>Aa</button>)}
        </div>
        <div className="nw-vt" role="radiogroup" aria-label="Affichage">
          <button role="radio" aria-checked={view === "grid"} className={view === "grid" ? "on" : ""} onClick={() => setView("grid")} data-testid="nw-view-grid" title="Grille"><IoGridOutline size={15} /><span>Grille</span></button>
          <button role="radio" aria-checked={view === "list"} className={view === "list" ? "on" : ""} onClick={() => setView("list")} data-testid="nw-view-list" title="Liste"><IoListOutline size={16} /><span>Liste</span></button>
        </div>
      </div>
      {bands > 1 && !q && <div className="nw-ubands" role="tablist" aria-label={`Tranches d'${unitWord}s`}>
        <button role="tab" aria-selected={band < 0} className={band < 0 ? "on" : ""} onClick={() => setBand(-1)} data-testid="nw-band-all">Tous</button>
        {Array.from({ length: bands }, (_, b) => <button key={b} role="tab" aria-selected={band === b} className={(band === b ? "on" : "") + (current != null && Math.floor(current / step) === b ? " cur" : "")} onClick={() => setBand(b)} data-testid={`nw-band-${b}`}>{b * step + 1}–{Math.min(c.its.length, (b + 1) * step)}</button>)}
      </div>}
      {q && !shown.length && <p className="nw-k nw-unone">Aucun {unitWord} ne correspond à « {uq} ».</p>}
      <div className={view !== "list" ? "nw-ugrid" + (cols ? " colsfix c" + cols : "") + (pcols ? " pcolsfix p" + pcols : "") : "nw-ulist"} style={view !== "list" ? { "--cols": cols || undefined, "--pcols": pcols || undefined } : undefined}>
        {shown.map(([it, i]) => {
          const n = ws === "yorha" ? roman(i) : String(i + 1).padStart(2, "0"); const img = it.img || cover;
          return (
            <button key={it.id} className={"nw-u" + (i === c.sel ? " on" : "") + (it.lock ? " lock" : "") + (it.mark ? " cur" : "") + (it.img ? "" : " noimg")} style={{ animationDelay: `${Math.min(i, 16) * 30}ms` }}
              onMouseMove={() => c.sel !== i && setSel(i)} onFocus={() => setSel(i)} onClick={() => { setSel(i); it.go(); }} {...pressMenu(menuFor(it))} data-testid={`nw-${it.id}`}>
              <span className="nw-u-img" style={img ? { backgroundImage: `url(${img})` } : undefined}>
                <i className="nw-u-n">{n}</i>
                {it.lock && <span className="nw-u-lk"><IoLockClosed size={14} /></span>}
                {it.mark && <em className="nw-mk">EN COURS</em>}
                {it.early && <em className="nw-mk early">AVANT-PREMIÈRE</em>}
                {it.sched && !it.early && <em className="nw-mk sched">PROGRAMMÉ</em>}
                <span className="nw-u-play"><IoPlay size={18} /></span>
              </span>
              <span className="nw-u-t"><b>{it.label}</b>{it.desc && <small>{it.desc}</small>}</span>
              {More(it)}
              {isAdmin && onEditUnit && (
                <span className="nw-u-adm" onClick={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()}>
                  <span role="button" tabIndex={0} className="nw-u-ab" title={`Modifier ce ${unitWord}`} aria-label={`Modifier ${it.label}`} onClick={() => onEditUnit(it.idx)} onKeyDown={(e) => e.key === "Enter" && onEditUnit(it.idx)} data-testid={`nw-uedit-${it.idx}`}><IoPencil size={14} /></span>
                  {onDeleteUnit && (delAsk === it.idx
                    ? <span role="button" tabIndex={0} className="nw-u-ab del sure" onClick={() => { setDelAsk(null); onDeleteUnit(it.idx); }} onKeyDown={(e) => e.key === "Enter" && onDeleteUnit(it.idx)} data-testid={`nw-udel-ok-${it.idx}`}>Supprimer ?</span>
                    : <span role="button" tabIndex={0} className="nw-u-ab del" title={`Supprimer ce ${unitWord}`} aria-label={`Supprimer ${it.label}`} onClick={() => { setDelAsk(it.idx); setTimeout(() => setDelAsk((v) => (v === it.idx ? null : v)), 3500); }} data-testid={`nw-udel-${it.idx}`}><IoTrashOutline size={14} /></span>)}
                </span>
              )}
            </button>
          );
        })}
        {isAdmin && onEditUnit && (
          <button className="nw-u nw-u-new" onClick={() => onEditUnit(null)} data-testid="nw-unew">
            <span className="nw-u-img"><IoAdd size={30} /></span>
            <span className="nw-u-t"><b>{unitWord === "épisode" ? "Nouvel épisode" : "Nouveau chapitre"}</b><small>Écrire la suite, tout de suite.</small></span>
          </button>
        )}
      </div>
    </div>
  ); };

  const ctxOf = (s) => { const its = itemsOf(s); const sl = Math.min(s.sel || 0, Math.max(0, its.length - 1)); return { s, its, sel: sl, cur: its[sl] }; };
  const screen = (s) => {
    const c = ctxOf(s);
    switch (s.k) {
      case "home": return (
        <div className="nw-homewrap nw-scroll" data-testid="nw-homewrap">
          <div className="nw-homefill">{Home(c)}
            <button className="nw-tocm" onClick={(e) => { const w = e.currentTarget.closest(".nw-homewrap"); const cm = w?.querySelector(".nw-cm"); if (cm) w.scrollTo({ top: cm.offsetTop - 10, behavior: "smooth" }); }} data-testid="nw-to-comments">
              <IoChevronDown size={14} /> Commentaires{commentsCount ? ` · ${commentsCount}` : ""}
            </button>
          </div>
          <section className="nw-cm" data-testid="nw-comments">{comments}</section>
        </div>
      );
      case "units": return isNew && ws !== "sillon" && units.length <= 60 ? EpScreen(c) : Units(c);
      case "coulisses": case "boutique": return <div className="nw-homewrap nw-scroll"><div className="nw-homefill">{WorldList(groupE(s.k), c.sel, s.k)}</div></div>;
      case "making": case "neighbors": case "embeds": if (LISTW.includes(ws)) return <div className="nw-homewrap nw-scroll"><div className="nw-homefill">{WorldList(subE(s, c.its), c.sel, s.k)}</div></div>; break;
      default: break;
    }
    switch (s.k) {
      case "making": return Selector({ c, kind: "making" });
      case "embeds": return Selector({ c, kind: "embeds" });
      case "neighbors": return Selector({ c, kind: "neighbors" });
      case "gallery": return (
        <div className="nw-gal">
          {(item.gallery || []).map((g, i) => (
            <button key={i} className={i === c.sel ? "on" : ""} style={{ backgroundImage: `url(${g})`, animationDelay: `${i * 40}ms` }} onMouseMove={() => c.sel !== i && setSel(i)} onClick={() => push({ k: "image", list: item.gallery, i })} {...pressMenu(menuFor(c.its[i]))} data-testid={`nw-g${i}`} aria-label={`Image ${i + 1}`}>{More(c.its[i])}</button>
          ))}
        </div>
      );
      case "image": {
        const n = s.list.length; const nav = (d) => { sfx("nav"); setStack((st) => [...st.slice(0, -1), { ...s, i: (s.i + d + n) % n }]); };
        return (
          <div className="nw-img">
            <img src={s.list[s.i]} alt="" key={s.i} />
            {n > 1 && <><button className="nw-img-p" onClick={() => nav(-1)} aria-label="Précédente"><IoChevronBack size={26} /></button><button className="nw-img-n" onClick={() => nav(1)} aria-label="Suivante"><IoChevronForward size={26} /></button></>}
          </div>
        );
      }
      case "entry": {
        const e = entryQ.data || s.e;
        return (
          <article className="nw-read nw-scroll" data-testid="nw-entry">
            <p className="nw-k">MAKING OF · {fmtDate(e.date)}</p>
            <h2 className="nw-rt">{e.title}</h2>
            {e.subtitle && <p className="nw-tag">{e.subtitle}</p>}
            {e.cover && <img className="nw-rcover" src={mediaUrl(e.cover)} alt="" onClick={() => push({ k: "image", list: [mediaUrl(e.cover)], i: 0 })} />}
            <div className="jr-body"><JournalBlocks blocks={e.blocks || []} onImage={(u) => push({ k: "image", list: [u], i: 0 })} /></div>
            {!(e.blocks || []).length && e.body && <div className="jr-body"><p className="jr-p">{e.body}</p></div>}
            {entryQ.isLoading && <p className="nw-desc">Chargement…</p>}
          </article>
        );
      }
      case "intention": return (
        <article className="nw-read nw-scroll" data-testid="nw-intention">
          <p className="nw-k">DE L'AUTEUR</p>
          <h2 className="nw-rt">{item.intention_title || "Intentions"}</h2>
          {(item.intention_text || "").split("\n").filter(Boolean).map((t, i) => <p key={i} className="nw-p">{t}</p>)}
          {item.intention_images?.length > 0 && <div className="nw-gal mini">{item.intention_images.map((g, i) => <button key={i} style={{ backgroundImage: `url(${g})` }} onClick={() => push({ k: "image", list: item.intention_images, i })} aria-label={`Image ${i + 1}`} />)}</div>}
          {intentionUrl && <a className="nw-act" href={intentionUrl} target="_blank" rel="noopener noreferrer"><IoDownloadOutline /> Télécharger le dossier{item.intention_file_name ? ` · ${item.intention_file_name}` : ""}</a>}
        </article>
      );
      case "trailer": return (
        <div className="nw-trailer">
          <div className="nw-screen">
            {trailer.type === "video" ? <video src={trailer.src} controls autoPlay playsInline /> : <iframe src={trailer.src} title="Bande-annonce" frameBorder="0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}
          </div>
        </div>
      );
      case "comments": return <div className="nw-read wide nw-scroll" data-testid="nw-comments">{comments}</div>;
      case "credits": return <div className="nw-read wide nw-scroll"><CreditsRoll it={item} /></div>;
      case "collector": return <div className="nw-read wide nw-scroll"><CollectorVitrine b={{ id: item.id, title: item.title, sub: item.tagline || "", format: "livre", edition: relOf(legacyRel(item.jaquette)), spine: legacyRel(item.jaquette), emblem: item.kanji || "核", house: (item.univers || "STATION NEXUS").toUpperCase(), cote: "SN", it: item }} cover={cover} units={units} onOpenUnit={(i) => openUnit(i)} onSupport={() => push({ k: "support" })} /></div>;
      case "support": return <WorldSupport item={item} ws={ws} isAdmin={isAdmin} unlock={locked && !item.coming_soon ? unlock : null} onComments={() => goWorldHome("cm")} onShare={() => setCard({})} onFav={onFav} fav={fav} sfx={sfx} />;
      case "unlock": return (
        <div className="nw-unlock" data-testid="nw-unlock">
          <IoLockClosed size={34} />
          <h2 className="nw-rt">Débloquer « {item.title} »</h2>
          <p className="nw-desc">{unlock?.note || "Accès définitif à cette œuvre, ou l'abonnement pour soutenir le créateur et tout lire."}</p>
          <div className="nw-unlock-acts">
            {unlock?.onBuy && <button className="nw-act" disabled={unlock?.buying} onClick={unlock.onBuy} data-testid="nw-buy">Acheter · {unlock?.price}</button>}
            {unlock?.onSubscribe && <button className="nw-act ghost" disabled={unlock?.buying} onClick={() => push({ k: "support" })}>{unlock.subLabel}</button>}
            {item.buy_url && <a className="nw-act ghost" href={item.buy_url} target="_blank" rel="noopener noreferrer" data-testid="nw-order">Commander le livre</a>}
          </div>
        </div>
      );
      default: return null;
    }
  };

  // Habillage propre à l'ambiance autour de tous les écrans
  const chrome = { vhs: <><span className="nw-osd l">▶ PLAY<em>SP</em></span><span className="nw-osd r">{titleOf(top).toUpperCase().slice(0, 22)}</span></>, arcade: <span className="nw-osd r">HI-SCORE 099999</span> }[ws];

  // Grand écran : colonne du menu de l'œuvre + grand panneau de la section (comme un menu de jeu sur PC)
  const splitFor = (sc, depth) => wide && depth > 1; // sur ordinateur, comme Salle de cinéma : le menu reste à gauche, la rubrique s'ouvre à droite
  const splitMode = splitFor(top, stack.length);
  const colPick = (it) => {
    if (it.id === "resume") { it.go(); return; }
    if (it.id === "launch") { if (isUnits) replaceAt1({ k: "units", sel: current ?? 0 }); else start(); return; }
    replaceAt1({ k: it.id });
  };
  const colCtx = () => { const its = homeItems.filter((x) => x.id !== "wish"); /* le cœur est en haut */ const key = stack[1]?.k === "units" ? "launch" : stack[1]?.k; const i = Math.max(0, its.findIndex((x) => x.id === key)); return { s: stack[0], its, sel: i, cur: its[i] }; };
  const Split = (body, cls = "") => (
    <div className={"nw-split " + cls}>
      <aside className="nw-col">
        <p className="nw-k">{catLabel}</p>
        <h2 className="nw-col-t">{item.title}</h2>
        {Menu({ c: colCtx(), className: "nw-colmenu", col: colPick })}
      </aside>
      <section className="nw-panel">
        <header className="nw-ph">
          <h1>{titleOf(stack[1] || top)}</h1>
          {stack.length > 2 && <p className="nw-ph-sub">› {titleOf(top)}</p>}
        </header>
        <div className="nw-pbody">{body}</div>
        <footer className="nw-pf"><button onClick={pop} data-testid="nw-panel-back"><IoArrowBack size={15} /> {stack.length > 2 ? "Retour" : "Retour au menu"}</button></footer>
      </section>
    </div>
  );
  const leavingWasSplit = !!leaving && splitFor(leaving.s, leaving.depth);
  const curLayer = <div className={"nw-scr nw-cur in-" + (leaving?.dir || "f")} key={"c" + top.n}>{screen(top)}</div>;
  const leaveLayer = leaving && <div className={"nw-scr out-" + leaving.dir} key={"l" + leaving.n} aria-hidden="true">{screen(leaving.s)}</div>;

  return (
    <div className={"nw ws-" + ws + (mnSide ? " mnd-" + mnSide : "") + (wlCls ? " " + wlCls : "") + (isNew ? " nw-new" : "") + (isNew && introHold && intro ? " intro-hold" : "") + " at-" + top.k + (splitMode ? " is-split" : "") + (item.has_bg || (item.bg_image && item.bg_image.length > 4) ? " own-bg" : "") + (look.cls ? " " + look.cls : "")} data-ws={ws} ref={rootR} data-testid="nexus-world" style={{ ...p.style, ...look.style, ...wlSty, ...(nz !== 1 ? { zoom: nz } : null), "--nz": nz, "--tlen": String(item.title || "").length, "--nw-fs": fsScale, "--bgimg": bg ? `url(${bg})` : undefined }}>
      {bg && <div className="nw-bg" aria-hidden="true" style={{ backgroundImage: `url(${bg})` }} />}
      {VMW.includes(ws) && <div className={"vm-world w-" + ws + (top.k === "home" ? "" : " dim")} aria-hidden="true"><span className="vm-art" style={bgu(bg || cover)} /><span className="vm-fx">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ "--i": i }} />)}</span><span className="vm-vig" /></div>}
      {(ws === "lacere" || ws === "fresque" || ws === "veillee" || ws === "brume" || ws === "manoir" || ws === "grimoire") && <div className={"mx-world x-" + ws} aria-hidden="true"><span className="mx-hero" style={bgu(bg || cover)} /><span className="mx-veil" />{ws === "brume" && <><i className="mx-fog f1" /><i className="mx-fog f2" /></>}</div>}
      {wlVeil != null && <div className="nw-wlveil" aria-hidden="true" style={{ opacity: wlVeil, background: isHex(wl.bg) ? wl.bg : "#000" }} />}
      {wfx && !(typeof document !== "undefined" && document.documentElement.classList.contains("eco")) && <div className="nw-wfx" aria-hidden="true"><ThemeFx fx={wfx.fx} color={wfx.c} /></div>}
      {ws === "manifeste" && <div className="mx-world mx-manifeste" aria-hidden="true"><span className="mx-hero" style={bgu(bg || cover)} /><span className="mx-veil" /></div>}
      {ws === "manifeste" && <div className="mf-world" aria-hidden="true"><span className="mf-dots" /><span className="mf-band" /></div>}
      {ws === "base" && <div className="bs-world" aria-hidden="true"><span className="bs-beam b1" /><span className="bs-beam b2" /><span className="bs-grid" /></div>}
      <div className="nw-fx" aria-hidden="true" />
      {wt?.pt && wt.pt !== "auto" && wt.pt !== "none"
        ? <div className={"nw-ptw ws-" + wt.pt} aria-hidden="true"><div className="nw-pt" /></div>
        : <div className="nw-pt" aria-hidden="true" />}
      {wt?.img === "duo" && <div className="nw-wtduo" aria-hidden="true" />}
      {(wt?.grain || wt?.scan || wt?.vignette) ? <div className="nw-wtfx" aria-hidden="true" /> : null}
      {((wt?.frame && wt.frame !== "none") || (wt?.deco && wt.deco !== "none")) && <div className={"nw-wtfr fr-" + (wt.frame || "none") + " dc-" + (wt.deco || "none")} aria-hidden="true">{wt.deco === "hud" && <><span className="hud tl">SYS · NEXUS</span><span className="hud tr">● REC</span><span className="hud bl">{(item.title || "").toUpperCase().slice(0, 24)}</span><span className="hud br">{new Date().getFullYear()}</span></>}</div>}
      <CursorFx type={wt?.cursor} color={wt?.hl || undefined} />

      {ws === "dock" && (
        <nav className="nw-dock" aria-label="Rubriques" data-testid="nw-dock">
          <button className={top.k === "home" ? "on" : ""} onClick={() => goWorldHome()}><IoHomeOutline size={18} /><span>Accueil</span></button>
          {[...homeItems.filter((it) => it.id !== "resume" && it.id !== "support").slice(0, 4), homeItems.find((it) => it.id === "support")].filter(Boolean).map((it) => {
            const k = it.id === "launch" ? "units" : it.id;
            return <button key={it.id} className={top.k === k ? "on" : ""} onClick={() => { if (it.id === "launch" && isUnits) replaceAt1({ k: "units", sel: current ?? 0 }); else if (["gallery", "making", "embeds", "neighbors", "trailer", "unlock", "support"].includes(it.id)) replaceAt1({ k: it.id }); else it.go(); }} data-testid={`nw-dock-${it.id}`}>
              {DOCK_IC[it.id] || <IoPlay />}<span>{it.label}</span></button>;
          })}
          <button className={top.k === "comments" ? "on" : ""} onClick={() => goWorldHome("cm")}><IoChatbubbleOutline /><span>Commentaires</span></button>
        </nav>
      )}
      <MondeVivant racine={rootR} it={item} cover={cover} bg={bg} />
      {card && <ShareCardDialog item={item} unit={card.unit} poster={cover} catLabel={catLabel} onClose={() => setCard(null)} />}
      {top.k === "home" && item.next_release && <ReleaseNext item={item} onSupport={() => push({ k: "support" })} />}
      <header className="nw-hud">
        <button className={"nw-back" + (stack.length > 1 ? "" : " idle")} onClick={pop} aria-label="Retour" disabled={stack.length === 1} data-testid="nw-back"><IoArrowBack size={18} /></button>
        <nav className="nw-crumbs" aria-label="Où je suis">
          <button onClick={exitWorld} className="c0">Station</button>
          {stack.map((s, i) => <button key={i} onClick={() => goto(i)} className={i === stack.length - 1 ? "here" : ""} aria-current={i === stack.length - 1 ? "page" : undefined}>{titleOf(s)}</button>)}
        </nav>
        {isNew ? <div className="nw-tools nw-tools2">
          {onAmbient && <button onClick={onAmbient} className={ambientOn ? "on" : ""} data-testid="nw-ambient" aria-label="Ambiance sonore de l'œuvre" title={ambientOn ? "Couper l'ambiance" : "Lancer l'ambiance"}>{ambientOn ? <span className="sx-eq"><i /><i /><i /><i /></span> : <IoDiscOutline size={16} />}</button>}
          <SoundBtn className="nw-tb" />
          {(item.coming_soon ? !!toggleWish : !!onFav) && (() => { const on = item.coming_soon ? !!isWished?.(item.id) : !!fav; return <button onClick={() => { sfx("select"); if (item.coming_soon) { toggleWish(item.id); toast.success(on ? "Retirée de ta liste" : "Ajoutée à ta liste : tu seras prévenu à sa sortie"); } else onFav?.(); }} className={"nw-hh" + (on ? " on" : "")} aria-pressed={on} aria-label={item.coming_soon ? (on ? "Retirer de ma liste" : "Ajouter à ma liste") : (on ? "Retirer des favoris" : "Ajouter aux favoris")} title={item.coming_soon ? "Ma liste" : "Favori"} data-testid="nw-hud-heart">{on ? <IoHeart size={17} /> : <IoHeartOutline size={17} />}</button>; })()}
          {isNew && <button onClick={() => push({ k: "credits" })} className="nw-hc" aria-label={creditsOf(item).length ? "Générique et licence" : "Licence"} title={creditsOf(item).length ? "Générique" : "Licence"} data-testid="nw-hud-credits"><IoPeopleOutline size={17} /></button>}
          <button onClick={() => { sfx("select"); setCard({}); }} className="nw-hs" aria-label="Partager l'œuvre" title="Partager" data-testid="nw-hud-share">{WPACK[ws] ? <PackIcon pack={WPACK[ws]} name="partager" size={17} /> : <IoShareSocialOutline size={17} />}</button>
          <button onClick={exitWorld} className="nw-hq" aria-label="Quitter l'univers" title="Quitter l'univers" data-testid="nw-hud-quit">{WPACK[ws] ? <PackIcon pack={WPACK[ws]} name="at-quitter" size={17} /> : <IoExitOutline size={17} />}</button>
          <button onClick={() => { sfx("nav"); setHudMenu(!hudMenu); }} className={"nw-hm" + (hudMenu ? " on" : "")} aria-expanded={hudMenu} aria-label="Menu de l'œuvre" data-testid="nw-hudmenu"><IoMenu size={18} /><span>Menu</span></button>
        </div> : <div className="nw-tools">
          {(onAmbient || isAdmin) && (
            <button onClick={onAmbient || onAmbientSetup} className={(ambientOn ? "on" : "") + (onAmbient ? "" : " off")} data-testid="nw-ambient"
              title={onAmbient ? (ambientOn ? "Couper l'ambiance de l'œuvre" : "Lancer l'ambiance de l'œuvre") : "Pas encore de musique : l'ajouter (atelier › Son)"} aria-label="Ambiance sonore de l'œuvre">
              {ambientOn ? <span className="sx-eq"><i /><i /><i /><i /></span> : <IoDiscOutline size={17} />}
            </button>
          )}
          <SoundBtn className="nw-tb" />
          <button onClick={onFav} className={fav ? "on" : ""} title={fav ? "Retirer des favoris" : "Ajouter aux favoris"} aria-label="Favori" data-testid="nw-fav">{fav ? <IoHeart size={16} /> : <IoHeartOutline size={16} />}</button>
          {isAdmin && <button onClick={onEdit} title="Modifier l'œuvre (identité, monde, contenu, médias…)" aria-label="Modifier l'œuvre" data-testid="detail-edit"><IoCreateOutline size={16} /></button>}
          <button onClick={() => setCard({})} title="Partager l'œuvre (carte Instagram, WhatsApp, message…)" aria-label="Partager" data-testid="nw-card"><IoShareSocialOutline size={16} /></button>
          {isAdmin && onAtelier && <button onClick={onAtelier} title="Ouvrir son œuvre dans l'atelier" aria-label="Ouvrir dans l'atelier" data-testid="detail-atelier" className="nw-at">工</button>}
          <button onClick={() => { sfx("back"); goWorldHome(); }} title="Accueil de l'œuvre" aria-label="Accueil de l'œuvre" data-testid="nw-home"><IoHomeOutline size={17} /></button>
          <button className="nw-quit" onClick={exitWorld} title="Quitter l'univers (retour au menu principal)" data-testid="nw-exit"><IoExitOutline size={16} /><span>Quitter l'univers</span></button>
        </div>}
      </header>
      {rqOpen && <div className={"rq-fiche" + (rqOpen.closing ? " closing" : "")} style={{ "--t": rqOpen.rect.t + "px", "--l": rqOpen.rect.l + "px", "--r": rqOpen.rect.r + "px", "--b": rqOpen.rect.b + "px" }} role="dialog" aria-modal="true" aria-label={rqOpen.label} data-testid="rq-fiche">
        <div className="rq-fbg"><span className="rq-fa" style={rqOpen.img} /><span className="rq-fsh" /></div>
        <button className="rq-fx" onClick={closeRq} aria-label="Fermer la fiche" data-testid="rq-fiche-close"><IoClose size={20} /></button>
        <i className="rq-fk" aria-hidden="true">{rqOpen.kj}</i>
        <div className="rq-fp">
          <p className="rq-fn">{rqOpen.work} · {rqOpen.n} / {rqOpen.total}</p>
          <p className="rq-fs">{rqOpen.sub}</p>
          <h2>{rqOpen.label}</h2>
          <span className="rq-fl" aria-hidden="true"><i /></span>
          {rqOpen.desc && <p className="rq-fd">{rqOpen.desc}</p>}
          {rqOpen.count && <p className="rq-stat"><span>{rqOpen.count}</span></p>}
          <button className="rq-go rq-fgo" disabled={rqOpen.lock} onClick={() => { const go = rqOpen.go; setRqOpen(null); sfx("select"); go(); }} data-testid="rq-fiche-go" autoFocus>{rqOpen.cta} <IoChevronForward size={14} /></button>
        </div>
      </div>}
          {isNew && hudMenu && <div className="nw-hscrim" onClick={() => setHudMenu(false)} data-testid="nw-hudscrim"><div className="nw-hmenu" role="menu" aria-label="Menu de l'œuvre" onClick={(e) => { e.stopPropagation(); setHudMenu(false); }} data-testid="nw-hudpanel"><p className="nw-hmt">{item.title}</p>
            <button role="menuitem" onClick={() => { sfx("back"); goWorldHome(); }} data-testid="nw-home"><IoHomeOutline size={16} /> Accueil de l'œuvre</button>
            <button role="menuitem" onClick={onFav} data-testid="nw-fav">{fav ? <IoHeart size={16} /> : <IoHeartOutline size={16} />} {fav ? "Dans mes favoris" : "Ajouter aux favoris"}</button>
            {isAdmin && <button role="menuitem" onClick={onEdit} data-testid="detail-edit"><IoCreateOutline size={16} /> Modifier l'œuvre</button>}
            {isAdmin && onAtelier && <button role="menuitem" onClick={onAtelier} data-testid="detail-atelier"><b className="nw-hk">工</b> Ouvrir dans l'Atelier</button>}
            {isAdmin && !onAmbient && <button role="menuitem" onClick={onAmbientSetup}><IoDiscOutline size={16} /> Ajouter une ambiance</button>}
            <button role="menuitem" className="q" onClick={exitWorld} data-testid="nw-exit"><IoExitOutline size={16} /> Quitter l'univers</button>
          </div></div>}

      <main className="nw-stage" ref={stage}>
        {chrome}
        {splitMode ? (<>
          {leaving && !leavingWasSplit && leaveLayer}
          {Split(<>{leavingWasSplit && leaveLayer}{curLayer}</>, leaving && !leavingWasSplit ? "in-f" : "")}
        </>) : (<>
          {leaving && (leavingWasSplit
            ? <div className={"nw-scr out-" + leaving.dir} key={"l" + leaving.n} aria-hidden="true">{Split(<div className="nw-scr">{screen(leaving.s)}</div>)}</div>
            : leaveLayer)}
          {curLayer}
        </>)}
      </main>

      <footer className="nw-keys" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd> Choisir</span><span><kbd>Entrée</kbd> Valider</span>{stack.length > 1 && <span><kbd>Échap</kbd> Retour</span>}
        <span className="nw-depth">{"◆".repeat(stack.length)}{"◇".repeat(Math.max(0, 3 - stack.length))}</span>
      </footer>
      <ContextMenuHost />
      {intro && introKey !== "none" && <div key={"in" + (wt?.replay || 0) + introKey} className={"nw-intro i-" + introKey + ((bg || cover) ? " has-art" : "")} aria-hidden="true" ref={slowIntro} onClick={() => setIntro(false)}>{(bg || cover) && <span className="i-art" style={bgu(bg || cover)} />}<span className="a" /><span className="b" /><b>{INTRO_TXT[introKey]}</b></div>}
    </div>
  );
}
