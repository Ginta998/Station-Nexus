/* eslint-disable no-undef, camelcase */
// Version publiée depuis GitHub : ses fichiers (morceaux, polices, images) sont servis par le serveur,
// à l'adresse que le lanceur de public/index.html a choisie. Doit rester le tout premier import.
if (typeof window !== "undefined" && window.__NX_LIVE && window.__NX_LIVE.base) {
  __webpack_public_path__ = window.__NX_LIVE.base;
}
// Un serveur qui tarde ou un réseau qui lâche : chaque morceau est redemandé jusqu'à trois fois avant de dire non (1er janv. 2027)
if (typeof __webpack_chunk_load__ === "function") {
  const charge = __webpack_chunk_load__;
  __webpack_chunk_load__ = (id) => { const essai = (n) => charge(id).catch((e) => { if (n >= 3) throw e; return new Promise((r) => setTimeout(r, 700 * n)).then(() => essai(n + 1)); }); return essai(1); };
}
