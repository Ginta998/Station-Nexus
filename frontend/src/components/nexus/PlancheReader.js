import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoChevronBack, IoClose, IoLockClosedOutline, IoChatbubbleEllipsesOutline, IoArrowForward } from "react-icons/io5";
import { plancheLinks, mediaUrl, hit, posterUrl, bgUrl } from "@/lib/api";
import { Cartons } from "@/components/nexus/Anime";
import { markDone } from "@/lib/shelf";
import "@/components/nexus/planches.css";

/*
  Lire un manga, une BD ou un webtoon comme on lit un livre : page à page, dans le sens de l'œuvre.
  - Manga : de droite à gauche (le bord gauche avance, la double page commence à droite).
  - BD : de gauche à droite. Webtoon : défilement continu.
  Les pages arrivent par des liens signés pour ce lecteur (planches.py) : un chapitre payant ne sort jamais sans droit.
*/
const SENS = { rtl: "De droite à gauche", ltr: "De gauche à droite", vertical: "De haut en bas" };
const FLECHE = { rtl: "M100 20H14M30 6 14 20l16 14", ltr: "M10 20h86M80 6l16 14-16 14", vertical: "M55 4v32M43 24l12 12 12-12" };
const Fleche = ({ sens, w = 44, h = 16 }) => (
  <svg viewBox="0 0 110 40" width={w} height={h} aria-hidden="true" style={{ fill: "none", stroke: "currentColor", strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" }}><path d={FLECHE[sens]} /></svg>
);

export const aPlanches = (item) => !!item && (item.chapters || []).some((c) => (c?.pages || 0) > 0);

export default function PlancheReader({ item, startUnit = null, resume = false, catLabel, onClose, onComment, next, nextCover, onNext }) {
  const sens = ["rtl", "vertical"].includes(item.sens_lecture) ? item.sens_lecture : "ltr";
  const vertical = sens === "vertical";
  // les chapitres en planches, dans l'ordre de l'œuvre
  const units = useMemo(() => (item.chapters || []).map((c, i) => ({ c, i })).filter(({ c }) => (c?.pages || 0) > 0), [item]);
  const memKey = "sx_planche_" + item.id;
  const depart = useMemo(() => {
    let saved = null; try { saved = JSON.parse(localStorage.getItem(memKey) || "null"); } catch (_) { /* rien */ }
    if (startUnit != null) { const k = units.findIndex((u) => u.i === startUnit); return { ci: Math.max(0, k), p: resume && saved?.u === startUnit ? saved.p || 0 : 0 }; }
    if (saved) { const k = units.findIndex((u) => u.i === saved.u); if (k >= 0) return { ci: k, p: saved.p || 0 }; }
    return { ci: 0, p: 0 };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [ci, setCi] = useState(depart.ci);
  const [pages, setPages] = useState(null); // null : chargement ; [] : rien ; "ferme" : chapitre verrouillé
  const [p, setP] = useState(depart.p);
  const [mode, setMode] = useState(() => { try { return localStorage.getItem("sx_planche_mode") || "auto"; } catch (_) { return "auto"; } });
  const [ui, setUi] = useState(true);
  const [indice, setIndice] = useState(true);
  const [fin, setFin] = useState(false);
  const [zoom, setZoom] = useState({ s: 1, x: 0, y: 0 });
  const [vw, setVw] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const [anim, setAnim] = useState(0);
  const unit = units[ci];
  const scene = useRef(null); const defile = useRef(null);

  useEffect(() => { const f = () => setVw({ w: window.innerWidth, h: window.innerHeight }); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  useEffect(() => { const t = setTimeout(() => setIndice(false), 3200); return () => clearTimeout(t); }, []);
  useEffect(() => { document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; }; }, []);

  // les pages du chapitre (liens valables le temps d'une lecture)
  useEffect(() => {
    if (!unit) return undefined;
    let vivant = true; setPages(null);
    plancheLinks(String(item.id).replace(/^apercu-/, ""), unit.c.id).then((r) => { if (vivant) setPages((r.pages || []).map((x) => ({ ...x, url: mediaUrl(x.url) }))); })
      .catch((e) => { if (vivant) setPages(e?.response?.status === 403 ? "ferme" : []); });
    hit("read", { creation_id: item.id, unit_index: unit.i, unit_id: unit.c.id });
    return () => { vivant = false; };
  }, [ci]); // eslint-disable-line react-hooks/exhaustive-deps
  // le temps de lecture, comme pour les livres
  useEffect(() => { const t = setInterval(() => { if (document.visibilityState === "visible") hit("time", { creation_id: item.id, seconds: 30 }); }, 30000); return () => clearInterval(t); }, [item.id]);

  const n = Array.isArray(pages) ? pages.length : 0;
  const large = vw.w > vw.h && vw.w >= 900;
  const double = !vertical && (mode === "double" || (mode === "auto" && large));
  // les pages vues ensemble : la première seule (la couverture), puis 2-3, 4-5…
  const vue = useCallback((i) => { if (!double || i === 0) return [i]; const a = i % 2 ? i : i - 1; return a + 1 < n ? [a, a + 1] : [a]; }, [double, n]);
  const vues = Array.isArray(pages) && n ? vue(Math.min(p, n - 1)) : [];

  // où l'on en est : reprendre au bon chapitre, à la bonne page (et « Reprendre » sur la fiche de l'œuvre)
  useEffect(() => {
    if (!unit || !n) return;
    try {
      localStorage.setItem(memKey, JSON.stringify({ u: unit.i, p }));
      localStorage.setItem("sx_progress_" + item.id, JSON.stringify({ chapter: unit.i, ratio: Math.round(((p + 1) / n) * 100) / 100, excerpt: `Page ${p + 1} sur ${n}`, opened: 1, t: Date.now() }));
    } catch (_) { /* rien */ }
    // charger d'avance les pages qui suivent
    [1, 2, 3].forEach((k) => { const x = pages[p + k]; if (x) { const im = new Image(); im.src = x.url; } });
  }, [p, n, ci]); // eslint-disable-line react-hooks/exhaustive-deps

  const zoomReset = () => setZoom({ s: 1, x: 0, y: 0 });
  const chapitre = (k, page = 0) => { if (k < 0 || k >= units.length) return; hit("end", { creation_id: item.id, unit_index: unit.i, unit_id: unit.c.id }); setCi(k); setP(page); zoomReset(); };
  const terminer = () => { hit("end", { creation_id: item.id, unit_index: unit.i, unit_id: unit.c.id }); markDone(item.id); setFin(true); };
  const aller = (d) => {
    if (!n) return;
    setUi(false); zoomReset();
    const L = vue(p); const k = d > 0 ? L[L.length - 1] + 1 : L[0] - 1;
    if (k >= n) return ci + 1 < units.length ? chapitre(ci + 1, 0) : terminer();
    if (k < 0) { if (ci > 0) chapitre(ci - 1, (units[ci - 1].c.pages || 1) - 1); return; }
    setP(vue(k)[0]); setAnim(d);
  };

  // gestes : toucher un bord, glisser, double-toucher pour zoomer, pincer
  const ptrs = useRef(new Map()); const dep = useRef(null); const pinch = useRef(null); const tap = useRef(0);
  const borner = (z) => { const r = scene.current?.getBoundingClientRect(); if (!r) return z; const w = r.width * (z.s - 1), h = r.height * (z.s - 1); return { ...z, x: Math.min(0, Math.max(-w, z.x)), y: Math.min(0, Math.max(-h, z.y)) }; };
  const vers = (x) => { const t = x / vw.w; return sens === "rtl" ? (t < 0.3 ? 1 : t > 0.7 ? -1 : 0) : t > 0.7 ? 1 : t < 0.3 ? -1 : 0; };
  const onDown = (e) => {
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); e.currentTarget.setPointerCapture?.(e.pointerId);
    if (ptrs.current.size === 2) { const [a, b] = [...ptrs.current.values()]; pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), s: zoom.s, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, x: zoom.x, y: zoom.y }; dep.current = null; }
    else dep.current = { x: e.clientX, y: e.clientY, t: performance.now(), zx: zoom.x, zy: zoom.y };
  };
  const onMove = (e) => {
    if (!ptrs.current.has(e.pointerId)) return; ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const P = pinch.current;
    if (P && ptrs.current.size === 2) { const [a, b] = [...ptrs.current.values()]; const s = Math.min(4, Math.max(1, (P.s * Math.hypot(a.x - b.x, a.y - b.y)) / P.d)); const k = s / P.s; setZoom(borner({ s, x: P.cx - (P.cx - P.x) * k, y: P.cy - (P.cy - P.y) * k })); return; }
    const D = dep.current; if (D && zoom.s > 1) setZoom(borner({ s: zoom.s, x: D.zx + e.clientX - D.x, y: D.zy + e.clientY - D.y }));
  };
  const onUp = (e) => {
    if (!ptrs.current.has(e.pointerId)) return; ptrs.current.delete(e.pointerId);
    if (pinch.current) { if (ptrs.current.size < 2) { pinch.current = null; if (zoom.s < 1.05) zoomReset(); } return; }
    const D = dep.current; dep.current = null; if (!D) return;
    const dx = e.clientX - D.x, dy = e.clientY - D.y, dt = performance.now() - D.t;
    if (zoom.s > 1 && Math.hypot(dx, dy) > 8) return;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && dt < 600) { aller(sens === "rtl" ? (dx > 0 ? 1 : -1) : dx < 0 ? 1 : -1); return; }
    if (Math.hypot(dx, dy) > 10) return;
    const now = performance.now();
    if (now - tap.current < 300) { tap.current = 0; if (zoom.s > 1) zoomReset(); else { const r = scene.current.getBoundingClientRect(); setZoom(borner({ s: 2.2, x: -(e.clientX - r.left) * 1.2, y: -(e.clientY - r.top) * 1.2 })); } return; }
    tap.current = now; const x = D.x;
    setTimeout(() => { if (tap.current !== now) return; const s = vers(x); if (s) aller(s); else setUi((u) => !u); }, 260);
  };
  useEffect(() => {
    const k = (e) => {
      if (e.key === "Escape") return onClose?.();
      if (vertical || fin) return;
      if (e.key === "ArrowRight") aller(sens === "rtl" ? -1 : 1);
      if (e.key === "ArrowLeft") aller(sens === "rtl" ? 1 : -1);
      if (e.key === " " || e.key === "PageDown") { e.preventDefault(); aller(1); }
      if (e.key === "PageUp") aller(-1);
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });
  // webtoon : la page courante suit le défilement
  const onScroll = () => {
    const D = defile.current; if (!D) return; const ims = [...D.querySelectorAll("img")];
    let i = ims.findIndex((im) => im.offsetTop + im.offsetHeight > D.scrollTop + D.clientHeight / 3); if (i < 0) i = ims.length - 1; if (i !== p) setP(i);
  };
  useEffect(() => { if (!vertical || !Array.isArray(pages)) return; const D = defile.current; const im = D?.querySelectorAll("img")[p]; if (D) D.scrollTop = im ? im.offsetTop : 0; }, [pages]); // eslint-disable-line react-hooks/exhaustive-deps

  const choisirMode = (m) => { setMode(m); try { localStorage.setItem("sx_planche_mode", m); } catch (_) { /* rien */ } setP((x) => (m === "simple" ? x : x)); };
  const ordre = sens === "rtl" ? [...vues].reverse() : vues;
  const titre = unit ? unit.c.title || `Chapitre ${unit.i + 1}` : "";

  return createPortal(
    <section className={"plr" + (ui ? "" : " cache")} role="dialog" aria-label={`Lecture : ${item.title}`} data-testid="planche-reader">
      {unit && <Cartons ci={ci} affiche={!item.has_bg} titre={unit.c.title || `Chapitre ${unit.i + 1}`} numero={unit.i + 1} image={item.has_bg ? bgUrl(item.id, item.updated_at) : item.has_poster ? posterUrl(item.id, item.updated_at, 900) : ""} />}
      {!vertical && (
        <div className="plr-scene" ref={scene} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={(e) => { ptrs.current.delete(e.pointerId); pinch.current = null; dep.current = null; }}
          onWheel={(e) => { if (!e.ctrlKey) return; const s = Math.min(4, Math.max(1, zoom.s * (e.deltaY < 0 ? 1.1 : 0.9))); setZoom(s === 1 ? { s: 1, x: 0, y: 0 } : borner({ ...zoom, s })); }}>
          {pages === null && <p className="plr-msg">Chargement des planches…</p>}
          {pages === "ferme" && <div className="plr-msg"><IoLockClosedOutline size={30} /><b>Ce chapitre est réservé</b><span>Il se débloque avec l'achat de l'œuvre ou l'abonnement : « Débloquer », dans le menu de l'œuvre.</span></div>}
          {Array.isArray(pages) && n > 0 && (
            <div key={`${ci}-${vues[0]}`} className={"plr-pages" + (vues.length > 1 ? " double" : "") + (anim ? (anim > 0 === (sens !== "rtl") ? " de-droite" : " de-gauche") : "")}
              style={zoom.s === 1 ? undefined : { transform: `translate(${zoom.x}px,${zoom.y}px) scale(${zoom.s})` }}>
              {ordre.map((i) => <img key={i} src={pages[i].url} alt={`Page ${i + 1}`} draggable={false} />)}
            </div>)}
        </div>)}
      {vertical && (
        <div className="plr-defile" ref={defile} onScroll={onScroll} onClick={() => setUi((u) => !u)}>
          {pages === null && <p className="plr-msg">Chargement des planches…</p>}
          {pages === "ferme" && <div className="plr-msg"><IoLockClosedOutline size={30} /><b>Ce chapitre est réservé</b><span>Il se débloque avec l'achat de l'œuvre ou l'abonnement.</span></div>}
          {Array.isArray(pages) && pages.map((x, i) => <img key={i} src={x.url} alt={`Bande ${i + 1}`} loading="lazy" width={x.w || undefined} height={x.h || undefined} />)}
          {Array.isArray(pages) && n > 0 && <div className="plr-suite">{ci + 1 < units.length
            ? <button className="plr-btn p" onClick={(e) => { e.stopPropagation(); chapitre(ci + 1, 0); }}>Chapitre suivant <IoArrowForward /></button>
            : <button className="plr-btn p" onClick={(e) => { e.stopPropagation(); terminer(); }}>Fin de l'œuvre</button>}</div>}
        </div>)}

      <header className="plr-barre">
        <button className="plr-rond" onClick={onClose} aria-label="Fermer la lecture" data-testid="planche-close"><IoChevronBack size={20} /></button>
        <div className="plr-t"><b>{item.title}</b><small>{titre}</small></div>
        <span className="plr-sens"><Fleche sens={sens} />{SENS[sens]}</span>
      </header>
      <footer className="plr-bas">
        <div className={"plr-ligne" + (sens === "rtl" ? " rtl" : "")}>
          <button className="plr-ch" onClick={() => chapitre(ci - 1)} disabled={ci === 0} aria-label="Chapitre précédent">{sens === "rtl" ? "›" : "‹"}</button>
          <span>{vues.length > 1 ? `${vues[0] + 1}-${vues[1] + 1}` : Math.min(p, Math.max(0, n - 1)) + 1}</span>
          <input type="range" min="0" max={Math.max(0, n - 1)} value={Math.min(p, Math.max(0, n - 1))} aria-label="Aller à la page"
            onChange={(e) => { const v = +e.target.value; if (vertical) { const im = defile.current?.querySelectorAll("img")[v]; if (im) defile.current.scrollTop = im.offsetTop; setP(v); } else { setP(vue(v)[0]); zoomReset(); } }} />
          <span>{n}</span>
          <button className="plr-ch" onClick={() => chapitre(ci + 1)} disabled={ci + 1 >= units.length} aria-label="Chapitre suivant">{sens === "rtl" ? "‹" : "›"}</button>
        </div>
        {!vertical && <div className="plr-modes">{[["auto", "Auto"], ["simple", "Une page"], ["double", "Double page"]].map(([k, t]) => <button key={k} className={mode === k ? "on" : ""} onClick={() => choisirMode(k)}>{t}</button>)}</div>}
      </footer>
      {indice && <div className="plr-indice" aria-hidden="true"><Fleche sens={sens} w={110} h={40} /><b>{SENS[sens]}</b><small>{vertical ? "Fais défiler" : "Touche le bord ou glisse le doigt"}</small></div>}
      {fin && (
        <div className="plr-fin" role="dialog" aria-label="Fin">
          <div>
            <button className="plr-x" onClick={() => setFin(false)} aria-label="Fermer"><IoClose size={18} /></button>
            <small>FIN · {(catLabel || "").toUpperCase()}</small>
            <h2>{item.title}</h2>
            <p>Merci d'avoir lu jusqu'au bout.</p>
            {onComment && <button className="plr-btn" onClick={() => { setFin(false); onComment(); }}><IoChatbubbleEllipsesOutline /> Laisser un mot à l'auteur</button>}
            <button className="plr-btn" onClick={() => { setFin(false); chapitre(0, 0); }}>Relire depuis le début</button>
            <button className="plr-btn" onClick={onClose}>Revenir au monde</button>
            {next && <button className="plr-btn p" onClick={() => onNext?.(next)}>{nextCover && <img src={nextCover} alt="" />}Œuvre suivante : {next.title} <IoArrowForward /></button>}
          </div>
        </div>)}
    </section>, document.body);
}
