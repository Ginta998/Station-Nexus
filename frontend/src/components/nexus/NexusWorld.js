import CollectorVitrine from "@/components/nexus/CollectorVitrine";
import { relOf, legacyRel } from "@/lib/jaquette";
import { creditsOf, CreditsRoll } from "@/components/nexus/Credits";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import WorldSupport from "@/components/nexus/WorldSupport";
import ReleaseNext from "@/components/nexus/ReleaseNext";
import ShareCardDialog from "@/components/nexus/ShareCardDialog";
import { IoShareSocialOutline, IoSearch, IoClose } from "react-icons/io5";
import { IoChatbubbleOutline, IoFilmOutline, IoImagesOutline, IoJournalOutline, IoPlanetOutline, IoLockOpenOutline } from "react-icons/io5";
import { licenseOf } from "@/lib/licenses";
import { IoArrowBack, IoHeart, IoHeartOutline, IoCreateOutline, IoLockClosed, IoChevronBack, IoChevronForward, IoDownloadOutline, IoOpenOutline, IoLinkOutline, IoPlay, IoHomeOutline, IoExitOutline, IoChevronDown, IoGridOutline, IoListOutline, IoEllipsisHorizontal, IoDiscOutline, IoAdd, IoTrashOutline, IoPencil } from "react-icons/io5";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { getJournalEntry, mediaUrl } from "@/lib/api";
import { JournalBlocks, fmtDate } from "@/components/journal/JournalParts";
import { ContextMenuHost, pressMenu, showMenu } from "@/components/atelier/ContextMenu";
import { SoundBtn } from "@/components/StationMenu";
import { Face } from "@/components/atelier/AlexCore";
import "@/components/nexus/world.css";
import CursorFx from "@/components/CursorFx";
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
function useWide() {
  const [w, setW] = useState(() => typeof window !== "undefined" && window.matchMedia?.(WIDE).matches);
  useEffect(() => { const m = window.matchMedia?.(WIDE); if (!m) return; const h = () => setW(m.matches); m.addEventListener?.("change", h); return () => m.removeEventListener?.("change", h); }, []);
  return w;
}
// Nombre de colonnes réellement affichées par une grille (pour les flèches du clavier)
const colsOf = (el) => { if (!el) return 1; const t = getComputedStyle(el).gridTemplateColumns; return t && t !== "none" ? t.split(" ").length : 1; };
const VIEW_KEY = "sx_units_view";
// La vue (grille / liste) : le choix du visiteur pour cette œuvre, sinon celui du créateur (atelier), sinon son dernier choix
const readView = (it) => { try { const own = localStorage.getItem(VIEW_KEY + "_" + it.id); if (own) return own === "list" ? "list" : "grid"; if (it.unit_view === "list" || it.unit_view === "grid") return it.unit_view; return localStorage.getItem(VIEW_KEY) === "list" ? "list" : "grid"; } catch (_) { return it.unit_view === "list" ? "list" : "grid"; } };
// Taille du texte du monde : réglée par le visiteur (Aa), sinon celle choisie par le créateur
const FS_KEY = "sx_world_fs";
const FS = [["s", "Petit", 0.9], ["m", "Normal", 1], ["l", "Grand", 1.14], ["xl", "Très grand", 1.3]];
const readFs = (it) => { try { return localStorage.getItem(FS_KEY) || it.text_size || "m"; } catch (_) { return it.text_size || "m"; } };

