import { useEffect, useSyncExternalStore } from "react";

// Le thème de l'Atelier : un thème à soi pour l'espace de travail, que les visiteurs ne voient jamais.
// Préférence gardée sur l'appareil (et dans la config de l'Atelier). Tant qu'on est dans l'Atelier,
// ce thème remplace celui de la Station pour toute l'app ; à la sortie, la Station revient.
const LS = "nx-at-theme";
const subs = new Set();
let active = false, override = "";
const emit = () => subs.forEach((f) => f());
const sub = (f) => { subs.add(f); return () => subs.delete(f); };
export const getAtThemePref = () => { try { return localStorage.getItem(LS) || ""; } catch (_) { return ""; } };
export const isAtelierThemed = () => active && !!override;
export function setAtThemePref(k) {
  try { if (k) localStorage.setItem(LS, k); else localStorage.removeItem(LS); } catch (_) {}
  if (active) override = k || "";
  emit();
}
export const useThemeOverride = () => useSyncExternalStore(sub, () => override);
export const useAtThemePref = () => useSyncExternalStore(sub, getAtThemePref);
// À monter dans l'Atelier : pose son thème tant qu'on y est (la config serveur gagne si elle en a un)
export function useAtelierTheme(fromConfig) {
  useEffect(() => { if (typeof fromConfig === "string" && fromConfig !== getAtThemePref()) setAtThemePref(fromConfig); }, [fromConfig]);
  useEffect(() => { active = true; override = getAtThemePref(); emit(); return () => { active = false; override = ""; emit(); }; }, []);
}
