// La police de la marque, Kusanagi (sous licence : usage sur le site autorisé, jamais redistribuée, jamais dans GitHub).
// Elle vit dans le stockage de la plateforme (déposée par l'admin dans la tour, Vision › Direction visuelle) et se charge ici
// sous le nom « Kusanagi Nexus ». Elle habille tout ce que le thème ne touche pas : le Nexus Shop, le Marketplace, les artefacts.
// Sans elle (pas encore déposée, réseau coupé), Michroma prend le relais : la mise en page ne bouge pas.
let fait = false;
export function chargerKusanagi() {
  if (fait || typeof window === "undefined" || typeof FontFace === "undefined") return; fait = true;
  const base = typeof window.__NX_BACKEND === "string" ? window.__NX_BACKEND : process.env.REACT_APP_BACKEND_URL || "";
  const src = window.__NX_KUS || `${base}/api/marque/police`;
  new FontFace("Kusanagi Nexus", `url(${src})`, { display: "swap" }).load().then((f) => document.fonts.add(f)).catch(() => {});
}
