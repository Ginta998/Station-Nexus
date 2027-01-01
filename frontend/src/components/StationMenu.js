import { mettreALaStation } from "@/components/nexus/ChoixPage";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { StationWord, LiveBunny } from "@/components/StationLogo";
import { NxIcon } from "@/lib/icons";
import { createPortal } from "react-dom";
import AmbientMixer from "@/components/AmbientMixer";
import { useAmbient, setAmbientMuted, setAmbientVol } from "@/lib/ambient";
import { useQuery } from "@tanstack/react-query";
import { IoCheckmarkCircle, IoPencil, IoCompassOutline, IoBriefcaseOutline, IoStarOutline, IoBrushOutline, IoAlbumsOutline, IoEyeOutline, IoLibraryOutline, IoChevronDown, IoStorefrontOutline, IoShieldCheckmarkOutline, IoGridOutline, IoChevronUp, IoEyeOffOutline } from "react-icons/io5";
import { IoPlay, IoPause, IoSettingsOutline, IoCreateOutline, IoVolumeHigh, IoVolumeMute, IoPersonCircle, IoMenu, IoClose, IoPeople, IoMegaphone, IoLogInOutline, IoLogOutOutline, IoExpand, IoContract, IoSparklesOutline, IoPlanetOutline, IoChatbubbles, IoCalendarOutline, IoMusicalNotes, IoMusicalNote, IoRepeat, IoShuffle, IoListOutline, IoPlaySkipForward } from "react-icons/io5";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { TextSizeButton } from "@/components/TextSizeButton";
import { api, getSettings, listAmbiences } from "@/lib/api";
import { permis } from "@/lib/permis";
import { dansAtelier } from "@/lib/atTheme";
import { albumCover, isAlbumId, albumKeyOf, musicReady } from "@/lib/albums";
import AlbumBrowser from "@/components/AlbumBrowser";
import { getCover, registerAmbiences } from "@/lib/covers";
import { listJournal } from "@/lib/api";
import { IoColorPaletteOutline, IoBookOutline, IoPaperPlaneOutline, IoExitOutline } from "react-icons/io5";
import { useThemeList, useThemeState, themeDef } from "@/lib/themeStore";
import { decorList, useDecorCourant, setDecorPick, useDecorPick } from "@/lib/lumiere";
import { decorOf } from "@/lib/decors";

const btn = { borderColor: "rgba(255,255,255,0.25)", borderRadius: "var(--radius-base)", color: "var(--on-media)", background: "rgba(0,0,0,0.25)" };

// 18 déc. (grand test) : un petit menu ouvert se ferme avec Échap, et dès qu'une appli, le Focus ou une fenêtre s'ouvre
// (il restait sinon par-dessus le mode Focus et les fenêtres de Nexus OS)
function useFermeSeul(open, setOpen) {
  useEffect(() => { if (!open) return undefined; const f = () => setOpen(false); const k = (e) => { if (e.key === "Escape") f(); };
    window.addEventListener("keydown", k); window.addEventListener("nx-bulle-ranger", f); window.addEventListener("nx-menus-fermer", f);
    return () => { window.removeEventListener("keydown", k); window.removeEventListener("nx-bulle-ranger", f); window.removeEventListener("nx-menus-fermer", f); }; }, [open, setOpen]);
}

