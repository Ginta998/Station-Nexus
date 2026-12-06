import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";

// Bouton de test, visible seulement par l'admin : quitter sa Station pour le Marketplace (et y revenir depuis le magasin).
export default function QuitStation() {
  const { realAdmin, sfx } = useApp();
  const loc = useLocation(); const nav = useNavigate();
  if (!realAdmin) return null;
  if (/^\/(marketplace|shop|atelier)/.test(loc.pathname)) return null;
  return (
    <button type="button" className="nx-quit" onClick={() => { sfx?.("open"); nav("/marketplace"); }} data-testid="quit-station" aria-label="Quitter la Station pour le Marketplace (test, visible seulement par toi)">
      <span className="q-tag">TEST · TOI SEUL</span>
      <span className="q-t">Quitter la Station</span>
      <span className="q-s">→ Marketplace</span>
    </button>
  );
}
