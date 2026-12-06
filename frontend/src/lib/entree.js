/*
  L'entrée dans une Station : la matérialisation jouée par-dessus la VRAIE Station.
  On va d'abord sur l'accueil, la page se charge derrière un voile, puis le voile se perce (mosaïque, aquarelle, bulle, fente de lumière, flamme).
  Les sons viennent de nos packs enregistrés (assets/sfx), pas de synthèse.
*/
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { playUiSound, warmPack } from "@/lib/sound";

const KEY = "nx_entree";
// le pack enregistré qui accompagne chaque style
export const MAT_PACK = { futur: "s-scifi", peinture: "s-piano", cozy: "s-cristal", fantasy: "s-heros", dark: "s-ames" };

function sonsDe(style) {
  const pack = MAT_PACK[style] || "s-scifi";
  warmPack(pack);
  // ouverture, passage, puis le « déverrouillage » au moment où la Station apparaît
  const t = [setTimeout(() => playUiSound("open", pack), 120), setTimeout(() => playUiSound("select", pack), 1300), setTimeout(() => playUiSound("grant", pack), 2350)];
  return () => t.forEach(clearTimeout);
}

export function jouerEntree(style, { title, sub } = {}) {
  return import("@/lib/materialize").then(({ default: M }) => {
    let stop = () => {};
    M.play(style, { live: true, title, sub, sound: (s) => { stop = sonsDe(s); } }, () => stop());
  });
}

// demande une entrée : on arrive sur l'accueil et la matérialisation s'y joue
export function demanderEntree(nav, style, info = {}) {
  try { sessionStorage.setItem(KEY, JSON.stringify({ style, ...info })); } catch (_) { /* stockage bloqué : on entre sans cinématique */ }
  warmPack(MAT_PACK[style] || "s-scifi");
  nav("/");
}

// posé une fois dans l'application : joue l'entrée demandée dès qu'on est sur l'accueil
export function EntreeStation() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname !== "/") return;
    let d = null;
    try { d = JSON.parse(sessionStorage.getItem(KEY) || "null"); sessionStorage.removeItem(KEY); } catch (_) { d = null; }
    if (!d || typeof d.style !== "string") return;
    jouerEntree(d.style, { title: String(d.title || "").slice(0, 80), sub: String(d.sub || "").slice(0, 80) });
  }, [pathname]);
  return null;
}
