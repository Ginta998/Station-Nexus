// Une page ouverte par-dessus retient le défilement de celle du dessous. Chacune retenait l'ancienne valeur et la remettait : deux pages qui se
// croisent pouvaient laisser l'accueil bloqué pour de bon (1er janv. 2027, Brichel). Ici on compte : la dernière qui se ferme rend toujours la main.
let n = 0;
const pose = () => { document.documentElement.style.overflow = n > 0 ? "hidden" : ""; };
export function retenir() { n++; pose(); let fait = false; return () => { if (fait) return; fait = true; n = Math.max(0, n - 1); pose(); }; }
// l'accueil qui arrive n'a rien au-dessus de lui : il repart toujours libre
export const liberer = () => { n = 0; pose(); document.body.style.overflow = ""; };
