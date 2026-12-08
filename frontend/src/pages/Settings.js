import { DEFAULT_FAVICON, FAVICONS, faviconPng } from "@/lib/favicons";
import { LAUNCH_SOUNDS, LAUNCH_FORMATS, getLaunchSound, setStationLaunchSounds, playLaunch, useLaunchSync } from "@/lib/launchSound";
import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import { MyData, ReportsAdmin, LegalInfoAdmin } from "@/components/PrivacyTools";
import Dialogue from "@/components/equipe/Dialogue";
import { SAYURI_PUBLIC } from "@/data/equipe/sayuri";
import { RULE_EQUIPE } from "@/data/equipe";
import { useNavigate, useLocation } from "react-router-dom";
import { demanderEntree } from "@/lib/entree";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IoArrowBack, IoCheckmarkCircle, IoAddOutline, IoTrashOutline, IoCloudUploadOutline, IoCodeSlashOutline, IoPlay, IoDownloadOutline, IoVolumeMute, IoVolumeHigh, IoStar, IoStarOutline, IoShuffle, IoArrowUp, IoArrowDown, IoImageOutline, IoColorPaletteOutline, IoMusicalNotes, IoPersonOutline, IoShieldHalfOutline , IoDocumentTextOutline } from "react-icons/io5";
import { toast } from "sonner";
import { useThemeList, baseOf as baseOfTheme, themeDef } from "@/lib/themeStore";
import { decorOf } from "@/lib/decors";
import { UI_SCALES } from "@/lib/uiScale";
import { getCover, setCover, fileToCover, registerAmbiences } from "@/lib/covers";
import { SOUND_PACKS, packForTheme, playUiSound } from "@/lib/sound";
import { INTROS } from "@/lib/intro";
import { DEFAULT_WELCOME_MESSAGES } from "@/lib/social";
import { useAmbient, setAmbientVol, setAmbientMuted } from "@/lib/ambient";
import BootIntro from "@/components/BootIntro";
import MobileMenu from "@/components/MobileMenu";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { CB_PAGES, CB_PAGE_LABELS, CB_DEFAULT_TIPS, CB_TARGETS, normalizeTip } from "@/components/CosmicBunny";
import {
  listAmbiences, createAmbience, updateAmbience, uploadAmbienceAudio, deleteAmbience, ambienceUrl,
  listCategories, createCategory, updateCategory, deleteCategory,
  listSubscribers, deleteSubscriber, getSettings, updateSettings, api, API,
  uploadIntroVideo, deleteIntroVideo,
  listAnnouncements, createAnnouncement, deleteAnnouncement, listCreations, emailStatus,
  getLibrary, getMembershipPlan, pushTest, downloadBackup, posterUrl } from "@/lib/api";
import { SpineDialog } from "@/components/atelier/AlexCore";
import { kindOfCreation } from "@/lib/jaquette";
import { CREDITS } from "@/data/credits";
import AlbumBrowser from "@/components/AlbumBrowser";
import { IoArrowForward } from "react-icons/io5";
import { pushSupported, getPermission, getNotifPref, getSoundPref, setSoundPref, enablePush, updatePref, disablePush, isSubscribed } from "@/lib/push";
import { IoPhonePortraitOutline, IoSaveOutline, IoSparkles, IoMoonOutline, IoSunnyOutline } from "react-icons/io5";
import Celebration from "@/components/Celebration";
import { StartupSetting } from "@/components/Startup";
import LiveUpdates from "@/components/LiveUpdates";
import DevLogView from "@/components/atelier/DevLogView";
import { useAtelier } from "@/lib/atelier";
import { TOUR_STEPS } from "@/lib/tourSteps";
import "@/components/editor.css";
import { EXPERIENCES, useExperience, setExperience, worldAmbientAuto, setWorldAmbientAuto } from "@/lib/experience";
const ThemeStudio = lazy(() => import("@/components/ThemeStudio"));

const fs = { background: "var(--bg-primary)", color: "var(--text-primary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" };
const Section = ({ title, extra, children }) => (
  <section className="mb-12">
    <h2 className="font-display text-2xl mb-4 flex items-baseline gap-2" style={{ color: "var(--text-primary)" }}>{title}{extra && <span className="text-base" style={{ color: "var(--text-secondary)" }}>{extra}</span>}</h2>
    {children}
  </section>
);

// Séparateur de catégorie — façon artefact ( // APPARENCE  // MUSIQUE … )
const AMBIENCE_ICONS = ["🎵","🌙","🌧️","🔥","🌊","🍃","🎐","🏯","⛩️","🌸","❄️","☕","📖","🕯️","🌌","🎹","🐉","🦊","💮","🎏","🌿","⚡","🫧","🪷"];

const PLAY_MODES = [["loop", "En boucle", "une seule piste répétée"], ["sequence", "Jukebox à la suite", "toutes les pistes dans l'ordre, puis on recommence"], ["shuffle", "Jukebox aléatoire", "toutes les pistes au hasard, sans répétition avant la fin du tour"]];

