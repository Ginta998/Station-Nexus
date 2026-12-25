import { Attente } from "@/components/Reponse";
import { useEffect, useMemo, useRef, useState, lazy, Suspense } from "react";
import { AgeGate, adultOk } from "@/components/Classement";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { openInAtelier } from "@/lib/publish";
import { useQuery } from "@tanstack/react-query";
import { IoArrowBack, IoHome, IoPlay, IoPause, IoClose, IoCart, IoCreateOutline, IoTrashOutline, IoMusicalNotes, IoOpenOutline, IoBookOutline, IoLogoYoutube, IoHeart, IoHeartOutline, IoFilmOutline, IoLockClosed, IoDownloadOutline, IoSparklesOutline } from "react-icons/io5";
import { toast } from "sonner";
import useVideoLink from "@/lib/useVideoLink";
import AfficheVive, { portrait } from "@/components/affiche/AfficheVive";
import { getCreation, getCreationFull, updateCreation, deleteCreation, listCategories, listCreations, posterUrl, bgUrl, derriereUrl, videoUrl, startCheckout, getMembershipPlan, assetDownloadUrl, getSettings, hit } from "@/lib/api";
import { markSeen } from "@/lib/shelf";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useEntitlements } from "@/lib/useEntitlements";
import { resolveVideoEmbed } from "@/lib/video";
import StationCinema, { canStationPlay } from "@/components/StationCinema";
import JournalOverlay from "@/components/journal/JournalOverlay";
// l'éditeur d'œuvre (admin) ne se charge qu'à l'ouverture
const OeuvreFiche = lazy(() => import("@/components/OeuvreFiche"));
import { versManuscrit } from "@/lib/versAtelier";
import { repriseFiche } from "@/lib/repriseFiche";
import MovixSelector from "@/components/MovixSelector";
import CommentsSection from "@/components/CommentsSection";
import { FicheSupport } from "@/components/SupportersWall";
import LaunchGate from "@/components/LaunchGate";
import CosmicBunnyGame from "@/components/CosmicBunnyGame";
import CinemaPlayer from "@/components/CinemaPlayer";
import ShareMenu from "@/components/ShareMenu";
import MobileMenu from "@/components/MobileMenu";
import { confirmCheckout } from "@/components/CheckoutConfirm";
import CreationJournal from "@/components/journal/CreationJournal";
import { useExperience, worldAmbientAuto } from "@/lib/experience";
import { fmtOfCreation } from "@/components/nexus/NexusHome";
import { readFmtOf } from "@/lib/jaquette";
import NexusWorld from "@/components/nexus/NexusWorld";
import WorkReader, { LOOK_OF_WORLD } from "@/components/nexus/WorkReader";
import ChapterQuickEdit, { deleteUnit } from "@/components/nexus/ChapterQuickEdit";
const ManuscritEmbarque = lazy(() => import("@/components/atelier/ManuscritEmbarque"));
import TapePlayer from "@/components/journal/TapePlayer";
import { ouvrir as ouvrirAlbum, majItem as majAlbum } from "@/lib/albumStore";
import { useWorldDraft, worldThemeOf, worldOverrideOf } from "@/lib/worldThemes";
import { useThemeState } from "@/lib/themeStore";
import WorldComments from "@/components/nexus/WorldComments";
import { worldStyleOf, usePosterAccent } from "@/components/nexus/world";
import { listJournal, getJournalEntry } from "@/lib/api";

// Une vidéo intégrée : d'abord son image et un bouton lecture (léger) ; la vidéo ne se charge qu'au clic.
// Si l'intégration échoue (vidéo retirée, privée, interdite d'intégration), une belle carte avec un bouton pour l'ouvrir ailleurs.
function EmbedYT({ i, src, url, label }) {
  const id = (src.match(/embed\/([\w-]{11})/) || [])[1];
  const [play, setPlay] = useState(false); const [bad, setBad] = useState(!id);
  const box = { borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" };
  if (bad) return (
    <div className="aspect-video w-full overflow-hidden border flex flex-col items-center justify-center gap-3 text-center p-6" style={{ ...box, background: "radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, var(--brand) 22%, transparent), transparent 60%), var(--bg-secondary)" }} data-testid={`embed-${i}`}>
      <IoLogoYoutube size={38} style={{ color: "var(--brand)" }} />
      <b className="font-display text-lg" style={{ color: "var(--text-primary)" }}>{label || "La vidéo ne se lit pas ici"}</b>
      <span className="text-sm" style={{ color: "var(--text-secondary)", maxWidth: 420 }}>Son auteur ne permet pas de la regarder en dehors de YouTube. Elle s'ouvre là-bas, dans un nouvel onglet.</span>
      <a href={url} target="_blank" rel="noopener noreferrer" className="px-4 py-2 font-semibold" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}>Voir sur YouTube</a>
    </div>
  );
  if (!play) return (
    <button type="button" className="aspect-video w-full overflow-hidden border relative block" style={{ ...box, background: "#000" }} onClick={() => setPlay(true)} data-testid={`embed-${i}`} aria-label={`Lire ${label || "la vidéo"}`}>
      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="w-full h-full object-cover" style={{ opacity: 0.85 }} onLoad={(e) => { if (e.currentTarget.naturalWidth <= 120) setBad(true); }} onError={() => setBad(true)} />
      <span className="absolute inset-0 grid place-items-center"><span style={{ width: 68, height: 68, borderRadius: "50%", display: "grid", placeItems: "center", background: "var(--brand)", color: "var(--bg-primary)" }}><IoPlay size={28} /></span></span>
      {label && <span className="absolute left-3 bottom-3 px-2 py-1 text-sm" style={{ background: "rgba(0,0,0,.6)", color: "#fff", borderRadius: 6 }}>{label}</span>}
    </button>
  );
  return (
    <div className="w-full" data-testid={`embed-${i}`}>
      <div className="aspect-video w-full overflow-hidden border" style={box}>
        <iframe src={src + (src.includes("?") ? "&" : "?") + "autoplay=1"} title={label || "YouTube"} className="w-full h-full" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
      </div>
      <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 mt-2 text-sm" style={{ color: "var(--text-secondary)" }}><IoOpenOutline size={14} /> La vidéo ne se lance pas ? L'ouvrir sur YouTube</a>
    </div>
  );
}

