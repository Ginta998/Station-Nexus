// « Les pages » : la couleur, la texture et le style de l'intérieur d'un livre. Pendant la lecture, une feuille basse : le livre change derrière, tout de suite.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { THEMES as LOOKS, THEME_INFO, fontHref, WEB_FONTS } from "@/data/alexandrie/looks";
import { CX_COEURS, CX_LISERES, HEX, PTEX, PTONES } from "@/lib/pages";
import { useCouche } from "@/lib/couches";
import "./lesPages.css";

const Nom = (k) => k[0].toUpperCase() + k.slice(1);
export function ChoixPages({ v, set, codex, partie = "" }) {
  const P = v.paper || {}, L = LOOKS[v.look], papier = HEX.test(P.hex || "") ? P.hex : (PTONES.find((x) => x[0] === P.tone) || [])[2] || L?.p || "#f3ecdd"; const mettre = (o) => set({ ...v, paper: { ...P, ...o } });
  // les polices des styles, seulement quand on les regarde
  useEffect(() => { if (partie && partie !== "style") return; [...new Set(Object.values(LOOKS).map((x) => x.d))].filter((f) => WEB_FONTS.includes(f)).forEach((f) => { const id = "axf-" + f.replace(/\W/g, ""); if (document.getElementById(id)) return; const l = document.createElement("link"); l.id = id; l.rel = "stylesheet"; l.href = fontHref(f); document.head.appendChild(l); }); }, [partie]);
  const Couleurs = (k, liste) => <div className="lp-c">{liste.map(([c, n]) => <button key={n} type="button" aria-pressed={(P[k] || "") === c} onClick={() => mettre({ [k]: c || undefined })} data-testid={`lp-${k}-${n}`}><i style={{ background: c || "repeating-linear-gradient(45deg,#8a8a8a 0 4px,#b9b9b9 4px 8px)" }} /><span>{n}</span></button>)}
    <label className={P[k] && !liste.some(([c]) => c === P[k]) ? "on" : ""}><i style={P[k] ? { background: P[k] } : undefined}><input type="color" value={P[k] || "#e7e4dd"} onChange={(e) => mettre({ [k]: e.target.value })} aria-label="Une autre couleur" /></i><span>À toi</span></label></div>;
  const S = codex ? { couleur: ["La couleur des pages", Couleurs("cxPage", CX_COEURS)], lisere: ["Le liseré", Couleurs("cxTint", CX_LISERES)] } : {
    couleur: ["La couleur", <div className="lp-c" key="c"><button type="button" aria-pressed={!P.tone && !P.hex} onClick={() => mettre({ tone: undefined, hex: undefined })} data-testid="lp-tone-auto"><i style={{ background: L?.p || "#f3ecdd" }} /><span>Du style</span></button>
      {PTONES.map(([k, n, c]) => <button key={k} type="button" aria-pressed={P.tone === k} onClick={() => mettre({ tone: k, hex: undefined })} data-testid={`lp-tone-${k}`}><i style={{ background: c }} /><span>{n}</span></button>)}
      <label className={P.hex ? "on" : ""}><i style={P.hex ? { background: P.hex } : undefined}><input type="color" value={papier} onChange={(e) => mettre({ hex: e.target.value, tone: undefined })} aria-label="Une autre couleur" data-testid="lp-hex" /></i><span>À toi</span></label></div>],
    texture: ["La texture", <div className="lp-c" key="t"><button type="button" aria-pressed={!P.tex} onClick={() => mettre({ tex: undefined })}><i className={"tex-" + (L?.tex || "plain")} style={{ "--paper": papier, "--acc": L?.acc || "#7a1a1a" }} /><span>Du style</span></button>
      {PTEX.map(([k, n]) => <button key={k} type="button" aria-pressed={P.tex === k} onClick={() => mettre({ tex: k })} data-testid={`lp-tex-${k}`}><i className={"tex-" + k} style={{ "--paper": papier, "--acc": L?.acc || "#7a1a1a" }} /><span>{n}</span></button>)}</div>],
    style: ["Le style", <div className="lp-s" key="s"><button type="button" aria-pressed={!v.look} onClick={() => set({ ...v, look: "", paper: {} })} data-testid="lp-style-classique"><i style={{ background: "#f3ecdd", color: "#211c15", fontFamily: '"Cormorant Garamond",serif' }}>Aa</i><span><b>Classique</b><small>Papier crème</small></span></button>
      {Object.entries(LOOKS).map(([k, x]) => <button key={k} type="button" aria-pressed={v.look === k} onClick={() => set({ ...v, look: k, paper: {} })} data-testid={`lp-style-${k}`}><i style={{ background: x.p, color: x.ink, fontFamily: `"${x.d}"`, boxShadow: `inset 0 -5px 0 ${x.acc}` }}>Aa</i><span><b>{Nom(k)}</b><small>{THEME_INFO[k] || ""}</small></span></button>)}</div>],
  };
  if (partie) return (S[partie] || S.couleur)[1];
  return <div className="lp">{Object.entries(S).map(([k, [t, x]]) => <section key={k}><h4>{t}</h4>{x}</section>)}</div>;
}

// origine : revenir aux pages d'avant tout changement (un livre d'Alexandrie) ; mot : ce que dit le bouton
export default function LesPages({ v, set, codex, garder, fermer, origine, mot = "Garder pour tous les lecteurs" }) {
  const [p, setP] = useState("couleur"); const [att, setAtt] = useState(false); useCouche(true, fermer);
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); fermer(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [fermer]);
  return createPortal(<div className="lp-f" role="dialog" aria-label="Les pages" data-testid="les-pages">
    <header><div role="tablist">{(codex ? [["couleur", "Pages"], ["lisere", "Liseré"]] : [["couleur", "Couleur"], ["texture", "Texture"], ["style", "Style"]]).map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={p === k} onClick={() => setP(k)} data-testid={`lp-${k}`}>{t}</button>)}</div>
      <button type="button" onClick={fermer} aria-label="Fermer sans garder" data-testid="lp-fermer"><IoClose size={24} /></button></header>
    <div className="lp-d" key={p}><ChoixPages v={v} set={set} codex={codex} partie={p} /></div>
    <footer>{origine && <button type="button" className="lp-o" disabled={att} onClick={origine} data-testid="lp-origine">Pages d'origine</button>}<button type="button" disabled={att} onClick={async () => { setAtt(true); if (!(await garder())) setAtt(false); }} data-testid="lp-garder">{att ? "Un instant…" : mot}</button></footer>
  </div>, document.body);
}
