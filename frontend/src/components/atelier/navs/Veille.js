import { memo, useEffect, useState } from "react";
import { IoChevronBack, IoChevronForward, IoClose } from "react-icons/io5";
import "@/components/atelier/navs/navs.css";
import SceneCompose from "@/components/SceneCompose";
import { Murmures, murmuresOn } from "@/data/murmures";
import { useApp } from "@/context/AppContext";
import { themeDef, useThemeState } from "@/lib/themeStore";
import { useDecorCourant } from "@/lib/lumiere";
// 18 déc. : l'écran s'efface tendrement, puis le décor de ton thème apparaît derrière l'horloge (« Fond noir » au choix)
const fondVeille = () => { try { return localStorage.getItem("nx-veille-fond") || "theme"; } catch (_) { return "theme"; } };
const DecorVeille = memo(function DecorVeille({ img }) {
  const { theme } = useApp() || {}; const st = useThemeState(); const d = themeDef(theme, st); const L = d?.bg?.type === "compose" ? d.bg.layers : null;
  const cur = useDecorCourant(theme, L);
  if (img) return <div className="vl-decor" aria-hidden="true"><div className="scx vl-img" style={{ backgroundImage: `url(${img})` }} /></div>; // ton image de fond, si tu en as mis une
  return <div className="vl-decor" aria-hidden="true">{L ? <SceneCompose layers={{ ...L, decor: cur || L.decor }} vivant /> : <div className="vl-uni" />}</div>;
}); // memo : le décor ne se redessine pas à chaque seconde (c'était la cause des clignotements)

// L'écran de veille de l'Atelier : cinq cadrans aux couleurs du thème. Les flèches (ou glisser) changent de cadran,
// toucher ailleurs ou Échap ramène. Le cadran choisi est retenu.
const CADRANS = [["simple", "L'heure, tout simplement"], ["grand", "Les grands chiffres"], ["secondes", "L'anneau des secondes"], ["aiguilles", "Les aiguilles"], ["palettes", "Les palettes"]];
const p2 = (n) => String(n).padStart(2, "0");
const rdC = () => { try { return Math.max(0, Math.min(CADRANS.length - 1, +localStorage.getItem("nx-veille-c") || 0)); } catch (_) { return 0; } };

function Palette({ v }) {
  // une palette : le chiffre glisse d'en haut quand il change (la clé fait rejouer l'animation)
  return <span className="vp-tuile cut"><span key={v} className="vp-ch">{v}</span><i aria-hidden="true" /></span>;
}