/* Bouton Apparence : décor du thème + choix du thème, dans un seul menu (comme le menu musique) */
export function ThemeBtn({ btn: bstyle = btn }) {
  const nav = useNavigate();
  const { sfx, theme, setTheme, isAdmin } = useApp();
  const THEMES = useThemeList(); const st = useThemeState();
  const d = themeDef(theme, st); const L = d?.bg?.type === "compose" ? d.bg.layers : null;
  const cur = useDecorCourant(theme, L); const picked = useDecorPick(theme);
  const { data: st0 } = useQuery({ queryKey: ["settings"], queryFn: getSettings, staleTime: 60000 }); const peut = (k) => isAdmin || dansAtelier() || permis(st0, k);
  const decors = L && L.decorPublic !== false && peut("decor") ? decorList(L) : [];
  const actif = THEMES.find((t) => t.key === theme), maison = THEMES.find((t) => t.key === st0?.default_theme); // le thème choisi par l'artiste : un visiteur peut toujours y revenir
  const versEditeur = (detail) => { sfx("select"); setOpen(false); nav("/"); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-studio", { detail })), 250); };
  const [open, setOpen] = useState(false);
  useFermeSeul(open, setOpen);
  useEffect(() => { document.body.classList.toggle("sx-picking", open); return () => document.body.classList.remove("sx-picking"); }, [open]);
  if (!peut("theme") && decors.length < 2) return null;
  return (
    <div className="relative">
      <button data-testid="theme-btn" onClick={() => { sfx("nav"); setOpen((o) => !o); }} title="Thème et décor" aria-expanded={open}
        className="p-2.5 border transition-colors" style={{ ...bstyle, color: open ? "var(--brand)" : "var(--on-media)" }}>
        <NxIcon name="theme"><IoColorPaletteOutline size={18} /></NxIcon>
      </button>
      {open && createPortal(<>
        <div className="fixed inset-0 z-[60]" onClick={() => setOpen(false)} />
        <div className="sx-sound-menu sx-theme-menu" data-testid="theme-menu">
          <p className="stm-act" data-testid="theme-actuel"><span className="sw" style={{ background: actif ? `linear-gradient(135deg, ${actif.swatch[0]}, ${actif.swatch[1]} 55%, ${actif.swatch[2]})` : "var(--brand)" }} /><span>Ton thème : <b>{actif?.name || d?.name || "Abysse"}</b></span><button type="button" className="stm-x" onClick={() => setOpen(false)} aria-label="Fermer" data-testid="theme-fermer"><IoClose size={24} /></button></p>
          {decors.length > 1 && <>
            <p className="stm-h mono">DÉCOR</p>
            <div className="stm-dec">
              {decors.map((id) => { const x = decorOf(id); return x && <button key={id} type="button" className={picked && id === cur ? "on" : ""} title={x.label} onClick={() => { sfx("select"); setDecorPick(theme, id); }}><img src={x.thumb} alt="" /></button>; })}
              <button type="button" className={"auto" + (!picked ? " on" : "")} onClick={() => { sfx("select"); setDecorPick(theme, ""); }}>Auto</button>
            </div>
          </>}
          {peut("theme") && <>
          <div className="stm-tt"><p className="stm-h mono">THÈMES · {THEMES.length}</p>
            {isAdmin ? <button type="button" onClick={() => versEditeur()} data-testid="theme-open-nexus-os"><IoPencil size={15} aria-hidden="true" /> Éditeur</button>
              : maison && maison.key !== theme && <button type="button" onClick={() => { sfx("select"); setTheme(maison.key); }} data-testid="theme-maison">Thème de la Station</button>}</div>
          <div className="sx-themepick stm-list">
            {THEMES.map((t) => (
              <button type="button" key={t.key} data-testid={`theme-pick-${t.key}`} className={"sx-tpk" + (t.key === theme ? " on" : "")} aria-pressed={t.key === theme} onClick={() => { sfx("select"); setTheme(t.key); }}>
                <span className="sw" style={{ background: `linear-gradient(135deg, ${t.swatch[0]}, ${t.swatch[1]} 55%, ${t.swatch[2]})` }} />
                <span className="nm">{t.name}</span>{t.key === theme ? <IoCheckmarkCircle className="ok" size={20} aria-hidden="true" /> : <span className="kj">{t.kanji}</span>}
              </button>))}
          </div>
          {isAdmin && !dansAtelier() && actif && actif.key !== st0?.default_theme && <button type="button" className="stm-maison" onClick={() => { sfx("select"); setOpen(false); mettreALaStation(actif.key, actif.name); }} data-testid="theme-pour-tous">Toi seul vois « {actif.name} ». <b>En faire le thème de la Station</b></button>}
          </>}
        </div>
      </>, document.body)}
    </div>
  );
}

/* Bouton son : égaliseur animé quand la musique joue + sélecteur de pistes */
// vignette de couverture (image d'album) ou icône de repli
function Cov({ id, playing, small }) {
  const src = getCover(id);
  const sz = small ? 26 : 34;
  const box = { width: sz, height: sz, borderRadius: 7, flexShrink: 0, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.06)", border: "1px solid var(--border-c)" };
  if (src) return <span className="ic" style={box}><img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span>;
  return <span className="ic" style={box}>{playing ? <span className="sx-eq" style={{ width: 14, height: 14 }}><i /><i /><i /><i /></span> : <IoMusicalNote size={15} />}</span>;
}

const MODES = [["loop", "En boucle", IoRepeat], ["sequence", "À la suite", IoListOutline], ["shuffle", "Aléatoire", IoShuffle]];

export function SoundBtn({ btn: bstyle = btn, up = false, className }) {
  const nav = useNavigate();
  const { muted, toggleMute, ambienceId, selectAmbience, appPlaying, sfx, playMode, setPlayMode, nextAmbience, muteSfx, muteMusic, toggleSfx, toggleMusic, albumTrack, musicVolume, setMusicVolume, uiVolume, setUiVolume } = useApp();
  const amb = useAmbient();
  const [albumsOn, setAlbumsOn] = useState(false);
  useEffect(() => { musicReady().then(setAlbumsOn); }, []);
  const inAlbum = isAlbumId(ambienceId) ? albumKeyOf(ambienceId) : "";
  const [open, setOpen] = useState(false);
  useFermeSeul(open, setOpen);
  const [, setTick] = useState(0);
  useEffect(() => { const h = () => setTick((t) => t + 1); window.addEventListener("sx-covers", h); return () => window.removeEventListener("sx-covers", h); }, []);
  const { data: ambiences = [] } = useQuery({ queryKey: ["ambiences"], queryFn: listAmbiences });
  registerAmbiences(ambiences);
  const playing = appPlaying && !muted;
  const current = ambiences.find((a) => a.id === ambienceId);
  // 19 déc. (Brichel) : choisir une piste la fait toujours entendre (même si la musique avait été coupée)
  const pick = (id) => { if (muted) toggleMute(); if (muteMusic) toggleMusic(); selectAmbience(id); sfx("select"); setOpen(false); };
  // une vraie pause : la musique s'arrête là où elle en est et reprend au même endroit
  const enPause = muted || muteMusic || !appPlaying;
  const pauseLecture = () => { if (muted) toggleMute(); toggleMusic(); sfx("select"); };
  return (
    <div className="relative">
      <button data-testid="sound-btn" onClick={() => { sfx("nav"); setOpen((o) => !o); }} title="Musique / ambiance"
        className={className ? className + (playing ? " on" : "") : "p-2.5 border transition-colors"} style={className ? undefined : { ...bstyle, color: playing ? "var(--brand)" : "var(--text-primary)" }}>
        {playing ? <span className="sx-eq"><i /><i /><i /><i /></span> : (muted ? <NxIcon name="muet"><IoVolumeMute size={18} /></NxIcon> : <NxIcon name="son"><IoMusicalNotes size={18} /></NxIcon>)}
      </button>
      {open && (<>
        <div className="fixed inset-0 z-[60]" onClick={() => setOpen(false)} />
        <div className={"sx-sound-menu" + (up ? " up" : "")} data-testid="sound-menu">
          {/* En-tête lecteur : couverture + piste en cours */}
          {inAlbum && albumTrack?.key === inAlbum && !muted && (
            <div className="ssm-now" style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 6px 10px", borderBottom: "1px solid var(--border-c)", marginBottom: 6 }} data-testid="sound-album-now">
              <span className={"ssm-alb" + (playing ? " on" : "")} style={{ backgroundImage: `url(${albumCover({ key: inAlbum })})` }} />
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 9, letterSpacing: "0.18em", opacity: 0.6 }}>EN LECTURE · {albumTrack.i + 1}/{albumTrack.n}</span>
                <span style={{ display: "block", fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{albumTrack.title}</span>
                <span style={{ display: "block", fontSize: 11, opacity: 0.65, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{albumTrack.album} · {albumTrack.by}</span>
              </span>
            </div>
          )}
          {current && !muted && (
            <div className="ssm-now" style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 6px 10px", borderBottom: "1px solid var(--border-c)", marginBottom: 6 }}>
              <Cov id={current.id} playing={playing} />
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 9, letterSpacing: "0.18em", opacity: 0.6 }}>EN LECTURE</span>
                <span style={{ display: "block", fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{current.name || current.title || "Piste"}</span>
              </span>
            </div>
          )}
          {ambienceId && <button className={"ssm-pause" + (enPause ? "" : " on")} onClick={pauseLecture} data-testid="sound-pause" aria-pressed={!enPause}>
            {enPause ? <IoPlay size={18} /> : <IoPause size={18} />}<span>{enPause ? "Reprendre la musique" : "Mettre en pause"}</span></button>}
          <div className="ssm-modes" data-testid="sound-modes">
            {MODES.map(([k, l, Ic]) => (
              <button key={k} data-testid={`sound-mode-${k}`} className={playMode === k ? "on" : ""} onClick={() => { sfx("select"); setPlayMode(k); }} title={l}><Ic size={15} /> {l}</button>
            ))}
          </div>
          <AmbientMixer />
          {(playMode !== "loop" || inAlbum) && !muted && ambienceId && (
            <button className="ssm-row" data-testid="sound-next" onClick={() => { sfx("nav"); nextAmbience(); }}>
              <span className="ic"><IoPlaySkipForward size={16} /></span> Piste suivante
            </button>
          )}
          <div className="ssm-h">VOLUMES · TOUCHE L'ICÔNE POUR COUPER</div>
          <div className="ssm-vols" data-testid="sound-cuts">
            {[["SFX", muteSfx, toggleSfx, "cut-sfx", uiVolume, setUiVolume],
              ["Musique", muteMusic, toggleMusic, "cut-music", musicVolume, setMusicVolume],
              ["Ambiance", amb.muted, () => setAmbientMuted(!amb.muted), "cut-amb", amb.vol, setAmbientVol]].map(([lbl, off, fn, tid, v, setV]) => (
              <div key={tid} className={"ssm-vol" + (off ? " off" : "")}>
                <button data-testid={tid} onClick={() => { fn(); if (!off) sfx("select"); }} title={off ? `${lbl} coupé · réactiver` : `Couper ${lbl}`} aria-label={off ? `Réactiver ${lbl}` : `Couper ${lbl}`}>
                  {off ? <IoVolumeMute size={15} /> : <IoVolumeHigh size={15} />}
                </button>
                <span>{lbl}</span>
                <input type="range" min="0" max="1" step="0.01" value={off ? 0 : (v ?? 1)} aria-label={`Volume ${lbl}`} data-testid={`vol-${tid.slice(4)}`}
                  onChange={(e) => { const x = +e.target.value; if (off && x > 0) fn(); setV?.(x); }} />
                <em>{off ? "—" : Math.round((v ?? 1) * 100)}</em>
              </div>
            ))}
          </div>
          <div className="ssm-h">AMBIANCE SONORE</div>
          <button data-testid="sound-mute" className={"ssm-row" + (muted ? " on" : "")} aria-pressed={muted} onClick={() => { toggleMute(); }}>
            <span className="ic">{muted ? <IoVolumeMute size={16} /> : <IoVolumeHigh size={16} />}</span> {muted ? "Tout le son est coupé · le remettre" : "Couper tout le son"}
          </button>
          {albumsOn && <>
            <div className="ssm-h">ALBUMS · TOUCHE UN ALBUM POUR VOIR SES TITRES</div>
            <AlbumBrowser compact />
            <div className="ssm-h">PISTES</div>
          </>}
          {ambiences.map((a) => (
            <button key={a.id} data-testid={`sound-track-${a.id}`} className={"ssm-row" + (a.id === ambienceId && !muted ? " on" : "")} onClick={() => pick(a.id)} style={{ alignItems: "center" }}>
              <Cov id={a.id} small playing={a.id === ambienceId && !muted} />
              <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name || a.title || "Piste"}</span>
            </button>
          ))}
          <div className="ssm-f" onClick={() => { setOpen(false); nav("/parametres"); }}>+ Gérer dans Paramètres → Musique</div>
        </div>
      </>)}
    </div>
  );
}

function MuteBtn() {
  const { muted, toggleMute, sfx } = useApp();
  return (
    <button data-testid="mute-toggle" onClick={() => { const allait = muted; toggleMute(); if (allait) setTimeout(() => sfx("nav"), 30); }} title={muted ? "Le son est coupé · le remettre" : "Couper tout le son"} aria-pressed={muted}
      className={"p-2.5 border transition-colors sx-mute" + (muted ? " coupe" : "")} style={{ ...btn, color: muted ? "#ff6b6b" : "var(--brand)" }}>
      {/* 19 déc. : l'état se voit toujours (barre rouge quand c'est coupé), même si le thème remplace les icônes */}
      {muted ? <IoVolumeMute size={18} /> : <IoVolumeHigh size={18} />}
    </button>
  );
}

function FsBtn({ style }) {
  const { sfx } = useApp();
  const [isFs, setIsFs] = useState(typeof document !== "undefined" && !!document.fullscreenElement);
  useEffect(() => {
    const h = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);
  const toggleFs = () => {
    sfx("nav");
    try {
      if (document.fullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
      else { const el = document.documentElement; (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el); }
    } catch (_) {}
  };
  return (
    <button data-testid="fullscreen-toggle" onClick={toggleFs} title={isFs ? "Quitter le plein écran" : "Plein écran"}
      className="p-2.5 border transition-colors" style={{ ...btn, ...style, color: isFs ? "var(--brand)" : "var(--on-media)" }}>
      {isFs ? <NxIcon name="reduire"><IoContract size={18} /></NxIcon> : <NxIcon name="plein"><IoExpand size={18} /></NxIcon>}
    </button>
  );
}

/*
 * StationMenu — LE menu unique de la station.
 * Rendu identique partout (accueil + toutes les sous-pages) : bouton « Menu »
 * + tiroir cosmique. C'est la seule implémentation du menu : plus d'ancien menu.
 *   onAdd     : (admin) ouvre la création d'une œuvre — optionnel
 *   onProfile : ouvre l'édition du profil — si absent, renvoie vers /parametres
 */
// ext : le même menu, avec d'autres entrées (le Marketplace l'emprunte : { items: [{ label, sub, ic, go }], profile, onGo })
const EXT_IC = { commu: IoChatbubbles, creators: IoPeople, pro: IoBriefcaseOutline, cur: IoStarOutline, cal: IoCalendarOutline, ws: IoBrushOutline, queue: IoAlbumsOutline, conv: IoStorefrontOutline, station: IoPlanetOutline, promo: IoMegaphone, nshop: IoStorefrontOutline, sayuri: IoShieldCheckmarkOutline, securite: IoShieldCheckmarkOutline, gear: IoSettingsOutline, vision: IoCompassOutline };
// Hors de la Station (Marketplace) : le tiroir prend les couleurs du sélecteur du Marketplace, plus celles du thème de la Station
const COUL = /^#[0-9a-fA-F]{3,8}$/;
function extVars(p) {
  const v = (k, d) => (p && COUL.test(p[k] || "") ? p[k] : d);
  return { "--brand": v("acc", "#e2453a"), "--bg-primary": v("bg", "#0b0b0c"), "--bg-secondary": v("card", "#17171a"), "--border-c": v("line", "#2a2a2e"), "--text-primary": v("ink", "#f3eee5"), "--text-secondary": v("mute", "#a49d93"), "--on-media": v("ink", "#f3eee5"), "--on-media-2": v("mute", "#a49d93"), colorScheme: p && !p.dark ? "light" : "dark" };
}
// 19 déc. : sur un accent clair (lavande, or pâle…), le texte blanc devenait illisible ; on choisit l'encre selon la clarté de l'accent
const encreSurAccent = (el) => { if (!el) return; try { const c = getComputedStyle(el).backgroundColor.match(/[\d.]+/g); if (!c) return; const [r, g, b] = c.map(Number);
  const L = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; const lum = 0.2126 * L(r) + 0.7152 * L(g) + 0.0722 * L(b);
  el.style.setProperty("--sx-on-brand", lum > 0.4 ? "#14141a" : "#fff"); } catch (_) { /* rien */ } };

export default function StationMenu({ onAdd, onProfile, trigger, ext }) {
  const nav = useNavigate();
  const { isAdmin, realAdmin, spectator, setSpectator, sfx, profile, seenAnnouncements } = useApp();
  const { user, openAuth, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  // Le menu défile : une petite flèche en bas tant qu'il reste des choses plus bas
  const listRef = useRef(null); const [more, setMore] = useState(false);
  // 19 déc. (Brichel) : ni retour à la ligne, ni « … » : chaque titre et sous-titre réduit sa taille juste assez pour tenir en entier
  useEffect(() => { if (!menuOpen) return undefined;
    const ajuster = () => { document.querySelectorAll(".sx-menu-atelier b, .sx-menu-atelier small, .sx-menu-card .mc-t, .sx-menu-card .mc-s, .sx-menu-profile .nm, .sx-menu-profile .lb").forEach((el) => {
      el.style.fontSize = ""; const base = parseFloat(getComputedStyle(el).fontSize) || 14; let f = base; const min = Math.max(6, base * 0.6);
      while (el.scrollWidth > el.clientWidth + 1 && f > min) { f -= 0.5; el.style.fontSize = f + "px"; } }); };
    const t = setTimeout(ajuster, 60); const t2 = setTimeout(ajuster, 600); window.addEventListener("resize", ajuster);
    return () => { clearTimeout(t); clearTimeout(t2); window.removeEventListener("resize", ajuster); }; });
  const checkMore = () => { const l = listRef.current; setMore(!!l && l.scrollHeight - l.scrollTop - l.clientHeight > 12); };
  useEffect(() => { if (!menuOpen) return undefined; const t = setTimeout(checkMore, 80); window.addEventListener("resize", checkMore); return () => { clearTimeout(t); window.removeEventListener("resize", checkMore); }; }, [menuOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  // Nexus OS › Menu : « Ouvrir le menu pour voir » le tiroir avec ses réglages
  useEffect(() => { const o = () => setMenuOpen(true); window.addEventListener("nx-open-menu", o); return () => window.removeEventListener("nx-open-menu", o); }, []);
  const { data: offres } = useQuery({ queryKey: ["offres"], queryFn: () => api.get("/offres").then((r) => r.data), staleTime: 300000, retry: 1 });
  const { data: journalAll = [] } = useQuery({ queryKey: ["journal", isAdmin], queryFn: () => listJournal() });
  const unread = journalAll.filter((e) => e.published).filter((a) => !seenAnnouncements.includes(a.id)).length;
  const go = (p) => { sfx("select"); setMenuOpen(false); nav(p); };
  // Échap referme le menu (et rien d'autre ne réagit derrière lui)
  useEffect(() => { if (!menuOpen) return undefined; const k = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); setMenuOpen(false); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [menuOpen]);
  const openProfile = () => { setMenuOpen(false); if (ext) return ext.onGo(ext.profile?.go || "profile"); if (onProfile) onProfile(); else nav("/parametres"); };

  const menuItems = [
    // le Voyage : l'outil du créateur pour aller d'une Station à l'autre (au lancement, le seul chemin). Le public ne le voit pas.
    ...(isAdmin ? [{ id: "voyage", label: "Voyage", sub: "LES AUTRES STATIONS · TES VISITEURS", icon: <NxIcon name="at-pont"><IoPaperPlaneOutline size={18} /></NxIcon>, onClick: () => go("/voyage") }] : []),
    { id: "journal", label: "Journal de bord", sub: "COULISSES & NOUVEAUTÉS", icon: <NxIcon name="journal"><IoMegaphone size={18} /></NxIcon>, badge: unread, onClick: () => go("/journal") },
    { id: "etagere", label: "Ma collection", sub: "CE QUE TU LIS · CE QUE TU AS", icon: <NxIcon name="etagere"><IoLibraryOutline size={18} /></NxIcon>, onClick: () => go("/bibliotheque") },
    { id: "planning", label: "Planning de sortie", sub: "CE QUI ARRIVE", icon: <NxIcon name="planning"><IoCalendarOutline size={18} /></NxIcon>, onClick: () => go("/planning") },
    user ? { id: "messages", label: "Messages", sub: "LE SALON, TES CONVERSATIONS", icon: <NxIcon name="salon"><IoChatbubbles size={18} /></NxIcon>, onClick: () => go("/salon") }
      : { id: "ecrire", label: "Écrire à l'artiste", sub: "SANS COMPTE", icon: <NxIcon name="salon"><IoChatbubbles size={18} /></NxIcon>, onClick: () => go("/contact") },
    { id: "membres", label: "Membres", sub: "LA COMMUNAUTÉ", icon: <NxIcon name="membres"><IoPeople size={18} /></NxIcon>, onClick: () => go("/membres") },
    ...(isAdmin ? [{ id: "shop", label: "Nexus Shop", sub: "ARTEFACTS · THÈMES", icon: <NxIcon name="at-shop"><IoStorefrontOutline size={18} /></NxIcon>, onClick: () => go("/shop") }] : []),
    ...(offres?.ouvert || isAdmin ? [{ id: "travailler", label: "Services", sub: offres?.ouvert ? "TRAVAILLER AVEC MOI" : "PAGE FERMÉE · TOI SEUL LA VOIS", icon: <NxIcon name="at-carnet"><IoCreateOutline size={18} /></NxIcon>, onClick: () => go("/services") }] : []),
    { id: "soutien", label: "Soutien", sub: "FAIS GRANDIR LA STATION", icon: <NxIcon name="soutien"><IoSparklesOutline size={18} /></NxIcon>, onClick: () => go("/soutien") },
    { id: "apropos", label: "À propos", sub: "LA STATION", icon: <NxIcon name="apropos"><IoPlanetOutline size={18} /></NxIcon>, onClick: () => go("/a-propos") },
    { id: "parametres", label: "Paramètres", sub: "COMPTE · THÈME · AMBIANCE", icon: <NxIcon name="parametres"><IoSettingsOutline size={18} /></NxIcon>, onClick: () => go("/parametres") },
    ...(realAdmin ? [{ id: "quetes", label: "Journal des quêtes", sub: "EN COURS · PAUSE · RÉCOMPENSES", icon: <NxIcon name="at-arcade"><IoBookOutline size={18} /></NxIcon>, onClick: () => { setMenuOpen(false); try { window.dispatchEvent(new Event("nx-journal")); } catch (_) { /* rien */ } } }] : []),
    ...(realAdmin ? [{ id: "tour", label: "Tour de contrôle", sub: "TOUTE LA STATION · COMPTES · DONNÉES", icon: <NxIcon name="at-stats"><IoGridOutline size={18} /></NxIcon>, onClick: () => go("/tour") }] : []),
    ...(realAdmin ? [{ id: "quitter", label: "Quitter la Station", sub: "MARKETPLACE · EN TEST, VISIBLE PAR TOI SEUL", icon: <NxIcon name="at-quitter"><IoExitOutline size={18} /></NxIcon>, onClick: () => go("/marketplace") }] : []),
    ...(realAdmin ? [{ id: "spectateur", label: spectator ? "Revenir en admin" : "Voir comme un visiteur", sub: spectator ? "MODE SPECTATEUR ACTIF" : "MODE SPECTATEUR", icon: <NxIcon name="voir"><IoEyeOutline size={18} /></NxIcon>, onClick: () => { sfx("select"); setMenuOpen(false); setSpectator(!spectator); } }] : []),
  ];

  // Le menu se réorganise et s'allège : l'ordre et les entrées masquées sont gardés sur cet appareil ; ce qui est masqué reste dans « Masqués »
  const [ordre, setOrdre] = useState(() => { try { return JSON.parse(localStorage.getItem("sx_menu_ordre") || "[]") || []; } catch (_) { return []; } });
  const [caches, setCaches] = useState(() => { try { return JSON.parse(localStorage.getItem("sx_menu_caches") || "[]") || []; } catch (_) { return []; } });
  const [edition, setEdition] = useState(false); const [voirCaches, setVoirCaches] = useState(false);
  const garder = (o, c) => { setOrdre(o); setCaches(c); try { localStorage.setItem("sx_menu_ordre", JSON.stringify(o)); localStorage.setItem("sx_menu_caches", JSON.stringify(c)); } catch (_) { /* rien */ } };
  const tries = [...menuItems].sort((a, b) => { const ia = ordre.indexOf(a.id), ib = ordre.indexOf(b.id); return (ia < 0 ? 999 + menuItems.indexOf(a) : ia) - (ib < 0 ? 999 + menuItems.indexOf(b) : ib); });
  const bouger = (id, d) => { const l = tries.map((x) => x.id); const i = l.indexOf(id), j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; sfx("nav"); garder(l, caches); };
  const basculer = (id) => { sfx("select"); garder(tries.map((x) => x.id), caches.includes(id) ? caches.filter((x) => x !== id) : [...caches, id]); };
  const visibles = tries.filter((m) => !caches.includes(m.id)), masques = tries.filter((m) => caches.includes(m.id));
  const items = ext ? (ext.items || []).map((it) => { const I = EXT_IC[it.ic] || IoSparklesOutline; return { label: it.label, sub: it.sub, icon: <I size={18} />, onClick: () => { sfx("select"); setMenuOpen(false); ext.onGo(it.go); } }; }) : edition ? tries : visibles;
  const prof = ext ? ext.profile || profile : profile; // le même compte : le profil de la Station vaut pour le Marketplace
  return (
    <>
      {ext ? null : trigger ? trigger(() => { sfx("nav"); setMenuOpen(true); }, unread) : (
      <button data-testid="mobile-menu-btn" onClick={() => { sfx("nav"); setMenuOpen(true); }}
          className="relative flex items-center gap-1.5 px-4 py-2.5 font-semibold text-sm transition-transform hover:scale-105 flex-shrink-0"
          style={{ background: "var(--brand)", color: "var(--bg-primary)", borderRadius: "var(--radius-base)" }}>
          <NxIcon name="menu"><IoMenu size={18} /></NxIcon> <span className="sx-menu-lbl">Menu</span>
          {unread > 0 && <span data-testid="notif-badge-mobile" className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold rounded-full" style={{ background: "#fff", color: "var(--brand)" }}>{(unread) > 9 ? "9+" : (unread)}</span>}
        </button>
      )}

      {menuOpen && createPortal(
        <div className={"sx-menu-scrim" + (ext ? " sx-menu-nx" : "")} style={ext ? extVars(ext.pal) : undefined} onClick={() => setMenuOpen(false)} data-testid="mobile-menu">
          <aside className="sx-menu" onClick={(e) => e.stopPropagation()}>
            {/* HUD : balayage scanline + coins d'encadrement */}
            <span className="sm-scan" />
            <span className="sm-corner tl" /><span className="sm-corner tr" />
            <span className="sm-corner bl" /><span className="sm-corner br" />

            <div className="sx-menu-top">
              <span className="sx-menu-wm" aria-label="Stationexus"><LiveBunny className="sx-menu-bun" /><StationWord /></span>
              <button data-testid="mobile-menu-close" className="sx-menu-x" onClick={() => setMenuOpen(false)}><IoClose size={20} /></button>
            </div>
            <div className="sx-menu-sys mono"><i />SYSTÈME EN LIGNE<b>v2.0</b></div>

            <button data-testid="menu-profile" className="sx-menu-profile" onClick={openProfile}>
              {prof?.avatar
                ? <img src={prof.avatar} alt="" className="av" />
                : <span className="av av-ph"><IoPersonCircle size={30} /></span>}
              <div className="pid">
                <div className="nm">{prof?.name || (ext ? "Se connecter" : "Créer mon profil")}</div>
                <div className="lb mono">{prof ? "VOIR / MODIFIER" : ext ? "CRÉER UN COMPTE · PUBLIC OU CRÉATEUR" : "PERSONNALISE TON EXPÉRIENCE"}</div>
              </div>
              <span className="ar">→</span>
            </button>

            {/* 18 déc. (Brichel) : entrer dans son Atelier d'un toucher, juste sous le profil, sans chercher dans la liste */}
            {isAdmin && !edition && <button type="button" className="sx-menu-atelier" ref={encreSurAccent} onClick={() => go("/atelier")} data-testid="menu-atelier">
              <IoColorPaletteOutline size={22} aria-hidden="true" />
              <span><b>Entrer dans mon Atelier</b><small className="mono">TON ESPACE DE CRÉATION</small></span>
              <i aria-hidden="true">→</i>
            </button>}

            {!ext && <div className="sx-menu-org">
              <span className="mono">{edition ? "ORGANISE TON MENU" : `${visibles.length} PAGES${masques.length ? ` · ${masques.length} MASQUÉE${masques.length > 1 ? "S" : ""}` : ""}`}</span>
              <button type="button" onClick={() => { sfx("nav"); setEdition((e) => !e); }} data-testid="menu-organiser" aria-pressed={edition}>{edition ? "Terminé" : "Organiser"}</button>
            </div>}
            <div className="sx-menu-list" ref={listRef} onScroll={checkMore}>
              {items.map((m, i) => edition ? (
                <div key={m.id || m.label} className={"sx-menu-card sx-menu-ed" + (caches.includes(m.id) ? " off" : "")} style={{ animationDelay: `${i * 0.02}s` }}>
                  <span className="mc-ic">{m.icon}</span>
                  <span className="mc-tx"><span className="mc-t">{m.label}</span><span className="mc-s mono">{caches.includes(m.id) ? "// MASQUÉE" : `// ${m.sub}`}</span></span>
                  <span className="sm-ed">
                    <button type="button" onClick={() => bouger(m.id, -1)} disabled={i === 0} aria-label={`Monter ${m.label}`}><IoChevronUp size={16} /></button>
                    <button type="button" onClick={() => bouger(m.id, 1)} disabled={i === items.length - 1} aria-label={`Descendre ${m.label}`}><IoChevronDown size={16} /></button>
                    <button type="button" className={caches.includes(m.id) ? "" : "on"} onClick={() => basculer(m.id)} aria-label={caches.includes(m.id) ? `Afficher ${m.label}` : `Masquer ${m.label}`} aria-pressed={!caches.includes(m.id)}>{caches.includes(m.id) ? <IoEyeOffOutline size={16} /> : <IoEyeOutline size={16} />}</button>
                  </span>
                </div>
              ) : (
                <button key={m.label} className="sx-menu-card" style={{ animationDelay: `${0.08 + i * 0.045}s` }} onClick={m.onClick}>
                  <span className="mc-ic">{m.icon}</span>
                  <span className="mc-tx">
                    <span className="mc-t">{m.label}{m.badge > 0 && <span className="mc-badge">{m.badge > 9 ? "9+" : m.badge}</span>}</span>
                    <span className="mc-s mono">// {m.sub}</span>
                  </span>
                </button>
              ))}
              {!ext && !edition && masques.length > 0 && <>
                <button type="button" className="sx-menu-caches mono" onClick={() => { sfx("nav"); setVoirCaches((v) => !v); }} aria-expanded={voirCaches}>{voirCaches ? <IoChevronUp size={14} /> : <IoChevronDown size={14} />} MASQUÉES · {masques.length}</button>
                {voirCaches && masques.map((m) => <button key={m.label} className="sx-menu-card petit" onClick={m.onClick}><span className="mc-ic">{m.icon}</span><span className="mc-tx"><span className="mc-t">{m.label}{m.badge > 0 && <span className="mc-badge">{m.badge > 9 ? "9+" : m.badge}</span>}</span></span></button>)}
              </>}
            </div>

            {more && <button className="sx-menu-more" onClick={() => listRef.current?.scrollBy({ top: listRef.current.clientHeight * 0.7, behavior: "smooth" })} aria-label="Voir la suite du menu" data-testid="menu-more"><IoChevronDown size={18} /></button>}
            <div className="sx-menu-foot">
              {user ? (
                <button className="sx-menu-auth" onClick={() => { setMenuOpen(false); logout(); }}><IoLogOutOutline size={16} /> Se déconnecter</button>
              ) : (
                <button className="sx-menu-auth" onClick={() => { setMenuOpen(false); openAuth(); }}><IoLogInOutline size={16} /> Se connecter / créer un compte</button>
              )}
              <div className="sx-menu-ctrls">
                <MuteBtn />
                <FsBtn />
                <TextSizeButton btnStyle={btn} dropUp align="left" />
              </div>
            </div>
          </aside>
        </div>,
        document.body
      )}
    </>
  );
}
