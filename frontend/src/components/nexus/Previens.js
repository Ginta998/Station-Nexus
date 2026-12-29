// « Préviens-moi » : le même geste sur l'accueil, le planning et dans le monde d'une œuvre (29 déc. 2026).
// Il vaut pour la prochaine sortie, puis s'arrête ; « Et la suite aussi » le prolonge. Une notification si l'appareil en reçoit, sinon un mail.
// Jamais de promesse en l'air : sans mail possible, on propose un compte ; sans notification ni mail, on le dit et rien n'est noté.
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoCheckmark, IoNotifications, IoNotificationsOutline } from "react-icons/io5";
import { mesWatch, unwatchCreation, watchCreation } from "@/lib/api";
import { enablePush, isSubscribed, pushSupported } from "@/lib/push";
import { useAuth } from "@/context/AuthContext";
import "./previens.css";

// sans compte, ce navigateur retient ce qu'il a demandé : { id: la date attendue, "" sans date, "suite" pour tout }
const CLE = "nx-previens-2"; const lus = () => { try { return JSON.parse(localStorage.getItem(CLE) || "{}") || {}; } catch (_) { return {}; } };
const noter = (id, v) => { try { localStorage.setItem(CLE, JSON.stringify({ ...lus(), [id]: v })); } catch (_) { /* rien */ } };
const attendu = (v) => v === "suite" || v === "" || (!!v && new Date(v) > new Date());
// les notifications de cet appareil, s'il en est capable. Un nouvel appareil ne reçoit que ce qui lui est adressé : jamais le Salon.
async function appareil() { try { if (!pushSupported()) return false; if (await isSubscribed()) return true; await enablePush(localStorage.getItem("sx_chat_notif") === "all" ? "all" : "dm"); return true; } catch (_) { return false; } }

export function usePrevenir(id, at = "") {
  const { user, openAuth } = useAuth() || {}; const qc = useQueryClient(); const [ici, setIci] = useState(() => lus()[id]); const [demande, setDemande] = useState(""), [att, setAtt] = useState(false);
  useEffect(() => { setIci(lus()[id]); setDemande(""); }, [id]);
  const { data } = useQuery({ queryKey: ["watch", user?.id || ""], queryFn: mesWatch, enabled: !!id && !!user, staleTime: 60e3 }); const fait = user ? !!data && id in data.suivies : attendu(ici), suite = user ? !!data?.suivies[id] : ici === "suite";
  const relire = () => qc.invalidateQueries({ queryKey: ["watch"] });
  const agir = async (g) => { if (att) return; setAtt(true); try { await g(); } catch (e) { const t = e?.response?.data?.detail; toast.error(typeof t === "string" ? t : "Ce n'est pas enregistré. Réessaie."); } setAtt(false); };
  const faire = (mail = "") => agir(async () => {
    if (fait) { if (!user) { toast("C'est déjà noté", { description: "Pour ne plus être prévenu, touche le lien en bas du mail." }); return; } await unwatchCreation(id); await relire(); toast("Tu ne seras plus prévenu"); return; }
    if (user) { const p = appareil(); await watchCreation(id); const [ok, w] = await Promise.all([p, mesWatch()]);
      if (!ok && !(w.mail && user.email)) { await unwatchCreation(id); toast("Cet appareil ne reçoit pas les notifications", { description: "Autorise-les dans ton navigateur, ou mets la date dans ton agenda. Sur iPhone, ajoute d'abord la Station à ton écran d'accueil." }); return; }
      await relire(); toast.success("Tu seras prévenu", { description: ok ? "Par une notification." : "Par mail." }); return; }
    if (!demande) { setDemande((await mesWatch()).mail === false ? "compte" : "mail"); return; } if (!mail) { setDemande(""); return; }
    if (!/^\S+@\S+\.\S+$/.test(mail.trim())) { toast.error("Écris ton adresse email"); return; }
    await watchCreation(id, mail.trim()); noter(id, at); setIci(at); setDemande(""); toast.success("Tu seras prévenu", { description: "Par mail." }); });
  // la suite : tous les chapitres et épisodes d'après
  const suivre = () => agir(async () => { if (!user) return; await watchCreation(id, "", !suite); await relire(); });
  return { fait, suite, att, demande, faire, suivre: user ? suivre : null, compte: () => openAuth?.("register") };
}

// court : la cloche seule, dans une liste. suite : l'œuvre peut avoir une suite (pas un évènement).
export default function Previens({ id, at = "", titre = "", className = "", court = false, suite = false }) { const p = usePrevenir(id, at); const [mail, setMail] = useState(""); if (!id) return null; const I = p.fait ? (court ? IoNotifications : IoCheckmark) : IoNotificationsOutline, mot = p.fait ? "Tu seras prévenu" : "Préviens-moi";
  return <div className={"prm" + (court ? " court" : "")} onClick={(e) => e.stopPropagation()}><button type="button" className={className} aria-pressed={p.fait} aria-expanded={!!p.demande} aria-label={court ? `${mot} : ${titre}` : undefined} disabled={p.att} onClick={() => p.faire()} data-testid="previens"><I size={21} aria-hidden="true" />{!court && mot}</button>
    {p.fait && suite && !court && p.suivre && <button type="button" className="prm-s" role="checkbox" aria-checked={p.suite} disabled={p.att} onClick={p.suivre} data-testid="previens-suite"><i aria-hidden="true">{p.suite && <IoCheckmark size={16} />}</i>Et la suite aussi</button>}
    {p.demande === "mail" && !p.fait && <form noValidate onSubmit={(e) => { e.preventDefault(); p.faire(mail || " "); }}><input type="email" autoFocus value={mail} maxLength={200} onChange={(e) => setMail(e.target.value)} placeholder="Ton adresse email" aria-label="Ton adresse email" data-testid="previens-mail" /><button type="submit" disabled={p.att} data-testid="previens-ok">Valider</button></form>}
    {p.demande === "compte" && !p.fait && <div className="prm-c"><p>Avec un compte, ton appareil te prévient.</p><button type="button" onClick={p.compte} data-testid="previens-compte">Créer un compte</button></div>}</div>; }
