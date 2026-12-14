// Un rechargement (ou l'appli qui revient après une pause) : la page de l'œuvre se rouvre où tu étais.
// La page en cours note où elle en est (sessionStorage « nx-fiche ») ; au retour, on lit cette note une fois.
export function repriseFiche(pathname) {
  try {
    const r = JSON.parse(sessionStorage.getItem("nx-fiche") || "null");
    if (!r || !r.cid || r.path !== pathname) return null;
    sessionStorage.removeItem("nx-fiche");
    sessionStorage.setItem("nx-fiche-reprise", JSON.stringify(r)); // la page de l'œuvre y retrouvera son écran
    return r.cid;
  } catch (_) { return null; }
}
