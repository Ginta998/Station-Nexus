import { useEffect, useId } from "react";
import { ORNEMENT } from "@/components/atelier/edArt";
import { RELIURES, artRel, relOf } from "@/lib/jaquette";
import { MOTIF_ART, MOTIF_VB, MATIERE_KEYS, motifOk } from "@/lib/motifs";
import "@/components/atelier/alexEdition.css";
import "@/components/atelier/alexArt.css";

// Les reliures : une famille de jaquettes (Modifier la jaquette › Reliure). Elles prennent les réglages de la jaquette :
// couleur (le cuir, la toile, le papier), encre (dorures et titre), police du titre, place du titre, cartouche de la tranche.
// Un reflet suit la souris ou l'inclinaison du téléphone. Une tranche à médaillons. Un étui, en option.
export { RELIURES };
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
export const roman = (n) => ROMAN[n] || String(n);
export const edOf = (b) => (b?.edition?.style ? b.edition : relOf(b?.spine));
export const edCls = (b) => { const e = edOf(b); return e ? ` ed ed-${e.style}${artRel(e.style) ? " ed-art" : ""}${e.reflet === false ? " ed-noreflet" : ""}` : ""; };
// un motif au trait (toile à motif, étuis) : le dessin partagé, à la couleur de la dorure
// le motif d'une toile : celui choisi, la vague par défaut, ou aucun (la toile nue)
export const motifOf = (sp = {}) => (sp.relM === "aucun" ? "" : motifOk(sp.relM) ? sp.relM : "plan");
const mxCls = (v) => (MATIERE_KEYS.includes(v) ? " mx-" + v : "");
// la couche de matière (velours, daim, toile mate…), la même pour la reliure et l'étui
export const Matiere = ({ sp }) => (MATIERE_KEYS.includes(sp?.relX) ? <span className={"ed-mx mx-" + sp.relX} /> : null);
export const MotifArt = ({ k, cls = "ed-mtf" }) => (motifOk(k) ? <svg className={cls} viewBox={MOTIF_VB} preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: MOTIF_ART[k] }} /> : null);
// Les réglages de la jaquette, en variables CSS (chaque reliure a ses valeurs par défaut)
export const edVars = (sp = {}) => ({
  ...(sp?.color ? { "--ed-base": sp.color } : {}),
  ...(sp?.ink ? { "--ed-ink": sp.ink } : {}),
  ...(sp?.font ? { "--ed-font": `"${sp.font}"` } : {}),
  ...(sp?.bandeC ? { "--ed-lbl": sp.bandeC } : {}),
});

// Le reflet : une seule écoute pour toute la page (souris, ou gyroscope du téléphone), posée en variables CSS
let foilOn = false;
export function useFoil() {
  useEffect(() => {
    if (foilOn || typeof window === "undefined") return; foilOn = true;
    // 20 déc. (gestes fluides) : les variables vont sur les reflets eux-mêmes, pas sur toute la page. Posées sur <html>, elles faisaient
    // recalculer chaque élément à chaque mouvement de souris et, au téléphone, en continu avec le gyroscope (même Alexandrie fermée).
    let raf = 0; let x = 50; let y = 30; let px = "", py = "";
    const paint = () => { raf = 0; const L = document.querySelectorAll(".ed-foil,.ed-mx.mx-velours"); if (!L.length) return; const fx = x.toFixed(0) + "%", fy = y.toFixed(0) + "%"; if (fx === px && fy === py) return; px = fx; py = fy;
      // d'abord toutes les lectures (positions), ensuite les écritures : alterner les deux forçait une mise en page par livre
      const vus = [...L].filter((f) => { const r = f.getBoundingClientRect(); return !(r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth); });
      vus.forEach((f) => { f.style.setProperty("--fx", fx); f.style.setProperty("--fy", fy); }); };
    const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
    window.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; /* au doigt, c'est le gyroscope qui fait bouger le reflet (pas le défilement) */ x = (e.clientX / innerWidth) * 100; y = (e.clientY / innerHeight) * 100; ask(); }, { passive: true });
    window.addEventListener("deviceorientation", (e) => { if (e.gamma == null) return; x = 50 + Math.max(-45, Math.min(45, e.gamma)) * 1.1; y = 30 + Math.max(-40, Math.min(40, (e.beta || 45) - 45)) * 1.1; ask(); }, { passive: true });
    requestAnimationFrame(paint);
  }, []);
}

