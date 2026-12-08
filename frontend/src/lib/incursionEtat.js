// L'incursion en cours (s'il y en a une), partagée entre le coin de l'Effaceur et les bulles de l'Équipe :
// quand un Effaceur est là et qu'on parle à l'une d'elles, il entre dans sa bulle.
let actif = null; // { id, ennemi, stade, n }
export const incursionActive = () => actif;
export function setIncursion(x) { actif = x; try { window.dispatchEvent(new Event("nx-incursion-etat")); } catch (_) { /* rien */ } }
// les essais depuis la tour de contrôle (onglet Nouveautés)
const ss = (k) => { try { return sessionStorage.getItem(k) || ""; } catch (_) { return ""; } };
export const modeEssai = () => ss("nx-inc-test") === "1";
export const essaiRapide = () => ss("nx-inc-vite") === "1";
