import { mem, memSave } from "@/components/equipe/memoire";
import { useEffect, useRef, useState } from "react";
import "@/lib/api"; // pose window.__NX_API, que le module lit
import { useNavigate } from "react-router-dom";

// Le module Carnet (installé depuis le Nexus Shop) : une page de l'Atelier comme les autres.
// L'en-tête est celui de l'Atelier ; l'étagère vient du module, qui lit le thème, le pack d'icônes et l'adresse du serveur
// dans la Station. Quand on dessine ou qu'on lit, le module demande le plein écran (comme le lecteur de l'Arcade).
export const carnetSrc = (mode, extra = "") => `${process.env.PUBLIC_URL || ""}/modules/carnet/index.html?mode=${mode}${extra}`;

// ce que la personne a fait dans ses carnets (pour les quêtes-tutoriels d'Élise et de Rei) : mémoire de l'Équipe, clé « art »
function carnetFait(k) { const m = mem(); m.art = { ...(m.art || {}), carnet: { ...((m.art || {}).carnet || {}), [k]: ((((m.art || {}).carnet || {})[k]) || 0) + 1 } }; memSave(m); try { window.dispatchEvent(new Event("nx-eq-quest")); } catch (_) { /* rien */ } }

export default function CarnetView() {
  const ref = useRef(null); const [full, setFull] = useState(false); const nav = useNavigate();
  useEffect(() => {
    const on = (e) => { if (e.origin !== window.location.origin || e.source !== ref.current?.contentWindow) return; if (e.data?.nx === "carnet-full") setFull(!!e.data.on);
      // « Où il vit » : la page publique du carnet sur la Station
      // ce qu'on fait dans le carnet compte : les quêtes d'Élise (le tutoriel) et les incursions (un brouillon, une page de journal)
      if (e.data?.nx === "carnet-geste" && typeof e.data.path === "string") {
        const path = e.data.path; const k = /^\/atelier-carnets\//.test(path) ? "carnet" : /^\/atelier-carnet-pages\//.test(path) ? "page" : /^\/journal/.test(path) ? "publie" : "";
        if (k) { carnetFait(k); window.dispatchEvent(new CustomEvent("nx-geste", { detail: { g: k === "publie" ? ["porte", "brouillon"] : ["brouillon"] } })); }
      }
      if (e.data?.nx === "carnet-nav" && typeof e.data.to === "string" && /^\/carnet\/[\w-]{1,60}$/.test(e.data.to)) nav(e.data.to); };
    window.addEventListener("message", on); return () => window.removeEventListener("message", on);
  }, []);
  useEffect(() => { document.body.classList.toggle("at-carnet-full", full); return () => document.body.classList.remove("at-carnet-full"); }, [full]);
  // la table des carnets prend toute la hauteur sous la barre de l'Atelier : un seul défilement, celui de la page
  const box = useRef(null);
  useEffect(() => {
    const fit = () => { const el = box.current; if (!el || full) return; const top = el.getBoundingClientRect().top + window.scrollY; el.style.height = Math.max(420, window.innerHeight - Math.max(0, top - window.scrollY) - (window.innerWidth > 760 ? 12 : 0)) + "px"; };
    fit(); const t = setTimeout(fit, 300); window.addEventListener("resize", fit); return () => { clearTimeout(t); window.removeEventListener("resize", fit); };
  }, [full]);
  return (
    <section className="at-view at-carnet" data-testid="atelier-carnet">
      <div ref={box} className={"at-carnet-frame" + (full ? " full" : "")}>
        <iframe ref={ref} title="Carnets" src={carnetSrc("atelier")} allow="fullscreen" />
      </div>
    </section>
  );
}
