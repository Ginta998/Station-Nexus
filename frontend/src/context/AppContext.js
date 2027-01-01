import { splashEnCours } from "@/lib/silence";
import { useThemeOverride, dansAtelier, choisirThemeAtelier } from "@/lib/atTheme";
import { isAlbumId, albumKeyOf, albumOf, trackUrl, albumPos, setAlbumPos, hourTrack, hasTrack, loadMusicStatus } from "@/lib/albums";
import { THEMES } from "@/lib/themes";
import { useThemeState, baseOf, sceneOf, themeDef, isCustomKey, isOsKey } from "@/lib/themeStore";
import { useAuth } from "@/context/AuthContext";
import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { audioUrl, ambienceUrl, readingAudioUrl, getSettings, upsertProfile, listAmbiences } from "@/lib/api";
import { zoomOf, resetUiRatio } from "@/lib/uiScale";
import { configureSound, playUiSound, primeAudioCtx, isValidPack, setBranchements, prechargerSons, prechargerSon } from "@/lib/sound";

// Une page ouverte dans une autre (une appli, un cadre) ne peut pas changer sa largeur : aA n'y faisait rien. La taille passe alors par le zoom, comme sur ordinateur.
let sansMeta = (() => { try { return window.self !== window.top; } catch (_) { return true; } })();
const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

const LS = {
  theme: "sx_theme", pin: "sx_pin", admin: "sx_admin", music: "sx_musicvolume", ui: "sx_uivolume",
  mute: "sx_mute", playMode: "sx_playmode", pack: "sx_soundpack", custom: "sx_customsounds", ambience: "sx_ambience",
  mSfx: "sx_mute_sfx", mMusic: "sx_mute_music", mAmb: "sx_mute_amb",
  accent: "sx_accent", radius: "sx_radius", posterSize: "sx_postersize", motion: "sx_motion", cardTagline: "sx_cardtagline", textScale: "sx_textscale", layout: "sx_layout",
  rFont: "sx_reader_font", rSize: "sx_reader_size", rLine: "sx_reader_line", rWidth: "sx_reader_width", rDrop: "sx_reader_dropcap",
};

// Dev local : accès admin + profil créateur automatiques sur localhost / réseau local
// (désactivé en production : un domaine public ne matche pas).
function isLocalHost() {
  try {
    const h = window.location.hostname;
    return h === "localhost" || h === "127.0.0.1" || h === "::1" || h.endsWith(".local") ||
      /^(192\.168\.|10\.|127\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h);
  } catch (_) { return false; }
}
const DEV_LOCAL = isLocalHost();

function fadeTo(audio, target, ms, onDone) {
  if (!audio) return;
  if (audio._fade) clearInterval(audio._fade);
  const start = audio.volume;
  const steps = 14;
  let i = 0;
  audio._fade = setInterval(() => {
    i++;
    audio.volume = Math.max(0, Math.min(1, start + (target - start) * (i / steps)));
    if (i >= steps) { clearInterval(audio._fade); audio._fade = null; if (onDone) onDone(); }
  }, Math.max(16, ms / steps));
}

