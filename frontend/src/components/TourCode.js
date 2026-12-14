import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { playMoment } from "@/lib/sound";
import { api } from "@/lib/api";

/* Le code de la tour de contrôle : où qu'on soit dans la Station, taper le code ouvre la tour (administration seulement).
   Au clavier : on tape les quatre chiffres, hors d'un champ de saisie. Au téléphone : un appui long (1 s) sur le haut de l'écran ouvre un petit clavier.
   Le code n'est jamais écrit en clair : on compare son empreinte (SHA-256, salée). Sans compte admin, rien ne se passe et rien ne se voit.
   La vraie protection reste côté serveur : toutes les données de la tour exigent le compte admin. */
const EMPREINTE = "61e5bde04992f4fbac23ba76021a6bf8f6551f5822af4f73a1a409b0f4ee7a85";
// l'empreinte choisie dans la tour (Sécurité › Code de la tour) remplace celle d'origine
let H = (() => { try { const x = localStorage.getItem("nx-tour-h"); return /^[0-9a-f]{64}$/.test(x || "") ? x : EMPREINTE; } catch (_) { return EMPREINTE; } })();
async function bon(code) {
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("nexus-tour:" + code));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("") === H;
  } catch (_) { return false; }
}
const saisie = (el) => !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

export default function TourCode() {
  const { realAdmin } = useApp(); const nav = useNavigate(); const { pathname } = useLocation();
  const [pad, setPad] = useState(false); const [val, setVal] = useState(""); const [err, setErr] = useState(false);
  const buf = useRef(""); const last = useRef(0);
  const ouvrir = () => { setPad(false); setVal(""); try { playMoment("tour_entrer"); } catch (_) { /* rien */ } if (pathname !== "/tour") nav("/tour"); };

  // l'empreinte gardée dans la config de l'Atelier (lue une fois, admin seulement)
  useEffect(() => {
    if (!realAdmin) return undefined;
    const lire = () => api.get("/atelier/config").then((r) => { const h = r.data?.tour_code; if (/^[0-9a-f]{64}$/.test(h || "")) { H = h; try { localStorage.setItem("nx-tour-h", h); } catch (_) { /* rien */ } } }).catch(() => {});
    const maj = () => { try { const x = localStorage.getItem("nx-tour-h"); if (/^[0-9a-f]{64}$/.test(x || "")) H = x; } catch (_) { /* rien */ } };
    lire(); window.addEventListener("nx-tour-h", maj); return () => window.removeEventListener("nx-tour-h", maj);
  }, [realAdmin]);

  // au clavier, partout (pas pendant qu'on écrit)
  useEffect(() => {
    if (!realAdmin) return undefined;
    const k = async (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || saisie(e.target) || !/^[0-9]$/.test(e.key)) { if (!/^[0-9]$/.test(e.key || "")) buf.current = ""; return; }
      const now = Date.now(); if (now - last.current > 2500) buf.current = ""; last.current = now;
      buf.current = (buf.current + e.key).slice(-4);
      if (buf.current.length === 4 && (await bon(buf.current))) { buf.current = ""; ouvrir(); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [realAdmin, pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // au téléphone : un appui long sur la bande du haut de l'écran
  useEffect(() => {
    if (!realAdmin) return undefined;
    let t = 0; let x0 = 0; let y0 = 0;
    const down = (e) => { const p = e.touches?.[0] || e; if (p.clientY > 56 || saisie(e.target)) return; x0 = p.clientX; y0 = p.clientY; clearTimeout(t); t = setTimeout(() => { setErr(false); setVal(""); setPad(true); }, 1000); };
    const move = (e) => { const p = e.touches?.[0] || e; if (Math.abs(p.clientX - x0) > 12 || Math.abs(p.clientY - y0) > 12) clearTimeout(t); };
    const up = () => clearTimeout(t);
    window.addEventListener("touchstart", down, { passive: true }); window.addEventListener("touchmove", move, { passive: true }); window.addEventListener("touchend", up); window.addEventListener("touchcancel", up);
    return () => { clearTimeout(t); window.removeEventListener("touchstart", down); window.removeEventListener("touchmove", move); window.removeEventListener("touchend", up); window.removeEventListener("touchcancel", up); };
  }, [realAdmin]);

  // l'Atelier envoie vers la tour (la page Dev y a déménagé)
  useEffect(() => { const f = () => realAdmin && nav("/tour"); window.addEventListener("nx-go-tour", f); return () => window.removeEventListener("nx-go-tour", f); }, [realAdmin, nav]);
  // ouvrable aussi par un évènement (menu, raccourci)
  useEffect(() => { const f = () => realAdmin && setPad(true); window.addEventListener("nx-tour-code", f); return () => window.removeEventListener("nx-tour-code", f); }, [realAdmin]);

  const tape = async (d) => {
    const v = (val + d).slice(0, 4); setVal(v); setErr(false);
    if (v.length === 4) { if (await bon(v)) ouvrir(); else { setErr(true); try { playMoment("code_faux"); } catch (_) { /* rien */ } setTimeout(() => setVal(""), 450); } }
  };
  if (!realAdmin || !pad) return null;
  return (
    <div className="tcode" role="dialog" aria-label="Code de la tour de contrôle" onClick={(e) => e.target === e.currentTarget && setPad(false)} data-testid="tour-code">
      <div className={"tcode-box" + (err ? " err" : "")}>
        <p className="tcode-k">// TOUR DE CONTRÔLE</p>
        <div className="tcode-dots" aria-live="polite">{[0, 1, 2, 3].map((i) => <i key={i} className={i < val.length ? "on" : ""} />)}</div>
        <div className="tcode-pad">{["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((d, i) => d === "" ? <span key={i} /> :
          <button key={i} onClick={() => (d === "⌫" ? setVal(val.slice(0, -1)) : tape(d))} data-testid={`tour-code-${d === "⌫" ? "del" : d}`}>{d}</button>)}</div>
        <button className="tcode-x" onClick={() => setPad(false)}>Annuler</button>
      </div>
    </div>
  );
}
