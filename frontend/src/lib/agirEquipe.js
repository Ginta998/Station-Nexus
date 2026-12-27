// Ce que l'Équipe fait à ta place quand tu réponds « Emmène-moi » (data/equipe/agir.js). Rend true si l'acte est pris en charge.
// Dans l'Atelier, l'endroit s'ouvre sur place. Depuis la Station, l'Atelier s'ouvre droit dessus.
import { ouvrirFicheShop } from "@/lib/shopFiche";
import { adapt } from "@/components/equipe/memoire";
import { dernierDefi } from "@/data/equipe/defis";
import { ouvrirDiscussion } from "@/components/compagnie/etat";
export function agirEquipe(a, nav) {
  const u = String(a || ""); const la = !!window.__nxos;
  if (u === "probleme") { window.dispatchEvent(new Event("nx-probleme")); return true; }
  if (u === "securite" || u === "securite:defenses") { window.dispatchEvent(new CustomEvent("nx-securite", { detail: u.split(":")[1] || "" })); return true; }
  if (u === "une" && nav) { try { sessionStorage.setItem("nx-une", "1"); } catch (_) { /* il touchera « Régler la une » */ } nav("/"); window.dispatchEvent(new Event("nx-une")); return true; }
  if (u.startsWith("param:") && nav) { try { sessionStorage.setItem("nx_set_tab", u.slice(6)); } catch (_) { /* l'onglet par défaut */ } nav("/parametres"); return true; }
  if (u === "messages") { ouvrirDiscussion({ plein: true }); return true; }
  if (u.startsWith("feuille:")) { const [, m, min] = u.split(":"); window.dispatchEvent(new CustomEvent("nx-feuille", { detail: m === "defi" ? { idee: adapt(dernierDefi(), "rei") } : { mode: m, min: +min || 0 } })); return true; }
  if (u.startsWith("fiche:")) { ouvrirFicheShop(u.slice(6), nav); return true; }
  if (/^(os|app|oeuvre):/.test(u)) { if (la) window.dispatchEvent(new CustomEvent("nx-os-faire", { detail: u })); else { try { sessionStorage.setItem("nx-os-faire", u); } catch (_) { /* l'Atelier s'ouvre sur son bureau */ } nav?.("/atelier"); } return true; }
  return false;
}
