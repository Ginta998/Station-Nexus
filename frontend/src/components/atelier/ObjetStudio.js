import { useEffect, useMemo, useRef, useState } from "react";
import Box3D from "@/components/nexus/Box3D";
import { Volume, JaquetteFields, jaqPreview, jaqRel } from "@/components/atelier/AlexCore";
import "@/components/atelier/objetStudio.css";

// Créer un objet (1er janv. 2027, Brichel : « fixer la partie supérieure où il y a le livre… faire des sections, passer de l'une à l'autre
// facilement, sans doublon, et toujours avoir le retour de ce qu'on fait »).
// En haut, l'objet tel qu'il sera sur la Station : il ne bouge jamais. Dessous, une section à la fois.
const NOM = { codex: "Matière", cd: "Boîtier", tableau: "Cadre", bd: "Modèle", manga: "Modèle" };
const sections = (b, sp, plus) => {
  const f = jaqPreview(b, sp).format, rel = jaqRel(sp, f);
  return [["objet", "Objet"], ...(f === "vinyle" ? [] : [["modele", rel ? "Reliure" : NOM[f] || "Modèle"]]), ...(rel && sp.etui === "oui" ? [["etui", "Étui"]] : []), ["couleurs", f === "codex" ? "Couleur" : "Couleurs"], ["titre", "Titre"], ...plus.map(([k, n]) => [k, n])];
};
export default function ObjetStudio({ b, sp: sp0, setSp: poser, cover, formats = null, plus = [], actions = null, pied = null }) {
  // Chaque geste change l'objet tout de suite ; l'éditeur autour (toute la fiche de l'œuvre) ne suit qu'au repos : c'est lui qui rendait le menu lent
  const [sp, setLocal] = useState(sp0), R = useRef({ sp: sp0, du: false, t: 0 }).current, fn = useRef(poser); fn.current = poser;
  const verser = () => { clearTimeout(R.t); if (R.du) { R.du = false; fn.current(R.sp); } };
  const setSp = (f) => { const n = typeof f === "function" ? f(R.sp) : f; R.sp = n; R.du = true; setLocal(n); clearTimeout(R.t); R.t = setTimeout(verser, 350); };
  const V = useRef(verser); V.current = verser;
  useEffect(() => { const e = JSON.stringify(sp0); if (!R.du && e !== JSON.stringify(R.sp)) { R.sp = sp0; setLocal(sp0); } }, [sp0, R]);
  // avant d'appuyer ailleurs (Enregistrer, Fermer), tout est déjà versé
  const boite = useRef(null);
  useEffect(() => { const h = (e) => { if (!boite.current?.contains(e.target)) V.current(); }; window.addEventListener("pointerdown", h, true); window.addEventListener("keydown", h, true); return () => { window.removeEventListener("pointerdown", h, true); window.removeEventListener("keydown", h, true); V.current(); }; }, []);
  const S = sections(b, sp, plus), [sec, setSec] = useState("objet"), s = S.some(([k]) => k === sec) ? sec : "objet", corps = useRef(null), nav = useRef(null);
  const prev = useMemo(() => jaqPreview(b, sp), [b.id, b.title, b.sub, b.kind, b.format, sp]); // eslint-disable-line react-hooks/exhaustive-deps
  const etui = jaqRel(sp, prev.format) && sp.etui === "oui", autre = plus.find(([k]) => k === s);
  const va = (k) => { setSec(k); const n = nav.current, e = n?.querySelector(`[data-k="${k}"]`); if (e) n.scrollTo({ left: e.offsetLeft - (n.clientWidth - e.offsetWidth) / 2, behavior: "smooth" }); const c = boite.current; if (c && c.getBoundingClientRect().top < 0) c.scrollIntoView({ block: "start" }); corps.current?.scrollTo?.({ top: 0 }); };
  return (
    <div className="ob-st" ref={boite}>
      <div className="ob-haut">
        <button type="button" className={"ob-vue jq-prev f-" + prev.format + (etui ? " av-etui" : "")} onClick={() => window.dispatchEvent(new CustomEvent("nx-objet", { detail: { b: prev, cover } }))} aria-label="Le voir en grand et le tourner" data-testid="editor-objet-3d">
          <span className="ob-o"><Box3D b={prev} cover={cover} leger /></span>
          {etui ? <span className="ob-o seul"><Box3D b={prev} cover={cover} leger etui={false} /></span> : !["tableau", "vinyle", "cd"].includes(prev.format) && <span className="ob-tr" aria-hidden="true" inert=""><Volume b={prev} cover={cover} /></span>}
        </button>
        <nav className="ob-nav" role="tablist" aria-label="Les sections de l'objet" ref={nav}>{S.map(([k, n]) => <button key={k} type="button" role="tab" data-k={k} aria-selected={s === k} onClick={() => va(k)} data-testid={"objet-sec-" + k}>{n}</button>)}</nav>
      </div>
      <div className="ob-corps" ref={corps} key={s}>
        {autre ? autre[2] : <JaquetteFields b={b} sp={sp} setSp={setSp} cover={cover} formats={formats} sec={s} />}
        {s === "objet" && actions}
      </div>
      {pied && pied(() => { verser(); return R.sp; })}
    </div>
  );
}
