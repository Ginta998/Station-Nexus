import { useEffect, useRef, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { holdAmbient } from "@/lib/ambient";
import { API, getSettings } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { demanderEntree } from "@/lib/entree";
import StationMenu from "@/components/StationMenu";

// Le Marketplace (en test) : une page à part entière (public/marketplace), visible seulement par l'admin pour l'instant.
// « Revenir dans ma Station » (ou entrer dans la Station Tengoku depuis le magasin) joue la matérialisation puis revient ici.
export default function Marketplace() {
  const nav = useNavigate();
  const { realAdmin, enterMediaMode, exitMediaMode } = useApp();
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const settingsRef = useRef(settings); settingsRef.current = settings;
  // le menu du Marketplace est celui de la Station (même tiroir, même côté) ; ses entrées viennent du magasin
  const frame = useRef(null); const [menu, setMenu] = useState(null);
  const toShop = (go) => { if (go === "@securite") return window.dispatchEvent(new Event("nx-securite")); try { frame.current?.contentWindow?.postMessage({ nx: "mkt-go", go }, window.location.origin); } catch (_) { /* rien */ } };
  useEffect(() => {
    if (!realAdmin) return undefined;
    enterMediaMode?.(); holdAmbient(true); document.body.classList.add("nx-shop-open");
    const onMsg = (e) => { if (e.origin !== window.location.origin) return; const d = e?.data || {};
      if (d.nx === "mkt-enter") demanderEntree(nav, settingsRef.current?.materialize || "futur", { title: settingsRef.current?.name || "", sub: "ENTRÉE DANS LA STATION" });
      if (d.nx === "mkt-menu") { const pal = d.pal && typeof d.pal === "object" ? d.pal : null; const items = Array.isArray(d.items) ? d.items.slice(0, 30).map((x) => ({ label: String(x.label || "").slice(0, 60), sub: String(x.sub || "").slice(0, 60), ic: String(x.ic || ""), go: String(x.go || "") })) : [];
        const sec = { label: "Ma page Sécurité", sub: "SAYURI · LE RAPPORT", ic: "securite", go: "@securite" };
        setMenu({ pal, items: [...items.slice(0, -1), sec, ...items.slice(-1)], profile: d.profile && typeof d.profile === "object" ? { name: String(d.profile.name || "").slice(0, 60), avatar: "", go: "profile" } : null }); setTimeout(() => window.dispatchEvent(new Event("nx-open-menu")), 30); }
      if (d.nx === "mkt-settings") nav("/parametres"); };
    window.addEventListener("message", onMsg);
    return () => { exitMediaMode?.(); holdAmbient(false); document.body.classList.remove("nx-shop-open"); window.removeEventListener("message", onMsg); };
  }, [realAdmin]); // eslint-disable-line react-hooks/exhaustive-deps
  // Hors de la Station, le tiroir n'a ni la matière ni les icônes du thème de la Station (Nexus OS) : on les met de côté, puis on les rend
  useEffect(() => {
    const A = ["data-tiroir", "data-tiroir-pos", "data-voile", "data-icones"]; const h = document.documentElement; const gard = {};
    const ote = () => A.forEach((a) => { if (h.hasAttribute(a)) { gard[a] = h.getAttribute(a); h.removeAttribute(a); } });
    ote(); const mo = new MutationObserver(ote); mo.observe(h, { attributes: true, attributeFilter: A });
    return () => { mo.disconnect(); Object.entries(gard).forEach(([a, v]) => { if (v) h.setAttribute(a, v); }); };
  }, []);
  if (!realAdmin) return <Navigate to="/" replace />;
  // Aperçu claude.ai : le magasin est publié à côté de la page (marketplace/index.html), dans le même artefact
  const preview = typeof window !== "undefined" && !!window.__NX_POSTER;
  window.__NX_API = API; // lu par le magasin (même origine) ; jamais passé dans l'URL
  const src = preview ? "marketplace/index.html" : `${process.env.PUBLIC_URL || ""}/marketplace/index.html`;
  return (
    <div className="nx-shop-page" data-testid="marketplace">
      <iframe ref={frame} title="Marketplace Station Nexus" src={src} allow="autoplay; fullscreen" />
      <StationMenu ext={{ items: menu?.items || [], profile: menu?.profile || null, pal: menu?.pal || null, onGo: toShop }} />
    </div>
  );
}
