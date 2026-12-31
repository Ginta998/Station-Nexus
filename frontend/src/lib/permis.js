// Ce que le public peut changer (30 déc. 2026, Brichel : « c'est à l'option de chaque artiste »). Rangé dans « demarrage », un champ libre du serveur.
// Sans réglage, le public peut tout ce qui est ici ; les démarrages et les splashs ne lui sont jamais proposés.
export const PERMIS = [["theme", "Le thème", "Il choisit parmi tes thèmes publics"], ["decor", "Le décor", "Il change l'arrière-plan du thème"], ["forme", "Cartes ou objets", "Dans « Voir tout », sa pile et la page d'une œuvre ; tes rangées ne changent pas"]];
export const permis = (s, k) => s?.demarrage?.["pub_" + k] !== "non";
