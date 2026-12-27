import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "@/components/atelier/nexusos/accordeon.css";

// 23 déc. (Brichel : « un beau truc en accordéon, pour qu'on voie bien les images ») : des lames posées les unes sur les autres.
// Celle qu'on touche s'ouvre en grand ; à la souris, elle s'ouvre en passant dessus. Rien ne change de taille : chaque lame est
// déjà entière et recouvre la précédente ; ouvrir, c'est faire glisser celles d'après. Seul le mouvement est animé, ça reste fluide.
// items : [{ id, img, grand, police, nom, sous, kanji, coul: [fond, vif], mien }]
export default function Accordeon({ items, actif, mot = "Appliquer", onChoisir, options, dessus, petit = false, ratio = 0.5625, testid = "acc" }) {
  const rail = useRef(null); const [L, setL] = useState(0); const [ouv, setOuv] = useState(() => Math.max(0, items.findIndex((x) => x.id === actif))); const passe = useRef(0);
  const souris = typeof window !== "undefined" && window.matchMedia?.("(hover:hover) and (pointer:fine)").matches;
  useLayoutEffect(() => { const n = rail.current; if (!n) return undefined; const f = () => setL(n.clientWidth); f(); const o = new ResizeObserver(f); o.observe(n); return () => o.disconnect(); }, []);
  const W = Math.round(Math.min(petit ? 300 : 440, L * 0.72)), H = Math.round(W * ratio); const n = items.length; const w = Math.max(L < 520 ? 48 : petit ? 54 : 66, n > 1 ? Math.min(150, Math.floor((L - W) / (n - 1))) : 0); const i0 = Math.min(ouv, n - 1);
  // la lame ouverte reste entière à l'écran
  const montrer = (i, doux = true) => { const r = rail.current; if (!r || !W) return; const a = i * w, z = a + W; const cible = a - w < r.scrollLeft ? a - w : z + w > r.scrollLeft + r.clientWidth ? z + w - r.clientWidth : null; if (cible != null) r.scrollTo({ left: Math.max(0, cible), behavior: doux ? "smooth" : "auto" }); };
  useEffect(() => { montrer(i0, false); }, [W]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(passe.current), []);
  const ouvrir = (i) => { if (i === ouv) return; setOuv(i); montrer(i); };
  return (<div className={"acc" + (petit ? " petit" : "")} ref={rail} data-testid={testid} style={{ height: L ? H : undefined, "--w": w + "px" }}>
    {L > 0 && <div className="acc-r" style={{ width: (n - 1) * w + W }}>{items.map((x, i) => { const on = i === i0; const X = i * w + (i > i0 ? W - w : 0); const [a = "#1a1a1e", b = "#c9a227"] = x.coul || [];
      return (<div key={x.id} className={"acc-l" + (on ? " on" : "") + (x.id === actif ? " la" : "")} style={{ width: W, transform: `translateX(${X}px)`, zIndex: i + 1, "--a": a, "--b": b }}
        onPointerEnter={souris ? () => { clearTimeout(passe.current); passe.current = setTimeout(() => setOuv(i), 110); } : undefined}>
        <button className="acc-b" onClick={() => { clearTimeout(passe.current); if (on) onChoisir(x); else ouvrir(i); }} onFocus={(e) => { if (e.target.matches(":focus-visible")) ouvrir(i); }} aria-label={on ? `${mot} : ${x.nom}` : x.nom} aria-expanded={on} data-testid={x.testid || `${testid}-${x.id}`} {...(options?.(x) || {})}>
          <span className="acc-i" style={{ transform: on ? "none" : `translateX(${-Math.round(W * (x.img ? 0.7 : 0.4) - w / 2)}px)` }}>{x.img ? <img src={on && x.grand ? x.grand : x.img} alt="" loading="lazy" decoding="async" draggable="false" /> : <i>{x.kanji}</i>}</span>
          <span className="acc-n" style={x.police ? { fontFamily: x.police } : undefined}>{x.nom}</span>
          <span className="acc-g"><b style={x.police ? { fontFamily: x.police } : undefined}>{x.nom}</b>{x.sous && !petit && <small>{x.sous}</small>}</span>
          <em>{x.id === actif ? "En place" : mot}</em>
        </button>{dessus?.(x, on)}</div>); })}</div>}
  </div>);
}