export function AppProvider({ children }) {
  const rawTheme = localStorage.getItem(LS.theme);
  const storedTheme = THEMES.some((t) => t.key === rawTheme) || isCustomKey(rawTheme) || isOsKey(rawTheme) ? rawTheme : null;
  // 22 déc. (Brichel : « tout pop d'un coup à l'ouverture ») : sans choix du visiteur, on démarre tout de suite sur le thème
  // de la Station retenu à la dernière visite (ou un des thèmes « au hasard »), au lieu d'Abysse puis d'une bascule à l'arrivée des réglages.
  const [stationTheme, setThemeState] = useState(() => {
    if (storedTheme) return storedTheme;
    try { const c = JSON.parse(localStorage.getItem("sx_theme_srv") || "null"); const ok = (k) => THEMES.some((t) => t.key === k) || isCustomKey(k) || isOsKey(k);
      const pool = (c?.pool || []).filter(ok); if (pool.length > 1) return pool[Math.floor(Math.random() * pool.length)]; if (ok(c?.def)) return c.def; } catch (_) { /* rien */ }
    return "abysse";
  });
  // Dans l'Atelier, son thème à soi peut remplacer celui de la Station (voir lib/atTheme)
  const atOverride = useThemeOverride();
  // admin = uniquement le compte administrateur connecté
  const { user: authUser } = useAuth();
  const realAdmin = !!authUser?.is_admin || DEV_LOCAL;
  // Mode spectateur : l'admin voit la station comme un visiteur (sans les boutons d'admin), le temps de vérifier
  const [spectator, setSpectatorS] = useState(() => { try { return sessionStorage.getItem("sx_spectator") === "1"; } catch (_) { return false; } });
  const setSpectator = (v) => { setSpectatorS(v); try { sessionStorage.setItem("sx_spectator", v ? "1" : "0"); } catch (_) {} };
  const isAdmin = realAdmin && !spectator;
  // L'artiste peut garder le thème pour lui : son thème s'impose alors au public, quel que soit le choix gardé sur l'appareil
  const [impose, setImpose] = useState(() => { try { const c = JSON.parse(localStorage.getItem("sx_theme_srv") || "null"); return c?.fixe ? c.tire || c.def || "" : ""; } catch (_) { return ""; } });
  const theme = atOverride || (impose && !isAdmin ? impose : stationTheme);
  useEffect(() => { localStorage.removeItem(LS.admin); }, []);
  const [musicVolume, setMusicVolumeState] = useState(() => {
    const v = parseFloat(localStorage.getItem(LS.music) ?? localStorage.getItem("sx_volume")); return Number.isFinite(v) ? v : 0.2;
  });
  const [uiVolume, setUiVolumeState] = useState(() => {
    const v = parseFloat(localStorage.getItem(LS.ui)); return Number.isFinite(v) ? v : 0.8;
  });
  const [muted, setMuted] = useState(() => localStorage.getItem(LS.mute) === "1");
  // Coupure indépendante : SFX (interface) et Musique (pistes sélectionnées — appAudio/cartes).
  // L'ambiance atmosphérique (pluie, vaisseau…) a sa propre coupure dans lib/ambient (AmbientMixer).
  const [muteSfx, setMuteSfx] = useState(() => localStorage.getItem(LS.mSfx) === "1");
  const [muteMusic, setMuteMusic] = useState(() => localStorage.getItem(LS.mMusic) === "1");
  // Réglage général : « auto » (chaque thème a son son) ou « silence ». Un ancien pack forcé redevient « auto ».
  const [soundPack, setSoundPack] = useState(() => { const p = localStorage.getItem(LS.pack); return p === "silence" ? "silence" : "auto"; });
  // Son choisi pour un thème précis (Réglages → Sons d'interface), sinon le son par défaut du thème
  const [themeSfx, setThemeSfxState] = useState(() => { try { return JSON.parse(localStorage.getItem("sx_theme_sfx") || "{}") || {}; } catch { return {}; } });
  const setThemeSfx = (key, pack) => setThemeSfxState((m) => { const n = { ...m }; if (!pack || pack === "auto") delete n[key]; else n[key] = pack; localStorage.setItem("sx_theme_sfx", JSON.stringify(n)); return n; });
  const [customSounds, setCustomSounds] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LS.custom) || "null"); } catch { return null; }
  });
  const storedAmbience = localStorage.getItem(LS.ambience);
  const [ambienceId, setAmbienceId] = useState(storedAmbience || "");
  const storedMode = localStorage.getItem(LS.playMode);
  const [playMode, setPlayModeState] = useState(["loop", "sequence", "shuffle"].includes(storedMode) ? storedMode : "loop");

  // ---- visitor social profile ----
  const [profile, setProfileState] = useState(() => {
    try { const p = JSON.parse(localStorage.getItem("sx_profile") || "null"); if (p) return p; } catch {}
    if (DEV_LOCAL) return { id: "dev-brichel", name: "Brichel Louzala", avatar: "", email: "", instagram: "", account_id: "", hide_tier: false };
    return null;
  });
  const saveProfile = useCallback((data) => {
    let id = (profile && profile.id) || localStorage.getItem("sx_visitor_id");
    if (!id) {
      id = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
      localStorage.setItem("sx_visitor_id", id);
    }
    const next = { id, name: data.name ?? profile?.name ?? "", avatar: data.avatar ?? profile?.avatar ?? "", email: data.email ?? profile?.email ?? "", instagram: data.instagram ?? profile?.instagram ?? "", account_id: data.account_id ?? profile?.account_id ?? "", hide_tier: data.hide_tier ?? profile?.hide_tier ?? false };
    localStorage.setItem("sx_profile", JSON.stringify(next));
    setProfileState(next);
    // le serveur rend le profil canonique du compte : on garde son identifiant pour viser toujours le même
    upsertProfile(next).then((doc) => { if (doc?.id && doc.id !== next.id) { const n2 = { ...next, id: doc.id }; localStorage.setItem("sx_profile", JSON.stringify(n2)); setProfileState(n2); } }).catch(() => {});
    return next;
  }, [profile]);
  const clearProfile = useCallback(() => { localStorage.removeItem("sx_profile"); setProfileState(null); }, []);

  // hydrate profile from localStorage when AuthContext links/fetches an account profile
  useEffect(() => {
    const hyd = () => { try { const p = JSON.parse(localStorage.getItem("sx_profile") || "null"); if (p) setProfileState(p); } catch {} };
    window.addEventListener("sx-hydrate-profile", hyd);
    const clr = () => { setProfileState(null); };
    window.addEventListener("sx-clear-profile", clr);
    return () => { window.removeEventListener("sx-hydrate-profile", hyd); window.removeEventListener("sx-clear-profile", clr); };
  }, []);

  // ---- favorites ----
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sx_favorites") || "[]"); } catch { return []; }
  });
  const toggleFavorite = useCallback((id) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem("sx_favorites", JSON.stringify(next));
      return next;
    });
  }, []);
  const isFavorite = useCallback((id) => favorites.includes(id), [favorites]);
  // ---- ma liste : les œuvres à venir que le visiteur attend (étagère « Ma liste », nouvelles du journal de bord) ----
  const [wishlist, setWishlist] = useState(() => { try { return JSON.parse(localStorage.getItem("sx_wishlist") || "[]"); } catch { return []; } });
  const toggleWish = useCallback((id) => {
    setWishlist((prev) => { const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]; localStorage.setItem("sx_wishlist", JSON.stringify(next));
      // le journal de bord vu jusqu'ici : seules les nouvelles d'après comptent
      if (!prev.includes(id)) { try { const seen = JSON.parse(localStorage.getItem("sx_wish_seen") || "{}"); seen[id] = new Date().toISOString(); localStorage.setItem("sx_wish_seen", JSON.stringify(seen)); } catch (_) { /* rien */ } }
      return next; });
  }, []);
  const isWished = useCallback((id) => wishlist.includes(id), [wishlist]);

  // ---- announcements read-state (notification badge) ----
  const [seenAnnouncements, setSeenAnn] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sx_seen_ann") || "[]"); } catch { return []; }
  });
  const markAnnouncementsSeen = useCallback((ids) => {
    if (!ids || !ids.length) return;
    setSeenAnn((prev) => {
      const next = Array.from(new Set([...prev, ...ids]));
      localStorage.setItem("sx_seen_ann", JSON.stringify(next));
      return next;
    });
  }, []);

  // ---- interface customization ----
  // accent : uniquement temporaire (démo de la visite), jamais mémorisé
  const [accent, setAccentState] = useState(() => { localStorage.removeItem(LS.accent); return ""; });
  const [radius, setRadiusState] = useState(() => localStorage.getItem(LS.radius) || "");
  const phoneMQ = "(max-width: 767px)";
  const isPhoneNow = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia(phoneMQ).matches;
  const posterKey = (phone) => (phone ? "sx_postersize_mobile" : "sx_postersize_desktop");
  const resolvePoster = (phone) => localStorage.getItem(posterKey(phone)) || localStorage.getItem(LS.posterSize) || (phone ? "compact" : "compact");
  const [posterSize, setPosterSizeState] = useState(() => resolvePoster(isPhoneNow()));
  const [reduceMotion, setReduceMotionState] = useState(() => localStorage.getItem(LS.motion) === "1");
  const [cardTagline, setCardTaglineState] = useState(() => localStorage.getItem(LS.cardTagline) !== "0");
  const [layout, setLayoutState] = useState(() => localStorage.getItem(LS.layout) || "card");
  const [homeLayout, setHomeLayoutState] = useState(() => localStorage.getItem("sx_homelayout") || "steam");
  const scaleKey = (phone) => (phone ? "sx_textscale_mobile" : "sx_textscale_desktop");
  // resolve per-device text scale: device key -> legacy key -> default (petit on phone, grand on PC)
  const resolveScale = (phone) => localStorage.getItem(scaleKey(phone)) || localStorage.getItem("sx_scale_default_" + (phone ? "m" : "d")) || "normal";
  const [textScale, setTextScaleState] = useState(() => resolveScale(isPhoneNow()));

  // per-device values (for choosing PC & mobile independently from settings)
  const [posterDesktop, setPosterDesktopState] = useState(() => resolvePoster(false));
  const [posterMobile, setPosterMobileState] = useState(() => resolvePoster(true));
  const [textDesktop, setTextDesktopState] = useState(() => resolveScale(false));
  const [textMobile, setTextMobileState] = useState(() => resolveScale(true));
  const setPosterSizeFor = (phone, v) => {
    localStorage.setItem(posterKey(phone), v);
    if (phone) setPosterMobileState(v); else setPosterDesktopState(v);
    if (isPhoneNow() === phone) setPosterSizeState(v);
  };
  const setTextScaleFor = (phone, v) => {
    localStorage.setItem(scaleKey(phone), v);
    if (phone) setTextMobileState(v); else setTextDesktopState(v);
    if (isPhoneNow() === phone) setTextScaleState(v);
  };

  // ---- reader (chapter) preferences ----
  const [readerFont, setReaderFontState] = useState(() => localStorage.getItem(LS.rFont) || "serif");
  const [readerSize, setReaderSizeState] = useState(() => { const v = parseInt(localStorage.getItem(LS.rSize)); return Number.isFinite(v) ? v : 20; });
  const [readerLine, setReaderLineState] = useState(() => { const v = parseFloat(localStorage.getItem(LS.rLine)); return Number.isFinite(v) ? v : 1.9; });
  const [readerWidth, setReaderWidthState] = useState(() => localStorage.getItem(LS.rWidth) || "normal");
  const [readerDropcap, setReaderDropcapState] = useState(() => localStorage.getItem(LS.rDrop) !== "0");

  // creation ambient
  const [playingId, setPlayingId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [appPlaying, setAppPlaying] = useState(false);
  // Album en cours (ambiance « album:<clé> ») : le morceau qui joue, pour l'afficher
  const [albumTrack, setAlbumTrack] = useState(null);

  const cardAudio = useRef(null);
  const appAudio = useRef(null);
  const cardActiveRef = useRef(false); // synchronous guard: is a card ambient active?
  const mediaActiveRef = useRef(false); // synchronous guard: immersive media (cinema) owns the audio

  if (!cardAudio.current && typeof Audio !== "undefined") { cardAudio.current = new Audio(); cardAudio.current.loop = true; }
  // une seule musique à la fois : quand la musique de lecture (ou d'une carte) part, toutes les radios YouTube se taisent
  if (cardAudio.current && !cardAudio.current.__nxUne) { cardAudio.current.__nxUne = true; cardAudio.current.addEventListener("play", () => { try { window.dispatchEvent(new CustomEvent("nx-une-musique", { detail: "carte" })); } catch (_) { /* rien */ } }); }
  if (!appAudio.current && typeof Audio !== "undefined") { appAudio.current = new Audio(); appAudio.current.loop = true; window.__nxAppAudio = appAudio.current; } // (les Effaceurs peuvent la retourner pendant une incursion)

  useEffect(() => { localStorage.removeItem(LS.pin); }, []);
  const tstate = useThemeState();
  useEffect(() => { const el = document.documentElement; el.setAttribute("data-theme", baseOf(theme)); el.setAttribute("data-scene", sceneOf(theme)); }, [theme, tstate]);
  // non-looping reading tracks (music cues) reset the UI when they finish
  useEffect(() => {
    const a = cardAudio.current; if (!a) return;
    const onEnded = () => { setIsPlaying(false); };
    a.addEventListener("ended", onEnded);
    return () => a.removeEventListener("ended", onEnded);
  }, []);

  // apply interface customization to <html>
  useEffect(() => {
    const el = document.documentElement;
    if (accent) { el.style.setProperty("--brand", accent); el.style.setProperty("--brand-2", accent); }
    else if (!themeDef(theme)?.colors) { el.style.removeProperty("--brand"); el.style.removeProperty("--brand-2"); }
  }, [accent, theme]);
  useEffect(() => {
    const el = document.documentElement;
    if (radius) el.style.setProperty("--radius-base", radius);
    else if (themeDef(theme)?.radius == null) el.style.removeProperty("--radius-base");
  }, [radius, theme]);
  useEffect(() => { document.documentElement.setAttribute("data-poster", posterSize); }, [posterSize]);
  useEffect(() => { document.documentElement.setAttribute("data-motion", reduceMotion ? "reduced" : "full"); }, [reduceMotion]);
  useEffect(() => { document.documentElement.setAttribute("data-card-tagline", cardTagline ? "on" : "off"); }, [cardTagline]);
  useEffect(() => {
    const h = document.documentElement; h.setAttribute("data-textscale", textScale);
    const apply = () => {
      const s = window.screen || {}; const side = Math.min(s.width || 9999, s.height || 9999); const coarse = window.matchMedia?.("(pointer:coarse)").matches;
      const small = side < 768 && coarse; const tablet = !small && coarse && side <= 1100 && !window.matchMedia?.("(any-pointer:fine)").matches;
      const mv = document.querySelector('meta[name="viewport"]');
      h.toggleAttribute("data-tablet", tablet);
      if (small || tablet) {
        const z = zoomOf(textScale, tablet ? "tablet" : true); const land = window.matchMedia?.("(orientation: landscape)").matches;
        const w = (land ? Math.max : Math.min)(s.width, s.height);
        h.style.setProperty("--uiz", sansMeta ? String(z) : "1"); h.style.setProperty("--pz", String(z)); h.toggleAttribute("data-etroit", sansMeta && window.innerWidth / z < 352); h.style.setProperty("--zp", String(Math.round((small ? Math.min(z / 0.76, Math.max(1, w / 290)) / z : 1) * 1000) / 1000)); // --zp : ce qu'il faut aux textes et aux menus de l'artiste pour avoir leur vraie taille ; aA les agrandit avec le reste, sans jamais déborder. // --pz : combien le téléphone réduit la page ; les textes à lire de près s'en servent pour garder leur vraie taille
        mv?.setAttribute("content", z === 1 || sansMeta ? "width=device-width, initial-scale=1, viewport-fit=cover" : `width=${Math.round(w / z)}, initial-scale=${z}, viewport-fit=cover`);
      } else {
        h.style.setProperty("--uiz", String(zoomOf(textScale, false))); h.style.setProperty("--pz", "1"); h.style.setProperty("--zp", "1");
        mv?.setAttribute("content", "width=device-width, initial-scale=1, viewport-fit=cover");
      }
      resetUiRatio(); window.dispatchEvent(new Event("resize"));
    };
    apply();
    const voir = setTimeout(() => { const s = window.screen || {}, side = Math.min(s.width || 9999, s.height || 9999); if (sansMeta || side >= 768 || !window.matchMedia?.("(pointer:coarse)").matches) return; const w = window.matchMedia("(orientation: landscape)").matches ? Math.max(s.width, s.height) : side, z = zoomOf(textScale, true), i = window.innerWidth; if (z !== 1 && Math.abs(i - w) < Math.abs(i - w / z)) { sansMeta = true; apply(); } }, 450);
    const o = () => setTimeout(apply, 250); window.addEventListener("orientationchange", o);
    return () => { clearTimeout(voir); window.removeEventListener("orientationchange", o); };
  }, [textScale]); // eslint-disable-line react-hooks/exhaustive-deps
  // switch to the device's own remembered size when crossing the phone/desktop breakpoint
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia(phoneMQ);
    const onChange = () => { setTextScaleState(resolveScale(mq.matches)); setPosterSizeState(resolvePoster(mq.matches)); };
    mq.addEventListener ? mq.addEventListener("change", onChange) : mq.addListener(onChange);
    return () => { mq.removeEventListener ? mq.removeEventListener("change", onChange) : mq.removeListener(onChange); };
    // eslint-disable-next-line
  }, []);

  useEffect(() => { const tp = themeDef(theme, tstate)?.sfx_pack; configureSound({ pack: soundPack === "silence" ? "silence" : themeSfx[theme] && isValidPack(themeSfx[theme]) ? themeSfx[theme] : tp && tp !== "auto" && isValidPack(tp) ? tp : "auto", theme: baseOf(theme), muted: muted || muteSfx, volume: uiVolume }); }, [soundPack, theme, muted, muteSfx, uiVolume, tstate, themeSfx]);
  useEffect(() => {
    const vMusic = (muted || muteMusic) ? 0 : musicVolume;
    if (cardAudio.current) cardAudio.current.volume = vMusic;
    if (appAudio.current) appAudio.current.volume = (muted || muteMusic) ? 0 : musicVolume * 0.85;
    localStorage.setItem(LS.music, String(musicVolume));
  }, [musicVolume, muted, muteMusic]);
  useEffect(() => { localStorage.setItem(LS.ui, String(uiVolume)); }, [uiVolume]);

  // default ambience, theme & poster size from server settings when the visitor has never chosen
  useEffect(() => {
    const legacyPoster = localStorage.getItem(LS.posterSize);
    const needPosterD = !(localStorage.getItem(posterKey(false)) || legacyPoster);
    const needPosterM = !(localStorage.getItem(posterKey(true)) || legacyPoster);
    const needAmb = storedAmbience === null;
    const needTheme = storedTheme === null;
    const needMode = storedMode === null;
    getSettings().then((s) => {
      setBranchements(s?.branchements); // le son de chaque moment, choisi par l'admin
      prechargerSons(); prechargerSon(s?.demarrage?.shop_son || "s079"); Object.values(s?.demarrage || {}).forEach((v) => { if (/^([sc]\d{2,3}|o:[\w/-]+)$/.test(String(v))) prechargerSon(v); }); // chargés d'avance : aucun son en retard (et celui du Shop)
      // taille aA par défaut choisie par l'admin (gardée pour le prochain démarrage, sans flash)
      [[false, s?.default_scale_desktop], [true, s?.default_scale_mobile]].forEach(([ph, v]) => {
        if (!v) return; localStorage.setItem("sx_scale_default_" + (ph ? "m" : "d"), v);
        if (!localStorage.getItem(scaleKey(ph))) { if (ph) setTextMobileState(v); else setTextDesktopState(v); if (isPhoneNow() === ph) setTextScaleState(v); }
      });
      { const ok = (k) => THEMES.some((t) => t.key === k) || isCustomKey(k) || isOsKey(k), P = (s?.theme_hasard || []).filter(ok), fixe = s?.demarrage?.pub_theme === "non"; const tire = P.length > 1 ? P[Math.floor(Math.random() * P.length)] : ok(s?.default_theme) ? s.default_theme : "abysse";
        setImpose((cur) => (fixe ? (cur && (P.length > 1 ? P.includes(cur) : cur === s?.default_theme) ? cur : tire) : "")); try { localStorage.setItem("sx_theme_srv", JSON.stringify({ def: s?.default_theme || "", pool: P, fixe, tire })); } catch (_) { /* rien */ } }
      if (!needAmb && !needTheme && !needPosterD && !needPosterM && !needMode) return;
      if (needMode && ["loop", "sequence", "shuffle"].includes(s?.default_play_mode)) setPlayModeState(s.default_play_mode);
      if (needAmb && s?.default_ambience_id) setAmbienceId(s.default_ambience_id);
      // Mode « au hasard » : à chaque visite, un des thèmes choisis par l'admin (tant que le visiteur n'en a pas choisi un lui-même)
      const okT = (k) => THEMES.some((t) => t.key === k) || isCustomKey(k) || isOsKey(k);
      const pool = (s?.theme_hasard || []).filter(okT);
      if (needTheme && pool.length > 1) setThemeState((cur) => (pool.includes(cur) ? cur : pool[Math.floor(Math.random() * pool.length)]));
      else if (needTheme && okT(s?.default_theme)) setThemeState(s.default_theme);
      if (needPosterD && s?.default_poster_desktop) { setPosterDesktopState(s.default_poster_desktop); if (!isPhoneNow()) setPosterSizeState(s.default_poster_desktop); }
      if (needPosterM && s?.default_poster_mobile) { setPosterMobileState(s.default_poster_mobile); if (isPhoneNow()) setPosterSizeState(s.default_poster_mobile); }
    }).catch(() => {});
  }, []); // eslint-disable-line

  // Charge un morceau d'album dans le lecteur de la Station (lien signé R2) ; i absent = là où on en était
  // (Towball's Crossing commence par le morceau de l'heure qu'il est)
  const loadAlbumTrack = useCallback(async (a, key, i) => {
    const al = albumOf(key); if (!al || !al.tracks.length) return false;
    await loadMusicStatus();
    const N = al.tracks.length; let k = i ?? (hourTrack(al) >= 0 ? hourTrack(al) : jbRef.current?.mode === "shuffle" ? Math.floor(Math.random() * N) : albumPos(key)); k = ((k % N) + N) % N; // en aléatoire, le premier morceau est tiré au sort
    // seuls les morceaux présents sur le serveur (ou R2) jouent : on passe à celui d'après
    let tries = 0; while (!hasTrack(al.tracks[k].file) && tries++ < N) k = (k + 1) % N;
    if (!hasTrack(al.tracks[k].file)) return false;
    const t = al.tracks[k]; let n2 = (k + 1) % N; while (!hasTrack(al.tracks[n2].file) && n2 !== k) n2 = (n2 + 1) % N; const nx = al.tracks[n2];
    let u = ""; try { u = await trackUrl(t.file, [nx.file]); } catch (_) { u = ""; }
    if (!u) return false;
    a.loop = false; a.src = u; a.dataset.track = String(k); setAlbumPos(key, k); setAlbumTrack({ key, i: k, title: t.title, by: t.by || al.by, album: al.title, n: al.tracks.length });
    return true;
  }, []);
  const apresSplash = useRef(false); // la musique attend la fin du splash
  // app ambience control (never overlaps with a card ambient)
  const startAppAmbience = useCallback(() => {
    const a = appAudio.current;
    if (!a || !ambienceId || muted || muteMusic) return;
    if (splashEnCours()) { apresSplash.current = true; return; } // pendant un splash, on n'entend que lui ; elle partira juste après
    if (mediaActiveRef.current) return;           // cinema / immersive media owns the channel
    if (cardActiveRef.current) return;            // a card ambient owns the audio channel
    if (cardAudio.current && !cardAudio.current.paused) return; // card still audible (during fade)
    if (!a.paused && a.dataset.aid === ambienceId) return; // already playing this track
    // Un album : le morceau vient de R2 par un lien signé (demandé au serveur), on lance quand il est prêt
    if (isAlbumId(ambienceId) && (a.dataset.aid !== ambienceId || !a.src)) { a.dataset.aid = ambienceId; loadAlbumTrack(a, albumKeyOf(ambienceId)).then((ok) => { if (ok && splashEnCours()) { apresSplash.current = true; return; } if (ok && a.dataset.aid === ambienceId && !mediaActiveRef.current) { a.volume = 0; a.play().then(() => { setAppPlaying(true); fadeTo(a, musicVolume * 0.85, 500); }).catch(() => setAppPlaying(false)); } }); return; }
    if (a.dataset.aid !== ambienceId) { a.src = ambienceUrl(ambienceId); a.dataset.aid = ambienceId; a.loop = jbRef.current.mode === "loop"; }
    a.volume = 0;
    a.play().then(() => { setAppPlaying(true); fadeTo(a, musicVolume * 0.85, 500); }).catch(() => {
      setAppPlaying(false);
      // mêmes règles que la musique d'une œuvre : relance au premier geste si le navigateur a refusé le son
      const evs = ["pointerdown", "touchend", "keydown"];
      const retry = () => { evs.forEach((e) => window.removeEventListener(e, retry, true)); if (splashEnCours()) { apresSplash.current = true; return; } if (mediaActiveRef.current || cardActiveRef.current || !a.paused) return; a.play().then(() => { setAppPlaying(true); fadeTo(a, musicVolume * 0.85, 500); }).catch(() => {}); };
      evs.forEach((e) => window.addEventListener(e, retry, { capture: true, once: true, passive: true }));
    });
  }, [ambienceId, muted, muteMusic, musicVolume]);
  // la musique démarre juste après le splash
  useEffect(() => { const h = () => startAppAmbience(); window.addEventListener("sx-entered", h); return () => window.removeEventListener("sx-entered", h); }, [startAppAmbience]);
  // un splash commence : la musique s'efface vite. Il finit : elle reprend où elle en était, en douceur, si elle jouait ou devait jouer.
  useEffect(() => { const h = (e) => { const a = appAudio.current; if (!a) return;
    if (e.detail?.on) { if (!a.paused) { apresSplash.current = true; fadeTo(a, 0, 250, () => { if (splashEnCours()) a.pause(); }); } return; }
    if (!apresSplash.current) return; apresSplash.current = false; if (!a.paused) fadeTo(a, (muted || muteMusic) ? 0 : musicVolume * 0.85, 500); else startAppAmbience(); };
    window.addEventListener("nx-silence", h); return () => window.removeEventListener("nx-silence", h); }, [startAppAmbience, muted, muteMusic, musicVolume]);

  const stopAppAmbience = useCallback((immediate) => {
    const a = appAudio.current; if (!a) return;
    setAppPlaying(false);
    if (immediate || a.paused) { a.pause(); }
    else { fadeTo(a, 0, 600, () => a.pause()); }
  }, []);

  useEffect(() => {
    if (!ambienceId || muted || muteMusic) { stopAppAmbience(true); return; }
    if (!cardActiveRef.current) startAppAmbience();
  }, [ambienceId, muted, muteMusic, startAppAmbience, stopAppAmbience]);

  // Jukebox : boucle sur une piste, enchaînement dans l'ordre, ou aléatoire sans répétition avant la fin du cycle
  const jbRef = useRef({ id: ambienceId, mode: playMode, bag: [], errors: 0 });
  jbRef.current.id = ambienceId; jbRef.current.mode = playMode;
  useEffect(() => { if (appAudio.current) appAudio.current.loop = playMode === "loop" && !isAlbumId(jbRef.current.id); jbRef.current.bag = []; }, [playMode]);
  const nextAmbience = useCallback(async (dir = 1) => {
    const j = jbRef.current;
    if (isAlbumId(j.id)) { // dans un album : morceau suivant (ou au hasard), sans quitter l'album
      const a = appAudio.current; const key = albumKeyOf(j.id); const al = albumOf(key); if (!a || !al) return;
      const cur = +(a.dataset.track || 0); const nxt = j.mode === "shuffle" ? Math.floor(Math.random() * al.tracks.length) : cur + (dir < 0 ? -1 : 1);
      if (await loadAlbumTrack(a, key, nxt)) a.play().then(() => { setAppPlaying(true); a.volume = musicVolumeRef.current * 0.85; }).catch(() => {});
      return;
    }
    let ids = [];
    try { ids = (await listAmbiences()).map((x) => x.id); } catch (_) { return; }
    if (!ids.length) return;
    let next;
    if (j.mode === "shuffle") {
      j.bag = j.bag.filter((x) => ids.includes(x) && x !== j.id);
      if (!j.bag.length) j.bag = ids.filter((x) => x !== j.id).sort(() => Math.random() - 0.5);
      next = j.bag.shift() || j.id;
    } else {
      next = ids[(ids.indexOf(j.id) + 1) % ids.length];
    }
    const a = appAudio.current;
    if (next === j.id && a) { a.currentTime = 0; a.play().catch(() => {}); return; }
    setAmbienceId(next); localStorage.setItem(LS.ambience, next);
  }, [loadAlbumTrack]);
  useEffect(() => {
    const a = appAudio.current; if (!a) return;
    const onEnded = () => { if (jbRef.current.mode !== "loop" || isAlbumId(jbRef.current.id)) { jbRef.current.errors = 0; nextAmbience(); } }; // un album s'enchaîne toujours
    const onError = () => { if ((jbRef.current.mode !== "loop" || isAlbumId(jbRef.current.id)) && a.src && jbRef.current.errors++ < 5) nextAmbience(); };
    const onPlaying = () => { jbRef.current.errors = 0; };
    a.addEventListener("ended", onEnded); a.addEventListener("error", onError); a.addEventListener("playing", onPlaying);
    return () => { a.removeEventListener("ended", onEnded); a.removeEventListener("error", onError); a.removeEventListener("playing", onPlaying); };
  }, [nextAmbience]);
  const musicVolumeRef = useRef(musicVolume); musicVolumeRef.current = musicVolume;
  // Lancer un album (au début, ou à un morceau précis) sur le lecteur de la Station
  const playAlbum = (key, i = 0) => {
    const a = appAudio.current; const id = "album:" + key; setAlbumPos(key, i);
    if (muted) toggleMute(); if (muteMusic) toggleMusic();
    if (ambienceId === id && a) { loadAlbumTrack(a, key, i).then((ok) => ok && a.play().then(() => { setAppPlaying(true); a.volume = musicVolume * 0.85; }).catch(() => {})); return; }
    if (a) a.dataset.aid = ""; selectAmbience(id);
  };
  const setPlayMode = (m) => { setPlayModeState(m); localStorage.setItem(LS.playMode, m); };

  const startRef = useRef(startAppAmbience);
  startRef.current = startAppAmbience;
  useEffect(() => {
    const kick = () => { if (!cardActiveRef.current) startRef.current(); };
    const events = ["pointerdown", "click", "keydown", "touchstart"];
    events.forEach((e) => window.addEventListener(e, kick, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, kick));
  }, []);

  // temp : un essai (éditeur de thème, aperçu) qui ne devient jamais le thème enregistré du visiteur
  // Dans l'Atelier avec son thème à soi, changer de thème change celui de l'Atelier, pas celui que voient les visiteurs
  const setTheme = (t, temp = false) => { if (dansAtelier() && !temp) { choisirThemeAtelier(t); return; } setThemeState(t); if (!temp) { localStorage.setItem(LS.theme, t); window.dispatchEvent(new Event("nx-prefs-maj")); } };
  // le thème choisi par ce compte sur un autre appareil arrive ici
  useEffect(() => { const f = () => { const k = localStorage.getItem(LS.theme); if (k && (THEMES.some((t) => t.key === k) || isCustomKey(k) || isOsKey(k))) setThemeState(k); }; const g = () => { try { setFavorites(JSON.parse(localStorage.getItem("sx_favorites") || "[]")); } catch (_) { /* rien */ } }; window.addEventListener("nx-theme-compte", f); window.addEventListener("nx-favoris-compte", g); return () => { window.removeEventListener("nx-theme-compte", f); window.removeEventListener("nx-favoris-compte", g); }; }, []);
  const setMusicVolume = (v) => setMusicVolumeState(v);
  const setUiVolume = (v) => setUiVolumeState(v);
  const setPack = (p) => { setSoundPack(p); localStorage.setItem(LS.pack, p); };
  const setCustom = (obj) => { setCustomSounds(obj); localStorage.setItem(LS.custom, JSON.stringify(obj)); };
  const toggleMute = () => setMuted((m) => { const nv = !m; localStorage.setItem(LS.mute, nv ? "1" : "0"); return nv; });
  // 19 déc. (Brichel : « je coupe le son, je le remets, ça ne marche pas ») : couper tout le son coupe aussi les lecteurs à part
  // (albums, Radio, ambiances) et les prévient ; le remettre les prévient aussi.
  useEffect(() => { try { window.dispatchEvent(new CustomEvent("nx-son-global", { detail: { coupe: muted } })); if (muted) window.dispatchEvent(new Event("nx-album-pause")); } catch (_) { /* rien */ } }, [muted]);
  const selectAmbience = (id) => { setAmbienceId(id); localStorage.setItem(LS.ambience, id || ""); };

  const setAccent = (v) => setAccentState(v || "");
  const setRadius = (v) => { setRadiusState(v); v ? localStorage.setItem(LS.radius, v) : localStorage.removeItem(LS.radius); };
  const setPosterSize = (v) => { const ph = isPhoneNow(); setPosterSizeState(v); localStorage.setItem(posterKey(ph), v); if (ph) setPosterMobileState(v); else setPosterDesktopState(v); };
  const setReduceMotion = (v) => { setReduceMotionState(v); localStorage.setItem(LS.motion, v ? "1" : "0"); };
  const setCardTagline = (v) => { setCardTaglineState(v); localStorage.setItem(LS.cardTagline, v ? "1" : "0"); };
  const setLayout = (v) => { setLayoutState(v); localStorage.setItem(LS.layout, v); };
  const setHomeLayout = (v) => { setHomeLayoutState(v); localStorage.setItem("sx_homelayout", v); };
  const setTextScale = (v) => { const ph = isPhoneNow(); setTextScaleState(v); localStorage.setItem(scaleKey(ph), v); if (ph) setTextMobileState(v); else setTextDesktopState(v); };

  const setReaderFont = (v) => { setReaderFontState(v); localStorage.setItem(LS.rFont, v); };
  const setReaderSize = (v) => { setReaderSizeState(v); localStorage.setItem(LS.rSize, String(v)); };
  const setReaderLine = (v) => { setReaderLineState(v); localStorage.setItem(LS.rLine, String(v)); };
  const setReaderWidth = (v) => { setReaderWidthState(v); localStorage.setItem(LS.rWidth, v); };
  const setReaderDropcap = (v) => { setReaderDropcapState(v); localStorage.setItem(LS.rDrop, v ? "1" : "0"); };


  const sfx = useCallback((event) => { if (!muted && !muteSfx) playUiSound(event); }, [muted, muteSfx]);
  const toggleSfx = () => setMuteSfx((m) => { const nv = !m; localStorage.setItem(LS.mSfx, nv ? "1" : "0"); return nv; });
  const toggleMusic = () => setMuteMusic((m) => { const nv = !m; localStorage.setItem(LS.mMusic, nv ? "1" : "0"); return nv; });

  // Called on the first explicit user gesture (entry screen) to unlock audio playback.
  const primeAudio = useCallback(() => {
    primeAudioCtx();
    if (!cardActiveRef.current) startAppAmbience();
  }, [startAppAmbience]);

  const playAmbient = useCallback((id) => {
    const a = cardAudio.current; if (!a) return;
    // toggle off if this card is already playing
    if (playingId === id && isPlaying) {
      fadeTo(a, 0, 250, () => { a.pause(); a.currentTime = 0; cardActiveRef.current = false; startAppAmbience(); });
      setIsPlaying(false);
      return;
    }
    // starting (or switching) a card ambient — take exclusive ownership
    window.dispatchEvent(new Event("nx-album-pause")); // un album en cours se met en pause
    cardActiveRef.current = true;
    stopAppAmbience(true); // cut app ambience immediately, no overlap
    a.src = audioUrl(id);
    a.volume = 0;
    a.play().then(() => {
      setPlayingId(id); setIsPlaying(true);
      if (!muted) fadeTo(a, musicVolume, 400);
    }).catch(() => {
      setPlayingId(id); setIsPlaying(false);
      // tablette / téléphone : le navigateur refuse le son avant un premier geste — on relance au premier toucher
      const src = a.src; const evs = ["pointerdown", "touchend", "keydown"];
      const retry = () => { evs.forEach((e) => window.removeEventListener(e, retry, true)); if (a.src !== src || !cardActiveRef.current || mediaActiveRef.current) return; a.play().then(() => { setIsPlaying(true); if (!muted) fadeTo(a, musicVolume, 400); }).catch(() => {}); };
      evs.forEach((e) => window.addEventListener(e, retry, { capture: true, once: true, passive: true }));
    });
  }, [playingId, isPlaying, musicVolume, muted, startAppAmbience, stopAppAmbience]);

  const stopAmbient = useCallback(() => {
    const a = cardAudio.current;
    if (a && !a.paused) {
      fadeTo(a, 0, 200, () => { a.pause(); a.currentTime = 0; cardActiveRef.current = false; startAppAmbience(); });
    } else {
      cardActiveRef.current = false;
      if (a) { a.pause(); a.currentTime = 0; }
      startAppAmbience();
    }
    setIsPlaying(false); setPlayingId(null);
  }, [startAppAmbience]);

  // Immersive media mode (Cinema): only the film's sound plays. Silence app ambience + card ambient
  // and block the auto-restart, then restore everything on exit.
  // fade : un jeu qui démarre (Arcade) — la musique et l'ambiance s'éteignent en fondu au lieu d'être coupées net
  const enterMediaMode = useCallback((fade = false) => {
    mediaActiveRef.current = true;
    stopAppAmbience(fade !== true);
    const a = cardAudio.current;
    if (a && !a.paused) { if (fade === true) fadeTo(a, 0, 600, () => { a.pause(); a.currentTime = 0; }); else { a.pause(); a.currentTime = 0; } }
    cardActiveRef.current = false;
    setIsPlaying(false); setPlayingId(null);
  }, [stopAppAmbience]);

  const exitMediaMode = useCallback(() => {
    mediaActiveRef.current = false;
    if (!cardActiveRef.current) startAppAmbience();
  }, [startAppAmbience]);

  // Reading / immersion track (chapter reader) — distinct from the card ambient.
  const readingKey = (id) => "reading:" + id;
  const playReading = useCallback((id, hasReading) => {
    const a = cardAudio.current; if (!a) return;
    const key = readingKey(id);
    // toggle pause while staying in reading mode (no app ambience resume)
    if (playingId === key && isPlaying) {
      fadeTo(a, 0, 200, () => a.pause());
      setIsPlaying(false);
      return;
    }
    cardActiveRef.current = true;      // own the channel; blocks app ambience
    stopAppAmbience(true);
    if (!hasReading) {                 // no reading track -> immersive silence
      a.pause(); a.currentTime = 0; setIsPlaying(false); setPlayingId(key); return;
    }
    a.src = readingAudioUrl(id); a.volume = 0;
    a.play().then(() => { setPlayingId(key); setIsPlaying(true); if (!muted) fadeTo(a, musicVolume, 400); })
      .catch(() => { setPlayingId(key); setIsPlaying(false); });
  }, [playingId, isPlaying, muted, musicVolume, stopAppAmbience]);

  // Play a specific reading track (per-chapter music). Fades between sources and
  // dedupes so switching chapters that share the same fallback track won't restart it.
  // Musique YouTube (repère inséré par recherche) : lue par le lecteur intégré de YouTube, dans une petite fenêtre visible.
  // Une seule musique à la fois : lancer YouTube coupe la musique de lecture, et inversement.
  const [ytMini, setYtMini] = useState(null); // { vid, title, key }
  const ytOf = (u = "") => (String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1] || "";
  const playReadingUrl = useCallback((url, key, opts = {}) => {
    const a = cardAudio.current; if (!a) return;
    const vid = ytOf(url);
    if (vid) { cardActiveRef.current = true; stopAppAmbience(true); if (!a.paused) fadeTo(a, 0, 200, () => a.pause()); setIsPlaying(false); setYtMini({ vid, title: opts.title || "Musique", key }); return; }
    setYtMini(null);
    const loop = opts.loop !== false;
    cardActiveRef.current = true;      // own the channel; blocks app ambience
    stopAppAmbience(true);
    if (!url) {                        // no track -> immersive silence
      if (!a.paused) fadeTo(a, 0, 200, () => a.pause());
      a.dataset.rsrc = ""; setIsPlaying(false); setPlayingId(key); return;
    }
    // already playing this exact source: just keep going
    if (!a.paused && a.dataset.rsrc === url) { setPlayingId(key); setIsPlaying(true); return; }
    const swap = () => {
      a.loop = loop;
      a.src = url; a.dataset.rsrc = url; a.volume = 0;
      a.play().then(() => { setPlayingId(key); setIsPlaying(true); if (!muted) fadeTo(a, musicVolume, 400); })
        .catch(() => { setPlayingId(key); setIsPlaying(false); });
    };
    if (!a.paused) fadeTo(a, 0, 200, swap); else swap();
  }, [muted, musicVolume, stopAppAmbience]);

  const toggleReadingUrl = useCallback((url, key, opts = {}) => {
    const a = cardAudio.current; if (!a) return;
    if (ytOf(url)) { if (ytMini?.key === key) { setYtMini(null); return; } playReadingUrl(url, key, opts); return; }
    if (playingId === key && isPlaying) { fadeTo(a, 0, 200, () => a.pause()); setIsPlaying(false); return; }
    playReadingUrl(url, key, opts);
  }, [playingId, isPlaying, playReadingUrl, ytMini]);

  // Stop whatever reading track is playing (immersive OR an inline music cue),
  // without leaving reading mode — used by the reader top-bar stop button.
  const pauseReading = useCallback(() => {
    setYtMini(null);
    const a = cardAudio.current; if (!a) return;
    if (!a.paused) fadeTo(a, 0, 200, () => a.pause());
    setIsPlaying(false);
  }, []);

  // Resume the currently loaded reading track (used by the mini player).
  const resumeReading = useCallback(() => {
    const a = cardAudio.current; if (!a || !a.src) return;
    cardActiveRef.current = true; stopAppAmbience(true);
    if (a.ended || (a.duration && a.currentTime >= a.duration - 0.05)) a.currentTime = 0;
    a.play().then(() => { setIsPlaying(true); if (!muted) fadeTo(a, musicVolume, 300); }).catch(() => {});
  }, [muted, musicVolume, stopAppAmbience]);

  const getReadingAudio = useCallback(() => cardAudio.current, []);

  // Called when leaving the chapter reader: restore the card ambient (or app ambience).
  const endReading = useCallback((creationId, hasCardAudio) => {
    setYtMini(null);
    const a = cardAudio.current;
    const resume = () => {
      cardActiveRef.current = false;
      if (hasCardAudio && creationId) playAmbient(creationId);
      else startAppAmbience();
    };
    if (a && !a.paused) fadeTo(a, 0, 200, () => { a.pause(); a.currentTime = 0; resume(); });
    else { if (a) { a.pause(); a.currentTime = 0; } resume(); }
    setIsPlaying(false); setPlayingId(null);
  }, [playAmbient, startAppAmbience]);

  const value = {
    theme, stationTheme, setTheme, isAdmin, realAdmin, spectator, setSpectator,
    musicVolume, setMusicVolume, uiVolume, setUiVolume, muted, toggleMute,
    muteSfx, muteMusic, toggleSfx, toggleMusic,
    soundPack, setPack, themeSfx, setThemeSfx, customSounds, setCustom, sfx,
    ambienceId, selectAmbience, appPlaying, playMode, setPlayMode, nextAmbience, albumTrack, playAlbum,
    profile, saveProfile, clearProfile,
    favorites, toggleFavorite, isFavorite, wishlist, toggleWish, isWished, ytMini, setYtMini,
    seenAnnouncements, markAnnouncementsSeen,
    playingId, isPlaying, playAmbient, stopAmbient, playReading, endReading, primeAudio,
    playReadingUrl, toggleReadingUrl, pauseReading, resumeReading, getReadingAudio,
    enterMediaMode, exitMediaMode,
    accent, setAccent, radius, setRadius, posterSize, setPosterSize, reduceMotion, setReduceMotion, cardTagline, setCardTagline, textScale, setTextScale,
    layout, setLayout,
    homeLayout, setHomeLayout,
    posterDesktop, posterMobile, setPosterSizeFor, textDesktop, textMobile, setTextScaleFor,
    readerFont, setReaderFont, readerSize, setReaderSize, readerLine, setReaderLine, readerWidth, setReaderWidth, readerDropcap, setReaderDropcap,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
