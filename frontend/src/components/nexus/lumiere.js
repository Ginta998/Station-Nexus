// La lumière et l'œuvre choisie (31 déc. 2026). La carte reste droite, une lumière passe dessus (inspiré de Steam Big Picture et des thèmes Deck de TheRensei, licence MIT).
// Le dessin « Carte à tenir » garde la première version : la carte s'incline sous le doigt et c'est elle qui bouge sous la lampe. Partout ailleurs, elle reste droite.
import { useEffect } from "react";

// la teinte (0 à 360) de la couleur du thème : « Signal » en tire celles des objets
function teinte(e) {
  try { const x = document.createElement("canvas").getContext("2d"); x.fillStyle = getComputedStyle(e).getPropertyValue("--brand").trim() || "#3f86ff"; x.fillRect(0, 0, 1, 1); const [r, g, b] = x.getImageData(0, 0, 1, 1).data, M = Math.max(r, g, b), d = M - Math.min(r, g, b); if (!d) return 213;
    return Math.round(((M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60)); } catch (_) { return 213; }
}
export function useLumiere(ref, carte, cle, onChoix) {
  const { reflet, vedette, pose: posees, fond } = carte, choisit = vedette !== "aucune" || carte.marque !== "aucun" || posees !== "droites" || fond === "oeuvre" || reflet !== "aucun";
  useEffect(() => {
    const l = ref.current; if (!l) return undefined;
    const O = { passive: true }, A = [], pose_ = (x, k, f) => { x.addEventListener(k, f, O); A.push([x, k, f]); };
    // les images de la rangée sont chargées et décodées dès qu'elle paraît, une à une, pendant les temps morts : au premier geste, tout est prêt
    let vif = true, prep = 0; const pret = () => { if (prep) return; prep = 1; const I = [...l.querySelectorAll(".xp-cadre>img,.xp-rf img")], tm = window.requestIdleCallback || ((f) => setTimeout(f, 60)); const suit = () => { const i = I.shift(); if (!i || !vif) return; i.loading = "eager"; (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(() => tm(suit)); }; tm(suit); };
    let vague = 0;
    const vu = new IntersectionObserver((E) => E.forEach((e) => { l.classList.toggle("vu", e.isIntersecting); clearTimeout(vague); if (e.isIntersecting) { pret(); l.classList.add("vague"); vague = setTimeout(() => l.classList.remove("vague"), 3200); } }), { threshold: 0.35 }); vu.observe(l);
    if (carte.dessin === "signal") l.style.setProperty("--sig", String(teinte(l) - 38));
    // l'œuvre choisie : sous la souris ou au clavier ; au téléphone, celle qui s'arrête en tête de rangée
    let choisie = null, xs = null, arret = 0;
    const cartes = () => [...l.querySelectorAll(".xp-c")];
    const tr = l.classList.contains("tr"), calme = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const choisir = (c) => { if (!c || c === choisie) return; const C = cartes(), av = tr && choisie && !calme ? C.map((x) => x.getBoundingClientRect().left) : null; choisie?.classList.remove("ch"); choisie = c; c.classList.add("ch"); onChoix?.(C.indexOf(c));
      // sur la tranche : les places changent d'un coup, puis chacun glisse de l'ancienne à la nouvelle (rien que transform, rien à recalculer)
      if (av) { const ec = l.getBoundingClientRect().width / l.offsetWidth || 1, ap = C.map((x) => x.getBoundingClientRect().left); C.forEach((x, i) => { const d = (av[i] - ap[i]) / ec; if (Math.abs(d) > 0.5) x.animate([{ transform: `translateX(${d}px)` }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.2,.85,.25,1)" }); });
        const L = l.getBoundingClientRect(), r = c.getBoundingClientRect(), m = 24; if (r.right > L.right - m) l.scrollBy({ left: r.right - L.right + m, behavior: "smooth" }); else if (r.left < L.left + m) l.scrollBy({ left: r.left - L.left - m, behavior: "smooth" }); } };
    // le repère suit le bord gauche, puis traverse l'écran sur la fin de la course : même avec deux ou trois œuvres, chacune peut être choisie
    const tete = () => { const C = cartes(); if (!C.length) return; if (!xs || xs.length !== C.length) { const o = l.getBoundingClientRect().left - l.scrollLeft; xs = C.map((c) => { const r = c.getBoundingClientRect(); return [r.left - o, r.right - o]; }); }
      const x = l.scrollLeft, max = l.scrollWidth - l.clientWidth, pas = Math.min(max, l.clientWidth), t = max > 4 ? Math.max(0, (x - max + pas) / pas) : 0, y = x + xs[0][0] + 6 + t * (xs[C.length - 1][1] - max - xs[0][0] - 12); let b = 0, d = Infinity; xs.forEach(([u, v], i) => { const e = y < u ? u - y : y > v ? y - v : 0; if (e < d) { d = e; b = i; } }); choisir(C[b]); };
    if (tr) { choisir(cartes()[0]); // au doigt : un premier toucher sort l'œuvre du rang, le suivant l'ouvre
      const premier = (e) => { const c = e.target.closest?.(".xp-c"); if (c && c !== choisie && e.detail && e.pointerType !== "mouse") { e.preventDefault(); e.stopPropagation(); choisir(c); } }; l.addEventListener("click", premier, true); A.push([l, "click", premier, true]); }
    else if (choisit) { if (l.classList.contains("mi") && l.scrollWidth <= l.clientWidth + 4) choisir(cartes()[cartes().length >> 1]); else tete(); pose_(l, "scroll", () => { clearTimeout(arret); arret = setTimeout(tete, 90); }); pose_(window, "resize", () => { xs = null; }); }
    if (choisit || tr) { pose_(l, "pointerover", (e) => { if (e.pointerType === "mouse") { clearTimeout(arret); choisir(e.target.closest?.(".xp-c")); } }); pose_(l, "focusin", (e) => { if (e.target.matches?.(":focus-visible")) choisir(e.target.closest(".xp-c")); }); }
    if (choisit && !tr) pose_(l, "pointerdown", (e) => { if (e.pointerType !== "mouse" && l.scrollWidth <= l.clientWidth + 4) choisir(e.target.closest?.(".xp-c")); });
    // « Carte à tenir » : on lit les places au départ du geste, puis on n'écrit que des transform
    let fin = 0, raf = 0, mx = 0, tenu = null, P = [], X0 = 0, W = 1; const tient = carte.dessin === "carte" && !tr && !calme;
    const lit = () => { W = window.innerWidth; X0 = l.scrollLeft; P = cartes().map((c) => { const r = c.getBoundingClientRect(); return { c, x: r.left, w: r.width, q: c.querySelector(".xp-lu>i"), im: c.querySelector(".xp-cadre>.xp-im") }; }); };
    const ecrit = () => { const d = l.scrollLeft - X0; for (const o of P) { const x = o.x - d; if (x + o.w < -40 || x > W + 40) continue; const p = ((x + o.w / 2) / W - 0.5) * 2, g = o.c === tenu ? o.c._g : (mx - p) * 1.05 + 0.12; if (o.q) o.q.style.transform = `translate3d(${(g * 56).toFixed(2)}%,0,0)`; if (o.im) o.im.style.translate = `${(-p * 3).toFixed(2)}% 0`; } };
    const tour = (t) => { ecrit(); raf = t < fin ? requestAnimationFrame(tour) : 0; };
    const lance = () => { fin = performance.now() + 140; if (!raf) { lit(); raf = requestAnimationFrame(tour); } };
    const lache = () => { if (!tenu) return; const v = tenu.querySelector(".xp-v"); if (v) { v.style.transform = ""; v.classList.remove("ti"); } tenu = null; lance(); };
    const incline = (e) => { const c = e.target.closest?.(".xp-c"); if (!c) return; const v = c.querySelector(".xp-v:not(.obj)"); if (tenu && tenu !== c) lache();
      const q = c.getBoundingClientRect(), h = (v || c).offsetHeight || q.height, x = Math.max(-1, Math.min(1, ((e.clientX - q.left) / q.width - 0.5) * 2)), y = Math.max(-1, Math.min(1, ((e.clientY - q.top) / h - 0.5) * 2)), k = e.pointerType === "mouse" ? 0.7 : 1;
      tenu = c; c._g = x * 0.8; if (v) { v.classList.add("ti"); v.style.transform = `perspective(900px) rotateX(${(-y * 9 * k).toFixed(2)}deg) rotateY(${(x * 13 * k).toFixed(2)}deg)`; } lance(); };
    const souris = window.matchMedia?.("(hover:hover) and (pointer:fine)").matches; // au doigt, la rangée glisse seule : la lumière ne bouge que sous le doigt posé (25 à 40 images par seconde sinon)
    if (tient) { if (souris) pose_(l, "scroll", lance); pose_(window, "resize", lance); pose_(l, "pointerdown", (e) => { if (e.pointerType !== "mouse") incline(e); }); ["pointerup", "pointercancel", "pointerleave"].forEach((k) => pose_(l, k, lache)); lance();
      pose_(l, "pointermove", (e) => { if (e.pointerType === "mouse") { mx = (e.clientX / window.innerWidth - 0.5) * 2; if (e.target.closest?.(".xp-c")) incline(e); else { lache(); lance(); } } else if (tenu) incline(e); }); }
    // pendant qu'on glisse, la lumière attend : toute la place au geste
    let gl = 0; pose_(l, "scroll", () => { if (!gl) l.classList.add("gl"); clearTimeout(gl); gl = setTimeout(() => { gl = 0; l.classList.remove("gl"); }, 140); });
    return () => { vif = false; cancelAnimationFrame(raf); l.querySelectorAll(".xp-lu>i,.xp-v").forEach((x) => { x.style.transform = ""; }); l.querySelectorAll(".xp-im").forEach((x) => { x.style.translate = ""; }); clearTimeout(vague); clearTimeout(arret); vu.disconnect(); clearTimeout(gl); A.forEach(([x, k, f, o]) => x.removeEventListener(k, f, o)); l.classList.remove("vu", "vague", "gl"); l.querySelectorAll(".ch").forEach((x) => x.classList.remove("ch")); };
  }, [reflet, vedette, carte.marque, carte.dessin, posees, fond, cle]); // eslint-disable-line react-hooks/exhaustive-deps
}
export const Lumiere = () => <span className="xp-lu" aria-hidden="true"><i /></span>;
