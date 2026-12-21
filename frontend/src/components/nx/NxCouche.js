import { useCallback, useEffect, useState } from "react";
import { nxActif, cristalDe } from "@/lib/nx";
import { prive, grille } from "@/lib/prives";
import { playMoment } from "@/lib/sound";
import { eco } from "@/lib/eco";
import "@/components/nx/nx.css";

/* La couche NX : la technologie d'Élise posée sur toute la Station (21 déc.).
   La magie n'est jamais seule, elle est toujours mécanisée : chaque objet est alimenté par un cristal NX, une lumière
   vit à l'intérieur, un objet touché s'éveille, et les grands moments (publication, premier achat, quête accomplie) sont scellés.
   Rien ne change dans la Station elle-même : la couche observe et habille. Le mode économe et « moins d'animations » la calment. */

const calme = () => eco() || (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);

// le cristal d'un artefact, en style prêt à poser (le pack de cristaux ; sans lui, un cristal dessiné en CSS)
export function cristalStyle(cle, taille = 18) {
  const g = grille("cristaux"), u = prive("cristaux.webp"); if (!g || !u) return null;
  const i = cristalDe(cle) % g.n, rows = Math.ceil(g.n / g.cols);
  return { backgroundImage: `url(${u})`, backgroundSize: `${g.cols * taille}px ${rows * taille}px`, backgroundPosition: `${-(i % g.cols) * taille}px ${-Math.floor(i / g.cols) * taille}px`, width: taille, height: taille };
}
// la teinte du cristal (pour la lumière intérieure de l'objet qu'il alimente)
const TEINTES = ["#ff5fa2", "#4fd1a1", "#ffd54a", "#e9c14a", "#ff6a5a", "#4fd1b8", "#7fb6ff", "#c86bff", "#ff8fb8", "#ffb84a", "#9fe34a", "#3fc9a8", "#46c6d8", "#6aa8ff", "#7d8cff", "#d07bff"];
export const teinteDe = (cle) => TEINTES[cristalDe(cle) % TEINTES.length];

const MOTS = { publie: ["Scellé", "Publication"], achat: ["Scellé", "Premier achat"], quete: ["Scellé", "Quête accomplie"] };
const RUNES = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";

