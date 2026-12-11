import { useEffect, useRef } from "react";

/*
  Le fil d'Ariane des couches (la page d'une œuvre, ses chapitres, le Manuscrit, l'éditeur, une entrée du journal…).
  Chaque couche ouverte devient une étape de l'historique du navigateur : le geste « retour » du téléphone ferme
  seulement la couche du dessus, jamais toute la page. Une couche peut refuser (des changements pas enregistrés) :
  elle reste ouverte et pose sa question.
  On n'écrit rien dans l'adresse : on ajoute des étapes à la même page (le routeur ne voit pas de changement).
*/
const pile = []; // [{ id, fermer }]
let ignorer = 0; // les « retour » que nous faisons nous-mêmes en fermant depuis l'écran
let ecoute = false;

function surRetour() {
  if (ignorer > 0) { ignorer--; return; }
  const haut = pile[pile.length - 1];
  if (!haut) return;
  const ok = haut.fermer();
  if (ok === false) { // elle refuse (changements à garder ou jeter) : on remet l'étape
    try { window.history.pushState({ ...(window.history.state || {}), nxc: haut.id }, ""); } catch (_) { /* rien */ }
    return;
  }
  pile.pop();
}

// open : la couche est ouverte ; fermer() : la ferme (renvoie false pour refuser)
export function useCouche(open, fermer) {
  const f = useRef(fermer); f.current = fermer;
  useEffect(() => {
    if (!open || typeof window === "undefined") return undefined;
    if (!ecoute) { window.addEventListener("popstate", surRetour); ecoute = true; }
    const id = Math.random().toString(36).slice(2);
    const e = { id, fermer: () => f.current?.() };
    pile.push(e);
    try { window.history.pushState({ ...(window.history.state || {}), nxc: id }, ""); } catch (_) { /* rien */ }
    return () => {
      // fermée depuis l'écran (✕, Retour) : on retire son étape (et celles posées au-dessus, déjà fermées)
      const k = pile.indexOf(e);
      if (k === -1) return; // déjà retirée par le geste retour
      const n = pile.length - k;
      const retirees = pile.splice(k, n);
      // si on a quitté la page entre-temps (un lien, « Voir sur la Station »), on ne revient surtout pas en arrière
      if (window.history.state?.nxc !== retirees[retirees.length - 1].id) return;
      ignorer += n;
      try { window.history.go(-n); } catch (_) { ignorer -= n; }
    };
  }, [open]);
}
