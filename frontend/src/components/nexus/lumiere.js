// La lumière et l'œuvre choisie (31 déc. 2026). La carte reste droite, une lumière passe dessus (inspiré de Steam Big Picture et des thèmes Deck de TheRensei, licence MIT).
// Brichel a refusé la version où la carte bouge sous la lampe, et le contour blanc autour de l'œuvre choisie.
import { useEffect } from "react";

export function useLumiere(ref, carte, cle, onChoix) {
  const { reflet, vedette, pose: posees, fond } = carte, choisit = vedette !== "aucune" || posees !== "droites" || fond === "oeuvre" || reflet !== "aucun";
  useEffect(() => {
    const l = ref.current; if (!l) return undefined;
    const O = { passive: true }, A = [], pose_ = (x, k, f) => { x.addEventListener(k, f, O); A.push([x, k, f]); };
    let vague = 0;
    const vu = new IntersectionObserver((E) => E.forEach((e) => { l.classList.toggle("vu", e.isIntersecting); clearTimeout(vague); if (e.isIntersecting) { l.classList.add("vague"); vague = setTimeout(() => l.classList.remove("vague"), 3200); } }), { threshold: 0.35 }); vu.observe(l);
    // l'œuvre choisie : sous la souris ou au clavier ; au téléphone, celle qui s'arrête en tête de rangée
    let choisie = null, xs = null, arret = 0;
    const cartes = () => [...l.querySelectorAll(".xp-c")];
    const choisir = (c) => { if (!c || c === choisie) return; choisie?.classList.remove("ch"); choisie = c; c.classList.add("ch"); onChoix?.(cartes().indexOf(c)); };
    const tete = () => { const C = cartes(); if (!C.length) return; if (!xs || xs.length !== C.length) { const o = l.getBoundingClientRect().left - l.scrollLeft; xs = C.map((c) => c.getBoundingClientRect().left - o); }
      const pad = xs[0], fin = l.scrollLeft >= l.scrollWidth - l.clientWidth - 4 && l.scrollLeft > 4, x = l.scrollLeft; let b = 0, d = Infinity; xs.forEach((v, i) => { const e = Math.abs(v - pad - x); if (e < d) { d = e; b = i; } }); choisir(C[fin ? C.length - 1 : b]); };
    if (choisit) { tete(); pose_(l, "scroll", () => { clearTimeout(arret); arret = setTimeout(tete, 90); }); pose_(l, "pointerover", (e) => { if (e.pointerType === "mouse") { clearTimeout(arret); choisir(e.target.closest?.(".xp-c")); } }); pose_(l, "focusin", (e) => choisir(e.target.closest?.(".xp-c"))); pose_(window, "resize", () => { xs = null; }); }
    return () => { clearTimeout(vague); clearTimeout(arret); vu.disconnect(); A.forEach(([x, k, f]) => x.removeEventListener(k, f)); l.classList.remove("vu", "vague"); l.querySelectorAll(".ch").forEach((x) => x.classList.remove("ch")); };
  }, [reflet, vedette, posees, fond, cle]); // eslint-disable-line react-hooks/exhaustive-deps
}
export const Lumiere = () => <span className="xp-lu" aria-hidden="true"><i /></span>;
