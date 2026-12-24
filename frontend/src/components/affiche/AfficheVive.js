import { useEffect, useRef } from "react";
import { videoUrl } from "@/lib/api";
import { eco } from "@/lib/eco";

// L'affiche qui bouge, posée sur son image fixe. Elle se tait, elle s'arrête quand on ne la voit pas, et ne se charge pas
// du tout en mode Calme, en mode économe, si l'appareil demande moins de mouvement ou moins de données.
const TOUR = 8; // le film de la page : 8 secondes d'entrée, puis 8 secondes qui se répètent
export const doux = () => { try { return eco() || document.documentElement.classList.contains("nx-calme") || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !!navigator.connection?.saveData; } catch (_) { return true; } };
export const bougeUne = (it) => !!it?.affiche?.film_une && !(it.rating === "18" && it.rating_blur);
export const portrait = () => window.innerWidth < window.innerHeight;
export const bougeFond = (it) => !!it?.affiche?.[portrait() ? "film_fond_v" : "film_fond"] && !(it.rating === "18" && it.rating_blur);
export const bougePage = (it) => !!it?.affiche?.film && !(it.rating === "18" && it.rating_blur);

// pose la vidéo dans un élément (déjà positionné) ; rend de quoi la retirer. `entree` : elle s'anime une fois à l'arrivée.
export function poserVideo(boite, it, kind, { entree = false, ajuste = "cover", z = 0 } = {}) {
  if (doux() || (kind === "une" ? !bougeUne(it) : kind === "affiche" ? !bougePage(it) : !bougeFond(it))) return () => {};
  const page = kind === "affiche", v = document.createElement("video"), t0 = performance.now(); let vu = true, voile = null, parti = false;
  Object.assign(v, { muted: true, playsInline: true, preload: "auto", loop: !page, disablePictureInPicture: true }); v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true"); v.dataset.testid = "affiche-vive-" + kind;
  const plein = { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: String(z) };
  Object.assign(v.style, plein, { objectFit: ajuste, opacity: "0", transition: "opacity .45s" });
  // l'entrée ne se joue que si le film arrive vite : une affiche déjà lue ne se défait pas sous les yeux
  if (page && entree) { voile = document.createElement("span"); Object.assign(voile.style, plein, { background: it.affiche.fond || "#111", transition: "opacity .45s" }); boite.append(voile); setTimeout(() => lever(), 1100); }
  const lever = () => { if (!voile) return; const x = voile; voile = null; x.style.opacity = "0"; setTimeout(() => x.remove(), 500); };
  const va = () => { if (document.hidden || !vu || doux()) v.pause(); else v.play().catch(() => {}); };
  const pret = () => { if (parti) return; parti = true; if (page && !(entree && performance.now() - t0 < 1000)) { try { v.currentTime = TOUR; } catch (_) { /* rien */ } } va(); };
  v.addEventListener("canplay", pret); v.addEventListener("playing", () => { v.style.opacity = "1"; lever(); });
  if (page) v.addEventListener("ended", () => { v.currentTime = TOUR; va(); });
  v.addEventListener("error", () => { v.remove(); lever(); });
  v.src = videoUrl(it.id, kind, it.affiche.v); boite.append(v);
  const io = new IntersectionObserver((L) => { vu = L[L.length - 1].isIntersecting; if (parti) va(); }); io.observe(boite);
  const rev = () => { if (doux()) { v.pause(); v.style.opacity = "0"; } else if (parti) va(); }; document.addEventListener("visibilitychange", rev); const mo = new MutationObserver(rev); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => { io.disconnect(); mo.disconnect(); document.removeEventListener("visibilitychange", rev); v.pause(); v.removeAttribute("src"); try { v.load(); } catch (_) { /* rien */ } v.remove(); voile?.remove(); };
}

export default function AfficheVive({ it, kind = "affiche", entree = false, ajuste }) {
  const r = useRef(null); const ok = kind === "une" ? bougeUne(it) : bougePage(it);
  useEffect(() => (ok && r.current ? poserVideo(r.current, it, kind, { entree, ajuste }) : undefined), [ok, it?.id, it?.affiche?.v, kind]); // eslint-disable-line react-hooks/exhaustive-deps
  return ok ? <span ref={r} style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }} aria-hidden="true" /> : null;
}
