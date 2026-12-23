// 23 déc. (Brichel) : « À prendre dans le Nexus Shop » mène droit à la fiche de l'artefact, pas à l'accueil du Shop.
// Shop fermé : il s'ouvre sur la fiche (nx-shop-vue, lu par pages/NexusShop). Shop déjà ouvert : on l'y amène.
export function ouvrirFicheShop(mod, nav) {
  const id = /^[a-z0-9-]{2,24}$/.test(mod || "") ? mod : "";
  if (id) {
    const fr = document.querySelector("[data-testid=nexus-shop] iframe"); let fait = false;
    try { if (fr && typeof fr.contentWindow.openSheet === "function") { fr.contentWindow.openSheet(id); fait = true; } } catch (_) { /* pas prêt */ }
    if (!fait) try { sessionStorage.setItem("nx-shop-vue", "fiche-" + id); } catch (_) { /* rien : le Shop s'ouvre sur son accueil */ }
  }
  if (window.__nxos) window.__nxos.ouvrirApp("@shop"); else nav?.("/shop");
}

// Au téléphone, aller au Shop ferme le journal : l'entrée en cours attend ici (une demi-heure) et se rouvre au retour.
let attente = null;
const valable = () => (attente && Date.now() - attente.t < 1800000 ? attente : null);
export const garderAttente = (id, f) => { attente = { id: id || "", f, t: Date.now() }; };
export const attenteDe = (id) => { const A = valable(); return A && A.id === (id || "") ? A.f : null; };
export const attenteId = () => { const A = valable(); return A ? A.id : null; };
export const oublierAttente = () => { attente = null; };