function PlayModePicker({ settings, onSaved }) {
  const { isAdmin, playMode, setPlayMode, sfx } = useApp();
  const setDefault = async (m) => { await updateSettings({ ...settings, default_play_mode: m }); toast.success("Mode par défaut des visiteurs enregistré"); onSaved(); };
  return (
    <div className="mb-5" data-testid="play-mode-picker">
      <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--text-secondary)" }}>Mode de lecture</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {PLAY_MODES.map(([k, l, d]) => (
          <div key={k} className="p-3 border" style={{ ...fs, background: "var(--bg-secondary)", outline: playMode === k ? "2px solid var(--brand)" : "none" }}>
            <button data-testid={`play-mode-${k}`} onClick={() => { sfx("select"); setPlayMode(k); }} className="text-left w-full">
              <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{l}</p>
              <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>{d}</p>
            </button>
            {isAdmin && settings && (
              <button data-testid={`play-mode-default-${k}`} onClick={() => setDefault(k)} className="mt-2 flex items-center gap-1 text-[11px]" style={{ color: (settings.default_play_mode || "loop") === k ? "var(--brand)" : "var(--text-secondary)" }}>
                {(settings.default_play_mode || "loop") === k ? <IoStar size={11} /> : <IoStarOutline size={11} />} {(settings.default_play_mode || "loop") === k ? "Défaut des visiteurs" : "Définir par défaut"}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Les crédits, rangés là où l'on profite du travail des artistes (Son ou Apparence), avec un lien vers leur page
// Les thèmes en accordéon : des bandeaux nets taillés dans leur décor, nom dans leur police.
// Téléphone : bandeaux empilés, on touche pour ouvrir, on retouche (ou « Choisir ») pour l'appliquer.
// Ordinateur : rangées de panneaux côte à côte qui s'ouvrent au survol.
const FINE = typeof window !== "undefined" && window.matchMedia?.("(pointer:fine)").matches;
function themeLook(t) {
  const d = themeDef(t.key) || {};
  const c = d.colors || {}; const [bg, brand, b2] = [c.bg || t.swatch?.[0], c.brand || t.swatch?.[1], c.brand2 || t.swatch?.[2]];
  const b = d.bg || {}; const dec = b.type === "compose" ? decorOf(b.layers?.decor) : null;
  const img = dec?.full || (b.type === "image" && b.url) || "";
  const grad = b.type === "gradient" && b.g?.length ? `linear-gradient(${b.angle ?? 160}deg, ${b.g.join(",")})` : `radial-gradient(ellipse at 30% 20%, ${b2 || brand}66, transparent 60%), linear-gradient(160deg, ${bg}, ${brand}99)`;
  const font = d.font_display ? `"${d.font_display}", var(--font-display)` : "var(--font-display)";
  return { img, grad, bg, brand, c, font };
}
// Quatre familles au plus : la nature en pixel, la ville et les néons, les tableaux, et les thèmes à toi
// Quatre familles au plus. L'admin range chaque thème où il veut (réglage commun à tous les visiteurs) ; sinon un rangement par défaut.
const THEME_FAMS = [["nature", "Ciel & nature"], ["ville", "Ville & néons"], ["espace", "Espace"], ["tableaux", "Tableaux"]];
const FAM_OF = { "os-stx-creme": "ville", "os-stx-bleu": "ville", "os-stx-anthracite": "ville", "os-seance": "ville", "os-tokyo": "ville", "os-labo": "ville", "os-holo": "ville", "os-retro": "ville", "os-cosmos": "espace", "os-orbite": "espace", "os-royaume": "nature" };
function themeFam(k, over = {}) {
  if (over[k] && THEME_FAMS.some(([f]) => f === over[k])) return over[k];
  if (FAM_OF[k]) return FAM_OF[k];
  const b = themeDef(k)?.bg; const dec = b?.type === "compose" ? decorOf(b.layers?.decor) : null;
  if (dec?.fam === "tableaux") return "tableaux";
  if (dec?.fam === "ville") return "ville";
  if (b?.type === "scene" || /cosmos|espace|space|star|galax/i.test(b?.layers?.decor || "")) return "espace";
  return "nature";
}
function ThemeAccordion({ themes, theme, isAdmin, defTheme, hasard, onPick, onDefault, onHasard, fams = {}, onFam }) {
  const [open, setOpen] = useState(theme);
  // le thème actif est ouvert et amené à l'écran dans sa rangée
  useEffect(() => { document.querySelectorAll(".tha-row .tha-p.op").forEach((el) => { el.parentElement.scrollLeft = Math.max(0, el.offsetLeft - el.parentElement.offsetLeft - 8); }); }, []);
  // Une rangée par famille (4 au plus), qu'on fait glisser au doigt ; dans chaque rangée, l'accordéon s'ouvre sur un thème
  const rows = THEME_FAMS.map(([k, label]) => ({ k, label, list: themes.filter((t) => themeFam(t.key, fams) === k) })).filter((r) => r.list.length);
  return (
    <div className="tha h" data-testid="theme-grid">
      {rows.map(({ k: fk, label, list: row }) => (
        <section key={fk} className="tha-fam" data-testid={`theme-fam-${fk}`}>
        <h4 className="tha-fh"><span>{label}</span><small>{row.length}</small></h4>
        <div className="tha-row">{row.map((t) => {
          const L = themeLook(t); const active = theme === t.key; const op = open === t.key || (!row.some((x) => x.key === open) && row[0].key === t.key);
          return (
            <div key={t.key} role="button" tabIndex={0} className={"tha-p" + (op ? " op" : "") + (active ? " act" : "")} data-testid={`theme-${t.key}`}
              style={{ "--tb": L.brand, background: L.grad, backgroundColor: L.bg }}
              onMouseEnter={FINE ? () => setOpen(t.key) : undefined}
              onClick={() => { if (op || FINE) onPick(t.key, t.name); else setOpen(t.key); }}
              onKeyDown={(e) => { if (e.key === "Enter") onPick(t.key, t.name); }}>
              {L.img && <img className="tha-img" src={L.img} alt="" loading="lazy" decoding="async" />}
              <span className="tha-sh" aria-hidden="true" />
              <span className="tha-kj" aria-hidden="true">{t.kanji}</span>
              <span className="tha-nm" style={{ fontFamily: L.font }}>{t.name}</span>
              <span className="tha-in">
                <span className="tha-ui" aria-hidden="true"><span className="tha-panel" style={{ background: L.c.bg2 || L.bg, borderColor: L.c.border || "rgba(255,255,255,.15)" }}><i style={{ background: L.brand }} /><i style={{ background: L.c.text2 || "#999" }} /></span></span>
                <b style={{ fontFamily: L.font }}>{t.name}</b>
                <small>{t.tagline}</small>
                <span className="tha-act">
                  {active ? <span className="tha-on"><IoCheckmarkCircle /> Thème actif</span>
                    : <button type="button" className="tha-go" style={{ background: L.brand, color: L.bg }} onClick={(e) => { e.stopPropagation(); onPick(t.key, t.name); }} data-testid={`theme-pick-${t.key}`}>Choisir</button>}
                  {defTheme === t.key && <span className="tha-def">défaut</span>}
                </span>
                {isAdmin && onFam && <label className="tha-fam-sel" onClick={(e) => e.stopPropagation()}><small>Famille</small>
                  <select value={themeFam(t.key, fams)} onChange={(e) => onFam(t.key, e.target.value)} data-testid={`theme-fam-sel-${t.key}`}>{THEME_FAMS.map(([fk, fl]) => <option key={fk} value={fk}>{fl}</option>)}</select></label>}
              </span>
              {isAdmin && <span className="tha-chips">
                <span role="button" className={"th-chip" + (hasard.includes(t.key) ? " on" : "")} data-testid={`theme-hasard-${t.key}`} title={hasard.includes(t.key) ? "Retirer du tirage au hasard" : "Ajouter au tirage au hasard"} onClick={(e) => { e.stopPropagation(); onHasard(t.key); }}><IoShuffle size={15} /></span>
                <span role="button" className={"th-chip" + (defTheme === t.key ? " on" : "")} data-testid={`theme-default-${t.key}`} title="Définir par défaut" onClick={(e) => { e.stopPropagation(); onDefault(t.key); }} style={{ color: defTheme === t.key ? "#ffd35c" : "#fff" }}>{defTheme === t.key ? <IoStar size={15} /> : <IoStarOutline size={15} />}</span>
              </span>}
            </div>);
        })}</div>
        </section>
      ))}
    </div>
  );
}

function CreditList({ cat, testid }) {
  return (
    <div className="grid gap-2" data-testid={testid}>
      {CREDITS.filter((c) => (c.cat === "arcade" ? "apparence" : c.cat || "apparence") === cat).map((c) => (
        <div key={c.what} className="p-3 border" style={{ ...fs, background: "var(--bg-secondary)" }}>
          <div className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "var(--brand)" }}>{c.what}</div>
          <div className="font-semibold" style={{ color: "var(--text-primary)" }}>{c.by}</div>
          <div className="text-sm" style={{ color: "var(--text-secondary)" }}>{c.pack} · {c.license}{c.note ? ` · ${c.note}` : ""}</div>
          {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-xs underline" style={{ color: "var(--text-secondary)" }}>{c.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</a>}
        </div>
      ))}
    </div>
  );
}

function AmbienceManager() {
  const { isAdmin, ambienceId, selectAmbience, sfx } = useApp();
  const { data: list = [], refetch } = useQuery({ queryKey: ["ambiences"], queryFn: listAmbiences });
  registerAmbiences(list);
  const { data: settings, refetch: refetchSettings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [title, setTitle] = useState(""); const [emoji, setEmoji] = useState("🎵");
  const defaultId = settings?.default_ambience_id || "";

  const setDefault = async (id) => {
    await updateSettings({ ...settings, default_ambience_id: id });
    toast.success(id ? "Ambiance par défaut définie" : "Aucune ambiance par défaut");
    refetchSettings();
  };

  const add = async () => {
    if (!title.trim()) return toast.error("Titre requis");
    const a = await createAmbience({ title: title.trim(), emoji: emoji || "🎵", order: list.length });
    if (newCover && a?.id) await setCover(a.id, newCover).catch(() => toast.error("Couverture non enregistrée"));
    toast.success("Ambiance créée — ajoute un fichier audio"); setTitle(""); setEmoji("🎵"); setNewCover(""); refetch();
    return a;
  };
  const upload = async (id, file) => { if (!file) return; try { await uploadAmbienceAudio(id, file); toast.success("Audio ajouté"); refetch(); } catch { toast.error("Fichier trop lourd (max 12 Mo) ?"); } };
  const del = async (id) => { await deleteAmbience(id); if (ambienceId === id) selectAmbience(""); refetch(); };
  const [, setCovTick] = useState(0);
  useEffect(() => { const h = () => setCovTick((t) => t + 1); window.addEventListener("sx-covers", h); return () => window.removeEventListener("sx-covers", h); }, []);
  const onCover = async (id, file) => { if (!file) return; try { const d = await fileToCover(file); await setCover(id, d); toast.success("Couverture enregistrée sur tous tes appareils ✓"); refetch(); } catch { toast.error("Image invalide ou envoi impossible"); } };
  const [newCover, setNewCover] = useState("");
  const onNewCover = async (file) => { if (!file) return; try { setNewCover(await fileToCover(file)); } catch { toast.error("Image invalide"); } };

  return (
    <div>
      <PlayModePicker settings={settings} onSaved={refetchSettings} />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4" data-testid="ambience-list">
        <button onClick={() => { sfx("nav"); selectAmbience(""); }} data-testid="ambience-none"
          className="p-4 border text-left" style={{ ...fs, background: "var(--bg-secondary)", outline: !ambienceId ? "2px solid var(--brand)" : "none" }}>
          <div className="text-2xl mb-1">🔇</div><p className="text-sm" style={{ color: "var(--text-primary)" }}>Aucune</p>
        </button>
        {list.map((a) => (
          <div key={a.id} data-testid={`ambience-${a.id}`} className="p-4 border relative" style={{ ...fs, background: "var(--bg-secondary)", outline: ambienceId === a.id ? "2px solid var(--brand)" : "none" }}>
            {defaultId === a.id && (
              <span className="absolute top-2 right-2 flex items-center gap-1 text-[9px] uppercase tracking-widest px-1.5 py-0.5" style={{ background: "var(--brand)", color: "var(--bg-primary)" }} data-testid={`ambience-default-badge-${a.id}`}><IoStar size={10} /> Défaut</span>
            )}
            <button onClick={() => { sfx("select"); selectAmbience(a.id); }} className="text-left w-full">
              <div className="mb-2 w-full aspect-square overflow-hidden flex items-center justify-center" style={{ borderRadius: "10px", background: "var(--bg-primary)", border: "1px solid var(--border-c)" }}>
                {getCover(a.id)
                  ? <img src={getCover(a.id)} alt="" className="w-full h-full object-cover" />
                  : <span className="text-3xl">{a.emoji}</span>}
              </div>
              <p className="text-sm truncate" style={{ color: "var(--text-primary)" }}>{a.title}</p>
            </button>
            <div className="flex items-center gap-3 mt-2">
              <a href={ambienceUrl(a.id)} target="_blank" rel="noreferrer" className="text-xs" style={{ color: "var(--text-secondary)" }} title="Écouter"><IoPlay /></a>
              {isAdmin && (
                <>
                  <button onClick={() => setDefault(defaultId === a.id ? "" : a.id)} className="text-xs" style={{ color: defaultId === a.id ? "var(--brand)" : "var(--text-secondary)" }} title="Définir par défaut" data-testid={`ambience-default-${a.id}`}>
                    {defaultId === a.id ? <IoStar /> : <IoStarOutline />}
                  </button>
                  <label className="text-xs cursor-pointer" style={{ color: "var(--brand)" }} title="Uploader l'audio">
                    <IoCloudUploadOutline /><input type="file" accept="audio/*" hidden onChange={(e) => upload(a.id, e.target.files?.[0])} />
                  </label>
                  <label className="text-xs cursor-pointer" style={{ color: getCover(a.id) ? "var(--brand)" : "var(--text-secondary)" }} title="Image de couverture" data-testid={`ambience-cover-${a.id}`}>
                    <IoImageOutline /><input type="file" accept="image/*" hidden onChange={(e) => onCover(a.id, e.target.files?.[0])} />
                  </label>
                  {getCover(a.id) && (
                    <button onClick={async () => { try { await setCover(a.id, ""); toast.success("Couverture retirée"); refetch(); } catch { toast.error("Impossible de retirer la couverture"); } }} className="text-xs" style={{ color: "var(--text-secondary)" }} title="Retirer la couverture">✕</button>
                  )}
                  <button onClick={() => del(a.id)} className="text-xs" style={{ color: "var(--brand)" }} title="Supprimer la piste"><IoTrashOutline /></button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      {isAdmin && (
        <div className="border p-3" style={{ ...fs, background: "var(--bg-secondary)" }} data-testid="ambience-add">
          <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--text-secondary)" }}>Nouvelle piste — couverture + icône</p>
          <div className="flex items-start gap-3 mb-3">
            {/* Couverture de la nouvelle piste */}
            <label className="cursor-pointer flex-shrink-0 w-16 h-16 overflow-hidden flex flex-col items-center justify-center text-center" style={{ borderRadius: "10px", background: "var(--bg-primary)", border: "1px dashed var(--border-c)" }} title="Image de couverture" data-testid="ambience-new-cover">
              {newCover
                ? <img src={newCover} alt="" className="w-full h-full object-cover" />
                : <><IoImageOutline style={{ color: "var(--text-secondary)" }} /><span className="text-[9px] mt-0.5" style={{ color: "var(--text-secondary)" }}>Image</span></>}
              <input type="file" accept="image/*" hidden onChange={(e) => onNewCover(e.target.files?.[0])} />
            </label>
            <div className="flex flex-wrap gap-1.5 flex-1">
              {AMBIENCE_ICONS.map((ic) => (
                <button key={ic} data-testid={`ambience-icon-${ic}`} onClick={() => setEmoji(ic)}
                  className="w-9 h-9 flex items-center justify-center text-lg border" style={{ borderColor: "var(--border-c)", borderRadius: "var(--radius-base)", outline: emoji === ic ? "2px solid var(--brand)" : "none", background: "var(--bg-primary)" }}>
                  {ic}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <div className="w-11 flex items-center justify-center text-xl border overflow-hidden" style={{ borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }}>{newCover ? <img src={newCover} alt="" className="w-full h-full object-cover" /> : emoji}</div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre de la piste" className="flex-1 px-3 py-2 border outline-none" style={fs} data-testid="ambience-title-input" />
            <button onClick={add} className="px-4 py-2 font-semibold flex items-center gap-1" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }} data-testid="ambience-add-btn"><IoAddOutline /> Ajouter</button>
          </div>
          <p className="text-[11px] mt-2" style={{ color: "var(--text-secondary)" }}>La couverture s'affiche dans le lecteur. Stockée sur cet appareil pour l'instant — visible par tous une fois l'image gérée côté serveur.</p>
        </div>
      )}
    </div>
  );
}

function CategoryManager() {
  const { data: list = [], refetch } = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const [label, setLabel] = useState(""); const [kanji, setKanji] = useState("");

  const add = async () => { if (!label.trim()) return toast.error("Nom requis"); await createCategory({ label: label.trim(), kanji, order: list.length + 1 }); toast.success("Catégorie créée"); setLabel(""); setKanji(""); refetch(); };
  const save = async (c, patch) => { await updateCategory(c.id, { label: patch.label ?? c.label, kanji: patch.kanji ?? c.kanji, order: patch.order ?? c.order }); refetch(); };
  const del = async (c) => { if (!window.confirm(`Supprimer la catégorie « ${c.label} » ? Les créations resteront mais sans catégorie visible.`)) return; await deleteCategory(c.id); refetch(); };
  // échange avec la voisine puis renumérote 1..n pour un ordre toujours net
  const move = async (c, dir) => {
    const arr = [...list]; const i = arr.findIndex((x) => x.id === c.id); const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    await Promise.all(arr.map((x, k) => (x.order !== k + 1 ? updateCategory(x.id, { label: x.label, kanji: x.kanji, order: k + 1 }) : null)));
    refetch();
  };

  return (
    <div data-testid="category-manager">
      <div className="space-y-2 mb-4">
        {list.map((c) => (
          <div key={c.id} data-testid={`cat-row-${c.key}`} className="flex items-center gap-2 p-2 border" style={{ ...fs, background: "var(--bg-secondary)" }}>
            <input defaultValue={c.kanji} onBlur={(e) => e.target.value !== c.kanji && save(c, { kanji: e.target.value })} className="w-14 px-2 py-1.5 border outline-none text-center" style={fs} />
            <input defaultValue={c.label} onBlur={(e) => e.target.value !== c.label && save(c, { label: e.target.value })} className="flex-1 px-2 py-1.5 border outline-none" style={fs} />
            <button data-testid={`cat-up-${c.key}`} onClick={() => move(c, -1)} className="px-2" style={{ color: "var(--text-secondary)" }}>↑</button>
            <button data-testid={`cat-down-${c.key}`} onClick={() => move(c, 1)} className="px-2" style={{ color: "var(--text-secondary)" }}>↓</button>
            <button onClick={() => del(c)} className="px-2" style={{ color: "var(--brand)" }}><IoTrashOutline /></button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input value={kanji} onChange={(e) => setKanji(e.target.value)} placeholder="漢" className="w-14 px-2 py-2 border outline-none text-center" style={fs} data-testid="cat-new-kanji" />
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Nouvelle catégorie" className="flex-1 px-3 py-2 border outline-none" style={fs} data-testid="cat-new-label" />
        <button onClick={add} className="px-4 py-2 font-semibold flex items-center gap-1" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }} data-testid="cat-add-btn"><IoAddOutline /> Ajouter</button>
      </div>
    </div>
  );
}

function SubscribersManager() {
  const { data: list = [], refetch } = useQuery({ queryKey: ["subscribers"], queryFn: listSubscribers });
  const exportCsv = () => {
    const csv = "email,date\n" + list.map((s) => `${s.email},${s.created_at}`).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "abonnes.csv"; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <div data-testid="subscribers-manager">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{list.length} abonné(s)</p>
        <button onClick={exportCsv} className="flex items-center gap-1.5 px-3 py-1.5 border text-xs" style={fs}><IoDownloadOutline /> Exporter CSV</button>
      </div>
      <div className="space-y-1 max-h-48 overflow-y-auto">
        {list.map((s) => (
          <div key={s.id} className="flex items-center justify-between p-2 border text-sm" style={{ ...fs, background: "var(--bg-secondary)" }}>
            <span style={{ color: "var(--text-primary)" }}>{s.email}</span>
            <button onClick={async () => { await deleteSubscriber(s.id); refetch(); }} style={{ color: "var(--brand)" }}><IoTrashOutline size={14} /></button>
          </div>
        ))}
        {list.length === 0 && <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Aucun abonné pour l'instant.</p>}
      </div>
    </div>
  );
}

/* Entrée de la Station : la matérialisation jouée quand on entre chez toi depuis le Marketplace.
   (Les splashs de Bunny, eux, accueillent à l'entrée de Station Nexus.) */
function MaterializeManager() {
  const { data: settings, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const cur = settings?.materialize || "futur";
  const choose = async (v) => { await updateSettings({ ...settings, materialize: v }); toast.success("Entrée de la Station mise à jour"); refetch(); };
  const nav = useNavigate(); const loc = useLocation();
  // l'aperçu se joue sur la vraie Station : on part sur l'accueil et le voile se perce par-dessus
  const play = (v) => demanderEntree(nav, v, { title: settings?.name || "Ma Station", sub: "APERÇU" }, { path: loc.pathname, y: window.scrollY });
  const STY = [["futur", "Futuriste"], ["cosmos", "Cosmos"], ["sakura", "Sakura"], ["retro", "Rétro"], ["peinture", "Peinture"], ["cozy", "Cozy"], ["fantasy", "Fantasy"], ["dark", "Dark fantasy"]];
  const DESC = { futur: "Un anneau holographique s'assemble, un faisceau allume ta Station tuile par tuile. Sons Sci-fi.", cosmos: "Saut en hyperespace, étoiles filantes, un portail s'ouvre sur ta Station. Sons Crépuscule.", sakura: "Pétales de cerisier, un coup de pinceau à l'encre révèle ta Station. Sons Sirène et Bois.", retro: "Le vieux téléviseur s'allume sur ta Station. Sons Rétro.", peinture: "Une aquarelle s'étend et révèle ta Station. Sons Piano.", cozy: "Une bulle feutrée s'ouvre, des feuilles tombent. Sons Bois et Cristal, feutrés.", fantasy: "Étoiles filantes, lucioles, une fente de lumière s'ouvre. Sons Héros céleste.", dark: "Dans le noir, une flamme éclaire peu à peu ta Station. Sons Âmes." };
  return (
    <div data-testid="materialize-manager">
      <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>Ce que voient les visiteurs quand ils entrent dans ta Station depuis le Marketplace : ta vraie Station apparaît derrière l'effet. Aperçu t'emmène sur ton accueil pour le voir en vrai.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {STY.map(([k, l]) => (
          <div key={k} data-testid={`mat-${k}`} className="p-4 border" style={{ borderColor: "var(--border-c)", borderRadius: "var(--radius-base)", background: "var(--bg-secondary)", outline: cur === k ? "2px solid var(--brand)" : "none" }}>
            <span className="font-display text-lg block" style={{ color: "var(--text-primary)" }}>{l}</span>
            <p className="text-[11px] mt-1" style={{ color: "var(--text-secondary)" }}>{DESC[k]}</p>
            <div className="flex items-center gap-3 mt-3 flex-wrap">
              <button data-testid={`mat-preview-${k}`} onClick={() => play(k)} className="text-xs" style={{ color: "var(--brand)" }}><IoPlay /> Aperçu</button>
              {cur !== k ? <button data-testid={`mat-choose-${k}`} onClick={() => choose(k)} className="text-xs" style={{ color: "var(--text-secondary)" }}>Définir</button>
                : <span className="text-xs flex items-center gap-1" style={{ color: "var(--brand)" }}><IoStar size={11} /> Ton entrée</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function IntroManager() {
  const { isAdmin } = useApp();
  const { data: settings, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [off, setOff] = useState(localStorage.getItem("sx_intro_off") === "1");
  const [preview, setPreview] = useState(null);
  const curType = settings?.intro_type || "tengoku";
  const hasVideo = !!settings?.intro_has_video;
  const hidden = settings?.intro_hidden || [];
  const visibleIntros = INTROS.filter((it) => !hidden.includes(it.key));

  const toggleOff = () => { const nv = !off; setOff(nv); localStorage.setItem("sx_intro_off", nv ? "1" : "0"); };
  const chooseType = async (t) => { await updateSettings({ ...settings, intro_type: t }); toast.success("Intro par défaut mise à jour"); refetch(); };
  const hideIntro = async (key) => {
    const nh = [...new Set([...hidden, key])];
    const patch = { ...settings, intro_hidden: nh };
    if (curType === key) patch.intro_type = INTROS.find((i) => !nh.includes(i.key))?.key || "tengoku";
    await updateSettings(patch); toast.success("Écran de démarrage supprimé"); refetch();
  };
  const restoreAll = async () => { await updateSettings({ ...settings, intro_hidden: [] }); toast.success("Écrans réaffichés"); refetch(); };
  const upload = async (file) => {
    if (!file) return;
    try { await uploadIntroVideo(file); toast.success("Vidéo d'intro importée"); refetch(); }
    catch { toast.error("Vidéo trop lourde (max 10 Mo) ?"); }
  };
  const delVideo = async () => {
    await deleteIntroVideo();
    if (curType === "video") await updateSettings({ ...settings, intro_type: "tengoku", intro_has_video: false });
    toast.success("Vidéo supprimée"); refetch();
  };

  return (
    <div data-testid="intro-manager">
      {isAdmin && (
        <div className="mb-5">
          <p className="text-sm mb-2" style={{ color: "var(--text-primary)" }}>Au démarrage de l'app, ouvrir (sur cet appareil) :</p>
          <StartupSetting />
        </div>
      )}
      <label className="flex items-center gap-2 text-sm cursor-pointer mb-4" style={{ color: "var(--text-primary)" }}>
        <input type="checkbox" data-testid="intro-enabled" checked={!off} onChange={toggleOff} /> Afficher l'écran de démarrage (une fois par session)
      </label>

      {/* Random mode */}
      <div data-testid="intro-random" className="p-4 border mb-3 flex items-center justify-between gap-3 flex-wrap"
        style={{ ...fs, background: "var(--bg-secondary)", outline: curType === "random" ? "2px solid var(--brand)" : "none" }}>
        <div className="flex items-center gap-3">
          <span className="text-2xl">🎲</span>
          <div>
            <span className="font-display text-lg block" style={{ color: "var(--text-primary)" }}>Aléatoire</span>
            <span className="text-[11px]" style={{ color: "var(--text-secondary)" }}>Un écran de démarrage différent à chaque session</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin && curType !== "random" && <button data-testid="intro-choose-random" onClick={() => chooseType("random")} className="text-xs px-3 py-1.5 border" style={{ color: "var(--text-primary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }}>Définir par défaut</button>}
          {curType === "random" && <span className="text-xs flex items-center gap-1" style={{ color: "var(--brand)" }}><IoStar size={11} /> Par défaut</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {visibleIntros.map((it) => (
          <div key={it.key} data-testid={`intro-${it.key}`} className="p-4 border" style={{ ...fs, background: "var(--bg-secondary)", outline: curType === it.key ? "2px solid var(--brand)" : "none" }}>
            <div className="flex items-baseline justify-between">
              <span className="font-display text-lg" style={{ color: "var(--text-primary)" }}>{it.label}</span>
              <span className="font-display" style={{ color: "var(--brand)" }}>{it.kanji}</span>
            </div>
            <p className="text-[11px] mt-1" style={{ color: "var(--text-secondary)" }}>{it.tagline}</p>
            <div className="flex items-center gap-3 mt-3 flex-wrap">
              <button data-testid={`intro-preview-${it.key}`} onClick={() => setPreview({ type: it.key, hasVideo: false })} className="text-xs" style={{ color: "var(--brand)" }}><IoPlay /> Aperçu</button>
              {isAdmin && curType !== it.key && <button data-testid={`intro-choose-${it.key}`} onClick={() => chooseType(it.key)} className="text-xs" style={{ color: "var(--text-secondary)" }}>Définir</button>}
              {curType === it.key && <span className="text-xs flex items-center gap-1" style={{ color: "var(--brand)" }}><IoStar size={11} /> Par défaut</span>}
              {isAdmin && <button data-testid={`intro-delete-${it.key}`} onClick={() => hideIntro(it.key)} className="text-xs ml-auto" style={{ color: "var(--brand)" }} title="Supprimer cet écran"><IoTrashOutline /></button>}
            </div>
          </div>
        ))}

        {/* video card */}
        <div className="p-4 border" style={{ ...fs, background: "var(--bg-secondary)", outline: curType === "video" ? "2px solid var(--brand)" : "none" }} data-testid="intro-video-card">
          <div className="flex items-baseline justify-between">
            <span className="font-display text-lg" style={{ color: "var(--text-primary)" }}>Ma vidéo</span>
            <span className="font-display" style={{ color: "var(--brand)" }}>🎬</span>
          </div>
          <p className="text-[11px] mt-1" style={{ color: "var(--text-secondary)" }}>{hasVideo ? "Vidéo importée" : "Aucune vidéo (max 10 Mo)"}</p>
          <div className="flex items-center gap-3 mt-3 flex-wrap">
            {hasVideo && <button onClick={() => setPreview({ type: "video", hasVideo: true })} className="text-xs" style={{ color: "var(--brand)" }} data-testid="intro-preview-video"><IoPlay /> Aperçu</button>}
            {isAdmin && (
              <>
                <label className="text-xs cursor-pointer" style={{ color: "var(--brand)" }} data-testid="intro-video-upload">
                  <IoCloudUploadOutline /> {hasVideo ? "Remplacer" : "Importer"}
                  <input type="file" accept="video/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
                </label>
                {hasVideo && curType !== "video" && <button onClick={() => chooseType("video")} className="text-xs" style={{ color: "var(--text-secondary)" }} data-testid="intro-choose-video">Définir</button>}
                {hasVideo && <button onClick={delVideo} className="text-xs" style={{ color: "var(--brand)" }}><IoTrashOutline /></button>}
              </>
            )}
          </div>
        </div>
      </div>

      {isAdmin && hidden.length > 0 && (
        <button data-testid="intro-restore-all" onClick={restoreAll} className="mt-3 text-xs underline" style={{ color: "var(--text-secondary)" }}>Réafficher les écrans supprimés ({hidden.length})</button>
      )}

      {preview && <BootIntro type={preview.type} hasVideo={preview.hasVideo} onDone={() => setPreview(null)} />}
    </div>
  );
}

function WelcomeMessagesManager() {
  const { data: settings, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [draft, setDraft] = useState(null);
  // déjà remplis avec les messages par défaut du lapin : il suffit de les retoucher
  const base = (draft ?? (settings?.welcome_messages?.length ? settings.welcome_messages : DEFAULT_WELCOME_MESSAGES)).slice(0, 5);
  while (base.length < 5) base.push("");
  const update = (i, v) => setDraft(base.map((m, x) => (x === i ? v : m)));
  const save = async () => {
    const clean = base.map((m) => m.trim()).filter(Boolean);
    if (!clean.length) return toast.error("Ajoute au moins un message");
    await updateSettings({ ...settings, welcome_messages: clean });
    toast.success("Messages de bienvenue enregistrés"); refetch(); setDraft(null);
  };
  return (
    <div data-testid="welcome-messages-manager">
      <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>Cosmic Bunny (le lapin guide, en bas à gauche) dit l'un de ces messages au hasard dans sa bulle, juste après l'écran d'entrée. Utilise <span style={{ color: "var(--brand)" }}>{"{name}"}</span> pour le prénom de la personne connectée et <span style={{ color: "var(--brand)" }}>{"{salut}"}</span> pour « Bonjour » ou « Bonsoir » selon l'heure. Sans compte, elle dit un bonjour sans prénom.</p>
      <div className="space-y-2 mb-3">
        {base.map((m, i) => (
          <input key={i} data-testid={`welcome-msg-${i}`} value={m} onChange={(e) => update(i, e.target.value)} placeholder={`Message ${i + 1} (ex: Bon retour, {name} !)`}
            className="w-full px-3 py-2 border outline-none" style={fs} />
        ))}
      </div>
      <button onClick={save} data-testid="welcome-save" className="px-5 py-2 font-semibold" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}>Enregistrer</button>
    </div>
  );
}

function AccountManager() {
  const { user, openAuth, logout } = useAuth();
  const bx = { borderColor: "var(--border-c)", borderRadius: "var(--radius-base)", color: "var(--text-primary)" };

  if (!user) {
    return (
      <div data-testid="account-manager">
        <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>
          Connecte-toi pour <span style={{ color: "var(--brand)" }}>garder tes favoris et préférences sur tous tes appareils</span> et être prévenu·e des nouveautés. 🐰
        </p>
        <button data-testid="account-login" onClick={openAuth} className="px-5 py-2.5 font-semibold" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}>
          Se connecter / créer un compte
        </button>
      </div>
    );
  }

  return (
    <div data-testid="account-manager">
      <div className="flex items-center gap-3 mb-4">
        {user.avatar ? <img src={user.avatar} alt="" className="w-12 h-12 rounded-full object-cover" style={{ border: "2px solid var(--brand)" }} />
          : <div className="w-12 h-12 rounded-full grid place-items-center font-display text-lg" style={{ background: "var(--bg-secondary)", border: "2px solid var(--brand)", color: "var(--brand)" }}>{(user.name || user.email || "?")[0].toUpperCase()}</div>}
        <div className="min-w-0">
          <p className="font-display text-lg truncate" style={{ color: "var(--text-primary)" }}>{user.name || "Compte"}</p>
          <p className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>{user.email}{user.is_admin ? " · Administrateur ✓" : ""}</p>
        </div>
      </div>

      <button data-testid="account-logout" onClick={logout} className="px-5 py-2 border text-sm" style={bx}>Se déconnecter</button>
    </div>
  );
}

function CosmicBunnyManager() {
  const { isAdmin } = useApp();
  const { data: settings, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [hidden, setHidden] = useState(() => localStorage.getItem("sx_cb_hidden") === "1");
  const [tipsOff, setTipsOff] = useState(() => localStorage.getItem("sx_cb_tips_off") === "1");
  const [draft, setDraft] = useState(null);

  const notify = () => window.dispatchEvent(new Event("sx-cb-pref"));
  const setHiddenPref = (v) => { localStorage.setItem("sx_cb_hidden", v ? "1" : "0"); setHidden(v); notify(); };
  const setTipsOffPref = (v) => { localStorage.setItem("sx_cb_tips_off", v ? "1" : "0"); setTipsOff(v); notify(); };
  const replay = () => { localStorage.removeItem("sx_cb_seen"); notify(); toast.success("Conseils réinitialisés — Cosmic Bunny va revenir te guider ! 🐰"); };

  const enabledGlobal = settings ? settings.cosmic_bunny_enabled !== false : true;
  const toggleGlobal = async (v) => { await updateSettings({ ...settings, cosmic_bunny_enabled: v }); refetch(); toast.success(v ? "Cosmic Bunny activée" : "Cosmic Bunny désactivée pour tous"); };

  const mascotSrc = (settings && settings.cosmic_bunny_image) || "/cosmic-bunny/wave.png";
  const setImage = (file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast.error("Image trop lourde (max 2 Mo)");
    const r = new FileReader();
    r.onload = async () => { await updateSettings({ ...settings, cosmic_bunny_image: r.result }); toast.success("Image de Cosmic Bunny mise à jour"); refetch(); };
    r.readAsDataURL(file);
  };
  const resetImage = async () => { await updateSettings({ ...settings, cosmic_bunny_image: "" }); toast.success("Image par défaut restaurée"); refetch(); };

  const baseMap = () => {
    const src = (settings?.cosmic_bunny_tips && Object.keys(settings.cosmic_bunny_tips).length) ? settings.cosmic_bunny_tips : CB_DEFAULT_TIPS;
    const m = {}; CB_PAGES.forEach((p) => { m[p] = (src[p] || []).map(normalizeTip); }); return m;
  };
  const tipsMap = draft ?? baseMap();
  const update = (page, list) => setDraft({ ...tipsMap, [page]: list });
  const setField = (page, i, field, val) => update(page, tipsMap[page].map((t, x) => (x === i ? { ...t, [field]: val } : t)));
  const addTip = (page) => update(page, [...(tipsMap[page] || []), { text: "", button_label: "", button_target: "" }]);
  const removeTip = (page, i) => update(page, tipsMap[page].filter((_, x) => x !== i));
  const move = (page, i, dir) => { const list = [...tipsMap[page]]; const j = i + dir; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; update(page, list); };
  const savePhrases = async () => {
    const clean = {};
    CB_PAGES.forEach((p) => {
      clean[p] = (tipsMap[p] || []).map((t) => ({ text: (t.text || "").trim(), button_label: (t.button_label || "").trim(), button_target: (t.button_target || "").trim() })).filter((t) => t.text);
    });
    await updateSettings({ ...settings, cosmic_bunny_tips: clean });
    toast.success("Phrases de Cosmic Bunny enregistrées"); refetch(); setDraft(null);
  };

  return (
    <div data-testid="cosmic-bunny-manager">
      <div className="flex items-center gap-3 mb-4">
        <img src={mascotSrc} alt="" className="w-14 h-14 rounded-full object-contain" style={{ background: "var(--bg-secondary)", border: "2px solid var(--brand)" }} />
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Cosmic Bunny t'accueille et te glisse des petits conseils sur chaque page. Sans IA, juste plein d'entrain ! 🐰</p>
      </div>
      <div className="space-y-3">
        <label className="flex items-center justify-between gap-3 p-3 border cursor-pointer" style={{ ...fs, background: "var(--bg-secondary)" }} data-testid="cb-toggle-show">
          <span className="text-sm" style={{ color: "var(--text-primary)" }}>Afficher Cosmic Bunny <span className="block text-xs" style={{ color: "var(--text-secondary)" }}>Sa bulle reste en bas à gauche, prête à aider.</span></span>
          <input type="checkbox" checked={!hidden} onChange={(e) => setHiddenPref(!e.target.checked)} style={{ accentColor: "var(--brand)", width: 18, height: 18 }} />
        </label>
        <label className="flex items-center justify-between gap-3 p-3 border cursor-pointer" style={{ ...fs, background: "var(--bg-secondary)" }} data-testid="cb-toggle-auto">
          <span className="text-sm" style={{ color: "var(--text-primary)" }}>Conseils automatiques <span className="block text-xs" style={{ color: "var(--text-secondary)" }}>Elle parle d'elle-même à la 1ʳᵉ visite d'une page.</span></span>
          <input type="checkbox" checked={!tipsOff} onChange={(e) => setTipsOffPref(!e.target.checked)} style={{ accentColor: "var(--brand)", width: 18, height: 18 }} />
        </label>
        <button data-testid="cb-replay" onClick={replay} className="px-5 py-2.5 border font-medium" style={fs}>Revoir tous les conseils</button>
      </div>

      {isAdmin && (
        <div className="mt-6 pt-5 border-t" style={{ borderColor: "var(--border-c)" }}>
          <label className="flex items-center justify-between gap-3 p-3 border cursor-pointer mb-5" style={{ ...fs, background: "var(--bg-secondary)" }} data-testid="cb-toggle-global">
            <span className="text-sm" style={{ color: "var(--text-primary)" }}>Activer Cosmic Bunny pour tous les visiteurs</span>
            <input type="checkbox" checked={enabledGlobal} onChange={(e) => toggleGlobal(e.target.checked)} style={{ accentColor: "var(--brand)", width: 18, height: 18 }} />
          </label>

          <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--text-secondary)" }}>Image de Cosmic Bunny</p>
          <div className="flex items-center gap-3 mb-2">
            <img src={mascotSrc} alt="" className="w-16 h-16 rounded-full object-contain" style={{ background: "var(--bg-secondary)", border: "2px solid var(--brand)" }} />
            <label data-testid="cb-image-upload" className="flex items-center gap-2 px-4 py-2.5 border cursor-pointer text-sm" style={fs}><IoImageOutline /> Changer l'image
              <input type="file" accept="image/*" hidden onChange={(e) => setImage(e.target.files?.[0])} />
            </label>
            {settings?.cosmic_bunny_image ? <button data-testid="cb-image-reset" onClick={resetImage} className="px-4 py-2.5 border text-sm" style={fs}>Réinitialiser</button> : null}
          </div>
          <p className="text-xs mb-5" style={{ color: "var(--text-secondary)" }}>PNG transparent conseillé, max 2 Mo.</p>

          <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "var(--text-secondary)" }}>Modifier ses phrases (texte, bouton, ordre) — par page</p>
          <div className="space-y-6">
            {CB_PAGES.map((page) => (
              <div key={page} data-testid={`cb-page-${page}`}>
                <p className="text-sm font-display mb-2" style={{ color: "var(--brand)" }}>{CB_PAGE_LABELS[page]}</p>
                <div className="space-y-3">
                  {(tipsMap[page] || []).map((t, i, arr) => (
                    <div key={i} className="p-3 border" style={{ ...fs, background: "var(--bg-secondary)" }} data-testid={`cb-tip-${page}-${i}`}>
                      <div className="flex items-start gap-2">
                        <textarea data-testid={`cb-tiptext-${page}-${i}`} value={t.text} onChange={(e) => setField(page, i, "text", e.target.value)} rows={2} className="flex-1 px-3 py-2 border outline-none text-sm resize-y" style={fs} placeholder="Phrase de Cosmic Bunny" />
                        <div className="flex flex-col gap-1">
                          <button data-testid={`cb-tip-up-${page}-${i}`} onClick={() => move(page, i, -1)} disabled={i === 0} className="p-1.5 border" style={{ ...fs, opacity: i === 0 ? 0.4 : 1 }} title="Monter"><IoArrowUp size={14} /></button>
                          <button data-testid={`cb-tip-down-${page}-${i}`} onClick={() => move(page, i, 1)} disabled={i === arr.length - 1} className="p-1.5 border" style={{ ...fs, opacity: i === arr.length - 1 ? 0.4 : 1 }} title="Descendre"><IoArrowDown size={14} /></button>
                          <button data-testid={`cb-tip-remove-${page}-${i}`} onClick={() => removeTip(page, i)} className="p-1.5 border" style={fs} title="Supprimer"><IoTrashOutline size={14} /></button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="text-[11px] uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>Bouton</span>
                        <input data-testid={`cb-tipbtn-${page}-${i}`} value={t.button_label} onChange={(e) => setField(page, i, "button_label", e.target.value)} placeholder="Libellé (ex: Personnaliser ⚙️)" className="flex-1 min-w-[150px] px-3 py-1.5 border outline-none text-xs" style={fs} />
                        <select data-testid={`cb-tiptarget-${page}-${i}`} value={t.button_target} onChange={(e) => setField(page, i, "button_target", e.target.value)} className="px-2 py-1.5 border outline-none text-xs" style={fs}>
                          {CB_TARGETS.map((o) => <option key={o.v} value={o.v}>{o.label}</option>)}
                        </select>
                      </div>
                    </div>
                  ))}
                  <button data-testid={`cb-tip-add-${page}`} onClick={() => addTip(page)} className="flex items-center gap-1.5 px-3 py-1.5 border text-xs" style={fs}><IoAddOutline /> Ajouter un conseil</button>
                </div>
              </div>
            ))}
          </div>
          <button onClick={savePhrases} data-testid="cb-save-phrases" className="mt-5 px-5 py-2.5 font-semibold" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}>Enregistrer les phrases</button>
        </div>
      )}
    </div>
  );
}

function AnnouncementsManager() {
  const { data: list = [], refetch } = useQuery({ queryKey: ["announcements"], queryFn: listAnnouncements });
  const { data: creations = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() });
  const { data: mail } = useQuery({ queryKey: ["emailStatus"], queryFn: emailStatus });
  const [title, setTitle] = useState(""); const [text, setText] = useState(""); const [cid, setCid] = useState(""); const [notify, setNotify] = useState(false);
  const add = async () => {
    if (!title.trim() || !text.trim()) return toast.error("Titre et message requis");
    await createAnnouncement({ title: title.trim(), text: text.trim(), creation_id: cid, notify_email: notify });
    toast.success(notify ? "Annonce publiée + emails envoyés aux abonnés" : "Annonce publiée — visible par tous les visiteurs");
    setTitle(""); setText(""); setCid(""); setNotify(false); refetch();
  };
  const del = async (id) => { await deleteAnnouncement(id); refetch(); };
  return (
    <div data-testid="announcements-manager">
      <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>Publie une annonce (ex: nouvelle création). Chaque visiteur la verra une fois à sa prochaine visite.</p>
      <div className="space-y-2 mb-3">
        {list.map((a) => (
          <div key={a.id} data-testid={`announcement-row-${a.id}`} className="flex items-start justify-between gap-2 p-3 border" style={{ ...fs, background: "var(--bg-secondary)" }}>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>{a.title}</p>
              <p className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>{a.text}</p>
            </div>
            <button onClick={() => del(a.id)} style={{ color: "var(--brand)" }} data-testid={`announcement-del-${a.id}`}><IoTrashOutline size={16} /></button>
          </div>
        ))}
        {list.length === 0 && <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Aucune annonce active.</p>}
      </div>
      <div className="border p-3 space-y-2" style={{ ...fs, background: "var(--bg-secondary)" }}>
        <input data-testid="announcement-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre de la nouveauté (ex: Épisode 3 : C'est lui le commandant)" className="w-full px-3 py-2 border outline-none" style={fs} />
        <textarea data-testid="announcement-text" value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="Message…" className="w-full px-3 py-2 border outline-none resize-none" style={fs} />
        <select data-testid="announcement-creation" value={cid} onChange={(e) => setCid(e.target.value)} className="w-full px-3 py-2 border outline-none" style={fs}>
          <option value="">Lier à une création (optionnel)</option>
          {creations.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-primary)" }} data-testid="announcement-notify-label">
          <input type="checkbox" data-testid="announcement-notify" checked={notify} onChange={(e) => setNotify(e.target.checked)} style={{ accentColor: "var(--brand)" }} />
          Envoyer aussi par email aux abonnés
        </label>
        {mail && !mail.configured && (
          <p className="text-[11px]" style={{ color: "var(--brand)" }}>⚠ Email non configuré côté serveur — l'envoi sera ignoré.</p>
        )}
        <button onClick={add} data-testid="announcement-add" className="px-4 py-2 font-semibold flex items-center gap-1" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}><IoAddOutline /> Publier</button>
      </div>
    </div>
  );
}

function MembershipSettings({ settings, refetch }) {
  const s = settings || {};
  const [enabled, setEnabled] = useState(!!s.membership_enabled);
  const [price, setPrice] = useState(s.membership_price_eur ?? 5);
  const [title, setTitle] = useState(s.membership_title || "Soutien Nexus");
  const [perks, setPerks] = useState((s.membership_perks || []).join("\n"));
  useEffect(() => {
    setEnabled(!!s.membership_enabled); setPrice(s.membership_price_eur ?? 5);
    setTitle(s.membership_title || "Soutien Nexus"); setPerks((s.membership_perks || []).join("\n"));
  }, [settings]);
  const save = async () => {
    const perksArr = perks.split("\n").map((p) => p.trim()).filter(Boolean).slice(0, 8);
    await updateSettings({ ...settings, membership_enabled: enabled, membership_price_eur: Number(price) || 0, membership_title: title.trim() || "Soutien Nexus", membership_perks: perksArr });
    toast.success("Abonnement mis à jour"); refetch();
  };
  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-primary)" }}>
        <input type="checkbox" data-testid="membership-enable" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} /> Activer l'abonnement mensuel (type Patreon)
      </label>
      <div className="flex flex-wrap gap-4">
        <div><label className="text-xs uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>Prix / mois (€)</label>
          <input data-testid="membership-price" type="number" min="0" step="0.5" value={price} onChange={(e) => setPrice(e.target.value)} className="block mt-1 w-32 px-3 py-2 border outline-none" style={fs} /></div>
        <div className="flex-1 min-w-[180px]"><label className="text-xs uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>Titre de l'abonnement</label>
          <input data-testid="membership-title" value={title} onChange={(e) => setTitle(e.target.value)} className="block mt-1 w-full px-3 py-2 border outline-none" style={fs} /></div>
      </div>
      <div><label className="text-xs uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>Avantages (un par ligne)</label>
        <textarea data-testid="membership-perks" rows={4} value={perks} onChange={(e) => setPerks(e.target.value)} className="block mt-1 w-full px-3 py-2 border outline-none resize-none" style={fs} /></div>
      <button data-testid="membership-save" onClick={save} className="px-5 py-2.5 font-semibold" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}>Enregistrer l'abonnement</button>
      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Pour rendre une création payante, ouvre-la en mode création → « 💰 Création payante ».</p>
    </div>
  );
}

function MySubscription() {
  const nav = useNavigate();
  const { user } = useAuth();
  const { profile, saveProfile } = useApp();
  const { data: lib } = useQuery({ queryKey: ["library"], queryFn: getLibrary, enabled: !!user });
  const { data: plan } = useQuery({ queryKey: ["membership-plan"], queryFn: getMembershipPlan });
  const m = lib?.membership;
  const tierName = plan?.tiers?.find((t) => t.id === m?.tier_id)?.name || "Nexus";
  const toggleHideTier = (show) => {
    saveProfile({ hide_tier: !show, account_id: user?.id });
    toast.success(show ? "Ton palier est visible sur ton profil public." : "Ton palier est masqué sur ton profil public.");
  };
  const primary = { background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" };
  const btnStyle = { border: "1px solid var(--border-c)", borderRadius: "var(--radius-base)", color: "var(--text-primary)", background: "var(--bg-primary)" };
  if (!user) return <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Connecte-toi pour voir ton abonnement.</p>;
  if (m?.active) {
    return (
      <div data-testid="settings-subscription">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold uppercase tracking-widest mb-2" style={primary}>✓ Abonné actif</span>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Palier <b style={{ color: "var(--text-primary)" }}>{tierName}</b> · accès à tout le catalogue payant. Merci pour ton soutien ! 💛</p>
          </div>
          <div className="flex gap-2">
            <button data-testid="settings-change-tier" onClick={() => nav("/soutien")} className="px-4 py-2 text-sm" style={btnStyle}>Changer de palier</button>
            <button data-testid="settings-cancel-sub" onClick={() => nav("/resiliation")} className="px-4 py-2 text-sm underline" style={{ color: "var(--text-secondary)" }}>Résilier votre contrat</button>
          </div>
        </div>
        <label className="flex items-center gap-2.5 mt-4 pt-4 border-t text-sm cursor-pointer" style={{ borderColor: "var(--border-c)", color: "var(--text-primary)" }}>
          <input type="checkbox" data-testid="settings-hide-tier" checked={!profile?.hide_tier} onChange={(e) => toggleHideTier(e.target.checked)} />
          Afficher mon palier de soutien sur mon profil public {profile ? "" : "(crée ton profil pour l'afficher)"}
        </label>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-between gap-4 flex-wrap" data-testid="settings-subscription">
      <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Tu n'es pas encore abonné·e. Soutiens la station et débloque tout le catalogue.</p>
      <button data-testid="settings-subscribe" onClick={() => nav("/soutien")} className="px-5 py-2.5 font-semibold" style={primary}>Voir les formules</button>
    </div>
  );
}

function NotificationsManager() {
  const { user, openAuth } = useAuth();
  const [supported] = useState(() => pushSupported());
  const [perm, setPerm] = useState("default");
  const [subscribed, setSubscribed] = useState(false);
  const [pref, setPref] = useState(() => getNotifPref());
  const [sound, setSound] = useState(() => getSoundPref());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      setPerm(await getPermission());
      setSubscribed(await isSubscribed());
    })();
  }, [user]);

  const enable = async () => {
    if (!user) { openAuth(); return; }
    setBusy(true);
    try {
      const p = pref === "off" ? "all" : pref;
      await enablePush(p);
      setPref(p); setSubscribed(true); setPerm("granted");
      toast.success("Notifications activées sur cet appareil 🔔");
    } catch (e) {
      if (e.message === "denied") toast.error("Autorisation refusée. Active les notifications dans les réglages de ton navigateur.");
      else if (e.message === "unsupported") toast.error("Ton navigateur ne supporte pas les notifications push.");
      else toast.error("Impossible d'activer les notifications.");
    } finally { setBusy(false); }
  };

  const choosePref = async (v) => {
    setPref(v);
    await updatePref(v);              // écrit toujours localStorage + serveur (best-effort)
    if (v === "off") { await disablePush(); setSubscribed(false); toast.success("Notifications désactivées"); return; }
    if (!subscribed) {
      try { await enablePush(v); setSubscribed(true); setPerm("granted"); }
      catch (e) {
        if (e.message === "denied") { setPerm("denied"); toast.error("Autorisation refusée. Active les notifications dans les réglages de ton navigateur."); }
        else if (e.message === "unsupported") toast.error("Ton navigateur ne supporte pas les notifications push.");
        // sinon: préférence enregistrée quand même (le push OS s'activera au clic sur « Activer »)
      }
    }
    toast.success("Préférence enregistrée");
  };

  const toggleSound = (on) => { setSound(on); setSoundPref(on); };

  const test = async () => {
    setBusy(true);
    try { const r = await pushTest(); toast.success(`Notification envoyée à ${r.sent} appareil(s) 🎉`); }
    catch (e) { toast.error(e?.response?.data?.detail || "Abonne d'abord cet appareil."); }
    finally { setBusy(false); }
  };

  const PREFS = [
    { v: "all", label: "Tout", desc: "Salon public + messages privés" },
    { v: "dm", label: "Messages privés", desc: "Uniquement les DM qui te sont adressés" },
    { v: "off", label: "Désactivé", desc: "Aucune notification" },
  ];

  return (
    <div data-testid="notifications-manager">
      <p className="text-xs mb-4" style={{ color: "var(--text-secondary)" }} data-testid="notif-explain">Les notifications servent uniquement à te prévenir des messages du salon, selon le choix ci-dessous. En les activant, ton navigateur te demandera ton autorisation ; tu peux les couper à tout moment ici. <a href="/legal/confidentialite" style={{ textDecoration: "underline" }}>En savoir plus</a></p>
      {!user && (
        <div className="mb-4 p-3 border" style={{ ...fs, background: "var(--bg-secondary)" }}>
          <p className="text-sm mb-2" style={{ color: "var(--text-secondary)" }}>Connecte-toi pour recevoir des notifications du salon sur cet appareil.</p>
          <button data-testid="notif-login" onClick={openAuth} className="px-4 py-2 font-semibold text-sm" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}>Se connecter</button>
        </div>
      )}

      {!supported && (
        <p className="text-sm mb-4" style={{ color: "var(--brand)" }} data-testid="notif-unsupported">⚠ Ton navigateur ne prend pas en charge les notifications push. Sur iPhone, installe d'abord l'app sur l'écran d'accueil (Partager → « Sur l'écran d'accueil »).</p>
      )}

      {supported && (
        <>
          <div className="flex items-center justify-between gap-3 p-3 border mb-4" style={{ ...fs, background: "var(--bg-secondary)" }}>
            <span className="flex items-center gap-2.5 text-sm" style={{ color: "var(--text-primary)" }}>
              <IoPhonePortraitOutline size={20} style={{ color: "var(--brand)" }} />
              <span>
                Notifications sur cet appareil
                <span className="block text-xs" style={{ color: subscribed ? "var(--brand)" : "var(--text-secondary)" }}>
                  {perm === "denied" ? "Bloquées par le navigateur" : subscribed ? "Activées ✓" : "Non activées"}
                </span>
              </span>
            </span>
            {subscribed ? (
              <button data-testid="notif-test" onClick={test} disabled={busy} className="px-4 py-2 text-sm border" style={fs}>Tester 🔔</button>
            ) : (
              <button data-testid="notif-enable" onClick={enable} disabled={busy || perm === "denied"} className="px-4 py-2 text-sm font-semibold" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)", opacity: perm === "denied" ? 0.5 : 1 }}>Activer</button>
            )}
          </div>

          <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--text-secondary)" }}>Ce que je reçois</p>
          <div className="space-y-2 mb-4" data-testid="notif-pref-grid">
            {PREFS.map((p) => (
              <button key={p.v} data-testid={`notif-pref-${p.v}`} onClick={() => choosePref(p.v)}
                className="flex items-center justify-between gap-3 w-full p-3 border text-left" style={{ ...fs, background: "var(--bg-secondary)", outline: pref === p.v ? "2px solid var(--brand)" : "none" }}>
                <span>
                  <span className="text-sm block" style={{ color: "var(--text-primary)" }}>{p.label}</span>
                  <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{p.desc}</span>
                </span>
                {pref === p.v && <IoCheckmarkCircle size={20} style={{ color: "var(--brand)" }} />}
              </button>
            ))}
          </div>

          <label className="flex items-center justify-between gap-3 p-3 border cursor-pointer" style={{ ...fs, background: "var(--bg-secondary)" }} data-testid="notif-sound-toggle">
            <span className="text-sm" style={{ color: "var(--text-primary)" }}>Son de notification (dans l'app)
              <span className="block text-xs" style={{ color: "var(--text-secondary)" }}>Petit bip quand un message arrive et que l'app est ouverte.</span></span>
            <input type="checkbox" checked={sound} onChange={(e) => toggleSound(e.target.checked)} style={{ accentColor: "var(--brand)", width: 18, height: 18 }} />
          </label>
        </>
      )}
    </div>
  );
}

function CelebrationManager({ settings, refetch }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [preview, setPreview] = useState(false);
  useEffect(() => { if (settings) { setTitle(settings.subscribe_celebration_title || ""); setBody(settings.subscribe_celebration_body || ""); } }, [settings]);
  const save = async () => {
    await updateSettings({ ...settings, subscribe_celebration_title: title, subscribe_celebration_body: body });
    toast.success("Message de bienvenue enregistré ✓"); refetch();
  };
  return (
    <div data-testid="celebration-manager">
      <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>
        Ce message s'affiche au milieu de l'écran avec des feux d'artifice 🎆 juste après qu'une personne s'abonne. Un grand merci chaleureux qui invite à découvrir tes créations et à te parler dans le Salon.
      </p>
      <label className="block text-xs uppercase tracking-widest mb-1.5" style={{ color: "var(--text-secondary)" }}>Titre</label>
      <input data-testid="celeb-title-input" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full font-display text-xl mb-4 px-3 py-2 border outline-none" style={fs} placeholder="Bienvenue dans la station ! 🎉" />
      <label className="block text-xs uppercase tracking-widest mb-1.5" style={{ color: "var(--text-secondary)" }}>Message (les retours à la ligne sont conservés)</label>
      <textarea data-testid="celeb-body-input" value={body} onChange={(e) => setBody(e.target.value)} rows={5} className="w-full px-3 py-2 border outline-none text-sm resize-y" style={fs} placeholder="Merci du fond du cœur pour ton soutien…" />
      <div className="flex flex-wrap gap-2 mt-4">
        <button data-testid="celeb-save" onClick={save} className="flex items-center gap-2 px-4 py-2.5 font-semibold text-sm" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}><IoSaveOutline /> Enregistrer</button>
        <button data-testid="celeb-preview" onClick={() => setPreview(true)} className="flex items-center gap-2 px-4 py-2.5 border text-sm" style={fs}><IoSparkles /> Aperçu 🎆</button>
      </div>
      {preview && <Celebration onClose={() => setPreview(false)} overrideTitle={title} overrideBody={body} />}
    </div>
  );
}


function HomeLaunchManager({ settings, refetch }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [sTitle, setSTitle] = useState("");
  const [sBody, setSBody] = useState("");
  const [tTitle, setTTitle] = useState("");
  const [tBody, setTBody] = useState("");
  useEffect(() => { if (settings) {
    setTitle(settings.launch_gate_title || ""); setBody(settings.launch_gate_body || "");
    setSTitle(settings.fiche_support_title || ""); setSBody(settings.fiche_support_body || "");
    setTTitle(settings.fiche_support_thanks_title || ""); setTBody(settings.fiche_support_thanks_body || "");
  } }, [settings]);
  const countdownOn = settings ? settings.home_countdown_enabled !== false : true;
  const toggleCountdown = async (v) => { await updateSettings({ ...settings, home_countdown_enabled: v }); toast.success(v ? "Compte à rebours affiché sur l'accueil" : "Compte à rebours masqué"); refetch(); };
  const saveGate = async () => { await updateSettings({ ...settings, launch_gate_title: title, launch_gate_body: body }); toast.success("Message de lancement enregistré ✓"); refetch(); };
  const saveSupport = async () => { await updateSettings({ ...settings, fiche_support_title: sTitle, fiche_support_body: sBody, fiche_support_thanks_title: tTitle, fiche_support_thanks_body: tBody }); toast.success("Message de soutien enregistré ✓"); refetch(); };
  return (
    <div className="space-y-6" data-testid="home-launch-manager">
      <label className="flex items-center justify-between gap-3 p-3 border cursor-pointer" style={{ ...fs, background: "var(--bg-secondary)" }} data-testid="home-countdown-toggle">
        <span className="text-sm" style={{ color: "var(--text-primary)" }}>Compte à rebours de la prochaine sortie sur l'accueil
          <span className="block text-xs" style={{ color: "var(--text-secondary)" }}>Un clic dessus ouvre le Planning des sorties.</span></span>
        <input type="checkbox" checked={countdownOn} onChange={(e) => toggleCountdown(e.target.checked)} style={{ accentColor: "var(--brand)", width: 18, height: 18 }} />
      </label>
      <div className="pt-4 border-t" style={{ borderColor: "var(--border-c)" }}>
        <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--text-secondary)" }}>Message de Bunny au lancement (visiteur non connecté)</p>
        <input data-testid="gate-title-input" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full font-display text-xl mb-3 px-3 py-2 border outline-none" style={fs} placeholder="Rejoins l'aventure ! 🚀" />
        <textarea data-testid="gate-body-input" value={body} onChange={(e) => setBody(e.target.value)} rows={4} className="w-full px-3 py-2 border outline-none text-sm resize-y" style={fs} placeholder="Crée un compte pour lancer les créations et être prévenu·e des sorties…" />
        <button data-testid="gate-save" onClick={saveGate} className="mt-3 flex items-center gap-2 px-4 py-2.5 font-semibold text-sm" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}><IoSaveOutline /> Enregistrer</button>
      </div>
      <div className="pt-4 border-t" style={{ borderColor: "var(--border-c)" }}>
        <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--text-secondary)" }}>Message de soutien sur les fiches (visiteur non-membre)</p>
        <input data-testid="fsupport-title-input" value={sTitle} onChange={(e) => setSTitle(e.target.value)} className="w-full font-display text-lg mb-2 px-3 py-2 border outline-none" style={fs} placeholder="Soutiens la station 🌟" />
        <textarea data-testid="fsupport-body-input" value={sBody} onChange={(e) => setSBody(e.target.value)} rows={3} className="w-full px-3 py-2 border outline-none text-sm resize-y mb-4" style={fs} placeholder="Cette création existe grâce aux soutiens…" />
        <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--text-secondary)" }}>Message affiché si la personne soutient déjà (remerciement)</p>
        <input data-testid="fthanks-title-input" value={tTitle} onChange={(e) => setTTitle(e.target.value)} className="w-full font-display text-lg mb-2 px-3 py-2 border outline-none" style={fs} placeholder="Merci pour ton soutien 💛" />
        <textarea data-testid="fthanks-body-input" value={tBody} onChange={(e) => setTBody(e.target.value)} rows={3} className="w-full px-3 py-2 border outline-none text-sm resize-y" style={fs} placeholder="Grâce à toi, l'univers peut exister…" />
        <button data-testid="fsupport-save" onClick={saveSupport} className="mt-3 flex items-center gap-2 px-4 py-2.5 font-semibold text-sm" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}><IoSaveOutline /> Enregistrer le message de soutien</button>
      </div>
    </div>
  );
}

function TourTextsManager({ settings, refetch }) {
  const [map, setMap] = useState({});
  useEffect(() => { setMap(settings?.tour_texts || {}); }, [settings]);
  const setField = (key, field, v) => setMap((m) => ({ ...m, [key]: { ...(m[key] || {}), [field]: v } }));
  const save = async () => { await updateSettings({ ...settings, tour_texts: map }); toast.success("Textes de la visite enregistrés ✓"); refetch(); };
  const reset = async () => { await updateSettings({ ...settings, tour_texts: {} }); setMap({}); toast.success("Textes réinitialisés"); refetch(); };
  return (
    <div className="mt-6 pt-6 border-t" style={{ borderColor: "var(--border-c)" }} data-testid="tour-texts-manager">
      <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "var(--text-secondary)" }}>Modifier les phrases de la visite (admin)</p>
      <div className="space-y-4">
        {TOUR_STEPS.map((s, i) => (
          <div key={s.key} className="p-3 border" style={{ ...fs, background: "var(--bg-secondary)" }}>
            <p className="text-[11px] uppercase tracking-widest mb-2" style={{ color: "var(--brand)" }}>{i + 1}. {s.label}</p>
            <input data-testid={`tour-title-${s.key}`} value={map[s.key]?.title ?? s.title} onChange={(e) => setField(s.key, "title", e.target.value)} className="w-full font-display text-base mb-2 px-3 py-2 border outline-none" style={fs} />
            <textarea data-testid={`tour-text-${s.key}`} value={map[s.key]?.text ?? s.text} onChange={(e) => setField(s.key, "text", e.target.value)} rows={2} className="w-full px-3 py-2 border outline-none text-sm resize-y" style={fs} />
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-4">
        <button data-testid="tour-texts-save" onClick={save} className="flex items-center gap-2 px-4 py-2.5 font-semibold text-sm" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}><IoSaveOutline /> Enregistrer les textes</button>
        <button data-testid="tour-texts-reset" onClick={reset} className="px-4 py-2.5 border text-sm" style={fs}>Réinitialiser</button>
      </div>
    </div>
  );
}

// Jaquettes de la Station : le style commun à toutes les œuvres (tranche, bande du haut, titre sur l'image).
// Chaque œuvre peut s'en écarter dans sa fiche (Contenu › Jaquette).
function JaquetteEntry({ siteSettings, refetch }) {
  const [open, setOpen] = useState(false);
  const { data: all = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() });
  const ex = all.find((c) => c.has_poster) || all[0];
  const b = { id: "jaq-station", title: ex?.title || "Titre de l'œuvre", sub: ex?.tagline || "", format: "livre", kind: kindOfCreation(ex || {}), roomLabel: "Station", cote: "SN-001", house: "STATION NEXUS", spine: siteSettings?.jaquette };
  const save = async (v) => { await updateSettings({ ...siteSettings, jaquette: v || {} }); toast.success(v ? "Jaquettes de la Station enregistrées" : "Jaquettes d'origine"); refetch(); setOpen(false); };
  return (<>
    <button type="button" className="w-full flex items-center justify-between gap-3 p-4 border mb-3 text-left" style={{ borderColor: "var(--border-c)", background: "var(--bg-secondary)", borderRadius: "var(--radius-base)" }} onClick={() => setOpen(true)} data-testid="settings-open-jaquette">
      <span><span className="block font-semibold" style={{ color: "var(--text-primary)" }}>Jaquettes des œuvres</span>
        <span className="block text-sm" style={{ color: "var(--text-secondary)" }}>Le style commun : tranche, bande du haut (LIVRE, SÉRIE, FILM…), titre sur l'image. Une œuvre peut s'en écarter dans sa fiche.</span></span>
      <IoArrowForward />
    </button>
    {open && <SpineDialog b={b} cover={ex?.has_poster ? posterUrl(ex.id, ex.updated_at, 480) : ""} current={siteSettings?.jaquette && Object.keys(siteSettings.jaquette).length ? siteSettings.jaquette : null} heading="JAQUETTES DE LA STATION" note="S'applique à toutes les œuvres, sauf à celles qui ont leur propre jaquette." resetLabel="Jaquettes d'origine" onSave={save} onClose={() => setOpen(false)} />}
  </>);
}