export default function Veille({ onClose, pseudo = "", img = "" }) {
  const [c, setC] = useState(rdC); const [t, setT] = useState(new Date());
  useEffect(() => { let raf = 0, last = -1; const f = () => { const n = new Date(); if (n.getSeconds() !== last || c === 2 || c === 3) { last = n.getSeconds(); setT(n); } raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [c]);
  const [bouge, setBouge] = useState(false);
  const pose = (k) => { setBouge(true); const n = (k + CADRANS.length) % CADRANS.length; setC(n); try { localStorage.setItem("nx-veille-c", n); } catch (_) { /* rien */ } };
  useEffect(() => { const k = (e) => { if (e.key === "ArrowRight") pose(c + 1); else if (e.key === "ArrowLeft") pose(c - 1); else onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [c]); // eslint-disable-line react-hooks/exhaustive-deps
  const [x0, setX0] = useState(null);
  const [pret, setPret] = useState(false); useEffect(() => { const t = setTimeout(() => setPret(true), 3600); return () => clearTimeout(t); }, []);
  const h = t.getHours(), m = t.getMinutes(), s = t.getSeconds(), ms = t.getMilliseconds();
  const date = t.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const sf = (s + ms / 1000) / 60, mf = (m + sf) / 60, hf = ((h % 12) + mf) / 12;
  return (
    <div className={"nxv-veille vc-" + CADRANS[c][0] + (fondVeille() === "theme" ? " vl-fond" : "") + (pret ? " pret" : "") + (bouge ? " bouge" : "")} role="dialog" aria-label="Écran de veille" data-testid="veille"
      onPointerDown={(e) => setX0(e.clientX)} onPointerUp={(e) => { if (x0 != null && Math.abs(e.clientX - x0) > 60) pose(c + (e.clientX < x0 ? 1 : -1)); else if (!e.target.closest("button")) onClose(); setX0(null); }}>
      {fondVeille() === "theme" && <><i className="vl-voile" aria-hidden="true" /><DecorVeille img={img} /><i className="vl-ombre" aria-hidden="true" /></>}
      {c === 0 && <div className="vc-simple-in"><b>{p2(h)}:{p2(m)}</b><span>{date}</span></div>}
      {c === 1 && <div className="vc-grand-in"><p className="vc-date">{date}</p><p className="vc-g"><span>{p2(h)}</span><i>:</i><span>{p2(m)}</span></p><p className="vc-sous mono">// ATELIER NEXUS · {h < 18 ? "BONNE JOURNÉE" : "BONSOIR"}{pseudo ? ", " + pseudo.toUpperCase() : ""}</p></div>}
      {c === 2 && <div className="vc-sec-in"><svg viewBox="0 0 200 200" aria-hidden="true"><circle className="tr" cx="100" cy="100" r="88" /><circle className="arc" cx="100" cy="100" r="88" style={{ strokeDashoffset: 553 * (1 - sf) }} />{Array.from({ length: 60 }, (_, i) => <line key={i} className={i % 5 ? "t" : "t cinq"} x1="100" y1={i % 5 ? 5 : 2} x2="100" y2="11" transform={`rotate(${i * 6} 100 100)`} />)}</svg><div className="vc-sec-t"><b>{p2(h)}:{p2(m)}</b><span className="mono">{p2(s)}</span><small>{date}</small></div></div>}
      {c === 3 && <div className="vc-aig-in"><svg viewBox="0 0 200 200" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => <rect key={i} className={i % 3 ? "m" : "m q"} x={i % 3 ? 99 : 98} y="8" width={i % 3 ? 2 : 4} height={i % 3 ? 8 : 16} transform={`rotate(${i * 30} 100 100)`} />)}
        <rect className="hh" x="96.5" y="52" width="7" height="56" transform={`rotate(${hf * 360} 100 100)`} />
        <rect className="mm" x="98.5" y="24" width="3" height="84" transform={`rotate(${mf * 360} 100 100)`} />
        <g transform={`rotate(${sf * 360} 100 100)`}><rect className="ss" x="99.4" y="18" width="1.2" height="104" /><rect className="ss" x="97.5" y="18" width="5" height="12" /></g>
        <rect className="c" x="96" y="96" width="8" height="8" /></svg><p className="vc-aig-d">{date}</p></div>}
      {c === 4 && <div className="vc-pal-in"><div className="vc-pal"><Palette v={p2(h)[0]} /><Palette v={p2(h)[1]} /><i className="vc-pal-sep">:</i><Palette v={p2(m)[0]} /><Palette v={p2(m)[1]} /></div><div className="vc-pal-s"><Palette v={p2(s)[0]} /><Palette v={p2(s)[1]} /></div><p className="vc-date">{date}</p></div>}
      {murmuresOn() && <Murmures className="vl-murmure" />}
      <div className="vc-bas"><button type="button" onClick={() => pose(c - 1)} aria-label="Cadran d'avant"><IoChevronBack /></button><span className="mono">{CADRANS[c][1]}</span><button type="button" onClick={() => pose(c + 1)} aria-label="Cadran suivant"><IoChevronForward /></button><button type="button" onClick={onClose} aria-label="Fermer la veille"><IoClose /></button></div>
    </div>
  );
}
