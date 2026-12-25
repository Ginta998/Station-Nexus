import { Attente } from "@/components/Reponse";
import { DEFAULT_FAVICON, FAVICONS, faviconPng } from "@/lib/favicons";
import { SecoursForm } from "@/components/equipe/SayuriGarde";
import { useLaunchSync } from "@/lib/launchSound";
import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import { MyData, ReportsAdmin } from "@/components/PrivacyTools";
import PaiementsCreateur from "@/components/PaiementsCreateur";
import { ICI } from "@/lib/station";
import EquipeReglages from "@/components/equipe/EquipeReglages";
import SecuriteVisiteur from "@/components/equipe/SecuriteVisiteur";
import Dialogue from "@/components/equipe/Dialogue";
import { SAYURI_PUBLIC } from "@/data/equipe/sayuri";
import { RULE_EQUIPE } from "@/data/equipe";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IoArrowBack, IoCheckmarkCircle, IoAddOutline, IoTrashOutline, IoCloudUploadOutline, IoPlay, IoDownloadOutline, IoVolumeMute, IoVolumeHigh, IoStar, IoStarOutline, IoShuffle, IoArrowUp, IoArrowDown, IoImageOutline, IoColorPaletteOutline, IoMusicalNotes, IoPersonOutline, IoShieldHalfOutline , IoDocumentTextOutline } from "react-icons/io5";
import { toast } from "sonner";
import { raison } from "@/lib/raison";
import { useThemeList, themeDef } from "@/lib/themeStore";
import { decorOf } from "@/lib/decors";
import { UI_SCALES } from "@/lib/uiScale";
import { getCover, setCover, fileToCover, registerAmbiences } from "@/lib/covers";
import { playSon, playMoment, sonNom, setBranchements, SONS_LISTE, SOUND_PACKS, configureSound, playUiSound } from "@/lib/sound";
import { PACKS_UI, branchementsDuPack, precharger } from "@/lib/sonsPrives";
import AlbumImport from "@/components/AlbumImport";
import { loadMusicStatus, hasTrack } from "@/lib/albums";
import ClavierChoix from "@/components/ClavierChoix";
import { FAMILLES } from "@/data/branchements";
import { SON_GROUPES } from "@/lib/sonGroupes";
import { DEFAULT_WELCOME_MESSAGES } from "@/lib/social";
import { useAmbient, setAmbientVol, setAmbientMuted } from "@/lib/ambient";
import MobileMenu from "@/components/MobileMenu";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import {
  listAmbiences, createAmbience, updateAmbience, uploadAmbienceAudio, deleteAmbience, ambienceUrl,
  listCategories, createCategory, updateCategory, deleteCategory,
  listSubscribers, deleteSubscriber, getSettings, updateSettings, api, API,

  listAnnouncements, createAnnouncement, deleteAnnouncement, listCreations, emailStatus,
  getLibrary, getMembershipPlan, pushTest, downloadBackup, posterUrl, notifsMail } from "@/lib/api";
import { SpineDialog } from "@/components/atelier/AlexCore";
import { kindOfCreation } from "@/lib/jaquette";
import { CREDITS } from "@/data/credits";
import AlbumBrowser, { useMusicStatus } from "@/components/AlbumBrowser";
import { IoArrowForward } from "react-icons/io5";
import { pushSupported, getPermission, getNotifPref, getSoundPref, setSoundPref, enablePush, updatePref, disablePush, isSubscribed } from "@/lib/push";
import { IoPhonePortraitOutline, IoSaveOutline, IoSparkles, IoMoonOutline, IoSunnyOutline, IoPartlySunnyOutline } from "react-icons/io5";
import { ficheMode, setFicheMode, nextFicheMode } from "@/lib/ficheTheme";
import Celebration from "@/components/Celebration";
import LiveUpdates from "@/components/LiveUpdates";
import { TOUR_STEPS } from "@/lib/tourSteps";
import "@/components/editor.css";
import { EXPERIENCES, useExperience, setExperience, worldAmbientAuto, setWorldAmbientAuto } from "@/lib/experience";
import { eco, setEco } from "@/lib/eco";
import Demarrage from "@/components/settings/Demarrage";
import { poserSaisons } from "@/components/Saison";
const ThemeStudio = lazy(() => import("@/components/ThemeStudio"));

