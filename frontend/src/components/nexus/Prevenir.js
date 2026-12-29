// Prévenir ses abonnés d'une sortie : oui ou non, et quand (29 déc. 2026, Brichel). Le même choix partout où une date se règle.
// quand : la date choisie ; jour : un évènement sans heure ; surprise : le public ne voit rien avant, seul le moment de la sortie a un sens.
import { useQuery } from "@tanstack/react-query";
import { IoCheckmark } from "react-icons/io5";
import { api } from "@/lib/api";
import "./prevenir.css";

const MOMENTS = [["semaine", "Une semaine avant", 7, "dans une semaine"], ["veille", "La veille", 1, "demain"], ["heure", "Une heure avant", 0, "dans une heure"], ["sortie", "À la sortie", 0, "maintenant"]];
const dire = (t) => `${t.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}, ${t.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", "\u00a0h\u00a0").replace(/\u00a000$/, "")}`;
// comme backend/rappels.py : sans heure, 18 h les jours d'avant et 9 h le jour même
const depart = (q, k, j, jour) => { const d = new Date(q); if (jour) { d.setDate(d.getDate() - j); d.setHours(k === "sortie" ? 9 : 18, 0, 0, 0); return d; } return new Date(+d - j * 864e5 - (k === "heure" ? 36e5 : 0)); };
export const DEFAUT = ["veille", "sortie"];
// ce qui part vraiment : un moment passé, ou qui n'a pas de sens ici, n'est jamais envoyé au serveur
export const utiles = (rap, quand, jour, surprise) => MOMENTS.filter(([k, , j]) => rap.includes(k) && (!surprise || k === "sortie") && !(jour && k === "heure") && depart(quand, k, j, jour) > new Date()).map(([k]) => k);

export default function Prevenir({ rap, setRap, quand, jour = false, surprise = false, nom, mot, cid = "", aGarder = false }) {
  const { data } = useQuery({ queryKey: ["admin-abonnes", cid], queryFn: () => api.get("/admin/abonnes", { params: cid ? { cid } : {} }).then((r) => r.data), staleTime: 60e3, retry: 1 }); const n = data?.n;
  const M = MOMENTS.filter(([k]) => (!surprise || k === "sortie") && !(jour && k === "heure")).map(([k, t, j, dit]) => { const d = depart(quand, k, j, jour); return { k, t, d, tard: !(d > new Date()), dit: k === "sortie" && jour ? "aujourd'hui" : dit }; });
  const oui = rap.length > 0, premier = M.find((x) => !x.tard && rap.includes(x.k));
  return <fieldset className="prv" data-testid="rgs-rappel"><legend>Prévenir tes abonnés</legend>
    <div className="prv-d">{[[true, "Oui"], [false, "Non"]].map(([v, t]) => <button type="button" key={t} aria-pressed={oui === v} onClick={() => setRap(v ? DEFAUT : [])} data-testid={v ? "rappel-oui" : "rappel-non"}>{t}</button>)}</div>
    {oui && aGarder && <p>Pas encore activé pour cette sortie. Touche « Garder » pour l'activer.</p>}
    {oui && <><div className="prv-m">{M.map(({ k, t, d, tard }) => { const ici = !tard && rap.includes(k); return <button type="button" key={k} role="checkbox" aria-checked={ici} disabled={tard} onClick={() => setRap(ici ? rap.filter((z) => z !== k) : [...rap, k])} data-testid={`rappel-${k}`}><i aria-hidden="true">{ici && <IoCheckmark size={18} />}</i><span><b>{t}</b><small>{Number.isNaN(+d) ? "" : tard ? "C'est déjà passé" : dire(d)}</small></span></button>; })}</div>
      {premier && <div className="prv-n" data-testid="rappel-apercu"><small>Ce qu'ils reçoivent</small><b>{`${nom || "Ta sortie"}, c'est ${premier.dit}`}</b><span>{mot || "Rendez-vous sur la Station."}</span></div>}
      {n >= 0 && <p>{n === 0 ? "Pour l'instant, personne n'a demandé à être prévenu. Tes visiteurs le font avec « Préviens-moi »." : n === 1 ? "Une personne sera prévenue." : `${n} personnes seront prévenues.`}</p>}</>}</fieldset>;
}
