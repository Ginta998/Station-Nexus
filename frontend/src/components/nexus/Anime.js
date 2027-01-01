// Le côté anime des années 80 et 90 (1er janv. 2027, Brichel) : la une qui déborde, le générique de la Station, le carton d'épisode et « À suivre ».
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { posterUrl } from "@/lib/api";
import { imageUne } from "@/lib/une";
import { creditsOf } from "@/components/nexus/Credits";
import "@/components/nexus/anime.css";

const calme = () => window.matchMedia?.("(prefers-reduced-motion:reduce)").matches;
export const animeOn = (k) => document.documentElement.hasAttribute("data-" + k);

// L'œuvre est plus grande que son cadre. Une image détourée (PNG transparent) en sort pour de vrai ; une affiche y est posée, entière.
export function UneDeborde({ heroes, idx, une, doigt, onAller, onOuvrir }) {
  const h = heroes[idx] || heroes[0], src = h.annonce ? imageUne(h, une, 900) : h.has_poster ? posterUrl(h.id, h.updated_at, 900) : imageUne(h, une, 900), [plein, setPlein] = useState(true);
  const voir = (e) => { try { const c = document.createElement("canvas"); c.width = c.height = 12; const x = c.getContext("2d"); x.drawImage(e.currentTarget, 0, 0, 12, 12); const d = x.getImageData(0, 0, 12, 12).data; setPlein([0, 11, 132, 143].every((i) => d[i * 4 + 3] > 200)); } catch (_) { setPlein(true); } };
  return <div className={"viewport udb t" + (idx % 3)} {...doigt} data-testid="une-deborde"><span className="udb-c" aria-hidden="true" />
    {src && <button type="button" key={h.id} className={"udb-i" + (plein ? " pl" : "")} onClick={() => onOuvrir(h)} aria-label={`Ouvrir ${h.title}`}><img src={src} alt="" draggable={false} onLoad={voir} /></button>}
    {heroes.length > 1 && <div className="hdots">{heroes.map((x, i) => <i key={x.id} className={i === idx ? "on" : ""} onClick={(e) => { e.stopPropagation(); onAller(i); }} />)}</div>}</div>;
}

// Le générique : les vrais crédits des œuvres, puis les œuvres elles-mêmes
export function Generique({ v, nom, all, genres }) {
  const ref = useRef(null), [vu, setVu] = useState(false); useEffect(() => { const e = ref.current; if (!e || !("IntersectionObserver" in window)) { setVu(true); return undefined; } const o = new IntersectionObserver(([x]) => setVu(x.isIntersecting)); o.observe(e); return () => o.disconnect(); }, []);
  const G = new Map(); all.forEach((it) => creditsOf(it).forEach((c) => { const r = (c.role || "").trim() || "Avec"; if (!G.has(r)) G.set(r, new Set()); G.get(r).add(c.name.trim()); }));
  const L = [...G.entries()].map(([r, s]) => [r, [...s]]); genres.forEach((g) => { const T = all.filter((x) => x.category === g.key && !x.coming_soon).map((x) => x.title); if (T.length) L.push([g.label, T]); });
  const lignes = L.reduce((n, [, x]) => n + x.length + 1.6, 6);
  return <section ref={ref} className={"gnq v-" + v + (vu ? " vu" : "")} style={{ "--gd": Math.max(16, lignes * 1.5).toFixed(0) + "s" }} aria-label="Générique" data-testid="generique"><div className="gnq-d"><h2>{nom}</h2><dl>{L.map(([r, N]) => <div key={r}><dt>{r}</dt><dd>{N.map((n) => <span key={n}>{n}<br /></span>)}</dd></div>)}</dl><p className="gnq-f">{v === "carton" ? "Fin" : "À bientôt"}</p></div></section>;
}

// Le carton : en entrant dans un chapitre, son numéro et son titre ; en passant au suivant, « À suivre » d'abord. Un geste le passe.
export function Cartons({ ci, titre, numero, mot = "Chapitre", image, affiche }) {
  const [L, setL] = useState([]), [part, setPart] = useState(false), avant = useRef(null);
  useEffect(() => { const a = avant.current; avant.current = ci; if (!animeOn("carton") || !titre) return; setL([...(a != null && ci > a ? ["suivre"] : []), "titre"]); }, [ci]); // eslint-disable-line react-hooks/exhaustive-deps
  const k = L[0]; const suite = () => { setPart(true); setTimeout(() => { setPart(false); setL((x) => x.slice(1)); }, 300); };
  useEffect(() => { if (!k) return undefined; const t = setTimeout(suite, k === "suivre" ? 1500 : 1900); return () => clearTimeout(t); }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!k) return null; const sans = new RegExp(`^${mot}\\s*${numero}$`, "i").test(titre);
  return createPortal(<button type="button" className={"crt-ep " + k + (part ? " part" : "")} style={{ "--ct": calme() ? "0s" : k === "suivre" ? "1.5s" : "1.9s" }} onClick={suite} aria-label="Passer" data-testid={"carton-" + k}>
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}><filter id="nx-cel" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="1.4" /><feColorMatrix type="saturate" values="1.5" /><feComponentTransfer><feFuncR type="discrete" tableValues="0.04 0.26 0.5 0.74 0.98" /><feFuncG type="discrete" tableValues="0.04 0.24 0.48 0.72 0.96" /><feFuncB type="discrete" tableValues="0.1 0.3 0.52 0.74 0.94" /></feComponentTransfer></filter></svg>
    {image && <i className={affiche ? "aff" : ""} style={{ backgroundImage: `url("${image}")` }} />}
    {k === "suivre" ? <b>À suivre</b> : <>{!sans && <small>{mot} {numero}</small>}<b>{sans ? `${mot} ${numero}` : titre}</b></>}</button>, document.body);
}
