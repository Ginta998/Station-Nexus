import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { IoArrowBack, IoClose } from "react-icons/io5";

// Pendant l'essai d'une nouveauté (Tour › Nouveautés) : un bouton pour y revenir tout de suite, sans rejouer l'entrée de la tour.
const lire = () => { try { return sessionStorage.getItem("nx-essai") || ""; } catch (_) { return ""; } };
export default function RetourEssai() {
  const { pathname } = useLocation(); const nav = useNavigate();
  const [nom, setNom] = useState(lire);
  useEffect(() => { setNom(lire()); }, [pathname]);
  useEffect(() => { const f = () => setNom(lire()); window.addEventListener("storage", f); const t = setInterval(f, 1500); return () => { window.removeEventListener("storage", f); clearInterval(t); }; }, []);
  if (!nom || pathname.startsWith("/tour")) return null;
  const fin = () => { try { sessionStorage.removeItem("nx-essai"); } catch (_) { /* rien */ } setNom(""); };
  const revenir = () => { try { sessionStorage.setItem("nx-tour-onglet", "nouveautes"); sessionStorage.setItem("nx-tour-direct", "1"); } catch (_) { /* rien */ } fin(); nav("/tour"); };
  return (
    <div className="retour-essai" role="region" aria-label="Essai en cours" data-testid="retour-essai">
      <button type="button" onClick={revenir} data-testid="retour-essai-btn"><IoArrowBack size={16} /><span>Revenir aux Nouveautés<small>Essai : {nom}</small></span></button>
      <button type="button" className="re-x" onClick={fin} aria-label="Masquer"><IoClose size={16} /></button>
    </div>
  );
}