const fs = { background: "var(--bg-primary)", color: "var(--text-primary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" };
export const Section = ({ title, extra, children }) => (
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
const THEME_FAMS = [["nouveaux", "Nouveaux"], ["nature", "Ciel & nature"], ["ville", "Ville & néons"], ["espace", "Espace"], ["tableaux", "Tableaux"]];
const NOUVEAUX = ["os-hiver-neige", "os-hiver-crepuscule", "os-hiver-lune", "os-hiver-villes", "os-terres", "os-brumes", "os-neo"];
const FAM_OF = { ...Object.fromEntries(NOUVEAUX.map((k) => [k, "nouveaux"])), "os-stx-creme": "ville", "os-stx-bleu": "ville", "os-stx-anthracite": "ville", "os-seance": "ville", "os-tokyo": "ville", "os-labo": "ville", "os-holo": "ville", "os-retro": "ville", "os-cosmos": "espace", "os-orbite": "espace", "os-royaume": "nature" };
function themeFam(k, over = {}) {
  if (over[k] && THEME_FAMS.some(([f]) => f === over[k])) return over[k];
  if (FAM_OF[k]) return FAM_OF[k];
  const b = themeDef(k)?.bg; const dec = b?.type === "compose" ? decorOf(b.layers?.decor) : null;
  if (dec?.fam === "tableaux") return "tableaux";
  if (dec?.fam === "ville") return "ville";
  if (b?.type === "scene" || /cosmos|espace|space|star|galax/i.test(b?.layers?.decor || "")) return "espace";
  return "nature";
}
export function ThemeAccordion({ themes, theme, isAdmin, defTheme, hasard, onPick, onDefault, onHasard, fams = {}, onFam }) {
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

      {!user.plateforme && <QuestionSecours />}
      <button data-testid="account-logout" onClick={logout} className="px-5 py-2 border text-sm" style={bx}>Se déconnecter</button>
    </div>
  );
}

