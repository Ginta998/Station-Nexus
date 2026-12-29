/*
  L'entrée dans une Station : la matérialisation jouée par-dessus la VRAIE Station.
  On va d'abord sur l'accueil, la page se charge derrière un voile, puis le voile se perce (mosaïque, aquarelle, bulle, fente de lumière, flamme).
  Les sons viennent de nos packs enregistrés (assets/sfx), superposés et mis en scène, pas de synthèse.
*/
import { tenir } from "@/lib/silence";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { groupeSfx, playSfx, prechargerSon, warmPack } from "@/lib/sound";

const KEY = "nx_entree";
// le pack enregistré qui accompagne chaque style (préchargé avant l'entrée)
export const MAT_PACK = { futur: "s-scifi", cosmos: "s-crepuscule", sakura: "s-sirene", retro: "s-retro", peinture: "s-piano", cozy: "s-bois", fantasy: "s-heros", dark: "s-ames" };
const EXTRA = { futur: ["s-moderne"], cosmos: ["s-scifi", "s-cristal"], sakura: ["s-bois", "s-crepuscule"], retro: ["s-minimal", "s-moderne"], cozy: ["s-cristal"], peinture: [], fantasy: ["s-grimoire"], dark: ["s-sacre"] };

/* Les partitions : chaque entrée superpose plusieurs prises enregistrées, ralenties ou filtrées, calées sur l'image.
   Repères de l'image : le voile commence à s'ouvrir vers 0,9 s, la Station est révélée vers 2,4 s. */
