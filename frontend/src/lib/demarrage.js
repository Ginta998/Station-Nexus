/*
  Le démarrage de la Station (Paramètres › Apparence › Démarrage) : le splash de la Station, celui de l'Atelier, le son du Shop,
  de chaque univers et du lancement d'une œuvre. Les scènes vivent dans public/demarrage (la salle des splashs) ;
  la Station les joue dans un cadre plein écran et joue elle-même le son (son volume, sa sourdine), au moment que la scène demande.
*/
import { playSon, prechargerSon } from "@/lib/sound";

let DM = {};
export const setDemarrage = (m) => { DM = m && typeof m === "object" ? m : {}; };
// la matérialisation (lib/materialize) demande le son choisi pour un univers ; la Station le joue
export const sonUnivers = (style) => DM["univ_" + style] || "";
export const jouerSonDem = (id, vol = 1, dur = 0) => { if (!/^([sc]\d{2,3}|labo|o:[\w/-]+|p:[\w./ -]+)$/.test(id || "")) return false; try { playSon(id, { gain: Math.min(1, vol / 0.7), dur }); return true; } catch (_) { return false; } };
if (typeof window !== "undefined") { window.__nxDemUniv = sonUnivers; window.__nxDemSon = (id, o) => jouerSonDem(id, 1, (o && o.dur) || 0); }
export const getDemarrage = () => DM;
const BASE = (process.env.PUBLIC_URL || "").replace(/\/$/, "");

// les couleurs du thème en cours, pour que la scène suive la Station (quel que soit leur format : hex, rgb(), hsl(), nom)
let CX = null;
const enHex = (c) => { if (!c) return ""; if (/^#[0-9a-f]{6}$/i.test(c)) return c; try { CX = CX || document.createElement("canvas").getContext("2d"); CX.fillStyle = "#000"; CX.fillStyle = c; const v = CX.fillStyle;
  if (/^#[0-9a-f]{6}$/i.test(v)) return v; const m = v.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); return m ? "#" + [m[1], m[2], m[3]].map((x) => (+x).toString(16).padStart(2, "0")).join("") : ""; } catch (_) { return ""; } };
function couleurs() {
  try { const cs = getComputedStyle(document.documentElement); const v = (k) => enHex(cs.getPropertyValue(k).trim());
    return { bg: v("--bg-primary"), bg2: v("--bg-secondary"), paper: v("--text-primary"), acc: v("--brand") }; } catch (_) { return {}; }
}
export function urlDemarrage(q = {}, theme = "") {
  const p = new URLSearchParams(); Object.entries({ ...q, ...couleurs() }).forEach(([k, v]) => { if (v !== "" && v != null) p.set(k, v); });
  if (theme === "nexus") p.set("nexus", "1");
  return `${BASE}/demarrage/index.html?${p.toString()}`;
}
export const LANCE_MOMENTS = ["lancer_jeu", "lancer_livre", "lancer_codex", "lancer_vhs", "lancer_vinyle"];
// joue une scène en plein écran, par-dessus tout ; rend une fonction pour l'arrêter
export function jouerDemarrage(tile, son, { theme = "", muted = false, vol = 1, onDone } = {}) {
  if (son && !muted) prechargerSon(son); // chargé pendant que la scène s'ouvre : il part pile à son moment
  const f = document.createElement("iframe"); f.className = "nx-dem"; f.title = "Démarrage"; f.setAttribute("aria-hidden", "true");
  f.src = urlDemarrage({ jouer: tile, son, sonparent: "1" }, theme);
  Object.assign(f.style, { position: "fixed", inset: "0", width: "100vw", height: "100dvh", border: "0", zIndex: "9800", background: "#000", opacity: "1", transition: "opacity .45s ease" });
  let fini = false; const stop = () => { if (fini) return; fini = true; window.removeEventListener("message", h); clearTimeout(tmax); f.style.opacity = "0"; setTimeout(() => { f.remove(); onDone && onDone(); }, 460); };
  const h = (e) => { if (e.source !== f.contentWindow || e.origin !== window.location.origin) return; const d = e.data || {};
    if (d.nx === "demarrage-son" && !muted && vol > 0 && /^[sc]\d{2,3}$/.test(d.id || "")) { try { playSon(d.id, { gain: Math.min(1, vol / 0.7) }); } catch (_) { /* rien */ } }
    if (d.nx === "demarrage-fini") stop(); };
  window.addEventListener("message", h); const tmax = setTimeout(stop, 9000);
  document.body.appendChild(f); return stop;
}
