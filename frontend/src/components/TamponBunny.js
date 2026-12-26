// Le tampon de Bunny : une seule encre, un contour, un nom, le lapin, une date. Rien d'autre, et de l'air autour.
// La forme vient du nom de la Station (hexagone, octogone, rond) : on reconnaît un tampon avant de le lire.
import { useId } from "react";
import { LOGO } from "@/lib/logoPaths";
const poly = (n, r, a) => Array.from({ length: n }, (_, k) => `${(60 + r * Math.cos((2 * Math.PI * k) / n + a)).toFixed(1)},${(60 + r * Math.sin((2 * Math.PI * k) / n + a)).toFixed(1)}`).join(" ");
const FORMES = [["rond", 40], ["hexagone", 36], ["octogone", 38]];
export default function TamponBunny({ haut = "Merci", bas = "", expr = "sourire", forme = 0, encre, taille, className = "", label, corps = 7.8 }) {
  const id = useId().replace(/:/g, ""), [f, r] = FORMES[forme % 3], h = String(haut).toUpperCase().slice(0, 24), fs = Math.min(corps, (corps * 15) / Math.max(15, h.length)), rb = r + corps * 0.7;
  return <svg className={"tbn " + className} viewBox="0 0 120 120" width={taille} height={taille} style={encre ? { color: encre } : undefined} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
    <defs><path id={id + "h"} d={`M60,60 m-${r},0 a${r},${r} 0 0,1 ${2 * r},0`} /><path id={id + "b"} d={`M60,60 m-${rb},0 a${rb},${rb} 0 0,0 ${2 * rb},0`} /></defs>
    <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">{f === "rond" ? <circle cx="60" cy="60" r="56" /> : <polygon points={f === "hexagone" ? poly(6, 57, Math.PI / 6) : poly(8, 57, Math.PI / 8)} />}</g>
    <g fill="currentColor" fontWeight="700" letterSpacing="1.4" textAnchor="middle" style={{ fontFamily: "var(--font-body,inherit)" }}>
      <text fontSize={fs}><textPath href={`#${id}h`} startOffset="50%">{h}</textPath></text>{bas && <text fontSize={corps}><textPath href={`#${id}b`} startOffset="50%">{String(bas).toUpperCase()}</textPath></text>}</g>
    <svg x="37" y="34" width="46" height="53" viewBox="286 64 430 570" fill="currentColor" fillRule="evenodd"><path d={LOGO.bodyP} /><path d={LOGO.eyes[expr] || LOGO.eyes.doux} /><path d={LOGO.nose} transform="rotate(-5 500 474)" /></svg></svg>;
}
