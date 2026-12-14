// Le tampon d'une Station : unique, tiré de son nom et de ses couleurs (forme, dentelure, emblème, nom en couronne).
// Deux Stations n'ont jamais le même ; la même Station donne toujours le même.
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const FORMES = ["rond", "octo", "hexa", "dente"];

export default function Tampon({ station, date, taille = 108, statut = "", rot }) {
  const h = hash(station?.slug || station?.nom || "x");
  const forme = FORMES[h % FORMES.length]; const c = station?.couleurs?.[1] || "#e2453a";
  const r = rot != null ? rot : ((h >> 4) % 30) - 15;
  const id = "tp" + h.toString(36);
  const poly = (n, R, off = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + off; return `${50 + R * Math.cos(a)},${50 + R * Math.sin(a)}`; }).join(" ");
  const bord = forme === "rond" ? <circle cx="50" cy="50" r="46" /> : forme === "octo" ? <polygon points={poly(8, 47, Math.PI / 8)} /> : forme === "hexa" ? <polygon points={poly(6, 47)} />
    : <polygon points={Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; const R = i % 2 ? 43 : 48; return `${50 + R * Math.cos(a)},${50 + R * Math.sin(a)}`; }).join(" ")} />;
  const nom = String(station?.nom || "Station").toUpperCase().slice(0, 26);
  return (
    <svg className={"vy-tp " + statut} viewBox="0 0 100 100" width={taille} height={taille} style={{ color: c, rotate: `${r}deg` }} role="img" aria-label={`Tampon de ${station?.nom || "la Station"}`}>
      <defs><path id={id} d="M 50,50 m -34,0 a 34,34 0 1,1 68,0 a 34,34 0 1,1 -68,0" /></defs>
      <g fill="none" stroke="currentColor" strokeWidth="2.4">{bord}<circle cx="50" cy="50" r="38" strokeWidth="1" strokeDasharray={h % 3 ? "2 2" : "0"} /></g>
      <text fontSize="7.4" fill="currentColor" letterSpacing="1.2" fontFamily="monospace"><textPath href={`#${id}`} startOffset="2%">{nom} · NEXUS ·</textPath></text>
      <text x="50" y="57" textAnchor="middle" fontSize="22" fill="currentColor" fontWeight="700" fontFamily="serif">{station?.embleme || nom[0]}</text>
      {date && <text x="50" y="70" textAnchor="middle" fontSize="6" fill="currentColor" fontFamily="monospace">{date}</text>}
    </svg>
  );
}
