import { useEffect, useRef, useState } from "react";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import { toCss } from "@/lib/uiScale";

// Menu contextuel de l'Atelier : clic droit sur ordinateur, appui long sur téléphone
export const showMenu = (x, y, entries, title = "") => window.dispatchEvent(new CustomEvent("at-menu", { detail: { x, y, entries, title } }));

export function pressMenu(build) {
  // 20 déc. (gestes fluides) : l'appui long s'annule aussi quand la liste défile sous le doigt (l'élément bouge à l'écran),
  // quand le geste est interrompu, ou quand le doigt a bougé entre-temps — avant, un glissé sur un rayon ouvrait parfois le menu
  let t = null; let sx = 0; let sy = 0; let el = null; let r0 = null; let lx = 0; let ly = 0;
  const clear = () => { clearTimeout(t); t = null; };
  return {
    onContextMenu: (e) => { e.preventDefault(); e.stopPropagation(); if (t === "annule") { t = null; return; } const b = build(); showMenu(e.clientX, e.clientY, b.entries, b.title); },
    onTouchStart: (e) => {
      const p = e.touches[0]; sx = lx = p.clientX; sy = ly = p.clientY; el = e.currentTarget; try { r0 = el.getBoundingClientRect(); } catch (_) { r0 = null; }
      t = setTimeout(() => {
        if (window.__nxTenu) { t = null; return; } /* l'élément est soulevé (gestes du Drive) : le menu viendra au lâcher, s'il n'a pas bougé */
        let bouge = Math.hypot(lx - sx, ly - sy) > 10;
        if (!bouge && el && r0) { try { const r = el.getBoundingClientRect(); bouge = Math.hypot(r.left - r0.left, r.top - r0.top) > 6; } catch (_) { /* rien */ } }
        if (bouge || !el?.isConnected) { t = "annule"; return; }
        t = "done"; navigator.vibrate?.(12); const b = build(); showMenu(sx, sy, b.entries, b.title); }, 520);
    },
    onTouchMove: (e) => { const p = e.touches[0]; lx = p.clientX; ly = p.clientY; if (t && t !== "done" && t !== "annule" && Math.hypot(lx - sx, ly - sy) > 10) { clear(); t = "annule"; } },
    onTouchEnd: (e) => { if (t === "done") e.preventDefault(); clear(); setTimeout(() => { if (t === "annule") t = null; }, 400); },
    onTouchCancel: () => { clear(); t = "annule"; setTimeout(() => { if (t === "annule") t = null; }, 400); },
  };
}

// Cible de dépôt pour un élément de l'Atelier attrapé (glisser-déposer)
export const ITEM_MIME = "application/x-atelier-item";
export function itemDrop(onItem) {
  const ok = (e) => [...(e.dataTransfer?.types || [])].includes(ITEM_MIME);
  return {
    onDragOver: (e) => { if (ok(e)) { e.preventDefault(); e.currentTarget.classList.add("at-drop-on"); } },
    onDragLeave: (e) => e.currentTarget.classList.remove("at-drop-on"),
    onDrop: (e) => { if (!ok(e)) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.classList.remove("at-drop-on"); e.dataTransfer.getData(ITEM_MIME).split(",").filter(Boolean).forEach(onItem); },
  };
}

export function ContextMenuHost() {
  const [m, setM] = useState(null);
  const [stack, setStack] = useState([]);
  const box = useRef(null);
  useEffect(() => {
    const on = (e) => { setM(e.detail); setStack([]); };
    const off = () => setM(null);
    const esc = (e) => { if (e.key === "Escape" && box.current) { e.stopPropagation(); setM(null); } }; // Échap ferme le menu
    window.addEventListener("at-menu", on); window.addEventListener("resize", off); window.addEventListener("keydown", esc, true);
    return () => { window.removeEventListener("at-menu", on); window.removeEventListener("resize", off); window.removeEventListener("keydown", esc, true); };
  }, []);
  // sur téléphone, le menu s'ouvre en tiroir par-dessus la barre du bas : toutes les actions restent atteignables
  const sheet = typeof window !== "undefined" && window.matchMedia?.("(max-width: 760px), (pointer: coarse) and (max-width: 1024px)").matches;
  useEffect(() => {
    if (!m || !box.current || sheet) return;
    const r = box.current.getBoundingClientRect(); const el = box.current;
    el.style.left = `${toCss(Math.max(8, Math.min(m.x, window.innerWidth - r.width - 8)))}px`;
    el.style.top = `${toCss(Math.max(8, Math.min(m.y, window.innerHeight - r.height - 8)))}px`;
  }, [m, stack]);
  if (!m) return null;
  const cur = stack.length ? stack[stack.length - 1] : { entries: m.entries, title: m.title };
  const pick = (en) => { if (en.sub) setStack([...stack, { entries: en.sub, title: en.label }]); else { setM(null); en.onClick?.(); } };
  return (
    <div className={"at-ctx-wrap" + (sheet ? " sheet" : "")} onClick={() => setM(null)} onContextMenu={(e) => { e.preventDefault(); setM(null); }} data-testid="context-menu-overlay">
      <div className="at-ctx" ref={box} onClick={(e) => e.stopPropagation()} data-testid="context-menu">
        {cur.title && <div className="at-ctx-t mono">{stack.length > 0 && <button onClick={() => setStack(stack.slice(0, -1))} data-testid="context-menu-back"><IoChevronBack size={12} /></button>}{cur.title.toUpperCase()}</div>}
        {cur.entries.filter(Boolean).map((en, i) => en === "-" ? <hr key={i} /> : (
          <button key={i} className={(en.danger ? "danger " : "") + (en.on ? "on" : "")} onClick={() => pick(en)} disabled={en.disabled} data-testid={`context-menu-${en.id || i}`}>
            {en.icon && <span className="ic">{en.icon}</span>}<span className="lb">{en.label}</span>{en.sub && <IoChevronForward size={12} />}
          </button>
        ))}
      </div>
    </div>
  );
}
