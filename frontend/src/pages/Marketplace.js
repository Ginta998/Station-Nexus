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
  // Aperçu claude.ai (un seul fichier) : le magasin est un fichier à part, on ouvre sa démo au lieu d'un écran noir
  if (typeof window !== "undefined" && window.__NX_POSTER) return (
    <div className="nx-shop-page nx-mkt-prev" data-testid="marketplace">
      <div className="mp-box"><span className="mono">MARKETPLACE · EN TEST</span><b>Le magasin s'ouvre à part dans l'aperçu</b>
        <p>Sur le site, il s'affiche ici en plein écran. Dans l'aperçu, ouvre sa démo :</p>
        <a className="mp-go" href="https://claude.ai/artifact/EvZtqFvzabMZqkLY25qUgR" target="_blank" rel="noreferrer">Ouvrir le Marketplace →</a>
        <button type="button" onClick={() => nav("/")}>↩ Revenir dans ma Station</button></div>
    </div>
  );
  window.__NX_API = API; // lu par le magasin (même origine) ; jamais passé dans l'URL
  const src = `${process.env.PUBLIC_URL || ""}/marketplace/index.html`;
  return (
    <div className="nx-shop-page" data-testid="marketplace">
      <iframe title="Marketplace Station Nexus" src={src} allow="autoplay; fullscreen" />
    </div>
  );
}
