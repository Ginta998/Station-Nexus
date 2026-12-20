import { useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import { playSon } from "@/lib/sound";
import { holdAmbient } from "@/lib/ambient";
import { introVideoUrl } from "@/lib/api";
import { urlDemarrage } from "@/lib/demarrage";

// L'ouverture de la Station : le splash choisi dans Paramètres › Apparence › Démarrage (ou tiré au hasard dans la sélection),
// sinon la vidéo d'intro. La scène joue dans un cadre plein écran ; c'est la Station qui joue le son, au moment que la scène demande.
// Le son ne peut partir qu'après un geste : à la première visite, un écran « Toucher pour entrer » vient d'abord, pour que le splash ne soit jamais muet.
// C'est le seul geste : la scène finie, la Station s'ouvre d'elle-même dans une sortie animée.
const sonPermis = () => { try { return !!(navigator.userActivation && navigator.userActivation.hasBeenActive); } catch (_) { return false; } };

export default function BootIntro({ dem, video = false, onDone }) {
  const { muted, uiVolume, primeAudio, theme } = useApp();
  const demR = useRef(null); const doneRef = useRef(false);
  const [leaving, setLeaving] = useState(false);
  const [ready, setReady] = useState(false);
  const [porte, setPorte] = useState(() => !video && !muted && uiVolume > 0 && !sonPermis());

  // 20 déc. : l'intro est à l'écran : l'écran d'attente du HTML peut s'effacer (fondu enchaîné, jamais la Station entre les deux)
  useEffect(() => { const id = requestAnimationFrame(() => requestAnimationFrame(() => { try { window.__nxPreFin?.(); } catch (_) { /* rien */ } })); return () => cancelAnimationFrame(id); }, []);
  const finish = useCallback(() => {
    if (doneRef.current) return; doneRef.current = true;
    try { primeAudio(); } catch (_) { /* rien */ }
    setLeaving(true); setTimeout(onDone, 900);
  }, [onDone, primeAudio]);
  const ouvrir = () => { try { primeAudio(); } catch (_) { /* rien */ } setPorte(false); };

  // Pendant l'ouverture, la Station dessous n'est plus peinte (elle se charge quand même) et ses sons se taisent
  useEffect(() => {
    const h = document.documentElement;
    if (leaving) { h.removeAttribute("data-intro"); holdAmbient(false); } else { h.setAttribute("data-intro", ""); holdAmbient(true); }
    return () => { h.removeAttribute("data-intro"); holdAmbient(false); };
  }, [leaving]);

  useEffect(() => {
    if (video || porte) return undefined;
    const h = (e) => { if (e.source !== demR.current?.contentWindow || e.origin !== window.location.origin) return; const d = e.data || {};
      if (d.nx === "demarrage-son" && !muted && uiVolume > 0 && /^[sc]\d{2,3}$/.test(d.id || "")) { try { playSon(d.id, { gain: Math.min(1, uiVolume / 0.7) }); } catch (_) { /* rien */ } }
      if (d.nx === "demarrage-fini") setReady(true); };
    window.addEventListener("message", h); const t = setTimeout(() => setReady(true), 9000);
    return () => { window.removeEventListener("message", h); clearTimeout(t); };
  }, [video, porte, muted, uiVolume]);

  // un seul geste : à la fin de la scène, on entre tout seul (plus de bouton « Entrer » à chercher en bas)
  useEffect(() => { if (!ready) return undefined; const t = setTimeout(finish, 250); return () => clearTimeout(t); }, [ready, finish]);

  return (
    <div className={`intro-root ${leaving ? "intro-out" : ""}`} data-testid="boot-intro">
      {porte ? (
        <button className="boot-porte" onClick={ouvrir} data-testid="boot-porte"><span className="boot-porte-k">// Station Nexus</span><b>Toucher pour entrer</b></button>
      ) : video ? (
        <video src={introVideoUrl()} autoPlay playsInline muted={muted} onEnded={() => setReady(true)} onError={() => setReady(true)} className="w-full h-full object-cover" data-testid="boot-video" />
      ) : (
        <iframe ref={demR} className="boot-dem" title="Démarrage" src={urlDemarrage({ jouer: dem.tile, son: dem.son, sonparent: "1" }, theme)} data-testid="boot-dem" />
      )}
      {/* 20 déc. (Brichel) : toucher ou cliquer n'importe où passe le démarrage (la scène est une page intégrée : sans cette couche, le geste s'y perdait) */}
      {!porte && <div className="boot-toucher" onPointerDown={(e) => { e.preventDefault(); finish(); }} aria-hidden="true" data-testid="boot-toucher" />}
      {!porte && <button className="boot-passer" onClick={(e) => { e.stopPropagation(); finish(); }} data-testid="boot-skip">Passer ›</button>}
    </div>
  );
}
