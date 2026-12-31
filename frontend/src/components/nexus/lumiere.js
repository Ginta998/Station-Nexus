// La lumière et l'œuvre choisie (31 déc. 2026).
// Deux familles : la carte reste droite et une lumière passe dessus (inspiré de Steam Big Picture et des thèmes Deck de TheRensei, licence MIT) ;
// ou la lampe est fixe et c'est la carte qui bouge dessous (reflet, image qui glisse, inclinaison sous le doigt).
// On lit les places au départ du geste, puis on écrit : rien que transform et translate, et seulement pour ce qui est à l'écran.
import { useEffect } from "react";

const calme = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
export function useLumiere(ref, carte, touche, cle, onChoix) {
  const { reflet, vedette, pose: posees, fond } = carte, physique = ["vif", "irise", "doux"].includes(reflet), choisit = vedette !== "aucune" || posees !== "droites" || fond === "oeuvre" || reflet === "passe";
  useEffect(() => {
    const l = ref.current; if (!l) return undefined;
    const doux = calme(), O = { passive: true }, A = [], pose_ = (x, k, f) => { x.addEventListener(k, f, O); A.push([x, k, f]); };
    let vague = 0;
    const vu = new IntersectionObserver((E) => E.forEach((e) => { l.classList.toggle("vu", e.isIntersecting); clearTimeout(vague); if (e.isIntersecting) { l.classList.add("vague"); vague = setTimeout(() => l.classList.remove("vague"), 3200); lance(); } }), { threshold: 0.35 }); vu.observe(l);
    // l'œuvre choisie : sous la souris ou au clavier ; au téléphone, celle qui s'arrête en tête de rangée
    let choisie = null, xs = null, arret = 0;
    const cartes = () => [...l.querySelectorAll(".xp-c")];
    const choisir = (c) => { if (!c || c === choisie) return; choisie?.classList.remove("ch"); choisie = c; c.classList.add("ch"); onChoix?.(cartes().indexOf(c)); };
    const tete = () => { const C = cartes(); if (!C.length) return; if (!xs || xs.length !== C.length) { const o = l.getBoundingClientRect().left - l.scrollLeft; xs = C.map((c) => c.getBoundingClientRect().left - o); }
      const pad = xs[0], fin = l.scrollLeft >= l.scrollWidth - l.clientWidth - 4 && l.scrollLeft > 4, x = l.scrollLeft; let b = 0, d = Infinity; xs.forEach((v, i) => { const e = Math.abs(v - pad - x); if (e < d) { d = e; b = i; } }); choisir(C[fin ? C.length - 1 : b]); };
    if (choisit) { tete(); pose_(l, "scroll", () => { clearTimeout(arret); arret = setTimeout(tete, 90); }); pose_(l, "pointerover", (e) => { if (e.pointerType === "mouse") { clearTimeout(arret); choisir(e.target.closest?.(".xp-c")); } }); pose_(l, "focusin", (e) => choisir(e.target.closest?.(".xp-c"))); pose_(window, "resize", () => { xs = null; }); }
    // la carte qui bouge sous la lampe
    let fin = 0, raf = 0, mx = 0, tenu = null, P = [], X0 = 0, W = 1; const fort = reflet === "doux" ? 0.8 : 1, actif = physique && !doux;
    const lit = () => { W = window.innerWidth; X0 = l.scrollLeft; P = cartes().map((c) => { const r = c.getBoundingClientRect(); return { c, x: r.left, w: r.width, q: c.querySelector(".xp-lu>i"), im: c.querySelector(".xp-cadre>.xp-im") }; }); };
    const ecrit = () => { const d = l.scrollLeft - X0;
      for (const o of P) { const x = o.x - d; if (x + o.w < -40 || x > W + 40) continue; const p = ((x + o.w / 2) / W - 0.5) * 2, g = o.c === tenu ? o.c._g : (mx - p) * 1.05 + 0.12;
        if (o.q) o.q.style.transform = `translate3d(${(g * 56 * fort).toFixed(2)}%,0,0)`; if (o.im) o.im.style.translate = `${(-p * 3).toFixed(2)}% 0`; }
    };
    const tour = (t) => { ecrit(); raf = t < fin ? requestAnimationFrame(tour) : 0; };
    function lance() { if (!actif) return; fin = performance.now() + 140; if (!raf) { lit(); raf = requestAnimationFrame(tour); } }
    const incline = (e) => { const c = e.target.closest?.(".xp-c"); if (!c || touche === "aucun") return; const v = c.querySelector(".xp-v:not(.obj)"); if (tenu && tenu !== c) lache();
      const q = c.getBoundingClientRect(), h = (v || c).offsetHeight || q.height, x = Math.max(-1, Math.min(1, ((e.clientX - q.left) / q.width - 0.5) * 2)), y = Math.max(-1, Math.min(1, ((e.clientY - q.top) / h - 0.5) * 2)), k = e.pointerType === "mouse" ? 0.62 : 1;
      tenu = c; c._g = x * 0.8; if (v) { v.classList.add("ti"); v.style.transform = `perspective(900px) rotateX(${(-y * 9 * k).toFixed(2)}deg) rotateY(${(x * 13 * k).toFixed(2)}deg)`; } lance(); };
    const lache = () => { if (!tenu) return; const v = tenu.querySelector(".xp-v"); if (v) { v.style.transform = ""; v.classList.remove("ti"); } tenu = null; lance(); };
    const libre = !touche || touche === "leve" || touche === "reflet";
    if (actif) {
      pose_(l, "scroll", lance); pose_(window, "resize", lance);
      pose_(l, "pointermove", (e) => { if (e.pointerType === "mouse") { mx = (e.clientX / window.innerWidth - 0.5) * 2; if (libre && e.target.closest?.(".xp-c")) incline(e); else { if (tenu) lache(); lance(); } } else if (tenu) incline(e); });
      pose_(l, "pointerdown", (e) => { if (e.pointerType !== "mouse") incline(e); }); ["pointerup", "pointercancel", "pointerleave"].forEach((k) => pose_(l, k, lache)); lance();
    }
    return () => { cancelAnimationFrame(raf); clearTimeout(vague); clearTimeout(arret); vu.disconnect(); A.forEach(([x, k, f]) => x.removeEventListener(k, f)); l.classList.remove("vu", "vague"); l.querySelectorAll(".ch").forEach((x) => x.classList.remove("ch")); l.querySelectorAll(".xp-lu>i,.xp-v").forEach((x) => { x.style.transform = ""; }); l.querySelectorAll(".xp-im").forEach((x) => { x.style.translate = ""; }); };
  }, [reflet, vedette, posees, fond, touche, cle]); // eslint-disable-line react-hooks/exhaustive-deps
}
export const Lumiere = () => <span className="xp-lu" aria-hidden="true"><i /><i /><u /></span>;
