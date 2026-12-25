// La Station de cette page, lue dans l'adresse : stationexus.store/ada → « ada » (comme les pages des studios sur Steam).
// La racine reste la première Station. Les mots pris par l'app (ses pages) ne sont jamais des Stations : même liste que
// RESERVES dans backend/tenancy.py, qui interdit ces noms à la création.
const RESERVES = new Set([
  "a-propos", "atelier", "beta", "carnet", "contact", "d", "essai", "etagere", "journal", "legal", "marketplace", "membres",
  "nouveautes", "oeuvre", "parametres", "partage", "partager", "payment", "planning", "resiliation", "retractation", "revenus",
  "salon", "shop", "soutien", "services", "travailler", "demande", "bibliotheque", "tour", "univers", "voyage", "api", "static", "portraits", "favicons", "modules", "equipe",
  "nexus-shop", "alexandrie", "cosmic-bunny", "admin", "aide", "connexion", "inscription", "compte", "www", "app", "s",
]);
const SLUG = /^[a-z0-9][a-z0-9-]{1,39}$/;
export const ICI = (() => {
  if (typeof window === "undefined") return "";
  const p = (window.location.pathname.split("/")[1] || "").toLowerCase();
  return SLUG.test(p) && !RESERVES.has(p) ? p : "";
})();
// le préfixe des liens internes (le routeur l'ajoute tout seul) et l'adresse complète d'une page de cette Station
export const BASE = ICI ? `/${ICI}` : "";
export const urlIci = (chemin = "") => `${typeof window !== "undefined" ? window.location.origin : ""}${BASE}${chemin}`;
