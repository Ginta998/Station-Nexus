// Le bouton retour du téléphone, pour les pages posées par-dessus (discussion, livraison, livrer) : il ferme celle du dessus, une à la fois.
// Une seule pile, remise d'accord avec l'historique une fois que tout a bougé : fermer une page et en ouvrir une autre ne se marchent pas dessus.
import { useEffect, useRef } from "react";
const P = []; let entrees = 0, attendu = 0, t = 0;
const accorder = () => { clearTimeout(t); t = setTimeout(() => { const d = P.length - entrees; if (!d) return; entrees = P.length; if (d > 0) for (let i = 0; i < d; i++) window.history.pushState({ ...window.history.state, nxPose: 1 }, ""); else { attendu++; window.history.go(d); } }, 30); };
if (typeof window !== "undefined") {
  window.addEventListener("popstate", (e) => { if (attendu > 0) { attendu--; e.stopImmediatePropagation(); return; } if (!entrees || !P.length) return; e.stopImmediatePropagation(); entrees--; P[P.length - 1].f(); accorder(); }, true);
  window.addEventListener("keydown", (e) => { if (e.key !== "Escape" || !P.length || e.defaultPrevented || document.querySelector(".cp-loupe,.ld-wrap,[data-testid=lab-dialog]")) return; e.stopImmediatePropagation(); P[P.length - 1].f(); }, true);
}
export function useRetour(actif, f) { const r = useRef(f); r.current = f; useEffect(() => { if (!actif) return undefined; const x = { f: () => r.current() }; P.push(x); accorder(); return () => { P.splice(P.indexOf(x), 1); accorder(); }; }, [actif]); }
