import { useState, useRef, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { NxIcon } from "@/lib/icons";
import { UI_SCALES } from "@/lib/uiScale";

const SIZES = { petit: 11, normal: 13, grand: 15, xl: 18, max: 21, ultra: 25 };
const SCALES = UI_SCALES.map((s) => ({ ...s, size: SIZES[s.v] }));

export function TextSizeButton({ btnStyle, dropUp, className = "", align = "right" }) {
  const { textScale, setTextScale, sfx } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button data-testid="text-size-btn" onClick={() => { setOpen((o) => !o); sfx("nav"); }}
        title="Taille de l'interface" aria-label="Taille de l'interface"
        className={className || "px-2.5 py-2.5 border transition-transform hover:scale-105 flex items-end gap-0.5 leading-none"}
        style={btnStyle}>
        <NxIcon name="taille" size={18}><span className="font-display" style={{ fontSize: 12 }}>A</span>
        <span className="font-display" style={{ fontSize: 18 }}>A</span></NxIcon>
      </button>

      {open && (
        <div data-testid="text-size-menu"
          className={`absolute ${align === "left" ? "left-0" : "right-0"} z-50 p-2 border min-w-[230px] max-w-[calc(100vw-32px)] whitespace-nowrap ${dropUp ? "bottom-full mb-2" : "mt-2"}`}
          style={{ background: "var(--bg-secondary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)", boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
          <p className="text-[10px] uppercase tracking-widest px-2 pb-1.5" style={{ color: "var(--text-secondary)" }}>Taille de l'interface</p>
          {SCALES.map((s) => {
            const active = (textScale || "normal") === s.v;
            return (
              <button key={s.v} data-testid={`text-size-${s.v}`}
                onClick={() => { setTextScale(s.v); sfx("select"); setOpen(false); }}
                className="w-full flex items-center justify-between gap-3 px-2 py-2 transition-colors"
                style={{ background: active ? "var(--brand)" : "transparent", borderRadius: "var(--radius-base)" }}>
                <span className="text-sm" style={{ color: active ? "var(--bg-primary)" : "var(--text-primary)" }}>{s.label} <small style={{ opacity: 0.7 }}>{s.pct}</small></span>
                <span className="font-display" style={{ fontSize: s.size, lineHeight: 1, color: active ? "var(--bg-primary)" : "var(--text-secondary)" }}>A</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// La même taille, en une ligne fine : dans la fiche d'une œuvre et dans les menus de Mon accueil (1er janv. 2027, Brichel : « il faut le aA aussi pour l'accessibilité »)
export function Tailles() {
  const { textScale, setTextScale, sfx } = useApp(), [on, setOn] = useState(false);
  return <span className={"tls" + (on ? " on" : "")}><button type="button" className="tls-b" aria-expanded={on} onClick={() => { sfx?.("nav"); setOn((v) => !v); }} aria-label="Taille du texte" title="Taille du texte" data-testid="tailles"><span style={{ fontSize: 14 }}>a</span>A</button>
    {on && <span className="tls-l" role="group" aria-label="Taille du texte">{SCALES.map((s, i) => <button type="button" key={s.v} className={(textScale || "normal") === s.v ? "on" : ""} aria-pressed={(textScale || "normal") === s.v} aria-label={s.label} title={s.label} onClick={() => { setTextScale(s.v); sfx?.("select"); }} style={{ fontSize: 13 + i * 2.6 }} data-testid={"tailles-" + s.v}>A</button>)}</span>}</span>;
}
