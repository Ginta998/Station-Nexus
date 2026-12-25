// Le pont Station → Atelier : on ne modifie plus une création sur la Station, on l'ouvre dans l'Atelier.
const ONGLET = { content: "creer", publish: "publier", objet: "forger" }; // le reste (identité, monde, thèmes, médias, crédits, son) : la vitrine
const ss = (o) => { try { Object.entries(o).forEach(([k, v]) => sessionStorage.setItem(k, v)); } catch (_) { /* rien */ } };
export const versAtelier = (nav, { cid = "", sec = "", nouvelle = false } = {}) => {
  if (nouvelle) ss({ "nx-at-view": "nouvelle" });
  else ss({ "nx-at-view": "creations", "nx-at-open": cid, "nx-at-tab": cid ? ONGLET[sec] || (sec ? "vitrine" : "creer") : "" });
  nav("/atelier");
};
// une création en brouillon vit dans l'Atelier : la Station ne la montre pas (même à l'admin)
export const sansBrouillon = (l) => (l || []).filter((x) => !x.brouillon);
// depuis la Station : ouvrir un manuscrit dans l'Atelier
export const versManuscrit = (nav, msId) => { ss({ "nx-at-view": "manuscrit", ...(msId ? { "nx-at-ms": msId } : {}) }); nav("/atelier"); };
// ouvrir une étape du dock depuis la Station : versEtape(nav, "comptes", "soutien")
export const versEtape = (nav, g, etape = "") => { ss({ "nx-at-etape": etape ? `${g}/${etape}` : g }); nav("/atelier"); };
