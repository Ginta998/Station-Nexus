import { useEffect } from "react";
import { poserVideo, bougePage, bougeFond, portrait } from "@/components/affiche/AfficheVive";

// Dans le monde d'une œuvre, son affiche apparaît sous quarante formes (le fond, une carte, une fenêtre, un cadre…).
// Plutôt que de toucher à chaque monde : on cherche, sur l'écran montré, le fond de l'affiche s'il est net, et c'est lui qui bouge ;
// sinon la plus grande surface qui porte l'affiche debout. Une seule vidéo à la fois. Un fond flou reste une image.
const net = (e, racine) => { for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x), b = /blur\(([\d.]+)px/.exec(s.filter); if (s.display === "none" || s.visibility === "hidden" || +s.opacity < 0.14 || (b && +b[1] > 3)) return false; if (x === racine) break; } return true; };
export default function MondeVivant({ racine, it, cover, bg }) {
  useEffect(() => {
    const R = racine.current; if (!R || !(bougePage(it) || bougeFond(it))) return undefined;
    const fond = bougeFond(it) && bg && bg !== cover ? bg : ""; let cible = null, retire = null, id = 0, avant = "", premiere = true, mort = false;
    const porte = (e, u) => !!u && ((e.style?.backgroundImage || "").includes(u) || (e.tagName === "IMG" && e.getAttribute("src") === u));
    const lacher = () => { retire?.(); retire = null; if (cible) { cible.boite.style.isolation = avant; cible = null; } };
    const plusGrand = (u, bon) => { let m = null, am = 0; R.querySelectorAll('[style*="background-image"],img').forEach((e) => { if (!porte(e, u)) return; const r = e.getBoundingClientRect(), a = r.width * r.height; if (a <= am || !bon(r) || !net(e, R)) return; m = e; am = a; }); return m; };
    const chercher = () => { id = 0; if (mort) return; const vw = window.innerWidth, vh = window.innerHeight; if (cible && (!cible.e.isConnected || !porte(cible.e, cible.u))) lacher();
      const f = plusGrand(fond, (r) => r.width * r.height > vw * vh * 0.3), m = f || (bougePage(it) ? plusGrand(cover, (r) => r.width >= 110 && r.height >= 150 && r.width <= r.height * 1.05 && r.right > 20 && r.left < vw - 20) : null);
      if (!m) { if (cible && !net(cible.e, R)) lacher(); return; } if (cible?.e === m) return; lacher(); const boite = m.tagName === "IMG" ? m.parentElement : m; cible = { e: m, boite, u: f ? fond : cover }; const s = getComputedStyle(boite); avant = boite.style.isolation; boite.style.isolation = "isolate"; if (s.position === "static") boite.style.position = "relative"; if (s.overflow === "visible" && s.clipPath === "none") boite.style.overflow = "clip";
      retire = poserVideo(boite, it, f ? (portrait() ? "fond_v" : "fond") : "affiche", { entree: premiere && !f, z: m.tagName === "IMG" ? 0 : -1 }); premiere = false; };
    const bientot = () => { if (!id) id = setTimeout(chercher, 260); };
    const mo = new MutationObserver((L) => { if (L.some((x) => x.type !== "childList" ? x.target !== cible?.boite && x.target.tagName !== "VIDEO" : x.target !== cible?.boite)) bientot(); }); mo.observe(R, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "style"] }); window.addEventListener("resize", bientot); id = setTimeout(chercher, 500);
    return () => { mort = true; clearTimeout(id); mo.disconnect(); window.removeEventListener("resize", bientot); lacher(); };
  }, [it?.id, it?.affiche?.v, it?.affiche?.film, it?.affiche?.film_fond, it?.affiche?.film_fond_v, cover, bg]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
