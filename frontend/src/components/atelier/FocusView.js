import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { reagir } from "@/components/atelier/nexusos/systeme";
import { IoClose, IoPlay, IoPause, IoStop, IoExpand, IoVideocamOutline, IoVolumeHigh, IoVolumeMute, IoMusicalNotes, IoChevronDown, IoChevronUp, IoAdd, IoTrashOutline, IoPlayBack, IoPlayForward, IoDesktopOutline, IoRemove, IoTimerOutline, IoFilmOutline, IoMoonOutline, IoContractOutline, IoImageOutline } from "react-icons/io5";
import { toast } from "sonner";
import { createPortal } from "react-dom";
import { useApp } from "@/context/AppContext";
import { useThemeList, useThemeState, themeDef } from "@/lib/themeStore";
import { useDecorPick } from "@/lib/lumiere";
import { decorOf } from "@/lib/decors";
import { CoverDialog } from "@/components/atelier/AlexCore";
import { showMenu } from "@/components/atelier/ContextMenu";
import { getUniPlaylist } from "@/lib/atelier";
import { toEmbed, toScreen } from "@/lib/embed";
import CosmicBackground from "@/components/CosmicBackground";
import { SoundBtn } from "@/components/StationMenu";
import { urlIci } from "@/lib/station";
import { isOeuvre } from "@/lib/atelier";
import "@/components/atelier/focusNx.css";
import "@/components/atelier/focusNx2.css";
import { Murmures } from "@/data/murmures";
const Veille = lazy(() => import("@/components/atelier/navs/Veille"));

const DURS = [["15", 15], ["25", 25], ["45", 45], ["60", 60], ["90", 90], ["Libre", 0]];
// 20 déc. (Brichel : « le timer est moche et on ne peut pas le changer ») : cinq cadrans au choix, gardés d'une fois sur l'autre
const CADRANS = [["nexus", "Cercle", "Soixante points à tourner au doigt"], ["orbite", "Orbite", "Les minutes, et les secondes dedans"], ["barres", "Onde", "Une onde de points à balayer"], ["grille", "Grille", "Soixante points en carré"], ["anneau", "Anneau", "Un fin cercle qui se remplit"], ["geant", "Géant", "Les chiffres en très grand"], ["flip", "Flip", "Les cartes qui tombent"], ["pixels", "Pixels", "Un écran à points"], ["discret", "Discret", "Petit, pour la vidéo"]];
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* rien */ } };
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const JKEY = "nexus-focus-jours"; // les secondes de focus, jour par jour (les 7 derniers jours s'affichent en bas)
const lireJours = () => { try { return JSON.parse(localStorage.getItem(JKEY) || "{}") || {}; } catch (_) { return {}; } };
const weekKey = () => { const d = new Date(); const o = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); o.setUTCDate(o.getUTCDate() + 4 - (o.getUTCDay() || 7)); const y = new Date(Date.UTC(o.getUTCFullYear(), 0, 1)); return o.getUTCFullYear() + "-W" + Math.ceil(((o - y) / 86400000 + 1) / 7); };