// Le dos d'une reliure « art » : sa matière (toile, cuir, papier) à la couleur choisie ; sans choix, elle prend les couleurs du bord de l'image
export const Dos = ({ sp, cover }) => <span className="ra-dos">{cover && !sp?.color && <i style={{ backgroundImage: `url(${cover})` }} />}</span>;
export const estArt = (b) => artRel(edOf(b)?.style);
// La couverture (remplace le dedans habituel de la couverture)
export function EditionCover({ b, cover, em }) {
  useFoil();
  const st = edOf(b).style; const sp = b.spine || {}; const img = cover ? { backgroundImage: `url(${cover})` } : undefined;
  const pos = sp.titre === "bas" ? "t-bas" : sp.titre === "milieu" ? "t-milieu" : "";
  const win = <span className={"ed-win" + (cover ? "" : " blank")} style={img}>{!cover && <i>{em}</i>}</span>;
  // Le titre de la reliure : affiché (par défaut), masqué, ou un texte à soi ; le sous-titre se masque avec lui
  const edT = sp.edTitre === "non" ? "" : (sp.edTitreT || b.title);
  const title = (cls = "") => (edT ? <span className={"ed-title " + cls}>{edT}</span> : null);
  const sub = sp.edTitre !== "non" && sp.edSous !== "non" && b.sub && <span className="ed-sub">{b.sub}</span>;
  if (artRel(st)) return (
    <span className={"ed-cv ra ra-" + st + (cover ? "" : " ra-nu")} style={edVars(sp)} aria-hidden="true">
      {cover ? <span className="ra-img" style={img} /> : <span className="ra-vide"><i>{em}</i>{title()}{sub}</span>}
      <Dos sp={sp} cover={cover} /><span className="ra-pli" />
      <span className="ed-foil" />
    </span>
  );
  let inner;
  if (st === "dore") inner = (<>
    <span className="ed-arches top">{[0, 1].map((i) => <span key={i} className={"ed-arch a" + i + (cover ? "" : " blank")} style={img}>{!cover && <i>{em}</i>}</span>)}</span>
    {title("spaced")}{sub}
    <span className="ed-arches bot">{[2, 3].map((i) => <span key={i} className={"ed-arch a" + i + (cover ? "" : " blank")} style={img}>{!cover && <i>{em}</i>}</span>)}</span>
  </>);
  else if (st === "nuit") inner = (<><span className="ed-rings" />{title()}<span className="ed-frame oval">{win}</span>{sub}<span className="ed-emb">{em}</span></>);
  else if (st === "toile") inner = (<><span className="ed-rule" />{title("stamp")}{sub}<span className="ed-frame plate">{win}</span><span className="ed-emb">{em}</span><span className="ed-rule" /></>);
  else if (st === "grimoire") inner = (<>
    <span className="gr-dos" /><span className="gr-fil" /><span className="gr-cad" />
    <i className="ed-corner tl" /><i className="ed-corner tr" /><i className="ed-corner bl" /><i className="ed-corner br" />
    <i className="ed-clasp c1" /><i className="ed-clasp c2" />
    {title("gothic")}<span className="ed-frame round">{win}</span>{sub}
  </>);
  else if (st === "japonaise") inner = (<>
    <span className="ed-stitch" />
    <span className="ed-frame jp">{win}</span>
    <span className="ed-daisen"><b style={{ fontSize: Math.max(8, Math.min(15, 280 / (b.title || "").length)) }}>{b.title}</b>{b.sub && b.sub.length < 34 && <small>{b.sub}</small>}</span>
  </>);
  else if (st === "deco") inner = (<><span className="ed-fan" />{title("spaced")}<span className="ed-frame step">{win}</span>{sub}<span className="ed-emb">{em}</span></>);
  else if (st === "ornement") inner = (<>
    <svg className="ed-orn" viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true">
      <g className="lo" dangerouslySetInnerHTML={{ __html: ORNEMENT }} /><g className="hi" dangerouslySetInnerHTML={{ __html: ORNEMENT }} /><g className="mid" dangerouslySetInnerHTML={{ __html: ORNEMENT }} />
    </svg>
    <span className="ed-orn-med">{cover ? <span className="ed-win" style={img} /> : <i>{em}</i>}</span>
    <span className="ed-orn-t">{b.title}</span>
  </>);
  else if (st === "motif") inner = motifOf(sp) ? (<><MotifArt k={motifOf(sp)} />{title("stamp")}{sub}</>) : (<><span className="ed-rule" />{title("stamp")}{sub}<span className="ed-rule" /></>);
  else if (st === "cathedrale") inner = <Cathedrale b={b} cover={cover} em={em} />;
  else if (st === "astral") inner = <Astral b={b} cover={cover} em={em} />;
  else inner = (<>{title("engraved")}<span className="ed-frame arch">{win}</span>{sub}</>);
  return (
    <span className={"ed-cv " + pos + mxCls(sp.relX) + (st === "motif" && !motifOf(sp) ? " mtf-nu" : "")} style={edVars(sp)} aria-hidden="true">
      <span className="ed-pat" />
      <Matiere sp={sp} />
      {inner}
      <span className="ed-foil" />
    </span>
  );
}

