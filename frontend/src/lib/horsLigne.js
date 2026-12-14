// Hors ligne : ce qu'on enregistre sans connexion est gardé sur l'appareil (localStorage),
// puis envoyé tout seul dès que la connexion revient. Une seule copie par objet : la plus récente.
import { toast } from "sonner";

const K = "nx-att:";
const ENVOIS = {}; // préfixe → fonction qui envoie une copie gardée
let prevenu = false;

// l'erreur vient-elle du réseau (pas de réponse du serveur) ?
export const horsLigne = (e) => (typeof navigator !== "undefined" && navigator.onLine === false) || (!!e && !e.response && (e.code === "ERR_NETWORK" || e.message === "Network Error" || e.name === "TypeError"));

export function garderEnAttente(cle, v) {
  try { localStorage.setItem(K + cle, JSON.stringify({ t: Date.now(), v })); } catch (_) { return false; }
  if (!prevenu) { prevenu = true; try { toast("Pas de connexion : je garde ça sur ton appareil, et je l'envoie dès qu'elle revient.", { duration: 6000 }); } catch (_) { /* rien */ } }
  try { window.dispatchEvent(new Event("nx-attente")); } catch (_) { /* rien */ }
  return true;
}
export function retirerAttente(cle) { try { localStorage.removeItem(K + cle); } catch (_) { /* rien */ } }
export function enAttente(prefixe = "") {
  const out = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(K + prefixe)) { try { out.push([k.slice(K.length), JSON.parse(localStorage.getItem(k)).v]); } catch (_) { /* copie abîmée */ } } } } catch (_) { /* rien */ }
  return out;
}
export function quandRetour(prefixe, envoyer) { ENVOIS[prefixe] = envoyer; setTimeout(vider, 1500); }

let enCours = false;
export async function vider() {
  if (enCours || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
  enCours = true; let n = 0;
  for (const [cle, v] of enAttente()) {
    const p = Object.keys(ENVOIS).find((x) => cle.startsWith(x)); if (!p) continue;
    try { await ENVOIS[p](v); retirerAttente(cle); n++; } catch (e) { if (horsLigne(e)) break; /* refusé par le serveur : on garde la copie, sans boucler */ }
  }
  enCours = false; prevenu = false;
  if (n) { try { toast.success(n > 1 ? `Connexion revenue : ${n} enregistrements envoyés.` : "Connexion revenue : ton enregistrement est envoyé."); } catch (_) { /* rien */ } }
}
if (typeof window !== "undefined") { window.addEventListener("online", vider); setInterval(() => { if (enAttente().length) vider(); }, 30000); }
