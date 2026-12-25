import { Attente } from "@/components/Reponse";
import { forwardRef, lazy, Suspense, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoClose, IoAdd, IoVolumeHigh, IoVolumeMute, IoExpand, IoDesktopOutline, IoFilmOutline, IoMoonOutline } from "react-icons/io5";
import { reagir } from "@/components/atelier/nexusos/systeme";
import { useApp } from "@/context/AppContext";
import { useThemeList, useThemeState, themeDef } from "@/lib/themeStore";
import { decorOf } from "@/lib/decors";
import { CoverDialog } from "@/components/atelier/AlexCore";
import { useGalerie } from "@/components/atelier/nexusos/galerie";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { getUniPlaylist, isOeuvre } from "@/lib/atelier";
import { toEmbed, toScreen } from "@/lib/embed";
import CosmicBackground from "@/components/CosmicBackground";
import SceneCompose from "@/components/SceneCompose";
import { useDecorCourant } from "@/lib/lumiere";
import { SoundBtn } from "@/components/StationMenu";
import { urlIci } from "@/lib/station";
import { CONSEILS } from "@/data/murmures";
import "@/components/atelier/focusNx3.css";
const Veille = lazy(() => import("@/components/atelier/navs/Veille"));

/* Le Focus (20 déc., validé par Brichel sur l'artefact « Focus — prototype ») : le pomodoro deux mille ans plus tard.
   Au repos il ne reste que le fond, l'horloge et le temps. Trois modes qu'on fait glisser (Focus, Repos, Immersion) ;
   un dock Image · YouTube · Horloge, dans tous les modes ; « ··· » pour le reste (intention, cible, musique, écran, semaine). */
const MODES = [["focus", "Focus"], ["repos", "Repos"], ["immersion", "Immersion"]];
const CADRANS = [["anneau", "Anneau"], ["eclipse", "Éclipse"], ["orbite", "Orbite"], ["aiguille", "Aiguille"], ["horizon", "Horizon"], ["chiffres", "Chiffres seuls"]];
const AVEC_POIGNEE = ["anneau", "eclipse", "aiguille"];
const ROND = ["anneau", "eclipse", "orbite", "aiguille"];
const REPOS_MIN = 5;
// les ambiances : de beaux dégradés, sombres et doux, qui bougent à peine (20 déc., Brichel)
const AMBIANCES = [
  ["aube", "Aube", "radial-gradient(120% 90% at 20% 10%,#f2b27a 0%,#a2566a 32%,#3a2140 62%,#120c18 100%)"],
  ["ocean", "Océan", "radial-gradient(110% 90% at 80% 0%,#3d8ab3 0%,#16486e 38%,#0a1f36 70%,#050c16 100%)"],
  ["aurore", "Aurore", "radial-gradient(90% 70% at 30% 20%,#3ed1a4 0%,#1b6f73 30%,#16244a 64%,#070a18 100%)"],
  ["braise", "Braise", "radial-gradient(90% 80% at 50% 100%,#e8743a 0%,#8a2c1c 35%,#2b0f0c 70%,#0c0605 100%)"],
  ["nebuleuse", "Nébuleuse", "radial-gradient(70% 60% at 70% 30%,#9b5de5 0%,#4b2a8a 30%,transparent 60%),radial-gradient(70% 60% at 20% 80%,#f15bb5 0%,#5a1f4e 30%,transparent 60%),#0b0716"],
  ["foret", "Forêt", "radial-gradient(100% 80% at 50% 0%,#5f8f5a 0%,#25432c 38%,#0f1d14 70%,#060b08 100%)"],
  ["minuit", "Minuit", "radial-gradient(90% 70% at 50% 20%,#2b3a67 0%,#141c38 45%,#070a16 100%)"],
  ["rose", "Rose fané", "radial-gradient(110% 90% at 70% 10%,#e6a4b4 0%,#94566e 35%,#3b1f2e 70%,#140a10 100%)"],
  ["sable", "Sable", "radial-gradient(110% 90% at 30% 0%,#d8b98a 0%,#8a6a46 38%,#33261a 72%,#0f0b07 100%)"],
  ["encre", "Encre", "radial-gradient(90% 70% at 50% 30%,#3a3a40 0%,#1a1a1e 50%,#08080a 100%)"],
];
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* rien */ } };
const fmt = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return h ? `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}` : `${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`; };
const hFin = (s) => { const d = new Date(Date.now() + s * 1000); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const JKEY = "nexus-focus-jours";
const lireJours = () => { try { return JSON.parse(localStorage.getItem(JKEY) || "{}") || {}; } catch (_) { return {}; } };
const weekKey = () => { const d = new Date(); const o = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); o.setUTCDate(o.getUTCDate() + 4 - (o.getUTCDay() || 7)); const y = new Date(Date.UTC(o.getUTCFullYear(), 0, 1)); return o.getUTCFullYear() + "-W" + Math.ceil(((o - y) / 86400000 + 1) / 7); };
// un aimant doux sur les multiples de 5 : 15, 20, 25… tombent tout seuls
const aimant = (m) => { const r = Math.round(m / 5) * 5; return Math.abs(m - r) < 0.9 && r > 0 ? r : Math.round(m); };
const vibrer = (p) => { try { navigator.vibrate?.(p); } catch (_) { /* rien */ } };

// la bibliothèque de vidéos du Focus ; une vidéo se lance toujours muette, le son s'active ensuite sans recharger
const ORIGIN = typeof window !== "undefined" ? window.location.origin : "";
const ytId = (u = "") => (u.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1] || "";
const ytThumb = (u) => { const y = ytId(u); return y ? `https://i.ytimg.com/vi/${y}/hqdefault.jpg` : ""; };
const lienVideo = (raw) => {
  const url = (raw || "").trim(); if (!url) return null;
  const common = `&enablejsapi=1&origin=${encodeURIComponent(ORIGIN)}&modestbranding=1&playsinline=1&rel=0`;
  const listId = (url.match(/[?&]list=([\w-]+)/) || [])[1]; const y = ytId(url);
  if (listId && !y) return { yt: `https://www.youtube-nocookie.com/embed/videoseries?list=${listId}&autoplay=1&mute=1&loop=1${common}` };
  if (y) return { yt: `https://www.youtube-nocookie.com/embed/${y}?autoplay=1&mute=1&loop=1&playlist=${listId || y}${common}&iv_load_policy=3` };
  const em = toEmbed(url); if (em?.video) return { video: em.video }; if (em?.src && !em.blocked) return { src: em.src };
  return null;
};
const loadVids = () => { try { const v = JSON.parse(localStorage.getItem("nexus-focus-vids") || "[]"); return Array.isArray(v) ? v : []; } catch (_) { return []; } };