export default function Settings() {
  const THEMES = useThemeList();
  const nav = useNavigate();
  const { theme, setTheme, isAdmin, musicVolume, setMusicVolume, uiVolume, setUiVolume, muted, toggleMute, soundPack, setPack, themeSfx, setThemeSfx, sfx,
    accent, setAccent, radius, setRadius, posterSize, setPosterSize, reduceMotion, setReduceMotion, cardTagline, setCardTagline, textScale, setTextScale,
    posterDesktop, posterMobile, setPosterSizeFor, textDesktop, textMobile, setTextScaleFor, layout, setLayout } = useApp();
  const { data: siteSettings, refetch: refetchSite } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const defTheme = siteSettings?.default_theme || "abysse";
  const hasard = siteSettings?.theme_hasard || [];
  const toggleHasard = async (k) => { const n = hasard.includes(k) ? hasard.filter((x) => x !== k) : [...hasard, k]; await updateSettings({ ...siteSettings, theme_hasard: n }); toast.success(n.includes(k) ? "Ajouté au tirage au hasard" : "Retiré du tirage au hasard"); refetchSite(); };
  const setDefaultTheme = async (k) => { await updateSettings({ ...siteSettings, default_theme: k }); toast.success("Thème par défaut défini"); refetchSite(); };
  const setDefaultPoster = async (phone, v) => { await updateSettings({ ...siteSettings, [phone ? "default_poster_mobile" : "default_poster_desktop"]: v }); toast.success("Taille d'affiche par défaut mise à jour ✓"); refetchSite(); };




  const ACCENTS = [
    { v: "", label: "Thème", c: "var(--brand)" }, { v: "#e60012", label: "Rouge", c: "#e60012" },
    { v: "#ff7a00", label: "Orange", c: "#ff7a00" }, { v: "#ffd400", label: "Or", c: "#ffd400" },
    { v: "#00e5a0", label: "Jade", c: "#00e5a0" }, { v: "#00fff5", label: "Cyan", c: "#00fff5" },
    { v: "#4d8dff", label: "Bleu", c: "#4d8dff" }, { v: "#c4b5fd", label: "Lilas", c: "#c4b5fd" },
    { v: "#ff4dcb", label: "Rose", c: "#ff4dcb" }, { v: "#ffffff", label: "Blanc", c: "#ffffff" },
  ];
  const RADII = [{ v: "", label: "Thème" }, { v: "0px", label: "Net" }, { v: "10px", label: "Arrondi" }, { v: "18px", label: "Doux" }, { v: "999px", label: "Pilule" }];
  const POSTERS = [{ v: "compact", label: "Compact" }, { v: "normal", label: "Normal" }, { v: "grand", label: "Grand" }];
  const TEXT_SCALES = UI_SCALES.map((t) => ({ ...t, label: `${t.label} · ${t.pct}`, pct: "A" }));
  const TEXT_SCALE_SIZE = { petit: 12, normal: 15, grand: 17, xl: 20, max: 23, ultra: 27 };

  // l'onglet ouvert survit à un aller-retour (ex. l'aperçu d'une entrée sur l'accueil)
  const [tab, setTabRaw] = useState(() => { try { return sessionStorage.getItem("nx_set_tab") || "apparence"; } catch (_) { return "apparence"; } });
  const setTab = (t) => { setTabRaw(t); try { sessionStorage.setItem("nx_set_tab", t); } catch (_) { /* rien */ } };
  const [setDark, setSetDark] = useState(() => { try { return localStorage.getItem("sx_atelier_dark") !== "0"; } catch (_) { return true; } });
  const toggleSetDark = () => setSetDark((d) => { try { localStorage.setItem("sx_atelier_dark", d ? "0" : "1"); } catch (_) {} return !d; });
  const experience = useExperience();
  const TABS = [
    { key: "apparence", label: "Apparence", icon: <IoColorPaletteOutline size={15} /> },
    { key: "son", label: "Son", icon: <IoMusicalNotes size={15} /> },
    { key: "bunny", label: "Bunny", icon: <IoSparkles size={15} /> },
    { key: "compte", label: "Compte", icon: <IoPersonOutline size={15} /> },
    { key: "securite", label: "Sécurité", icon: <IoShieldHalfOutline size={15} /> },
    { key: "legal", label: "Légal", icon: <IoDocumentTextOutline size={15} /> },
    { key: "admin", label: "Admin", icon: <IoShieldHalfOutline size={15} />, admin: true },
    { key: "maj", label: "Mises à jour", icon: <IoCloudUploadOutline size={15} />, admin: true },
    { key: "dev", label: "Dev", icon: <IoCodeSlashOutline size={15} />, admin: true },
  ];
  const tabs = TABS.filter((t) => !t.admin || isAdmin);
  useEffect(() => { if (!tabs.some((t) => t.key === tab)) setTabRaw("apparence"); }, [isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps
  const ti = Math.max(0, tabs.findIndex((t) => t.key === tab));
  return (
    // Les paramètres de la station, rangés comme l'atelier de l'œuvre (esprit Rhine Lab) : sections numérotées à gauche
    <div className={"rl rl-set" + (setDark ? " rl-dark" : "")} style={{ "--rl-acc": "var(--brand)" }} data-testid="settings-page">
      <header className="rl-top">
        <button type="button" className="rl-ico" data-testid="settings-back" onClick={() => { sfx("back"); nav("/"); }} aria-label="Retour à l'accueil"><IoArrowBack size={18} /></button>
        <div className="rl-brand"><small>STATION NEXUS · PARAMÈTRES</small><b>Paramètres</b></div>
        <div className="rl-top-acts">
          <button type="button" className="rl-ico" onClick={toggleSetDark} title={setDark ? "Mode clair" : "Mode sombre"} aria-label={setDark ? "Mode clair" : "Mode sombre"} data-testid="settings-dark">{setDark ? <IoSunnyOutline size={17} /> : <IoMoonOutline size={17} />}</button>
          <MobileMenu />
        </div>
      </header>
      <nav className="rl-nav" aria-label="Sections" data-testid="settings-tabs">
        {tabs.map((t, i) => (
          <button type="button" key={t.key} data-testid={`settings-tab-${t.key}`} className={tab === t.key ? "on" : ""} onClick={() => { setTab(t.key); sfx("nav"); }}>
            <i>{String(i + 1).padStart(2, "0")}</i><span>{t.label}</span>
          </button>
        ))}
        <p className="rl-keys">Personnalise ta station : apparence, son, compte.</p>
      </nav>
      <main className="rl-main" key={tab}>
       <section className="rl-sec rl-set-sec">
        <header className="rl-sec-h"><i>{String(ti + 1).padStart(2, "0")}</i><h2>{tabs[ti]?.label}</h2></header>
        {tab === "apparence" && (<>
        {isAdmin && <Section title="Expérience" extra="— la manière de parcourir la station, pour tous les visiteurs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" data-testid="experience-grid">
            {EXPERIENCES.map((x) => (
              <button key={x.key} data-testid={`experience-${x.key}`} onClick={() => { setExperience(x.key); sfx("select"); toast.success(`Station ${x.label}`); }}
                className="relative text-left p-4 border transition-transform hover:scale-[1.02]" style={{ ...fs, background: "var(--bg-secondary)", outline: experience === x.key ? "2px solid var(--brand)" : "none" }}>
                <div className="flex items-baseline justify-between"><span className="font-display text-xl" style={{ color: "var(--text-primary)" }}>{x.label}</span><span style={{ color: "var(--text-secondary)" }}>{x.kanji}</span></div>
                <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>{x.desc}</p>
                {experience === x.key && <span className="flex items-center gap-1 text-xs mt-2" style={{ color: "var(--brand)" }}><IoCheckmarkCircle /> Active</span>}
              </button>
            ))}
          </div>
        </Section>}
        {experience === "nexus" && (
          <Section title="Ambiance des mondes">
            <label className="flex items-center justify-between gap-4 mt-3 p-4 border cursor-pointer" style={{ ...fs, background: "var(--bg-secondary)" }} data-testid="world-amb-auto">
              <span><span className="block font-semibold" style={{ color: "var(--text-primary)" }}>Lancer l'ambiance sonore en entrant dans une œuvre</span>
                <span className="block text-sm" style={{ color: "var(--text-secondary)" }}>Sinon, elle se lance avec le bouton disque, en haut à droite du monde.</span></span>
              <input type="checkbox" defaultChecked={worldAmbientAuto()} onChange={(e) => { setWorldAmbientAuto(e.target.checked); sfx("select"); }} style={{ width: 20, height: 20, accentColor: "var(--brand)" }} />
            </label>
          </Section>
        )}

        <Section title="Thèmes" extra={`— ${THEMES.length} ambiances`}>
          {isAdmin && <NexusOsEntry />}
          {isAdmin && <JaquetteEntry siteSettings={siteSettings} refetch={refetchSite} />}
          {isAdmin && <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }} data-testid="theme-hasard-hint">
            <IoStarOutline style={{ display: "inline", verticalAlign: "-2px" }} /> thème par défaut · <IoShuffle style={{ display: "inline", verticalAlign: "-2px" }} /> au hasard : coche au moins deux thèmes et chaque visiteur (qui n'a pas choisi le sien) tombe sur l'un d'eux à chaque visite.
            {hasard.length > 1 ? ` Tirage actif : ${hasard.length} thèmes.` : hasard.length === 1 ? " Coches-en encore un pour lancer le tirage." : ""}</p>}
          <ThemeAccordion themes={THEMES} theme={theme} isAdmin={isAdmin} defTheme={defTheme} hasard={hasard}
            onPick={(k, n) => { setTheme(k); sfx("select"); toast.success(`Thème ${n}`); }} onDefault={setDefaultTheme} onHasard={toggleHasard}
            fams={siteSettings?.theme_fams || {}} onFam={async (k, f) => { await updateSettings({ ...siteSettings, theme_fams: { ...(siteSettings?.theme_fams || {}), [k]: f } }); toast.success("Thème rangé"); refetchSite(); }} />
        </Section>

        <Section title="Accessibilité" extra="— confort de lecture">
          <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--text-secondary)" }}>Taille de l'interface</p>
          <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>Agrandit ou réduit toute l'interface (textes, boutons, cartes, images), réglable séparément sur ordinateur et sur téléphone. « Écran géant » pour les très grands écrans.</p>
          {[{ phone: false, label: "Ordinateur", cur: textDesktop }, { phone: true, label: "Mobile", cur: textMobile }].map((dev) => (
            <div key={dev.label} className="mb-3">
              <p className="text-[11px] uppercase tracking-widest mb-1.5" style={{ color: "var(--brand)" }}>{dev.label}</p>
              <div className="flex flex-wrap items-stretch gap-2" data-testid={`text-scale-${dev.phone ? "mobile" : "desktop"}-grid`}>
                {TEXT_SCALES.map((t) => {
                  const active = (dev.cur || "normal") === t.v;
                  return (
                    <button key={t.v} data-testid={`text-${dev.phone ? "mobile" : "desktop"}-${t.v}`} onClick={() => { setTextScaleFor(dev.phone, t.v); sfx("nav"); }}
                      className="flex-1 min-w-[64px] border flex flex-col items-center justify-center gap-1 py-2.5 px-2 transition-transform hover:scale-[1.02]"
                      style={{ background: "var(--bg-secondary)", borderRadius: "var(--radius-base)", outline: active ? "2px solid var(--brand)" : "none", color: "var(--text-primary)" }}>
                      <span className="font-display leading-none" style={{ fontSize: TEXT_SCALE_SIZE[t.v] }}>{t.pct}</span>
                      <span className="text-xs" style={{ color: active ? "var(--brand)" : "var(--text-secondary)" }}>{t.label}</span>
                    </button>
                  );
                })}
              </div>
              {isAdmin && siteSettings && (
                <label className="flex items-center gap-2 mt-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                  Par défaut pour tous les visiteurs ({dev.label.toLowerCase()}) :
                  <select value={siteSettings[dev.phone ? "default_scale_mobile" : "default_scale_desktop"] || "normal"} data-testid={`default-scale-${dev.phone ? "mobile" : "desktop"}`}
                    onChange={async (e) => { await updateSettings({ ...siteSettings, [dev.phone ? "default_scale_mobile" : "default_scale_desktop"]: e.target.value }); toast.success("Taille par défaut mise à jour"); refetchSite(); }}
                    className="px-2 py-1 border" style={{ background: "var(--bg-secondary)", color: "var(--text-primary)", borderColor: "var(--border-c)" }}>
                    {UI_SCALES.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}
                  </select>
                </label>
              )}
            </div>
          ))}
            <label className="flex items-center justify-between gap-3 p-3 border cursor-pointer mt-5" style={{ ...fs, background: "var(--bg-secondary)" }} data-testid="toggle-motion">
              <span className="text-sm" style={{ color: "var(--text-primary)" }}>Réduire les animations <span className="block text-xs" style={{ color: "var(--text-secondary)" }}>Confort / économie de batterie</span></span>
              <input type="checkbox" checked={reduceMotion} onChange={(e) => setReduceMotion(e.target.checked)} style={{ accentColor: "var(--brand)", width: 18, height: 18 }} />
            </label>
        </Section>

        <Section title="Crédits" extra="— les artistes derrière l'apparence">
          <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>Portraits, icônes, interfaces, décors et tableaux de la Station viennent d'artistes qui partagent leur travail. Merci à eux.</p>
          <CreditList cat="apparence" testid="credits" />
        </Section>

        </>)}

        {tab === "son" && (<>
        <Section title="Son" extra="— volume">
          <button data-testid="mute-all" onClick={() => { toggleMute(); }} className="flex items-center gap-2 px-4 py-2.5 border mb-5" style={{ ...fs, color: muted ? "var(--brand)" : "var(--text-primary)" }}>
            {muted ? <IoVolumeMute /> : <IoVolumeHigh />} {muted ? "Son coupé — réactiver" : "Couper tous les sons"}
          </button>
          <label className="text-xs uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>Volume de la musique ({Math.round(musicVolume * 100)}%)</label>
          <input data-testid="music-volume-slider" type="range" min="0" max="1" step="0.05" value={musicVolume} onChange={(e) => setMusicVolume(parseFloat(e.target.value))} className="w-full mt-2 mb-5" style={{ accentColor: "var(--brand)" }} />
          <label className="text-xs uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>Volume de l'interface ({Math.round(uiVolume * 100)}%)</label>
          <input data-testid="ui-volume-slider" type="range" min="0" max="1" step="0.05" value={uiVolume} onChange={(e) => { setUiVolume(parseFloat(e.target.value)); }} onMouseUp={() => sfx("select")} onTouchEnd={() => sfx("select")} className="w-full mt-2" style={{ accentColor: "var(--brand)" }} />
          <AmbientVolume />
          {isAdmin && <LaunchSoundPick vol={muted ? 0 : uiVolume} />}
        </Section>

        <Section title="Albums" extra="— ouvre un album pour voir ses titres">
          <AlbumBrowser admin />
        </Section>

        <Section title="Pistes & ambiances" extra="— choisis ou ajoute">
          <AmbienceManager />
        </Section>


        <Section title="Sons d'interface" extra="— pour le thème actif">
          <UiSoundPicker theme={theme} soundPack={soundPack} setPack={setPack} themeSfx={themeSfx} setThemeSfx={setThemeSfx} />
        </Section>

        <Section title="Crédits" extra="— les artistes derrière le son">
          <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>Bruitages, musiques et sons d'ambiance : qui les a faits, sous quelle licence, et où les retrouver.</p>
          <CreditList cat="son" testid="credits-son" />
        </Section>
        </>)}

        {tab === "securite" && (
        <Section title="Sécurité" extra="— Sayuri, de l'Équipe Nexus">
          <div style={{ maxWidth: 560 }}><Dialogue who="sayuri" script={SAYURI_PUBLIC} ctx={{ h: new Date().getHours(), admin: !!isAdmin }} inline testid="set-sayuri"
            onAction={(a) => { if (a === "page-securite") window.dispatchEvent(new Event("nx-securite")); }} /></div>
          {isAdmin && <button className="text-sm px-4 py-2 border mt-3" style={{ color: "var(--text-primary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }} onClick={() => window.dispatchEvent(new Event("nx-securite"))} data-testid="set-open-securite">Ouvrir ma page Sécurité</button>}
          <p className="text-xs mt-3" style={{ color: "var(--text-secondary)" }}>{RULE_EQUIPE}</p>
        </Section>)}
        {tab === "compte" && (<>
        <Section title="Mon compte" extra="— sauvegarde partout">
          <AccountManager />
        </Section>

        <Section title="Mon abonnement">
          <MySubscription />
        </Section>

        <Section title="Notifications" extra="— salon & messages privés">
          <NotificationsManager />
        </Section>

        <Section title="Mes données" extra="— export & suppression">
          <MyData />
        </Section>


        </>)}

        {tab === "legal" && (<>
        <Section title="Informations légales" extra="— tes droits, nos engagements">
          <div className="grid sm:grid-cols-2 gap-2" data-testid="settings-legal">
            {[["/legal/mentions", "Mentions légales", "Qui édite la Station, hébergement, contact"],
              ["/legal/cgu", "Conditions d'utilisation", "Les règles d'usage du site et du salon"],
              ["/legal/cgv", "Conditions de vente", "Achats, abonnements, rétractation, garanties"],
              ["/legal/confidentialite", "Confidentialité", "Tes données personnelles et tes droits"],
              ["/legal/cookies", "Cookies et traceurs", "Ce qui est enregistré sur ton appareil"],
              ["/legal/communaute", "Règles de la communauté", "Le bon esprit du salon, comment signaler"]].map(([to, t, d]) => (
              <button key={to} onClick={() => { sfx("nav"); nav(to); }} className="text-left p-3 border" style={{ ...fs, background: "var(--bg-secondary)" }}>
                <b className="block text-sm" style={{ color: "var(--text-primary)" }}>{t}</b>
                <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{d}</span>
              </button>
            ))}
          </div>
        </Section>
        <Section title="Ton abonnement et tes achats">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => nav("/resiliation")} className="px-4 py-2 text-sm border" style={fs} data-testid="settings-legal-resilier">Résilier votre contrat</button>
            <button onClick={() => nav("/retractation")} className="px-4 py-2 text-sm border" style={fs} data-testid="settings-legal-renoncer">Renoncer au contrat ici</button>
          </div>
        </Section>
        </>)}

        {tab === "bunny" && (<>
        <Section title="Cosmic Bunny" extra="— ton guide 🐰">
          <CosmicBunnyManager />
        </Section>

        <Section title="Visite guidée" extra="— avec Cosmic Bunny 🐰">
          <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>Redécouvre toute la station page par page, avec la personnalisation en direct.</p>
          <button data-testid="restart-tour" onClick={() => { localStorage.removeItem("sx_tour_done"); window.dispatchEvent(new Event("sx-start-tour")); nav("/"); }} className="flex items-center gap-2 px-5 py-3 font-semibold" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}>
            <IoPlay /> Refaire la visite guidée
          </button>
          {isAdmin && <TourTextsManager settings={siteSettings} refetch={refetchSite} />}
        </Section>
        </>)}

        {isAdmin && tab === "maj" && (
          <Section title="Mises à jour" extra="— les versions de la station publiées depuis GitHub">
            <LiveUpdates />
          </Section>
        )}

        {isAdmin && tab === "dev" && <DevSection />}

        {isAdmin && tab === "admin" && (<>
        <Section title="Sauvegarde" extra="— toute ta station dans un fichier">
          <BackupBox />
        </Section>
        <Section title="Mes revenus" extra="— tableau de bord des abonnements et des ventes">
          <button data-testid="admin-revenue" onClick={() => nav("/revenus")} className="text-sm px-4 py-2 border" style={{ color: "var(--text-primary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }}>Ouvrir le tableau de bord</button>
        </Section>
        <Section title="Signalements" extra="— contenus signalés par les membres">
          <ReportsAdmin />
        </Section>
        <Section title="Sécurité" extra="— la page de Sayuri, la Sentinelle">
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>La sécurité a sa page dans l'Atelier : Réglages › Sécurité. Sayuri y fait le rapport, la liste de contrôle et explique chaque défense.</p>
        </Section>
        <Section title="Informations légales" extra="— SIRET, contact, médiateur, TVA…">
          <LegalInfoAdmin />
        </Section>
        <Section title="Identité du site" extra="— favicon & description (Google, appli, liens partagés)">
          <SiteIdentity />
        </Section>

        <Section title="Entrée de ma Station" extra="— la matérialisation quand on entre chez toi">
          <MaterializeManager />
        </Section>

        <Section title="Splashs de Bunny" extra="— l'accueil à l'entrée de Station Nexus">
          <IntroManager />
        </Section>

          <Section title="Monétisation" extra="— gagne de l'argent avec ton art">
            <MembershipSettings settings={siteSettings} refetch={refetchSite} />
          </Section>

          <Section title="Message de bienvenue abonné" extra="— feux d'artifice 🎆">
            <CelebrationManager settings={siteSettings} refetch={refetchSite} />
          </Section>

          <Section title="Accueil & lancement" extra="— compte à rebours + message de connexion">
            <HomeLaunchManager settings={siteSettings} refetch={refetchSite} />
          </Section>

            <Section title="Annonces aux visiteurs" extra="— préviens d'une nouveauté"><AnnouncementsManager /></Section>
            <Section title="Messages de bienvenue" extra="— la bulle du lapin"><WelcomeMessagesManager /></Section>
            <Section title="Catégories"><CategoryManager /></Section>
            <Section title="Abonnés newsletter"><SubscribersManager /></Section>

        </>)}

        <p className="mt-4 text-xs text-center" style={{ color: "var(--text-secondary)" }}>Astuce : installe Stationexus via « Ajouter à l'écran d'accueil ».</p>
       </section>
      </main>
    </div>
  );
}

function UiSoundPicker({ theme, soundPack, setPack, themeSfx = {}, setThemeSfx }) {
  const base = baseOfTheme(theme);
  const auto = SOUND_PACKS.find((p) => p.key === packForTheme(base));
  const opts = [{ key: "auto", label: "Par défaut", hint: `Son du thème · ${auto?.label}` }, ...SOUND_PACKS, { key: "silence", label: "Silence", hint: "Aucun son, sur tous les thèmes" }];
  const lastHover = useRef(0);
  const cur = soundPack === "silence" ? "silence" : themeSfx[theme] || "auto";
  const hover = (k) => { const n = Date.now(); if (k === "silence" || n - lastHover.current < 120) return; lastHover.current = n; playUiSound("hover", k === "auto" ? packForTheme(base) : k); };
  // Le choix s'applique au thème actif ; chaque autre thème garde son propre son
  const pick = (k) => { if (k === "silence") { setPack("silence"); return; } setPack("auto"); setThemeSfx?.(theme, k); playUiSound("select", k === "auto" ? packForTheme(base) : k); };
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" data-testid="ui-sound-grid">
      {opts.map((o) => {
        const on = cur === o.key;
        return (
          <button key={o.key} data-testid={`ui-sound-${o.key}`} onClick={() => pick(o.key)} onMouseEnter={() => hover(o.key)}
            className="text-left px-4 py-3 border transition-transform hover:-translate-y-0.5"
            style={{ borderColor: on ? "var(--brand)" : "var(--border-c)", background: on ? "color-mix(in srgb,var(--brand) 12%,transparent)" : "transparent", borderRadius: "var(--radius-base)", color: "var(--text-primary)" }}>
            <div className="font-semibold text-sm">{o.label}</div>
            <div className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>{o.hint}</div>
          </button>
        );
      })}
    </div>
  );
}

function SiteIdentity() {
  const { data: settings, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [v, setV] = useState(() => Date.now());
  const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (settings) setDesc(settings.site_description || ""); }, [settings?.site_description]); // eslint-disable-line
  const toPng = (file) => new Promise((res, rej) => {
    const img = new Image(); img.onerror = rej;
    img.onload = () => { const side = Math.min(img.width, img.height), c = document.createElement("canvas"); c.width = c.height = 512;
      c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 512, 512); res(c.toDataURL("image/png")); };
    img.src = URL.createObjectURL(file);
  });
  // Rafraîchit l'onglet tout de suite (sinon le navigateur garde l'ancienne icône en cache)
  const refreshTab = (t) => document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach((l) => { const u = new URL(l.href, window.location.href); u.searchParams.set("v", t); l.href = u.toString(); });
  const putIcon = async (data, label) => { setBusy(true); try { await api.put("/site/icon", { data }); const t = Date.now(); setV(t); refreshTab(t); toast.success(label ? `Favicon « ${label} » appliqué` : data ? "Nouvelle icône enregistrée" : "Icône Station Nexus rétablie"); } catch { toast.error("Image invalide ou trop lourde"); } setBusy(false); };
  const [picked, setPicked] = useState(() => { try { return localStorage.getItem("sx_favicon_pick") || ""; } catch { return ""; } });
  const pickFav = async (f) => { if (f.base) { await putIcon(""); setPicked("stationexus"); try { localStorage.setItem("sx_favicon_pick", "stationexus"); } catch {} return; } try { await putIcon(await faviconPng(f.src), f.label); setPicked(f.key); try { localStorage.setItem("sx_favicon_pick", f.key); } catch {} } catch { toast.error("Le favicon n'a pas pu être créé"); } };
  const onIcon = async (file) => { if (!file) return; try { await putIcon(await toPng(file)); setPicked(""); try { localStorage.removeItem("sx_favicon_pick"); } catch {} } catch { toast.error("Image invalide"); } };
  const saveDesc = async () => { await updateSettings({ ...settings, site_description: desc.trim() }); toast.success("Description enregistrée"); refetch(); };
  const fs = { borderColor: "var(--border-c)", borderRadius: "var(--radius-base)", background: "var(--bg-secondary)", color: "var(--text-primary)" };
  return (
    <div className="flex flex-col md:flex-row gap-6">
      <div className="flex items-center gap-4">
        <img key={v} src={FAVICONS.find((f) => f.key === picked)?.src || `${API}/site/icon?size=128&v=${v}`} onError={(e) => { if (!e.currentTarget.dataset.fb) { e.currentTarget.dataset.fb = "1"; e.currentTarget.src = DEFAULT_FAVICON; } }} alt="Icône du site" data-testid="site-icon-preview" className="w-20 h-20 object-cover" style={{ borderRadius: 18, border: "1px solid var(--border-c)" }} />
        <div className="flex flex-col gap-2">
          <label className="text-sm px-3 py-2 border cursor-pointer text-center" style={fs} data-testid="site-icon-upload-label">
            {busy ? "Envoi…" : "Changer l'icône"}
            <input type="file" accept="image/*" hidden data-testid="site-icon-input" onChange={(e) => onIcon(e.target.files?.[0])} />
          </label>
          <button type="button" className="text-xs" style={{ color: "var(--text-secondary)" }} data-testid="site-icon-reset" onClick={() => { putIcon(""); setPicked(""); try { localStorage.removeItem("sx_favicon_pick"); } catch {} }}>Rétablir l'icône par défaut</button>
        </div>
      </div>
      <div className="flex-1">
        <p className="text-xs mb-2" style={{ color: "var(--text-secondary)", letterSpacing: ".12em" }}>FAVICON · LE LAPIN ET SES VARIANTES</p>
        <div className="grid gap-2 mb-5" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(92px,1fr))" }} data-testid="favicon-gallery">
          {FAVICONS.map((f) => (
            <button key={f.key} type="button" disabled={busy} onClick={() => pickFav(f)} title={f.hint} data-testid={`favicon-${f.key}`}
              className="flex flex-col items-center gap-1.5 p-2 border transition-transform hover:-translate-y-0.5"
              style={{ borderColor: picked === f.key ? "var(--brand)" : "var(--border-c)", background: picked === f.key ? "color-mix(in srgb,var(--brand) 12%,transparent)" : "transparent", borderRadius: "var(--radius-base)", color: "var(--text-primary)" }}>
              <span className="flex items-end gap-1.5"><img src={f.src} alt="" className="w-12 h-12" style={{ borderRadius: 10 }} /><img src={f.src} alt="" className="w-4 h-4" /></span>
              <span className="text-xs">{f.label}</span>
            </button>
          ))}
        </div>
        <textarea data-testid="site-description-input" value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} maxLength={300}
          className="w-full px-4 py-3 border outline-none text-sm" style={fs} placeholder="Description affichée sur Google et dans les aperçus de lien" />
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{desc.length}/300 · idéal : 120 à 160 caractères</span>
          <button type="button" data-testid="site-description-save" onClick={saveDesc} className="text-sm px-4 py-2" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}>Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

