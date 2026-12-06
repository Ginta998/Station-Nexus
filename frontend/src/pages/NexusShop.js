import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { holdAmbient } from "@/lib/ambient";
import { useQueryClient } from "@tanstack/react-query";
import { atelierApi } from "@/lib/atelier";

// Le Nexus Shop : une page à part entière (public/nexus-shop), ouverte en plein écran depuis la Station.
// Il a sa propre musique, ses sons et son Bunny : la musique et l'ambiance de la Station se taisent pendant la visite.
// Les modules réels (le Carnet…) s'installent vraiment : le Shop demande, la Station enregistre dans la config de l'Atelier
// (modules installés, prix réglés par l'admin). Sans compte admin, le Shop reste une vitrine.
export default function NexusShop() {
  const nav = useNavigate(); const loc = useLocation();
  const { enterMediaMode, exitMediaMode } = useApp();
  const qc = useQueryClient();
  useEffect(() => {
    enterMediaMode?.(); holdAmbient(true); document.body.classList.add("nx-shop-open");
    let cfg = null; const fresh = []; // modules installés pendant la visite : Bunny les annonce au retour sur la Station
    const reply = (src) => src?.postMessage({ nx: "shop-state", admin: !!cfg, installed: cfg?.modules || [], prices: cfg?.shop_prices || {} }, window.location.origin);
    const save = async (src, patch) => {
      try { cfg = await atelierApi.setConfig(patch); qc.setQueryData(["atelier"], (d) => (d ? { ...d, config: cfg } : d)); } catch (_) { /* hors ligne ou pas admin : le Shop retrouve l'état réel */ }
      reply(src);
    };
    const onMsg = async (e) => {
      if (e.origin !== window.location.origin) return;
      const d = e?.data || {};
      if (d.nx === "shop-back") { if (loc.key && loc.key !== "default") nav(-1); else nav("/"); return; }
      if (d.nx === "shop-ready") { try { cfg = await atelierApi.config(); } catch (_) { cfg = null; } reply(e.source); return; }
      if (!cfg || typeof d.id !== "string" || !/^[a-z0-9-]{2,24}$/.test(d.id)) return;
      const mods = cfg.modules || [];
      if (d.nx === "shop-install" && !mods.includes(d.id)) { fresh.push(typeof d.n === "string" ? d.n.slice(0, 40) : d.id); save(e.source, { modules: [...mods, d.id] }); }
      if (d.nx === "shop-uninstall") save(e.source, { modules: mods.filter((m) => m !== d.id) });
      if (d.nx === "shop-price" && Number.isFinite(d.pr) && d.pr >= 0 && d.pr < 1000) save(e.source, { shop_prices: { ...(cfg.shop_prices || {}), [d.id]: Math.round(d.pr * 100) / 100 } });
    };
    window.addEventListener("message", onMsg);
    return () => {
      exitMediaMode?.(); holdAmbient(false); document.body.classList.remove("nx-shop-open"); window.removeEventListener("message", onMsg);
      if (fresh.length) {
        const names = fresh.join(", "); const one = fresh.length === 1;
        setTimeout(() => window.dispatchEvent(new CustomEvent("sx-cb-say", { detail: { text: `${names} ${one ? "est installé" : "sont installés"} dans ta Station ! Tu ${one ? "le" : "les"} retrouves dans ton Atelier.`, cta: { label: "Ouvrir mon Atelier", to: "/atelier" } } })), 900);
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const src = `${process.env.PUBLIC_URL || ""}/nexus-shop/index.html`;
  return (
    <div className="nx-shop-page" data-testid="nexus-shop">
      <iframe title="Nexus Shop" src={src} allow="autoplay; fullscreen" />
    </div>
  );
}
