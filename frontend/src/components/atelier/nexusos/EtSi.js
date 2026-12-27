// Le Simulateur (25 déc. 2026) : pour tout le monde, avec les vrais prix de l'artiste. On bouge, on voit ce qui reste.
import { useMemo, useState } from "react";
import { useCreations } from "./oeuvres";
import { useOffres } from "@/components/atelier/Offres";
import { STATUTS } from "@/components/simulateur/modeles";
const CLE = "nx-et-si"; const lire = () => { try { return JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (_) { return {}; } };
const eur = (n) => Math.round(n).toLocaleString("fr-FR") + " €";
export default function EtSi({ s, setEtape, de }) {
  const cr = useCreations(); const { data: off } = useOffres(); const [V, setV] = useState(lire);
  const maj = (k, v) => setV((x) => { const y = { ...x, [k]: v }; try { localStorage.setItem(CLE, JSON.stringify(y)); } catch (_) { /* rien */ } return y; });
  const L = useMemo(() => { const px = cr.filter((c) => Number(c.price_eur) > 0).map((c) => Number(c.price_eur)); const moy = px.length ? px.reduce((a, b) => a + b, 0) / px.length : 0;
    return [...(s?.formules || []).map((f) => ({ d: "soutien", k: "f-" + f.id, t: f.name, u: "personnes chaque mois", p: Number(f.price_eur) || 0, max: 200, st: 1 })),
      ...(off?.page?.offres || []).filter((o) => o.montant > 0 && o.prix_type !== "parler").map((o) => ({ d: "services", k: "s-" + o.id, t: o.titre, u: "fois par mois", p: o.montant, max: 20, st: 0 })),
      ...(moy ? [{ k: "ventes", t: "Tes œuvres", u: "ventes par mois", p: moy, max: 200, st: 1 }] : [])].sort((a, b) => (b.d === de) - (a.d === de)); }, [cr, s, off, de]);
  const n = (l) => Math.min(l.max, Number(V[l.k]) || 0); const brut = L.reduce((a, l) => a + n(l) * l.p, 0); const parSt = L.filter((l) => l.st);
  const st = parSt.reduce((a, l) => a + n(l) * l.p, 0); const part = st * (s?.commission_vente || 0) / 100; const carte = st * 0.015 + parSt.reduce((a, l) => a + n(l), 0) * 0.25; const cote = brut * STATUTS.bnc.cotis; const reste = Math.max(0, brut - part - carte - cote); const but = Number(V.but) || 0;
  const Bar = ({ k, t, u, max, v, p, pas = 1 }) => <label className="es-l"><span><b>{t}</b><small>{p ? `${p.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} €` : ""}</small></span><strong>{p === undefined ? eur(v) : v}<small>{u}</small></strong><input type="range" min="0" max={max} step={pas} value={v} onChange={(e) => maj(k, Number(e.target.value))} style={{ "--v": `${(v / max) * 100}%` }} data-testid={`es-${k}`} /></label>;
  return <><h1>Simulateur</h1><div className="es"><div>{L.length ? <><p className="mc-p" style={{ marginBottom: 18 }}>Bouge un trait. Regarde ce qui te reste.</p>{L.map((l) => <div key={l.k}>{Bar({ ...l, v: n(l) })}</div>)}{Bar({ k: "but", t: "Ce que tu veux gagner", u: "par mois", max: 4000, pas: 50, v: but })}</>
    : <><p className="mc-p">Donne d'abord un prix à quelque chose : un service, ou une formule de soutien.</p><button className="gs-go mc-go" onClick={() => setEtape("services")}>Mes services</button></>}
    <div className="mc-l"><button onClick={() => setEtape("calcul")} data-testid="es-calcul">Faire mon propre calcul</button></div></div>
    {L.length > 0 && <aside aria-live="polite" data-testid="es-reste"><small>Il te reste</small><b>{eur(reste)}</b><small>par mois</small>{but > 0 && <><div className="es-but"><i style={{ transform: `scaleX(${Math.min(1, reste / but)})` }} /></div><p>{reste >= but ? "Tu y es." : `Il manque ${eur(but - reste)}.`}</p></>}
      <dl><div><dt>Ce qui rentre</dt><dd>{eur(brut)}</dd></div>{part > 0 && <div><dt>Station Nexus</dt><dd>−{eur(part)}</dd></div>}<div><dt>Frais de carte</dt><dd>−{eur(carte)}</dd></div><div><dt>À mettre de côté pour l'Urssaf</dt><dd>−{eur(cote)}</dd></div></dl><p className="es-n">Une estimation, avant impôt, pour une micro-entreprise libérale en France. Ton statut peut changer ce chiffre.</p></aside>}</div></>;
}
