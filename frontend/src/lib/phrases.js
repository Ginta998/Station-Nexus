// Couper un texte à la fin d'une phrase, jamais au milieu (28 déc. 2026, Brichel : « ces trois petits points et rien après »).
// « J. R. R. Tolkien » ou « M. Dupont » ne finissent pas une phrase : il faut au moins trois lettres avant le point.
export function phrases(t) {
  const s = String(t || "").trim(), out = []; let d = 0;
  for (let i = 0; i < s.length; i++) {
    if (!".!?…".includes(s[i])) { if (s[i] === "\n" && s.slice(d, i).trim()) { out.push(s.slice(d, i + 1)); d = i + 1; } continue; }
    let f = i + 1; while (f < s.length && ".!?…»\"”)]".includes(s[f])) f++; if (/^[\s\u00a0\u202f]»/.test(s.slice(f, f + 2))) f += 2;
    const mot = (s.slice(d, i).match(/[\p{L}\p{N}]+[»"”)\s\u00a0\u202f]*$/u) || [""])[0].trim();
    if (f >= s.length || (/\s/.test(s[f]) && (s[i] !== "." || mot.length > 2) && /^[\s«“"(—–-]*[\p{Lu}\p{N}]/u.test(s.slice(f)))) { out.push(s.slice(d, f)); d = f; }
    i = f - 1;
  }
  if (s.slice(d).trim()) out.push(s.slice(d)); return out;
}
// garde autant de phrases entières que tient(texte) le permet ; vrai si tout y est. La première reste toujours.
export function accorder(poser, tient, t) {
  const L = phrases(t); for (let k = L.length; k > 0; k--) { poser(L.slice(0, k).join("").trim()); if (tient()) return { tout: k === L.length, tient: true }; } return { tout: L.length <= 1, tient: false };
}
