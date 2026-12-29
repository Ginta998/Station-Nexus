// Pendant un splash, on n'entend que lui (29 déc. 2026, Brichel : « la musique se lance direct, du coup on n'a pas le son du splash »).
// Chaque splash prend le silence avec tenir(), et le rend avec la fonction reçue. La musique de la Station (AppContext) attend, puis entre en douceur.
let n = 0;
const dire = (on) => { try { window.dispatchEvent(new CustomEvent("nx-silence", { detail: { on } })); } catch (_) { /* rien */ } };
export const splashEnCours = () => n > 0;
// max : jamais plus longtemps que ça, si un splash ne dit pas qu'il a fini (0 : sans limite, l'écran « Toucher pour entrer » attend un geste)
export function tenir(max = 15000) {
  n += 1; if (n === 1) dire(true); let rendu = false, t = 0;
  const rendre = () => { if (rendu) return; rendu = true; clearTimeout(t); n -= 1; if (n === 0) dire(false); };
  if (max) t = setTimeout(rendre, max);
  return rendre;
}
// au tout premier affichage : la Station sait déjà qu'un splash arrive, avant même qu'il soit dessiné
let depart = null;
export const tenirDepart = (max) => { if (!depart) depart = tenir(max); };
export const rendreDepart = () => { const f = depart; depart = null; f?.(); };
