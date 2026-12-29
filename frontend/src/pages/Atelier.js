import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { imgSrc, bootstrapAvecAttente } from "@/lib/atelier";
import { mediaUrl } from "@/lib/api";
import { rendreDepart, tenir } from "@/lib/silence";
import AtelierLoader from "@/components/atelier/AtelierLoader";
import NexusLoader from "@/components/atelier/nexusos/Splash";
import NexusLoaderVariante, { VARIANTES } from "@/components/atelier/nexusos/SplashVariantes";
import AtelierHangar from "@/components/atelier/AtelierHangar";
import { relierScene, urlDemarrage } from "@/lib/demarrage";
// l'adresse de la scène d'entrée est figée pour une entrée : si le thème finit de charger, la scène ne repart pas de zéro (et son son ne rejoue pas)
const demSrc = (dem, theme) => { const k = `${dem.tile}|${dem.son}`; const c = window.__nxDemSrc; if (c && c.k === k && Date.now() - c.t < 60000) return c.src; const src = urlDemarrage({ jouer: dem.tile, son: dem.son, sonparent: "1" }, theme); window.__nxDemSrc = { k, src, t: Date.now() }; return src; };
import { tirer } from "@/data/demarrage";
import { configureSound, startPortalAmbience, PORTAL_AMBIENCES } from "@/lib/sound";

// un morceau qui n'arrive pas (réseau faible) se redemande trois fois avant de parler d'incident
const loadApp = async (n = 0) => { try { return await import("@/components/atelier/AtelierApp"); } catch (e) { if (n >= 3) throw e; await new Promise((r) => setTimeout(r, 700 * 2 ** n)); return loadApp(n + 1); } };
const AtelierApp = lazy(() => loadApp());
const preloadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = i.onerror = res; i.src = src; setTimeout(res, 8000); });
const fadeOut = (a, ms, done) => {
  const v0 = a.volume; const t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / ms); a.volume = v0 * (1 - k); if (k < 1) requestAnimationFrame(step); else { a.pause(); done(); } };
  requestAnimationFrame(step);
};
const STEPS = ["Identification", "Synchronisation des archives", "Assemblage des artefacts", "Chargement des visuels", "Ouverture du pont"];
const MIN_TRAVEL = 5200;

