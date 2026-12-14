import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoArrowBack, IoChevronDown, IoImageOutline, IoTrashOutline, IoPrintOutline, IoWarningOutline, IoCubeOutline, IoDocumentTextOutline, IoGridOutline, IoDownloadOutline, IoCheckmarkCircle, IoAlertCircle, IoClose } from "react-icons/io5";
import { coverImages, toPngUrl, downloadUrl } from "@/lib/coverImage";
import { CoverDialog, SPINE_FONTS } from "@/components/atelier/AlexCore";
import { PRINT_FORMATS, PRINT_PAPERS, DEF_PRINT, fmtOfPrint, marginsFor, coverDims, gutterMin, printWarnings, interiorPdf, coverPdf, fmtMm, PT_MM, MM, BLEED } from "@/lib/impression";
import { cleanHtml } from "@/lib/manuscrit";

// ============ LE LIVRE IMPRIMÉ ============
// Le format, le corps du texte, les pages de début, la couverture complète (1re, dos, 4e) vue à plat et en 3D,
// et les fichiers à envoyer à l'imprimeur (intérieur et couverture en PDF) ou à un illustrateur (le gabarit).

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const PRINT_FONTS = { livre: '"Spectral",Georgia,serif', literata: '"Literata",Georgia,serif', garamond: '"EB Garamond",Garamond,Georgia,serif', moderne: "Inter,Helvetica,Arial,sans-serif", machine: '"Courier Prime","Courier New",monospace' };
const coverFontHref = (f) => `https://fonts.googleapis.com/css2?family=${String(f).replace(/ /g, "+")}&display=swap`;
export const DEF_COVER = { bg: "", ink: "", img: "", fit: "pleine", wrap: false, title: "", sub: "", author: "", font: "", pos: "haut", band: "", blurb: "", bio: "", price: "", quote: "", spine: "fr" };

/* --- compter les pages du livre imprimé (la vraie mise en page, hors écran) --- */
export function measurePrint(o) { return measurePrintDetail(o).pages; }
export function measurePrintDetail({ chapters, P, font, front }) {
  const p = { ...DEF_PRINT, ...(P || {}) }; const f = fmtOfPrint(p);
  const count = (pages) => { const m = marginsFor(p, pages); const tw = f.w - m.inner - m.outer; const th = f.h - m.top - m.bottom;
    const box = document.createElement("div"); box.style.cssText = `position:fixed;left:-99999px;top:0;visibility:hidden;width:${tw}mm;height:${th}mm;column-width:${tw}mm;column-gap:0;column-fill:auto;font:${p.pt}pt/${p.lead} ${font};text-align:justify;hyphens:auto;orphans:2;widows:2`;
    box.lang = "fr"; document.body.append(box); const colW = tw * MM; let total = 0; const blanks = [];
    const fm = front || {}; total += (fm.titlePage !== false ? 1 : 0) + (fm.copyright !== false ? 1 : 0) + (fm.dedication ? 1 : 0) + (fm.toc ? Math.max(1, Math.ceil(chapters.length / 22)) : 0);
    for (const c of chapters) {
      box.innerHTML = `<div style="height:${th * 0.22}mm"></div><div style="font-size:1.75em;line-height:1.2;text-align:center;margin-bottom:2.2em">${esc(c.title)}</div>` + c.html.replace(/<p>/g, '<p style="margin:0;text-indent:1.5em">').replace(/<hr\s*\/?>/g, '<hr style="break-after:column;border:0;height:0;margin:0">');
      const r = document.createRange(); r.selectNodeContents(box); const b = r.getBoundingClientRect(); const L = box.getBoundingClientRect().left;
      const n = Math.max(1, Math.floor((b.right - 1 - L) / colW) + 1);
      const bl = !!(p.recto && total % 2 === 1); blanks.push(bl); if (bl) total += 1; // le chapitre commence en page de droite
      total += n;
    }
    box.remove(); return { pages: total + (total % 2), blanks }; };
  // le petit fond dépend du nombre de pages : on recompte une fois avec la bonne marge
  const first = count(200).pages; return count(first);
}

