import { useEffect, useRef, useState } from "react";
import "@/lib/api"; // pose window.__NX_API, que le module lit
import { useNavigate } from "react-router-dom";

// Le module Carnet (installé depuis le Nexus Shop) : une page de l'Atelier comme les autres.
// L'en-tête est celui de l'Atelier ; l'étagère vient du module, qui lit le thème, le pack d'icônes et l'adresse du serveur
// dans la Station. Quand on dessine ou qu'on lit, le module demande le plein écran (comme le lecteur de l'Arcade).
export const carnetSrc = (mode, extra = "") => `${process.env.PUBLIC_URL || ""}/modules/carnet/index.html?mode=${mode}${extra}`;

export default function CarnetView() {
  const ref = useRef(null); const [full, setFull] = useState(false); const nav = useNavigate();
  useEffect(() => {
    const on = (e) => { if (e.origin !== window.location.origin || e.source !== ref.current?.contentWindow) return; if (e.data?.nx === "carnet-full") setFull(!!e.data.on);
      // « Où il vit » : la page publique du carnet sur la Station
      if (e.data?.nx === "carnet-nav" && typeof e.data.to === "string" && /^\/carnet\/[\w-]{1,60}$/.test(e.data.to)) nav(e.data.to); };
    window.addEventListener("message", on); return () => window.removeEventListener("message", on);
  }, []);
  useEffect(() => { document.body.classList.toggle("at-carnet-full", full); return () => document.body.classList.remove("at-carnet-full"); }, [full]);
  return (
    <section className="at-view at-carnet" data-testid="atelier-carnet">
      <header className="at-head"><p className="at-eyebrow mono">// DESSINER · ÉCRIRE · PUBLIER</p><h1>Carnets</h1><p className="at-sub">Fais défiler tes carnets, touche celui du milieu pour l'ouvrir. Tes pages restent privées tant que tu ne les publies pas.</p></header>
      <div className={"at-carnet-frame" + (full ? " full" : "")}>
        <iframe ref={ref} title="Carnets" src={carnetSrc("atelier")} allow="fullscreen" />
      </div>
    </section>
  );
}
