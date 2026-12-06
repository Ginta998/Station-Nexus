import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { holdAmbient } from "@/lib/ambient";

// Le Nexus Shop : une page à part entière (public/nexus-shop), ouverte en plein écran depuis la Station.
// Il a sa propre musique, ses sons et son Bunny : la musique et l'ambiance de la Station se taisent pendant la visite.
export default function NexusShop() {
  const nav = useNavigate(); const loc = useLocation();
  const { enterMediaMode, exitMediaMode } = useApp();
  useEffect(() => {
    enterMediaMode?.(); holdAmbient(true); document.body.classList.add("nx-shop-open");
    const onMsg = (e) => { if (e?.data?.nx === "shop-back") { if (loc.key && loc.key !== "default") nav(-1); else nav("/"); } };
    window.addEventListener("message", onMsg);
    return () => { exitMediaMode?.(); holdAmbient(false); document.body.classList.remove("nx-shop-open"); window.removeEventListener("message", onMsg); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const src = `${process.env.PUBLIC_URL || ""}/nexus-shop/index.html`;
  return (
    <div className="nx-shop-page" data-testid="nexus-shop">
      <iframe title="Nexus Shop" src={src} allow="autoplay; fullscreen" />
    </div>
  );
}
