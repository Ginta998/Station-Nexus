// Ta carte, dans Ma collection : on la touche, elle se retourne. Au dos : le prochain paiement, arrêter, ou reprendre.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cancelMembership, resumeMembership } from "@/lib/api";
import { jourDit, moisDit, prixDit } from "@/lib/soutien";
import { useApp } from "@/context/AppContext";
import { CarteMembre } from "@/components/CarteSoutien";
export default function MaCarte({ m, t, ...carte }) {
  const nav = useNavigate(); const qc = useQueryClient(); const { sfx } = useApp(); const [dos, setDos] = useState(false); const [sur, setSur] = useState(false); const [att, setAtt] = useState(false);
  const fin = jourDit(m.current_period_end); const tourne = (v) => { sfx("select"); setSur(false); setDos(v); };
  const fait = async (f, ok) => { setAtt(true); try { const r = await f(); await qc.invalidateQueries({ queryKey: ["library"] }); toast.success(ok(r)); setSur(false); } catch (e) { const d = e?.response?.data?.detail; toast.error(typeof d === "string" ? d : "Ça n'a pas marché. Rien n'a changé, réessaie."); } setAtt(false); };
  if (!m.active) return <CarteMembre {...carte} palier={t?.name} prix={t?.price_eur} couleur={t?.couleur} eteinte pied={`${moisDit(m.depuis)}${m.current_period_end ? ` à ${moisDit(m.current_period_end)}` : ""}`} onClick={() => nav("/soutien")} />;
  return <div className={"rtn" + (dos ? " dos" : "")} style={t?.couleur ? { "--brand": t.couleur } : undefined} data-testid="ma-carte"><div className="rtn-i">
    <CarteMembre {...carte} palier={t?.name} prix={t?.price_eur} couleur={t?.couleur} pied={m.arret ? (fin ? `Jusqu'au ${fin}` : "Arrêtée") : m.depuis ? `Depuis ${moisDit(m.depuis)}` : undefined} onClick={() => tourne(true)} />
    <div className="rtn-d" aria-hidden={!dos}>{sur ? <><p><b>Arrêter ton soutien ?</b>{fin ? `Ta carte marche jusqu'au ${fin}, puis plus aucun paiement.` : "Ta carte marche jusqu'à la fin du mois payé, puis plus aucun paiement."}</p><div className="rtn-b"><button className="p" onClick={() => setSur(false)}>Garder</button><button disabled={att} onClick={() => fait(cancelMembership, (r) => (r.mail ? "C'est arrêté. Un mail te le confirme." : "C'est arrêté."))} data-testid="carte-arreter-oui">{att ? "Un instant…" : "Arrêter"}</button></div></>
      : m.arret ? <><p><b>{fin ? `Jusqu'au ${fin}` : "C'est arrêté"}</b>Plus aucun paiement ensuite.</p><div className="rtn-b"><button className="p" disabled={att} onClick={() => fait(resumeMembership, () => "Ton soutien continue. Merci.")} data-testid="carte-reprendre">{att ? "Un instant…" : "Reprendre"}</button><button onClick={() => tourne(false)}>Retourner</button></div></>
      : <><p><b>{fin ? `Prochain paiement le ${fin}` : "Un paiement par mois"}</b>{t ? prixDit(t.price_eur) : ""}</p><div className="rtn-b"><button className="p" onClick={() => tourne(false)}>Retourner</button><button onClick={() => nav("/soutien")}>Changer</button><button onClick={() => { sfx("nav"); setSur(true); }} data-testid="carte-arreter">Arrêter</button></div></>}</div></div></div>;
}
