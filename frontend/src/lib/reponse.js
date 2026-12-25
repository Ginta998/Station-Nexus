// 25 déc. (Brichel : « des fois j'appuie sur un bouton et rien ne se passe ») : un geste a toujours une réponse.
//  - ce que le geste demande tarde (serveur, page à charger) : une ligne avance en haut de l'écran ;
//  - ce qu'il demande échoue et que la page n'en dit rien : la Station le dit elle-même.
import { toast } from "sonner";
let geste = 0; // le dernier toucher, clic ou appui sur Entrée
const F = new Set(); let n = 0;
const dire = () => F.forEach((f) => f(n > 0));
export const surAttente = (f) => { F.add(f); return () => F.delete(f); };
export const attendre = () => { n += 1; dire(); let fait = false; return () => { if (fait) return; fait = true; n -= 1; dire(); }; };
// ce qui part tout seul (présence, relèves, comptages) : ni ligne, ni message
const SEUL = /\/(salle\/(attendre|envoyer|partir|ecran|fils|messages$)|chat\/wait|hit|garde\/|notifs|voyage-porte|voyage\/(porte|passeport|destinations|tampon)|equipe|site\/live|auth\/|presence|missions)/;
const erreurVisible = () => !!document.querySelector("[data-sonner-toast][data-type=error],[role=alert]:not(:empty)");
const mot = (e) => { const s = e?.response?.status, d = e?.response?.data?.detail;
  if (s === 413) return "Ce fichier est trop lourd pour la Station.";
  if (s === 429) return typeof d === "string" ? d : "Trop de demandes d'un coup. Attends une minute.";
  if (s && s < 500) return typeof d === "string" ? d : "La Station a refusé ce geste.";
  return navigator.onLine === false ? "Tu n'as plus de connexion. Réessaie dès qu'elle revient." : "La Station ne répond pas. Ton geste n'est pas passé : réessaie dans un instant."; };

export function brancherReponse(api) {
  if (typeof window === "undefined") return;
  const g = () => { geste = Date.now(); }; ["pointerup", "click"].forEach((t) => window.addEventListener(t, g, true)); window.addEventListener("keydown", (e) => { if (e.key === "Enter") g(); }, true);
  document.addEventListener("touchstart", () => {}, { passive: true }); // l'iPhone ne montre un bouton enfoncé qu'à cette condition
  // un formulaire envoyé vide : le champ s'ouvre et bouge, au lieu d'un bouton qui ne fait rien
  document.addEventListener("submit", (e) => { try { const L = [...e.target.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=hidden]),textarea")].filter((x) => x.offsetWidth); if (!L.length || L.some((x) => x.value.trim())) return;
    L[0].focus(); L[0].animate?.([{ transform: "none" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], { duration: 240 }); } catch (_) { /* rien */ } }, true);
  api.interceptors.request.use((c) => { if (Date.now() - geste < 700 && !SEUL.test(String(c.url || ""))) { c.nxGeste = true; c.nxFin = attendre(); } return c; });
  api.interceptors.response.use((r) => { r.config?.nxFin?.(); return r; }, (e) => {
    const c = e?.config || {}; c.nxFin?.();
    const s = e?.response?.status;
    if (c.nxGeste && !c.nxMuet && (c.method || "get").toLowerCase() !== "get" && e?.code !== "ERR_CANCELED" && s !== 401 && s !== 423 && !e?.response?.data?.quarantaine)
      setTimeout(() => { if (!erreurVisible()) toast.error(mot(e), { id: "nx-panne", duration: 6000 }); }, 450);
    return Promise.reject(e);
  });
}