// le son de la Station, très peu et doux : un tic toutes les cinq minutes en tournant, un carillon à la fin
let AC = null; const audio = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); return AC; } catch (_) { return null; } };
const bip = (f, v, d = 0.18) => { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(v, a.currentTime + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d + 0.02); };
let tDernier = 0; const tick = () => { const n = performance.now(); if (n - tDernier < 40) return; tDernier = n; bip(1800, 0.012, 0.03); };
const carillon = () => [523.25, 659.25, 783.99].forEach((f, i) => setTimeout(() => bip(f, 0.06, 1.6), i * 180));

export default function FocusView({ at, onClose }) {
  const THEMES = useThemeList(); const st = useThemeState(); const galerie = useGalerie();
  const { sfx, theme, enterMediaMode, exitMediaMode } = useApp();
  const [mode, setModeS] = useState(() => { const m = lsGet("nexus-focus-mode", "focus"); return MODES.some((x) => x[0] === m) ? m : "focus"; });
  const [durF, setDurF] = useState(() => { const n = parseInt(lsGet("nexus-focus-dur", "25"), 10); return n >= 1 && n <= 240 ? n : 25; });
  const [vue, setVue] = useState(() => { const v = lsGet("nexus-focus-vue", "anneau"); return CADRANS.some((c) => c[0] === v) ? v : "anneau"; });
  const [fond, setFond] = useState(() => lsGet("nexus-focus-fond3", "theme"));
  const [vidUrl, setVidUrl] = useState(() => lsGet("nexus-focus-vid", ""));
  const [vidSon, setVidSon] = useState(false); const [vidJoue, setVidJoue] = useState(false);
  const [bande, setBande] = useState(""); const [panneau, setPanneau] = useState(false);
  const [choixImg, setChoixImg] = useState(false); const [lien, setLien] = useState(null);
  const [etat, setEtat] = useState("pret"); // pret | marche | pause (le minuteur du mode courant)
  const [calme, setCalme] = useState(false); const [veille, setVeille] = useState(false);
  const [cine, setCine] = useState(() => lsGet("nexus-focus-cine", "0") === "1");
  const [intention, setIntention] = useState(() => lsGet("nexus-focus-intention", ""));
  const [enchainer, setEnchainer] = useState(() => lsGet("nexus-focus-enchainer", "0") === "1");
  const [cfocus, setCfocus] = useState(() => lsGet("nexus-focus-conseils", "0") === "1");
  const [targetId, setTargetId] = useState("");
  const [bilan, setBilan] = useState(null);
  const [jours, setJours] = useState(lireJours);
  const [streak, setStreak] = useState(() => { try { const r = JSON.parse(localStorage.getItem("nexus-focus") || "{}"); return r.week === weekKey() ? { sessions: r.sessions || 0, seconds: r.seconds || 0 } : { sessions: 0, seconds: 0 }; } catch (_) { return { sessions: 0, seconds: 0 }; } });
  const [ci, setCi] = useState(() => Math.floor(Math.random() * CONSEILS.length)); const [ciHors, setCiHors] = useState(false);
  useEffect(() => { lsSet("nexus-focus-mode", mode); lsSet("nexus-focus-dur", String(durF)); lsSet("nexus-focus-vue", vue); lsSet("nexus-focus-fond3", fond); lsSet("nexus-focus-vid", vidUrl); lsSet("nexus-focus-cine", cine ? "1" : "0"); lsSet("nexus-focus-intention", intention); lsSet("nexus-focus-enchainer", enchainer ? "1" : "0"); lsSet("nexus-focus-conseils", cfocus ? "1" : "0"); }, [mode, durF, vue, fond, vidUrl, cine, intention, enchainer, cfocus]);
  useEffect(() => { if (document.getElementById("fx3-inter")) return; const l = document.createElement("link"); l.id = "fx3-inter"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300&display=swap"; document.head.append(l); }, []);

  // ===== les minuteurs : un pour le Focus, un pour le Repos ; changer de mode met en pause, on retrouve où on en était =====
  const T = useRef({ focus: { etat: "pret", reste: durF * 60, debut: 0 }, repos: { etat: "pret", reste: REPOS_MIN * 60, debut: 0 } });
  const tm = mode === "repos" ? "repos" : "focus";
  const durOf = (k) => (k === "repos" ? REPOS_MIN : durF);
  const horloge = useRef(null); const rTemps = useRef(null); const rSous = useRef(null); const ligne = useRef(null);
  const fin = useRef(0); const raf = useRef(0);
  const dessinerMode = useCallback((k = tm) => {
    const t = T.current[k]; const s = t.etat === "pret" ? durOf(k) * 60 : t.reste;
    if (k === "focus") horloge.current?.dessiner(s / 60, t.etat === "marche" ? Math.ceil(s) : Math.round(s), t.etat);
    else { if (rTemps.current) rTemps.current.textContent = fmt(t.etat === "marche" ? Math.ceil(s) : s); if (rSous.current) rSous.current.textContent = t.etat === "marche" ? `fin à ${hFin(s)}` : t.etat === "pause" ? "en pause" : "une pause"; }
    if (ligne.current) ligne.current.style.transform = `scaleX(${t.etat === "pret" ? 0 : 1 - s / (durOf(k) * 60)})`;
  }, [tm, durF]); // eslint-disable-line react-hooks/exhaustive-deps
  const arreterBoucle = () => cancelAnimationFrame(raf.current);
  const terminerRef = useRef(null);
  const boucle = useCallback(() => {
    const t = T.current[tm]; if (t.etat !== "marche") return;
    t.reste = Math.max(0, (fin.current - performance.now()) / 1000); dessinerMode(tm);
    if (t.reste <= 0) { terminerRef.current?.(true); return; }
    raf.current = requestAnimationFrame(boucle);
  }, [tm, dessinerMode]);
  const demarrer = () => {
    const t = T.current[tm];
    if (t.etat === "marche") { t.etat = "pause"; arreterBoucle(); setEtat("pause"); dessinerMode(); return; }
    if (t.etat === "pret") { t.reste = durOf(tm) * 60; t.debut = Date.now(); }
    t.etat = "marche"; fin.current = performance.now() + t.reste * 1000; setEtat("marche"); bip(660, 0.05); try { sfx("select"); } catch (_) { /* rien */ }
    arreterBoucle(); raf.current = requestAnimationFrame(boucle);
  };
  useEffect(() => { const t = T.current[tm]; setEtat(t.etat); if (t.etat === "marche") { fin.current = performance.now() + t.reste * 1000; arreterBoucle(); raf.current = requestAnimationFrame(boucle); } else dessinerMode(); return arreterBoucle; }, [tm, boucle]); // eslint-disable-line react-hooks/exhaustive-deps
  // la durée du Focus : un seul endroit qui décide, même pendant la séance (la séance repart avec la nouvelle durée)
  const regler = (m) => { const d = Math.max(1, Math.min(240, Math.round(m))); setDurF(d); const t = T.current.focus; if (t.etat === "marche") { t.reste = d * 60; t.debut = Date.now(); fin.current = performance.now() + t.reste * 1000; } else { t.etat = "pret"; t.reste = d * 60; setEtat("pret"); } };
  useEffect(() => { if (tm === "focus") dessinerMode("focus"); }, [durF, vue]); // eslint-disable-line react-hooks/exhaustive-deps

  const targets = useMemo(() => [
    ...at.universes.map((u) => ({ id: u.id, k: "u", uid: u.id, name: u.name, kanji: u.kanji || u.name[0], playlist: getUniPlaylist(u.id) })),
    ...at.items.filter(isOeuvre).map((o) => { const u = at.universes.find((x) => x.id === o.universe_id); return { id: o.id, k: "o", uid: o.universe_id || "", name: o.title || "Sans titre", kanji: u?.kanji || (o.title || "作")[0], playlist: u ? getUniPlaylist(u.id) : "" }; }),
  ], [at.universes, at.items]);
  const target = targets.find((t) => t.id === targetId) || null;

  const record = (secs) => {
    try {
      const wk = weekKey(); const r = JSON.parse(localStorage.getItem("nexus-focus") || "{}"); const base = r.week === wk ? r : { week: wk, sessions: 0, seconds: 0 };
      base.sessions += 1; base.seconds += secs; localStorage.setItem("nexus-focus", JSON.stringify(base)); setStreak({ sessions: base.sessions, seconds: base.seconds });
      const J = lireJours(); const k = dayKey(); J[k] = (J[k] || 0) + secs; Object.keys(J).sort().slice(0, -60).forEach((x) => delete J[x]); localStorage.setItem(JKEY, JSON.stringify(J)); setJours(J);
    } catch (_) { /* rien */ }
  };
  const terminer = (naturel) => {
    const t = T.current[tm]; arreterBoucle(); const secs = Math.round(durOf(tm) * 60 - t.reste); t.etat = "pret"; t.reste = durOf(tm) * 60; setEtat("pret"); dessinerMode();
    if (naturel) { carillon(); vibrer([30, 80, 30]); }
    if (tm === "repos") { if (naturel) { toast.success("Belle pause."); if (enchainer) { setMode("focus"); setTimeout(() => demarrerApres("focus"), 400); } } return; }
    if (secs > 20) { record(secs); if (naturel) reagir("focus", { titre: `Séance de ${Math.round(secs / 60)} minutes`, silence: true }); setBilan({ secs, cible: target?.name || "", fait: "" }); }
    if (naturel && enchainer) { setBilan(null); setMode("repos"); setTimeout(() => demarrerApres("repos"), 400); }
  };
  terminerRef.current = terminer;
  const demarrerApres = (k) => { const t = T.current[k]; t.etat = "marche"; t.reste = durOf(k) * 60; t.debut = Date.now(); fin.current = performance.now() + t.reste * 1000; setEtat("marche"); arreterBoucle(); raf.current = requestAnimationFrame(boucle); };
  const garderBilan = async () => { const b = bilan; if (!b) return; const txt = (b.fait || "").trim(); setBilan(null); if (!txt && !intention) return;
    try { await at.createItem({ kind: "note", title: `Séance de ${Math.round(b.secs / 60)} min${b.cible ? " · " + b.cible : ""}`, content: `<p><b>${(intention || "Séance de focus").replace(/</g, "&lt;")}</b></p>${txt ? `<p>${txt.replace(/</g, "&lt;").replace(/\n/g, "<br>")}</p>` : ""}`, universe_id: target?.uid || null, tags: ["focus"] }); toast.success(target?.uid ? "Gardé dans l'univers de ta cible" : "Gardé dans l'Inbox"); } catch (_) { toast.error("Impossible de garder la note"); } };

  // ===== changer de mode : l'écran suit le doigt, le nouveau mode arrive du côté où l'on glisse =====
  const scene = useRef(null);
  const setMode = (k) => { const cur = T.current[tm]; if (cur.etat === "marche" && (k === "immersion" || (k === "repos") !== (tm === "repos"))) { cur.etat = "pause"; arreterBoucle(); } setModeS(k); setBande(""); };
  const glisserVers = (k, sens) => {
    if (k === mode) return; const i = MODES.findIndex((m) => m[0] === mode), j = MODES.findIndex((m) => m[0] === k); const d = sens || (j > i ? -1 : 1); const el = scene.current;
    if (!el?.animate) return setMode(k);
    el.animate([{ transform: el.style.transform || "none", opacity: el.style.opacity || 1 }, { transform: `translateX(${d * 90}px)`, opacity: 0 }], { duration: 160, easing: "ease-in" }).onfinish = () => {
      el.style.transform = ""; el.style.opacity = ""; setMode(k); try { sfx("nav"); } catch (_) { /* rien */ }
      requestAnimationFrame(() => el.animate([{ transform: `translateX(${-d * 90}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.2,.9,.2,1)" }));
    };
  };
  const geste = useRef(null);
  const onDown = (e) => { if (e.target.closest(".fx3-bande,.fx3-panneau,.fx3-haut,.fx3-dock,.fx3-video,input,textarea,select,.fx3-bilan") || e.button > 0) { geste.current = null; return; } geste.current = { x: e.clientX, y: e.clientY, t: performance.now(), suit: false }; };
  const onMove = (e) => {
    const g = geste.current; if (!g || horloge.current?.tient()) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.suit && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4) g.suit = true;
    if (g.suit && scene.current) { const i = MODES.findIndex((m) => m[0] === mode); const bord = (dx > 0 && i === 0) || (dx < 0 && i === MODES.length - 1); const x = bord ? dx * 0.18 : dx * 0.55; scene.current.style.transition = "none"; scene.current.style.transform = `translateX(${x}px)`; scene.current.style.opacity = 1 - Math.min(0.7, Math.abs(x) / 380); }
  };
  const onUp = (e) => {
    const g = geste.current; geste.current = null; if (!g) return; const dx = e.clientX - g.x;
    if (g.suit) { const v = Math.abs(dx) / Math.max(1, performance.now() - g.t); const i = MODES.findIndex((m) => m[0] === mode); const j = Math.max(0, Math.min(MODES.length - 1, i + (dx < 0 ? 1 : -1)));
      if (j !== i && (Math.abs(dx) > 70 || v > 0.5)) return glisserVers(MODES[j][0], dx < 0 ? -1 : 1);
      const el = scene.current; if (el) { el.style.transition = "transform .45s cubic-bezier(.2,.9,.2,1), opacity .45s"; el.style.transform = "none"; el.style.opacity = 1; setTimeout(() => { el.style.transition = ""; }, 460); } return; }
    if (Math.abs(dx) < 8 && !e.target.closest("button,.fx3-bande")) setBande("");
  };

  // ===== le calme : pendant une séance (ou une vidéo en Immersion), tout s'efface ; un geste fait revenir =====
  const actif = etat === "marche" || (mode === "immersion" && !!vidUrl);
  useEffect(() => { if (!actif || bande || panneau) { setCalme(false); return undefined; } let t = setTimeout(() => setCalme(true), 2600);
    const reveil = () => { setCalme(false); clearTimeout(t); t = setTimeout(() => setCalme(true), 2600); };
    window.addEventListener("pointermove", reveil); window.addEventListener("pointerdown", reveil); window.addEventListener("keydown", reveil);
    return () => { clearTimeout(t); window.removeEventListener("pointermove", reveil); window.removeEventListener("pointerdown", reveil); window.removeEventListener("keydown", reveil); }; }, [actif, bande, panneau]);

  // ===== les conseils (Repos, et Focus si on les veut) =====
  useEffect(() => { if (mode !== "repos" && !(mode === "focus" && cfocus)) return undefined; const id = setInterval(() => conseilSuivant(), 14000); return () => clearInterval(id); }, [mode, cfocus]); // eslint-disable-line react-hooks/exhaustive-deps
  const conseilSuivant = () => { setCiHors(true); setTimeout(() => { setCi((c) => (c + 1) % CONSEILS.length); setCiHors(false); }, 900); };
  // la respiration du Repos : le mot suit la lumière (inspire 4 s, expire 6 s)
  const [souffle, setSouffle] = useState("Inspire"); const t0 = useRef(performance.now()); const [cle, setCle] = useState(0);
  useEffect(() => { if (mode !== "repos") return undefined; t0.current = performance.now(); setCle((c) => c + 1); const id = setInterval(() => setSouffle((performance.now() - t0.current) % 10000 < 4000 ? "Inspire" : "Expire"), 200); return () => clearInterval(id); }, [mode]);

  // ===== la vidéo : visible, rien par-dessus ; le son s'active à la demande, la musique se tait pendant ce temps =====
  const vid = useMemo(() => lienVideo(vidUrl), [vidUrl]);
  const vids = at.config.focus_vids || loadVids(); const setVids = (v) => at.saveConfig({ focus_vids: v });
  const ytRef = useRef(null); const vRef = useRef(null);
  const choisirVideo = (u) => { setVidUrl(u); setVidSon(false); setVidJoue(false); };
  useEffect(() => { if (vid && vidSon && vidJoue) { enterMediaMode(); return () => exitMediaMode(); } return undefined; }, [vid, vidSon, vidJoue, enterMediaMode, exitMediaMode]);
  useEffect(() => { if (!vid?.yt || !ytRef.current) return; try { ytRef.current.contentWindow.postMessage(JSON.stringify({ event: "command", func: vidSon ? "unMute" : "mute", args: [] }), "*"); } catch (_) { /* rien */ } }, [vidSon, vid]);
  useEffect(() => { const on = (e) => { if (!ytRef.current || e.source !== ytRef.current.contentWindow) return; let d; try { d = JSON.parse(e.data); } catch (_) { return; } if (typeof d?.info?.playerState === "number") setVidJoue(d.info.playerState === 1); }; window.addEventListener("message", on); return () => window.removeEventListener("message", on); }, []);
  const ajouterVideo = (u) => { const url = (u || "").trim(); if (!url) return setLien(null); if (!lienVideo(url)) return toast.error("Ce lien ne se lit pas ici"); setVids([{ id: "v-" + Date.now(), title: url.match(/[?&]list=/) && !ytId(url) ? "Playlist" : "Vidéo", url }, ...vids].slice(0, 30)); choisirVideo(url); setLien(null); };
  const vidTitre = (vids.find((v) => v.url === vidUrl)?.title) || (target?.playlist === vidUrl ? target.name : "Vidéo");

  // ===== le fond : ton thème (le vrai fond de ta Station), un autre thème, une image de Ma galerie ou d'ailleurs =====
  const decorDe = (k) => { const d = themeDef(k, st); const id = d?.bg?.type === "compose" ? d.bg.layers?.decor : ""; const x = id ? decorOf(id) : null; return x ? { full: x.full || x.thumb, thumb: x.thumb || x.full } : null; };
  const autres = useMemo(() => THEMES.filter((t) => t.key !== theme).map((t) => ({ t, d: decorOf ? decorDe(t.key) : null })).filter((x) => x.d), [THEMES, theme, st]); // eslint-disable-line react-hooks/exhaustive-deps
  const fondImg = fond.startsWith("t:") ? decorDe(fond.slice(2))?.full : fond.startsWith("i:") ? fond.slice(2) : "";
  const amb = fond.startsWith("a:") ? AMBIANCES.find((a) => a[0] === fond.slice(2)) : null;
  const fondNom = fond === "theme" ? "Ton thème" : fond.startsWith("t:") ? (THEMES.find((t) => t.key === fond.slice(2))?.name || "Un thème") : "Mon image";
  const monTheme = decorDe(theme)?.thumb || "";
  // ton thème tel que la Station le dessine (ses calques, son décor du moment), comme l'écran de veille
  const Lmoi = (() => { const d = themeDef(theme, st); return d?.bg?.type === "compose" ? d.bg.layers : null; })();
  const decorMoi = useDecorCourant(theme, Lmoi);

  const toggleFull = () => { const el = document.querySelector(".fx3"); if (!document.fullscreenElement) el?.requestFullscreen?.().catch(() => {}); else document.exitFullscreen?.().catch(() => {}); };
  useEffect(() => { const k = (e) => { if (e.target.closest?.("input,textarea,select,[contenteditable]")) return;
      if (e.code === "Space" && mode !== "immersion") { e.preventDefault(); demarrer(); } else if (e.key === "Escape") { if (bande) setBande(""); else if (panneau) setPanneau(false); else if (!bilan) onClose(); } else if (e.key === "f" || e.key === "F") toggleFull();
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { const i = MODES.findIndex((m) => m[0] === mode); const j = Math.max(0, Math.min(MODES.length - 1, i + (e.key === "ArrowRight" ? 1 : -1))); glisserVers(MODES[j][0]); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }); // eslint-disable-line react-hooks/exhaustive-deps

  const semaine = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { j: "DLMMJVS"[d.getDay()], s: jours[dayKey(d)] || 0, auj: i === 6 }; });
  const maxS = Math.max(1500, ...semaine.map((x) => x.s));
  const ouvrirBande = (q) => { setPanneau(false); setLien(null); setBande((b) => (b === q ? "" : q)); };
  const choix = (L, on, f) => <div className="fx3-choix">{L.map(([k, l]) => <button key={String(k)} type="button" className={k === on ? "on" : ""} onClick={() => f(k)}>{l}</button>)}</div>;

  return (
    <div className={`fx3 m-${mode}` + (vid ? " a-video" : "") + (calme && !bilan ? " calme" : "") + (bande ? " a-bande" : "") + (panneau ? " a-panneau" : "") + (cine ? " fx3-cine" : "")}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { geste.current = null; if (scene.current) { scene.current.style.transform = ""; scene.current.style.opacity = ""; } }} data-testid="atelier-focus">
      <div className={"fx3-fond" + (amb ? " amb" : "")} aria-hidden="true">{amb ? <div key={amb[0]} className="fx3-amb" style={{ background: amb[2] }} /> : fondImg ? <div key={fondImg} className="fx3-img" style={{ backgroundImage: `url("${fondImg}")` }} /> : Lmoi ? <SceneCompose layers={{ ...Lmoi, decor: decorMoi || Lmoi.decor }} vivant /> : <CosmicBackground />}</div>
      <i className="fx3-ombre" aria-hidden="true" />
      {cine && <><i className="fx3-bdc h" aria-hidden="true" /><i className="fx3-bdc b" aria-hidden="true" /></>}

      <div className="fx3-haut">
        <button type="button" className="fx3-rond" onClick={onClose} aria-label="Quitter le Focus" data-testid="atelier-focus-close"><IoClose size={19} /></button>
        <button type="button" className={"fx3-rond" + (panneau ? " on" : "")} onClick={() => { setBande(""); setPanneau((p) => !p); }} aria-label="Intention, cible, musique et semaine" data-testid="atelier-focus-plus"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="6" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="18" cy="12" r="1.5" /></svg></button>
      </div>

      <main className={"fx3-scene v-" + vue} ref={scene}>
        {vid && <div className="fx3-video" data-testid="atelier-focus-video">
          {vid.yt ? <iframe ref={ytRef} src={vid.yt} onLoad={() => { try { ytRef.current.contentWindow.postMessage(JSON.stringify({ event: "listening", id: "fx" }), "*"); } catch (_) { /* rien */ } }} title={vidTitre} allow="autoplay; encrypted-media" allowFullScreen />
            : vid.video ? <video ref={vRef} src={vid.video} autoPlay muted={!vidSon} loop playsInline onPlay={() => setVidJoue(true)} onPause={() => setVidJoue(false)} />
            : <iframe src={vid.src} title={vidTitre} allow="autoplay; encrypted-media" />}
        </div>}
        {vid && <div className="fx3-vbar"><span>{vidTitre}</span><button type="button" onClick={() => setVidSon((s) => !s)} aria-label={vidSon ? "Couper le son de la vidéo" : "Le son de la vidéo"} data-testid="atelier-focus-vidsound">{vidSon ? <IoVolumeHigh size={16} /> : <IoVolumeMute size={16} />}</button><button type="button" onClick={() => choisirVideo("")} aria-label="Enlever la vidéo"><IoClose size={16} /></button></div>}
        {vid && mode !== "immersion" && <div className="fx3-ligne"><b ref={ligne} /></div>}

        {mode === "focus" && <Horloge ref={horloge} vue={vue} dur={durF} etat={etat} onRegler={regler} onToggle={demarrer} compact={!!vid}
          conseil={cfocus && !vid ? <p className={"fx3-conseil" + (ciHors ? " hors" : "")} onClick={conseilSuivant}>{CONSEILS[ci]}</p> : null} />}
        {mode === "repos" && <div className="fx3-repos">
          <button type="button" key={cle} className="fx3-orbe" onClick={demarrer} aria-label={etat === "marche" ? "Mettre la pause en pause" : "Lancer la pause"} data-testid="atelier-focus-orbe"><i className="o2" /><i className="o1" /><span className="mot">{souffle}</span></button>
          <span className="fx3-rt" ref={rTemps}>{fmt(REPOS_MIN * 60)}</span><span className="fx3-rs" ref={rSous}>une pause</span>
          {!vid && <p className={"fx3-conseil" + (ciHors ? " hors" : "")} onClick={conseilSuivant}>{CONSEILS[ci]}</p>}
        </div>}
      </main>

      <div className="fx3-bas">
        <div className="fx3-modes" role="tablist" aria-label="Le mode">{MODES.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={mode === k} className={mode === k ? "on" : ""} onClick={() => glisserVers(k)} data-testid={`atelier-focus-mode-${k}`}>{l}</button>)}</div>
        <nav className="fx3-dock" aria-label="Image, vidéo et horloge">
          <button type="button" className={bande === "image" ? "on" : ""} onClick={() => ouvrirBande("image")} data-testid="atelier-focus-image"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="3" /><path d="M4 16l5-5 4 4 2.5-2.5L20 16.5" /><circle cx="15.5" cy="9" r="1.4" /></svg>Image{!amb && <small>{fondNom}</small>}</button>
          <button type="button" className={bande === "ambiance" ? "on" : ""} onClick={() => ouvrirBande("ambiance")} data-testid="atelier-focus-ambiance"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="currentColor" fillOpacity=".35" stroke="none" /></svg>Ambiance{amb && <small>{amb[1]}</small>}</button>
          <button type="button" className={bande === "video" ? "on" : ""} onClick={() => ouvrirBande("video")} data-testid="atelier-focus-youtube"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="3.5" /><path d="M10.5 9.5v5l4-2.5z" fill="currentColor" /></svg>YouTube{vid && <small>{vidTitre}</small>}</button>
          {mode === "focus" && <button type="button" className={bande === "horloge" ? "on" : ""} onClick={() => ouvrirBande("horloge")} data-testid="atelier-focus-horloge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></svg>Horloge<small>{CADRANS.find((c) => c[0] === vue)?.[1]}</small></button>}
        </nav>
      </div>

      <div className={"fx3-bande" + (bande ? " vu" : "")} aria-hidden={!bande}>
        <h3>{bande === "image" ? "L'image" : bande === "ambiance" ? "L'ambiance" : bande === "video" ? "La vidéo" : "L'horloge"}</h3>
        <div className="fx3-defile">
          {bande === "image" && <>
            <Vg on={fond === "theme"} bg={monTheme ? `url("${monTheme}")` : "var(--bg-primary)"} nom="Ton thème" onClick={() => setFond("theme")} t="theme" />
            {autres.map(({ t, d }) => <Vg key={t.key} on={fond === "t:" + t.key} bg={`url("${d.thumb}")`} nom={t.name} onClick={() => setFond("t:" + t.key)} t={"t-" + t.key} />)}
            {galerie.slice(0, 24).map((g) => <Vg key={g.id || g.src} on={fond === "i:" + g.src} bg={`url("${g.src}")`} nom="Ma galerie" onClick={() => setFond("i:" + g.src)} />)}
            <Vg plus nom="Une image" onClick={() => setChoixImg(true)} t="image-plus" />
          </>}
          {bande === "ambiance" && AMBIANCES.map(([k, l, g]) => <Vg key={k} on={fond === "a:" + k} bg={g} nom={l} onClick={() => setFond("a:" + k)} t={"amb-" + k} />)}
          {bande === "video" && <>
            <Vg vid on={!vidUrl} nom="Aucune vidéo" onClick={() => choisirVideo("")} t="video-aucune" icone={<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M5 5l14 14" /><rect x="3" y="5.5" width="18" height="13" rx="3.5" /></svg>} />
            {target?.playlist && <Vg vid on={vidUrl === target.playlist} nom={`La playlist de ${target.name}`} onClick={() => choisirVideo(target.playlist)} bg={ytThumb(target.playlist) ? `url("${ytThumb(target.playlist)}")` : ""} />}
            {vids.map((v) => <Vg key={v.id} vid on={vidUrl === v.url} nom={v.title} bg={ytThumb(v.url) ? `url("${ytThumb(v.url)}")` : ""} onClick={() => choisirVideo(v.url)} t={"video-" + v.id}
              menu={() => ({ title: v.title, entries: [{ label: "Retirer de mes vidéos", danger: true, onClick: () => { setVids(vids.filter((x) => x.id !== v.id)); if (vidUrl === v.url) choisirVideo(""); } }] })} />)}
            {lien == null ? <Vg vid plus nom="Coller un lien YouTube" onClick={() => setLien("")} t="video-plus" />
              : <form className="fx3-lien" onSubmit={(e) => { e.preventDefault(); ajouterVideo(lien); }}><input autoFocus value={lien} onChange={(e) => setLien(e.target.value)} placeholder="Le lien d'une vidéo ou d'une playlist" aria-label="Lien YouTube" data-testid="atelier-focus-lien" /><button type="submit">Ajouter</button></form>}
          </>}
          {bande === "horloge" && CADRANS.map(([k, l]) => <Vg key={k} on={vue === k} nom={l} icone={<Apercu k={k} />} onClick={() => setVue(k)} t={"cadran-" + k} />)}
        </div>
      </div>

      <div className="fx3-voile" onClick={() => setPanneau(false)} aria-hidden="true" />
      <aside className="fx3-panneau" aria-label="Intention, cible, musique et semaine" data-testid="atelier-focus-panneau">
        <i className="fx3-poignee" aria-hidden="true" />
        <section><h3>Intention</h3><input className="fx3-champ" value={intention} onChange={(e) => setIntention(e.target.value.slice(0, 120))} placeholder="Ce que je vais faire" data-testid="atelier-focus-intention" /></section>
        <section><h3>Cible</h3><select className="fx3-champ" value={targetId} onChange={(e) => setTargetId(e.target.value)} data-testid="atelier-focus-target">
          <option value="">Rien de précis</option>
          {targets.some((t) => t.k === "u") && <optgroup label="Univers">{targets.filter((t) => t.k === "u").map((t) => <option key={t.id} value={t.id}>{t.kanji}  {t.name}</option>)}</optgroup>}
          {targets.some((t) => t.k === "o") && <optgroup label="Œuvres">{targets.filter((t) => t.k === "o").map((t) => <option key={t.id} value={t.id}>{t.kanji}  {t.name}</option>)}</optgroup>}
        </select></section>
        <section className="fx3-ligne2"><div><h3>Musique</h3><SoundBtn up /></div><div><h3>Enchaîner</h3>{choix([[true, "Oui"], [false, "Non"]], enchainer, setEnchainer)}</div><div><h3>Conseils en focus</h3>{choix([[true, "Oui"], [false, "Non"]], cfocus, setCfocus)}</div></section>
        <section><h3>Écran</h3><div className="fx3-ecran">
          <button type="button" onClick={toggleFull}><IoExpand size={17} />Plein écran</button>
          <button type="button" onClick={() => { toScreen(urlIci("/atelier#focus")); onClose(); }}><IoDesktopOutline size={17} />L'autre écran</button>
          <button type="button" onClick={() => { setPanneau(false); setVeille(true); }}><IoMoonOutline size={17} />La veille</button>
          <button type="button" className={cine ? "on" : ""} onClick={() => setCine((c) => !c)} aria-pressed={cine}><IoFilmOutline size={17} />Bandes cinéma</button>
        </div></section>
        <section><h3>Ta semaine</h3><div className="fx3-semaine">{semaine.map((x, i) => <div key={i} className={x.auj ? "auj" : ""} title={`${Math.round(x.s / 60)} min`}><i style={{ height: Math.max(3, (x.s / maxS) * 40) }} /><small>{x.j}</small></div>)}</div>
          <p className="fx3-recap">{streak.sessions ? `${streak.sessions} séance${streak.sessions > 1 ? "s" : ""} cette semaine, ${Math.floor(streak.seconds / 3600)} h ${String(Math.floor((streak.seconds % 3600) / 60)).padStart(2, "0")} de focus.` : "Pas encore de séance cette semaine."}</p></section>
      </aside>

      {choixImg && createPortal(<CoverDialog b={{ title: "Le fond du Focus", format: "livre", room: "art" }} current={fondImg} wide garder onSave={(u) => { setChoixImg(false); if (u) setFond("i:" + u); }} onClose={() => setChoixImg(false)} root={document.body} />, document.body)}
      {veille && createPortal(<Suspense fallback={<Attente />}><Veille onClose={() => setVeille(false)} /></Suspense>, document.body)}
      {bilan && <div className="fx3-bilan" role="dialog" aria-label="La séance est finie" data-testid="atelier-focus-bilan"><div>
        <h2>Séance terminée</h2><p>{Math.round(bilan.secs / 60)} minute{Math.round(bilan.secs / 60) > 1 ? "s" : ""}{bilan.cible ? ` · ${bilan.cible}` : ""}{intention ? ` · ${intention}` : ""}</p>
        <textarea className="fx3-champ" value={bilan.fait} onChange={(e) => setBilan({ ...bilan, fait: e.target.value })} placeholder="Ce que tu as fait, ce qui reste" rows={3} />
        <div className="fx3-choix">
          <button type="button" onClick={garderBilan}>{target?.uid ? "Garder dans l'univers" : "Garder dans l'Inbox"}</button>
          <button type="button" onClick={() => { setBilan(null); regler(5); setTimeout(demarrer, 50); }}>Encore 5 min</button>
          <button type="button" onClick={() => { setBilan(null); setMode("repos"); setTimeout(() => demarrerApres("repos"), 400); }}>Une pause</button>
          <button type="button" onClick={() => setBilan(null)}>Plus tard</button>
        </div>
      </div></div>}
    </div>
  );
}

// une vignette de bande : on touche, ça s'applique
function Vg({ on, bg, nom, onClick, plus, vid, icone, menu, t }) {
  return (
    <button type="button" className={"fx3-vg" + (vid ? " vid" : "") + (on ? " on" : "")} onClick={onClick} {...(menu ? pressMenu(menu) : {})} data-testid={t ? `atelier-focus-vg-${t}` : undefined}>
      <span style={bg ? { backgroundImage: bg } : undefined}>{plus ? <IoAdd size={24} /> : icone}</span><b>{nom}</b>
    </button>);
}

// les aperçus des horloges
const MINI = (inner) => <svg viewBox="0 0 100 100" width="84" height="84" aria-hidden="true">{inner}</svg>;
function Apercu({ k }) {
  const t = <text x="50" y="55" fontSize="15" fontWeight="100" textAnchor="middle" fill="currentColor" fontFamily="Inter">25:00</text>;
  if (k === "anneau") return MINI(<><circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeOpacity=".18" /><path d="M50 10a40 40 0 0 1 38 52" fill="none" stroke="var(--brand)" strokeWidth="2.4" strokeLinecap="round" />{t}</>);
  if (k === "eclipse") return MINI(<><circle cx="50" cy="50" r="34" fill="var(--brand)" opacity=".7" /><circle cx="34" cy="50" r="35" fill="var(--bg-primary)" />{t}</>);
  if (k === "orbite") return MINI(<><circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeOpacity=".14" /><path d="M50 10a40 40 0 0 1 38 52" fill="none" stroke="var(--brand)" strokeWidth="1.4" strokeLinecap="round" /><circle cx="88" cy="62" r="4" fill="currentColor" />{t}</>);
  if (k === "aiguille") return MINI(<>{Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2; const r1 = i % 5 ? 36 : 32; return <line key={i} x1={50 + r1 * Math.sin(a)} y1={50 - r1 * Math.cos(a)} x2={50 + 40 * Math.sin(a)} y2={50 - 40 * Math.cos(a)} stroke="currentColor" strokeOpacity={i % 5 ? 0.2 : 0.45} />; })}<path d="M50 50L50 14A36 36 0 0 1 81 68Z" fill="var(--brand)" opacity=".15" /><line x1="50" y1="50" x2="81" y2="68" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></>);
  if (k === "horizon") return MINI(<><text x="50" y="50" fontSize="20" fontWeight="100" textAnchor="middle" fill="currentColor" fontFamily="Inter">25:00</text><line x1="10" y1="66" x2="90" y2="66" stroke="currentColor" strokeOpacity=".2" /><line x1="10" y1="66" x2="44" y2="66" stroke="var(--brand)" strokeWidth="2" strokeLinecap="round" /></>);
  return MINI(<text x="50" y="58" fontSize="27" fontWeight="100" textAnchor="middle" fill="currentColor" fontFamily="Inter">25:00</text>);
}

// ===== l'horloge du Focus : on la tourne au doigt ; elle se dessine elle-même, sans redessiner la page =====
const R = 184, C = 200;
const P = (a, r) => [C + r * Math.cos(a), C + r * Math.sin(a)];
const Horloge = forwardRef(function Horloge({ vue, dur, etat, onRegler, onToggle, compact, conseil }, ref) {
  const el = useRef({}); const box = useRef(null); const prise = useRef(null); const txt = useRef("");
  const set = (k) => (n) => { el.current[k] = n; };
  const dessiner = (min, secs, et) => {
    const E = el.current; const tour = min <= 0 ? 0 : min % 60 === 0 ? 60 : min % 60; const f = tour / 60; const a = f * Math.PI * 2 - Math.PI / 2; const [x, y] = P(a, R);
    const plus = Math.min(Math.max(0, Math.ceil(min / 60) - 1), 3);
    ["p", "ph"].forEach((k) => { if (E[k]) { E[k].setAttribute("cx", x); E[k].setAttribute("cy", y); } });
    if (vue === "anneau") { E.arc?.setAttribute("stroke-dasharray", `${f * 1000} 1000`); E.h?.setAttribute("stroke-dasharray", `${(plus / 4) * 1000} 1000`); }
    else if (vue === "eclipse") E.lune?.setAttribute("cx", C - 302 * f);
    else if (vue === "orbite") { E.pl?.setAttribute("cx", x); E.pl?.setAttribute("cy", y); E.tr?.setAttribute("d", f > 0.002 ? `M ${C} ${C - R} A ${R} ${R} 0 ${f > 0.5 ? 1 : 0} 1 ${x} ${y}` : ""); const [lx, ly] = P((Date.now() / 1400) % (Math.PI * 2), 120); E.lu?.setAttribute("cx", lx); E.lu?.setAttribute("cy", ly); }
    else if (vue === "aiguille") { const [ax, ay] = P(a, 168); E.ai?.setAttribute("x2", ax); E.ai?.setAttribute("y2", ay); E.se?.setAttribute("d", f > 0.002 ? `M ${C} ${C} L ${C} ${C - 168} A 168 168 0 ${f > 0.5 ? 1 : 0} 1 ${ax} ${ay} Z` : ""); }
    if (E.hzb) { const hf = Math.min(1, min / 120); E.hzb.style.width = hf * 100 + "%"; E.hze.style.left = hf * 100 + "%"; }
    const t = fmt(secs); if (t !== txt.current && E.t) { E.t.textContent = t; txt.current = t; }
    if (E.fin) E.fin.textContent = et === "pause" ? "en pause" : `fin à ${hFin(secs)}`;
  };
  useImperativeHandle(ref, () => ({ dessiner, tient: () => !!prise.current }));
  useEffect(() => { txt.current = ""; if (etat !== "marche") dessiner(dur, dur * 60, etat); }); // à chaque rendu hors séance : l'horloge reflète la durée
  useEffect(() => { if (vue !== "orbite" || etat === "marche") return undefined; const id = setInterval(() => { if (!prise.current) dessiner(dur, dur * 60, etat); }, 60); return () => clearInterval(id); }); // eslint-disable-line react-hooks/exhaustive-deps
  const angle = (e) => { const b = box.current.getBoundingClientRect(); const x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height / 2); let a = (Math.atan2(y, x) * 180) / Math.PI + 90; if (a < 0) a += 360; return { a, d: Math.hypot(x, y) / (b.width / 2) }; };
  const apercu = (m, val) => { dessiner(m, val * 60, "pret"); };
  const bougeTic = (v, p) => { const c = Math.floor(v / 5); if (c !== p.cinq) { p.cinq = c; vibrer(6); tick(); } };
  const down = (e) => {
    if (etat === "marche" || compact) return;
    if (ROND.includes(vue)) { const { a, d } = angle(e); if (d < 0.55) return; e.preventDefault(); e.stopPropagation(); box.current.setPointerCapture?.(e.pointerId); prise.current = { r: 1, prec: a, tot: Math.floor((dur - 0.001) / 60) * 360 + a, cinq: Math.floor(dur / 5), val: dur }; move(e, true); }
    else if (vue === "chiffres") { prise.current = { c: 1, y: e.clientY, d: dur, bouge: false, cinq: Math.floor(dur / 5), val: dur }; box.current.setPointerCapture?.(e.pointerId); }
  };
  const move = (e, premier) => {
    const p = prise.current; if (!p) return;
    if (p.r) { const { a } = angle(e); let dl = a - p.prec; if (dl > 180) dl -= 360; if (dl < -180) dl += 360; p.prec = a; if (!premier) p.tot = Math.max(6, Math.min(240 * 6, p.tot + dl)); const m = p.tot / 6; p.val = Math.max(1, aimant(m)); bougeTic(p.val, p); dessiner(m, p.val * 60, "pret"); }
    else if (p.c) { const dy = p.y - e.clientY; if (Math.abs(dy) > 6) p.bouge = true; if (!p.bouge) return; e.stopPropagation(); p.val = Math.max(1, Math.min(240, p.d + Math.round(dy / 10))); bougeTic(p.val, p); apercu(p.val, p.val); }
  };
  const up = () => { const p = prise.current; if (!p) return; prise.current = null; if (p.r || p.bouge) { onRegler(p.val); box.current.dataset.g = "1"; setTimeout(() => { if (box.current) delete box.current.dataset.g; }, 60); } };
  // l'horizon : on fait glisser la ligne
  const hz = useRef(null);
  const hzM = (e) => { const b = hz.current.getBoundingClientRect(); return Math.max(1, aimant(((e.clientX - b.left) / b.width) * 120)); };
  const hzDown = (e) => { if (etat === "marche") return; e.preventDefault(); e.stopPropagation(); hz.current.setPointerCapture?.(e.pointerId); const v = hzM(e); prise.current = { h: 1, val: v, cinq: Math.floor(v / 5) }; apercu(v, v); };
  const hzMove = (e) => { const p = prise.current; if (!p?.h) return; const v = hzM(e); if (v !== p.val) { p.val = v; bougeTic(v, p); apercu(v, v); } };
  return (
    <div className={"fx3-cadran" + (compact ? " compact" : "")} ref={box} onPointerDown={down} onPointerMove={(e) => prise.current && !prise.current.h && move(e)} onPointerUp={up} onPointerCancel={up}
      onWheel={(e) => { if (etat === "marche" || compact) return; onRegler(dur + (e.deltaY < 0 ? 1 : -1)); }} data-testid="atelier-focus-cadran">
      {!compact && ROND.includes(vue) && <svg viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <linearGradient id="fx3g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--fx3-ink)" /><stop offset="1" stopColor="var(--fx3-acc)" /></linearGradient>
          <radialGradient id="fx3a" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="var(--fx3-ink)" stopOpacity=".9" /><stop offset=".55" stopColor="var(--fx3-acc)" stopOpacity=".55" /><stop offset="1" stopColor="var(--fx3-acc)" stopOpacity=".08" /></radialGradient>
          <filter id="fx3f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="fx3f2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14" /></filter>
          <clipPath id="fx3d"><circle cx="200" cy="200" r="150" /></clipPath>
        </defs>
        {vue === "anneau" && <><circle className="piste" cx="200" cy="200" r="184" /><circle className="heures" ref={set("h")} cx="200" cy="200" r="172" pathLength="1000" transform="rotate(-90 200 200)" strokeDasharray="0 1000" /><circle className="arc" ref={set("arc")} cx="200" cy="200" r="184" pathLength="1000" transform="rotate(-90 200 200)" strokeDasharray="0 1000" /></>}
        {vue === "eclipse" && <><circle cx="200" cy="200" r="150" fill="var(--fx3-acc)" opacity=".22" filter="url(#fx3f2)" /><circle cx="200" cy="200" r="150" fill="url(#fx3a)" /><g clipPath="url(#fx3d)"><circle className="lune" ref={set("lune")} cx="200" cy="200" r="152" /></g><circle cx="200" cy="200" r="150" fill="none" className="cerne" /><circle className="piste" cx="200" cy="200" r="184" opacity=".5" /></>}
        {vue === "orbite" && <><circle className="piste" cx="200" cy="200" r="184" opacity=".6" /><circle className="piste" cx="200" cy="200" r="120" opacity=".35" /><path className="trainee" ref={set("tr")} d="" /><circle className="planete" ref={set("pl")} r="9" cx="200" cy="16" /><circle className="petite" ref={set("lu")} r="2.5" cx="200" cy="80" /></>}
        {vue === "aiguille" && <>{Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2; const r1 = i % 5 ? 176 : 164; return <line key={i} className={"trait" + (i % 5 ? "" : " cinq")} x1={C + r1 * Math.sin(a)} y1={C - r1 * Math.cos(a)} x2={C + 184 * Math.sin(a)} y2={C - 184 * Math.cos(a)} />; })}<path className="secteur" ref={set("se")} d="" /><line className="aig" ref={set("ai")} x1="200" y1="200" x2="200" y2="30" /><circle cx="200" cy="200" r="4" className="axe" /></>}
        {AVEC_POIGNEE.includes(vue) && <g className="poignee"><circle className="ph" ref={set("ph")} r="16" cx="200" cy="16" /><circle className="pt" ref={set("p")} r="5" cx="200" cy="16" /></g>}
      </svg>}
      <button type="button" className="fx3-centre" onClick={() => { if (box.current?.dataset.g) return; onToggle(); }} aria-label={etat === "marche" ? "Pause" : "Démarrer"} data-testid="atelier-focus-temps">
        <span className="fx3-etat">{etat === "pause" ? "En pause" : ""}</span>
        <span className="fx3-t" ref={set("t")}>{fmt(dur * 60)}</span>
      </button>
      <div className="fx3-fin" ref={set("fin")} />
      {!compact && vue === "horizon" && <div className="fx3-hz" ref={hz} onPointerDown={hzDown} onPointerMove={hzMove} onPointerUp={() => { const p = prise.current; prise.current = null; if (p?.h) onRegler(p.val); }}><i /><b ref={set("hzb")} /><em ref={set("hze")} /></div>}
      {conseil}
    </div>);
});
