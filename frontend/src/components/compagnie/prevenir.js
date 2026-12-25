// Comment la personne reçoit. Elle a un compte (une Station, ou membre) : elle est prévenue toute seule, sur son téléphone et par mail.
// Elle est venue par un lien, sans compte : rien ne peut la prévenir, alors l'artiste lui envoie son lien (25 déc., Brichel : « comment il le reçoit ? »).
import { toast } from "sonner";
import { urlIci } from "@/lib/station";
import { copierTexte } from "@/lib/copier";
import { cp, listeGens } from "./etat";

export const court = (n) => String(n || "").trim().split(/\s+/)[0];
export async function prevenir(x) {
  const n = court(x.nom), url = urlIci(x.f.lien), text = x.f.ouvert ? "Je t'ai envoyé quelque chose. Ouvre ici :" : "On se parle ici, sans compte à créer. Garde ce lien :";
  if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e?.name === "AbortError") return; } }
  copierTexte(`${text}\n${url}`).then(() => toast.success(`Copié : colle-le dans un message à ${n}`)).catch(() => toast.error("Le lien n'a pas pu être copié"));
}
export function envoye(titre, qui) {
  const x = listeGens(cp.lire()).find((y) => y.l.v.id === qui.v.id && y.f.fil === (qui.fil || y.f.fil) && !y.tous);
  if (x?.f.lien && !x.f.la) toast.success(`« ${titre} » est envoyé`, { description: `${court(x.nom)} le voit en ouvrant ton lien.`, duration: 12000, action: { label: `Prévenir ${court(x.nom)}`, onClick: () => prevenir(x) } });
  else toast.success(`« ${titre} » est envoyé`);
}
