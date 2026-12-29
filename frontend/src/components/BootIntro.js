import { useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import { holdAmbient } from "@/lib/ambient";
import { introVideoUrl } from "@/lib/api";
import { relierScene, urlDemarrage } from "@/lib/demarrage";

// L'ouverture de la Station : le splash choisi dans Paramètres › Apparence › Démarrage (ou tiré au hasard dans la sélection),
// sinon la vidéo d'intro. La scène joue dans un cadre plein écran ; c'est la Station qui joue le son, au moment que la scène demande.
// Le son ne peut partir qu'après un geste : à la première visite, un écran « Toucher pour entrer » vient d'abord, pour que le splash ne soit jamais muet.
// C'est le seul geste : la scène finie, la Station s'ouvre d'elle-même dans une sortie animée.
const sonPermis = () => { try { return !!(navigator.userActivation && navigator.userActivation.hasBeenActive); } catch (_) { return false; } };

export default function BootIntro({ dem, video = false, onDone }) {
  const { muted, uiVolume, primeAudio, theme } = useApp();
  const demR = useRef(null); const doneRef = useRef(false);
  const regR = useRef({}); regR.current = { muet: muted, vol: uiVolume };
  const [leaving, setLeaving] = useState(false);
  const [ready, setReady] = useState(false);
  const [porte, setPorte] = useState(() => !video && !muted && uiVolume > 0 && !sonPermis());

  // 20 déc. : l'intro est à l'écran : l'écran d'attente du HTML peut s'effacer (fondu enchaîné, jamais la Station entre les deux)
  useEffect(() => { const id = requestAnimationFrame(() => requestAnimationFrame(() => { try { window.__nxPreFin?.(); } catch (_) { /* rien */ } })); return () => cancelAnimationFrame(id); }, []);
  // 29 déc. (Brichel : « ça se finit sur une sorte de clignement ») : la Station se dessine d'abord SOUS la dernière image du splash, encore opaque ;
  // quand elle est calme, le splash se dissout, et rien d'autre ne bouge (avant : un éclat de lumière et un flou, pendant que la page se dessinait).
  const [dessous, setDessous] = useState(false); const lien = useRef(null);
  const finish = useCallback((vite) => {
    if (doneRef.current) return; doneRef.current = true;
    try { primeAudio(); } catch (_) { /* rien */ }
    if (vite === true) lien.current?.passer(0.7);
    setDessous(true); const t0 = performance.now(), max = vite === true ? 700 : 1400; let calme = 0, der = t0;
    const f = (n) => { calme = n - der < 40 ? calme + 1 : 0; der = n; if ((calme >= 8 && n - t0 > 160) || n - t0 > max) { setLeaving(true); setTimeout(onDone, 1000); } else requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }, [onDone, primeAudio]);
  const ouvrir = () => { try { primeAudio(); } catch (_) { /* rien */ } setPorte(false); };

  // Pendant l'ouverture, la Station dessous n'est plus peinte (elle se charge quand même) et ses sons se taisent
  useEffect(() => {
    const h = document.documentElement;
    if (dessous) h.removeAttribute("data-intro"); else h.setAttribute("data-intro", "");
    return () => h.removeAttribute("data-intro");
  }, [dessous]);
  useEffect(() => { holdAmbient(!leaving); return () => holdAmbient(false); }, [leaving]);

  useEffect(() => {
    if (video || porte) return undefined;
    lien.current = relierScene(() => demR.current, { reglage: () => regR.current, onFin: () => setReady(true) }); const l = lien.current, t = setTimeout(() => setReady(true), 11000);
    return () => { l.arreter(); clearTimeout(t); };
  }, [video, porte]);

  // un seul geste : à la fin de la scène, on entre tout seul (plus de bouton « Entrer » à chercher en bas)
  useEffect(() => { if (!ready) return undefined; const t = setTimeout(finish, 60); return () => clearTimeout(t); }, [ready, finish]);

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
      {!porte && <div className="boot-toucher" onPointerDown={(e) => { e.preventDefault(); finish(true); }} aria-hidden="true" data-testid="boot-toucher" />}
      {!porte && <button className="boot-passer" onClick={(e) => { e.stopPropagation(); finish(true); }} data-testid="boot-skip">Passer ›</button>}
    </div>
  );
}
