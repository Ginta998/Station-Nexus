/*
  Le démarrage de la Station (Paramètres › Apparence › Démarrage) : le splash de la Station, celui de l'Atelier, le son du Shop,
  de chaque univers et du lancement d'une œuvre. Les scènes vivent dans public/demarrage (la salle des splashs) ;
  la Station les joue dans un cadre plein écran et joue elle-même le son (son volume, sa sourdine), au moment que la scène demande.
*/
import { jouerCale, picSon, playSon, prechargerSon } from "@/lib/sound";

let DM = {};
export const setDemarrage = (m) => { DM = m && typeof m === "object" ? m : {}; };
// la matérialisation (lib/materialize) demande le son choisi pour un univers ; la Station le joue
export const sonUnivers = (style) => DM["univ_" + style] || "";
// vers : l'instant de l'image (en secondes) où doit tomber le moment fort du son
export const jouerSonDem = (id, vol = 1, dur = 0, vers = null) => { if (!/^([sc]\d{2,3}|labo|o:[\w/-]+|p:[\w./ -]+)$/.test(id || "")) return false; try { if (vers != null) return jouerCale(id, { dans: vers, gain: Math.min(1, vol / 0.7) }); playSon(id, { gain: Math.min(1, vol / 0.7), dur }); return true; } catch (_) { return false; } };
if (typeof window !== "undefined") { window.__nxDemUniv = sonUnivers; window.__nxDemSon = (id, o) => jouerSonDem(id, 1, (o && o.dur) || 0, o && o.vers != null ? o.vers : null); }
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
const SON_OK = /^([sc]\d{2,3}|labo|o:[\w/-]+|p:[\w./ -]+)$/;
// 29 déc. : une scène et sa Station se mettent d'accord avant de commencer. La scène dit qu'elle est prête ; la Station charge le son, mesure son moment fort
// et répond ; l'image et le son partent alors sur la même horloge. Le même pont pour l'ouverture, l'Atelier et l'aperçu des réglages.
// reglage : le volume et la sourdine du moment (ils peuvent arriver pendant la scène, sans rien couper)
export function relierScene(cadre, { reglage, onFin } = {}) {
  let vivant = true; const arrets = [];
  const h = (e) => { const f = cadre(); if (!vivant || !f || e.source !== f.contentWindow || e.origin !== window.location.origin) return; const d = e.data || {}; const { muet = false, vol = 1 } = reglage?.() || {}, g = Math.min(1, vol / 0.7), son = !muet && vol > 0;
    if (d.nx === "demarrage-pret") { const id = SON_OK.test(d.id || "") ? d.id : ""; if (Array.isArray(d.aussi)) d.aussi.slice(0, 4).forEach((x) => SON_OK.test(x) && prechargerSon(x));
      const dire = (pic) => { try { f.contentWindow?.postMessage({ nx: "demarrage-go", pic, son: son && !!id }, window.location.origin); } catch (_) { /* cadre parti */ } };
      if (!id || !son) dire(id === "labo" ? 0.05 : 0); else Promise.race([picSon(id), new Promise((r) => setTimeout(() => r(null), 1500))]).then(dire); }
    if (d.nx === "demarrage-son" && son && SON_OK.test(d.id || "")) arrets.push(jouerCale(d.id, { dans: Math.max(-1, Math.min(8, +d.dans || 0)), gain: g * Math.min(1, d.gain ?? 1), sur: d.sur === "debut" ? "debut" : "pic", dur: Math.min(8, +d.dur || 0) }));
    if (d.nx === "demarrage-fini") onFin?.(); };
  window.addEventListener("message", h);
  return { arreter: () => { vivant = false; window.removeEventListener("message", h); }, eteindre: (s = 0.6) => arrets.splice(0).forEach((f) => f(s)), passer: (s = 0.6) => { vivant = false; window.removeEventListener("message", h); arrets.splice(0).forEach((f) => f(s)); } };
}
// joue une scène en plein écran, par-dessus tout ; rend une fonction pour l'arrêter
export function jouerDemarrage(tile, son, { theme = "", muted = false, vol = 1, onDone } = {}) {
  if (son && !muted) prechargerSon(son);
  const f = document.createElement("iframe"); f.className = "nx-dem"; f.title = "Démarrage"; f.setAttribute("aria-hidden", "true");
  Object.assign(f.style, { position: "fixed", inset: "0", width: "100vw", height: "100dvh", border: "0", zIndex: "9800", background: "#000", opacity: "1", transition: "opacity .9s cubic-bezier(.45,0,.55,1)" });
  let fini = false; const t0 = Date.now(); let lien = null; const stop = () => { if (fini) return; fini = true; lien.arreter(); if (Date.now() - t0 < 3000) lien.eteindre(0.8); clearTimeout(tmax); f.style.opacity = "0"; setTimeout(() => { f.remove(); onDone && onDone(); }, 920); };
  lien = relierScene(() => f, { reglage: () => ({ muet: muted, vol }), onFin: stop }); const tmax = setTimeout(stop, 11000);
  f.src = urlDemarrage({ jouer: tile, son, sonparent: "1" }, theme); document.body.appendChild(f); return stop;
}