// Cathédrale : une rosace et trois lancettes découpées dans le bordeaux, l'image derrière, les meneaux dorés
function Cathedrale({ b, cover, em }) {
  const id = "cth" + useId().replace(/:/g, "");
  const arch = "M42 262 V128 Q42 66 100 34 Q158 66 158 128 V262 Z";
  const petals = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [100 + Math.cos(a) * 21, 112 + Math.sin(a) * 21]; });
  return (<>
    <svg className="ed-cath" viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <clipPath id={id}><path d={arch} /></clipPath>
        <linearGradient id={id + "g"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7e3a0" /><stop offset=".35" stopColor="#b8862e" /><stop offset=".6" stopColor="#f0d283" /><stop offset="1" stopColor="#7c561c" /></linearGradient>
      </defs>
      <g clipPath={`url(#${id})`}>
        {cover ? <image href={cover} x="0" y="20" width="200" height="250" preserveAspectRatio="xMidYMid slice" /> : <rect x="0" y="0" width="200" height="300" fill="#140406" />}
      </g>
      <g fill="none" stroke={`url(#${id}g)`} strokeLinecap="round">
        <path d={arch} strokeWidth="5" />
        <path d="M34 270 V126 Q34 58 100 24 Q166 58 166 126 V270" strokeWidth="1.4" />
        <circle cx="100" cy="112" r="34" strokeWidth="4" />
        <circle cx="100" cy="112" r="9" strokeWidth="2.6" />
        {petals.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="10" strokeWidth="2" />)}
        <path d="M42 160 H158 M80 160 V262 M120 160 V262" strokeWidth="3.4" />
        <path d="M44 262 V196 Q44 172 61 164 Q78 172 78 196 V262 M82 262 V196 Q82 172 100 164 Q118 172 118 196 V262 M122 262 V196 Q122 172 139 164 Q156 172 156 196 V262" strokeWidth="1.8" />
        <path d="M20 286 V120 L26 104 L32 120 V286 M168 286 V120 L174 104 L180 120 V286" strokeWidth="1.6" />
        <path d="M14 290 H186" strokeWidth="2.4" />
      </g>
      {!cover && <text x="100" y="122" textAnchor="middle" fontSize="26" fill="#f0d283">{em}</text>}
    </svg>
    <span className="ed-cath-t">{b.title}</span>
  </>);
}
// Astral : noir profond, gravure d'or (orbites, rayons, étoiles, constellations), un hublot rond sur l'image
function Astral({ b, cover, em }) {
  const id = "ast" + useId().replace(/:/g, "");
  const stars = Array.from({ length: 46 }, (_, i) => [(i * 53) % 190 + 5, (i * 97) % 290 + 5, i % 7 ? 0.6 : 1.3]);
  return (<>
    <svg className="ed-astral" viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id={id}><circle cx="100" cy="150" r="52" /></clipPath></defs>
      <g fill="none" stroke="currentColor">
        <rect x="9" y="9" width="182" height="282" strokeWidth="1.2" /><rect x="14" y="14" width="172" height="272" strokeWidth=".5" />
        <circle cx="100" cy="150" r="80" strokeWidth=".6" opacity=".7" /><circle cx="100" cy="150" r="66" strokeWidth="1.4" /><circle cx="100" cy="150" r="58" strokeWidth=".5" />
        <ellipse cx="100" cy="150" rx="92" ry="30" strokeWidth=".6" opacity=".6" transform="rotate(-24 100 150)" />
        <ellipse cx="100" cy="150" rx="92" ry="30" strokeWidth=".6" opacity=".6" transform="rotate(24 100 150)" />
        {Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2; const r2 = i % 3 ? 72 : 90; return <line key={i} x1={100 + Math.cos(a) * 67} y1={150 + Math.sin(a) * 67} x2={100 + Math.cos(a) * r2} y2={150 + Math.sin(a) * r2} strokeWidth={i % 3 ? 0.5 : 1} />; })}
        <path d="M100 18 L104 34 L100 50 L96 34 Z M100 250 L104 266 L100 282 L96 266 Z" strokeWidth=".8" />
        <path d="M28 46 L44 58 L40 76 L58 84 M160 220 L172 236 L156 246 L168 262" strokeWidth=".6" opacity=".8" />
        <path d="M150 40 a14 14 0 1 0 12 24 a11 11 0 1 1 -12 -24 Z" strokeWidth=".9" />
      </g>
      {stars.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="currentColor" opacity=".8" />)}
      {cover ? <image href={cover} x="48" y="98" width="104" height="104" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} /> : <text x="100" y="160" textAnchor="middle" fontSize="30" fill="currentColor">{em}</text>}
      <circle cx="100" cy="150" r="52" fill="none" stroke="currentColor" strokeWidth="2.4" />
    </svg>
    <span className="ed-astral-t">{b.title}</span>
  </>);
}

