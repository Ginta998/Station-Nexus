// Les présentoirs (1er janv. 2027, Brichel : « où sont les présentoirs d'avant et le 1 2 3 4 ») : une rangée n'est pas toujours une étagère.
// Le comptoir et les vitrines de l'ancien accès rapide, les grands chiffres des sorties, et la liste ; refaits pour n'importe quelle rangée.
import { useEffect, useRef, useState } from "react";
import { attrsCarte } from "@/lib/blocs";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { Carte, Objet, Ray, Etat, bandeau, brume, tailleDe, ecartDe } from "@/components/nexus/Explorer";
import "@/components/nexus/presentoirs.css";
import "@/components/nexus/ambiances.css";

export const PRES = ["comptoir", "vitrine", "numeros", "liste"];
const rien = { dit: "" };
// sous l'œuvre : son nom, où il en est, et reprendre tout de suite
const Nom = ({ x, e, sous }) => <Etat x={x} e={e} sous={sous} />;
// la même place pour une affiche ou un objet
const Corps = ({ x, objets, cover, w, h }) => (objets ? <Objet x={x} cover={cover} w={w} h={h} /> : <span className={"pr-af" + (x.it?.rating === "18" && x.it.rating_blur ? " rate-blur-img" : "")} style={{ width: Math.floor(Math.min(w, h / 1.5)), height: Math.floor(Math.min(h, w * 1.5)) }}>{cover ? <img src={cover} alt="" loading="lazy" draggable={false} /> : <i lang="ja">{x.emblem}</i>}</span>);
const Bouton = ({ x, onOuvrir, menuFor, className, style, children }) => <button type="button" className={className} style={style} onClick={(ev) => onOuvrir(x, ev.currentTarget)} {...pressMenu(menuFor(x))} aria-label={x.title} data-testid={`xp-${x.id}`}>{children}</button>;

