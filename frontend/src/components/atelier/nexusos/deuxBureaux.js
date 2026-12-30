// Deux bureaux, un par sorte d'écran (30 déc. 2026, Brichel : « bien séparer la mise en page PC de celle du téléphone ; une seule page fixe sur PC »).
// S.pages est toujours le bureau de l'écran qu'on a sous les yeux ; l'autre attend dans S._l. Sur le serveur : pages (téléphone) et pagesPc.
// Un même widget posé sur les deux garde le même contenu (sa note, ses images) ; seules sa place, sa taille et sa forme sont propres à chacun.
const MISE = new Set(["s", "v", "px", "py", "c4x", "c4y", "c6x", "c6y", "ps", "po"]);
const copie = (x) => JSON.parse(JSON.stringify(x));
const neuf = (S, l) => { S.pages = [copie((l || []).flat())]; S._neuf = 1; };
export const brut = (S) => { if (!S._a) return S; const { _a, _l, _neuf, ...o } = S; if (_a === "pc") { o.pagesPc = S.pages; o.pages = _l; } else if (_l) o.pagesPc = _l; return o; };
export function activer(S, pc) {
  const a = pc ? "pc" : "tel"; if (S._a === a) return false;
  const la = S.pages, autre = S._a ? S._l : Array.isArray(S.pagesPc) && S.pagesPc.length ? S.pagesPc : null; delete S.pagesPc;
  if (!S._a && !pc) { S._l = autre; S._a = a; return true; }
  S._l = la; if (autre) S.pages = autre; else neuf(S, la); if (pc) S.pcMulti = false; S._a = a; return true;
}
export function accorder(S) {
  if (!S._l) return; const M = new Map(S.pages.flat().map((w) => [w.id, w]));
  S._l.flat().forEach((o) => { const w = M.get(o.id); if (!w || w.t !== o.t) return; Object.keys(o).forEach((k) => { if (!MISE.has(k) && !(k in w)) delete o[k]; }); Object.keys(w).forEach((k) => { if (!MISE.has(k)) o[k] = w[k]; }); });
}
// la première fois sur PC : ce qui tient à l'écran, en commençant par la première page ; le reste demeure sur le téléphone
export function premierePage(S, tient) { delete S._neuf; const L = S.pages.flat(), P = []; L.forEach((w) => { if (tient(P, w)) P.push(w); else { const n = { ...w }; delete n.px; delete n.py; if (tient(P, n)) P.push(n); } }); S.pages = [P]; }
