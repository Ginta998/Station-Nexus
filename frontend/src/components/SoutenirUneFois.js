// Soutenir une fois : un montant, un mot, c'est tout. À côté de l'abonnement, jamais à sa place.
import { useState } from "react";
import { toast } from "sonner";
import { confirmCheckout } from "@/components/CheckoutConfirm";
import { startCheckout } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useApp } from "@/context/AppContext";
import "@/pages/travailler.css";

const M = [3, 5, 10, 20];
export default function SoutenirUneFois({ plan }) {
  const { user, openAuth } = useAuth(); const { isAdmin } = useApp(); const [m, setM] = useState(5); const [libre, setLibre] = useState(""); const [mot, setMot] = useState(""); const [att, setAtt] = useState(false);
  const s = plan?.soutien; if (!plan) return null;
  if (!s) return null; // un serveur pas encore à jour
  if (!s.voulu || !s.encaisse) return isAdmin || !plan.enabled ? <p className="mb-10" style={{ color: "var(--text-secondary)" }} data-testid="sf-ferme">{!isAdmin ? "Le soutien n'est pas encore ouvert sur cette Station." : !s.voulu ? "« Soutenir une fois » est fermé. Touche « Régler » en haut pour l'ouvrir." : "« Soutenir une fois » s'ouvrira dès que tu pourras recevoir l'argent. Touche « Régler » en haut."}</p> : null;
  const montant = libre ? Math.round(Number(libre.replace(",", "."))) : m;
  const aller = async () => {
    if (!(montant >= 1 && montant <= 500)) { toast.error("Choisis un montant entre 1 et 500 €"); return; }
    if (!user) { toast.info("Connecte-toi pour envoyer ton soutien."); openAuth(); return; }
    const consents = await confirmCheckout({ kind: "soutien", title: "Un soutien, une seule fois", price: montant }); if (!consents) return;
    setAtt(true); try { const r = await startCheckout({ kind: "soutien", montant, mot, consents }); window.location.href = r.checkout_url; } catch (e) { const d = e?.response?.data?.detail; toast.error(typeof d === "string" ? d : "Le paiement ne s'ouvre pas. Réessaie."); setAtt(false); }
  };
  return <section className="sf" data-testid="soutenir-une-fois"><h2>Soutenir une fois</h2><p>Un seul paiement, le montant que tu veux.</p>
    <div className="sf-m">{M.map((x) => <button type="button" key={x} aria-pressed={!libre && m === x} onClick={() => { setM(x); setLibre(""); }} data-testid={`sf-${x}`}>{x} €</button>)}</div>
    <div className="sf-b"><label>Un autre montant<input inputMode="numeric" value={libre} maxLength={3} onChange={(e) => setLibre(e.target.value.replace(/\D/g, ""))} data-testid="sf-libre" /></label>
      <label>Un mot pour l'artiste<input value={mot} maxLength={300} onChange={(e) => setMot(e.target.value)} data-testid="sf-mot" /></label>
      <button type="button" className="sf-go" disabled={att} onClick={aller} data-testid="sf-go">{att ? "Un instant…" : `Soutenir avec ${montant || 0} €`}</button></div></section>;
}
