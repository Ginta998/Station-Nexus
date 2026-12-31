// La lumière et l'œuvre choisie (31 déc. 2026). La carte reste droite, une lumière passe dessus (inspiré de Steam Big Picture et des thèmes Deck de TheRensei, licence MIT).
// Brichel a refusé la version où la carte bouge sous la lampe, et le contour blanc autour de l'œuvre choisie.
import { useEffect } from "react";

export function useLumiere(ref, carte, cle, onChoix) {
  const { reflet, vedette, pose: posees, fond } = carte, choisit = vedette !== "aucune" || carte.marque !== "aucun" || posees !== "droites" || fond === "oeuvre" || reflet !== "aucun";
  useEffect(() => {
    const l = ref.current; if (!l) return undefined;
    const O = { passive: true }, A = [], pose_ = (x, k, f) => { x.addEventListener(k, f, O); A.push([x, k, f]); };
    let vague = 0;
    const vu = new IntersectionObserver((E) => E.forEach((e) => { l.classList.toggle("vu", e.isIntersecting); clearTimeout(vague); if (e.isIntersecting) { l.classList.add("vague"); vague = setTimeout(() => l.classList.remove("vague"), 3200); } }), { threshold: 0.35 }); vu.observe(l);
    // l'œuvre choisie : sous la souris ou au clavier ; au téléphone, celle qui s'arrête en tête de rangée
    let choisie = null, xs = null, arret = 0;
    const cartes = () => [...l.querySelectorAll(".xp-c")];
    const tr = l.classList.contains("tr"), calme = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const choisir = (c) => { if (!c || c === choisie) return; const C = cartes(), av = tr && choisie && !calme ? C.map((x) => x.getBoundingClientRect().left) : null; choisie?.classList.remove("ch"); choisie = c; c.classList.add("ch"); onChoix?.(C.indexOf(c));
      // sur la tranche : les places changent d'un coup, puis chacun glisse de l'ancienne à la nouvelle (rien que transform, rien à recalculer)
      if (av) { const ec = l.getBoundingClientRect().width / l.offsetWidth || 1, ap = C.map((x) => x.getBoundingClientRect().left); C.forEach((x, i) => { const d = (av[i] - ap[i]) / ec; if (Math.abs(d) > 0.5) x.animate([{ transform: `translateX(${d}px)` }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.2,.85,.25,1)" }); });
        const L = l.getBoundingClientRect(), r = c.getBoundingClientRect(), m = 24; if (r.right > L.right - m) l.scrollBy({ left: r.right - L.right + m, behavior: "smooth" }); else if (r.left < L.left + m) l.scrollBy({ left: r.left - L.left - m, behavior: "smooth" }); } };
    const tete = () => { const C = cartes(); if (!C.length) return; if (!xs || xs.length !== C.length) { const o = l.getBoundingClientRect().left - l.scrollLeft; xs = C.map((c) => c.getBoundingClientRect().left - o); }
      const pad = xs[0], fin = l.scrollLeft >= l.scrollWidth - l.clientWidth - 4 && l.scrollLeft > 4, x = l.scrollLeft; let b = 0, d = Infinity; xs.forEach((v, i) => { const e = Math.abs(v - pad - x); if (e < d) { d = e; b = i; } }); choisir(C[fin ? C.length - 1 : b]); };
    if (tr) { choisir(cartes()[0]); // au doigt : un premier toucher sort l'œuvre du rang, le suivant l'ouvre
      const premier = (e) => { const c = e.target.closest?.(".xp-c"); if (c && c !== choisie && e.detail && e.pointerType !== "mouse") { e.preventDefault(); e.stopPropagation(); choisir(c); } }; l.addEventListener("click", premier, true); A.push([l, "click", premier, true]); }
    else if (choisit) { if (l.classList.contains("mi") && l.scrollWidth <= l.clientWidth + 4) choisir(cartes()[cartes().length >> 1]); else tete(); pose_(l, "scroll", () => { clearTimeout(arret); arret = setTimeout(tete, 90); }); pose_(window, "resize", () => { xs = null; }); }
    if (choisit || tr) { pose_(l, "pointerover", (e) => { if (e.pointerType === "mouse") { clearTimeout(arret); choisir(e.target.closest?.(".xp-c")); } }); pose_(l, "focusin", (e) => { if (e.target.matches?.(":focus-visible")) choisir(e.target.closest(".xp-c")); }); }
    // pendant qu'on glisse, la lumière attend : toute la place au geste
    let gl = 0; pose_(l, "scroll", () => { if (!gl) l.classList.add("gl"); clearTimeout(gl); gl = setTimeout(() => { gl = 0; l.classList.remove("gl"); }, 140); });
    return () => { clearTimeout(vague); clearTimeout(arret); vu.disconnect(); clearTimeout(gl); A.forEach(([x, k, f, o]) => x.removeEventListener(k, f, o)); l.classList.remove("vu", "vague", "gl"); l.querySelectorAll(".ch").forEach((x) => x.classList.remove("ch")); };
  }, [reflet, vedette, carte.marque, posees, fond, cle]); // eslint-disable-line react-hooks/exhaustive-deps
}
export const Lumiere = () => <span className="xp-lu" aria-hidden="true"><i /></span>;
