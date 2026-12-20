import { Component } from "react";

// Garde : si une page plante, on ne laisse jamais un écran blanc.
// On montre ce qui s'est passé (à envoyer en capture), et deux portes : réessayer, revenir à la Station.
// dernier recours : on oublie le thème choisi et la version GitHub en cours, puis on recharge l'accueil
const reparer = () => {
  try {
    const ls = window.localStorage; ls.removeItem("sx_theme");
    const v = window.__NX_LIVE;
    if (v && !v.test) { const bad = JSON.parse(ls.getItem("nx_live_bad") || "[]"); bad.push(v.version); ls.setItem("nx_live_bad", JSON.stringify(bad.slice(-10))); }
    ls.removeItem("nx_live");
  } catch (_) { /* rien */ }
  window.location.replace("/");
};

export class Garde extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err, info) { try { window.__nxPreFin?.(); } catch (_) { /* rien : une erreur ne reste jamais cachée sous l'écran d'attente */ } try { console.error("[garde]", err, info?.componentStack); } catch (_) { /* rien */ }
    // 19 déc. (« Loading CSS chunk 962 failed ») : après une mise à jour, la page encore ouverte cherche des morceaux de l'ancienne
    // version, qui n'existent plus. On recharge une seule fois, tout seul, pour prendre la nouvelle version (rien n'est perdu).
    try { const m = String(err?.message || err || ""); if (/Loading (CSS )?chunk|ChunkLoadError|Failed to fetch dynamically imported module|Importing a module script failed/i.test(m)) {
      const k = "nx_chunk_reload", t = +sessionStorage.getItem(k) || 0; if (Date.now() - t > 60000) { sessionStorage.setItem(k, String(Date.now())); window.location.reload(); } } } catch (_) { /* rien */ } }
  render() {
    const { err } = this.state;
    if (!err) return this.props.children;
    const msg = String(err?.message || err).slice(0, 240);
    const ou = String(err?.stack || "").split("\n").slice(1, 3).map((l) => l.trim().replace(/\(?(file|https?):\/\/[^)]*\/([^/)]+)\)?/, "$2")).join(" · ").slice(0, 200);
    return (
      <div role="alert" data-testid="garde" style={{ position: "fixed", inset: 0, zIndex: 2147483600, display: "grid", placeItems: "center", padding: "24px max(16px,env(safe-area-inset-left))", background: "#0a0a0a", color: "#f1ebe0", fontFamily: "system-ui,sans-serif" }}>
        <div style={{ maxWidth: 560, display: "grid", gap: 14 }}>
          <p style={{ margin: 0, font: "600 11px monospace", letterSpacing: ".18em", color: "#e2453a" }}>// {this.props.nom || "ATELIER"} · INCIDENT</p>
          <h1 style={{ margin: 0, fontSize: 28, lineHeight: 1.15 }}>Quelque chose a calé ici.</h1>
          <p style={{ margin: 0, opacity: .8, lineHeight: 1.5 }}>Rien n'est perdu : tes créations sont enregistrées. Fais une capture de ce cadre pour qu'on corrige, puis réessaie.</p>
          <code style={{ display: "block", padding: 12, background: "rgba(241,235,224,.07)", font: "12px/1.5 monospace", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{msg}{ou && `\n${ou}`}</code>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" onClick={() => this.setState({ err: null })} style={{ padding: "12px 18px", background: "#e2453a", color: "#0a0a0a", font: "600 14px system-ui", border: 0, cursor: "pointer" }}>Réessayer</button>
            <button type="button" onClick={() => { try { window.location.hash = ""; } catch (_) { /* rien */ } window.location.reload(); }} style={{ padding: "12px 18px", background: "rgba(241,235,224,.1)", color: "#f1ebe0", font: "600 14px system-ui", border: 0, cursor: "pointer" }}>Recharger</button>
          </div>
          <button type="button" data-testid="garde-reset" onClick={reparer} style={{ justifySelf: "start", padding: 0, background: "none", border: 0, color: "#f1ebe0", opacity: .75, textDecoration: "underline", font: "500 13px system-ui", cursor: "pointer" }}>Toujours bloqué ? Revenir au thème par défaut et à la version Emergent</button>
        </div>
      </div>
    );
  }
}
