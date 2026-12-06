import { useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { holdAmbient } from "@/lib/ambient";
import { API } from "@/lib/api";

// Le Marketplace (en test) : une page à part entière (public/marketplace), visible seulement par l'admin pour l'instant.
// « Revenir dans ma Station » (ou entrer dans la Station Tengoku depuis le magasin) joue la matérialisation puis revient ici.
export default function Marketplace() {
  const nav = useNavigate();
  const { realAdmin, enterMediaMode, exitMediaMode } = useApp();
  useEffect(() => {
    if (!realAdmin) return undefined;
    enterMediaMode?.(); holdAmbient(true); document.body.classList.add("nx-shop-open");
    const onMsg = (e) => { if (e.origin !== window.location.origin) return; if (e?.data?.nx === "mkt-enter") nav("/"); };
    window.addEventListener("message", onMsg);
    return () => { exitMediaMode?.(); holdAmbient(false); document.body.classList.remove("nx-shop-open"); window.removeEventListener("message", onMsg); };
  }, [realAdmin]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!realAdmin) return <Navigate to="/" replace />;
  // Aperçu claude.ai : le magasin est publié à côté de la page (marketplace/index.html), dans le même artefact
  const preview = typeof window !== "undefined" && !!window.__NX_POSTER;
  window.__NX_API = API; // lu par le magasin (même origine) ; jamais passé dans l'URL
  const src = preview ? "marketplace/index.html" : `${process.env.PUBLIC_URL || ""}/marketplace/index.html`;
  return (
    <div className="nx-shop-page" data-testid="marketplace">
      <iframe title="Marketplace Station Nexus" src={src} allow="autoplay; fullscreen" />
    </div>
  );
}
