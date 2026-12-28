// Plusieurs souris sur le même écran : la flèche de chacun, avec son prénom. Un toucher sans la main montre du doigt.
import { useEffect, useState } from "react";
import { salle, useSalle } from "@/lib/salle";

const COUL = ["#ff7a59", "#3fb98f", "#b07cff", "#f2b632", "#ff6fae", "#39a9e8", "#a3c93a", "#e8574f", "#5fd0c5", "#c98f5a"];
// une couleur par personne, la même chez tout le monde
// (tirée de son nom de passage, puis gardée : elle ne change pas quand quelqu'un arrive ou s'en va)
const prises = {};
export const couleurDe = (pid) => {
  if (pid === "hote") return COUL[0];
  const n = COUL.length - 1;
  salle.e.presents.forEach((p) => { if (p.pid === "hote" || prises[p.pid] != null) return; let i = [...p.pid].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % n; const la = salle.e.presents.map((q) => prises[q.pid]); for (let k = 0; k < n && la.includes(i); k++) i = (i + 1) % n; prises[p.pid] = i; });
  return COUL[1 + (prises[pid] ?? 0)];
};
export const Fleche = ({ c }) => <svg viewBox="0 0 22 26" width="22" height="26" aria-hidden="true"><path d="M2 1.5 19.5 14.6l-7.7 1L7.6 23.5z" fill={c} stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /></svg>;
export default function Curseurs({ k = 1 }) {
  const S = useSalle(); const [C, setC] = useState({});
  useEffect(() => salle.sur("curseur", ({ d, de }) => { if (de === salle.e.moi || typeof d?.x !== "number") return; setC((x) => ({ ...x, [de]: { x: d.x, y: d.y, le: Date.now(), tap: d.k === "t" ? (x[de]?.tap || 0) + 1 : x[de]?.tap || 0 } })); }), []);
  useEffect(() => { const i = setInterval(() => setC((x) => { const L = Object.entries(x).filter(([p, v]) => Date.now() - v.le < 6000 && salle.e.presents.some((q) => q.pid === p)); return L.length === Object.keys(x).length ? x : Object.fromEntries(L); }), 1000); return () => clearInterval(i); }, []);
  return <div className="cp-curseurs" aria-hidden="true">{Object.entries(C).map(([p, v]) => <div key={p} className="cp-cur" data-testid={`cp-cur-${p}`} style={{ transform: `translate(${v.x * k}px,${v.y * k}px)` }}><Fleche c={couleurDe(p)} /><b style={{ background: couleurDe(p) }}>{S.presents.find((q) => q.pid === p)?.nom || ""}</b>{v.tap > 0 && <i key={v.tap} style={{ borderColor: couleurDe(p) }} />}</div>)}</div>;
}