// La tranche à médaillons : l'emblème en haut, le titre dans son cartouche, le nombre de grandes parties en bas
export function EditionSpine({ b, em, cover, children }) {
  if (estArt(b)) return (
    <span className={"ed-sp ra-sp ra-" + edOf(b).style} style={edVars(b.spine)} aria-hidden="true">
      <Dos sp={b.spine} cover={cover} /><span className="ed-lbl">{children}</span><i className="ra-mk">{em}</i>
    </span>
  );
  const n = (b.chapters || b.it?.chapters || b.it?.episodes)?.length || 0;
  return (
    <span className="ed-sp" style={edVars(b.spine)} aria-hidden="true">
      <i className="ed-md">{em}</i>
      <span className="ed-lbl">{children}</span>
      <i className="ed-md sm">✦</i>
      <i className="ed-md">{n ? roman(Math.min(20, n)) : "§"}</i>
    </span>
  );
}

// le champ de cercles entrelacés de l'étui gaufré
const LATTICE = (() => { const out = []; const dy = 12 * Math.sqrt(3) / 2; let row = 0; for (let y = 22; y <= 280; y += dy, row++) for (let x = 22 + (row % 2 ? 6 : 0); x <= 178; x += 12) out.push([x, y]); return out; })();
// l'étui assorti prend la toile et la dorure de la reliure, sauf si on lui en donne d'autres
export const etuiVars = (sp = {}) => { const asso = sp.etuiS === "m-assorti"; const etC = sp.etuiC || (asso ? sp.color : ""); const etI = sp.etuiI || (asso ? sp.ink : "");
  return { ...edVars(sp), ...(etC ? { "--et-c": etC } : {}), ...(etI ? { "--et-i": etI } : {}) }; };