const SCORE = {
  futur(S) {
    // un impact grave à l'allumage, une nappe qui monte, les tuiles qui cliquettent de plus en plus vite, puis le verrou qui s'ouvre
    S("s-scifi", "open", { rate: 0.45, lp: 700, gain: 1.6, verb: 0.6 });
    S("s-scifi", "open", { rate: 0.9, gain: 0.5, verb: 0.3, at: 0.05 });
    S("s-moderne", "open", { rate: 0.5, lp: 1200, gain: 0.7, verb: 0.8, at: 0.5 });
    for (let i = 0; i < 16; i++) { const p = i / 15; S("s-scifi", "hover", { at: 0.9 + 1.5 * Math.pow(p, 0.7), rate: 0.9 + p * 0.9, gain: 0.35 + p * 0.3, pan: (i % 2 ? 1 : -1) * (0.2 + 0.5 * Math.random()), hp: 400 }); }
    S("s-scifi", "select", { at: 1.7, rate: 0.7, gain: 0.8, verb: 0.4 });
    S("s-scifi", "grant", { at: 2.35, gain: 1.1, verb: 0.5 });
    S("s-scifi", "grant", { at: 2.35, rate: 0.5, lp: 900, gain: 1.2, verb: 0.9 });
  },
  cosmos(S) {
    // un souffle grave qui accélère (le saut), des étoiles filantes en clochettes, l'éclair, puis le portail en cloches
    S("s-scifi", "open", { rate: 0.4, lp: 600, gain: 1.5, verb: 0.9 });
    S("s-crepuscule", "open", { at: 0.2, rate: 0.6, gain: 0.8, verb: 1 });
    [0.25, 0.75, 1.6, 2.15].forEach((t, i) => S("s-cristal", "hover", { at: t, rate: 1.2 + i * 0.1, gain: 0.4, verb: 0.8, pan: i % 2 ? 0.6 : -0.6 }));
    S("s-scifi", "select", { at: 1.1, rate: 0.6, gain: 0.9, verb: 0.8 });
    S("s-crepuscule", "grant", { at: 2.3, gain: 1.1, verb: 0.9 });
    S("s-crepuscule", "grant", { at: 2.3, rate: 0.5, lp: 1000, gain: 0.9, verb: 1 });
  },
  sakura(S) {
    // l'eau et le vent, le pinceau qui glisse (bois), des clochettes feutrées
    S("s-sirene", "open", { rate: 0.8, gain: 0.9, verb: 0.9 });
    S("s-bois", "nav", { at: 0.6, rate: 0.7, lp: 2000, gain: 0.7, verb: 0.5 });
    S("s-bois", "select", { at: 1.4, rate: 0.8, lp: 2200, gain: 0.7, verb: 0.5 });
    [0.9, 1.5, 2.0].forEach((t, i) => S("s-crepuscule", "hover", { at: t, rate: 1 + i * 0.12, lp: 2500, gain: 0.45, verb: 0.8, pan: [-0.4, 0.4, 0][i] }));
    S("s-sirene", "grant", { at: 2.3, gain: 1, verb: 1 });
    S("s-crepuscule", "grant", { at: 2.32, rate: 0.75, lp: 1800, gain: 0.7, verb: 1 });
  },
  retro(S) {
    // le claquement de l'allumage, le sifflement du tube, le bip de chaîne puis « lecture »
    S("s-minimal", "select", { rate: 0.5, lp: 900, gain: 1.4 });
    S("s-retro", "open", { at: 0.45, rate: 0.7, lp: 2500, gain: 0.6, verb: 0.3 });
    S("s-retro", "nav", { at: 1.2, gain: 0.6, lp: 3000 });
    S("s-moderne", "open", { at: 1.0, rate: 0.6, lp: 1400, gain: 0.7, verb: 0.5 });
    S("s-retro", "grant", { at: 2.2, rate: 0.9, lp: 3500, gain: 0.8, verb: 0.4 });
    S("s-moderne", "grant", { at: 2.25, rate: 0.5, lp: 1200, gain: 0.8, verb: 0.8 });
  },
  peinture(S) {
    S("s-piano", "open", { rate: 0.75, gain: 0.9, verb: 0.7 });
    [0.6, 1.1, 1.5, 1.9].forEach((t, i) => S("s-piano", "nav", { at: t, rate: 0.85 + i * 0.07, gain: 0.55, verb: 0.6, pan: i % 2 ? 0.3 : -0.3 }));
    S("s-piano", "grant", { at: 2.3, gain: 1, verb: 0.8 });
    S("s-piano", "grant", { at: 2.3, rate: 0.5, gain: 0.6, lp: 1500, verb: 1 });
  },
  cozy(S) {
    // tout est feutré : bois doux, petites clochettes filtrées, une fin chaleureuse
    S("s-bois", "open", { rate: 0.8, lp: 2200, gain: 1, verb: 0.5 });
    [0.8, 1.15, 1.45, 1.75, 2.0].forEach((t, i) => S("s-cristal", "hover", { at: t, rate: 0.6 + i * 0.05, lp: 1800, gain: 0.45, verb: 0.7, pan: [-0.4, 0.3, -0.1, 0.5, -0.3][i] }));
    S("s-bois", "select", { at: 1.3, rate: 0.85, lp: 2400, gain: 0.7, verb: 0.4 });
    S("s-bois", "grant", { at: 2.3, lp: 2600, gain: 1, verb: 0.6 });
    S("s-cristal", "grant", { at: 2.32, rate: 0.5, lp: 1600, gain: 0.7, verb: 1 });
  },
  fantasy(S) {
    S("s-heros", "open", { rate: 0.7, gain: 1, verb: 0.8 });
    S("s-grimoire", "open", { at: 0.6, rate: 0.6, lp: 1600, gain: 0.7, verb: 0.9 });
    S("s-heros", "select", { at: 1.3, gain: 0.8, verb: 0.6 });
    S("s-heros", "grant", { at: 2.3, gain: 1.1, verb: 0.8 });
    S("s-heros", "grant", { at: 2.3, rate: 0.5, lp: 1200, gain: 0.8, verb: 1 });
  },
  dark(S) {
    S("s-ames", "open", { rate: 0.55, lp: 900, gain: 1.4, verb: 0.9 });
    S("s-sacre", "open", { at: 0.7, rate: 0.6, lp: 1400, gain: 0.7, verb: 0.8 });
    S("s-ames", "select", { at: 1.4, rate: 0.8, gain: 0.7, verb: 0.7 });
    S("s-ames", "grant", { at: 2.35, gain: 1.1, verb: 0.8 });
    S("s-ames", "grant", { at: 2.35, rate: 0.5, lp: 800, gain: 1.1, verb: 1 });
  },
};
const prechauffer = (style) => [MAT_PACK[style] || "s-scifi", ...(EXTRA[style] || [])].forEach(warmPack);

