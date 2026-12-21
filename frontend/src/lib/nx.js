// La touche NX (21 déc.) : la technologie d'Élise, la magie mécanisée qui fait tourner la Station.
// « La magie n'est jamais seule, elle est toujours mécanisée. » Une couche par-dessus la Station, éteinte par défaut :
// l'artefact « Station NX » l'allume (window.__NX_TOUCHE), et on peut l'essayer ici avec ?nx=1 (?nx=0 l'éteint).
const K = "nx-touche";
export function nxActif() {
  try {
    if (window.__NX_TOUCHE) return true;
    const q = new URLSearchParams(window.location.search).get("nx");
    if (q === "1" || q === "0") localStorage.setItem(K, q);
    return localStorage.getItem(K) === "1";
  } catch (_) { return false; }
}
// un moment scellé : une publication, un premier achat, une quête accomplie (la couche NX le scelle, sinon rien ne se passe)
export function momentNX(quoi, detail = {}) { try { window.dispatchEvent(new CustomEvent("nx-moment", { detail: { quoi, ...detail } })); } catch (_) { /* rien */ } }
// le cristal qui alimente un artefact : toujours le même pour un même artefact (0..46, pack de cristaux)
export const cristalDe = (cle) => [...String(cle || "nx")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 47;
