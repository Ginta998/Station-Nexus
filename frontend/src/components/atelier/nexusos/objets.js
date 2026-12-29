import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Face, Volume } from "@/components/atelier/AlexCore";

// 18 déc. (Brichel) : les widgets Alexandrie et Cinéma montrent les vrais objets, les mêmes que sur les rayonnages :
// la couverture d'un livre ou la boîte d'une cassette (Face), ou l'étagère avec leurs tranches (Volume).
// Les objets gardent leurs vraies proportions : on les met simplement à l'échelle de la place du widget.
function useEchelle(base, min = 0.18, max = 1) {
  const r = useRef(null); const [z, setZ] = useState(0.4);
  useLayoutEffect(() => {
    const n = r.current; if (!n) return undefined;
    const f = () => { const h = n.clientHeight; if (h > 0) setZ(Math.max(min, Math.min(max, h / base))); };
    f(); const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(f) : null; ro?.observe(n);
    return () => ro?.disconnect();
  }, [base, min, max]);
  return [r, z];
}

// 22 déc. : l'échelle se règle sur ce que la place contient vraiment (une cassette plus haute que prévu était coupée en haut) :
// on part grand, puis on réduit tant que le contenu dépasse. Marche pareil sur tous les navigateurs, iPhone compris.
export function useTient(max = 0.9, dep = 0) {
  const r = useRef(null); const [z, setZ] = useState(max);
  useLayoutEffect(() => {
    const n = r.current; if (!n) return undefined; let der = "";
    const f = () => { const c = [...n.children].find((x) => x.style && "zoom" in x.style && x.tagName !== "I"); if (!c || n.clientHeight < 8) return; const cle = n.clientHeight + "x" + n.clientWidth; if (cle === der) return; der = cle;
      let k = max; c.style.zoom = k; for (let i = 0; i < 9; i++) { const h = n.clientHeight / Math.max(1, n.scrollHeight), w = c.scrollWidth > c.clientWidth + 1 || n.classList.contains("wob-et") ? 1 : n.clientWidth / Math.max(1, n.scrollWidth); const q = Math.min(h, w); if (q > 0.995) break; k = Math.max(0.1, k * q * 0.985); c.style.zoom = k; } setZ(k); };
    f(); const t = setTimeout(() => { der = ""; f(); }, 450); const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(f) : null; ro?.observe(n);
    return () => { clearTimeout(t); ro?.disconnect(); };
  }, [max, dep]);
  return [r, z];
}

// un objet de face (couverture du livre, boîte de la cassette), à la hauteur de sa place (--z est hérité par .ax-face)
// une image qui ne répond plus : le livre garde sa couverture dessinée, avec son titre (jamais un livre tout noir)
const RATES = new Set();
export function ObjetFace({ b, cover: cv, className = "" }) {
  const [r, z] = useEchelle(350); const [, maj] = useState(0); const cover = cv && !RATES.has(cv) ? cv : "";
  useEffect(() => { if (!cover) return undefined; let ok = true; const im = new Image(); im.onerror = () => { RATES.add(cover); if (ok) maj((n) => n + 1); }; im.src = cover; return () => { ok = false; }; }, [cover]);
  return <span className={"wob-face " + className} ref={r} style={{ "--z": z, "--zv": z }}><Face b={b} cover={cover} st={null} /></span>;
}

// 29 déc. (Brichel : « les livres sont beaucoup trop petits pour bien les sélectionner ») : l'étagère de tes livres, de face, à la hauteur du widget ;
// on la fait glisser, on touche une couverture. En grand, deux rangées.
export function ObjetsFaces({ livres, covers = {}, onOpen, prog = {}, rangs = 1 }) {
  return (<div className="wob-fs" style={{ "--rg": rangs }}>{livres.map((b) => <button key={b.id} className="wob-f1" data-stop onClick={() => onOpen(b)} aria-label={b.title}>
    <ObjetFace b={b} cover={covers[b.id]} />{prog[b.id]?.page > 0 && <i className="wob-p" style={{ width: Math.round(((prog[b.id].page + 1) / Math.max(1, prog[b.id].pages)) * 100) + "%" }} />}</button>)}</div>);
}

// l'étagère : les tranches côte à côte, posées sur la planche
// 29 déc. (Brichel) : toujours de profil, un livre après l'autre comme dans Alexandrie, mais plus gros dans la même place :
// des tranches plus courtes et plus larges, donc agrandies ; on les touche sans viser
export function ObjetsEtagere({ livres, covers = {}, onOpen, prog = {} }) {
  const [r, z] = useTient(1.6, livres.length);
  return (<div className="wob-et" ref={r}>
    <div className="wob-r" style={{ zoom: z }}>{livres.map((b) => <span key={b.id} className="wob-v" data-stop>
      <Volume b={b} cover={covers[b.id]} onPick={() => onOpen(b)} st={null} trapu />
      {prog[b.id]?.page > 0 && <i className="wob-p" style={{ width: Math.round(((prog[b.id].page + 1) / Math.max(1, prog[b.id].pages)) * 100) + "%" }} />}
    </span>)}</div>
    <i className="wob-planche" aria-hidden="true" />
  </div>);
}