/* --- la couverture complète, dessinée en millimètres (la même pour l'écran, la 3D et le PDF) --- */
export function CoverFlat({ C, jaq, dims, guides = false, part = null, title, noSpineText = false }) {
  const { w, h, spine: s, bleed: b, totalW, totalH } = dims; const bg = C.bg || jaq?.color || "#1d2433"; const ink = C.ink || jaq?.ink || "#f3ecdd"; const font = C.font || jaq?.font || "Cormorant Garamond";
  const T = C.title || title || "Sans titre"; const back = { left: 0, w: b + w }; const sp = { left: b + w, w: s }; const fr = { left: b + w + s, w: w + b };
  const off = part === "front" ? -(b + w + s) : part === "spine" ? -(b + w) : part === "back" ? -b : 0;
  const tSize = Math.max(18, Math.min(44, 260 / Math.max(6, T.length))) * (w / 148);
  const titleBlock = (
    <div style={{ position: "absolute", left: `${fr.left + 10}mm`, width: `${w - 19.5}mm`, top: C.pos === "bas" ? "auto" : C.pos === "milieu" ? "50%" : `${b + 22}mm`, bottom: C.pos === "bas" ? `${b + 24}mm` : "auto", transform: C.pos === "milieu" ? "translateY(-50%)" : "none", textAlign: "center", color: ink, fontFamily: `"${font}",serif`, ...(C.band ? { background: C.band, padding: "5mm 4mm" } : {}) }}>
      <div style={{ fontSize: `${tSize}pt`, lineHeight: 1.08, fontWeight: 600, textShadow: C.img && !C.band ? "0 1px 8px rgba(0,0,0,.45)" : "none" }}>{T}</div>
      {C.sub && <div style={{ fontSize: `${tSize * 0.38}pt`, marginTop: "3mm", fontStyle: "italic", opacity: 0.9 }}>{C.sub}</div>}
    </div>);
  return (
    <div className="pc-flat" style={{ position: "relative", width: `${totalW}mm`, height: `${totalH}mm`, background: bg, overflow: "hidden", transform: off ? `translateX(${off}mm) translateY(-${part ? b : 0}mm)` : undefined, fontFamily: `"${font}",serif` }}>
      {C.img && C.wrap && <img src={C.img} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
      {C.img && !C.wrap && C.fit === "pleine" && <img src={C.img} alt="" style={{ position: "absolute", left: `${fr.left}mm`, top: 0, width: `${fr.w}mm`, height: "100%", objectFit: "cover" }} />}
      {C.img && !C.wrap && C.fit === "cadre" && <img src={C.img} alt="" style={{ position: "absolute", left: `${fr.left + 14}mm`, top: `${b + h * 0.3}mm`, width: `${w - 28}mm`, height: `${h * 0.45}mm`, objectFit: "cover", boxShadow: "0 1mm 3mm rgba(0,0,0,.35)" }} />}
      {/* la 1re */}
      {titleBlock}
      {C.author && <div style={{ position: "absolute", left: `${fr.left + 10}mm`, width: `${w - 19.5}mm`, [C.pos === "bas" ? "top" : "bottom"]: `${b + 14}mm`, textAlign: "center", color: ink, fontSize: `${11 * (w / 148)}pt`, letterSpacing: ".12em", textTransform: "uppercase", textShadow: C.img ? "0 1px 6px rgba(0,0,0,.5)" : "none" }}>{C.author}</div>}
      {/* le dos */}
      {dims.spineText && !noSpineText && <div style={{ position: "absolute", left: `${sp.left}mm`, width: `${s}mm`, top: `${b + 8}mm`, height: `${h - 16}mm`, display: "flex", alignItems: "center", justifyContent: "space-between", writingMode: "vertical-rl", transform: C.spine === "fr" ? "rotate(180deg)" : "none", color: ink, fontSize: `${Math.min(11, s * 0.5 / PT_MM)}pt`, whiteSpace: "nowrap", overflow: "hidden", gap: "4mm" }}><b style={{ fontWeight: 600 }}>{T}</b><span style={{ fontSize: ".8em", letterSpacing: ".1em" }}>{C.author}</span></div>}
      {/* la 4e */}
      <div style={{ position: "absolute", left: `${b + 10}mm`, width: `${w - 20}mm`, top: `${b + 16}mm`, color: ink, fontFamily: '"Spectral",Georgia,serif', fontSize: `${10 * Math.min(1.25, w / 148)}pt`, lineHeight: 1.45, textAlign: "justify" }}>
        {C.quote && <p style={{ fontStyle: "italic", textAlign: "center", margin: "0 0 5mm", fontSize: "1.1em" }}>{C.quote}</p>}
        {(C.blurb || "").split(/\n{2,}|\n/).filter(Boolean).map((x, i) => <p key={i} style={{ margin: "0 0 2.5mm" }}>{x}</p>)}
        {C.bio && <p style={{ margin: "6mm 0 0", fontSize: ".85em", opacity: 0.9, borderTop: `0.3mm solid ${ink}`, paddingTop: "3mm" }}>{C.bio}</p>}
      </div>
      {C.price && <div style={{ position: "absolute", left: `${b + 10}mm`, bottom: `${b + 9}mm`, color: ink, fontSize: "10pt" }}>{C.price}</div>}
      {guides && <>
        <div className="pc-g bleed" style={{ left: `${b}mm`, top: `${b}mm`, width: `${totalW - 2 * b}mm`, height: `${h}mm` }} />
        <div className="pc-g spine" style={{ left: `${sp.left}mm`, width: `${s}mm`, top: 0, height: "100%" }} />
        <div className="pc-g hinge" style={{ left: `${sp.left - 10}mm`, width: `${s + 20}mm`, top: 0, height: "100%" }} />
        <div className="pc-g bar" style={{ left: `${b + w - 6.35 - 50.8}mm`, top: `${b + h - 6.35 - 30.5}mm`, width: "50.8mm", height: "30.5mm" }}><span>Code-barres</span></div>
        <span className="pc-lab" style={{ left: `${b + w / 2}mm` }}>4e de couverture</span><span className="pc-lab" style={{ left: `${fr.left + w / 2}mm` }}>1re de couverture</span>
      </>}
    </div>);
}

// le livre en volume, à ses vraies proportions et sa vraie épaisseur ; il tourne au doigt
// À l'échelle : la même échelle pour tous les formats (celle d'un A4), pour qu'un poche paraisse vraiment plus petit qu'un grand format.
// « Plein cadre » agrandit le livre pour voir les détails. Une règle de 5 cm donne la mesure.
function Book3D({ C, jaq, dims, title, paper, onImage }) {
  const [ry, setRy] = useState(-28); const [rx, setRx] = useState(8); const drag = useRef(null); const [scaled, setScaled] = useState(true);
  const box = useRef(null); const [room, setRoom] = useState({ h: 400, w: 300 });
  useLayoutEffect(() => { const el = box.current; if (!el) return; const fit = () => setRoom({ h: Math.max(160, Math.min(400, el.clientHeight - 96)), w: Math.max(140, Math.min(300, el.clientWidth * 0.5)) }); fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect(); }, []);
  const { w, h, spine: s } = dims; const k = scaled ? Math.min(1, room.h / (297 * MM), room.w / (210 * MM)) : Math.min(1, room.h / (h * MM), room.w / (w * MM)); const px = (mm) => mm * MM * k; const t = Math.max(px(s), 3);
  const pcol = (PRINT_PAPERS.find((x) => x[0] === paper) || PRINT_PAPERS[0])[3];
  const face = (part, wid) => <div className="b3-clip" style={{ width: wid, height: px(h) }}><div style={{ transform: `scale(${k})`, transformOrigin: "0 0" }}><CoverFlat C={C} jaq={jaq} dims={dims} part={part} title={title} /></div></div>;
  return (
    <div className="b3" ref={box} onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, ry, rx }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { const d = drag.current; if (!d) return; setRy(d.ry + (e.clientX - d.x) * 0.5); setRx(Math.max(-30, Math.min(30, d.rx - (e.clientY - d.y) * 0.3))); }} onPointerUp={() => { drag.current = null; }} data-testid="ms-3d">
      <div className="b3-book" style={{ width: px(w), height: px(h), transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }}>
        <div className="b3-f front" style={{ transform: `translateZ(${t / 2}px)` }}>{face("front", px(w))}</div>
        <div className="b3-f back" style={{ transform: `rotateY(180deg) translateZ(${t / 2}px)` }}>{face("back", px(w))}</div>
        <div className="b3-f spine" style={{ width: t, transform: `rotateY(-90deg) translateZ(${t / 2}px)`, left: 0 }}>{face("spine", t)}</div>
        <div className="b3-f edge" style={{ width: t, height: px(h), background: `repeating-linear-gradient(90deg,${pcol},${pcol} 1px,#d9d0bc 1px,#d9d0bc 2px)`, transform: `rotateY(90deg) translateZ(${px(w) - t / 2}px)`, left: 0 }} />
        <div className="b3-f top" style={{ width: px(w), height: t, background: `repeating-linear-gradient(0deg,${pcol},${pcol} 1px,#d9d0bc 1px,#d9d0bc 2px)`, transform: `rotateX(90deg) translateZ(${t / 2}px)`, top: 0 }} />
        <div className="b3-f bottom" style={{ width: px(w), height: t, background: `repeating-linear-gradient(0deg,${pcol},${pcol} 1px,#d9d0bc 1px,#d9d0bc 2px)`, transform: `rotateX(-90deg) translateZ(${px(h) - t / 2}px)`, top: 0 }} />
      </div>
      <div className="b3-btns">{[["1re", -28], ["Dos", 62], ["4e", 152]].map(([n, a]) => <button key={n} onClick={(e) => { e.stopPropagation(); setRy(a); setRx(6); }}>{n}</button>)}
        <button className={scaled ? "on" : ""} onClick={(e) => { e.stopPropagation(); setScaled(!scaled); }} title="À l'échelle : tous les formats à la même échelle, pour les comparer" data-testid="b3-scale">{scaled ? "À l'échelle" : "Plein cadre"}</button>
        {onImage && <button onClick={(e) => { e.stopPropagation(); onImage(); }} title="Les images du livre (3D, 1re, 4e, à plat), à télécharger" data-testid="b3-img"><IoDownloadOutline size={13} /> Image</button>}</div>
      <div className="b3-ruler" aria-hidden="true"><i style={{ width: px(50) }} /><span className="mono">5 cm{scaled ? "" : " (agrandi)"}</span></div>
    </div>);
}

