// Mes chiffres (25 déc. 2026) : tout ce que l'artiste a reçu, d'où ça vient, ce qui reste à recevoir. Un fichier pour la déclaration.
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IoArrowForward, IoDownloadOutline } from "react-icons/io5";
import { VersSimu } from "./gestesCommun";
import { api } from "@/lib/api";
import { eur, leJour } from "./Commandes";
import { sommeDepenses } from "./Depenses";
const G = { oeuvres: "Tes œuvres", mois: "Soutien, chaque mois", soutien: "Soutien, une fois", commandes: "Commandes", stand: "Ventes au stand" };
const M = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const somme = (m) => Object.values(m).reduce((a, b) => a + b, 0);
// un tableau que tous les tableurs ouvrent ; une cellule qui commence par = + - @ ne peut pas devenir une formule
const cel = (x) => { let v = String(x ?? ""); if (/^[=+\-@\t]/.test(v) && !/^-?\d+(,\d+)?$/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
const fichier = (d) => { const L = [["Date", "D'où ça vient", "Quoi", "Qui", "Payé en euros", "Frais", "Te revient"], ...d.mouvements.map((x) => [x.le.split("-").reverse().join("/"), G[x.genre], x.quoi, x.qui, String(x.montant).replace(".", ","), String(x.frais).replace(".", ","), String(x.net).replace(".", ",")])]; const u = URL.createObjectURL(new Blob(["\ufeff" + L.map((l) => l.map(cel).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" })); const a = document.createElement("a"); a.href = u; a.download = `mes-chiffres-${d.annee}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); };

export default function Chiffres({ at, s, setEtape, mot }) {
  const [an, setAn] = useState(0); const [vu, setVu] = useState(-1); const [tout, setTout] = useState(false);
  const { data: d, isError, refetch } = useQuery({ queryKey: ["admin-chiffres", an], queryFn: () => api.get("/admin/chiffres", { params: an ? { annee: an } : {} }).then((r) => r.data), staleTime: 15000, placeholderData: (x) => x });
  if (!d) return <><h1>Mes chiffres</h1>{isError ? <><p className="mc-p">Tes chiffres n'arrivent pas.</p><button className="gs-go mc-go" onClick={() => refetch()}>Réessayer</button></> : <p className="mc-p">Un instant…</p>}</>;
  const T = d.mois.map(somme); const max = Math.max(...T, 1); const cour = new Date().getMonth(); const ici = d.annee === new Date().getFullYear(); const v = vu >= 0 ? vu : ici ? cour : T.indexOf(Math.max(...T)); const dep = sommeDepenses(at, d.annee); const ecart = d.ce_mois - d.mois_avant;
  const par = Object.keys(G).map((k) => [k, d.mois.reduce((a, m) => a + m[k], 0)]).filter(([, x]) => x > 0).sort((a, b) => b[1] - a[1]);
  return <div className="ch" data-testid="chiffres"><h1>Mes chiffres</h1>
    <button className="gs-l mc-avant ch-r" onClick={() => setEtape("argent")} data-testid="mc-argent"><span><b>Recevoir l'argent</b><small>{mot}</small></span><IoArrowForward size={22} aria-hidden="true" /></button>
    <dl className="cm-h"><div><dt>Ce mois-ci</dt><dd>{eur(d.ce_mois)}</dd><small>{d.ce_mois || d.mois_avant ? (ecart >= 0 ? `${eur(ecart)} de plus que le mois d'avant` : `${eur(-ecart)} de moins que le mois d'avant`) : ""}</small></div><div><dt>En {d.annee}</dt><dd>{eur(d.total)}</dd>{d.frais > 0 && <small>{eur(d.paye)} payés, moins {eur(d.frais)} de frais</small>}</div>{!!d.soutiens?.liste.length && <div data-testid="ch-chaque-mois"><dt>Tes soutiens, chaque mois</dt><dd>{eur(d.soutiens.total)}</dd><small>{d.soutiens.liste.length > 1 ? `${d.soutiens.liste.length} personnes` : "1 personne"}</small></div>}<div><dt>À recevoir</dt><dd>{eur(d.attendu)}</dd><small>{d.retard > 0 ? `${d.retard} commande${d.retard > 1 ? "s" : ""} en retard` : ""}</small></div></dl>
    {d.essais?.n > 0 && <p className="mc-p petit" data-testid="ch-essais">{d.essais.n > 1 ? `${d.essais.n} paiements d'essai (${eur(d.essais.total)}) ne sont pas comptés` : `1 paiement d'essai (${eur(d.essais.total)}) n'est pas compté`} : ce n'était pas du vrai argent.</p>}
    {!!d.soutiens?.liste.length && <section style={{ marginBottom: 26 }}><h2>Qui te soutient chaque mois</h2><ul className="ch-l">{d.soutiens.liste.slice(0, 6).map((x, i) => <li key={i}><span>{x.qui || "Quelqu'un"}<small>{[x.palier, x.arrete && "s'arrête à la fin du mois payé"].filter(Boolean).join(", ")}</small></span><b>{eur(x.prix)}</b></li>)}</ul>{d.soutiens.liste.length > 6 && <p className="mc-p petit">Et {d.soutiens.liste.length - 6} de plus.</p>}</section>}
    <button className="gs-l mc-avant ch-r" onClick={() => setEtape("depenses")} data-testid="ch-depenses"><span><b>Mes dépenses</b><small>{dep > 0 ? `${eur(dep)} en ${d.annee}. Il te reste ${eur(d.total - dep)}` : "Note ce que tu dépenses pour ton travail"}</small></span><IoArrowForward size={22} aria-hidden="true" /></button>
    {d.annees.length > 1 && <div className="mc-l">{d.annees.map((a) => <button key={a} aria-pressed={a === d.annee} onClick={() => { setAn(a); setVu(-1); }}>{a}</button>)}</div>}
    {d.total > 0 ? <><section><h2>{M[v][0].toUpperCase() + M[v].slice(1)} : {eur(T[v])}</h2><p className="ch-m">{Object.keys(G).filter((k) => d.mois[v][k] > 0).map((k) => `${G[k]} ${eur(d.mois[v][k])}`).join(" · ") || "Rien ce mois-là."}</p>
      <div className="ch-g" role="group" aria-label={`Ce que tu as reçu, mois par mois, en ${d.annee}`}>{T.map((x, i) => <button key={i} aria-pressed={i === v} aria-label={`${M[i]} : ${eur(x)}`} onClick={() => setVu(i)} onMouseEnter={() => setVu(i)} data-testid={`ch-${i}`}><span><i style={{ transform: `scaleY(${x / max})` }} /></span><small>{M[i][0].toUpperCase()}</small></button>)}</div></section>
      <div className="gs-deux"><section><h2>D'où ça vient</h2><ul className="ch-l">{par.map(([k, x]) => <li key={k}><span>{G[k]}</span><b>{eur(x)}</b><i style={{ transform: `scaleX(${x / par[0][1]})` }} /></li>)}</ul></section>
        <section><h2>Ce qui marche le mieux</h2><ul className="ch-l">{d.meilleurs.map((x, i) => <li key={i}><span>{x.quoi || G[x.genre]}</span><b>{eur(x.montant)}</b></li>)}</ul></section></div>
      <section><h2>Tout ce qui te revient</h2><ul className="ch-l">{d.mouvements.slice(0, tout ? 400 : 6).map((x, i) => <li key={i}><span>{x.quoi || G[x.genre]}<small>{[leJour(x.le), x.qui, x.frais > 0 && `${eur(x.montant)} payés`].filter(Boolean).join(", ")}</small></span><b>{eur(x.net)}</b></li>)}</ul><div className="mc-l">{d.mouvements.length > 6 && <button onClick={() => setTout(!tout)}>{tout ? "Replier" : `Tout voir (${d.mouvements.length})`}</button>}<button onClick={() => fichier(d)} data-testid="ch-fichier"><IoDownloadOutline size={21} aria-hidden="true" />Télécharger pour ma déclaration</button></div></section></>
      : <p className="mc-p" style={{ marginTop: 34 }}>Rien reçu en {d.annee} pour l'instant. Tes ventes, tes soutiens et tes commandes se mettront ici tout seuls.</p>}
    {d.sans_frais > 0 && s?.paiements !== "essai" && <p className="mc-p petit">Les frais de Stripe manquent encore pour {d.sans_frais} vente{d.sans_frais > 1 ? "s" : ""} : le vrai montant est un peu plus bas.</p>}
    <VersSimu setEtape={setEtape} s="Combien tu pourrais gagner" />
    {s?.paiements === "essai" && <p className="mc-p petit">Les paiements de ta Station sont en mode essai : ces ventes ne sont pas du vrai argent.</p>}</div>;
}
