import { useEffect, useRef, useState } from "react";
import { faceUrl, HUMEURS } from "@/data/equipe";

// Un visage vivant : il respire, cligne des yeux de temps en temps, bouge les lèvres quand elle parle,
// et sursaute un peu quand son humeur change. Rien n'est dessiné à la volée : ce sont ses portraits (7 humeurs × 3).
const calm = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; } };
const loaded = new Set();
export function preloadVisages(who) { if (loaded.has(who)) return; loaded.add(who); HUMEURS.forEach((e) => ["", "_p", "_b", "_g"].forEach((v) => { if ((v === "_p" && e === "surprise") || ((v === "_b" || v === "_g") && e === "heureuse")) return; const i = new Image(); i.src = faceUrl(who, e, v); })); }

export default function Visage({ who, expr = "neutre", talking = false, className = "", alt = "" }) {
  const [v, setV] = useState(""); const [bump, setBump] = useState(0); const first = useRef(true);
  useEffect(() => { preloadVisages(who); }, [who]);
  useEffect(() => { if (first.current) { first.current = false; return; } setBump((b) => b + 1); }, [expr]);
  // les lèvres : elle ouvre et ferme la bouche pendant que sa réplique s'écrit
  useEffect(() => {
    if (!talking || calm() || expr === "surprise") { setV(""); return undefined; }
    const t = setInterval(() => setV((x) => (x === "_p" ? "" : "_p")), 130 + Math.random() * 40);
    return () => { clearInterval(t); setV(""); };
  }, [talking, expr]);
  // les yeux : un clignement toutes les deux à cinq secondes, et parfois un regard de côté (la tête suit un peu), quand elle ne parle pas
  useEffect(() => {
    if (talking || calm() || expr === "heureuse") return undefined;
    let t1 = 0, t2 = 0;
    const loop = () => { t1 = setTimeout(() => {
      const look = Math.random() < 0.3;
      setV(look ? "_g" : "_b"); t2 = setTimeout(() => { setV(""); loop(); }, look ? 900 + Math.random() * 1100 : 120);
    }, 2000 + Math.random() * 3000); };
    loop(); return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [talking, expr]);
  return <img key={bump} className={"eq-visage" + (bump ? " bump" : "") + (talking ? " talk" : "") + (v === "_g" ? " look" : "") + (className ? " " + className : "")} src={faceUrl(who, expr, v)} alt={alt} draggable="false" />;
}
