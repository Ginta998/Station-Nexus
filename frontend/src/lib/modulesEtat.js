// Les artefacts installés dans l'Atelier (at.config.modules), connus de l'Équipe pour proposer les quêtes d'Élise :
// pas installé → la quête où Élise le fabrique et Rei l'installe ; installé → la quête qui apprend à s'en servir.
let mods = null;
export const setModules = (l) => { mods = Array.isArray(l) ? (l.includes("pen") ? l : [...l, "pen"]) : null; }; // le Manuscrit est de base
export const modulesConnus = () => mods !== null;
export const aModule = (id) => !!(mods && mods.includes(id));