// la question de secours : Sayuri la pose si une connexion paraît suspecte. La changer demande le mot de passe.
function QuestionSecours() {
  const { user, updateUser } = useAuth();
  const [edit, setEdit] = useState(false);
  return (
    <div className="mb-5" data-testid="account-secours">
      <p className="font-display text-base mb-1" style={{ color: "var(--text-primary)" }}>Question de secours</p>
      <p className="text-sm mb-2" style={{ color: "var(--text-secondary)" }}>{user.secours_set ? "Choisie. Sayuri la posera si quelqu'un tente d'entrer à ta place." : "Pas encore choisie : sans elle, Sayuri ne peut pas vérifier que c'est bien toi."}</p>
      {edit ? <div className="sg-form sg-auth" style={{ maxWidth: 440 }}><SecoursForm demandeMdp={!!user.secours_set} onDone={() => { updateUser({ ...user, secours_set: true }); setEdit(false); toast.success("Question de secours enregistrée"); }} /></div>
        : <button className="text-sm underline" style={{ color: "var(--brand)" }} onClick={() => setEdit(true)}>{user.secours_set ? "Changer ma question" : "Choisir ma question"}</button>}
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

// le créateur : les commentaires sur ses créations arrivent aussi par mail (au plus un par heure) ; il peut le couper
function MailCommentaires() {
  const { isAdmin } = useApp();
  const [on, setOn] = useState(() => { try { return localStorage.getItem("nx-notif-mail") !== "0"; } catch (_) { return true; } });
  if (!isAdmin) return null;
  const set = async (v) => { setOn(v); try { localStorage.setItem("nx-notif-mail", v ? "1" : "0"); await notifsMail(v); toast.success(v ? "Tu recevras un mail pour les nouveaux commentaires" : "Plus de mail pour les commentaires"); } catch (_) { toast.error("Réglage non enregistré"); } };
  return (
    <label className="flex items-center justify-between gap-3 p-3 border mb-4 cursor-pointer" style={{ borderColor: "var(--border)", borderRadius: "var(--radius-base)", background: "var(--bg-secondary)" }} data-testid="notif-mail-commentaires">
      <span className="text-sm" style={{ color: "var(--text-primary)" }}>Les commentaires sur mes créations, aussi par mail
        <span className="block text-xs" style={{ color: "var(--text-secondary)" }}>Au plus un mail par heure. Dans la Station, un bandeau t'attend toujours à l'arrivée.</span></span>
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--brand)" }} />
    </label>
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
      <MailCommentaires />
      <p className="text-xs mb-4" style={{ color: "var(--text-secondary)" }} data-testid="notif-explain">Les notifications te préviennent des messages du salon (selon le choix ci-dessous) et, si tu es le créateur, des commentaires sur tes créations. En les activant, tu acceptes de recevoir ces alertes sur cet appareil ; tu peux les couper à tout moment.</p>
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

// le mode économe (lib/eco.js) : moins d'effets pour un appareil qui peine ; l'Équipe le propose quand la Station rame
function ModeEconome({ fs }) {
  const [on, setOn] = useState(eco());
  return (
    <label className="flex items-center justify-between gap-3 p-3 border cursor-pointer mt-2" style={{ ...fs, background: "var(--bg-secondary)" }} data-testid="toggle-eco">
      <span className="text-sm" style={{ color: "var(--text-primary)" }}>Mode économe <span className="block text-xs" style={{ color: "var(--text-secondary)" }}>Moins d'effets (curseur, particules, décor de saison, flous) pour un appareil qui peine. Les œuvres n'en souffrent pas.</span></span>
      <input type="checkbox" checked={on} onChange={(e) => { setOn(e.target.checked); setEco(e.target.checked); }} style={{ accentColor: "var(--brand)", width: 18, height: 18 }} />
    </label>
  );
}

// les décors de saison (neige, lucioles, pétales, Bonne année) : le même réglage que Paramètres › Équipe, là où on le cherche
function DecorsSaison({ fs }) {
  const [on, setOn] = useState(() => { try { return localStorage.getItem("sx_saisons") !== "off"; } catch (_) { return true; } });
  const { isAdmin } = useApp();
  const set = (v) => { setOn(v); poserSaisons(v, isAdmin); };
  return (
    <label className="flex items-center justify-between gap-3 p-3 border cursor-pointer " style={{ ...fs, background: "var(--bg-secondary)" }} data-testid="toggle-saisons">
      <span className="text-sm" style={{ color: "var(--text-primary)" }}>Décors de saison <span className="block text-xs" style={{ color: "var(--text-secondary)" }}>La guirlande et la neige à Noël, les confettis du nouvel an, les lucioles d'Halloween, les pétales du printemps. Sur la Station et au Marketplace.</span></span>
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} style={{ accentColor: "var(--brand)", width: 18, height: 18 }} />
    </label>
  );
}

// 19 déc. (Brichel) : chaque créateur choisit ses étagères d'accueil, en objets ou en cartes ; rien d'autre ne change
const ETAGERES = [["objets", "Objets", "本", "Tes œuvres deviennent des objets : livres, VHS, cassettes, vinyles, rangés sur leurs étagères."], ["cartes", "Cartes", "札", "Tes œuvres s'affichent en cartes : l'affiche de chacune en grand, sur les mêmes étagères."]];
function EtageresChoix({ fs, sfx }) {
  const [v, setV] = useState(null);
  useEffect(() => { getSettings().then((s) => setV(((s?.demarrage || {}).etageres || s?.etageres) === "cartes" ? "cartes" : "objets")).catch(() => setV("objets")); }, []);
  const choisir = async (k) => { setV(k); sfx?.("select");
    try { const s = await getSettings(); // rangé aussi dans « demarrage » (champ libre) : le serveur Emergent garde ce choix même s'il ne connaît pas encore « etageres »
      await updateSettings({ ...s, etageres: k, experience: "nexus", demarrage: { ...(s?.demarrage || {}), etageres: k } }); if (s?.experience !== "nexus") setExperience("nexus"); window.dispatchEvent(new CustomEvent("sx-settings")); toast.success(k === "cartes" ? "Étagères en cartes" : "Étagères en objets"); } catch (_) { toast.error("Le choix n'a pas pu être enregistré."); } };
  return (<Section title="Les étagères de l'accueil" extra="— pour tous tes visiteurs ; seules les étagères changent">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" data-testid="etageres-grid">
      {ETAGERES.map(([k, l, kj, d]) => (
        <button key={k} data-testid={`etageres-${k}`} onClick={() => choisir(k)} className="relative text-left p-4 transition-transform hover:scale-[1.02]" style={{ ...fs, background: "var(--bg-secondary)", outline: v === k ? "2px solid var(--brand)" : "none" }}>
          <div className="flex items-baseline justify-between"><span className="font-display text-xl" style={{ color: "var(--text-primary)" }}>{l}</span><span style={{ color: "var(--text-secondary)" }}>{kj}</span></div>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>{d}</p>
          {v === k && <span className="flex items-center gap-1 text-xs mt-2" style={{ color: "var(--brand)" }}><IoCheckmarkCircle /> Active</span>}
        </button>))}
    </div>
  </Section>);
}

export default function Settings() {
  useEffect(() => { try { playMoment("parametres_ouvrir"); } catch (_) { /* rien */ } }, []);
  const THEMES = useThemeList();
  const nav = useNavigate();
  const { theme, setTheme, isAdmin, realAdmin, musicVolume, setMusicVolume, uiVolume, setUiVolume, muted, toggleMute, sfx,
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
  const [setMode, setSetMode] = useState(() => ficheMode()); const setDark = setMode === "noir";
  const toggleSetDark = () => setSetMode((m) => { const n = nextFicheMode(m); setFicheMode(n); return n; });
  const experience = useExperience();
  const TABS = [
    { key: "apparence", label: "Apparence", icon: <IoColorPaletteOutline size={15} /> },
    { key: "son", label: "Son", icon: <IoMusicalNotes size={15} /> },
    { key: "demarrage", label: "Démarrage", icon: <IoPlay size={15} /> },
    { key: "bunny", label: "Équipe", icon: <IoSparkles size={15} /> },
    { key: "compte", label: "Compte", icon: <IoPersonOutline size={15} /> },
    { key: "securite", label: "Sécurité", icon: <IoShieldHalfOutline size={15} /> },
    { key: "legal", label: "Légal", icon: <IoDocumentTextOutline size={15} /> },
    { key: "admin", label: "Admin", icon: <IoShieldHalfOutline size={15} />, admin: true },
    { key: "maj", label: "Mises à jour", icon: <IoCloudUploadOutline size={15} />, admin: true },
  ];
  const tabs = TABS.filter((t) => !t.admin || isAdmin);
  useEffect(() => { if (!tabs.some((t) => t.key === tab)) setTabRaw("apparence"); }, [isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps
  const ti = Math.max(0, tabs.findIndex((t) => t.key === tab));
  return (
    // Les paramètres de la station, rangés comme l'atelier de l'œuvre (esprit Rhine Lab) : sections numérotées à gauche
    <div className={"rl rl-set" + (setDark ? " rl-dark" : " rl-" + setMode)} style={{ "--rl-acc": "var(--brand)" }} data-testid="settings-page">
      <header className="rl-top">
        <button type="button" className="rl-ico" data-testid="settings-back" onClick={() => { sfx("back"); nav("/"); }} aria-label="Retour à l'accueil"><IoArrowBack size={18} /></button>
        <div className="rl-brand"><small>STATION NEXUS · PARAMÈTRES</small><b>Paramètres</b></div>
        <div className="rl-top-acts">
          <button type="button" className="rl-ico" onClick={toggleSetDark} title={"Ambiance : " + setMode + " (touche pour changer)"} aria-label={"Ambiance " + setMode + ", passer à la suivante"} data-testid="settings-dark">{setMode === "blanc" ? <IoSunnyOutline size={17} /> : setMode === "beige" ? <IoPartlySunnyOutline size={17} /> : <IoMoonOutline size={17} />}</button>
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
        {isAdmin && <EtageresChoix fs={fs} sfx={sfx} />}
        {false && isAdmin && <Section title="Expérience" extra="— la manière de parcourir la station, pour tous les visiteurs">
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

        {/* décors de saison : Marketplace seulement (19 déc.), plus de réglage ici */}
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
            <ModeEconome fs={fs} />
        </Section>

        <Section title="Crédits" extra="— les artistes derrière l'apparence">
          <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>Portraits, icônes, interfaces, décors et tableaux de la Station viennent d'artistes qui partagent leur travail. Merci à eux.</p>
          <CreditList cat="apparence" testid="credits" />
        </Section>

        </>)}

        {/* Démarrage : le même réglage que dans l'Atelier (Réglages › Démarrage). L'écran de démarrage de Station Nexus (Bunny) pour le compte de la plateforme. */}
        {tab === "demarrage" && (<>
          {realAdmin && <Section title="Écran de démarrage" extra="— le splash de Station Nexus, avec Bunny"><Demarrage part="nexus" /></Section>}
          <Section title="Entrées et lancement" extra="— l'entrée de ta Station, de ton Atelier, le lancement d'une œuvre"><Demarrage part="atelier" /></Section>
        </>)}

        {tab === "son" && (<>
        {isAdmin && <Section title="Le son de l'interface" extra="— pour toute ta Station"><BranchementsPick vol={muted ? 0 : uiVolume} /></Section>}
        {/* Une seule façon de régler chaque son : le volume ici, les sons de l'interface moment par moment, la musique à part */}
        <Section title="Volume" extra="— pour toi, sur cet appareil">
          <button data-testid="mute-all" onClick={() => { toggleMute(); }} className="flex items-center gap-2 px-4 py-2.5 border mb-5" style={{ ...fs, color: muted ? "var(--brand)" : "var(--text-primary)" }}>
            {muted ? <IoVolumeMute /> : <IoVolumeHigh />} {muted ? "Son coupé — réactiver" : "Couper tous les sons"}
          </button>
          <label className="text-xs uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>Musique, albums ({Math.round(musicVolume * 100)}%)</label>
          <input data-testid="music-volume-slider" type="range" min="0" max="1" step="0.05" value={musicVolume} onChange={(e) => setMusicVolume(parseFloat(e.target.value))} className="w-full mt-2 mb-5" style={{ accentColor: "var(--brand)" }} />
          <label className="text-xs uppercase tracking-widest" style={{ color: "var(--text-secondary)" }}>Sons de l'interface ({Math.round(uiVolume * 100)}%)</label>
          <input data-testid="ui-volume-slider" type="range" min="0" max="1" step="0.05" value={uiVolume} onChange={(e) => { setUiVolume(parseFloat(e.target.value)); }} onMouseUp={() => sfx("select")} onTouchEnd={() => sfx("select")} className="w-full mt-2" style={{ accentColor: "var(--brand)" }} />
          <AmbientVolume />
        </Section>
        <Section title="Le son du clavier" extra="— à ton goût, dans ce navigateur"><ClavierChoix /></Section>

        <Section title="La musique" extra="— albums et ambiances">
          <p className="text-[12px] mb-3" style={{ color: "var(--text-secondary)" }}>Rien à voir avec les sons de l'interface : ici, ce sont des morceaux qui durent. Une seule musique joue à la fois.</p>
          <h3 className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--text-secondary)" }}>Les albums</h3>
          <AlbumBrowser admin />
          <h3 className="text-xs uppercase tracking-widest mt-6 mb-2" style={{ color: "var(--text-secondary)" }}>Les pistes et ambiances</h3>
          <AmbienceManager />
        </Section>

        <Section title="Crédits" extra="— les artistes derrière le son">
          <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>Bruitages, musiques et sons d'ambiance : qui les a faits, sous quelle licence, et où les retrouver.</p>
          <CreditList cat="son" testid="credits-son" />
        </Section>
        </>)}

        {tab === "securite" && (
        <Section title="Sécurité" extra="— Sayuri, de l'Équipe Nexus">
          <div style={{ maxWidth: 560 }}><Dialogue who="sayuri" script={SAYURI_PUBLIC} ctx={{ h: new Date().getHours(), admin: !!isAdmin }} place="parametres" creator={!!isAdmin} inline testid="set-sayuri"
            onAction={(a) => { if (a === "page-securite") window.dispatchEvent(new Event("nx-securite")); }} /></div>
          {isAdmin && <button className="text-sm px-4 py-2 border mt-3" style={{ color: "var(--text-primary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }} onClick={() => window.dispatchEvent(new Event("nx-securite"))} data-testid="set-open-securite">Ouvrir ma page Sécurité</button>}
          <SecuriteVisiteur />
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
        <Section title="L'Équipe Nexus" extra="— tes guides">
          <EquipeReglages />
        </Section>

        <Section title="Visite guidée" extra="— la Station page par page">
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
        {ICI && <Section title="Recevoir mes paiements" extra="— ventes et abonnements de ta Station">
          <PaiementsCreateur />
        </Section>}
        <Section title="Tour de contrôle" extra="— diriger toute la Station">
          <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>Comptes, modération, Sentinelle, journal, données, et « À remplir » (informations légales, sécurité, expérience) : tout se pilote depuis la tour de contrôle, avec Sayuri.</p>
          <button onClick={() => nav("/tour")} className="text-sm px-4 py-2 border" style={{ color: "var(--text-primary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }} data-testid="admin-tour">Ouvrir la tour de contrôle</button>
        </Section>
        <Section title="Identité du site" extra="— favicon & description (Google, appli, liens partagés)">
          <SiteIdentity />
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


// Les branchements : le son de chaque moment de la Station (splash, entrer dans un univers, quêtes, Équipe, Effaceurs, tour, gestes…).
// Réservé à l'admin, entendu par tous. Candy est l'identité, Next Gen UI les machines ; les compositions superposent plusieurs sons.
const MOMENTS_DEF = Object.fromEntries(FAMILLES.flatMap((f) => f.m.map((m) => [m.k, m.def])));
// la liste de tous les sons vit dans lib/sonGroupes (partagée avec Réglages › Démarrage)
// où trouver l'image de chaque son de jeux : SteamGridDB pour les jeux, Wikipédia pour les consoles
const IMG_PACK = { ffxiv: { sgdb: "Final Fantasy XIV Online" }, ff13: { sgdb: "Final Fantasy XIII" }, nier: { sgdb: "NieR:Automata" }, cyberpunk: { sgdb: "Cyberpunk 2077" },
  "zelda-botw": { sgdb: "The Legend of Zelda: Breath of the Wild" }, persona5: { sgdb: "Persona 5 Royal" }, "pokemon-nb": { sgdb: "Pokémon Black Version" }, "animal-crossing": { sgdb: "Animal Crossing: New Horizons" },
  pipboy: { sgdb: "Fallout 4" }, xbox360: { wiki: "Xbox 360" }, ps5: { wiki: "PlayStation 5" }, switch: { wiki: "Nintendo Switch" } };
// la liste complète des sons, construite une fois (React la reconnaît d'un rendu à l'autre : pas de lenteur)
let TOUS_OPTS = null; const tousLesSonsOpts = () => TOUS_OPTS || (TOUS_OPTS = SON_GROUPES.filter(([, ids]) => ids.length).map(([g, ids]) => <optgroup key={g} label={g}>{ids.map((x) => <option key={g + x} value={x}>{sonNom(x)}</option>)}</optgroup>));
function BranchementsPick({ vol }) {
  const qc = useQueryClient();
  const settings = useLaunchSync();
  const { theme } = useApp();
  // 19 déc. : les clics suivent le thème (son pack : Bois pour Cozy, Piano pour Lanterne…) ou les sons de la Station
  const packTheme = themeDef(theme)?.sfx_pack; const nomPackTheme = packTheme && packTheme !== "auto" ? (SOUND_PACKS.find((x) => x.key === packTheme)?.label || "") : "";
  const modeSon = (settings?.demarrage || {}).ui_son === "station" ? "station" : "theme";
  const choisirMode = async (m) => { const dm = { ...(settings?.demarrage || {}) }; if (m === "station") dm.ui_son = "station"; else delete dm.ui_son; configureSound({ uiTheme: m !== "station" });
    qc.setQueryData(["settings"], { ...(settings || {}), demarrage: dm }); ecoute(m === "station" ? "s099" : ""); try { await updateSettings({ ...(settings || {}), demarrage: dm }); } catch (e) { toast.error("Réglage non enregistré : " + raison(e)); } };
  useMusicStatus(); // un pack importé est choisissable tout de suite
  const [imp, setImp] = useState(false); const [, majPacks] = useState(0);
  useEffect(() => { loadMusicStatus().then(() => majPacks((n) => n + 1)).catch(() => {}); }, [imp]);
  const packLa = (p) => p.files.some((f) => hasTrack(f));
  const [cur, setCur] = useState({});
  const [fam, setFam] = useState(FAMILLES[0].k);
  useEffect(() => { if (settings) setCur(settings.branchements || {}); }, [settings]);
  const ecoute = (id) => { if (vol > 0) playSon(id, { gain: Math.max(0.6, vol) }); };
  const pick = async (k, id) => {
    const next = { ...cur }; const m = FAMILLES.flatMap((f) => f.m).find((x) => x.k === k);
    if (!id || id === m?.def) delete next[k]; else next[k] = id;
    setCur(next); setBranchements(next); ecoute(id || m?.def);
    try { await updateSettings({ ...(settings || {}), branchements: next }); qc.invalidateQueries({ queryKey: ["settings"] }); toast.success("Son enregistré pour toute la station"); }
    catch (e) { toast.error("Son non enregistré : " + raison(e)); }
  };
  const f = FAMILLES.find((x) => x.k === fam) || FAMILLES[0];
  // partir d'une identité : remplit tous les moments d'un coup (on peut ensuite retoucher un moment)
  const tous = FAMILLES.flatMap((x) => x.m);
  const pack = (id) => (SONS_LISTE.find((x) => x.id === id) || {}).pack;
  const CLICS = ["survol", "choisir", "onglet", "clavier", "revenir", "ajouter", "erreur"];
  const candyDe = (m) => { const c = m.sug.find((x) => pack(x) === "candy"); if (c) return c; if (pack(m.def) === "candy") return m.def;
    if (CLICS.includes(m.k)) return m.k === "survol" || m.k === "clavier" ? "s038" : "s099";
    const memeFam = SONS_LISTE.find((x) => x.pack === "candy" && x.cat === (FAMILLES.find((ff) => ff.m.includes(m)) || {}).k); return memeFam ? memeFam.id : "s081"; };
  const identite = async (k) => {
    const next = k === "propose" ? {} : Object.fromEntries(tous.map((m) => [m.k, candyDe(m)]).filter(([mk, id]) => id && id !== MOMENTS_DEF[mk]));
    setCur(next); setBranchements(next); ecoute(k === "propose" ? "s003" : "s001");
    try { await updateSettings({ ...(settings || {}), branchements: next }); qc.invalidateQueries({ queryKey: ["settings"] }); toast.success(k === "propose" ? "Retour aux sons proposés (Candy, avec Next Gen UI pour les machines)" : "Tous les moments jouent Candy"); }
    catch (e) { toast.error("Sons non enregistrés : " + raison(e)); }
  };
  const nbCandy = tous.filter((m) => pack(cur[m.k] || m.def) === "candy").length;
  const appliquerPack = async (p) => {
    const next = { ...cur, ...branchementsDuPack(p) }; setCur(next); setBranchements(next); precharger(p);
    try { await updateSettings({ ...(settings || {}), branchements: next }); qc.invalidateQueries({ queryKey: ["settings"] }); toast.success(`${p.label} joue maintenant sur ${Object.keys(branchementsDuPack(p)).length} moments`); }
    catch (e) { toast.error("Sons non enregistrés : " + raison(e)); }
  };
  // la roulette des sons : chaque carte s'applique partout (les clics et les moments qu'elle sait jouer)
  const [roue, setRoue] = useState(false);
  const dm0 = settings?.demarrage || {}; const choix = dm0.ui_pack || (dm0.ui_son === "station" ? "nexus" : "theme");
  const teinte = (t) => { let h = 0; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const KJ_PACK = { cristal: "晶", crepuscule: "暮", sirene: "歌", grimoire: "書", piano: "琴", heros: "英", ames: "魂", sacre: "勇", minimal: "簡", moderne: "新", retro: "昔", bois: "木", scifi: "宙" };
  const enregistrer = async (dm, br) => { const neuf = { ...(settings || {}), demarrage: dm, ...(br ? { branchements: br } : {}) }; qc.setQueryData(["settings"], neuf);
    try { await updateSettings(neuf); } catch (e) { toast.error("Son non enregistré : " + raison(e)); } };
  const choisirSon = (c) => { const dm = { ...dm0, ui_pack: c.k }; delete dm.ui_son; let br = null;
    // le pack de jeux d'avant s'en va en entier (les moments retouchés à la main restent)
    const avant = PACKS_UI.find((p) => "p-" + p.key === dm0.ui_pack), sesSons = avant ? branchementsDuPack(avant) : {}; const reste = Object.fromEntries(Object.entries(cur).filter(([k, v]) => sesSons[k] !== v)); if (avant) br = reste;
    if (c.k === "theme") configureSound({ uiTheme: true, uiPack: "" });
    else if (c.k.startsWith("s-")) configureSound({ uiTheme: false, uiPack: c.k });
    else { configureSound({ uiTheme: false, uiPack: "" });
      if (c.k === "candy") br = Object.fromEntries(tous.map((m) => [m.k, candyDe(m)]).filter(([mk, id]) => id && id !== MOMENTS_DEF[mk]));
      else if (c.k === "nexus") br = {};
      else if (c.pack) { br = { ...reste, ...branchementsDuPack(c.pack) }; precharger(c.pack); } }
    if (br) { setCur(br); setBranchements(br); }
    enregistrer(dm, br); c.ecoute(); toast.success(`Son de l'interface : ${c.nom}`); };
  const [imgs, setImgs] = useState(() => { try { return JSON.parse(localStorage.getItem("nx-pack-img") || "{}"); } catch (_) { return {}; } });
  const GROUPES_SON = [
    ["La Station", [
      { k: "theme", nom: "Comme le thème", sous: nomPackTheme ? `Aujourd'hui : ${nomPackTheme}` : "Change avec le thème", kj: "景", h: 200, ecoute: () => packTheme && packTheme !== "auto" ? playUiSound("select", packTheme) : ecoute("s099") },
      { k: "candy", nom: "Candy", sous: "Instruments doux, piano", kj: "飴", h: 330, ecoute: () => ecoute("s001") },
      { k: "nexus", nom: "Le mélange Nexus", sous: "Candy et Next Gen UI", kj: "核", h: 10, ecoute: () => ecoute("s003") },
    ]],
    ["Ambiances", SOUND_PACKS.filter((x) => x.key.startsWith("s-")).map((x) => ({ k: x.key, nom: x.label, sous: "Enregistré", kj: KJ_PACK[x.key.slice(2)] || "音", h: teinte(x.key), ecoute: () => playUiSound("select", x.key) }))],
    ["Sons de jeux", PACKS_UI.map((p) => ({ k: "p-" + p.key, pack: p, img: imgs[p.key] || "", nom: p.label, sous: "Privé", kj: "遊", h: teinte(p.key), manque: !packLa(p), ecoute: () => { precharger(p); const l = p.roles.ouvrir || p.roles.choisir || []; if (l[0]) setTimeout(() => ecoute("p:" + l[0]), 350); } }))],
  ];
  const actuel = GROUPES_SON.flatMap(([, L]) => L).find((c) => c.k === choix) || GROUPES_SON[0][1][0];
  // 19 déc. : les sons de jeux illustrés par une vraie image, cherchée à l'ouverture (rien n'est rangé dans le dépôt) :
  // la bannière du jeu sur SteamGridDB (par le serveur, avec sa clé), la photo de la console sur Wikipédia ; gardée sur l'appareil
  useEffect(() => { if (!roue) return undefined; let vivant = true;
    PACKS_UI.forEach(async (p) => { if (imgs[p.key] !== undefined) return; const q = IMG_PACK[p.key]; if (!q) return; let u = "";
      try { if (q.wiki) { const d = await (await fetch(`https://fr.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=thumbnail&pithumbsize=480&titles=${encodeURIComponent(q.wiki)}`)).json(); u = Object.values(d.query?.pages || {})[0]?.thumbnail?.source || ""; }
        else { const r = (await api.get("/atelier/sgdb/search", { params: { q: q.sgdb, kind: "heroes" } })).data; u = r.items?.[0]?.thumb || r.items?.[0]?.url || ""; } } catch (_) { return; }
      if (!vivant || !u) return; setImgs((o) => { const n = { ...o, [p.key]: u }; try { localStorage.setItem("nx-pack-img", JSON.stringify(n)); } catch (_) { /* rien */ } return n; }); });
    return () => { vivant = false; }; }, [roue]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div data-testid="branchements-pick">
      {/* 19 déc. (Brichel : « c'est trop confus ; juste une roulette, plein de sons, tu choisis ») : un seul choix, le son de
          l'interface, parmi tous : le thème, Candy, le mélange de la Station, les ambiances (Crépuscule, Bois, Piano…) et les
          sons de jeux. Il s'applique partout, clics compris. Les tuiles des moments se retouchent ensuite, repliées. */}
      <button type="button" className="son-actuel" onClick={() => setRoue(true)} data-testid="son-actuel">
        <span className={"son-vis" + (actuel.img ? " img" : "")} style={{ "--h": actuel.h, ...(actuel.img ? { backgroundImage: `url("${actuel.img}")` } : {}) }}>{!actuel.img && actuel.kj}</span>
        <span className="son-actuel-tx"><small>Son de l'interface</small><b>{actuel.nom}</b><em>{actuel.sous}</em></span><i aria-hidden="true">Changer ▾</i>
      </button>
      {roue && createPortal(<div className="son-roue" role="dialog" aria-label="Choisir le son de l'interface" onClick={() => setRoue(false)} data-testid="son-roue">
        <div className="son-roue-p" onClick={(e) => e.stopPropagation()}>
          <header><b>Le son de l'interface</b><button type="button" onClick={() => setRoue(false)} aria-label="Fermer">✕</button></header>
          {GROUPES_SON.map(([g, L]) => L.length > 0 && <section key={g}><h4>{g}{g === "Sons de jeux" && <button type="button" className="son-imp" onClick={() => setImp((v) => !v)} data-testid="sons-prives-importer">{imp ? "Fermer l'import" : "Importer"}</button>}</h4>
            {g === "Sons de jeux" && imp && <div className="mb-3"><AlbumImport sons /></div>}
            <div className="son-cartes">{L.map((c) => (
              <span key={c.k} className={"son-carte" + (choix === c.k ? " on" : "") + (c.manque ? " manque" : "")}>
                <button type="button" onClick={() => (c.manque ? setImp(true) : choisirSon(c))} data-testid={`son-${c.k}`}>
                  <span className={"son-vis" + (c.img ? " img" : "")} style={{ "--h": c.h, ...(c.img ? { backgroundImage: `url("${c.img}")` } : {}) }}>{!c.img && c.kj}</span><b>{c.nom}</b><small>{c.manque ? "À importer" : c.sous}</small></button>
                {!c.manque && <button type="button" className="son-ec" onClick={() => c.ecoute()} aria-label={`Écouter ${c.nom}`}>▶</button>}
              </span>))}</div></section>)}
        </div></div>, document.body)}
      <details className="son-prives son-retouche">
        <summary><b>Retoucher un moment</b><small>Changer le son d'un moment précis : le splash, une quête, ouvrir un livre…</small><i aria-hidden="true">▾</i></summary>
        <div className="son-prives-in">
      <div className="flex flex-wrap gap-1 mb-3" role="group" aria-label="Familles de moments">
        {FAMILLES.map((x) => (
          <button key={x.k} type="button" onClick={() => setFam(x.k)} aria-pressed={fam === x.k} className="px-3 py-2 text-[13px]"
            style={{ background: fam === x.k ? "var(--text-primary)" : "color-mix(in srgb, var(--text-primary) 7%, transparent)", color: fam === x.k ? "var(--bg-primary)" : "var(--text-primary)", clipPath: "polygon(0 0,calc(100% - 7px) 0,100% 7px,100% 100%,0 100%)" }}>{x.t}</button>
        ))}
      </div>
      {/* 19 déc. (Brichel : « j'en ai marre de scroller ») : les moments en tuiles, comme les sons de jeux : le nom, le son, ▶ */}
      <div className="son-grille son-moments">
        {f.m.map((m) => { const id = cur[m.k] || m.def; const mine = !!cur[m.k]; return (
          <div key={m.k} className={"son-tuile son-mom" + (mine ? " mine" : "")} title={m.d}>
            <div className="son-mom-tx"><b>{m.t}</b>
              <select value={id} onChange={(e) => pick(m.k, e.target.value)} aria-label={`Son : ${m.t}`}>
                <optgroup label="Proposés">{m.sug.map((x) => <option key={"p" + x} value={x}>{sonNom(x)}{x === m.def ? " · proposé" : ""}</option>)}</optgroup>
                {tousLesSonsOpts()}
                <option value="aucun">Aucun son</option>
              </select></div>
            <button type="button" className="son-ec" onClick={() => ecoute(id)} disabled={id === "aucun"} aria-label={`Écouter : ${m.t}`}>▶</button>
          </div>
        ); })}
      </div>
        </div>
      </details>
    </div>
  );
}

// Sauvegarde complète : œuvres, chapitres, journal, atelier, réglages, abonnés… (sans mots de passe ni paiements)
export function BackupBox() {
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
      {open && createPortal(<Suspense fallback={<Attente />}><ThemeStudio onClose={() => setOpen(false)} /></Suspense>, document.body)}
    </div>
  );
}

