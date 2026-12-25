// Regarder l'écran de l'autre en direct, et y jouer ou y dessiner quand il passe la main.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoChatbubbleOutline, IoClose, IoHandLeftOutline, IoScanOutline, IoGameControllerOutline } from "react-icons/io5";
import { toast } from "sonner";
import { salle, useSalle, dit } from "@/lib/salle";
import { desserrer, deplier } from "./montrer";
import { ouvrirDiscussion, useCp } from "./etat";
import Curseurs, { couleurDe } from "./Curseurs";
import { Tete, Fil } from "./Discussion";
import { de } from "@/components/voyage/terminal/base";
import "@rrweb/replay/dist/style.css";

const PADS = [["ArrowUp", "↑", "h"], ["ArrowLeft", "←", "g"], ["ArrowRight", "→", "d"], ["ArrowDown", "↓", "b"]], BTS = [["KeyX", "B"], ["KeyZ", "A"], ["Enter", "Start"]];
export default function EcranEnDirect({ onFermer }) {
  const S = useSalle(); const { neufs } = useCp(); const scene = useRef(null), boite = useRef(null), R = useRef({ cur: null, w: 0, h: 0 }); const [pret, setPret] = useState(false); const [zoom, setZoom] = useState(1); const [dim, setDim] = useState([1280, 720]); const [k, setK] = useState(1); const [pad, setPad] = useState(false);
  const jaiLaMain = S.main === S.moi && !!S.moi; const qui = S.ecran?.nom || "";
  useEffect(() => {
    let vie = true, serie = "", n = 0, Rep = null; const v = salle.v, r = R.current;
    // la page rejouée n'exécute aucun script : le navigateur n'y affiche pas les toiles. L'image se pose donc en fond de la toile,
    // et une image arrivée avant sa toile (un artefact qui s'ouvre) attend qu'elle soit là
    let vues = new Map(); const dessiner = (rep, id) => { const x = vues.get(id), c = rep.getMirror().getNode(id); if (!x || !c?.style) return; const st = c.style; if (c.__vu === x.src && st.backgroundImage) return;
      const w = c.ownerDocument.defaultView; if (!w) return; const cs = w.getComputedStyle(c); if (cs.display === "inline") st.display = "inline-block"; if (c.offsetWidth < 2 && cs.display !== "none") st.width = c.getAttribute("width") + "px"; if (c.offsetHeight < 2 && cs.display !== "none") st.height = Math.round((c.offsetWidth || +c.getAttribute("width")) * c.getAttribute("height") / c.getAttribute("width")) + "px";
      st.backgroundImage = `url("${x.src}")`; st.backgroundSize = "100% 100%"; c.__vu = x.src; };
    const pose = (rep, id, src) => { const im = new Image(); const ok = () => { vues.delete(id); vues.set(id, { src, im }); if (vues.size > 120) vues.delete(vues.keys().next().value); dessiner(rep, id); }; im.src = src; (im.decode ? im.decode() : Promise.resolve()).then(ok, ok); };
    const revoir = setInterval(() => { const rep = r.cur?.rep; if (rep) vues.forEach((_, id) => dessiner(rep, id)); }, 160);
    const neuf = () => { const el = document.createElement("div"); el.className = "cp-rep attend"; scene.current.append(el);
      const rep = new Rep([], { root: el, liveMode: true, mouseTail: false, showWarning: false, showDebug: false, triggerFocus: false, UNSAFE_replayCanvas: false, pauseAnimation: false, useVirtualDom: false });
      rep.on("resize", (d) => { r.w = d.width; r.h = d.height; setDim([d.width, d.height]); }); rep.startLive(Date.now() - 50);
      // la page se montre une fois habillée : ses feuilles de style viennent de la Station (déjà là, le plus souvent)
      const habillee = async () => { const t = Date.now(); const manque = () => { const d = el.querySelector("iframe")?.contentDocument; return !d || [...d.querySelectorAll('link[rel="stylesheet"]')].some((l) => l.href.startsWith(window.location.origin) && !l.sheet); }; while (vie && Date.now() - t < 6000 && manque()) await new Promise((x) => setTimeout(x, 60)); };
      rep.on("fullsnapshot-rebuilded", () => { setTimeout(async () => { await habillee(); if (!vie) return; el.classList.remove("attend"); const a = r.avant; r.avant = null; if (a) { try { a.rep.destroy(); } catch (_) { /* rien */ } a.el.remove(); } setPret(true); }, r.avant ? 350 : 60); });
      // la souris de celui qui montre, avec son prénom
      const so = el.querySelector(".replayer-mouse"); if (so) { const b = document.createElement("b"); b.textContent = salle.e.ecran?.nom || ""; b.style.background = couleurDe(salle.e.ecran?.de || "hote"); so.append(b); }
      r.avant = r.cur; r.cur = { rep, el }; return rep; };
    (async () => {
      Rep = (await import("@rrweb/replay")).Replayer; let rate = 0;
      while (vie) {
        try {
          const d = await v.get("/salle/ecran", { params: { serie, depuis: n }, timeout: 45000 }); if (!vie) return; rate = 0;
          if (!d.serie) { serie = ""; n = 0; await new Promise((x) => setTimeout(x, 600)); continue; }
          if (d.serie !== serie) { serie = d.serie; vues = new Map(); neuf(); }
          n = d.n; const rep = r.cur?.rep;
          for (const m of d.morceaux) { const L = deplier(await desserrer(m)); if (!vie || !rep) return;
            for (const e of L) { if (e.cv) pose(rep, e.cv, e.d); else { try { rep.addEvent({ ...e, timestamp: Date.now() - 40 }); } catch (x) { console.warn("écran", x); } } } }
        } catch (e) { if (!vie) return; const s = e?.response?.status; if (s === 403 || s === 404 || s === 423) { toast.error(dit(e, "L'écran n'est plus visible")); onFermer(); return; } await new Promise((x) => setTimeout(x, Math.min(5000, 500 * 2 ** rate++))); }
      }
    })();
    return () => { vie = false; clearInterval(revoir); [r.cur, r.avant].forEach((x) => { if (x) { try { x.rep.destroy(); } catch (_) { /* rien */ } x.el.remove(); } }); r.cur = r.avant = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const b = boite.current; const f = () => setK(Math.min(b.clientWidth / dim[0], b.clientHeight / dim[1])); f(); const o = new ResizeObserver(f); o.observe(b); return () => o.disconnect(); }, [dim]);
  // il a arrêté de montrer : on ferme doucement
  const montrait = useRef(false); useEffect(() => { if (S.ecran) montrait.current = true; else if (montrait.current) onFermer(); }, [S.ecran]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => salle.sur("refus", (e) => { if (e.m) toast(e.m); }), []);
  useEffect(() => { if (jaiLaMain) toast.success(`${qui} te passe la main`); }, [jaiLaMain]); // eslint-disable-line react-hooks/exhaustive-deps
  const kk = k * zoom; const bas = useRef(false), der = useRef(0), dc = useRef(0);
  const montrerDoigt = (e, t) => { if (t === "up" || (t === "move" && Date.now() - dc.current < 80)) return; dc.current = Date.now(); const r = scene.current.getBoundingClientRect(); salle.dire("curseur", { x: Math.round((e.clientX - r.left) / kk), y: Math.round((e.clientY - r.top) / kk), k: t === "down" ? "t" : "m" }); };
  const pt = (e, t) => { montrerDoigt(e, t); if (!jaiLaMain) return; const r = scene.current.getBoundingClientRect(); const d = { k: t, x: Math.round((e.clientX - r.left) / kk * 10) / 10, y: Math.round((e.clientY - r.top) / kk * 10) / 10, p: +(e.pressure || 0.5).toFixed(2), t: e.pointerType };
    if (t === "move") { const L = bas.current && e.nativeEvent.getCoalescedEvents ? e.nativeEvent.getCoalescedEvents() : []; if (!bas.current && Date.now() - der.current < 60) return; der.current = Date.now(); if (L.length > 1) { L.forEach((c) => salle.dire("clic", { ...d, x: Math.round((c.clientX - r.left) / kk * 10) / 10, y: Math.round((c.clientY - r.top) / kk * 10) / 10, p: +(c.pressure || 0.5).toFixed(2) })); return; } }
    if (t === "down") { bas.current = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) { /* rien */ } boite.current.focus({ preventScroll: true }); } if (t === "up") bas.current = false; e.preventDefault(); salle.dire("clic", d); };
  const touche = (e, t) => { if (!jaiLaMain || e.target.closest(".cp-panneau")) return; if (e.key === "Escape" || e.key === "Tab") return; if (e.repeat) { e.preventDefault(); return; } e.preventDefault(); salle.dire("touche", { k: t, key: e.key, code: e.code }); };
  const bt = (code) => ({ onPointerDown: (e) => { e.preventDefault(); salle.dire("touche", { k: "down", key: code, code }); }, onPointerUp: () => salle.dire("touche", { k: "up", key: code, code }), onPointerCancel: () => salle.dire("touche", { k: "up", key: code, code }), onContextMenu: (e) => e.preventDefault() });
  const [debout, setDebout] = useState(() => window.innerWidth < 760 && window.innerHeight > window.innerWidth); useEffect(() => { const f = () => { if (!/textarea|input/i.test(document.activeElement?.tagName || "")) setDebout(window.innerWidth < 760 && window.innerHeight > window.innerWidth); }; window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  const autres = S.presents.filter((p) => p.pid !== S.moi);
  return createPortal(<div className={"cp cp-ecran" + (jaiLaMain ? " main" : "") + (debout ? " debout" : "")} style={{ "--rap": dim[1] / dim[0] }} role="dialog" aria-label={`L'écran ${de(qui)}`} data-testid="cp-ecran" data-prive>
    <header><span className="cp-gens">{autres.map((p) => <Tete key={p.pid} nom={p.nom} photo={p.photo} la />)}</span><b>{jaiLaMain ? "Tu as la main" : `L'écran ${de(qui)}`}</b>
      {S.rang >= 3 && !jaiLaMain && <button onClick={() => { salle.dire("main-demande", {}); toast(`${qui} voit ta demande`); }} data-testid="cp-demander"><IoHandLeftOutline size={19} /><span>Demander la main</span></button>}
      {jaiLaMain && <button className={pad ? "on" : ""} onClick={() => setPad(!pad)} aria-pressed={pad}><IoGameControllerOutline size={19} /><span>Manette</span></button>}
      <button onClick={() => setZoom(zoom === 1 ? 2 : zoom === 2 ? 3 : 1)} aria-label="Agrandir" data-testid="cp-zoom"><IoScanOutline size={19} /><span>{zoom === 1 ? "Agrandir" : `× ${zoom}`}</span></button>
      {!debout && <button onClick={() => ouvrirDiscussion()} data-testid="cp-ecran-chat"><IoChatbubbleOutline size={19} /><span>Discuter</span>{neufs > 0 && <i className="cp-n">{neufs}</i>}</button>}
      <button onClick={onFermer} aria-label="Quitter cet écran" data-testid="cp-ecran-fermer"><IoClose size={21} /></button></header>
    <div className="cp-boite" ref={boite} tabIndex={0} onKeyDown={(e) => touche(e, "down")} onKeyUp={(e) => touche(e, "up")}>
      <div className="cp-cadre" style={{ width: dim[0] * kk, height: dim[1] * kk }}><div ref={scene} className="cp-scene" style={{ width: dim[0], height: dim[1], transform: `scale(${kk})` }} />
        <Curseurs k={kk} /><div className="cp-vitre" onPointerDown={(e) => pt(e, "down")} onPointerMove={(e) => pt(e, "move")} onPointerUp={(e) => pt(e, "up")} onPointerCancel={(e) => pt(e, "up")} /></div>
      {!pret && <p className="cp-att">Son écran arrive…</p>}</div>
    {jaiLaMain && pad && <div className="cp-manette"><div>{PADS.map(([c, t, z]) => <button key={c} className={z} {...bt(c)} aria-label={c}>{t}</button>)}</div><div>{BTS.map(([c, t]) => <button key={c} {...bt(c)}>{t}</button>)}</div></div>}
    {debout && !pad && salle.v && S.moi && <Fil v={salle.v} fil={S.presents.length > 2 ? "tous" : S.moi === "hote" ? S.ecran?.de || "tous" : S.moi} nom={qui} simple />}
  </div>, document.body);
}
