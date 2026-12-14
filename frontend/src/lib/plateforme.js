// Le compte connecté est-il l'administrateur de la plateforme (celui qui a créé l'Équipe) ? Rempli par AuthContext.
let p = false;
export const setPlateforme = (v) => { p = !!v; };
export const estPlateforme = () => p;
