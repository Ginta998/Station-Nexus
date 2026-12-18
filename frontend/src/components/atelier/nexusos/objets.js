import { useLayoutEffect, useRef, useState } from "react";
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

// un objet de face (couverture du livre, boîte de la cassette), à la hauteur de sa place (--z est hérité par .ax-face)
export function ObjetFace({ b, cover, className = "" }) {
  const [r, z] = useEchelle(350);
  return <span className={"wob-face " + className} ref={r} style={{ "--z": z, "--zv": z }}><Face b={b} cover={cover} st={null} /></span>;
}

// l'étagère : les tranches côte à côte, posées sur la planche
export function ObjetsEtagere({ livres, covers = {}, onOpen, prog = {} }) {
  const [r, z] = useEchelle(352, 0.18, 0.9);
  return (<div className="wob-et" ref={r}>
    <div className="wob-r" style={{ zoom: z }}>{livres.map((b) => <span key={b.id} className="wob-v" data-stop>
      <Volume b={b} cover={covers[b.id]} onPick={() => onOpen(b)} st={null} />
      {prog[b.id]?.page > 0 && <i className="wob-p" style={{ width: Math.round(((prog[b.id].page + 1) / Math.max(1, prog[b.id].pages)) * 100) + "%" }} />}
    </span>)}</div>
    <i className="wob-planche" aria-hidden="true" />
  </div>);
}