// Vrai chargement façon voyage : données, code et images prêts avant d'entrer ; la musique du voyage s'estompe à l'arrivée
export default function Atelier() {
  const { isAdmin, enterMediaMode, exitMediaMode, musicVolume, muted, uiVolume, theme } = useApp();
  // le splash de l'Atelier choisi dans Paramètres › Apparence › Démarrage (sinon le Laboratoire)
  const [dem, setDem] = useState(null); const [reel, setReel] = useState("nexusos"); const [reelSon, setReelSon] = useState(""); // les splashs qui montrent le vrai chargement : Laboratoire ou Seuil
  const [demDone, setDemDone] = useState(false); const demFin = useRef(false); useEffect(() => { if (demDone) { demFin.current = true; window.dispatchEvent(new Event("nx-dem-fini")); } }, [demDone]); const demR = useRef(null); const lienR = useRef(null); const regR = useRef({}); regR.current = { muet: muted, vol: uiVolume };
  const { ready } = useAuth();
  const [monte, setMonte] = useState(false);
  const nav = useNavigate();
  const qc = useQueryClient();
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState("loading");
  // 20 déc. : le splash de l'Atelier est à l'écran : l'écran d'attente du HTML s'efface en fondu, sans rien laisser voir entre les deux
  // (c'est le splash qui l'efface en se montrant ; ceci n'est qu'un filet si aucun splash ne vient)
  useEffect(() => { const t = setInterval(() => { if (!document.querySelector(".at-dem,[data-testid=nxos-dock]") && !window.__nxSplashDessine && document.querySelector("#nx-pre")) return; clearInterval(t); try { window.__nxPreFin?.(); } catch (_) { /* rien */ } }, 120); return () => clearInterval(t); }, []);
  // 20 déc. (fluidité) : le bureau se dévoile SOUS le splash encore opaque (le gros recalcul de la page se fait là, invisible),
  // puis seulement le splash s'efface : le fondu ne saccade plus
  const [devoile, setDevoile] = useState(false);
  useEffect(() => { const h = document.documentElement; if (phase === "loading" && !devoile) h.dataset.splash = "1"; else delete h.dataset.splash; return () => { delete h.dataset.splash; }; }, [phase, devoile]); // le bureau attend la fin du splash pour se révéler
  const [granted, setGranted] = useState(false);
  const skipRef = useRef(false);
  const appReady = useRef(false);
  const finishRef = useRef(null);
  const audio = useRef(null);
  const amb = useRef(null);
  const inMedia = useRef(false);
  const real = useRef(0);
  const direct = useRef(new URLSearchParams(window.location.search).has("direct") || !!window.history.state?.usr?.direct).current;
  // l'entrée de l'Atelier a son propre son : la musique de la Station attend qu'elle soit finie
  useEffect(() => { if (direct || phase !== "loading") { rendreDepart(); return undefined; } const rendre = tenir(); rendreDepart(); return rendre; }, [phase, direct]);
  const setReal = (v) => { real.current = Math.max(real.current, v); };

  // 20 déc. (Brichel : « l'Atelier s'est très mal chargé ») : une fois entré, on ne rejoue jamais l'entrée. Si l'effet repart
  // (une dépendance qui change après coup), il relançait l'ambiance et refaisait apparaître le splash par-dessus le bureau.
  const entre = useRef(false);
  useEffect(() => { if (phase === "ready" || phase === "arrive") entre.current = true; }, [phase]);
  useEffect(() => {
    if (!ready) return;
    if (!isAdmin) { nav("/", { replace: true }); return; }
    if (entre.current) { qc.invalidateQueries({ queryKey: ["atelier"] }); return; } // déjà sur le bureau : les données se rafraîchissent en silence
    let alive = true;
    const t0 = Date.now(); window.__nxSplashFini = false;
    const release = () => { if (inMedia.current) { inMedia.current = false; exitMediaMode(); } };
    // Ambiance du portail : réglage de l'Atelier (Réglages → Portail), mémorisé aussi sur l'appareil
    const SYN = PORTAL_AMBIENCES.map((a) => a.key);
    const pref = localStorage.getItem("nx-portal-amb");
    let ambKind = SYN.includes(pref) ? pref : pref ? null : "archives";
    const dmA = (qc.getQueryData(["settings"]) || {}).demarrage || {}; const tir = direct ? null : tirer(dmA, "atelier"), choisi = tir && !["labo", "hangar", "nexusos", ...VARIANTES].includes(tir.tile) ? tir : null;
    // Nexus OS est l'entrée par défaut de l'Atelier ; le Laboratoire et le Seuil restent au choix (Réglages › Démarrage)
    if (choisi) { setDem(choisi); ambKind = null; } else if (tir && ["labo", "hangar", ...VARIANTES].includes(tir.tile)) { setReel(tir.tile); setReelSon(tir.son || ""); if (VARIANTES.includes(tir.tile)) ambKind = null; } else { setReel("nexusos"); ambKind = null; }
    const osVite = !choisi && !(tir && ["labo", "hangar"].includes(tir.tile)); // Nexus OS : on entre vite (le chargement réel décide, pas un voyage minimum)
    if (!direct && ambKind) amb.current = startPortalAmbience(ambKind);
    finishRef.current = () => {
      if (!alive || entre.current) return; alive = false;
      amb.current?.stop(900);
      if (audio.current) fadeOut(audio.current, 900, release); else release();
      setMonte(true); setDevoile(true); setTimeout(() => { setPhase("arrive"); setTimeout(() => setPhase("ready"), 1500); }, 600); // le bureau se monte sous le splash, puis le splash se dissout
    };
    const cached = qc.getQueryData(["atelier"]);
    (async () => {
      try {
        // la barre monte progressivement (durée du voyage) et ne finit que quand tout est réellement chargé
        const bar = new Promise((resolve) => {
          let shown = 0; let last = performance.now();
          // 18 déc. (grand test) : la barre avance au temps, pas aux images : sur un grand écran ou un appareil lent (peu d'images par seconde),
          // elle mettait jusqu'à 10 s à se remplir et l'on restait bloqué sur le splash
          const tick = () => {
            if (!alive) return resolve();
            const travel = Math.min(1, (Date.now() - t0) / (cached ? (osVite || choisi ? 700 : 2400) : (osVite || choisi ? 1500 : MIN_TRAVEL)));
            const target = Math.min(real.current, real.current === 100 && travel >= 1 ? 100 : travel * 99);
            const now = performance.now(); const dt = Math.min(500, now - last); last = now;
            shown += (target - shown) * (1 - Math.exp(-dt / 110));
            if (target - shown < 0.4) shown = target;
            setProgress(Math.floor(shown));
            if (shown >= 100) resolve(); else requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
        setStep(1);
        const data = cached || await qc.fetchQuery({ queryKey: ["atelier"], queryFn: bootstrapAvecAttente, staleTime: Infinity });
        if (!alive) return;
        if (direct) { await loadApp(); if (alive) { setMonte(true); setPhase("ready"); } return; }
        const cfg = data.config || {};
        try { if (cfg.portal_key) localStorage.setItem("nx-portal-key", cfg.portal_key); } catch (_) {}
        const choice = cfg.portal_ambience || pref || (cfg.music_url ? "music" : "archives");
        if (choisi) { /* la scène choisie a son propre son : pas d'ambiance ni de musique du portail en plus */ } else if (choice !== ambKind) {
          amb.current?.stop(choice === "music" ? 1500 : 500); amb.current = null;
          if (SYN.includes(choice) && alive) { ambKind = choice; amb.current = startPortalAmbience(choice); }
        }
        if (!choisi && choice === "music" && cfg.music_url && !muted) {
          enterMediaMode(); inMedia.current = true;
          const a = new Audio(mediaUrl(cfg.music_url));
          a.volume = musicVolume * 0.85; audio.current = a;
          a.play().catch(() => {});
        }
        setReal(25); setStep(2);
        await loadApp();
        if (!alive) return;
        appReady.current = true;
        if (skipRef.current) { finishRef.current(); return; }
        setReal(45); setStep(3);
        const imgs = [...new Set([...data.universes.map((u) => u.cover), ...data.items.map((i) => i.image)].filter(Boolean))].map(imgSrc);
        let done = 0;
        // 18 déc. (grand test) : on n'attend plus toutes les images (jusqu'à 8 s chacune sur un réseau lent : on restait bloqué sur le splash).
        // Les 12 premières ont 1,5 s au plus pour arriver ; les autres se chargent pendant qu'on travaille.
        const premieres = imgs.slice(0, 12);
        await Promise.race([Promise.all(premieres.map((s) => preloadImg(s).then(() => { done++; if (alive) setReal(45 + Math.round((done / Math.max(1, premieres.length)) * 45)); }))), new Promise((r) => setTimeout(r, 1500))]);
        imgs.slice(12).forEach((s) => { const i = new Image(); i.src = s; });
        if (!alive) return;
        setReal(96); setStep(4);
        await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1200))]);
        if (!alive) return;
        setReal(100);
        await bar;
        if (!alive) return;
        setGranted(true); // « ACCÈS AUTORISÉ » se décode, puis l'obturateur se referme sur le pont
        // 18 déc. : le splash va au bout de son animation (et de sa musique) ; puis le bureau se monte sous son image finale, immobile,
        // et seulement alors le splash se dissout. Monter le bureau pendant l'animation la faisait sauter (et la coupait).
        // 29 déc. : pareil pour une scène de Bunny : elle va jusqu'au bout, le bureau se monte sous sa dernière image, puis elle se dissout
        // (le bureau s'ouvrait pendant qu'elle jouait encore, et elle disparaissait d'un coup)
        if (choisi) await new Promise((res) => { if (demFin.current) return res(); const f = () => { window.removeEventListener("nx-dem-fini", f); res(); }; window.addEventListener("nx-dem-fini", f); setTimeout(f, 11000); });
        if (osVite) await new Promise((res) => { if (window.__nxSplashFini) return res(); const f = () => { window.removeEventListener("nx-splash-anim-fin", f); res(); }; window.addEventListener("nx-splash-anim-fin", f); setTimeout(f, 5200); });
        if (!alive) return;
        setMonte(true); setDevoile(true); await new Promise((r) => setTimeout(r, 650));
        if (!alive) return;
        setTimeout(() => {
          if (!alive) return;
          setPhase("arrive");
          amb.current?.stop(2200);
          if (audio.current) fadeOut(audio.current, 2600, release); else release();
          setTimeout(() => alive && setPhase("ready"), 1500); // 18 déc. : fondu enchaîné, jamais de coupure sèche
        }, osVite || choisi ? 60 : 1300);
      } catch (err) {
        console.error("Atelier", err); // la vraie raison, pour la retrouver
        amb.current?.stop(600);
        if (alive) setPhase("error");
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line
  }, [ready, isAdmin]);

  useEffect(() => () => { amb.current?.stop(300); audio.current?.pause(); if (inMedia.current) exitMediaMode(); }, []); // eslint-disable-line
  useEffect(() => { configureSound({ zone: "atelier" }); document.documentElement.classList.add("in-atelier"); return () => { configureSound({ zone: "" }); document.documentElement.classList.remove("in-atelier"); }; }, []);
  useEffect(() => { if (audio.current && phase === "loading") audio.current.volume = muted ? 0 : musicVolume * 0.85; }, [muted, musicVolume, phase]);

  useEffect(() => {
    if (!dem) return undefined;
    const l = relierScene(() => demR.current, { reglage: () => regR.current, onFin: () => setDemDone(true) }); lienR.current = l; const t = setTimeout(() => setDemDone(true), 11000);
    return () => { l.arreter(); clearTimeout(t); };
  }, [dem]);
  const leave = () => nav("/");
  // 20 déc. (fluidité) : l'Atelier lui-même ne se redessine plus à chaque battement de l'entrée (progression, phase) : son élément est figé
  const navR = useRef(nav); navR.current = nav;
  const appEl = useMemo(() => <AtelierApp onLeave={() => navR.current("/")} />, []);
  // Passer le splash : dès que le code de l'Atelier est chargé (sinon dès qu'il l'est)
  // 19 déc. (Brichel : « je suis resté bloqué, et aucun moyen de passer ») : passer, c'est tout de suite ; le bureau finit de se charger dessous
  const skip = () => { if (!skipRef.current) lienR.current?.passer(0.7); skipRef.current = true; finishRef.current?.(); };
  // et jamais plus de 12 secondes sur l'entrée, quoi qu'il arrive (serveur lent, scène qui ne dit pas qu'elle a fini)
  // le filet : au bout de 12 s, un chargement bloqué est forcé. 20 déc. : il lisait la phase figée à l'ouverture (« loading »)
  // et rejouait la fin du splash par-dessus le bureau 12 s après chaque entrée ; il lit maintenant la phase du moment
  const phaseR = useRef(phase); phaseR.current = phase;
  useEffect(() => { const t = setTimeout(() => { if (phaseR.current === "loading") skip(); setDemDone(true); }, 13000); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="at-root" data-testid="atelier-page">
      {(phase !== "loading" || monte) && phase !== "error" && (
        <Suspense fallback={null}>{appEl}</Suspense>
      )}
      {dem && phase !== "ready" && <iframe ref={demR} onLoad={() => { try { window.__nxPreFin?.(); } catch (_) { /* rien */ } }} className={"at-dem" + (phase !== "loading" ? " out" : "")} title="Entrée dans l'Atelier" src={demSrc(dem, theme)} data-testid="atelier-dem" />}
      {/* 20 déc. (Brichel) : toucher ou cliquer n'importe où passe l'entrée, comme le bouton */}
      {dem && !demDone && phase === "loading" && <div className="at-dem-toucher" onPointerDown={(e) => { e.preventDefault(); setDemDone(true); skip(); }} aria-hidden="true" data-testid="atelier-dem-toucher" />}
      {dem && phase === "loading" && <button type="button" className="at-dem-passer" onClick={() => { setDemDone(true); skip(); }} data-testid="atelier-dem-passer">Passer ›</button>}
      {phase !== "ready" && !dem && (() => { if (VARIANTES.includes(reel) && phase !== "error") return <NexusLoaderVariante mode={reel} son={reelSon} leaving={phase === "arrive"} onSkip={phase === "loading" ? skip : undefined} />; const Splash = reel === "hangar" ? AtelierHangar : reel === "nexusos" && phase !== "error" ? NexusLoader : AtelierLoader; return <Splash progress={progress} label={STEPS[step]} steps={STEPS} step={step} granted={granted} error={phase === "error"} leaving={phase === "arrive"} onLeave={leave} onSkip={phase === "loading" ? skip : undefined} />; })()}
    </div>
  );
}
