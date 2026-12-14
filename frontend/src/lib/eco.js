// Le mode économe : moins d'effets (curseur, particules, décor de saison, flous de verre) pour les appareils qui peinent.
// L'Équipe le propose quand la Station a mesuré des images lentes (une fois par session, en silence, quelques secondes).
const K = "sx_eco";
export const eco = () => { try { return localStorage.getItem(K) === "on"; } catch (_) { return false; } };
export function setEco(on) { try { localStorage.setItem(K, on ? "on" : "off"); } catch (_) { /* rien */ } appliquer(); try { window.dispatchEvent(new Event("nx-eco")); window.dispatchEvent(new Event("nx-saison")); } catch (_) { /* rien */ } }
export function appliquer() { try { document.documentElement.classList.toggle("eco", eco()); } catch (_) { /* rien */ } }
export const lent = () => { try { return sessionStorage.getItem("nx-lent") === "1"; } catch (_) { return false; } };
// 90 images mesurées, une fois par session, quatre secondes après l'arrivée ; au-delà de 28 ms en moyenne, c'est lent
export function mesurer() {
  try { if (sessionStorage.getItem("nx-lent") != null || eco()) return; sessionStorage.setItem("nx-lent", "0"); } catch (_) { return; }
  setTimeout(() => { let n = 0, t0 = 0; const pas = (t) => { if (!t0) t0 = t; if (++n < 90) return requestAnimationFrame(pas); if (document.visibilityState === "visible" && (t - t0) / 89 > 28) { try { sessionStorage.setItem("nx-lent", "1"); } catch (_) { /* rien */ } } }; requestAnimationFrame(pas); }, 4000);
}
if (typeof window !== "undefined") { appliquer(); mesurer(); }