export default function NexusWorld(p) {
  const { item, ws, catLabel, cover, bg, making = [], trailer, launchLabel, progress, onLaunch, locked, unitLocked, onChapter, onEpisode,
    current, unlock, comments, commentsCount = 0, neighbors = [], coverOf, onNeighbor, fav, onFav, onAmbient, ambientOn, onAmbientSetup, isAdmin, onEdit, onExit, onHome, onTrailer, onEntry, sfx = () => {}, intentionUrl, toComments = 0, onEditUnit, onDeleteUnit, wt = null, onAtelier } = p;

  const wide = useWide();
  const { toggleWish, isWished } = useApp() || {};
  const [view, setViewS] = useState(() => readView(item));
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
  const [intro, setIntro] = useState(() => !(typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches));
  useEffect(() => { const t = setTimeout(() => setIntro(false), 1800); return () => clearTimeout(t); }, []);
  // L'atelier des thèmes peut rejouer la transition d'entrée
  useEffect(() => { if (!wt?.replay) return undefined; setIntro(true); const t = setTimeout(() => setIntro(false), 1800); return () => clearTimeout(t); }, [wt?.replay]);
  const introKey = wt?.intro && wt.intro !== "auto" ? wt.intro : ws;
  const look = wtLook(wt);
  const INTRO_TXT = { dock: item.kanji || "夜", panorama: "OUVERTURE DE LA BAIE", sommaire: "Édition spéciale", vhs: "▶ PLAY", arcade: "INSERT COIN", cinema: item.title, yorha: "CONNEXION", sengoku: item.kanji || "始", cristal: "", hero: "", eve: "", cathedrale: "", couronne: "", trait: "", survivance: "" };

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

  // ---------- chaque écran : son titre (fil d'Ariane), ses éléments (clavier) ----------
  const entryQ = useQuery({ queryKey: ["journal-entry", top.e?.id], queryFn: () => getJournalEntry(top.e.id), enabled: top.k === "entry" && !!top.e?.id });

  const itemsOf = (s) => {
    switch (s.k) {
      case "home": return homeItems;
      case "units": return units.map((u, i) => ({ id: "u" + i, idx: i, label: u.title || `${unitWord[0].toUpperCase() + unitWord.slice(1)} ${i + 1}`, sub: item.launch_type === "chapters" ? `CH. ${String(i + 1).padStart(2, "0")}` : `EP. ${String(i + 1).padStart(2, "0")}`, desc: u.description || "", img: u.image, lock: unitLocked(i), mark: current === i, early: !!u.early, sched: isAdmin && !!u.release_at && new Date(u.release_at) > new Date(), go: () => openUnit(i) }));
      case "gallery": return (item.gallery || []).map((g, i) => ({ id: "g" + i, img: g, go: () => push({ k: "image", list: item.gallery, i }) }));
      case "making": return making.map((e) => ({ id: e.id, tape: e.format === "cassette" ? e : null, label: e.title, sub: fmtDate(e.date), desc: e.subtitle || e.excerpt || "", img: e.cover ? mediaUrl(e.cover) : null, go: () => (onEntry ? onEntry(e) : push({ k: "entry", e })) }));
      case "embeds": return (item.embeds || []).map((em, i) => ({ id: "e" + i, label: em.label || (em.platform === "youtube" ? "Voir sur YouTube" : em.platform === "wattpad" ? "Lire sur Wattpad" : "Ouvrir le lien"), sub: (em.platform || "lien").toUpperCase(), desc: em.url, go: () => window.open(em.url, "_blank", "noopener,noreferrer") }));
      case "neighbors": return neighbors.map((c) => ({ id: c.id, label: c.title, sub: c.catLabel || "", desc: c.tagline || c.synopsis || "", img: coverOf(c), box: c, go: () => { sfx("select"); onNeighbor(c.id); } }));
      default: return [];
    }
  };
  const titleOf = (s) => ({
    home: item.title, units: unitsLabel, gallery: "Moodboard", making: "Making of", entry: s.e?.title || "Entrée", intention: item.intention_title || "Intentions",
    embeds: "Réseaux", comments: "Commentaires", support: "Soutenir la station", collector: "Édition collector", credits: "Générique", neighbors: "Autres mondes", trailer: "Bande-annonce", unlock: "Débloquer", image: `Image ${(s.i || 0) + 1} / ${s.list?.length || 1}`,
  })[s.k];

  const items = itemsOf(top);
  const sel = Math.min(top.sel || 0, Math.max(0, items.length - 1));

  // ---------- clavier / manette ----------
  const keyRef = useRef(null);
  keyRef.current = (e) => {
    if (typing(e.target) || document.querySelector(OVERLAYS)) return;
    const k = e.key;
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
    if (r.top < b.top) box.scrollBy({ top: r.top - b.top - 8, behavior: "smooth" }); else if (r.bottom > b.bottom) box.scrollBy({ top: r.bottom - b.bottom + 8, behavior: "smooth" });
  }, [sel, top.n, top.k]);

  // ---------- menu contextuel ----------
  const link = (hash = "") => { navigator.clipboard?.writeText(`${urlIci()}/oeuvre/${item.id}${hash}`).catch(() => {}); toast.success("Lien copié"); };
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
    const cur = c.cur || {}; const img = cur.win || cover || bg;
    return (
      <section className={"nw-win " + cls} key={"w" + (cur.id || "")} data-testid="nw-win">
        <header><span>{cur.label || item.title}</span>{cur.sub && <small>{cur.sub}</small>}</header>
        <div className="nw-win-in">
          {img && <span className="nw-win-img" style={{ backgroundImage: `url(${img})` }} />}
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
  const Home = (c) => {
    // les épisodes (ou chapitres) en accès direct, sous le menu : on choisit celui qu'on veut sans passer par « Regarder »
    const eRail = isUnits && units.length > 1 && ws !== "panorama" && ws !== "sommaire" && (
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
  const Units = (c) => { const step = c.its.length > 100 ? 25 : 10; const bands = c.its.length > 15 ? Math.ceil(c.its.length / step) : 0;
    const q = uq.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const shown = c.its.map((it, i) => [it, i]).filter(([it, i]) => (q ? (/^\d+$/.test(q) ? String(i + 1).startsWith(q) : String(it.label || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(q)) : band < 0 || (i >= band * step && i < (band + 1) * step)));
    return (
    <div className={"nw-units v-" + view} data-testid="nw-units">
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
      <div className={view === "grid" ? "nw-ugrid" + (cols ? " colsfix c" + cols : "") + (pcols ? " pcolsfix p" + pcols : "") : "nw-ulist"} style={view === "grid" ? { "--cols": cols || undefined, "--pcols": pcols || undefined } : undefined}>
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
      case "units": return Units(c);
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
  const splitMode = wide && stack.length > 1;
  const colPick = (it) => {
    if (it.id === "resume") { it.go(); return; }
    if (it.id === "launch") { if (isUnits) replaceAt1({ k: "units", sel: current ?? 0 }); else start(); return; }
    replaceAt1({ k: it.id });
  };
  const colCtx = () => { const its = homeItems; const key = stack[1]?.k === "units" ? "launch" : stack[1]?.k; const i = Math.max(0, its.findIndex((x) => x.id === key)); return { s: stack[0], its, sel: i, cur: its[i] }; };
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
  const leavingWasSplit = !!leaving && wide && leaving.depth > 1;
  const curLayer = <div className={"nw-scr nw-cur in-" + (leaving?.dir || "f")} key={"c" + top.n}>{screen(top)}</div>;
  const leaveLayer = leaving && <div className={"nw-scr out-" + leaving.dir} key={"l" + leaving.n} aria-hidden="true">{screen(leaving.s)}</div>;

  return (
    <div className={"nw ws-" + ws + " at-" + top.k + (splitMode ? " is-split" : "") + (item.has_bg || (item.bg_image && item.bg_image.length > 4) ? " own-bg" : "") + (look.cls ? " " + look.cls : "")} data-ws={ws} data-testid="nexus-world" style={{ ...p.style, ...look.style, "--nw-fs": fsScale, "--bgimg": bg ? `url(${bg})` : undefined }}>
      {bg && <div className="nw-bg" aria-hidden="true" style={{ backgroundImage: `url(${bg})` }} />}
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
      {card && <ShareCardDialog item={item} unit={card.unit} poster={cover} catLabel={catLabel} onClose={() => setCard(null)} />}
      {top.k === "home" && item.next_release && <ReleaseNext item={item} onSupport={() => push({ k: "support" })} />}
      <header className="nw-hud">
        <button className={"nw-back" + (stack.length > 1 ? "" : " idle")} onClick={pop} aria-label="Retour" disabled={stack.length === 1} data-testid="nw-back"><IoArrowBack size={18} /></button>
        <nav className="nw-crumbs" aria-label="Où je suis">
          <button onClick={exitWorld} className="c0">Station</button>
          {stack.map((s, i) => <button key={i} onClick={() => goto(i)} className={i === stack.length - 1 ? "here" : ""} aria-current={i === stack.length - 1 ? "page" : undefined}>{titleOf(s)}</button>)}
        </nav>
        <div className="nw-tools">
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
        </div>
      </header>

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
      {intro && introKey !== "none" && <div key={"in" + (wt?.replay || 0) + introKey} className={"nw-intro i-" + introKey} aria-hidden="true" onClick={() => setIntro(false)}><span className="a" /><span className="b" /><b>{INTRO_TXT[introKey]}</b></div>}
    </div>
  );
}
