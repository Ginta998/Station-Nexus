import { useEffect, useMemo, useRef, useState } from "react";
import { IoMegaphoneOutline } from "react-icons/io5";
import { useQuery } from "@tanstack/react-query";
import { bgUrl, getSettings, uneUrl } from "@/lib/api";
import { attrsCarte, lookDe, useBlocs } from "@/lib/blocs";
import { useAccueil } from "@/lib/accueil";
import { Carte, Ray, bandeau, brume, parts, useLargeur } from "@/components/nexus/Explorer";
import { useObjs } from "@/components/nexus/HomeBlocs";
import Vignette, { enCartes, useCartes } from "@/components/nexus/Vignette";
import { quoiSortie, ilYa, ouvrirSortie, cleSortie } from "@/lib/sorties";

// le chiffre attend sa police et son image, puis paraît : plus de chiffre fin et bleu une seconde avant le vrai
// Il prend les couleurs de l'œuvre, jamais ses lettres (l'image est réduite à une brume), et il ne se montre que lorsqu'il tient entier à l'écran : un chiffre n'est jamais coupé.
const PRETS = new Map();
function Chiffre({ n, u, w, h, tel }) {
  const ref = useRef(null); const [f, setF] = useState(() => PRETS.get(u || "nu")), [la, setLa] = useState(false);
  useEffect(() => { if (f !== undefined) return undefined; let on = true; const img = u ? new Promise((r) => { const i = new Image(); i.onload = () => r(brume(i) || ""); i.onerror = () => r(""); i.src = u; }) : ""; const fin = (x) => { const v = Array.isArray(x) ? x[1] : ""; PRETS.set(u || "nu", v); if (on) setF(v); };
    Promise.race([Promise.all([document.fonts?.load?.('400 100px "Anton"', "0123456789"), img]), new Promise((r) => setTimeout(r, 3000))]).then(fin, fin); return () => { on = false; }; }, [u]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const e = ref.current; if (!e || !("IntersectionObserver" in window)) { setLa(true); return undefined; } const o = new IntersectionObserver(([x]) => setLa(x.intersectionRect.width >= x.boundingClientRect.width - 1 && x.isIntersecting), { threshold: [0, 0.5, 0.9, 0.97, 1] }); o.observe(e); return () => o.disconnect(); }, []);
  return <b ref={ref} className={"so-ch" + (n > 9 ? " deux" : "") + (f === undefined || !la ? " att" : "")} aria-hidden="true" style={{ fontSize: Math.floor(Math.min(h * 0.74, (w - (tel ? 27 : 34)) / (n > 9 ? 0.93 : 0.475))) + "px" }}><span style={f ? { backgroundImage: `linear-gradient(var(--so-v),var(--so-v)),url("${f}")` } : undefined}>{n}</span></b>;
}
// 30 déc. (Brichel) : de grands chiffres découpés dans l'image de l'œuvre, puis la carte ou l'objet. Peu de sorties : la rangée est pleine quand même.
function Rangee({ L, admin, objets }) {
  const [ref, W, bord] = useLargeur(); const l = useRef(null); const look0 = useBlocs(), look = useMemo(() => lookDe(look0, objets, "droites"), [look0, objets]); const tel = W <= 760, g = tel ? 24 : Math.max(18, W * 0.018), n = L.length, C = W > 1900 ? 5 : 4, cel = tel ? (W - g) / 2 : (W - (C - 1) * g) / C;
  const p = tel ? null : n < C ? parts(n, C) : null, sera = (i) => (tel ? (n === 1 ? W : cel) : p ? p[i] * cel + (p[i] - 1) * g : cel), bd = bandeau(look, objets, tel, (cel * 2) / 3), num = Math.round(cel * (tel ? 0.36 : 0.37)), h = Math.round((cel - num) * 1.5) + bd, suite = !tel && n > C;
  // une seule sortie : pas de classement ni de rayon vide, l'œuvre et son nom prennent la place
  if (n === 1) { const { x, o } = L[0], sw = Math.round(tel ? W * 0.42 : Math.min(260, W * 0.2)); return (
    <section className="hb so" data-testid="bloc-sorties"><div className="seclabel hb-head"><div className="lt"><h2>Vient de sortir</h2><span className="kj" aria-hidden="true">新</span></div></div>
      <div className="xp so-xp so-seul" ref={ref} {...attrsCarte(look)} data-ds="nue">{W > 0 && <><Carte x={o} w={sw} h={Math.round(sw * 1.5)} objets={objets} cover={o.cover} onOuvrir={() => ouvrirSortie(x)} menuFor={() => () => ({ title: o.title, entries: [{ label: "Ouvrir", onClick: () => ouvrirSortie(x) }] })} bas={<i />} />
        <div className="so-st"><small>{quoiSortie(x)}, {ilYa(x.at).toLowerCase()}</small><h3>{o.title}</h3>{o.sub && <p>{o.sub}</p>}<button type="button" onClick={() => ouvrirSortie(x)} data-testid={`sortie-${o.id}`}>Découvrir</button></div></>}</div></section>); }
  return (
    <section className="hb so" data-testid="bloc-sorties"><div className="seclabel hb-head"><div className="lt"><h2>Dernières sorties</h2><span className="kj" aria-hidden="true">新</span></div></div>
      <div className="xp so-xp" ref={ref} {...attrsCarte(look)}><Ray images={L.map(({ o }) => o.cover)} look={look} l={l} h={h} bd={bd} g={g} bord={bord} suite={suite} cle={W + "|" + n + objets} kanji="新" code="NOUVEAU" label="DERNIÈRES SORTIES" compte={`${n} SORTIE${n > 1 ? "S" : ""}`}>
        {W > 0 && L.map(({ x, o }, i) => { const w = Math.floor(sera(i) - num), long = w > h * 0.9; return (
          <article key={cleSortie(x)} className="so-n" style={{ "--n": num + "px", "--h": h + "px" }}><Chiffre n={i + 1} u={o.cover} w={num} h={h} tel={tel} />
            <div><Carte x={o} i={i} w={w} h={h} long={long} objets={objets} cover={o.cover} onOuvrir={() => ouvrirSortie(x)} menuFor={() => () => ({ title: o.title, entries: [{ label: "Ouvrir", onClick: () => ouvrirSortie(x) }, admin && { label: "Annoncer à la une", onClick: () => window.dispatchEvent(new CustomEvent("nx-annoncer", { detail: x })) }] })}
              bas={<span className="xp-so so-b"><b><span className="so-ti">{o.title}</span><small>{x.unit === "oeuvre" ? ilYa(x.at) : quoiSortie(x)}</small></b></span>} />
              {admin && <button type="button" className="so-an" onClick={() => window.dispatchEvent(new CustomEvent("nx-annoncer", { detail: x }))} data-testid={`sortie-annoncer-${x.id}`}><IoMegaphoneOutline size={15} aria-hidden="true" /> Annoncer à la une</button>}</div></article>); })}
      </Ray></div></section>);
}
// « Dernières sorties » : ce qui vient de se passer, tout seul. Vide, la section n'existe pas (Home).
export default function Sorties({ v = "rangee", list = [], all, cats, admin = false }) {
  const objs = useObjs(all, cats); const cartes = useCartes(); const { data: reg } = useQuery({ queryKey: ["settings"], queryFn: getSettings, staleTime: 60000 }); const acc = useAccueil(), objets = acc.sorties === null ? !enCartes(reg) : !!acc.sorties; const L = list.slice(0, v === "liste" ? 6 : 10).map((x) => ({ x, o: objs.find((o) => o.id === x.id) })).filter((y, i, T) => y.o && T.findIndex((z) => z.o === y.o) === i); // une œuvre, une place
  if (!L.length) return null;
  if (v === "rangee") return <Rangee L={L} admin={admin} objets={objets} />;
  const annoncer = (x) => admin && <button type="button" className="so-an" onClick={() => window.dispatchEvent(new CustomEvent("nx-annoncer", { detail: x }))} data-testid={`sortie-annoncer-${x.id}`}><IoMegaphoneOutline size={15} aria-hidden="true" /> Annoncer à la une</button>;
  const [p, ...reste] = L; const grand = v === "grande"; const aff = grand && p.o.it.affiche?.une;
  const large = !grand ? "" : aff ? uneUrl(p.o.id, p.o.it.affiche.v) : p.o.it.has_bg ? bgUrl(p.o.id, p.o.it.updated_at) : ""; const img = large || (grand ? p.o.cover : "");
  return (
    <section className={"hb so so-" + v + (cartes ? " en-cartes" : "")} data-testid="bloc-sorties">
      <div className="seclabel hb-head"><div className="lt"><h2>Dernières sorties</h2><span className="kj" aria-hidden="true">新</span></div></div>
      {grand && <div className="so-une"><button type="button" className={"so-g" + (aff ? " aff" : "")} onClick={() => ouvrirSortie(p.x)} data-testid={`sortie-${p.o.id}`}>
        {img && !large && <span className="so-g-fd" style={{ backgroundImage: `url("${img}")` }} aria-hidden="true" />}{img && <span className={"so-g-im" + (large ? "" : " debout")} style={{ backgroundImage: `url("${img}")` }} aria-hidden="true" />}<span className="so-tx"><time>{ilYa(p.x.at)}</time><b>{p.o.title}</b><span>{quoiSortie(p.x)}</span></span></button>{annoncer(p.x)}</div>}
      {(grand ? reste : L).length > 0 && <div className="so-r">{(grand ? reste : L).map(({ x, o }) => (
        <article key={cleSortie(x)} className="so-c"><button type="button" onClick={() => ouvrirSortie(x)} data-testid={`sortie-${o.id}`}>
          <span className="so-v"><Vignette b={o} cover={o.cover} upcoming={false} /></span>
          <span className="so-tx"><time dateTime={x.at}>{ilYa(x.at)}</time><b>{o.title}</b><span>{quoiSortie(x)}</span></span></button>{annoncer(x)}</article>))}</div>}
    </section>
  );
}