// Le comptoir : les objets debout sur un même meuble éclairé, leur étiquette posée devant
function Comptoir({ hab, list, W, bord, covers, etat, sous, objets, ...p }) {
  const K = tailleDe(hab), tel = W <= 760, n = list.length, g = Math.round((tel ? 16 : 34) * ecartDe(hab)), w = Math.floor(K * (tel ? (n === 1 ? W : (W - g) / (n === 2 ? 2 : 2.25)) : Math.max(170, Math.min(n < 4 ? 340 : 260, (W - g * (Math.min(n, 6) - 1)) / Math.min(n, 6))))), h = Math.round(Math.min((tel ? 250 : 330) * K, w * 1.5));
  return <div className="pr-co" style={{ "--h": h + "px", "--bo": bord + "px" }}><i className="pr-me" aria-hidden="true" /><div className={"pr-l" + (n < 4 && !tel ? " peu" : "")} style={{ gap: g }}>{list.map((x, i) => <Bouton key={x.cle || x.id} x={x} className="pr-o" style={{ width: w, "--i": Math.min(i, 9) }} {...p}><span className="pr-ob"><Corps x={x} objets={objets} cover={covers[x.id]} w={w * (objets ? 0.92 : 0.86)} h={h} /></span><Nom x={x} e={etat(x)} sous={sous} /></Bouton>)}</div></div>;
}
// Les vitrines : une niche par œuvre, sa lampe, son socle
function Vitrines({ hab, list, W, bord, covers, etat, sous, objets, ...p }) {
  const K = tailleDe(hab), tel = W <= 760, n = list.length, k = Math.min(n, W > 1500 ? 5 : 4), gv = Math.round(3 * (hab?.ec != null ? (hab.ec / 100) ** 2 * 2 : 1)), w = Math.floor(Math.min(1.5, K) * (tel ? (n === 1 ? W : W * 0.66) : (W - gv * (k - 1)) / k)), h = Math.round(K * (tel ? 236 : 300));
  return <div className="pr-vi" style={{ "--h": h + "px", "--bo": bord + "px" }}><div className="pr-l" style={{ gap: gv }}>{list.map((x, i) => <Bouton key={x.cle || x.id} x={x} className="pr-n" style={{ width: w, "--i": Math.min(i, 9) }} {...p}><span className="pr-ni"><i className="pr-la" /><span className="pr-ob"><Corps x={x} objets={objets} cover={covers[x.id]} w={w * 0.7} h={h - 44} /></span><i className="pr-so" /></span><Nom x={x} e={etat(x)} sous={sous} /></Bouton>)}</div></div>;
}
// Les grands chiffres : ils prennent les couleurs de l'œuvre, jamais ses lettres, et ne se montrent que lorsqu'ils tiennent entiers
const PRETS = new Map();
function Chiffre({ n, u, w, h, tel }) {
  const ref = useRef(null); const [f, setF] = useState(() => PRETS.get(u || "nu")), [la, setLa] = useState(false);
  useEffect(() => { if (f !== undefined) return undefined; let on = true; const img = u ? new Promise((r) => { const i = new Image(); i.onload = () => r(brume(i) || ""); i.onerror = () => r(""); i.src = u; }) : ""; const fin = (x) => { const v = Array.isArray(x) ? x[1] : ""; PRETS.set(u || "nu", v); if (on) setF(v); };
    Promise.race([Promise.all([document.fonts?.load?.('400 100px "Anton"', "0123456789"), img]), new Promise((r) => setTimeout(r, 3000))]).then(fin, fin); return () => { on = false; }; }, [u]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const e = ref.current; if (!e || !("IntersectionObserver" in window)) { setLa(true); return undefined; } const o = new IntersectionObserver(([x]) => setLa(x.intersectionRect.width >= x.boundingClientRect.width - 1 && x.isIntersecting), { threshold: [0, 0.5, 0.9, 0.97, 1] }); o.observe(e); return () => o.disconnect(); }, []);
  return <b ref={ref} className={"so-ch" + (n > 9 ? " deux" : "") + (f === undefined || !la ? " att" : "")} aria-hidden="true" style={{ fontSize: Math.floor(Math.min(h * 0.74, (w - (tel ? 24 : 30)) / (n > 9 ? 1 : 0.52))) + "px" }}><span style={f ? { backgroundImage: `linear-gradient(var(--so-v),var(--so-v)),url("${f}")` } : undefined}>{n}</span></b>;
}
function Numeros({ hab, list, W, bord, covers, etat, look, objets, sous, ...p }) {
  const l = useRef(null), L = list.slice(0, 10), tel = W <= 760, K = tailleDe(hab), g = Math.round((tel ? 30 : Math.max(38, W * 0.03)) * ecartDe(hab)), C = W > 1900 ? 5 : 4, cel = K * (tel ? (W - g) / 1.62 : (W - (Math.min(C, L.length) - 1) * g) / Math.min(C, L.length)), num = Math.round(Math.min(cel * 0.37, 170 * K)), w = Math.floor(Math.min(cel - num, 300 * K)), bd = bandeau(look, objets, tel, w, sous), h = Math.round(w * 1.5) + bd;
  return <Ray images={L.map((x) => covers[x.id])} look={look} l={l} h={h} bd={bd} g={g} bord={bord} suite={!tel && L.length > C} cle={W + "|" + L.length + objets} code="" label="" compte="">
    {L.map((x, i) => <article key={x.cle || x.id} className="so-n" style={{ "--n": num + "px", "--h": h + "px" }}><Chiffre n={i + 1} u={covers[x.id]} w={num} h={h} tel={tel} /><div><Carte x={x} i={i} w={w} h={h} objets={objets} cover={covers[x.id]} {...p} bas={<Nom x={x} e={etat(x)} sous={sous} />} /></div></article>)}</Ray>;
}
// La liste : une ligne fine par œuvre
const Liste = ({ hab, list, covers, etat, sous: _s, objets, ...p }) => <div className="pr-li" style={{ "--lk": tailleDe(hab), "--le": ecartDe(hab) }}>{list.slice(0, 8).map((x, i) => <Bouton key={x.cle || x.id} x={x} className="pr-li-o" style={{ "--i": i }} {...p}><span className={"pr-li-i" + (objets ? " ob" : "")}>{objets ? <Objet x={x} cover={covers[x.id]} w={54 * tailleDe(hab)} h={76 * tailleDe(hab)} /> : covers[x.id] ? <img src={covers[x.id]} alt="" loading="lazy" draggable={false} /> : <i lang="ja">{x.emblem}</i>}</span><Nom x={x} e={etat(x)} sous="deux" /></Bouton>)}</div>;

const VUES = { comptoir: Comptoir, vitrine: Vitrines, numeros: Numeros, liste: Liste };
export default function Presentoir({ v, etat, W, outils, titre, look, ...p }) {
  const V = VUES[v], e = etat || ((x) => ({ ...rien, dit: x.roomLabel, genre: 1 }));
  return <section className="xp-r pr" data-pr={v} {...(v === "numeros" ? {} : attrsCarte(look))}>{(titre || outils) && <header>{titre && <h3>{titre}</h3>}{outils}</header>}{W > 0 && <V {...p} W={W} etat={e} look={look} />}</section>;
}
