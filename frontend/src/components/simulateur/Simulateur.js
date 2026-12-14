import { useMemo, useState } from "react";
import "./simulateur.css";

// Un simulateur générique : un « modèle » décrit ses réglages (curseurs, menus, interrupteurs) et un calcul qui rend
// des cartes, des jauges et une phrase. Le même composant sert la tour (commissions, vivre) et servira l'artefact
// Comptes (ventes d'un créateur). Rien n'est enregistré : on joue avec les chiffres.
const lire = (champ, v) => (champ.type === "interrupteur" ? !!v : champ.type === "menu" ? (isNaN(Number(v)) ? v : Number(v)) : Number(v));

export default function Simulateur({ modele, depart = {} }) {
  const init = useMemo(() => Object.fromEntries(modele.champs.map((c) => [c.k, depart[c.k] ?? c.def])), [modele, depart]);
  const [v, setV] = useState(init);
  const r = useMemo(() => modele.calcul(v), [modele, v]);
  const set = (c, x) => setV((o) => ({ ...o, [c.k]: lire(c, x) }));
  return (
    <div className="sim" data-testid={`sim-${modele.id}`}>
      <div className="sim-champs">
        {modele.champs.map((c, i) => (
          <div key={c.k} className="sim-champ" data-groupe={c.g && c.g !== modele.champs[i - 1]?.g ? c.g : undefined}>
            <label htmlFor={`sim-${modele.id}-${c.k}`}>{c.l}</label>
            {c.type === "menu" ? (
              <select id={`sim-${modele.id}-${c.k}`} value={v[c.k]} onChange={(e) => set(c, e.target.value)}>{c.options.map(([val, t]) => <option key={val} value={val}>{t}</option>)}</select>
            ) : c.type === "interrupteur" ? (
              <button type="button" id={`sim-${modele.id}-${c.k}`} className={"sim-inter" + (v[c.k] ? " on" : "")} aria-pressed={!!v[c.k]} onClick={() => set(c, !v[c.k])}><i />{v[c.k] ? "Oui" : "Non"}</button>
            ) : (
              <><input id={`sim-${modele.id}-${c.k}`} type="range" min={c.min} max={c.max} step={c.step || 1} value={v[c.k]} onChange={(e) => set(c, e.target.value)} /><output>{(c.format || ((x) => x))(v[c.k])}{c.suf || ""}</output></>
            )}
          </div>
        ))}
      </div>
      {r.titre && <p className="sim-sous">{r.titre}</p>}
      <div className="sim-cartes">{r.cartes.map((x) => <div key={x.l} className={"sim-carte" + (x.fort ? " fort" : "")}><span>{x.l}</span><b>{x.v}</b>{x.s && <small>{x.s}</small>}</div>)}</div>
      {r.equivalents?.length > 0 && <><p className="sim-sous">{r.titreEquivalents || "Ça représente"}</p><ul className="sim-eq">{r.equivalents.map((x) => <li key={x.l}><b>{x.v}</b><span>{x.l}</span></li>)}</ul></>}
      {r.jauges?.map((j) => (
        <div key={j.l} className="sim-jauge">
          <div><span>{j.l}</span><span>{Math.round(j.pct)} %</span></div>
          <div className="sim-barre"><i style={{ width: `${Math.min(100, j.pct)}%`, background: j.bon ? (j.pct >= 100 ? "#0aac23" : j.pct >= 80 ? "#f18a59" : "#dc3c3d") : (j.pct >= 100 ? "#dc3c3d" : j.pct >= 80 ? "#f18a59" : "#0aac23") }} /></div>
        </div>
      ))}
      {r.phrase && <p className="sim-phrase">{r.phrase}</p>}
      {modele.note && <p className="sim-note">{modele.note}</p>}
    </div>
  );
}
