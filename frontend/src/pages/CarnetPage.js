import { useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { carnetSrc } from "@/components/atelier/CarnetView";

// Un carnet publié, à feuilleter en plein écran. Le module ne reçoit du serveur que les pages publiques
// (et les pages « soutiens » si le visiteur soutient la Station) : rien d'autre ne quitte le serveur.
export default function CarnetPage() {
  const { id } = useParams(); const nav = useNavigate(); const loc = useLocation();
  const page = new URLSearchParams(loc.search).get("page");
  useEffect(() => {
    document.body.classList.add("nx-carnet-open");
    const onMsg = (e) => {
      if (e.origin !== window.location.origin) return;
      const d = e?.data || {};
      if (d.nx === "carnet-close") { if (loc.key && loc.key !== "default") nav(-1); else nav("/journal"); }
      if (d.nx === "carnet-nav" && typeof d.to === "string" && /^\/[a-z0-9/-]*$/i.test(d.to)) nav(d.to);
    };
    window.addEventListener("message", onMsg);
    return () => { document.body.classList.remove("nx-carnet-open"); window.removeEventListener("message", onMsg); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const safe = /^[A-Za-z0-9_-]{4,40}$/.test(id || "") ? id : "";
  return (
    <div className="nx-carnet-page" data-testid="carnet-lecteur">
      <iframe title="Carnet" src={carnetSrc("lecteur", `&id=${safe}${page && /^\d{1,4}$/.test(page) ? `&page=${page}` : ""}`)} allow="fullscreen" />
    </div>
  );
}