// L'étui : cinq dessins (rayons, rosace découpée, lune, gaufré ton sur ton, uni), sa couleur et sa dorure se choisissent
export function Etui({ b, em, cover }) {
  const sp = b.spine || {}; const st = sp.etuiS || ""; const id = "et" + useId().replace(/:/g, "");
  const vars = etuiVars(sp);
  let art;
  const bg = cover ? { backgroundImage: `url(${cover})` } : undefined;
  if (["image", "cristal", "demi", "fenetre"].includes(st)) return (
    <span className={"ed-etui ea ea-" + st + (cover ? "" : " ea-nu") + mxCls(sp.relX)} style={vars} aria-hidden="true">
      <span className="ea-im" style={bg}>{!cover && <><i>{em}</i><b>{b.title}</b></>}</span>
      {st === "demi" && <span className="ea-bas"><Matiere sp={sp} /></span>}
      {st === "fenetre" && <span className="ea-cad"><Matiere sp={sp} /></span>}
      {st === "cristal" && <span className="ea-verre" />}
      <span className="ed-foil" />
    </span>
  );
  if (st === "rosace") art = (
    <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">
      <defs><clipPath id={id}><circle cx="100" cy="135" r="58" /></clipPath></defs>
      {cover ? <image href={cover} x="20" y="55" width="160" height="160" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} /> : <circle cx="100" cy="135" r="58" fill="rgba(0,0,0,.45)" />}
      <g fill="none" stroke="currentColor" strokeWidth="2.6">
        <circle cx="100" cy="135" r="58" /><circle cx="100" cy="135" r="16" />
        {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <circle key={i} cx={100 + Math.cos(a) * 37} cy={135 + Math.sin(a) * 37} r="21" strokeWidth="1.6" />; })}
        <path d="M20 20h160v260H20z" strokeWidth="1" /><path d="M26 26h148v248H26z" strokeWidth=".5" />
      </g>
    </svg>);
  else if (st === "lune") art = (
    <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">
      <g fill="none" stroke="currentColor"><path d="M120 70 a52 52 0 1 0 30 92 a42 42 0 1 1 -30 -92 Z" strokeWidth="1.6" />
        <ellipse cx="100" cy="150" rx="86" ry="22" strokeWidth=".6" transform="rotate(-18 100 150)" /><ellipse cx="100" cy="150" rx="70" ry="16" strokeWidth=".5" transform="rotate(14 100 150)" />
        <path d="M20 20h160v260H20z" strokeWidth="1" /></g>
      {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={(i * 59) % 186 + 7} cy={(i * 89) % 286 + 7} r={i % 6 ? 0.7 : 1.4} fill="currentColor" />)}
    </svg>);
  else if (st === "gaufre") art = (
    <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" className="et-gf">
      {["lo", "hi", "mid"].map((c) => <g key={c} className={c} fill="none" stroke="currentColor" strokeWidth="1.1">{LATTICE.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="12" />)}<rect x="14" y="14" width="172" height="272" strokeWidth="2" /></g>)}
    </svg>);
  else if (st.startsWith("m-")) { const mk = st === "m-assorti" ? motifOf(sp) : st.slice(2); art = mk ? <MotifArt k={mk} cls="et-mtf" /> : null; }
  else if (st === "uni") art = (<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="currentColor"><path d="M14 14h172v272H14z" strokeWidth=".8" /></g></svg>);
  else art = (
    <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">
      <g fill="none" stroke="currentColor" strokeWidth=".8">
        <circle cx="100" cy="150" r="88" opacity=".55" /><circle cx="100" cy="150" r="62" /><circle cx="100" cy="150" r="30" opacity=".8" />
        <circle cx="70" cy="190" r="64" opacity=".35" /><circle cx="130" cy="190" r="64" opacity=".35" />
        {Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return <line key={i} x1={100 + Math.cos(a) * 34} y1={150 + Math.sin(a) * 34} x2={100 + Math.cos(a) * (i % 2 ? 58 : 84)} y2={150 + Math.sin(a) * (i % 2 ? 58 : 84)} opacity={i % 2 ? 0.5 : 0.9} />; })}
        <path d="M20 20h160v260H20z" opacity=".5" /><path d="M28 28h144v244H28z" opacity=".3" />
      </g>
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 47) % 196 + 2} cy={(i * 83) % 296 + 2} r={i % 5 ? 0.6 : 1.1} fill="currentColor" opacity=".7" />)}
    </svg>);
  return (
    <span className={"ed-etui ed-" + (edOf(b)?.style || "gaufre") + " et-" + (st || "rayons") + mxCls(sp.relX) + (st.startsWith("m-") ? " et-m" + (st === "m-assorti" && !motifOf(sp) ? " et-nu" : "") : "")} style={vars} aria-hidden="true">
      <Matiere sp={sp} />
      {art}
      {st !== "rosace" && !st.startsWith("m-") && <b>{em}</b>}
      <small>{b.title}</small>
      <span className="ed-foil" />
    </span>
  );
}

// L'ouverture d'un livre relié avec étui : le livre sort de son étui, puis la lecture commence
export function EtuiLaunch({ b, em, cover, children }) {
  return (
    <div className="ed-launch">
      <div className="ed-l-book">{children}</div>
      <div className="ed-l-case"><Etui3D b={b} em={em} cover={cover} fill /></div>
    </div>
  );
}