function Sceau({ m, fin }) {
  const [quoi, sous] = MOTS[m.quoi] || ["Scellé", ""];
  const glare = prive("glare-02.webp") || prive("glare-01.webp"), glare2 = prive("glare-05.webp") || prive("glare-03.webp");
  const cr = cristalStyle(m.quoi + (m.titre || ""), 88);
  useEffect(() => { const t = setTimeout(fin, calme() ? 1600 : 3000); return () => clearTimeout(t); }, [fin]);
  return (
    <div className={"nx-sceau" + (calme() ? " calme" : "") + (m.quoi === "quete" ? " quete" : "")} role="status" aria-live="polite" onClick={fin} data-testid="nx-sceau">
      {glare && <img className="nx-sc-glare" src={glare} alt="" aria-hidden="true" />}
      {glare2 && <img className="nx-sc-glare b" src={glare2} alt="" aria-hidden="true" />}
      <div className="nx-sc-mecanisme" aria-hidden="true">
        <svg className="nx-sc-roue" viewBox="0 0 200 200"><path d={roue(100, 100, 92, 82, 36)} /></svg>
        <svg className="nx-sc-runes" viewBox="0 0 200 200"><defs><path id="nx-sc-c" d="M100,100 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0" /></defs>
          <text><textPath href="#nx-sc-c">{RUNES + " " + RUNES.slice(0, 8)}</textPath></text></svg>
        <svg className="nx-sc-roue b" viewBox="0 0 200 200"><path d={roue(100, 100, 58, 52, 18)} /></svg>
        <i className="nx-sc-noyau">{cr ? <i className="nx-sc-cristal" style={cr} /> : <i className="nx-sc-cristal css" />}</i>
        {[0, 1, 2, 3].map((k) => <i key={k} className="nx-sc-piston" style={{ "--k": k }} />)}
      </div>
      <p className="nx-sc-mot"><b>{quoi}</b><span>{sous}</span>{m.titre ? <em>« {String(m.titre).slice(0, 60)} »</em> : null}</p>
      <p className="nx-sc-pied" aria-hidden="true">TECHNOLOGIE NX · ÉLISE · STATION NEXUS</p>
    </div>
  );
}
// une roue dentée : r1 au bout des dents, r2 au creux
function roue(cx, cy, r1, r2, n) {
  let d = ""; for (let i = 0; i < n * 2; i++) { const a0 = (i / (n * 2)) * Math.PI * 2, a1 = ((i + 1) / (n * 2)) * Math.PI * 2, r = i % 2 ? r2 : r1;
    const p = (a, rr) => `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
    d += (i ? "L" : "M") + p(a0, r) + "L" + p(a1, r); }
  return d + "Z";
}

export default function NxCouche() {
  const [on] = useState(nxActif);
  const [moment, setMoment] = useState(null);
  useEffect(() => {
    if (!on) return undefined;
    const R = document.documentElement; R.setAttribute("data-nx", "1");
    // 1. un objet touché s'éveille : un anneau mécanique et quelques runes partent du doigt
    let der = 0;
    const eveil = (e) => {
      const t = e.target && e.target.closest && e.target.closest("button,a,[role=button],[role=tab],[role=option],label,.nxo-fen,summary"); if (!t) return;
      const n = performance.now(); if (n - der < 70) return; der = n;
      const f = t.closest(".nxo-fen"); const c = f ? f.style.getPropertyValue("--nx-teinte") || "#7fdcff" : getComputedStyle(R).getPropertyValue("--brand").trim() || "#7fdcff";
      const el = document.createElement("i"); el.className = "nx-eveil" + (calme() ? " calme" : ""); el.style.left = e.clientX + "px"; el.style.top = e.clientY + "px"; el.style.setProperty("--c", c);
      if (!calme()) for (let k = 0; k < 6; k++) { const s = document.createElement("b"); s.textContent = RUNES[(Math.random() * RUNES.length) | 0]; s.style.setProperty("--a", k * 60 + Math.random() * 30 + "deg"); el.append(s); }
      document.body.append(el); setTimeout(() => el.remove(), 760);
    };
    window.addEventListener("pointerdown", eveil, { passive: true, capture: true });
    // 2. chaque artefact (fenêtre de l'Atelier) reçoit son cristal, sa teinte et sa lumière intérieure ; les incursions et les lancements sont repérés
    const habiller = () => {
      document.querySelectorAll(".nxo-fen:not([data-nx-ok])").forEach((f) => {
        const titre = f.querySelector(".nxo-titre b")?.textContent || "nx"; f.setAttribute("data-nx-ok", "1"); f.style.setProperty("--nx-teinte", teinteDe(titre));
        const T = f.querySelector(".nxo-titre"); if (T && !T.querySelector(".nx-cristal")) { const st = cristalStyle(titre, 18); const i = document.createElement("i"); i.className = "nx-cristal" + (st ? "" : " css"); i.setAttribute("aria-hidden", "true"); if (st) Object.assign(i.style, { ...st, width: "18px", height: "18px" }); const b = T.querySelector("b"); T.insertBefore(i, b); }
        if (!f.querySelector(".nx-veine")) { const v = document.createElement("i"); v.className = "nx-veine"; v.setAttribute("aria-hidden", "true"); f.append(v); }
      });
      R.classList.toggle("nx-incursion", !!document.querySelector(".inc-voile:not(.fin)"));
      R.classList.toggle("nx-lancement", !!document.querySelector(".nx-launchfx"));
    };
    habiller(); const mo = new MutationObserver(() => { cancelAnimationFrame(mo.r); mo.r = requestAnimationFrame(habiller); }); mo.observe(document.body, { childList: true, subtree: true });
    // 3. les moments scellés
    const scelle = (e) => { const d = e.detail || {}; if (!MOTS[d.quoi]) return; setMoment({ ...d, k: Date.now() }); try { playMoment("materialisation"); } catch (_) { /* rien */ } };
    window.addEventListener("nx-moment", scelle);
    return () => { R.removeAttribute("data-nx"); window.removeEventListener("pointerdown", eveil, { capture: true }); window.removeEventListener("nx-moment", scelle); mo.disconnect(); };
  }, [on]);
  const fin = useCallback(() => setMoment(null), []);
  if (!on || !moment) return null;
  return <Sceau key={moment.k} m={moment} fin={fin} />;
}
