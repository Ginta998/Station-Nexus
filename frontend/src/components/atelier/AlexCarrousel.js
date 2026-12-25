import { useEffect, useRef, useState } from "react";
import { IoPlay, IoChevronBack, IoChevronForward, IoDocumentTextOutline } from "react-icons/io5";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { ROOMS } from "@/data/alexandrie/meta";
import { Face } from "@/components/atelier/AlexCore";

// Le hall d'Alexandrie dans Nexus OS (repris de l'essai) : un grand carrousel des vrais volumes de la Station.
// Celui du centre est de face, ses voisins sont tournés. On le fait glisser au doigt ou à la souris, avec les flèches, la molette ou le clavier.
// Il ne tourne jamais tout seul. Dessous : la salle, le titre, le sous-titre, Lire (ou « Reprendre · page N ») et La notice.
export default function AlexCarrousel({ list, covers, prog, onOpen, onNotice, menu }) {
  const [c, setC] = useState(0); const n = list.length; const i = Math.min(c, Math.max(0, n - 1)); const b = list[i];
  const drag = useRef(null); const zone = useRef(null);
  const aller = (k) => setC(((k % n) + n) % n);
  useEffect(() => { const z = zone.current; if (!z) return undefined; let t = 0;
    const w = (e) => { if (Math.abs(e.deltaX) < Math.abs(e.deltaY) && !e.shiftKey) return; e.preventDefault(); if (Date.now() - t < 260) return; t = Date.now(); setC((v) => (((v + ((e.deltaX || e.deltaY) > 0 ? 1 : -1)) % n) + n) % n); };
    z.addEventListener("wheel", w, { passive: false }); return () => z.removeEventListener("wheel", w); }, [n]);
  if (!n) return null;
  const R = ROOMS.find((r) => r.key === b.room); const p = prog[b.id]; const going = p?.page > 0;
  const down = (e) => { if (e.button) return; drag.current = { x: e.clientX, c: i, moved: false }; };
  const move = (e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 6) d.moved = true; const k = d.c - Math.round(dx / 120); if (k !== i) aller(k); };
  const up = () => { setTimeout(() => { drag.current = null; }, 0); };
  return (
    <section className="ax-cr" ref={zone} tabIndex={0} aria-label="Les volumes" data-testid="alex-carrousel"
      onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); aller(i + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); aller(i - 1); } else if (e.key === "Enter") onOpen(b); }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}>
      <div className="ax-cr-scene">{list.map((x, k) => { let d = k - i; if (d > n / 2) d -= n; if (d < -n / 2) d += n; if (Math.abs(d) > 4) return null; return (
        <button key={x.id} className={"ax-cr-it" + (d === 0 ? " on" : "")} style={{ "--d": d, "--ad": Math.abs(d), zIndex: 10 - Math.abs(d) }} aria-label={x.title} tabIndex={-1}
          onClick={() => { if (drag.current?.moved) return; if (d === 0) onOpen(x); else aller(k); }} {...(menu ? pressMenu(menu(x)) : {})} data-testid={`alex-cr-${x.id}`}>
          <Face b={x} cover={covers[x.id]} /></button>); })}</div>
      <div className="ax-cr-tx" key={b.id}>
        <small className="mono">{R ? `${R.kanji} · ${R.label.toUpperCase()}` : "ALEXANDRIE"}</small>
        <b>{b.title}</b>{b.sub && <span>{b.sub}</span>}
        <span className="ax-cr-acts"><button className="ax-cr-b main" onClick={() => onOpen(b)} data-testid="alex-cr-lire"><IoPlay size={15} />{going ? `Reprendre · page ${p.page + 1}` : "Lire"}</button>
          <button className="ax-cr-b" onClick={() => onNotice(b)}><IoDocumentTextOutline size={15} />La notice</button>
          <button className="ax-cr-b ic" onClick={() => aller(i - 1)} aria-label="Volume précédent"><IoChevronBack size={16} /></button><button className="ax-cr-b ic" onClick={() => aller(i + 1)} aria-label="Volume suivant"><IoChevronForward size={16} /></button></span>
      </div>
    </section>
  );
}