// L'étui en volume : un vrai coffret, avec sa tranche fermée (le titre), son côté ouvert (le dos du livre qui dépasse à peine), son dessus et son dessous
// Le livre qui dépasse de son étui (1er janv. 2027, Brichel : « j'ai mis un livre avec étui, mais quand il est présenté il n'y a pas d'étui ») :
// le coffret en volume, et le vrai livre à moitié sorti, avec sa tranche, son plat et ses pages.
const Sorti = ({ b, em, cover }) => <>
  <div className={"et3-face et3-s1 nx-box-side ed-side" + edCls(b)}><EditionSpine b={b} em={em || "書"} cover={cover}>{b.title}</EditionSpine></div>
  <div className={"et3-face et3-s2" + edCls(b)} style={edVars(b.spine || {})}>{cover && estArt(b) && <i style={{ backgroundImage: `url(${cover})` }} />}</div>
  <div className={"et3-face et3-s3" + edCls(b)} style={edVars(b.spine || {})}><i /></div></>;
export function Etui3D({ b, em, cover, fill = false, tilt = false, sort = false, className = "", children }) {
  const sp = b.spine || {}; const st = sp.etuiS || ""; const m = mxCls(sp.relX) + (st.startsWith("m-") ? " et-m" : "");
  const art = ["image", "cristal", "demi", "fenetre"].includes(st);
  const side = "et3-f ed-etui et-" + (st || "rayons") + m + (art ? " ea-c ea-c-" + st : "");
  const bord = art && cover && !sp.etuiC && st !== "fenetre" ? <i className="ea-bord" style={{ backgroundImage: `url(${cover})` }} /> : null;
  return (
    <div className={"nx-box et3" + (fill ? " fill" : "") + (tilt ? " tilt" : "") + (sort ? " sort" : "") + (className ? " " + className : "")} style={{ ...etuiVars(sp), "--n": Math.max(6, (b.title || "").length) }} aria-hidden="true">
      <div className="nx-box-in et3-in">
        {sort && <Sorti b={b} em={em} cover={cover} />}
        <div className="et3-face et3-front"><Etui b={b} em={em} cover={cover} />{children}</div>
        <div className={"et3-face et3-back " + side}>{bord}<Matiere sp={sp} /></div>
        {/* côté ouvert (à gauche, comme on le voit de trois quarts) : le dos du livre dans le coffret, l'auteur, un filet, le titre, la marque */}
        <div className={"et3-face et3-l " + side}><span className={"et3-open et3-book" + (estArt(b) ? " ed-" + edOf(b).style : "")} style={edVars(sp)}>{estArt(b) && cover && !sp.color && <i className="ea-bord" style={{ backgroundImage: `url(${cover})` }} />}<Matiere sp={sp} />{b.author && <span className="et3-ba">{b.author}</span>}<i className="et3-br" /><span className="et3-bt">{b.title}</span><small className="et3-bm">STATION</small></span></div>
        <div className={"et3-face et3-r " + side}>{bord}<Matiere sp={sp} /><span className="et3-t">{b.title}</span>{b.author && <span className="et3-a">{b.author}</span>}</div>
        <div className={"et3-face et3-top " + side}>{bord}<Matiere sp={sp} /></div>
        <div className={"et3-face et3-bot " + side}><Matiere sp={sp} /></div>
      </div>
    </div>
  );
}

// Sur l'étagère, un livre rangé dans son étui montre la tranche fermée de l'étui (son titre, son auteur), pas le dos du livre
export function EtuiSpine({ b, cover }) {
  const sp = b.spine || {}; const st = sp.etuiS || ""; const art = ["image", "cristal", "demi", "fenetre"].includes(st);
  return (
    <span className={"ed-etui et-sp et-" + (st || "rayons") + mxCls(sp.relX) + (st.startsWith("m-") ? " et-m" : "") + (art ? " ea-c ea-c-" + st : "")} style={etuiVars(sp)} aria-hidden="true">
      {art && cover && !sp.etuiC && st !== "fenetre" && <i className="ea-bord" style={{ backgroundImage: `url(${cover})` }} />}<Matiere sp={sp} /><span className="et3-t">{b.title}</span>{b.author && <span className="et3-a">{b.author}</span>}
    </span>
  );
}