// une entrée courte (le Shop) : le son est coupé en fondu à la fin de la cinématique, pour ne jamais déborder
function sonsDe(style, son, fast) {
  const u = son || (typeof window !== "undefined" && window.__nxDemUniv ? window.__nxDemUniv(style) : "");
  const dem = u && window.__nxDemSon && window.__nxDemSon(u, fast ? { dur: 1.5 } : { vers: 1.15 }); if (dem) return typeof dem === "function" ? () => dem(0.6) : () => {};
  prechauffer(style);
  const G = groupeSfx(); let fini = false; // passer la cinématique éteint aussi sa partition
  try { (SCORE[style] || SCORE.futur)((p, e, o = {}) => !fini && playSfx(p, e, { ...o, groupe: G.L })); } catch (_) { /* le son n'empêche jamais d'entrer */ }
  return () => { fini = true; G.couper(0.6); };
}

export function jouerEntree(style, { title, sub, wait, waitMax, onWait, fast, son, prep } = {}, fini) {
  const rendre = fast ? () => {} : tenir(); // la cinématique d'une Station se joue sans musique par-dessus
  prechauffer(style); if (!fast) prechargerSon(son || (window.__nxDemUniv ? window.__nxDemUniv(style) : ""));
  return import("@/lib/materialize").catch((e) => { rendre(); throw e; }).then(({ default: M }) => {
    let stop = () => {};
    M.play(style, { live: true, title, sub, wait, waitMax, onWait, fast, prep, sound: (s) => { stop = sonsDe(s, son, fast); } }, () => { stop(); rendre(); fini && fini(); });
  });
}
const enHaut = () => { try { window.scrollTo({ top: 0, left: 0, behavior: "instant" }); } catch (_) { window.scrollTo(0, 0); } };
// un retour n'est accepté que vers une page de la Station (jamais une adresse extérieure)
const retourSur = (r) => r && typeof r.path === "string" && /^\/(?!\/)[\w\-/]*$/.test(r.path) ? { path: r.path, y: Math.max(0, +r.y || 0) } : null;

// demande une entrée : on arrive en haut de l'accueil et la matérialisation s'y joue.
// Avec retour (un aperçu), on revient ensuite exactement où l'on était.
export function demanderEntree(nav, style, info = {}, retour = null) {
  try { sessionStorage.setItem(KEY, JSON.stringify({ style, ...info, retour })); } catch (_) { /* stockage bloqué : on entre sans cinématique */ }
  try { window.dispatchEvent(new Event("nx-entree")); } catch (_) { /* rien */ }
  prechauffer(style);
  enHaut();
  nav("/");
}

// posé une fois dans l'application : joue l'entrée demandée dès qu'on est sur l'accueil
export function EntreeStation() {
  const { pathname } = useLocation();
  const nav = useNavigate();
  useEffect(() => {
    if (pathname !== "/") return;
    let d = null;
    try { d = JSON.parse(sessionStorage.getItem(KEY) || "null"); sessionStorage.removeItem(KEY); } catch (_) { d = null; }
    if (!d || typeof d.style !== "string") return;
    const r = retourSur(d.retour);
    enHaut(); requestAnimationFrame(enHaut);
    jouerEntree(d.style, { title: String(d.title || "").slice(0, 80), sub: String(d.sub || "").slice(0, 80) }, r ? () => {
      nav(r.path);
      setTimeout(() => window.scrollTo(0, r.y), 120); setTimeout(() => window.scrollTo(0, r.y), 600);
    } : null);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
