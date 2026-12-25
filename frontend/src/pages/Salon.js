import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useCp, ouvrirDiscussion } from "@/components/compagnie/etat";
import "@/components/compagnie/liaison.css";

// Le chat (25 déc., Brichel : « les deux sont liés, il ne faut pas les séparer ») : le Salon et toutes ses conversations, au même endroit.
// Une adresse, rien de plus : l'écran est celui de la Discussion.
export default function Salon() {
  const { user, ready, openAuth } = useAuth(); const { ouvert } = useCp(); const nav = useNavigate(); const vu = useRef(false);
  useEffect(() => { if (user) ouvrirDiscussion({ plein: true }); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ouvert) vu.current = true; else if (vu.current) { const t = setTimeout(() => nav("/", { replace: true }), 120); return () => clearTimeout(t); } return undefined; }, [ouvert, nav]);
  if (user || !ready) return null;
  return <main className="sl-porte" data-testid="salon-porte"><h1>Le Salon</h1><p>On y parle entre membres et avec l'artiste. Il faut un compte, c'est gratuit.</p><button type="button" onClick={openAuth} data-testid="chat-login">Entrer</button><button type="button" className="b" onClick={() => nav("/")}>Retour à la Station</button></main>;
}
