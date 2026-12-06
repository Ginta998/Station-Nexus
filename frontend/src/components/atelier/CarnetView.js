import "@/lib/api"; // pose window.__NX_API, que le module lit

// Le module Carnet (installé depuis le Nexus Shop) : une page autonome, reliée au serveur de la Station.
// Il lit lui-même le thème, la police, le pack d'icônes et l'adresse du serveur dans la page qui l'ouvre.
export const carnetSrc = (mode, extra = "") => `${process.env.PUBLIC_URL || ""}/modules/carnet/index.html?mode=${mode}${extra}`;

export default function CarnetView() {
  return (
    <section className="at-view at-carnet" style={{ padding: 0, gap: 0, minHeight: "calc(100vh - 120px)", display: "flex" }} data-testid="atelier-carnet">
      <iframe title="Carnets" src={carnetSrc("atelier")} style={{ flex: 1, width: "100%", minHeight: "calc(100vh - 120px)", border: 0, background: "transparent", colorScheme: "normal" }} allow="fullscreen" />
    </section>
  );
}
