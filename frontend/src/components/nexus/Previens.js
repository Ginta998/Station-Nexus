// « Préviens-moi » : le même geste sur l'accueil, le planning et dans le monde d'une œuvre (29 déc. 2026).
// Il suit CETTE sortie et rien d'autre : une notification si l'appareil en reçoit, sinon un mail. Sans compte, on laisse son adresse.
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoCheckmark, IoNotificationsOutline } from "react-icons/io5";
import { getWatch, unwatchCreation, watchCreation } from "@/lib/api";
import { enablePush, getNotifPref, isSubscribed, pushSupported } from "@/lib/push";
import { useAuth } from "@/context/AuthContext";
import "./previens.css";

const CLE = "nx-previens"; const lus = () => { try { return JSON.parse(localStorage.getItem(CLE) || "[]"); } catch (_) { return []; } };
const noter = (id, oui) => { try { localStorage.setItem(CLE, JSON.stringify([...lus().filter((x) => x !== id), ...(oui ? [id] : [])].slice(-200))); } catch (_) { /* rien */ } };
// les notifications de cet appareil, s'il en est capable. Un nouvel appareil ne reçoit que ce qui lui est adressé : jamais le Salon.
async function appareil() { try { if (!pushSupported() || await isSubscribed()) return; await enablePush(localStorage.getItem("sx_chat_notif") === "all" ? getNotifPref() : "dm"); } catch (_) { /* il recevra un mail */ } }

export function usePrevenir(id) {
  const { user } = useAuth() || {}; const qc = useQueryClient(); const [ici, setIci] = useState(() => lus().includes(id)); const [demande, setDemande] = useState(false), [att, setAtt] = useState(false);
  useEffect(() => { setIci(lus().includes(id)); setDemande(false); }, [id]);
  const { data } = useQuery({ queryKey: ["watch", id], queryFn: () => getWatch(id), enabled: !!id && !!user }); const fait = user ? !!data?.watching : ici;
  const faire = async (mail = "") => { if (att) return; if (!user && !fait && !mail) { setDemande(!demande); return; } if (!user && !fait && !/^\S+@\S+\.\S+$/.test(mail.trim())) { toast.error("Écris ton adresse email"); return; } if (!user && fait) { toast("C'est déjà noté", { description: "Pour ne plus être prévenu, touche le lien en bas du mail." }); return; }
    setAtt(true); try { if (fait) { await unwatchCreation(id); toast("Tu ne seras plus prévenu"); } else { const p = user ? appareil() : null; await watchCreation(id, mail.trim()); if (!user) { noter(id, true); setIci(true); } await p; toast.success("Tu seras prévenu", { description: user ? "Pour cette sortie, et rien d'autre." : "Un mail t'attend pour cette sortie, et rien d'autre." }); } setDemande(false); await qc.invalidateQueries({ queryKey: ["watch", id] }); } catch (e) { const t = e?.response?.data?.detail; toast.error(typeof t === "string" ? t : "Ce n'est pas enregistré. Réessaie."); } setAtt(false); };
  return { fait, att, demande, faire };
}

export default function Previens({ id, className = "" }) { const p = usePrevenir(id); const [mail, setMail] = useState(""); if (!id) return null;
  return <div className="prm" onClick={(e) => e.stopPropagation()}><button type="button" className={className} aria-pressed={p.fait} aria-expanded={p.demande} disabled={p.att} onClick={() => p.faire()} data-testid="previens">{p.fait ? <IoCheckmark size={21} aria-hidden="true" /> : <IoNotificationsOutline size={21} aria-hidden="true" />}{p.fait ? "Tu seras prévenu" : "Préviens-moi"}</button>
    {p.demande && !p.fait && <form noValidate onSubmit={(e) => { e.preventDefault(); p.faire(mail || " "); }}><input type="email" autoFocus value={mail} maxLength={200} onChange={(e) => setMail(e.target.value)} placeholder="Ton adresse email" aria-label="Ton adresse email" data-testid="previens-mail" /><button type="submit" disabled={p.att} data-testid="previens-ok">Valider</button></form>}</div>; }