export default function Detail() {
  const { id } = useParams();
  const nav = useNavigate();
  const location = useLocation();
  const { isAdmin, playAmbient, stopAmbient, isPlaying, playingId, sfx, isFavorite, toggleFavorite } = useApp();
  const { user, openAuth } = useAuth();
  const { hasAccess, chapterLocked, membershipActive } = useEntitlements();
  const { data: plan } = useQuery({ queryKey: ["membership-plan"], queryFn: getMembershipPlan });
  const { data: siteSettings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const { data: item, refetch, isLoading } = useQuery({ queryKey: ["creation", id], queryFn: () => getCreation(id) });
  // Tes chiffres : une ouverture par œuvre et par visite (tes propres visites ne comptent pas, le serveur les écarte)
  useEffect(() => { if (item?.id) hit("open", { creation_id: item.id }); }, [item?.id]);
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const { data: allCreations = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() });

  const [readerOpen, setReaderOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [cinemaKind, setCinemaKind] = useState(null); // "film" | "trailer" | null
  const filmSrc = useVideoLink(item, "film", cinemaKind === "film" && !!item?.has_film); // le film : par un lien éphémère
  useEffect(() => { if (item?.id && cinemaKind === "film") { hit("play", { creation_id: item.id, unit_index: -1 }); markSeen(item.id); } }, [cinemaKind]); // eslint-disable-line react-hooks/exhaustive-deps
  const [epPlay, setEpPlay] = useState(null);
  const [jEntry, setJEntry] = useState(""); // une entrée du Making of, ouverte par-dessus (l'admin la modifie d'un seul bouton) // épisode lu dans le lecteur de la station (index)
  const [showEpisodes, setShowEpisodes] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [buying, setBuying] = useState(false);
  const cardRef = useRef(null);
  // Expérience Nexus : la fiche devient le « monde » de l'œuvre (l'objet en grand, puis des onglets)
  const nexus = useExperience() === "nexus";
  const [editorSec, setEditorSec] = useState("id");
  // un rechargement : la page de l'œuvre se rouvre où tu étais
  useEffect(() => { if (!isAdmin || !item?.id) return; if (repriseFiche(location.pathname) === item.id) { setEditorSec(""); setEditorOpen(true); } }, [isAdmin, item?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [workRead, setWorkRead] = useState(null); // Nexus : lecture dans le lecteur d'Alexandrie
  const [msReecrit, setMsReecrit] = useState(null); // « Réécrire le chapitre » : le Manuscrit s'ouvre par-dessus la lecture, sur ce chapitre
  // une œuvre reliée au Manuscrit se réécrit dans le Manuscrit ; sinon, l'éditeur de chapitre
  const reecrire = async (key, i) => {
    // un feuilleton écrit, encore rangé en épisodes : il passe d'abord dans le Manuscrit (page de l'œuvre › Le contenu)
    // des épisodes sans lien : on demande une fois « feuilleton écrit ou série vidéo ? », sur place
    if (key === "episodes") { const { naturePasDite } = await import("@/lib/oeuvreManuscrit"); if (naturePasDite(item)) { setWorkRead(null); setEditorSec("nature"); setEditorOpen(true); return; } }
    if (key === "chapters") {
      try { const { bootstrapAvecAttente } = await import("@/lib/atelier"); const { manuscritDe } = await import("@/lib/oeuvreManuscrit");
        const ms = manuscritDe((await bootstrapAvecAttente())?.items, item.id);
        if (ms) { const chId = (item.chapters || [])[i]?.id; const node = (ms.fields.manuscrit.plan || []).find((n) => n.type === "chapter" && chId && n.published?.chapter_id === chId); setMsReecrit({ id: ms.id, ch: node?.id || null }); return; }
      } catch (_) { /* l'éditeur de chapitre prend le relais */ }
    }
    setQuickEdit({ key, i });
  };
  const [quickEdit, setQuickEdit] = useState(null); // Nexus admin : modifier un chapitre sur place ({ key, i } ; i = null : nouveau)
  const [toComments, setToComments] = useState(0);
  const [tape, setTape] = useState(null); // entrée du journal au format cassette
  const wdraft = useWorldDraft();
  useThemeState(); // les thèmes de monde sont chargés avec ceux de la station : on se met à jour quand ils arrivent
  const [pvw, setPvw] = useState(null); // aperçu en direct : le monde suit les réglages de l'atelier ouvert
  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  const accentSrc = nexus && item ? (item.poster && item.poster.length > 4 ? item.poster : item.has_poster ? posterUrl(item.id, item.updated_at, 200) : null) : null;
  const accent = usePosterAccent(accentSrc);
  const { data: making = [] } = useQuery({ queryKey: ["journal", "creation", id], queryFn: () => listJournal({ creation_id: id }).then((l) => l.filter((e) => e.published)), enabled: nexus });

  // l'ambiance de la création ne démarre qu'au bouton ; on la coupe en quittant la fiche
  useEffect(() => () => stopAmbient(), [item?.id]); // eslint-disable-line
  useEffect(() => { if (item) majAlbum(item); }, [item]); // le lecteur d'album suit la fiche (après un achat, par exemple)
  // Nexus : l'ambiance sonore démarre seule en entrant dans le monde (réglable dans Paramètres)
  useEffect(() => { if (nexus && item?.has_audio && worldAmbientAuto()) { const t = setTimeout(() => playAmbient(item.id), 600); return () => clearTimeout(t); } }, [item?.id, nexus]); // eslint-disable-line

  // Cosmic Bunny special context on her own creation page ("Cosmic Bunny")
  useEffect(() => {
    const isBunny = item && typeof item.title === "string" && item.title.trim().toLowerCase() === "cosmic bunny";
    if (isBunny) {
      window.dispatchEvent(new CustomEvent("sx-cb-context", { detail: "bunny_story" }));
      return () => window.dispatchEvent(new CustomEvent("sx-cb-context", { detail: null }));
    }
    // eslint-disable-next-line
  }, [item?.id, item?.title]);

  // resume reading directly when navigated from a card's progress bar
  useEffect(() => {
    if (location.state?.resume && item && item.launch_type === "chapters") {
      // Nexus : on reprend dans le lecteur d'Alexandrie, le monde de l'œuvre derrière
      // format livre partout : on reprend dans le lecteur commun (celui d'Alexandrie)
      { let sp = null; try { sp = JSON.parse(localStorage.getItem("sx_progress_" + item.id) || "null"); } catch (_) {} setWorkRead({ unitKey: "chapters", start: sp?.chapter ?? 0, resume: true }); }
      nav(location.pathname, { replace: true, state: {} });
    }
    // eslint-disable-next-line
  }, [location.state?.resume, item?.id]);

  // essai depuis la Tour : on ouvre directement la lecture du chapitre demandé (planches)
  useEffect(() => {
    if (location.state?.lire != null && item && /^(chapters|episodes)$/.test(item.launch_type)) {
      const S = location.state, L = item[item.launch_type] || [], k = S.lireId ? L.findIndex((u) => u.id === S.lireId) : -1, i = k >= 0 ? k : Math.min(S.lire, L.length - 1); // le numéro peut bouger, pas l'identifiant
      if (i >= 0) { if (item.launch_type === "chapters") setWorkRead({ unitKey: "chapters", start: i }); else openEpisode(i); }
      nav(location.pathname, { replace: true, state: {} });
    }
    // eslint-disable-next-line
  }, [location.state?.lire, item?.id]);

  useEffect(() => {
    if (location.state?.trailer && item) {
      const t = setTimeout(() => {
        const el = document.querySelector('[data-testid="detail-trailer-section"]');
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 500);
      nav(location.pathname, { replace: true, state: {} });
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line
  }, [location.state?.trailer, item?.id]);

  const [ok18, setOk18] = useState(() => adultOk());
  const recommendations = useMemo(() => {
    const others = allCreations.filter((c) => c.id !== id);
    for (let i = others.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; }
    return others.slice(0, 6);
  }, [allCreations, id]);

  if (isLoading || !item) {
    return <div className="h-screen flex items-center justify-center" style={{ color: "var(--text-secondary)" }}>Chargement…</div>;
  }

  // une œuvre 18+ : le visiteur confirme son âge avant d'entrer
  if (item.rating === "18" && !ok18) return <AgeGate title={item.title} onOk={() => setOk18(true)} onBack={() => nav(-1)} />;
  const hasImg = item.has_poster || (item.poster && item.poster.length > 4);
  const posterSrc = item.poster && item.poster.length > 4 ? item.poster : posterUrl(item.id, item.updated_at);
  const bgSrc = item.has_bg ? bgUrl(item.id, item.updated_at) : item.affiche?.fond_im ? derriereUrl(item.id, portrait() ? "fond_v" : "fond", item.affiche.v) : (hasImg ? posterSrc : null); // l'affiche composée a son propre fond, sans texte
  const thisPlaying = isPlaying && playingId === item.id;
  const catLabel = cats.find((c) => c.key === item.category)?.label || item.category;
  const savedProgress = item.launch_type === "chapters" ? (() => { try { return JSON.parse(localStorage.getItem("sx_progress_" + item.id) || "null"); } catch (_) { return null; } })() : null;
  const view = pvw && pvw.id === item.id ? { ...item, ...pvw } : item; // l'œuvre telle que l'atelier la modifie
  const wtSaved = worldThemeOf(view.world_style) || worldOverrideOf(worldStyleOf(view, catLabel)); // un monde d'origine modifié vaut pour toutes ses œuvres
  const wtNow = wdraft && wdraft.forId === item.id ? wdraft : wtSaved; // le brouillon de l'atelier des thèmes passe devant
  const wsNow = wtNow?.base || worldStyleOf(view, catLabel);
  const accNow = view.accent || accent;
  const viewCover = view.poster && view.poster.length > 4 ? view.poster : hasImg ? posterSrc : null;
  const viewBg = view.bg_image && view.bg_image.length > 4 ? view.bg_image : (item.has_bg || (item.affiche?.fond_im && !(view.poster && view.poster.length > 4)) ? bgSrc : viewCover);
  const canResume = savedProgress && (savedProgress.opened || (savedProgress.chapter || 0) > 0 || (savedProgress.ratio || 0) > 0.02);

  // Prochain à regarder (reprise de lecture) — affiché en haut de la fiche
  const continueTarget = (() => {
    if (item.launch_type === "chapters" && item.chapters?.length) {
      const idx = Math.min(savedProgress?.chapter || 0, item.chapters.length - 1);
      const c = item.chapters[idx];
      return { kind: "chapter", idx, item: c, image: c.image, title: c.title || `Chapitre ${idx + 1}`,
        label: canResume ? "Reprendre la lecture" : "Commencer la lecture", badge: `Chapitre ${idx + 1}`,
        onOpen: () => openChapter(idx) };
    }
    if (item.launch_type === "episodes" && item.episodes?.length) {
      let last = null; try { last = JSON.parse(localStorage.getItem("sx_eplast_" + item.id) ?? "null"); } catch (_) {}
      const idx = last != null ? Math.min(Number(last) + 1, item.episodes.length - 1) : 0;
      const e = item.episodes[idx];
      return { kind: "episode", idx, item: e, image: e.image, title: e.title || `Épisode ${idx + 1}`,
        label: last != null ? "Continuer" : "Commencer", badge: `Épisode ${idx + 1}`,
        onOpen: () => openEpisode(idx) };
    }
    return null;
  })();

  const chSize = item.chapter_size || "md";
  const btnSizeCls = { md: "px-7 py-3.5 text-lg", lg: "px-9 py-4 text-xl", xl: "px-12 py-5 text-2xl" }[item.button_size || "md"];
  const secondaryBtnCls = { md: "px-5 py-3.5", lg: "px-6 py-4 text-lg", xl: "px-8 py-5 text-xl" }[item.button_size || "md"];
  const imgGridCls = { sm: "grid-cols-3 sm:grid-cols-4", md: "grid-cols-2 sm:grid-cols-3", lg: "grid-cols-1 sm:grid-cols-2", xl: "grid-cols-1 sm:grid-cols-2" }[chSize];
  const imgAspectCls = { sm: "aspect-video", md: "aspect-video", lg: "aspect-video", xl: "aspect-[16/7]" }[chSize];
  const imgTitleCls = { sm: "text-xs", md: "text-sm", lg: "text-base", xl: "text-xl" }[chSize];
  const rowPadCls = { sm: "p-2", md: "p-3", lg: "p-4", xl: "p-6" }[chSize];
  const rowNumCls = { sm: "text-base w-6", md: "text-lg w-8", lg: "text-2xl w-10", xl: "text-4xl w-14" }[chSize];
  const rowTitleCls = { sm: "text-sm", md: "text-base", lg: "text-lg", xl: "text-2xl" }[chSize];

  const ytEmbed = (url) => {
    const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    return m ? `https://www.youtube.com/embed/${m[1]}` : null;
  };

  const access = hasAccess(item);
  const isPaidLocked = item.is_paid && !access;
  // le mode d'accès : ce qu'on propose à celui qui n'y a pas accès
  const accMode = item.acces || (item.is_paid ? "les_deux" : "libre");
  const vend = accMode === "achat" || accMode === "les_deux";
  const abo = (accMode === "abonnement" || accMode === "les_deux") && !!plan?.enabled;
  const palierNom = (plan?.tiers || []).find((t) => t.id === item.acces_palier)?.name || "";
  const unitesNom = { chapters: "chapitres", episodes: "épisodes", album: "titres" }[item.launch_type] || "parties";
  const accNote = [
    vend && abo ? `Accès définitif à l'œuvre, ou l'abonnement${palierNom ? ` ${palierNom} ou plus` : ""} pour tout le catalogue.`
      : vend ? "Accès définitif à l'œuvre, en l'achetant." : `Réservée aux abonnés${palierNom ? ` ${palierNom} et plus` : ""}.`,
    (item.free_chapters || 0) > 0 && ["chapters", "album"].includes(item.launch_type) ? `Les ${item.free_chapters} premiers ${unitesNom} sont offerts.` : "",
    item.caches ? `${item.caches} ${unitesNom} de plus s'ouvrent avec l'œuvre.` : "",
  ].filter(Boolean).join(" ");

  const buyThis = async () => {
    if (!user) { toast.info("Connecte-toi pour acheter cette création."); openAuth(); return; }
    const consents = await confirmCheckout({ kind: "creation", title: item.title, price: item.price_eur });
    if (!consents) return;
    setBuying(true);
    try { const r = await startCheckout({ kind: "creation", creation_id: item.id, consents }); window.location.href = r.checkout_url; }
    catch (e) { toast.error(e?.response?.data?.detail || "Impossible de démarrer l'achat"); setBuying(false); }
  };
  const subscribe = async () => { sfx("select"); nav("/soutien"); };


  const launch = () => {
    sfx("select");
    // Lecture libre : pas besoin de compte pour le contenu gratuit (le paywall gère le payant).
    // Paywall: film/reader creations fully locked until purchase or membership
    if (isPaidLocked && (item.launch_type === "film" || item.launch_type === "reader" || item.launch_type === "link")) {
      toast.info("Cette création est payante — débloque-la pour la lancer.");
      document.querySelector('[data-testid="detail-paywall"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (item.launch_type === "album") { stopAmbient(); ouvrirAlbum(item, hasImg ? posterSrc : null, accNow); }
    else if (item.launch_type === "chapters") { sfx("select"); setWorkRead({ unitKey: "chapters", start: null }); }
    else if (item.launch_type === "game") setGameOpen(true);
    else if (item.launch_type === "reader") { if (item.launch_content) { sfx("select"); setWorkRead({ unitKey: null }); } else setReaderOpen(true); }
    else if (item.launch_type === "episodes") setShowEpisodes(true);
    else if (item.launch_type === "film") { stopAmbient(); setCinemaKind("film"); }
    else if (item.launch_type === "link") {
      if (item.launch_url) window.open(item.launch_url, "_blank", "noopener");
      else toast.info("Le lien du film sera bientôt disponible.");
    } else toast.success(`« ${item.title} » lancé.`);
  };

  const hasTrailer = !!((item.trailer_url && item.trailer_url.trim()) || item.has_trailer);
  const trailerSource = hasTrailer
    ? ((item.trailer_url && item.trailer_url.trim())
        ? resolveVideoEmbed(item.trailer_url, false)
        : { type: "video", src: videoUrl(item.id, "trailer", item.updated_at) })
    : null;

  const openChapter = (i) => {
    // Lecture libre : pas de connexion requise pour ouvrir un chapitre gratuit.
    if (chapterLocked(item, i)) {
      sfx("nav");
      toast.info("Ce chapitre est réservé — débloque la création ou abonne-toi.");
      document.querySelector('[data-testid="detail-paywall"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    sfx("select"); setWorkRead({ unitKey: "chapters", start: i });
  };

  const openEpisode = (i) => {
    const ep = item.episodes?.[i];
    if (!ep) return;
    try { localStorage.setItem("sx_eplast_" + item.id, String(i)); } catch (_) {}
    if (ep.content) { sfx("select"); setWorkRead({ unitKey: "episodes", start: i }); }
    else if (canStationPlay(ep.url)) { sfx("select"); stopAmbient(); setEpPlay(i); }
    else if (ep.url) { sfx("select"); window.open(ep.url, "_blank", "noopener,noreferrer"); }
    else { toast.info("Aucun lien pour cet épisode."); }
  };

  const goToComments = () => {
    setWorkRead(null);
    setTimeout(() => {
      const el = document.querySelector('[data-testid="comments-section"]');
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      const input = document.querySelector('[data-testid="comment-text"]');
      if (input) input.focus();
    }, 450);
  };

  const doDelete = async () => {
    if (!window.confirm(`Supprimer « ${item.title} » ?`)) return;
    await deleteCreation(item.id); stopAmbient(); toast.success("Supprimé"); nav("/");
  };

  const btn = { borderColor: "color-mix(in srgb, var(--brand) 30%, var(--border-c))", borderRadius: "var(--radius-base)", color: "var(--on-media)", background: "color-mix(in srgb, var(--bg-primary) 42%, transparent)" };

  // livre par défaut ; cassette ou disque seulement si l'œuvre l'a choisi
  const readerFormat = readFmtOf(item.reader_format || fmtOfCreation(item, catLabel));
  // Œuvre suivante : la suivante du même rayon, sinon la suivante de la station
  const nextWork = (() => { const list = (allCreations || []).filter((c) => !c.coming_soon && c.id !== item.id).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    return list.find((c) => c.category === item.category && (c.order ?? 0) > (item.order ?? 0)) || list.find((c) => (c.order ?? 0) > (item.order ?? 0)) || list[0] || null; })();
  const overlays = (<>
      {workRead && <WorkReader key={(workRead.entry?.id || workRead.unitKey || "t") + (workRead.start ?? "")} item={item} entry={workRead.entry} unitKey={workRead.unitKey} catLabel={catLabel}
        format={readerFormat} look={item.reader_look || LOOK_OF_WORLD[worldStyleOf(item, catLabel)] || "didone"} cover={hasImg ? posterSrc : null} startUnit={workRead.start ?? null} resume={!!workRead.resume}
        locked={(i) => workRead.unitKey === "chapters" && chapterLocked(item, i)} onClose={() => setWorkRead(null)}
        next={nextWork} nextCover={nextWork ? (nextWork.has_poster ? posterUrl(nextWork.id, nextWork.updated_at, 360) : null) : null}
        onNext={(n) => { setWorkRead(null); stopAmbient(); nav(`/oeuvre/${n.id}`); }}
        onComment={() => { if (!nexus) { goToComments(); return; } setWorkRead(null); setToComments((n) => n + 1); }}
        onEditUnit={isAdmin ? (i) => reecrire(workRead.unitKey || "chapters", i) : undefined} noPdf={!isAdmin}
        onFix={isAdmin && (workRead.unitKey || "chapters") === "chapters" ? async (edits) => { try { const { corrigerDansLeLivre } = await import("@/lib/refleterManuscrit"); const r = await corrigerDansLeLivre(item.id, "chapters", edits, { getCreationFull, updateCreation }); if (r.faits) toast.success(`${r.faits} correction${r.faits > 1 ? "s" : ""} enregistrée${r.faits > 1 ? "s" : ""}${r.suit ? ", et le Manuscrit suit" : ""}`); if (r.prevenu) toast.info("Une partie de la correction n'a pas trouvé sa scène : le Manuscrit te la propose à la reprise, rien n'est écrasé."); if (r.miss) toast.warning(`${r.miss} passage${r.miss > 1 ? "s" : ""} non retrouvé${r.miss > 1 ? "s" : ""} : « Réécrire le chapitre » pour ${r.miss > 1 ? "ceux-là" : "celui-là"}.`); refetch(); return r.faits > 0 || !r.miss; } catch (_) { toast.error("La correction n'a pas pu être enregistrée"); return false; } } : undefined} />}
      {tape && <TapePlayer entry={tape} onClose={() => setTape(null)} />}
      {msReecrit && <Suspense fallback={<Attente />}><ManuscritEmbarque msId={msReecrit.id} ch={msReecrit.ch} onClose={() => { setMsReecrit(null); refetch(); }} /></Suspense>}
      {quickEdit && <ChapterQuickEdit creationId={item.id} unitKey={quickEdit.key} index={quickEdit.i} onClose={() => setQuickEdit(null)} onSaved={() => refetch()} />}
      {gateOpen && <LaunchGate onClose={() => setGateOpen(false)} />}

      {readerOpen && (
        <div className="nx-ov fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(4px)" }} data-testid="reader-modal">
          <div className="nx-ov-panel w-full max-w-2xl max-h-[85vh] overflow-y-auto border p-8" style={{ background: "var(--bg-secondary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl" style={{ color: "var(--text-primary)" }}>{item.title}</h2>
              <button data-testid="reader-close" onClick={() => setReaderOpen(false)} style={{ color: "var(--text-secondary)" }}><IoClose size={24} /></button>
            </div>
            <p className="whitespace-pre-wrap leading-relaxed" style={{ color: "var(--text-primary)" }}>{item.launch_content || "Contenu à venir."}</p>
          </div>
        </div>
      )}


      {cinemaKind && (() => {
        // le beau lecteur (YouTube caché derrière nos contrôles) dès que la source s'y prête ; sinon l'ancien lecteur (Vimeo, Dailymotion…)
        const link = ((cinemaKind === "film" ? item.film_url : item.trailer_url) || "").trim();
        const up = cinemaKind === "film" ? item.has_film : item.has_trailer;
        const src = link || (up ? (cinemaKind === "film" ? filmSrc : videoUrl(item.id, cinemaKind, item.updated_at)) : "");
        if (!link && up && cinemaKind === "film" && !filmSrc) return null; // le lien éphémère arrive
        if (canStationPlay(src) || (!link && up)) return <StationCinema queue={[{ url: src, title: cinemaKind === "trailer" ? `${item.title} · bande-annonce` : item.title }]} vertical={item.video_ratio === "9:16" ? true : undefined} onClose={() => setCinemaKind(null)} />;
        return <CinemaPlayer item={item} kind={cinemaKind} onClose={() => setCinemaKind(null)} />;
      })()}
      {jEntry && <JournalOverlay id={jEntry} onClose={() => setJEntry("")} />}
      {epPlay != null && (() => {
        // les épisodes qui ont une vidéo, à la suite : « Épisode suivant » et compte à rebours
        const eps = (item.episodes || []).map((e, i) => ({ e, i })).filter((x) => canStationPlay(x.e.url) && !x.e.content);
        const start = Math.max(0, eps.findIndex((x) => x.i === epPlay));
        return <StationCinema queue={eps.map((x) => ({ url: x.e.url, title: x.e.title || `Épisode ${x.i + 1}`, image: x.e.image || "", desc: x.e.description || "" }))} start={start} info={{ work: item.title }}
          vertical={item.video_ratio === "9:16" ? true : item.video_ratio === "16:9" ? false : undefined}
          onIndex={(k) => { const ix = eps[k]?.i; if (ix != null) { hit("play", { creation_id: item.id, unit_index: ix, unit_id: item.episodes[ix]?.id || "" }); markSeen(item.id); try { localStorage.setItem("sx_eplast_" + item.id, String(ix)); } catch (_) {} } }}
          onClose={() => setEpPlay(null)} />;
      })()}

      {gameOpen && <CosmicBunnyGame item={item} onClose={() => setGameOpen(false)} />}


      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.92)" }} onClick={() => setLightbox(null)} data-testid="lightbox">
          <button className="absolute top-4 right-4" style={{ color: "#fff" }} onClick={() => setLightbox(null)}><IoClose size={28} /></button>
          <img src={lightbox} alt="" className="max-w-full max-h-[90vh] object-contain" />
        </div>
      )}

      {editorOpen && item && <Suspense fallback={<Attente />}><OeuvreFiche key={item.id} initial={item} categories={cats} sec={editorSec || undefined} onClose={() => { setEditorOpen(false); setPvw(null); }} onSaved={refetch} nav={nav} onManuscrit={(id) => { setEditorOpen(false); versManuscrit(nav, id); }} /></Suspense>}
  </>);

  // Expérience Nexus : l'œuvre devient un monde en plein écran, avec ses écrans imbriqués
  if (nexus) {
    const unitsCount = item.launch_type === "chapters" ? item.chapters?.length || 0 : item.episodes?.length || 0;
    let lastEp = null; let epRec = null; try { lastEp = JSON.parse(localStorage.getItem("sx_eplast_" + item.id) ?? "null"); epRec = JSON.parse(localStorage.getItem("sx_progress_" + item.id + "_ep") || "null"); } catch (_) {}
    // Épisodes : on reprend l'épisode en cours de lecture (texte), sinon le suivant du dernier vu (vidéo)
    const epCur = epRec && epRec.ratio < 0.97 ? epRec.chapter : lastEp != null ? Math.min(Number(lastEp) + 1, unitsCount - 1) : null;
    const current = item.launch_type === "chapters" ? (canResume ? Math.min(savedProgress.chapter || 0, unitsCount - 1) : null)
      : item.launch_type === "episodes" ? epCur : null;
    const rec = item.launch_type === "chapters" ? savedProgress : epRec;
    const word = item.launch_type === "chapters" ? "Chapitre" : "Épisode";
    const progress = current == null ? null : { label: `${word} ${current + 1} / ${unitsCount}`, ratio: (current + (rec?.chapter === current ? rec.ratio || 0 : 0)) / unitsCount,
      inUnit: rec?.chapter === current ? rec.ratio || 0 : 0, excerpt: rec?.chapter === current ? rec.excerpt || "" : "" };
    const catOf = (c) => cats.find((x) => x.key === c.category)?.label || c.category;
    return (
      <>
        <NexusWorld key={item.id} onAtelier={() => openInAtelier(nav, item.id)} item={view} ws={wsNow} wt={wtNow && (editorOpen || workRead || quickEdit) ? { ...wtNow, cursor: "none" } : wtNow} catLabel={catLabel} style={accNow ? { "--brand": accNow } : undefined}
          cover={viewCover} bg={viewBg}
          box={{ id: item.id, title: view.title, sub: view.tagline || "", format: fmtOfCreation(view, catLabel), emblem: view.kanji || "核", cote: "SN", roomLabel: catLabel || "Station", house: "STATION NEXUS" }}
          making={making} trailer={trailerSource} onTrailer={() => { stopAmbient(); setCinemaKind("trailer"); }}
          launchLabel={item.launch_label && item.launch_label !== "Lancer" ? item.launch_label : item.launch_type === "album" ? "Écouter" : "Lancer"} onLaunch={() => (item.launch_type === "reader" && item.launch_content ? (sfx("select"), setWorkRead({ unitKey: null })) : launch())}
          current={current} progress={progress}
          locked={isPaidLocked} unitLocked={(i) => item.launch_type === "chapters" && chapterLocked(item, i)}
          onChapter={(i, o) => { sfx("select"); setWorkRead({ unitKey: "chapters", start: i, resume: !!o?.resume }); }}
          onEpisode={(i, o) => { const ep = item.episodes?.[i]; try { localStorage.setItem("sx_eplast_" + item.id, String(i)); } catch (_) {} if (ep?.content) { sfx("select"); setWorkRead({ unitKey: "episodes", start: i, resume: !!o?.resume }); } else openEpisode(i); }}
          onEntry={(e) => { sfx("select"); setJEntry(e.id); }}
          unlock={{ price: vend ? `${Number(item.price_eur || 0).toFixed(2)} €` : "abonnés", buying, onBuy: vend ? buyThis : null, onSubscribe: abo ? subscribe : null, desc: accNote,
            subLabel: plan?.enabled ? `S'abonner · dès ${Math.min(...((plan.tiers && plan.tiers.length ? plan.tiers.map((t) => t.price_eur) : [plan.price_eur || 5])))} €/mois` : "",
            note: accNote }}
          comments={<WorldComments creationId={item.id} ws={wsNow} units={item.launch_type === "chapters" ? (item.chapters || []) : (item.episodes || [])} term={item.launch_type === "chapters" ? "Chapitre" : "Épisode"} />}
          neighbors={recommendations.map((c) => ({ ...c, catLabel: catOf(c), fmt: fmtOfCreation(c, catOf(c)) }))}
          coverOf={(c) => (c.poster && c.poster.length > 4 ? c.poster : c.has_poster ? posterUrl(c.id, c.updated_at, 360) : null)}
          onNeighbor={(cid) => nav(`/oeuvre/${cid}`)}
          intentionUrl={item.intention_file_id ? assetDownloadUrl(item.intention_file_id) : null}
          fav={isFavorite(item.id)} onFav={() => { sfx("nav"); toggleFavorite(item.id); }}
          onAmbient={item.has_audio ? () => { sfx("nav"); playAmbient(item.id); } : null} ambientOn={thisPlaying}
          onAmbientSetup={() => { setEditorSec("sound"); setEditorOpen(true); }}
          isAdmin={isAdmin} onEdit={() => { sfx("select"); setEditorSec(""); setEditorOpen(true); }}
          onExit={(n = 1) => { stopAmbient(); if (window.history.length > n) nav(-n); else nav("/"); }} onHome={() => { stopAmbient(); nav("/"); }} sfx={sfx} toComments={toComments}
          onEditUnit={isAdmin ? (i) => reecrire(item.launch_type === "episodes" ? "episodes" : "chapters", i) : undefined}
          onDeleteUnit={isAdmin ? async (i) => { try { await deleteUnit(item.id, item.launch_type === "episodes" ? "episodes" : "chapters", i); toast.success("Supprimé"); refetch(); } catch (_) { toast.error("Suppression impossible"); } } : undefined} />
        {overlays}
      </>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden" style={{ background: "transparent", color: "var(--text-primary)" }}>
      {/* Même direction artistique que l'accueil : décor cosmique du thème */}
      {/* Voile coloré discret tiré de l'affiche de la création */}
      {bgSrc && (
        <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true"
          style={{ backgroundImage: `url(${bgSrc})`, backgroundSize: "cover", backgroundPosition: "center", filter: "blur(72px) saturate(1.15)", opacity: 0.2 }} />
      )}

      <div className="relative z-10">
        <div className="sx-safe-top flex flex-wrap items-center justify-between gap-2 px-5 md:px-12 pt-6">
          <div className="flex items-center gap-2 flex-wrap">
            <button data-testid="detail-back" onClick={() => { sfx("back"); nav(-1); }} title="Retour" aria-label="Retour" className="p-2.5 border flex-shrink-0" style={btn}>
              <IoArrowBack size={18} />
            </button>
            <button data-testid="detail-home" onClick={() => { sfx("nav"); nav("/"); }} title="Accueil" aria-label="Accueil" className="p-2.5 border flex-shrink-0" style={btn}>
              <IoHome size={18} />
            </button>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <ShareMenu item={item} cardRef={cardRef} testid="detail-share-icon" />
            {isAdmin && (
              <>
                <button data-testid="detail-edit" onClick={() => { setEditorSec(""); setEditorOpen(true); }} className="p-2.5 border" style={btn}><IoCreateOutline size={18} /></button>
                <button data-testid="detail-atelier" onClick={() => openInAtelier(nav, item.id)} className="p-2.5 border" style={btn} title="Ouvrir son œuvre dans l'atelier" aria-label="Ouvrir dans l'atelier"><span style={{ display: "inline-block", width: 18, lineHeight: "18px", fontSize: 15 }}>工</span></button>
                <button data-testid="detail-delete" onClick={doDelete} className="p-2.5 border" style={{ ...btn, color: "var(--brand)" }}><IoTrashOutline size={18} /></button>
              </>
            )}
            <MobileMenu />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-5 md:px-12 py-8 md:py-14 flex flex-col md:flex-row gap-8 md:gap-14 items-center md:items-start">
          {(
          <div ref={cardRef} className="group flex-shrink-0 w-72 sm:w-96 md:w-[28rem] lg:w-[34rem] aspect-[2/3] overflow-hidden border relative poster-in sx-fxcard"
            style={{ borderColor: "var(--card-bd, color-mix(in srgb, var(--brand) 40%, var(--border-c)))", borderRadius: "var(--card-r, calc(var(--radius-base)*1.3))", boxShadow: "0 30px 80px rgba(0,0,0,0.6), var(--card-sh, 0 0 60px -14px color-mix(in srgb, var(--brand) 55%, transparent))" }} data-testid="detail-poster">
            <span className="poster-scan" aria-hidden="true" />
            {hasImg ? (
              <img src={posterSrc} alt={item.title} className={"absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" + (item.rating === "18" && item.rating_blur ? " rate-blur-img" : "")} />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ background: "linear-gradient(160deg, var(--bg-secondary), var(--bg-primary))" }}>
                <span className="font-display text-8xl" style={{ color: "var(--brand)" }}>{item.kanji || item.title[0]}</span>
              </div>
            )}
            <AfficheVive it={item} entree />
            <span className="fxl" aria-hidden="true" data-testid="detail-poster-fx" />
            {/* Cadre HUD — coins façon station */}
            <span style={{ position: "absolute", top: 10, left: 10, width: 18, height: 18, borderTop: "1.5px solid var(--brand)", borderLeft: "1.5px solid var(--brand)", opacity: 0.85, zIndex: 2, pointerEvents: "none" }} />
            <span style={{ position: "absolute", top: 10, right: 10, width: 18, height: 18, borderTop: "1.5px solid var(--brand)", borderRight: "1.5px solid var(--brand)", opacity: 0.85, zIndex: 2, pointerEvents: "none" }} />
            <span style={{ position: "absolute", bottom: 10, left: 10, width: 18, height: 18, borderBottom: "1.5px solid var(--brand)", borderLeft: "1.5px solid var(--brand)", opacity: 0.85, zIndex: 2, pointerEvents: "none" }} />
            <span style={{ position: "absolute", bottom: 10, right: 10, width: 18, height: 18, borderBottom: "1.5px solid var(--brand)", borderRight: "1.5px solid var(--brand)", opacity: 0.85, zIndex: 2, pointerEvents: "none" }} />
            <div className="absolute inset-x-0 bottom-0 p-4" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.92), transparent)", zIndex: 1 }}>
              <p className="font-display text-2xl" style={{ color: "#fff" }}>{item.title}</p>
              <p className="text-[10px] tracking-[0.2em]" style={{ color: "rgba(255,255,255,0.72)", fontFamily: "var(--font-mono, monospace)" }}>// STATION NEXUS</p>
            </div>
          </div>
          )}

          <div className="w-full md:flex-1 min-w-0 fade-up" style={{ animationDelay: ".12s" }}>
            {(<>
            <div className="mb-3" style={{ fontSize: 10, letterSpacing: "0.3em", color: "var(--brand)", fontFamily: "var(--font-mono, monospace)" }}>// FICHE DE CRÉATION</div>
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <span className="text-[11px] uppercase tracking-widest px-2 py-0.5" style={{ background: "var(--brand)", color: "var(--bg-primary)" }} data-testid="detail-category">{catLabel}</span>
              <span className="font-display text-2xl" style={{ color: "var(--brand)" }}>{item.kanji}</span>
              {(() => {
                const st = item.status || (item.coming_soon ? "a_venir" : "");
                const META = { en_cours: { label: "En cours", bg: "#ff7a00", fg: "#1a0f00" }, a_venir: { label: "À venir", bg: "#4d8dff", fg: "#00122e" }, termine: { label: "✓ Terminé", bg: "#00e5a0", fg: "#04241a" } }[st];
                return META ? <span data-testid="detail-status-badge" className="px-2 py-0.5 text-[10px] uppercase tracking-widest font-semibold" style={{ background: META.bg, color: META.fg }}>{META.label}</span> : null;
              })()}
              {item.is_paid && (access ? (
                <span data-testid="detail-owned-badge" className="px-2 py-0.5 text-[10px] uppercase tracking-widest font-semibold" style={{ background: "var(--brand)", color: "var(--bg-primary)" }}>✓ Débloqué</span>
              ) : (
                <span data-testid="detail-price-badge" className="px-2 py-0.5 text-[10px] uppercase tracking-widest font-semibold border" style={{ borderColor: "var(--brand)", color: "var(--brand)" }}>{Number(item.price_eur || 0).toFixed(2)}€</span>
              ))}
              {item.coming_soon && <span className="px-2 py-0.5 text-[10px] uppercase tracking-widest border" style={{ borderColor: "color-mix(in srgb, var(--on-media) 30%, transparent)", color: "var(--on-media-2)" }}>À venir</span>}
              {item.coming_soon && [item.release_month, item.release_year].filter(Boolean).length > 0 && (
                <span data-testid="detail-release" className="px-2 py-0.5 text-[10px] uppercase tracking-widest font-semibold" style={{ background: "var(--brand)", color: "var(--bg-primary)" }}>
                  Sortie · {[item.release_month, item.release_year].filter(Boolean).join(" ")}
                </span>
              )}
            </div>
            <h1 className="font-display text-4xl md:text-6xl leading-none break-words" style={{ color: "var(--on-media)" }} data-testid="detail-title">{item.title}</h1>
            <p className="mt-3 text-base md:text-lg" style={{ color: "var(--on-media)", opacity: 0.92 }}>{item.tagline}</p>
            <p className="mt-5 leading-relaxed max-w-xl" style={{ color: "var(--on-media-2)" }}>{item.synopsis}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {!item.coming_soon && (
                <button data-testid="detail-launch" onClick={launch}
                  className={`flex items-center gap-2 ${btnSizeCls} font-semibold transition-transform hover:scale-105`}
                  style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)", boxShadow: "var(--shadow-1)" }}>
                  {item.launch_type === "chapters" ? <IoBookOutline size={20} /> : item.launch_type === "film" ? <IoFilmOutline size={20} /> : <IoPlay size={20} />} {item.launch_type === "chapters" && canResume ? `Reprendre · ch. ${(savedProgress.chapter || 0) + 1}` : (item.launch_label || "Lancer")}
                </button>
              )}
              {item.buy_url && (
                <a data-testid="detail-buy" href={item.buy_url} target="_blank" rel="noopener noreferrer"
                  className={`flex items-center gap-2 ${secondaryBtnCls} border font-medium`} style={btn}>
                  <IoCart size={18} /> Acheter
                </a>
              )}
              {item.has_audio && (
                <button data-testid="detail-ambient" onClick={() => { sfx("nav"); playAmbient(item.id); }}
                  className={`flex items-center gap-2 ${secondaryBtnCls} border font-medium`} style={{ ...btn, color: thisPlaying ? "var(--brand)" : "var(--text-primary)" }}>
                  {thisPlaying ? <IoPause size={18} /> : <IoMusicalNotes size={18} />} Ambiance
                </button>
              )}
              <ShareMenu item={item} cardRef={cardRef} prominent testid="detail-share-prominent"
                className={`flex items-center gap-2 ${secondaryBtnCls} border font-medium transition-transform hover:scale-105`} style={btn} />
              <button data-testid="detail-favorite" onClick={() => { sfx("nav"); toggleFavorite(item.id); }}
                className={`flex items-center gap-2 ${secondaryBtnCls} border font-medium transition-transform hover:scale-105`}
                style={{ ...btn, color: isFavorite(item.id) ? "var(--brand)" : "var(--text-primary)" }}>
                {isFavorite(item.id) ? <IoHeart size={18} /> : <IoHeartOutline size={18} />} {isFavorite(item.id) ? "Favori" : "Favoris"}
              </button>
            </div>
            </>)}

            {/* Reprise de lecture — prochain chapitre/épisode à regarder */}
            {continueTarget && (
              <button data-testid="detail-continue" onClick={continueTarget.onOpen}
                className="group mt-7 w-full flex items-center gap-4 text-left overflow-hidden transition-transform hover:scale-[1.01] movix-pop"
                style={{ borderRadius: "calc(var(--radius-base)*1.3)", border: "1px solid color-mix(in srgb, var(--brand) 45%, transparent)", background: "linear-gradient(100deg, color-mix(in srgb, var(--brand) 20%, var(--bg-secondary)), var(--bg-secondary) 60%, var(--bg-primary))", boxShadow: "var(--shadow-1)" }}>
                <div className="relative flex-shrink-0 w-28 sm:w-44 self-stretch overflow-hidden" style={{ aspectRatio: "16/9" }}>
                  {continueTarget.image ? <img src={continueTarget.image} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    : <div className="absolute inset-0 flex items-center justify-center" style={{ background: "linear-gradient(135deg, var(--bg-secondary), rgba(0,0,0,0.8))" }}><span className="font-display text-4xl" style={{ color: "var(--brand)" }}>{item.kanji || continueTarget.title[0]}</span></div>}
                  <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, transparent, rgba(0,0,0,0.25))" }} />
                </div>
                <div className="flex-1 min-w-0 py-3 pr-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--brand)" }}>{continueTarget.label}</p>
                  <p className="font-display text-lg md:text-2xl leading-tight mt-0.5 truncate" style={{ color: "var(--text-primary)" }}>{continueTarget.badge} · {continueTarget.title}</p>
                </div>
                <span className="flex-shrink-0 mr-4 w-12 h-12 flex items-center justify-center rounded-full transition-transform group-hover:scale-110" style={{ background: "var(--brand)", color: "var(--bg-primary)" }}><IoPlay size={24} /></span>
              </button>
            )}

            {/* Paywall — achat à l'unité + abonnement */}
            {isPaidLocked && !item.coming_soon && (
              <div className="mt-8 p-5" data-testid="detail-paywall"
                style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--brand) 16%, rgba(0,0,0,0.4)), rgba(0,0,0,0.4))", border: "1px solid var(--brand)", borderRadius: "var(--radius-base)" }}>
                <p className="text-xs uppercase tracking-widest mb-1" style={{ color: "var(--brand)" }}>Création payante</p>
                <p className="font-display text-2xl mb-1" style={{ color: "#fff" }}>
                  Débloque « {item.title} »{item.launch_type === "chapters" && (item.free_chapters || 0) > 0 ? ` · ${item.free_chapters} chapitre(s) gratuit(s)` : ""}
                </p>
                <p className="text-sm mb-4" style={{ color: "rgba(255,255,255,0.7)" }} data-testid="detail-paywall-note">{accNote}</p>
                <div className="flex flex-wrap items-center gap-3">
                  {vend && <button data-testid="detail-buy-unit" disabled={buying} onClick={buyThis}
                    className="flex items-center gap-2 px-6 py-3 font-semibold transition-transform hover:scale-105 disabled:opacity-60"
                    style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}>
                    <IoCart size={18} /> Acheter · {Number(item.price_eur || 0).toFixed(2)}€
                  </button>}
                  {abo && (
                    <button data-testid="detail-subscribe" disabled={buying} onClick={subscribe}
                      className="flex items-center gap-2 px-6 py-3 font-medium border transition-transform hover:scale-105 disabled:opacity-60"
                      style={{ ...btn }}>
                      ✨ S'abonner · dès {Math.min(...((plan.tiers && plan.tiers.length ? plan.tiers.map((t) => t.price_eur) : [plan.price_eur || 5])))}€/mois
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-5 md:px-12 pb-8 md:pb-14 fade-up">
            {item.launch_type === "chapters" && (item.chapters?.length > 0) && (
              <MovixSelector
                testid="detail-chapters"
                mode={item.unit_display || "movix"}
                label={item.unit_label || "Chapitres"}
                kanji={item.kanji || "章"}
                items={item.chapters.map((c, i) => ({
                  key: c.id || i,
                  image: c.image,
                  title: c.title || `Chapitre ${i + 1}`,
                  description: c.description,
                  badge: `Ch. ${String(i + 1).padStart(2, "0")}`,
                  locked: chapterLocked(item, i),
                  music: c.has_music,
                  active: savedProgress && (savedProgress.chapter || 0) === i,
                  note: (savedProgress && (savedProgress.chapter || 0) === i) ? "▸ En cours de lecture" : "",
                  onOpen: () => openChapter(i),
                }))}
              />
            )}

            {(showEpisodes || item.launch_type === "episodes") && item.episodes?.length > 0 && (
              <MovixSelector
                testid="detail-episodes"
                mode={item.unit_display || "movix"}
                label={item.unit_label || "Épisodes"}
                kanji={item.kanji || "話"}
                items={item.episodes.map((ep, i) => ({
                  key: ep.id || i,
                  image: ep.image,
                  title: ep.title || `Épisode ${i + 1}`,
                  description: ep.description,
                  badge: `N° ${String(i + 1).padStart(2, "0")}`,
                  onOpen: () => openEpisode(i),
                }))}
              />
            )}

            {/* Bande-annonce (inline, comme la galerie) */}
            {trailerSource && (
              <div className="mt-10" data-testid="detail-trailer-section">
                <h3 className="font-display text-xl mb-3 flex items-center gap-2" style={{ color: "var(--text-primary)" }}><IoFilmOutline style={{ color: "var(--brand)" }} /> Bande-annonce</h3>
                <div className="aspect-video w-full max-w-4xl overflow-hidden border" style={{ borderColor: "var(--border-c)", borderRadius: "var(--radius-base)", background: "#000", boxShadow: "var(--shadow-1)" }}>
                  {trailerSource.type === "video"
                    ? <video data-testid="trailer-video" src={trailerSource.src} controls playsInline className="w-full h-full" />
                    : <iframe data-testid="trailer-iframe" src={trailerSource.src} title="Bande-annonce" className="w-full h-full" frameBorder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />}
                </div>
              </div>
            )}

            {/* Gallery */}
            {item.gallery?.length > 0 && (
              <div className="mt-10" data-testid="detail-gallery">
                <h3 className="font-display text-xl mb-3" style={{ color: "var(--text-primary)" }}>Galerie</h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                  {item.gallery.map((g, i) => (
                    <button key={i} onClick={() => { sfx("nav"); setLightbox(g); }} data-testid={`gallery-img-${i}`}
                      className="aspect-square overflow-hidden border transition-transform hover:scale-[1.03]" style={{ borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }}>
                      <img src={g} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Embeds / réseaux */}
            {item.embeds?.length > 0 && (
              <div className="mt-10" data-testid="detail-embeds">
                <h3 className="font-display text-xl mb-3" style={{ color: "var(--text-primary)" }}>Sur les réseaux</h3>
                <div className="space-y-4">
                  {item.embeds.map((em, i) => {
                    const yt = em.platform === "youtube" ? ytEmbed(em.url) : null;
                    if (yt) return <EmbedYT key={i} i={i} src={yt} url={em.url} label={em.label} />;
                    return (
                      <a key={i} href={em.url} target="_blank" rel="noopener noreferrer" onClick={() => sfx("nav")} data-testid={`embed-${i}`}
                        className="flex items-center gap-2 px-4 py-3 border font-medium" style={{ ...btn, background: "var(--bg-secondary)" }}>
                        {em.platform === "youtube" ? <IoLogoYoutube size={18} style={{ color: "var(--brand)" }} /> : <IoOpenOutline size={18} style={{ color: "var(--brand)" }} />}
                        {em.label || (em.platform === "wattpad" ? "Lire sur Wattpad" : em.platform === "youtube" ? "Voir sur YouTube" : "Ouvrir le lien")}
                      </a>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Intentions de l'auteur */}
            {item.intention_enabled && (item.intention_text || item.intention_images?.length > 0 || item.intention_file_id) && (
              <div className="mt-10" data-testid="detail-intention">
                <h3 className="font-display text-xl mb-3 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                  <IoSparklesOutline style={{ color: "var(--brand)" }} /> {item.intention_title || "Intentions de l'auteur"}
                </h3>
                <div className="grid lg:grid-cols-2 gap-6 lg:gap-10 items-start">
                  {item.intention_text && (
                    <div className="space-y-3 leading-relaxed text-base md:text-lg" style={{ color: "rgba(255,255,255,0.78)" }} data-testid="detail-intention-text">
                      {item.intention_text.split("\n").filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
                    </div>
                  )}
                  {item.intention_images?.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {item.intention_images.map((g, i) => (
                        <button key={i} onClick={() => { sfx("nav"); setLightbox(g); }} data-testid={`intention-img-${i}`}
                          className="aspect-square overflow-hidden border transition-transform hover:scale-[1.03]" style={{ borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }}>
                          <img src={g} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {item.intention_file_id && (
                  <a href={assetDownloadUrl(item.intention_file_id)} target="_blank" rel="noopener noreferrer" onClick={() => sfx("select")} data-testid="detail-intention-download"
                    className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 font-semibold transition-transform hover:scale-105"
                    style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}>
                    <IoDownloadOutline size={18} /> Télécharger le dossier{item.intention_file_name ? ` · ${item.intention_file_name}` : ""}
                  </a>
                )}
              </div>
            )}

            <CreationJournal creationId={item.id} />

            <FicheSupport membershipActive={membershipActive} />

            <CommentsSection
              creationId={item.id}
              units={item.launch_type === "chapters" ? (item.chapters || []) : (item.episodes || [])}
              term={item.launch_type === "chapters" ? "Chapitre" : "Épisode"}
            />

            {recommendations.length > 0 && (
              <div className="mt-14" data-testid="recommendations">
                <h3 className="font-display text-xl mb-1" style={{ color: "var(--text-primary)" }}>Recommandations</h3>
                <p className="text-sm mb-4" style={{ color: "rgba(255,255,255,0.65)" }}>D'autres créations qui pourraient te plaire ✨</p>
                <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
                  {recommendations.map((r) => {
                    const rimg = r.has_poster || (r.poster && r.poster.length > 4);
                    return (
                      <button key={r.id} data-testid={`reco-${r.id}`} onClick={() => { window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: r.id } })); }}
                        className="flex-shrink-0 w-28 sm:w-32 text-left transition-transform hover:scale-105">
                        <div className="w-full aspect-[2/3] overflow-hidden border relative" style={{ borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }}>
                          {rimg ? <img src={r.poster && r.poster.length > 4 ? r.poster : posterUrl(r.id, r.updated_at, 360)} alt={r.title} loading="lazy" className="w-full h-full object-cover" /> : (
                            <div className="absolute inset-0 flex items-center justify-center" style={{ background: "linear-gradient(160deg, var(--bg-secondary), var(--bg-primary))" }}>
                              <span className="font-display text-4xl" style={{ color: "var(--brand)" }}>{r.kanji || r.title[0]}</span>
                            </div>
                          )}
                        </div>
                        <p className="text-xs mt-1.5 line-clamp-2" style={{ color: "var(--text-secondary)" }}>{r.title}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="mt-14 pt-6 border-t text-xs leading-relaxed text-center" style={{ borderColor: "var(--border-c)", color: "var(--text-secondary)" }} data-testid="fiche-copyright">
              {siteSettings?.copyright_notice || "© Stationexus — Toutes les créations sont protégées par le droit d'auteur. Toute reproduction ou diffusion sans autorisation est interdite. Merci de respecter le travail de l'artiste. 💛"}
            </p>
          </div>
      </div>

      {overlays}
    </div>
  );
}