// Volume des sons d'ambiance (pluie, vent, feu… des thèmes), séparé de la musique
function AmbientVolume() {
  const amb = useAmbient();
  return (
    <div className="mt-5" data-testid="ambient-volume">
      <div className="flex items-center justify-between gap-3">
        <label className="text-xs uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>Volume de l'ambiance ({amb.muted ? "coupée" : `${Math.round(amb.vol * 100)}%`})</label>
        <button type="button" data-testid="ambient-mute" onClick={() => setAmbientMuted(!amb.muted)} className="text-xs px-3 py-1 border" style={{ color: amb.muted ? "var(--brand)" : "var(--text-secondary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }}>{amb.muted ? "Remettre" : "Couper"}</button>
      </div>
      <input data-testid="ambient-volume-slider" type="range" min="0" max="1" step="0.05" value={amb.vol} onChange={(e) => { setAmbientVol(parseFloat(e.target.value)); if (amb.muted) setAmbientMuted(false); }} className="w-full mt-2" style={{ accentColor: "var(--brand)" }} />
      <p className="text-[11px] mt-1" style={{ color: "var(--text-secondary)" }}>Pluie, vent, feu de bois… les sons qui accompagnent certains thèmes.</p>
    </div>
  );
}

// Le son du lancement d'une œuvre (Nexus), un par format : on écoute en cliquant, le choix est gardé
// Réservé à l'admin : le son de lancement de chaque format, enregistré pour toute la station (les visiteurs l'entendent)
function LaunchSoundPick({ vol }) {
  const qc = useQueryClient();
  const settings = useLaunchSync();
  const [cur, setCur] = useState(() => Object.fromEntries(LAUNCH_FORMATS.map(([f]) => [f, getLaunchSound(f)])));
  useEffect(() => { if (settings) setCur(Object.fromEntries(LAUNCH_FORMATS.map(([f]) => [f, settings.launch_sounds?.[f] || getLaunchSound(f)]))); }, [settings]);
  const pick = async (f, k) => {
    const next = { ...cur, [f]: k }; setCur(next); setStationLaunchSounds(next);
    if (k !== "none") playLaunch(Math.max(vol, 0.4), k);
    try { await updateSettings({ ...(settings || {}), launch_sounds: next }); qc.invalidateQueries({ queryKey: ["settings"] }); toast.success("Son enregistré pour toute la station"); }
    catch (_) { toast.error("Son non enregistré (reconnecte-toi en admin)"); }
  };
  return (
    <div className="mt-2" data-testid="launch-sound-pick">
      <label className="text-xs uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>Son du lancement (quand une œuvre s'ouvre) · pour tous les visiteurs</label>
      {LAUNCH_FORMATS.map(([f, name]) => (
        <div key={f} className="mt-3">
          <p className="text-[11px] uppercase tracking-widest mb-1" style={{ color: "var(--text-secondary)" }}>{name}</p>
          <div className="flex flex-wrap gap-2">
            {[...LAUNCH_SOUNDS, { k: "none", t: "Aucun", d: "Lancement silencieux" }].map((o) => (
              <button key={o.k} type="button" onClick={() => pick(f, o.k)} title={o.d} data-testid={`launch-sound-${f}-${o.k}`}
                className="px-3 py-2 border text-sm" style={{ borderColor: cur[f] === o.k ? "var(--brand)" : "var(--border-c)", background: cur[f] === o.k ? "color-mix(in srgb, var(--brand) 14%, transparent)" : "transparent", color: "var(--text-primary)" }}>
                {o.t}
              </button>
            ))}
          </div>
        </div>
      ))}
      <p className="text-[11px] mt-2" style={{ color: "var(--text-secondary)" }}>{LAUNCH_SOUNDS.map((o) => `${o.t} : ${o.d.toLowerCase()}`).join(" · ")}.</p>
    </div>
  );
}

// Sauvegarde complète : œuvres, chapitres, journal, atelier, réglages, abonnés… (sans mots de passe ni paiements)
function BackupBox() {
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try { await downloadBackup(); toast.success("Sauvegarde téléchargée : range-la en lieu sûr (disque, Drive…)"); }
    catch (e) { toast.error(e?.response?.status === 404 ? "Le serveur n'a pas encore cette mise à jour (à déployer sur Emergent)" : "Sauvegarde impossible pour l'instant"); }
    setBusy(false);
  };
  return (
    <div data-testid="backup-box">
      <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>Un fichier qui contient tout le contenu de la station : œuvres et chapitres, journal de bord, tout l'atelier (fiches, univers, tâches, Salon), réglages, newsletters et abonnés, commentaires. Sans les mots de passe ni les paiements. Les fichiers lourds (vidéos, musiques importées) restent sur le stockage et n'y sont pas copiés.</p>
      <button onClick={go} disabled={busy} className="flex items-center gap-2 px-4 py-2.5 border text-sm" style={{ color: "var(--text-primary)", borderColor: "var(--border-c)" }} data-testid="backup-download">
        <IoDownloadOutline /> {busy ? "Préparation…" : "Télécharger la sauvegarde"}
      </button>
      <p className="text-xs mt-2" style={{ color: "var(--text-secondary)" }}>Conseil : une fois par mois, et avant chaque grosse mise à jour.</p>
    </div>
  );
}


// Nexus OS : l'éditeur qui compose la Station (blocs, menu, mouvement, décor, couleurs…), ouvert depuis les Paramètres
function NexusOsEntry() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 mb-4 border" style={{ background: "var(--bg-secondary)", borderColor: "color-mix(in srgb,var(--brand) 45%,var(--border-c))", borderRadius: "var(--radius-base)" }} data-testid="settings-nexus-os">
      <span><span className="block font-display text-xl" style={{ color: "var(--text-primary)" }}>Nexus OS</span>
        <span className="block text-sm" style={{ color: "var(--text-secondary)" }}>Compose la Station : blocs de l'accueil, menu, mouvement, décor, souris, couleurs et polices.</span></span>
      <button onClick={() => setOpen(true)} className="px-4 py-2.5 font-semibold text-sm" style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }} data-testid="settings-open-nexus-os">Ouvrir Nexus OS</button>
      {open && createPortal(<Suspense fallback={null}><ThemeStudio onClose={() => setOpen(false)} /></Suspense>, document.body)}
    </div>
  );
}

// Paramètres › Dev : la même page que dans l'Atelier (patch notes, backlog, fonctionnement), sur les données du compte
function DevSection() {
  const at = useAtelier();
  return <div className="rl-dev" data-testid="settings-dev"><DevLogView at={at} /></div>;
}
