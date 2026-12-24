import { useEffect, useRef, useState } from "react";
import { vignette } from "@/lib/vignettes";
import "@/components/atelier/nexusos/murVivant.css";

// 24 déc. (Brichel : « les murs d'inspiration sont trop figés, il faut qu'ils bougent ») : le mur vit dans son widget.
// Il défile (des colonnes, ou deux bandes quand le widget est couché, en sens contraires, les images entières), ou ses images se relaient.
// Seul le déplacement est animé. Il s'arrête hors de l'écran, en mode Modifier, en Calme et si l'appareil demande moins de mouvement.
const PAR = 8; // images par colonne au plus : le reste passe à la visite suivante
const decale = (L) => { const d = Math.floor(Math.random() * L.length); return L.map((src, i) => ({ src: L[(i + d) % L.length], i: (i + d) % L.length })); };
function useVisible(ref) { const [v, setV] = useState(false); useEffect(() => { const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { threshold: 0.05 }); if (ref.current) io.observe(ref.current); return () => io.disconnect(); }, [ref]); return v; }

export function MurDefile({ L, s, ouvrir }) {
  const ref = useRef(null); const vu = useVisible(ref); const [T, setT] = useState(null); const [dim, setDim] = useState(null); const cle = L.join("|");
  const couche = s === "m"; const nb = couche ? 2 : s === "xl" && (dim?.w || 0) > 560 ? 5 : 3;
  useEffect(() => { const el = ref.current; if (!el) return undefined; const f = () => setDim((d) => (d && Math.abs(d.w - el.offsetWidth) < 2 && Math.abs(d.h - el.offsetHeight) < 2 ? d : { w: el.offsetWidth, h: el.offsetHeight })); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, []);
  useEffect(() => { if (!vu && !T) return undefined; let vif = true; const A = decale(L).slice(0, PAR * nb); const R = []; const min = Math.min(A.length, nb * 3); let montre = false;
    const poser = () => vif && setT(A.map((a) => R.find((x) => x.i === a.i)).filter(Boolean));
    Promise.all(A.map((a) => vignette(a.src, 340).then((v) => { if (v) R.push({ ...a, ...v }); if (!montre && R.length >= min && R.length < A.length) { montre = true; poser(); } }))).then(poser);
    return () => { vif = false; }; }, [cle, nb, vu && !T]); // eslint-disable-line react-hooks/exhaustive-deps
  const G = []; if (T?.length && dim?.w) {
    // chaque image va dans la colonne la moins remplie ; une colonne trop courte se répète jusqu'à dépasser le cadre
    const C = Array.from({ length: Math.min(nb, T.length) }, () => ({ L: [], n: 0 })); T.forEach((x) => { const c = C.reduce((a, b) => (b.n < a.n ? b : a)); c.L.push(x); c.n += couche ? x.r : 1 / x.r; });
    const large = (couche ? dim.h : dim.w) / C.length, cadre = couche ? dim.w : dim.h;
    C.forEach((c, k) => { const long = c.n * large; const rep = Math.max(1, Math.ceil((cadre * 1.05) / Math.max(1, long))); const serie = Array.from({ length: rep }, () => c.L).flat(); G.push({ serie, duree: (long * rep) / (couche ? 15 : 12 + k * 2), k }); });
  }
  return (<div ref={ref} className={"mv" + (couche ? " couche" : "") + (vu ? " vu" : "")} data-testid="mur-defile">
    {G.map((g) => <div key={g.k + ":" + g.serie.length} className={"mv-c" + (g.k % 2 ? " inv" : "")}><div className="mv-t" style={{ animationDuration: g.duree.toFixed(1) + "s" }}>
      {[0, 1].map((b) => g.serie.map((x, j) => <span key={b + ":" + j} className="mv-i" data-stop role={b ? undefined : "button"} aria-hidden={b ? true : undefined} aria-label={b ? undefined : "Voir en grand"} style={{ aspectRatio: String(x.r) }} onClick={() => ouvrir(x.i)}><img src={x.u} alt="" draggable="false" decoding="async" /></span>))}</div></div>)}
  </div>);
}

export function MurRelais({ L, ouvrir }) {
  const ref = useRef(null); const vu = useVisible(ref); const n = Math.min(6, L.length); const [P, setP] = useState(() => Array.from({ length: n }, (_, i) => [i])); const suite = useRef(n); const tour = useRef(0); const [V, setV] = useState({}); const cle = L.join("|");
  useEffect(() => { setP(Array.from({ length: n }, (_, i) => [i])); suite.current = n; }, [cle, n]);
  useEffect(() => { let vif = true; const veut = new Set(P.flat()); veut.add(suite.current % L.length); veut.forEach((i) => { if (!V[i]) vignette(L[i], 460).then((v) => v && vif && setV((o) => (o[i] ? o : { ...o, [i]: v.u }))); }); return () => { vif = false; }; }, [P, cle]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!vu || L.length <= n) return undefined; const t = setInterval(() => { if (document.documentElement.classList.contains("nx-calme") || document.querySelector(".nxos.edit") || window.matchMedia?.("(prefers-reduced-motion:reduce)").matches) return;
    const i = suite.current % L.length; suite.current++; const k = (tour.current * 5 + 1) % n; tour.current++; setP((o) => (o.some((x) => x[x.length - 1] === i) ? o : o.map((x, j) => (j === k ? [x[x.length - 1], i] : x)))); }, 2600); return () => clearInterval(t); }, [vu, cle, n]); // eslint-disable-line react-hooks/exhaustive-deps
  return (<div ref={ref} className={"mr n" + n} data-testid="mur-relais">{P.map((x, j) => <span key={j} data-stop role="button" aria-label="Voir en grand" onClick={() => ouvrir(x[x.length - 1])}>{x.map((i, k) => <i key={i} className={k === x.length - 1 && x.length > 1 ? "vient" : ""} style={V[i] ? { backgroundImage: `url(${JSON.stringify(V[i])})` } : undefined} />)}</span>)}</div>);
}
