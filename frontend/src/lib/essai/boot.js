// Essai d'un Artefact (/?essai=alex) : chargé avant tout le reste de l'application.
// Le stockage du navigateur devient une copie en mémoire (l'essai ne touche pas à la vraie session),
// et aucune requête vers le serveur de la Station ne part : l'API d'exemple répond à la place (voir mock.js).
export const ESSAI_PAGES = { pen: "manuscrit", alex: "alexandrie", net: "network", tpl: "templates", radio: "radio", cine: "cinema", yt: "salon", news: "newsletter", stats: "stats", drive: "universes", inbox: "inbox", cock: "tasks", vis: "vision", focus: "bureau", emu: "arcade" };
const id = (() => { try { return new URLSearchParams(window.location.search).get("essai") || ""; } catch (_) { return ""; } })();
export const ESSAI = ESSAI_PAGES[id] ? id : "";
if (ESSAI) {
  try { document.documentElement.classList.add("nx-essai", "nx-essai-" + ESSAI); } catch (_) { /* rien */ }
  window.__NX_ESSAI = ESSAI; window.__NX_START = ESSAI === "alex" ? "/essai/alexandrie" : ESSAI === "pen" ? "/essai/manuscrit" : "/atelier?essai=" + ESSAI + "&direct=1"; // (l’aperçu claude.ai part de cette adresse)
  // une copie en mémoire du stockage : le thème et les réglages visuels suivent, rien n'est écrit pour de vrai
  const mem = (src) => { const m = new Map(); try { for (let i = 0; i < src.length; i++) { const k = src.key(i); if (k && k !== "sx_token") m.set(k, src.getItem(k)); } } catch (_) { /* rien */ }
    return { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null), setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: (k) => { m.delete(String(k)); }, clear: () => m.clear() }; };
  try { Object.defineProperty(window, "localStorage", { value: mem(window.localStorage), configurable: true }); } catch (_) { /* rien */ }
  try { Object.defineProperty(window, "sessionStorage", { value: mem(window.sessionStorage), configurable: true }); } catch (_) { /* rien */ }
  try { localStorage.setItem("sx_tour_done", "1"); localStorage.setItem("sx_intro_off", "1"); sessionStorage.setItem("sx_entered", "1"); } catch (_) { /* rien */ }
  // aucune requête « fetch » vers le serveur : une réponse vide à la place (les sites extérieurs restent joignables)
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = String(typeof input === "string" ? input : input?.url || "");
    const backend = String(process.env.REACT_APP_BACKEND_URL || window.__NX_BACKEND || "");
    // seule la vitrine publique du Shop peut être lue (les liens d'essai choisis par l'admin, ex. les playlists de la Radio)
    if (/\/api\/shop(\?|$)/.test(url) && String(init?.method || "GET").toUpperCase() === "GET") return realFetch(input, init);
    if (/\/api\//.test(url) && (url.startsWith("/") || (backend && url.startsWith(backend)) || url.startsWith(window.location.origin))) {
      const method = String(init?.method || (typeof input !== "string" && input?.method) || "GET").toUpperCase();
      return Promise.resolve(new Response(method === "GET" ? "[]" : '{"ok":true}', { status: 200, headers: { "Content-Type": "application/json" } }));
    }
    return realFetch(input, init);
  };
  try { navigator.sendBeacon = () => true; } catch (_) { /* rien */ }
  // l'essai s'ouvre directement sur la page de l'Artefact, dans l'Atelier
  try { window.__NX_ROOT = new URL(".", window.location.href).href; } catch (_) { /* rien */ }
  try { window.history.replaceState(null, "", window.__NX_START); } catch (_) { /* rien */ }
}
