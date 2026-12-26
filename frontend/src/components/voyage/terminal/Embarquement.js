// L'embarquement : le contrôle des passeports (le faisceau), Mina au micro, puis l'arrivée choisie par l'hôte.
// Déjà venu dans cette Station : seule l'arrivée se joue (la séquence complète se revoit depuis la carte).
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PassObj, Sceau } from "./Objets";
import { NOMV, ARR, ARRSON, calme, son, sonScan, portrait } from "./base";
import { styleLieu } from "./lieu";

const VUES = "sx_voyage_visitees";
export const dejaVenu = (slug) => { try { return JSON.parse(localStorage.getItem(VUES) || "[]").includes(slug); } catch (_) { return false; } };
export const marquerVenu = (slug, oui = true) => {
  try { const L = new Set(JSON.parse(localStorage.getItem(VUES) || "[]")); oui ? L.add(slug) : L.delete(slug); localStorage.setItem(VUES, JSON.stringify([...L])); } catch (_) { /* rien */ }
};

export default function Embarquement({ s, visa, pp, porte, complet, onFin, etape0, tenir }) {
  const [etape, setEtape] = useState(() => etape0 || (complet || !dejaVenu(s.slug) ? 1 : 3));
  const fini = useRef(false);
  const doux = calme(), st = ARR[s.arrivee] ? s.arrivee : "futuriste";
  const finir = () => { if (fini.current) return; fini.current = true; marquerVenu(s.slug); onFin(); };
  useEffect(() => {
    let t;
    if (etape === 1) { son("open", { rate: 0.6, lp: 1500, gain: 0.8 }); sonScan(1.1, 1.25); t = setTimeout(() => setEtape(2), doux ? 900 : 2000); }
    if (etape === 2) { son("select", { gain: 1 }); son("select", { at: 0.32, rate: 0.75, gain: 1 }); t = setTimeout(() => setEtape(3), doux ? 900 : 1900); }
    if (etape === 3) { const [r, lp] = ARRSON[st]; son("open", { rate: r, lp, gain: 1.2, verb: 0.4 }); son("grant", { at: 1.45, rate: r + 0.2, gain: 1.1, verb: 0.4 }); t = setTimeout(tenir ? finir : () => setEtape(4), doux ? 600 : 2300); }
    if (etape === 4) { t = setTimeout(finir, 380); }
    return () => clearTimeout(t);
  }, [etape]); // eslint-disable-line react-hooks/exhaustive-deps
  const suite = () => setEtape((e) => Math.min(4, e + 1));
  const bg = styleLieu(s); // le même lieu que sa porte : on y arrive, puis elle est là
  const fin = visa?.fin ? new Date(visa.fin).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "";
  let corps = null;
  if (etape === 1) corps = (
    <div className="trip" style={bg} onClick={suite} role="dialog" aria-label="Contrôle des passeports">
      <div className="controle"><p className="k">Contrôle des passeports · porte {porte}</p>
        <div className="scanpp"><PassObj pp={pp} /><i className="faisceau" /></div>
        <p className="ctl-ok">{visa ? <><span className="mini-sc"><Sceau st={s.slug} nom={s.nom} embleme={s.embleme} niveau={visa.niveau} date={new Date().toISOString()} taille={46} neuf coul={s.couleurs?.[1]} /></span>Visa {NOMV[visa.niveau]} valide · {visa.fin ? `jusqu'au ${fin}` : "résident"}</> : <><span className="ok-rond"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg></span>Passeport valide · visite libre</>}</p></div>
    </div>
  );
  else if (etape === 2) corps = (
    <div className="trip" style={bg} onClick={suite} role="dialog" aria-label="Annonce">
      <div className="card glass"><img src={portrait("mina", "sourire")} alt="Mina" /><div><b className="k">Mina · au micro</b><p style={{ marginTop: 4 }}>Porte {porte}, embarquement terminé. Cap sur {s.nom}.</p></div><span className="barre"><i /></span></div>
    </div>
  );
  else {
    const couches = st === "pinceau" ? Array.from({ length: 6 }, (_, i) => <i key={i} className="trait" style={{ ...bg, "--i": i }} />)
      : st === "futuriste" ? <>{Array.from({ length: 9 }, (_, i) => <i key={i} className="tranche" style={{ ...bg, "--i": i }} />)}<i className="grille" /></>
        : <i className="fond" style={bg} />;
    const poussiere = st === "cozy" || st === "fantasy" ? Array.from({ length: 22 }, (_, i) => <b key={i} style={{ "--x": `${(i * 37) % 100}%`, "--d": `${(i % 7) * 0.12}s`, "--y": `${60 + ((i * 13) % 40)}%` }} />) : null;
    corps = (
      <div className={`arr-fx arr-${st}${etape === 4 ? " sort" : ""}`} onClick={() => (tenir ? finir() : setEtape(4))} role="dialog" aria-label={`Arrivée sur ${s.nom}`}>
        {couches}{poussiere}
        <div className="arr-t"><small>Arrivée · {ARR[st]}</small><h2 style={{ fontFamily: "var(--fd)" }}>{s.nom}</h2><p>{s.artiste}</p></div>
      </div>
    );
  }
  return createPortal(<div className="vtm vtm-couche">{corps}</div>, document.body);
}