/* --- l'atelier d'impression --- */
export function PrintStudio({ ms, chapters, author: authorDef, saveMs, onClose, startTab = "3d" }) {
  const M = ms.fields.manuscrit; const [P, setP] = useState(() => ({ ...DEF_PRINT, ...(M.print || {}) })); const [C, setC] = useState(() => ({ ...DEF_COVER, author: authorDef || "", img: M.cover || "", ...(M.pcover || {}) }));
  const [front, setFront] = useState(() => ({ titlePage: true, copyright: true, toc: false, dedication: "", isbn: "", legal: "", printer: "", ...(M.front || {}) }));
  const [tab, setTab] = useState(startTab); const [open, setOpen] = useState("format"); const [pages, setPages] = useState(0); const [imgDlg, setImgDlg] = useState(false);
  const font = PRINT_FONTS[(M.text || {}).font] || PRINT_FONTS.livre;
  const chs = useMemo(() => chapters.map((c) => ({ title: c.title, html: cleanHtml(c.html).replace(/<h2[^>]*>[\s\S]*?<\/h2>/g, "") })), [chapters]);
  useEffect(() => { const t = setTimeout(() => { document.fonts.ready.then(() => setPages(measurePrint({ chapters: chs, P, font, front }))); }, 120); return () => clearTimeout(t); }, [chs, P, font, front]);
  useEffect(() => { const f = C.font || M.jaq?.font; if (!f) return; const id = "pc-font-" + f.replace(/ /g, "-"); if (document.getElementById(id)) return; const l = document.createElement("link"); l.id = id; l.rel = "stylesheet"; l.href = coverFontHref(f); document.head.appendChild(l); }, [C.font, M.jaq]);
  const save = (o = {}) => saveMs({ print: P, pcover: C, front, ...(pagesR.current ? { pages: pagesR.current } : {}), ...o });
  const pagesR = useRef(0); pagesR.current = pages;
  useEffect(() => { const t = setTimeout(() => save(), 600); return () => clearTimeout(t); }, [P, C, front]); // eslint-disable-line react-hooks/exhaustive-deps
  const f = fmtOfPrint(P); const n = pages || 0; const dims = coverDims(P, n || 24); const m = marginsFor(P, n || 200); const warns = n ? printWarnings(P, n) : [];
  const setPk = (k, v) => setP((x) => ({ ...x, [k]: v })); const setCk = (k, v) => setC((x) => ({ ...x, [k]: v })); const setFk = (k, v) => setFront((x) => ({ ...x, [k]: v }));
  const sec = (k, label, sum, body, t) => (<div className={"msb-sec" + (open === k ? " open" : "")} key={k}><button className="msb-h" onClick={() => { setOpen(open === k ? null : k); if (t) setTab(t); }} data-testid={`pr-sec-${k}`}><b>{label}</b><span>{sum}</span><IoChevronDown size={16} /></button>{open === k && <div className="msb-b">{body}</div>}</div>);
  const field = (label, v, on, ph, area) => <label className="msx-f"><span className="mono">{label}</span>{area ? <textarea className="ax-in pr-area" value={v} onChange={(e) => on(e.target.value)} placeholder={ph} rows={area} /> : <input className="ax-in" value={v} onChange={(e) => on(e.target.value)} placeholder={ph} />}</label>;
  const chip = (on, label, fn) => <button className={"msx-chip" + (on ? " on" : "")} onClick={fn}>{label}</button>;
  const exportInterior = () => { if (warns.length) toast(warns[0]); const det = measurePrintDetail({ chapters: chs, P, font, front }); interiorPdf({ title: ms.title, author: C.author, front, chapters: chs, P, font, pages: det.pages, blanks: det.blanks }); toast("Choisis « Enregistrer au format PDF » dans la fenêtre d'impression"); };
  const exportCover = (guides) => { const box = document.createElement("div"); box.style.cssText = "position:fixed;left:-99999px;top:0"; document.body.append(box);
    import("react-dom/client").then(({ createRoot }) => { const root = createRoot(box); root.render(<CoverFlat C={C} jaq={M.jaq} dims={dims} title={ms.title} guides={guides} />);
      setTimeout(() => { const font2 = C.font || M.jaq?.font || "Cormorant Garamond"; coverPdf({ title: ms.title, dims, html: `<link rel="stylesheet" href="${coverFontHref(font2)}"><style>.pc-g{position:absolute;border:0.3mm dashed #e0245e;pointer-events:none}.pc-g.spine{border-color:#1e88e5}.pc-g.hinge{border:0;background:rgba(30,136,229,.06)}.pc-g.bar{background:#fff;border-color:#333}.pc-g.bar span{font:7pt Arial;position:absolute;left:2mm;top:2mm;color:#333}.pc-lab{position:absolute;bottom:1mm;transform:translateX(-50%);font:7pt Arial;color:#e0245e}</style>` + box.innerHTML });
        root.unmount(); box.remove(); }, 400); });
    toast(guides ? "Le gabarit : pour un illustrateur, avec les coupes, le dos et la place du code-barres" : "Choisis « Enregistrer au format PDF » dans la fenêtre d'impression"); };
  // les images du livre (PNG) : la 3D, la 1re, la 4e, la couverture à plat
  const [imgs, setImgs] = useState(null); const [imgSel, setImgSel] = useState("mock");
  const makeImages = async () => { setImgs("…");
    try { const font2 = C.font || M.jaq?.font || "Cormorant Garamond"; if (!document.getElementById("pc-font-" + font2.replace(/ /g, "-"))) { const l = document.createElement("link"); l.id = "pc-font-" + font2.replace(/ /g, "-"); l.rel = "stylesheet"; l.href = coverFontHref(font2); document.head.appendChild(l); }
      const r = await coverImages({ element: <CoverFlat C={C} jaq={M.jaq} dims={dims} title={ms.title} noSpineText />, dims, title: C.title || ms.title || "Sans titre", author: C.author, font: font2, ink: C.ink || M.jaq?.ink || "#f3ecdd", bg: C.bg || M.jaq?.color || "#1d2433", dir: C.spine });
      const out = {}; for (const k of ["mock", "front", "back", "flat", "ebook"]) out[k] = await toPngUrl(r[k]); setImgs(out);
    } catch (e) { setImgs(null); toast("L'image n'a pas pu être créée : " + (e?.message || "erreur")); } };
  // l'image de couverture : sa taille réelle, pour vérifier les 300 dpi
  const [imgPx, setImgPx] = useState(null);
  useEffect(() => { if (!C.img) { setImgPx(null); return; } const im = new Image(); im.onload = () => setImgPx({ w: im.naturalWidth, h: im.naturalHeight }); im.onerror = () => setImgPx(null); im.src = C.img; }, [C.img]);
  const [dest, setDest] = useState(P.dest || "kdp");
  const flatRef = useRef(null); const [flatK, setFlatK] = useState(0.5);
  useLayoutEffect(() => { const el = flatRef.current; if (!el) return; const fit = () => setFlatK(Math.min((el.clientWidth - 20) / (dims.totalW * MM), (el.clientHeight - 20) / (dims.totalH * MM))); fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect(); }, [dims.totalW, dims.totalH, tab]);
  return createPortal(
    <div className="msb pr" role="dialog" aria-modal="true" aria-label="Le livre imprimé" data-testid="ms-print">
      <header className="msb-top">
        <button className="ax-rb msx-ib" onClick={() => { save(); onClose(); }} aria-label="Fermer"><IoArrowBack size={16} /></button>
        <div className="msx-tt"><span className="mono">LE LIVRE IMPRIMÉ · {f.n.toUpperCase()} · {n ? `${n} PAGES` : "…"}</span><b>{ms.title}</b></div>
        <span className="grow" />
        <button className="msx-pri" onClick={exportInterior} data-testid="pr-export-int"><IoPrintOutline size={16} /> <span className="pr-hide-s">Intérieur PDF</span></button>
      </header>
      <div className="msb-prev">
        <div className="msb-seg" role="tablist">
          <button className={tab === "3d" ? "on" : ""} onClick={() => setTab("3d")} data-testid="pr-tab-3d"><IoCubeOutline size={14} /> 3D</button>
          <button className={tab === "flat" ? "on" : ""} onClick={() => setTab("flat")} data-testid="pr-tab-flat"><IoGridOutline size={14} /> À plat</button>
          <button className={tab === "page" ? "on" : ""} onClick={() => setTab("page")} data-testid="pr-tab-page"><IoDocumentTextOutline size={14} /> Une page</button>
        </div>
        <div className="msb-stage" ref={flatRef}>
          {tab === "3d" && <Book3D C={C} jaq={M.jaq} dims={dims} title={ms.title} paper={P.paper} onImage={makeImages} />}
          {tab === "flat" && <div style={{ width: dims.totalW * MM * flatK, height: dims.totalH * MM * flatK }}><div style={{ transform: `scale(${flatK})`, transformOrigin: "0 0" }}><CoverFlat C={C} jaq={M.jaq} dims={dims} title={ms.title} guides /></div></div>}
          {tab === "page" && <PagePrev P={P} m={m} f={f} font={font} ch={chs[0]} paper={P.paper} />}
        </div>
        <p className="pr-dims mono">{tab === "page" ? `${fmtMm(f.w)} × ${fmtMm(f.h)} mm · ${P.pt} pt · petit fond ${fmtMm(m.inner)} mm` : `Couverture à plat : ${fmtMm(dims.totalW)} × ${fmtMm(dims.totalH)} mm · dos ${fmtMm(dims.spine)} mm · fond perdu ${fmtMm(BLEED)} mm`}</p>
      </div>
      <div className="msb-opts">
        {warns.length > 0 && <div className="pr-warn">{warns.map((x, i) => <p key={i}><IoWarningOutline size={15} /> {x}</p>)}</div>}
        {sec("format", "Le format", `${f.n} · ${fmtMm(f.w / 10)} × ${fmtMm(f.h / 10)} cm`, <>
          {["France", "Amazon KDP", "Beau livre"].map((g) => <div key={g}><p className="mono msx-lab">{g.toUpperCase()}</p><div className="pr-fmts">{PRINT_FORMATS.filter((x) => x.g === g).map((x) => <button key={x.k} className={P.fmt === x.k ? "on" : ""} onClick={() => setPk("fmt", x.k)} data-testid={`pr-fmt-${x.k}`}><i style={{ width: x.w / 6, height: x.h / 6 }} /><b>{x.n}</b><small>{x.d}</small></button>)}</div></div>)}
          <p className="mono msx-lab">FORMAT LIBRE</p><div className="msx-row2"><button className={"msx-chip" + (P.fmt === "libre" ? " on" : "")} onClick={() => setPk("fmt", "libre")}>Libre</button>{P.fmt === "libre" && <><input className="ax-in pr-num" type="number" min="80" max="330" value={P.w || 148} onChange={(e) => setPk("w", +e.target.value)} aria-label="Largeur en mm" /> × <input className="ax-in pr-num" type="number" min="100" max="330" value={P.h || 210} onChange={(e) => setPk("h", +e.target.value)} aria-label="Hauteur en mm" /> mm</>}</div>
        </>, "page")}
        {sec("corps", "Le texte imprimé", `${P.pt} pt · interligne ${P.lead}`, <>
          <div className="msx-big"><span className="msx-m" style={{ margin: 0 }}>Corps</span><input type="range" min="8" max="18" step="0.5" value={P.pt} onChange={(e) => setPk("pt", +e.target.value)} aria-label="Corps du texte en points" data-testid="pr-pt" /><b className="mono">{P.pt} pt</b></div>
          <p className="msx-m">Un roman se compose en général entre 10 et 12 pt ; 14 pt et plus pour un livre en gros caractères. Ce réglage change le nombre de pages. Pour simplement voir plus grand en écrivant, utilise « Taille à l'écran » dans le panneau Texte : elle ne touche pas au livre.</p>
          <div className="msx-chips">{[1.25, 1.35, 1.4, 1.5, 1.6].map((x) => chip(Math.abs(P.lead - x) < 0.01, `Interligne ${x}`, () => setPk("lead", x)))}</div>
          <p className="mono msx-lab">LE PAPIER</p><div className="msx-chips">{PRINT_PAPERS.map(([k, nn]) => chip(P.paper === k, nn, () => setPk("paper", k)))}</div>
          <p className="msx-m">Le crème est plus épais : le dos grandit d'environ 10 %.</p>
          <p className="mono msx-lab">LES MARGES (MM)</p>
          <div className="pr-margins">{[["top", "Haut"], ["bottom", "Bas"], ["outer", "Extérieur"], ["inner", "Reliure"]].map(([k, l]) => <label key={k}><span>{l}</span><input className="ax-in pr-num" type="number" min="5" max="40" step="0.5" value={(P.margins || DEF_PRINT.margins)[k]} onChange={(e) => setP((x) => ({ ...x, margins: { ...DEF_PRINT.margins, ...(x.margins || {}), [k]: +e.target.value } }))} /></label>)}</div>
          <p className="msx-m">La marge de reliure grandit toute seule avec l'épaisseur du livre ({n} pages : au moins {fmtMm(gutterMin(n || 1))} mm pour KDP, {fmtMm(m.inner)} mm utilisés).</p>
          <div className="msx-chips">{chip(P.recto, "Chapitres en page de droite", () => setPk("recto", !P.recto))}{chip(P.folio, "Numéros de page", () => setPk("folio", !P.folio))}{chip(P.bleed, "Images à fond perdu", () => setPk("bleed", !P.bleed))}</div>
        </>, "page")}
        {sec("debut", "Les pages de début", [front.titlePage && "titre", front.copyright && "mentions", front.dedication && "dédicace", front.toc && "sommaire"].filter(Boolean).join(", ") || "Aucune", <>
          <div className="msx-chips">{chip(front.titlePage, "Page de titre", () => setFk("titlePage", !front.titlePage))}{chip(front.copyright, "Mentions légales", () => setFk("copyright", !front.copyright))}{chip(front.toc, "Table des matières", () => setFk("toc", !front.toc))}</div>
          {field("AUTEUR", C.author, (v) => setCk("author", v), "Ton nom d'auteur")}
          {front.copyright && <>{field("ISBN", front.isbn, (v) => setFk("isbn", v), "978-…  (KDP peut t'en donner un gratuitement)")}{field("DÉPÔT LÉGAL", front.legal, (v) => setFk("legal", v), "Par exemple : janvier 2027")}{field("IMPRIMÉ PAR", front.printer, (v) => setFk("printer", v), "Le nom de l'imprimeur")}</>}
          {field("DÉDICACE", front.dedication, (v) => setFk("dedication", v), "À ceux qui…", 2)}
        </>)}
        {sec("une", "La 1re de couverture", C.img ? "Image et titre" : "Titre", <>
          <div className="msx-row2"><button className="ax-ghost" onClick={() => setImgDlg(true)} data-testid="pr-img"><IoImageOutline size={15} /> {C.img ? "Changer l'image" : "Choisir une image"}</button>{C.img && <button className="ax-ghost" onClick={() => setCk("img", "")}><IoTrashOutline size={15} /> Retirer</button>}</div>
          {C.img && <div className="msx-chips" style={{ marginTop: 8 }}>{chip(C.fit === "pleine" && !C.wrap, "Pleine 1re", () => setC((x) => ({ ...x, fit: "pleine", wrap: false })))}{chip(C.fit === "cadre" && !C.wrap, "Encadrée", () => setC((x) => ({ ...x, fit: "cadre", wrap: false })))}{chip(C.wrap, "Sur toute la couverture", () => setCk("wrap", !C.wrap))}</div>}
          <p className="msx-m" style={{ marginTop: 8 }}>Pour l'impression, une image d'au moins 300 dpi : environ {Math.round((dims.w + BLEED) / 25.4 * 300)} × {Math.round(dims.totalH / 25.4 * 300)} pixels pour la 1re.</p>
          {field("TITRE", C.title, (v) => setCk("title", v), ms.title)}{field("SOUS-TITRE", C.sub, (v) => setCk("sub", v), "Roman")}
          <p className="mono msx-lab">LA POLICE DU TITRE</p><select className="ax-in" value={C.font} onChange={(e) => setCk("font", e.target.value)}>{SPINE_FONTS.map((x) => <option key={x || "a"} value={x}>{x || "Celle de la jaquette"}</option>)}</select>
          <p className="mono msx-lab">LE TITRE EST POSÉ</p><div className="msx-chips">{[["haut", "En haut"], ["milieu", "Au milieu"], ["bas", "En bas"]].map(([k, l]) => chip(C.pos === k, l, () => setCk("pos", k)))}</div>
          <p className="mono msx-lab">LES COULEURS</p>
          <div className="pr-cols"><label>Fond<input type="color" value={C.bg || M.jaq?.color || "#1d2433"} onChange={(e) => setCk("bg", e.target.value)} /></label><label>Texte<input type="color" value={C.ink || M.jaq?.ink || "#f3ecdd"} onChange={(e) => setCk("ink", e.target.value)} /></label><label>Bandeau<input type="color" value={C.band || "#000000"} onChange={(e) => setCk("band", e.target.value)} /></label>{C.band && <button className="msx-chip" onClick={() => setCk("band", "")}>Sans bandeau</button>}</div>
        </>, "3d")}
        {sec("quatre", "La 4e de couverture", C.blurb ? `${C.blurb.trim().split(/\s+/).length} mots` : "À écrire", <>
          {field("ACCROCHE", C.quote, (v) => setCk("quote", v), "Une phrase qui donne envie", 2)}
          {field("LE RÉSUMÉ", C.blurb, (v) => setCk("blurb", v), "Ce que le lecteur découvre en retournant le livre (150 à 200 mots)", 7)}
          {field("L'AUTEUR", C.bio, (v) => setCk("bio", v), "40 à 80 mots, à la troisième personne", 3)}
          {field("PRIX", C.price, (v) => setCk("price", v), "14,90 €")}
          <p className="msx-m">En bas à droite, un rectangle de 50,8 × 30,5 mm reste libre : KDP y imprime le code-barres de l'ISBN (il est affiché dans la vue « À plat »).</p>
          <p className="mono msx-lab">LE DOS</p><div className="msx-chips">{chip(C.spine === "fr", "Se lit de bas en haut (France)", () => setCk("spine", "fr"))}{chip(C.spine === "us", "De haut en bas (anglais)", () => setCk("spine", "us"))}</div>
          {!dims.spineText && <p className="msx-m">Moins de 80 pages : pas de texte sur le dos (règle KDP).</p>}
        </>, "flat")}
        {sec("check", "Prêt pour l'imprimeur", DESTS[dest].n, <PrintCheck dest={dest} setDest={(d) => { setDest(d); setPk("dest", d); }} P={P} n={n} m={m} dims={dims} imgPx={imgPx} C={C} applyMargins={(mm) => setP((x) => ({ ...x, margins: { ...DEF_PRINT.margins, ...(x.margins || {}), ...mm } }))} />)}
        {sec("export", "Les fichiers", "PDF et images", <>
          <button className="ax-ghost msx-wide" onClick={makeImages} data-testid="pr-images"><IoDownloadOutline size={15} /> Les images : 3D, 1re, 4e, à plat (PNG)</button>
          <button className="msx-pri msx-wide" onClick={exportInterior}><IoPrintOutline size={16} /> L'intérieur en PDF</button>
          <button className="msx-pri msx-wide" onClick={() => exportCover(false)} data-testid="pr-export-cov"><IoPrintOutline size={16} /> La couverture en PDF</button>
          <button className="ax-ghost msx-wide" onClick={() => exportCover(true)} data-testid="pr-export-gab"><IoGridOutline size={15} /> Le gabarit pour un illustrateur</button>
          <p className="msx-m" style={{ marginTop: 10 }}>Le PDF passe par l'impression de ton navigateur : choisis « Enregistrer au format PDF », sans marges ni en-têtes. Le texte reste net et les polices sont intégrées. Le gabarit montre les coupes, le dos, la charnière et la place du code-barres, aux mesures exactes : c'est le fichier à envoyer à un illustrateur.</p>
        </>)}
      </div>
      {imgs && <div className="pr-imgs" role="dialog" aria-modal="true" aria-label="Les images du livre" data-testid="pr-imgs" onClick={(e) => { if (e.target === e.currentTarget) setImgs(null); }}>
        <div className="pr-imgs-box">
          <header><b>Les images du livre</b><button className="ax-rb msx-ib" onClick={() => setImgs(null)} aria-label="Fermer"><IoClose size={16} /></button></header>
          {imgs === "…" ? <p className="pr-imgs-wait mono">PHOTOGRAPHIE DE LA COUVERTURE…</p> : <>
            <div className="msb-seg">{[["mock", "En 3D"], ["front", "La 1re"], ["back", "La 4e"], ["flat", "À plat"], ["ebook", "Ebook"]].map(([k, l]) => <button key={k} className={imgSel === k ? "on" : ""} onClick={() => setImgSel(k)} data-testid={`pr-imgs-${k}`}>{l}</button>)}</div>
            <div className="pr-imgs-view"><img src={imgs[imgSel]} alt={`${ms.title} : ${imgSel}`} /></div>
            <div className="msx-row2"><button className="msx-pri" onClick={() => downloadUrl(imgs[imgSel], `${(ms.title || "livre").replace(/[^\p{L}\p{N}]+/gu, "-")}-${imgSel}.png`)} data-testid="pr-imgs-dl"><IoDownloadOutline size={16} /> Télécharger le PNG</button></div>
            <p className="msx-m">Pour tes réseaux, ta Station ou un dossier de presse. Sur téléphone, un appui long sur l'image l'enregistre aussi. La 1re et la 4e sont à 300 dpi, aux mesures exactes du format. La couverture d'ebook fait 1600 × 2560 pixels, le format conseillé par Amazon KDP.</p></>}
        </div>
      </div>}
      {imgDlg && <CoverDialog b={{ id: "ms:" + ms.id, title: ms.title, room: "atelier", format: "livre" }} current={C.img} onClose={() => setImgDlg(false)} onSave={(u) => { setImgDlg(false); setCk("img", u || ""); }} />}
    </div>, document.querySelector(".at-root") || document.body);
}

// une page imprimée, à l'échelle : format, marges, corps, interligne
function PagePrev({ P, m, f, font, ch, paper }) {
  const ref = useRef(null); const [k, setK] = useState(0.5);
  useLayoutEffect(() => { const el = ref.current?.parentElement; if (!el) return; const fit = () => setK(Math.min((el.clientWidth - 30) / (f.w * MM * 2), (el.clientHeight - 30) / (f.h * MM))); fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect(); }, [f.w, f.h]);
  const pc = (PRINT_PAPERS.find((x) => x[0] === paper) || PRINT_PAPERS[0])[3];
  const pg = (side, html) => <div className="pr-pg" style={{ width: `${f.w}mm`, height: `${f.h}mm`, background: pc, padding: `${m.top}mm ${side === "l" ? m.inner : m.outer}mm ${m.bottom}mm ${side === "l" ? m.outer : m.inner}mm`, font: `${P.pt}pt/${P.lead} ${font}` }}><div className="pr-txt" dangerouslySetInnerHTML={{ __html: html }} /><i className="pr-guide" style={{ inset: `${m.top}mm ${side === "l" ? m.inner : m.outer}mm ${m.bottom}mm ${side === "l" ? m.outer : m.inner}mm` }} /></div>;
  const html = ch ? ch.html : "<p>Ton texte</p>";
  return <div ref={ref} style={{ width: f.w * MM * 2 * k, height: f.h * MM * k }}><div className="pr-spread" style={{ transform: `scale(${k})`, transformOrigin: "0 0" }}>{pg("l", `<h1 class="pr-h1"><small>Chapitre 1</small>${esc(ch?.title || "")}</h1>` + html)}{pg("r", html)}</div></div>;
}

/* --- prêt pour l'imprimeur : les réglages et la liste de vérifications de chaque imprimeur ---
   Sources (déc. 2026) : aide KDP (24 pages minimum, 828 maximum selon le format, texte sur le dos dès 80 pages,
   fond perdu 3,2 mm, marges extérieures 6,4 mm ou 9,6 mm avec fond perdu, petit fond selon le nombre de pages) ;
   IngramSpark (marges recommandées 13 mm de chaque côté, fond perdu 3 mm, rien d'important à moins de 6,4 mm du bord de la couverture,
   épaisseur du dos selon leur calculateur). Pour les imprimeurs français, le gabarit de l'imprimeur fait foi. */
export const DESTS = {
  kdp: { n: "Amazon KDP", note: "Vend sur Amazon, impression à la demande. ISBN gratuit possible." },
  ingram: { n: "IngramSpark", note: "Distribue aux librairies et bibliothèques. Marges plus larges recommandées." },
  fr: { n: "Imprimeur français", note: "CoolLibri, BoD, Lulu, un imprimeur local : demande toujours son gabarit." },
};
function PrintCheck({ dest, setDest, P, n, m, dims, imgPx, C, applyMargins }) {
  const out = P.bleed ? 9.6 : 6.4; const items = [];
  const ok = (cond, good, bad, fix) => items.push({ ok: !!cond, t: cond ? good : bad, fix });
  if (dest === "kdp") {
    ok(n >= 24 && n <= 828, `${n} pages : dans les limites de KDP (24 à 828).`, `${n} pages : KDP imprime de 24 à 828 pages.`);
    ok(m.inner >= gutterMin(n || 1), `Marge de reliure ${fmtMm(m.inner)} mm (KDP demande ${fmtMm(gutterMin(n || 1))} mm pour ${n} pages).`, `Marge de reliure trop petite : ${fmtMm(gutterMin(n || 1))} mm minimum.`);
    ok(Math.min(m.top, m.bottom, m.outer) >= out, `Marges extérieures d'au moins ${fmtMm(out)} mm${P.bleed ? " (avec fond perdu)" : ""}.`, `Marges extérieures sous ${fmtMm(out)} mm.`);
    ok(true, dims.spineText ? "Texte sur le dos : autorisé (80 pages et plus)." : "Moins de 80 pages : le dos reste sans texte, comme KDP le demande.");
  } else if (dest === "ingram") {
    const low = Math.min(m.top, m.bottom, m.outer, m.inner);
    ok(low >= 13, "Marges d'au moins 13 mm de chaque côté, comme IngramSpark le recommande.", `Une marge fait ${fmtMm(low)} mm : IngramSpark recommande 13 mm de chaque côté.`, () => applyMargins({ top: Math.max(13, m.top), bottom: Math.max(13, m.bottom), outer: Math.max(13, m.outer), inner: Math.max(13, m.inner) }));
    ok(n >= 24, `${n} pages.`, `${n} pages : c'est très court pour un livre broché ; vérifie le minimum dans leur calculateur.`);
    ok(true, "L'épaisseur du dos dépend de leur papier : compare avec le calculateur de couverture IngramSpark avant d'envoyer.");
  } else {
    ok(Math.min(m.top, m.bottom, m.outer) >= 10, "Marges d'au moins 10 mm : confortable chez la plupart des imprimeurs.", "Des marges sous 10 mm : vérifie le gabarit de l'imprimeur.");
    ok(true, "Fond perdu : 3 mm ici ; certains imprimeurs demandent 5 mm, regarde leur gabarit.");
  }
  // communs : l'image de couverture et la couverture elle-même
  if (C.img) { const need = Math.round(((C.wrap ? dims.totalW : dims.w + dims.bleed) / 25.4) * 300);
    ok(imgPx && imgPx.w >= need * 0.95, imgPx ? `Image de couverture : ${imgPx.w} px de large, assez pour 300 dpi (${need} px).` : "", imgPx ? `Image de couverture : ${imgPx.w} px de large ; il en faut environ ${need} pour 300 dpi, sinon elle sera floue.` : "Image de couverture : impossible de lire sa taille."); }
  ok(true, "Couverture : fond perdu de 3,2 mm compris, une seule page (4e, dos, 1re), polices intégrées dans le PDF.");
  ok(true, "Code-barres : la place de 50,8 × 30,5 mm reste libre en bas à droite de la 4e.");
  return (<>
    <div className="msx-chips">{Object.entries(DESTS).map(([k, d]) => <button key={k} className={"msx-chip" + (dest === k ? " on" : "")} onClick={() => setDest(k)} data-testid={`pr-dest-${k}`}>{d.n}</button>)}</div>
    <p className="msx-m">{DESTS[dest].note}</p>
    <ul className="pr-check" data-testid="pr-check">{items.filter((x) => x.t).map((x, i) => <li key={i} className={x.ok ? "ok" : "ko"}>{x.ok ? <IoCheckmarkCircle size={15} /> : <IoAlertCircle size={15} />}<span>{x.t}{!x.ok && x.fix && <button className="msx-chip" onClick={x.fix}>Corriger</button>}</span></li>)}</ul>
  </>);
}
