import { useMemo } from "react";
import { cristalStyle } from "@/components/nx/NxCouche";
import "@/components/nx/nx.css";

/* Le Cœur NX (21 déc.) : le réacteur d'Élise, dans la tour de contrôle. Un cristal tenu par trois anneaux de laiton ;
   il bat plus vite quand la Station vit (comptes, œuvres). Ce qu'il montre vient des chiffres de la tour, rien d'inventé. */
const RUNES = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";
function dents(r1, r2, n) { let d = ""; for (let i = 0; i < n * 2; i++) { const a0 = (i / (n * 2)) * Math.PI * 2, a1 = ((i + 1) / (n * 2)) * Math.PI * 2, r = i % 2 ? r2 : r1; const p = (a) => `${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`; d += (i ? "L" : "M") + p(a0) + "L" + p(a1); } return d + "Z"; }

export default function CoeurNX({ d }) {
  const nb = (x) => (Array.isArray(x) ? x.length : typeof x === "number" ? x : x && typeof x === "object" ? (x.total ?? Object.keys(x).length) : 0);
  const comptes = nb(d?.comptes), oeuvres = nb(d?.oeuvres);
  const charge = Math.min(100, Math.round(18 + Math.log2(1 + comptes + oeuvres) * 11));
  const pouls = Math.max(1.1, 3.2 - charge / 50); // secondes par battement
  const cr = useMemo(() => cristalStyle("coeur-nx", 64), []);
  return (
    <section className="nx-coeur" style={{ "--p": pouls + "s" }} data-testid="coeur-nx" aria-label="Cœur NX">
      <div className="nx-coeur-reacteur" aria-hidden="true">
        <svg viewBox="0 0 200 200"><g className="anneau" style={{ "--v": "16s" }}><path d={dents(96, 88, 40)} fill="none" stroke="#c9a35b" strokeWidth="2" /></g>
          <g className="anneau inv" style={{ "--v": "22s" }}><defs><path id="nxc-c" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" /></defs><text fill="#7fdcff" fontSize="12" letterSpacing="5" style={{ filter: "drop-shadow(0 0 4px #7fdcff)" }}><textPath href="#nxc-c">{RUNES + RUNES.slice(0, 6)}</textPath></text></g>
          <g className="anneau" style={{ "--v": "8s" }}><path d={dents(58, 52, 16)} fill="none" stroke="#c9a35b" strokeWidth="1.6" /><circle cx="100" cy="100" r="46" fill="none" stroke="rgba(127,220,255,.35)" strokeDasharray="2 6" /></g>
          {[0, 1, 2].map((k) => <rect key={k} x="97" y="14" width="6" height="26" rx="2" fill="#7a5a26" stroke="#c9a35b" transform={`rotate(${k * 120} 100 100)`} />)}
        </svg>
        <i className="nx-coeur-lueur" />
        {cr ? <i className="nx-coeur-cristal" style={cr} /> : <i className="nx-coeur-cristal css" />}
      </div>
      <div>
        <p className="k">Technologie NX · Élise</p>
        <h3>Le Cœur NX</h3>
        <p className="t">Le réacteur qui fait tourner la Station. Élise a d'abord tout essayé avec la seule mécanique : rien ne créait. Il fallait la magie, tenue par le laiton. Le cristal bat au rythme de ce qui vit ici.</p>
        <div className="nx-jauges">
          <div className="nx-jauge"><small>Charge</small><b>{charge} %</b><i style={{ "--w": charge + "%" }} /></div>
          <div className="nx-jauge"><small>Pouls</small><b>{Math.round(60 / pouls)} /min</b><i style={{ "--w": Math.round((3.2 - pouls) / 2.1 * 100) + "%" }} /></div>
          <div className="nx-jauge"><small>Comptes</small><b>{comptes}</b><i style={{ "--w": Math.min(100, comptes * 4) + "%" }} /></div>
          <div className="nx-jauge"><small>Œuvres</small><b>{oeuvres}</b><i style={{ "--w": Math.min(100, oeuvres * 5) + "%" }} /></div>
        </div>
      </div>
    </section>
  );
}