// Bibliothèque de liens vidéo/ambiance du Focus (stockée en local) — tu choisis, rien ne se lance tout seul avec le son.
const VKEY = "nexus-focus-vids";
const loadVids = () => { try { const v = JSON.parse(localStorage.getItem(VKEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
const saveVids = (v) => { try { localStorage.setItem(VKEY, JSON.stringify(v)); } catch (_) {} };

// Lien → fond vidéo (toujours démarré muet ; le son s'active ensuite via l'API, sans recharger)
const ORIGIN = typeof window !== "undefined" ? window.location.origin : "";
const ytThumb = (u = "") => { const y = (u.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1]; return y ? `https://i.ytimg.com/vi/${y}/mqdefault.jpg` : ""; };
const bgVideo = (raw) => {
  const url = (raw || "").trim(); if (!url) return null;
  const common = `&enablejsapi=1&origin=${encodeURIComponent(ORIGIN)}&modestbranding=1&playsinline=1&rel=0`;
  const listId = (url.match(/[?&]list=([\w-]+)/) || [])[1];
  const y = (url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/) || [])[1];
  if (listId && !y) return { yt: `https://www.youtube.com/embed/videoseries?list=${listId}&autoplay=1&mute=1&loop=1${common}`, canSound: true };
  if (y) return { yt: `https://www.youtube.com/embed/${y}?autoplay=1&mute=1&controls=0&loop=1&playlist=${listId || y}${common}&iv_load_policy=3`, canSound: true };
  const em = toEmbed(url);
  if (em?.video) return { video: em.video, canSound: true };
  if (em?.src && !em.blocked) return { src: em.src, canSound: false };
  return null;
};
const sbtn = { borderColor: "var(--line)", borderRadius: "0", color: "var(--text-primary)", background: "color-mix(in srgb,var(--bg-primary) 60%,transparent)" };

// Mode Focus — un lieu immersif : concentration, repos, ou immersion totale. Pas un pomodoro, une respiration.
export default function FocusView({ at, onClose }) {
  const THEMES = useThemeList();
  const { sfx, theme, setTheme, enterMediaMode, exitMediaMode } = useApp();
  const [mode, setMode] = useState("focus"); // focus | repos | immersion
  const [dur, setDur] = useState(() => { const n = parseInt(lsGet("nexus-focus-dur", "25"), 10); return Number.isFinite(n) && n >= 0 && n <= 240 ? n : 25; });
  const [left, setLeft] = useState(() => dur * 60);
  const [cadran, setCadran] = useState(() => lsGet("nexus-focus-cadran2", "nexus"));
  const [cadrans, setCadrans] = useState(false); const [saisie, setSaisie] = useState(null);
  // 20 déc. (Brichel : « connecte bien au thème, mets le thème en fond, lisible, et la possibilité de changer l'image ») :
  // le fond du Focus est celui du thème (son décor), ou l'image de ton bureau, ou une image choisie (la page Artwork, Ma galerie comprise)
  const st = useThemeState(); const pick = useDecorPick(theme);
  const [fondMode, setFondMode] = useState(() => lsGet("nexus-focus-fond", "theme")); const [fondImg, setFondImg] = useState(() => lsGet("nexus-focus-fond-img", ""));
  const [fonds, setFonds] = useState(false); const [choixImg, setChoixImg] = useState(false);
  useEffect(() => { lsSet("nexus-focus-fond", fondMode); lsSet("nexus-focus-fond-img", fondImg); }, [fondMode, fondImg]);
  const fondTheme = (() => { const d = themeDef(theme, st); const L = d?.bg?.type === "compose" ? d.bg.layers : null; const id = pick || L?.decor; const x = id ? decorOf(id) : null; return x?.full || x?.thumb || ""; })();
  const fondBureau = (() => { try { const S = JSON.parse(localStorage.getItem("nx-os-1") || "{}"); return S.img || S.imgs?.[0]?.src || ""; } catch (_) { return ""; } })();
  const fond = fondMode === "image" ? fondImg : fondMode === "bureau" ? fondBureau : fondMode === "aucun" ? "" : fondTheme;
  const menuFond = () => [{ label: "Le fond du thème", onClick: () => setFondMode("theme") }, { label: "L'image de mon bureau", onClick: () => setFondMode("bureau") }, { label: "Choisir une image…", onClick: () => setChoixImg(true) }, "-", { label: "Sans image", onClick: () => setFondMode("aucun") }];
  useEffect(() => { lsSet("nexus-focus-cadran2", cadran); }, [cadran]);
  useEffect(() => { lsSet("nexus-focus-dur", String(dur)); }, [dur]);
  const regler = (m) => { if (running) return; setDur(Math.max(1, Math.min(240, Math.round(m)))); try { sfx("nav"); } catch (_) { /* rien */ } };
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [targetId, setTargetId] = useState("");
  const [streak, setStreak] = useState({ sessions: 0, seconds: 0 });
  const [vidUrl, setVidUrl] = useState("");
  const [vidSound, setVidSound] = useState(false);
  const [ambOpen, setAmbOpen] = useState(false);
  const vids = at.config.focus_vids || loadVids();
  const setVids = (v) => at.saveConfig({ focus_vids: v });
  const [hideUi, setHideUi] = useState(false);
  const [vPlaying, setVPlaying] = useState(false);
  const vRef = useRef(null);
  const tRef = useRef(0);
  const [adding, setAdding] = useState(false);
  // le calme : quand une séance ou une vidéo tourne, l'interface s'efface après quelques secondes sans bouger ; un geste la ramène
  const [calme, setCalme] = useState(false); const [veille, setVeille] = useState(false); const [vidOpen, setVidOpen] = useState(false);
  const [cine, setCine] = useState(() => { try { return localStorage.getItem("nexus-focus-cine") === "1"; } catch (_) { return false; } });
  useEffect(() => { try { localStorage.setItem("nexus-focus-cine", cine ? "1" : "0"); } catch (_) { /* rien */ } }, [cine]);
  useEffect(() => { if (document.getElementById("fx-doto2")) return; const l = document.createElement("link"); l.id = "fx-doto2"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Doto:wght@700;900&family=Bebas+Neue&family=Oswald:wght@500;600&family=Inter:wght@200;300;500&display=swap"; document.head.append(l); }, []);
  const [intention, setIntention] = useState(() => { try { return localStorage.getItem("nexus-focus-intention") || ""; } catch (_) { return ""; } });
  const [enchainer, setEnchainer] = useState(() => { try { return localStorage.getItem("nexus-focus-enchainer") === "1"; } catch (_) { return false; } });
  const [bilan, setBilan] = useState(null); // { secs } : la séance qui vient de finir, et ce qu'on y a fait
  const [jours, setJours] = useState(lireJours);
  useEffect(() => { try { localStorage.setItem("nexus-focus-intention", intention); localStorage.setItem("nexus-focus-enchainer", enchainer ? "1" : "0"); } catch (_) { /* rien */ } }, [intention, enchainer]);
  const themeAtOpen = useRef(theme);
  const ytRef = useRef(null);

  const targets = useMemo(() => [
    ...at.universes.map((u) => ({ id: u.id, k: "u", uid: u.id, name: u.name, color: u.color || "var(--brand)", kanji: u.kanji || u.name[0], playlist: getUniPlaylist(u.id) })),
    ...at.items.filter(isOeuvre).map((o) => { const u = at.universes.find((x) => x.id === o.universe_id); return { id: o.id, k: "o", uid: o.universe_id || "", name: o.title || "Sans titre", color: u?.color || "var(--brand)", kanji: u?.kanji || (o.title || "作")[0], playlist: u ? getUniPlaylist(u.id) : "" }; }),
  ], [at.universes, at.items]);
  const target = targets.find((t) => t.id === targetId) || null;
  const vid = useMemo(() => bgVideo(vidUrl), [vidUrl]);

  const setVideo = (url) => { setVidUrl(url); setVidSound(false); setVPlaying(false); };
  const actif = running || (!!vid && (vPlaying || !!vid.video || !!vid.src));
  useEffect(() => { if (!actif) { setCalme(false); return undefined; } let tm = setTimeout(() => setCalme(true), 3500);
    const reveil = () => { setCalme(false); clearTimeout(tm); tm = setTimeout(() => setCalme(true), 3500); };
    window.addEventListener("pointermove", reveil); window.addEventListener("pointerdown", reveil); window.addEventListener("keydown", reveil);
    return () => { clearTimeout(tm); window.removeEventListener("pointermove", reveil); window.removeEventListener("pointerdown", reveil); window.removeEventListener("keydown", reveil); }; }, [actif]);
  const ytCmd = (func, args = []) => { try { ytRef.current.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), "*"); } catch (_) {} };
  const seek = (d) => { if (vid?.yt) ytCmd("seekTo", [Math.max(0, tRef.current + d), true]); else if (vRef.current) vRef.current.currentTime = Math.max(0, vRef.current.currentTime + d); };
  // Jamais deux sons : la musique se coupe dès qu'une vidéo joue avec le son, et revient en pause / à la sortie
  useEffect(() => { if (vid && vidSound && vPlaying) { enterMediaMode(); return () => exitMediaMode(); } }, [vid, vidSound, vPlaying, enterMediaMode, exitMediaMode]);
  useEffect(() => {
    const on = (e) => {
      if (!ytRef.current || e.source !== ytRef.current.contentWindow) return;
      let d; try { d = JSON.parse(e.data); } catch { return; }
      const i = d?.info || {};
      if (typeof i.currentTime === "number") tRef.current = i.currentTime;
      if (typeof i.playerState === "number") setVPlaying(i.playerState === 1);
    };
    window.addEventListener("message", on); return () => window.removeEventListener("message", on);
  }, []);
  const ytLoad = () => { try { ytRef.current.contentWindow.postMessage(JSON.stringify({ event: "listening", id: "fx" }), "*"); } catch (_) {} };
  const close = () => { try { if (themeAtOpen.current && themeAtOpen.current !== theme) setTheme(themeAtOpen.current); } catch (_) {} onClose(); };

  useEffect(() => { try { const r = JSON.parse(localStorage.getItem("nexus-focus") || "{}"); if (r.week === weekKey()) setStreak({ sessions: r.sessions || 0, seconds: r.seconds || 0 }); } catch (_) {} }, []);
  useEffect(() => { setLeft(dur * 60); setElapsed(0); setRunning(false); }, [dur]);

  // Son de la vidéo YouTube via l'API iframe — on coupe/active SANS recharger la vidéo
  useEffect(() => {
    if (!vid?.yt || !ytRef.current) return;
    try { ytRef.current.contentWindow.postMessage(JSON.stringify({ event: "command", func: vidSound ? "unMute" : "mute", args: [] }), "*"); } catch (_) {}
  }, [vidSound, vid]);

  const record = (secs) => {
    try {
      const wk = weekKey(); const r = JSON.parse(localStorage.getItem("nexus-focus") || "{}");
      const base = r.week === wk ? r : { week: wk, sessions: 0, seconds: 0 };
      base.sessions += 1; base.seconds += secs; localStorage.setItem("nexus-focus", JSON.stringify(base));
      setStreak({ sessions: base.sessions, seconds: base.seconds });
      const J = lireJours(); const k = dayKey(); J[k] = (J[k] || 0) + secs; Object.keys(J).sort().slice(0, -60).forEach((x) => delete J[x]); localStorage.setItem(JKEY, JSON.stringify(J)); setJours(J);
    } catch (_) {}
  };
  const finish = (natural) => {
    const secs = dur > 0 ? dur * 60 - left : elapsed;
    setRunning(false);
    if (secs > 20) { record(secs); try { sfx(natural ? "chirp" : "select"); } catch (_) {} if (mode === "repos") toast.success("Belle pause. Reviens quand tu veux."); else { if (natural) reagir("focus", { titre: `Séance de ${Math.round(secs / 60)} minutes`, silence: true }); } if (mode !== "repos") setBilan({ secs, cible: target?.name || "", fait: "" }); }
    setLeft(dur * 60); setElapsed(0);
    // enchaîner : après une séance de focus terminée d'elle-même, 5 minutes de repos, puis on revient
    if (natural && enchainer && mode === "focus") { setMode("repos"); setTimeout(() => setMode("focus"), 5 * 60 * 1000); }
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setElapsed((e) => e + 1);
      if (dur > 0) setLeft((l) => { if (l <= 1) { setTimeout(() => finish(true), 0); return 0; } return l - 1; });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, dur, left, elapsed, mode]);

  const addVid = (url, title) => {
    const u = (url || "").trim(); if (!u) return;
    if (!bgVideo(u)) return toast.error("Lien non lisible en fond");
    const t = (title || "").trim() || (u.match(/[?&]list=([\w-]+)/) ? "Playlist" : "Vidéo");
    const next = [{ id: "v-" + Date.now(), title: t, url: u }, ...vids].slice(0, 24);
    setVids(next); setVideo(u); setAdding(false);
  };
  const removeVid = (id) => setVids(vids.filter((v) => v.id !== id));

  const garderBilan = async () => { const b = bilan; if (!b) return; const t = (b.fait || "").trim(); setBilan(null); if (!t && !intention) return;
    try { await at.createItem({ kind: "note", title: `Séance de ${Math.round(b.secs / 60)} min${b.cible ? " · " + b.cible : ""}`, content: `<p><b>${(intention || "Séance de focus").replace(/</g, "&lt;")}</b></p>${t ? `<p>${t.replace(/</g, "&lt;").replace(/\n/g, "<br>")}</p>` : ""}`, universe_id: target?.uid || null, tags: ["focus"] }); toast.success(target?.uid ? "Gardé dans l'univers de ta cible" : "Gardé dans l'Inbox"); } catch (_) { toast.error("Pas enregistré"); } };
  // les raccourcis : Espace (démarrer, pause), Échap (quitter), F (plein écran), H (replier le menu)
  useEffect(() => { const k = (e) => { if (e.target.closest?.("input,textarea,select,[contenteditable]")) return;
      if (e.code === "Space" && mode === "focus") { e.preventDefault(); setRunning((r) => !r); } else if (e.key === "Escape" && !bilan) close(); else if (e.key === "f" || e.key === "F") toggleFull(); else if (e.key === "h" || e.key === "H") setHideUi((h) => !h); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }); // eslint-disable-line react-hooks/exhaustive-deps
  const semaine = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { j: "DLMMJVS"[d.getDay()], s: jours[dayKey(d)] || 0, auj: i === 6 }; });
  const maxS = Math.max(1500, ...semaine.map((x) => x.s));
  const toggleFull = () => { const el = document.querySelector(".fx-root"); if (!document.fullscreenElement) el?.requestFullscreen?.().catch(() => {}); else document.exitFullscreen?.().catch(() => {}); };
  const display = dur > 0 ? fmt(left) : fmt(elapsed);
  const prog = dur > 0 ? 1 - left / (dur * 60) : (elapsed % 60) / 60;

  return (
    <div onContextMenu={(e) => { if (e.target.closest("button,input,select,textarea,a,.nxd,.fx2-bas,.fx2-top")) return; e.preventDefault(); showMenu(e.clientX, e.clientY, menuFond(), "Le fond du Focus"); }} className={"fx-root" + (fond ? " fx2-a-fond" : "") + " mode-" + mode + (hideUi ? " fx-hideui" : "") + (calme && !bilan && !adding ? " fx-calme" : "") + (cine ? " fx-cine" : "") + (vid ? " fx-avid" : "")} style={{ "--u": target?.color || "var(--brand)" }} data-testid="atelier-focus">
      <div className="fx-canvas" aria-hidden="true">
        {fond ? <div className="fx2-fond" style={{ backgroundImage: `url("${fond}")` }} /> : <div className="fx-cosmic"><CosmicBackground /></div>}
        {vid && (
          <div className="fx-video">
            {vid.yt ? <iframe ref={ytRef} src={vid.yt} onLoad={ytLoad} title="Ambiance" frameBorder="0" allow="autoplay; encrypted-media" allowFullScreen />
              : vid.video ? <video ref={vRef} src={vid.video} autoPlay muted={!vidSound} loop playsInline onPlay={() => setVPlaying(true)} onPause={() => setVPlaying(false)} />
              : <iframe src={vid.src} title="Ambiance" frameBorder="0" allow="autoplay; encrypted-media" />}
          </div>
        )}
      </div>
      <div className="fx-veil" aria-hidden="true" />
      {cine && <><i className="fx-bande h" aria-hidden="true" /><i className="fx-bande b" aria-hidden="true" /></>}

      <div className="fx2-top">
        <button className="fx2-quit" onClick={close} data-testid="atelier-focus-close"><IoClose size={18} /><span>Quitter</span></button>
        <div className="fx2-modes" role="tablist">{[["focus", "Focus"], ["repos", "Repos"], ["immersion", "Immersion"]].map(([k, l]) => <button key={k} role="tab" aria-selected={mode === k} className={mode === k ? "on" : ""} onClick={() => setMode(k)}>{l}</button>)}</div>
        <div className="fx2-ics">
          {mode === "focus" && <button className={"fx2-ic" + (cadrans ? " on" : "")} onClick={() => { setCadrans((c) => !c); setFonds(false); }} title="Changer de cadran" aria-label="Changer de cadran" data-testid="atelier-focus-cadrans"><IoTimerOutline size={18} /></button>}
          <button className={"fx2-ic" + (fonds ? " on" : "")} onClick={() => { setFonds((f) => !f); setCadrans(false); }} title="Le fond" aria-label="Le fond" data-testid="atelier-focus-fonds"><IoImageOutline size={17} /></button>
          <button className="fx2-ic" onClick={() => { toScreen(urlIci("/atelier#focus")); close(); }} title="Ouvrir le Focus sur l'autre écran" aria-label="Sur l'autre écran" data-testid="atelier-focus-screen2"><IoDesktopOutline size={17} /></button>
          <button className={"fx2-ic" + (cine ? " on" : "")} onClick={() => setCine((c) => !c)} title="Bandes cinéma" aria-pressed={cine} aria-label="Bandes cinéma" data-testid="atelier-focus-cine"><IoFilmOutline size={17} /></button>
          <button className="fx2-ic" onClick={() => setVeille(true)} title="Écran de veille" aria-label="Écran de veille" data-testid="atelier-focus-veille"><IoMoonOutline size={17} /></button>
          <button className="fx2-ic" onClick={toggleFull} title="Plein écran (F)" aria-label="Plein écran"><IoExpand size={17} /></button>
        </div>
        {cadrans && mode === "focus" && <div className="fx2-cadrans" role="listbox" aria-label="Le cadran" data-testid="atelier-focus-cadrans-p">{CADRANS.map(([k, l, d]) => (
          <button key={k} role="option" aria-selected={cadran === k} className={"fx2-cd" + (cadran === k ? " on" : "")} onClick={() => { setCadran(k); try { sfx("select"); } catch (_) { /* rien */ } }} data-testid={`atelier-focus-cadran-${k}`}>
            <span className={"fx2-cd-v c-" + k}>{NXF.includes(k) ? <NxMini forme={k} /> : k === "flip" ? <><i>25</i><i>00</i></> : "25:00"}</span><b>{l}</b><small>{d}</small></button>))}</div>}
        {fonds && <div className="fx2-cadrans fx2-fonds" role="listbox" aria-label="Le fond" data-testid="atelier-focus-fonds-p">{[["theme", "Le thème", fondTheme], ["bureau", "Mon bureau", fondBureau], ["image", fondImg ? "Mon image" : "Une image…", fondImg], ["aucun", "Sans image", ""]].map(([k, l, im]) => (
          <button key={k} role="option" aria-selected={fondMode === k} className={"fx2-cd" + (fondMode === k ? " on" : "")} onClick={() => { if (k === "image" && (!fondImg || fondMode === "image")) setChoixImg(true); else setFondMode(k); try { sfx("select"); } catch (_) { /* rien */ } }} data-testid={`atelier-focus-fond-${k}`}>
            <span className="fx2-cd-v fx2-fd" style={im ? { backgroundImage: `url("${im}")` } : undefined}>{!im && (k === "image" ? <IoAdd size={20} /> : k === "aucun" ? "" : "—")}</span><b>{l}</b></button>))}</div>}
      </div>
      {choixImg && createPortal(<CoverDialog b={{ title: "Le fond du Focus", format: "livre", room: "art" }} current={fondImg} wide garder onSave={(u) => { setChoixImg(false); if (u) { setFondImg(u); setFondMode("image"); } }} onClose={() => setChoixImg(false)} root={document.body} />, document.body)}

      <div className="fx-center">
        {mode === "immersion" ? null : mode === "focus" ? (
          <div className={"fx2-c c-" + (NXF.includes(cadran) ? "nexus" : cadran) + (running ? " run" : "")} style={{ "--p": prog }}>
              <p className="fx2-eye mono">{target ? target.name.toUpperCase() : "SÉANCE"}{dur > 0 ? ` · ${dur} MIN` : " · LIBRE"}</p>
              {running && intention ? <p className="fx2-intent-on">{intention}</p>
                : <input className="fx2-intent" value={intention} onChange={(e) => setIntention(e.target.value.slice(0, 120))} placeholder="Ce que je vais faire pendant cette séance" aria-label="Mon intention pour la séance" data-testid="atelier-focus-intention" />}
              {NXF.includes(cadran) ? <NexusCadran forme={cadran === "nexus" ? "cercle" : cadran} dur={dur} left={left} elapsed={elapsed} running={running} display={display} prog={prog} regler={regler} sfx={sfx}
                  onToggle={() => { setRunning((r) => !r); try { sfx("select"); } catch (_) { /* rien */ } }} jours={jours} streak={streak} cible={target?.name || ""} />
              : <div className="fx2-temps" onWheel={(e) => { if (!running && dur > 0) regler(dur + (e.deltaY < 0 ? 1 : -1)); }}>
                {!running && dur > 0 && <button className="fx2-pm" onClick={() => regler(dur - 5)} aria-label="Cinq minutes de moins" data-testid="atelier-focus-moins"><IoRemove size={22} /></button>}
                <div className="fx2-cadran" data-testid="atelier-focus-cadran">
                  {cadran === "anneau" && <svg className="fx2-anneau" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="94" /><circle className="on" cx="100" cy="100" r="94" pathLength="1" style={{ strokeDasharray: `${prog} 1` }} /></svg>}
                  {saisie != null ? <form className="fx2-saisie" onSubmit={(e) => { e.preventDefault(); const n = parseInt(saisie, 10); if (n > 0) regler(n); setSaisie(null); }}>
                      <input autoFocus inputMode="numeric" value={saisie} onChange={(e) => setSaisie(e.target.value.replace(/\D/g, "").slice(0, 3))} onBlur={(e) => { const n = parseInt(e.target.value, 10); if (n > 0) regler(n); setSaisie(null); }} aria-label="Durée en minutes" data-testid="atelier-focus-saisie" /><span>min</span></form>
                    : <button className="fx2-t" onClick={() => { if (running) { setRunning(false); return; } if (dur > 0 && !elapsed) setSaisie(String(dur)); else setRunning(true); }} title={running ? "Pause" : dur > 0 && !elapsed ? "Toucher pour changer la durée" : "Reprendre"} data-testid="atelier-focus-temps">
                      {cadran === "flip" ? <span className="fx2-flip">{display.split(":").map((x, i) => <i key={i}>{x}</i>)}</span> : <span className="fx2-chiffres">{display}</span>}</button>}
                  {cadran !== "anneau" && <i className="fx2-barre" aria-hidden="true"><b style={{ width: `${prog * 100}%` }} /></i>}
                </div>
                {!running && dur > 0 && <button className="fx2-pm" onClick={() => regler(dur + 5)} aria-label="Cinq minutes de plus" data-testid="atelier-focus-plus"><IoAdd size={22} /></button>}
              </div>
              }
              {!NXF.includes(cadran) && !running && dur > 0 && !elapsed && <p className="fx2-aide mono">TOUCHE LE TEMPS POUR L'ÉCRIRE · − / + CINQ MINUTES · MOLETTE : UNE MINUTE</p>}
              <div className="fx2-ctl">
                <button className={"fx2-go" + (running ? " run" : "")} onClick={() => { setRunning((r) => !r); try { sfx("select"); } catch (_) { /* rien */ } }} aria-label={running ? "Pause" : elapsed ? "Reprendre" : "Démarrer"} data-testid="atelier-focus-go">{running ? <IoPause size={26} /> : <IoPlay size={26} />}</button>
                {(running || elapsed > 0) && <button className="fx2-fin" onClick={() => finish(false)}><IoStop size={14} /> Terminer</button>}
              </div>
              <div className="fx2-durs">{DURS.map(([l, v]) => <button key={l} className={dur === v ? "on" : ""} onClick={() => { if (!running) setDur(v); }} disabled={running}>{l}{v ? <small> min</small> : null}</button>)}
                {!DURS.some(([, v]) => v === dur) && <button className="on">{dur}<small> min</small></button>}
                <button className={"fx2-ench" + (enchainer ? " on" : "")} onClick={() => setEnchainer((v) => !v)} aria-pressed={enchainer} title="Après chaque séance, 5 minutes de repos, puis on reprend" data-testid="atelier-focus-enchainer">Enchaîner</button></div>
            </div>
          ) : (
            <div className="fx-repos">
              <div className="fx-breathe"><span /></div>
              <h2>Respire.</h2>
              <p>Rien à produire ici. Suis le cercle — il grandit, tu inspires ; il se referme, tu expires.</p>
              <Murmures className="fx-murmure" />
            </div>
          )}
        </div>

      {/* le menu se replie, mais son bouton reste toujours là pour le ramener (20 déc., Brichel) */}
      <button className={"fx2-rappel" + (hideUi ? " replie" : "")} onClick={() => setHideUi((h) => !h)} title={hideUi ? "Ramener le menu (H)" : "Replier le menu (H)"} aria-expanded={!hideUi} data-testid="atelier-focus-hideui">{hideUi ? <><IoChevronUp size={15} /><span>Menu</span></> : <><IoContractOutline size={14} /><span>Replier</span></>}</button>
      <div className="fx-bottom fx2-bas">
        <div className="fx-row">
          <span className="fx-lbl mono">CIBLE</span>
          <select value={targetId} onChange={(e) => setTargetId(e.target.value)} className="fx-select" data-testid="atelier-focus-target">
            <option value="">Rien de précis</option>
            {targets.some((t) => t.k === "u") && <optgroup label="Univers">{targets.filter((t) => t.k === "u").map((t) => <option key={t.id} value={t.id}>{t.kanji}  {t.name}</option>)}</optgroup>}
            {targets.some((t) => t.k === "o") && <optgroup label="Œuvres">{targets.filter((t) => t.k === "o").map((t) => <option key={t.id} value={t.id}>{t.kanji}  {t.name}</option>)}</optgroup>}
          </select>
        </div>
        <div className="fx-row fx-music">
          <span className="fx-lbl mono">MUSIQUE</span>
          <SoundBtn btn={sbtn} up />
        </div>
        <div className="fx-row">
          <button className="fx-lbl mono fx-ambtoggle" onClick={() => { setVidOpen((o) => !o); setAmbOpen(false); }} aria-expanded={vidOpen} data-testid="atelier-focus-vidtoggle">VIDÉOS {vidOpen ? <IoChevronUp size={11} /> : <IoChevronDown size={11} />}</button>
          {vid && !vidOpen && <>{vid.canSound && <button className={"fx-chip" + (vidSound ? " on" : "")} onClick={() => setVidSound((x) => !x)} title={vidSound ? "Couper le son de la vidéo" : "Activer le son de la vidéo"}>{vidSound ? <IoVolumeHigh size={14} /> : <IoVolumeMute size={14} />}</button>}<button className="fx-chip" onClick={() => setVideo("")} title="Couper la vidéo de fond"><IoClose size={14} /></button></>}
        </div>
        {vidOpen && <div className="fx-sheet" data-testid="atelier-focus-vidsheet">
        <div className="fx-films" data-testid="atelier-focus-films">{vids.map((v) => (
            <span key={v.id} className={"fx-film" + (v.url === vidUrl ? " on" : "")}>
              <button onClick={() => setVideo(v.url === vidUrl ? "" : v.url)} title={v.title} data-testid={`atelier-focus-vid-${v.id}`}>{ytThumb(v.url) ? <img src={ytThumb(v.url).replace("mqdefault", "hqdefault")} alt="" loading="lazy" /> : <span className="fx-film-v"><IoVideocamOutline size={22} /></span>}<b>{v.title}</b>{v.url === vidUrl && <small className="mono">EN COURS</small>}</button>
              <i onClick={() => removeVid(v.id)} title="Retirer" role="button" aria-label={"Retirer " + v.title}><IoTrashOutline size={12} /></i>
            </span>))}
            {!vids.length && !adding && <button className="fx-film fx-film-plus" onClick={() => setAdding(true)}><IoAdd size={22} /><b>Ta première vidéo</b><small>Un lien YouTube : pluie, forêt, ville la nuit…</small></button>}
          </div>
          <div className="fx-row fx-vidrow">
            <span className="fx-lbl mono">VIDÉO</span>
            {vid && vid.canSound && (
              <button className={"fx-chip" + (vidSound ? " on" : "")} onClick={() => setVidSound((s) => !s)} data-testid="atelier-focus-vidsound" title={vidSound ? "Couper le son de la vidéo" : "Activer le son de la vidéo"}>
                {vidSound ? <IoVolumeHigh size={14} /> : <IoVolumeMute size={14} />} {vidSound ? "Son" : "Muet"}
              </button>
            )}
            {target?.playlist && <button className="fx-chip" onClick={() => setVideo(target.playlist)} title={`Playlist de ${target.name}`}><IoMusicalNotes size={14} /> {target.name}</button>}
  
            {adding ? (
              <input className="fx-select" autoFocus placeholder="Colle un lien puis Entrée" onKeyDown={(e) => { if (e.key === "Enter") addVid(e.target.value); if (e.key === "Escape") setAdding(false); }} style={{ minWidth: 220 }} />
            ) : (
              <button className="fx-chip" onClick={() => setAdding(true)} data-testid="atelier-focus-vidadd"><IoAdd size={14} /> Lien</button>
            )}
            {vid && (vid.yt || vid.video) && <><button className="fx-chip" onClick={() => seek(-10)} title="Reculer de 10 s" data-testid="atelier-focus-back"><IoPlayBack size={14} /> 10 s</button><button className="fx-chip" onClick={() => seek(10)} title="Avancer de 10 s" data-testid="atelier-focus-fwd">10 s <IoPlayForward size={14} /></button></>}
            {vid && <button className="fx-chip" onClick={() => setVideo("")} title="Couper la vidéo de fond"><IoClose size={14} /> Stop</button>}
          </div>
          </div>}
        <div className="fx-row fx-ambrow">
          <button className="fx-lbl mono fx-ambtoggle" onClick={() => { setAmbOpen((o) => !o); setVidOpen(false); }} data-testid="atelier-focus-ambtoggle">AMBIANCE {ambOpen ? <IoChevronUp size={11} /> : <IoChevronDown size={11} />}</button>
          {ambOpen && (
            <div className="fx-amb fx-sheet" data-testid="atelier-focus-amb">
              {THEMES.map((t) => (
                <button key={t.key} className={theme === t.key ? "on" : ""} onClick={() => { setTheme(t.key); try { sfx("nav"); } catch (_) {} }} title={t.tagline} style={{ "--sw": t.swatch[1] }}>
                  <span className="sw" style={{ background: t.swatch[1] }} />{t.name}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="fx-semaine" aria-label="Tes 7 derniers jours de focus">{semaine.map((x, i) => <span key={i} className={x.auj ? "auj" : ""} title={`${Math.round(x.s / 60)} min`}><i style={{ height: `${Math.max(4, (x.s / maxS) * 100)}%` }} /><b className="mono">{x.j}</b></span>)}</div>
        <div className="fx-streak mono">CETTE SEMAINE · {streak.sessions} SÉANCE{streak.sessions > 1 ? "S" : ""} · {Math.floor(streak.seconds / 3600)} H {String(Math.floor((streak.seconds % 3600) / 60)).padStart(2, "0")} EN FOCUS</div>
      </div>
      {veille && createPortal(<Suspense fallback={null}><Veille onClose={() => setVeille(false)} /></Suspense>, document.body)}
      {bilan && <div className="fx-bilan" role="dialog" aria-label="La séance est finie" data-testid="atelier-focus-bilan"><div className="fx-bilan-in">
        <small className="mono">SÉANCE TERMINÉE · {Math.round(bilan.secs / 60)} MIN{bilan.cible ? " · " + bilan.cible.toUpperCase() : ""}</small>
        <h2>{intention || "Bien joué."}</h2>
        <textarea value={bilan.fait} onChange={(e) => setBilan({ ...bilan, fait: e.target.value })} placeholder="Ce que tu as fait, ce qui reste (facultatif)" rows={4} autoFocus />
        <div className="fx-bilan-a"><button className="fx-go" onClick={garderBilan}>{target?.uid ? "Garder dans l'univers" : "Garder dans l'Inbox"}</button><button className="fx-stop" onClick={() => setBilan(null)}>Plus tard</button></div>
      </div></div>}
    </div>
  );
}

// ===== Le cadran Nexus (20 déc., Brichel : « un beau cercle, ajouter du temps de manière belle et ludique avec le doigt ») =====
// Soixante points en cercle, comme un écran à points : on pose le doigt et on tourne, chaque point est une minute ;
// un tour complet fait une heure, on peut continuer jusqu'à quatre (les tours s'allument à l'intérieur). Pendant la séance,
// les points s'éteignent un à un. Au centre, le temps en chiffres à points, et l'heure de fin.
const NX_R = 128;
const NXF = ["nexus", "orbite", "barres", "grille"];
// une onde fixe (60 colonnes), toujours la même pour que le dessin reste calme
const ONDE = Array.from({ length: 60 }, (_, i) => 3 + Math.round(5 * Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11) + 0.35 * Math.sin(i * 1.3))));
// au-delà d'une heure : 1:18:00 plutôt que 78:00
const hms = (sec, d) => { if (sec < 3600) return d; const h = Math.floor(sec / 3600); const m = Math.floor((sec % 3600) / 60); const x = sec % 60; return `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`; };
function NxMini({ forme }) {
  const O = "var(--u)", F = "color-mix(in srgb,currentColor 30%,transparent)";
  if (forme === "barres") return (<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true">{Array.from({ length: 15 }, (_, i) => Array.from({ length: ONDE[i * 4] - 2 }, (_, j) => <circle key={i + "-" + j} cx={4 + i * 3.7} cy={34 - j * 3.6} r="1.2" fill={i < 7 ? O : F} />))}</svg>);
  if (forme === "grille") return (<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true">{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={8 + (i % 10) * 5} cy={8 + Math.floor(i / 10) * 12} r="1.8" fill={i < 13 ? O : F} />)}</svg>);
  return (<svg viewBox="0 0 60 60" width="52" height="52" aria-hidden="true">{Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={30 + 24 * Math.cos(a)} cy={30 + 24 * Math.sin(a)} r={i % 5 ? 1.3 : 1.9} fill={i < 13 ? O : F} />; })}
    {forme === "orbite" && Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2 - Math.PI / 2; return <circle key={"o" + i} cx={30 + 15 * Math.cos(a)} cy={30 + 15 * Math.sin(a)} r="1" fill={i < 6 ? O : F} />; })}
    {forme !== "orbite" && <circle cx={30 + 24 * Math.cos((13 / 30) * Math.PI * 2 - Math.PI / 2)} cy={30 + 24 * Math.sin((13 / 30) * Math.PI * 2 - Math.PI / 2)} r="3.6" fill="currentColor" />}</svg>);
}
function NexusCadran({ forme = "cercle", dur, left, elapsed, running, display, regler, onToggle, sfx, jours, streak, cible }) {
  const ref = useRef(null); const glisse = useRef(null); const [tient, setTient] = useState(false);
  const libre = dur === 0;
  // ce que montre le cercle : la durée choisie (avant), ce qui reste (pendant)
  const minutes = running || elapsed > 0 ? (libre ? (elapsed / 60) % 60 : left / 60) : dur;
  const tours = Math.max(0, Math.ceil(minutes / 60) - 1);
  const surTour = minutes <= 0 ? 0 : (minutes % 60 === 0 ? 60 : minutes % 60);
  const allumes = Math.round(surTour);
  const ang = (surTour / 60) * Math.PI * 2 - Math.PI / 2;
  const fin = !libre ? new Date(Date.now() + (running || elapsed ? left : dur * 60) * 1000) : null;
  const finTxt = fin ? `${String(fin.getHours()).padStart(2, "0")}:${String(fin.getMinutes()).padStart(2, "0")}` : "";
  const auj = jours[(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })()] || 0;
  const rond = forme === "cercle" || forme === "orbite";
  const sec = running || elapsed > 0 ? Math.floor(libre ? elapsed : left) % 60 : 0;
  // l'onde et la grille se balaient : la position du doigt donne la minute (du tour en cours)
  const planDe = (e) => { const b = ref.current.getBoundingClientRect(); const x = Math.max(0, Math.min(0.9999, (e.clientX - b.left) / b.width)); const y = Math.max(0, Math.min(0.9999, (e.clientY - b.top) / b.height));
    return forme === "grille" ? Math.floor(y * 6) * 10 + Math.floor(x * 10) + 1 : Math.floor(x * 60) + 1; };
  const angleDe = (e) => { const b = ref.current.getBoundingClientRect(); const x = e.clientX - (b.left + b.width / 2); const y = e.clientY - (b.top + b.height / 2); let a = Math.atan2(y, x) + Math.PI / 2; if (a < 0) a += Math.PI * 2; return { m: Math.round((a / (Math.PI * 2)) * 60) % 60, d: Math.hypot(x, y) / (b.width / 2) }; };
  const pose = (e) => {
    if (running || elapsed > 0) return;
    if (!rond) { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); glisse.current = { plan: true, tour: Math.floor(Math.max(dur - 1, 0) / 60), dernier: dur }; setTient(true); bouge(e, true); return; }
    const { m, d } = angleDe(e); if (d < 0.42) return; // le centre reste un bouton
    e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId);
    const tour = Math.floor(Math.max(dur - 1, 0) / 60); glisse.current = { prec: m, tour, dernier: dur }; setTient(true); bouge(e, true);
  };
  const bouge = (e, premier) => {
    const g = glisse.current; if (!g) return;
    if (g.plan) { const v = Math.max(1, Math.min(240, g.tour * 60 + planDe(e))); if (v !== g.dernier) { g.dernier = v; regler(v); if (v % 5 === 0) { try { navigator.vibrate?.(6); } catch (_) { /* rien */ } } } return; }
    const { m } = angleDe(e);
    if (!premier) { if (g.prec > 45 && m < 15) g.tour = Math.min(3, g.tour + 1); else if (g.prec < 15 && m > 45) g.tour = Math.max(0, g.tour - 1); }
    g.prec = m; const v = Math.max(1, Math.min(240, g.tour * 60 + m || 60));
    if (v !== g.dernier) { g.dernier = v; regler(v); if (v % 5 === 0) { try { navigator.vibrate?.(6); } catch (_) { /* rien */ } } }
  };
  const lache = () => { glisse.current = null; setTient(false); };
  return (
    <div className={"nxd" + (running ? " run" : "") + (tient ? " tient" : "")} data-testid="atelier-focus-nexus">
      <div className="nxd-hd"><span className="mono">01 · SÉANCE{cible ? ` · ${cible.toUpperCase()}` : ""}</span><span className="mono nxd-etat"><i />{running ? "EN COURS" : elapsed > 0 ? "EN PAUSE" : "PRÊT"}</span></div>
      {rond ? <div className="nxd-cercle" ref={ref} onPointerDown={pose} onPointerMove={(e) => glisse.current && bouge(e)} onPointerUp={lache} onPointerCancel={lache}
        onWheel={(e) => { if (!running && !elapsed && !libre) regler(dur + (e.deltaY < 0 ? 1 : -1)); }} data-testid="atelier-focus-cercle">
        <svg viewBox="0 0 300 300" aria-hidden="true">
          {Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2 - Math.PI / 2; const on = i < allumes; return <circle key={i} className={"pt" + (on ? " on" : "") + (i % 5 ? "" : " cinq")} cx={150 + NX_R * Math.cos(a)} cy={150 + NX_R * Math.sin(a)} r={i % 5 ? 2.4 : 3.4} style={{ transitionDelay: `${on ? i * 4 : 0}ms` }} />; })}
          {Array.from({ length: 120 }, (_, i) => { const a = (i / 120) * Math.PI * 2 - Math.PI / 2; return <circle key={"f" + i} className="fin" cx={150 + (NX_R + 14) * Math.cos(a)} cy={150 + (NX_R + 14) * Math.sin(a)} r="0.9" />; })}
          {forme === "orbite" && Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2 - Math.PI / 2; return <circle key={"s" + i} className={"pt sec" + (running && i < 60 - sec ? " on" : !running && !elapsed ? "" : "")} cx={150 + 98 * Math.cos(a)} cy={150 + 98 * Math.sin(a)} r="1.5" />; })}
          {[0, 1, 2].map((k) => <circle key={"t" + k} className={"tour" + (k < tours ? " on" : "")} cx={150 - 14 + k * 14} cy={150 + 86} r="3.2" />)}
          {!libre && allumes > 0 && <g className="nxd-bouton" style={{ transform: `translate(${150 + NX_R * Math.cos(ang)}px, ${150 + NX_R * Math.sin(ang)}px)` }}><circle r="15" className="halo" /><circle r="7.5" className="coeur" /></g>}
        </svg>
        <button type="button" className="nxd-centre" onClick={onToggle} aria-label={running ? "Pause" : "Démarrer"} data-testid="atelier-focus-centre">
          <span className="nxd-t">{hms(running || elapsed > 0 ? (libre ? elapsed : left) : dur * 60, display)}</span>
          <span className="mono nxd-s">{libre ? (running ? "LIBRE" : "TEMPS LIBRE") : running || elapsed ? `FIN À ${finTxt}` : tient ? `${dur} MIN · FIN À ${finTxt}` : "TOURNE LE CERCLE"}</span>
          <span className="nxd-play" aria-hidden="true">{running ? <IoPause size={18} /> : <IoPlay size={18} />}</span>
        </button>
      </div>
      : <div className={"nxd-plan p-" + forme}>
        <button type="button" className="nxd-centre plat" onClick={onToggle} aria-label={running ? "Pause" : "Démarrer"} data-testid="atelier-focus-centre">
          <span className="nxd-t">{hms(running || elapsed > 0 ? (libre ? elapsed : left) : dur * 60, display)}</span>
          <span className="mono nxd-s">{libre ? (running ? "LIBRE" : "TEMPS LIBRE") : running || elapsed ? `FIN À ${finTxt}` : tient ? `${dur} MIN · FIN À ${finTxt}` : "TOURNE LE CERCLE"}</span>
          <span className="nxd-play" aria-hidden="true">{running ? <IoPause size={18} /> : <IoPlay size={18} />}</span>
        </button>
        <div className={"nxd-graph g-" + forme} ref={ref} onPointerDown={pose} onPointerMove={(e) => glisse.current && bouge(e)} onPointerUp={lache} onPointerCancel={lache}
        onWheel={(e) => { if (!running && !elapsed && !libre) regler(dur + (e.deltaY < 0 ? 1 : -1)); }} data-testid="atelier-focus-cercle">
          {forme === "barres" ? <svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">{ONDE.map((hh, i) => Array.from({ length: hh }, (_, j) => <circle key={i + "-" + j} className={"pt" + (i < allumes ? " on" : "")} cx={5 + i * 9.83} cy={114 - j * 12} r={i % 5 ? 2.6 : 3.2} style={{ transitionDelay: `${i < allumes ? i * 4 : 0}ms` }} />))}</svg>
            : <svg viewBox="0 0 400 240" aria-hidden="true">{Array.from({ length: 60 }, (_, i) => <circle key={i} className={"pt" + (i < allumes ? " on" : "") + (i % 5 === 4 ? " cinq" : "")} cx={20 + (i % 10) * 40} cy={20 + Math.floor(i / 10) * 40} r={i < allumes ? 9 : 6} style={{ transitionDelay: `${i < allumes ? i * 5 : 0}ms` }} />)}</svg>}
          {tours > 0 && <span className="nxd-tours mono">+{tours} H</span>}
        </div>
      </div>}
      {!running && !elapsed && !libre && <div className="nxd-plus">{[["−5", -5], ["+1", 1], ["+5", 5], ["+15", 15], ["+30", 30]].map(([l, d]) => <button key={l} type="button" onClick={() => regler(dur + d)} data-testid={`atelier-focus-${d > 0 ? "p" : "m"}${Math.abs(d)}`}>{l}</button>)}</div>}
      <div className="nxd-pied">{[["AUJOURD'HUI", `${Math.floor(auj / 3600)}h${String(Math.floor((auj % 3600) / 60)).padStart(2, "0")}`], ["SÉANCES", streak.sessions], ["SEMAINE", `${Math.floor(streak.seconds / 3600)}h${String(Math.floor((streak.seconds % 3600) / 60)).padStart(2, "0")}`]].map(([k, v]) => <span key={k}><small className="mono">{k}</small><b className="mono">{v}</b></span>)}</div>
    </div>);
}
