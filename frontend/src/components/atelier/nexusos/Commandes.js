// Commandes (25 déc. 2026) : du premier message au dernier euro. Une liste triée par urgence, une page par commande, une seule grande action à la fois.
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoChatbubbleOutline, IoCopyOutline, IoTrashOutline } from "react-icons/io5";
import { api } from "@/lib/api";
import { dit } from "@/lib/salle";
import { urlIci } from "@/lib/station";
import { copierTexte } from "@/lib/copier";
import { ouvrirDiscussion } from "@/components/compagnie/etat";
import { useOffres } from "@/components/atelier/Offres";
import { teinte } from "@/components/OeuvreSortie";
import { jour } from "./Taches";

export const eur = (n) => (Number(n) || 0).toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2, maximumFractionDigits: 2 }) + " €";
export const leJour = (x, an) => (x ? new Date(x + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", ...(an ? { year: "numeric" } : {}) }) : "");
const ETAT = { nouvelle: "À répondre", parle: "En discussion", encours: "En cours", livree: "Livrée", faite: "Terminée" };
const nb = (x) => Number(String(x).replace(/\s/g, "").replace(",", ".")) || 0;
const auj = () => jour(new Date());
const enRetard = (d) => d.etat === "encours" && d.echeance && d.echeance < auj();
const reste = (d) => Math.max(0, (d.montant || 0) - (d.recu || 0));
const Nombre = (p) => <input inputMode="decimal" maxLength={9} {...p} onChange={(e) => p.onChange(e.target.value.replace(/[^\d,.]/g, ""))} />;

function Ligne({ d, onClick }) {
  const r = enRetard(d); return <button className="cm-l" onClick={onClick} data-testid={`cm-${d.id}`}><span><b>{d.nom}</b><small>{d.titre}</small></span><span className="cm-d"><strong className={r ? "tard" : ""}>{r ? "En retard" : ETAT[d.etat]}</strong><small>{[d.montant ? eur(d.montant) : d.prix, d.echeance && d.etat === "encours" && `pour le ${leJour(d.echeance)}`].filter(Boolean).join(", ")}</small></span>{d.neufs > 0 && <i aria-label={`${d.neufs} nouveau${d.neufs > 1 ? "x" : ""} message${d.neufs > 1 ? "s" : ""}`}>{d.neufs}</i>}</button>;
}
function Neuve({ fini, qc }) {
  const [f, setF] = useState({ nom: "", titre: "", montant: "", echeance: "", mail: "" }); const [err, setErr] = useState(""); const [att, setAtt] = useState(false); const set = (k) => (e) => { setErr(""); setF({ ...f, [k]: e.target ? e.target.value : e }); };
  const ok = async (e) => { e.preventDefault(); if (att) return; if (!f.nom.trim() || !f.titre.trim()) { setErr("Écris le nom de la personne et ce qu'elle a commandé."); return; } setAtt(true); try { await api.post("/admin/offres/demandes", { ...f, montant: nb(f.montant) }); await qc.invalidateQueries({ queryKey: ["admin-offres"] }); toast.success("La commande est ajoutée"); fini(); } catch (x) { setErr(dit(x, "Ce n'est pas enregistré. Réessaie.")); setAtt(false); } };
  return <form className="mc-form" onSubmit={ok} noValidate><h1>Ajouter une commande</h1><p className="mc-p">Pour une commande venue d'ailleurs : un mail, un salon, un réseau.</p><label>Qui<input value={f.nom} maxLength={60} onChange={set("nom")} data-testid="cn-nom" /></label><label>Quoi<input value={f.titre} maxLength={80} onChange={set("titre")} data-testid="cn-titre" /></label><label>Le prix, en euros<Nombre value={f.montant} onChange={set("montant")} data-testid="cn-prix" /></label><label>Pour quand <small>si tu le sais</small><input type="date" ref={teinte} value={f.echeance} onChange={set("echeance")} data-testid="cn-date" /></label><label>Son mail <small>si tu veux : on le prévient de tes réponses</small><input type="email" value={f.mail} maxLength={200} onChange={set("mail")} /></label>{err && <p className="mc-err" role="alert">{err}</p>}<button className="gs-go mc-go" disabled={att} data-testid="cn-ok">Garder</button></form>;
}
function Fiche({ d, qc, recule }) {
  const [v, setV] = useState(""); const [att, setAtt] = useState(false); const [m, setM] = useState(d.montant ? String(d.montant).replace(".", ",") : ""); const [q, setQ] = useState(d.echeance || ""); const [p, setP] = useState(""); const [quand, setQuand] = useState(auj()); const [moyen, setMoyen] = useState("virement"); const [note, setNote] = useState(d.note); const [sur, setSur] = useState(false);
  const faire = async (f, mot) => { if (att) return false; setAtt(true); try { await f(); await qc.invalidateQueries({ queryKey: ["admin-offres"] }); ["admin-soutien", "admin-chiffres", "admin-calendrier"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); if (mot) toast.success(mot); setV(""); return true; } catch (e) { toast.error(dit(e, "Ça n'est pas passé. Réessaie.")); return false; } finally { setAtt(false); } };
  const put = (x, mot) => faire(() => api.put(`/admin/offres/demandes/${d.id}`, x), mot); const parler = () => ouvrirDiscussion({ fil: d.id, plein: true }); const r = reste(d);
  if (v === "accord") return <form className="mc-form" onSubmit={(e) => { e.preventDefault(); put({ etat: "encours", montant: nb(m), echeance: q, dire: d.etat !== "encours" }, d.etat === "encours" ? "C'est changé" : `${d.nom} a reçu ton accord`); }}><h1>{d.etat === "encours" ? "Le prix et la date" : "Accepter la commande"}</h1><label>Le prix, en euros<Nombre value={m} onChange={setM} data-testid="cm-prix" /></label><label>Pour quand <small>si vous avez une date</small><input type="date" ref={teinte} value={q} onChange={(e) => setQ(e.target.value)} data-testid="cm-date" /></label>{d.etat !== "encours" && <p className="mc-p">{d.nom} reçoit : « C'est d'accord : {[d.titre, nb(m) && eur(nb(m)), q && `pour le ${leJour(q)}`].filter(Boolean).join(", ")}. »</p>}<button className="gs-go mc-go" disabled={att} data-testid="cm-accepter">{d.etat === "encours" ? "Garder" : "Accepter"}</button><div className="mc-l"><button type="button" onClick={() => setV("")}>Annuler</button></div></form>;
  if (v === "paye") return <form className="mc-form" onSubmit={(e) => { e.preventDefault(); if (!nb(p)) { toast.error("Écris combien tu as reçu"); return; } faire(() => api.post(`/admin/offres/demandes/${d.id}/reglements`, { montant: nb(p), le: quand, moyen }), "Le paiement est noté"); }}><h1>Un paiement reçu</h1><label>Combien, en euros<Nombre value={p} onChange={setP} data-testid="cm-recu" /></label><label>Quel jour<input type="date" ref={teinte} value={quand} max={auj()} onChange={(e) => setQuand(e.target.value)} /></label><fieldset><legend>Comment</legend><div className="ed-p">{[["virement", "Virement"], ["carte", "Carte"], ["especes", "Espèces"], ["autre", "Autre"]].map(([k, t]) => <button type="button" key={k} aria-pressed={moyen === k} onClick={() => setMoyen(k)}>{t}</button>)}</div></fieldset><button className="gs-go mc-go" disabled={att} data-testid="cm-recu-ok">Garder</button><div className="mc-l"><button type="button" onClick={() => setV("")}>Annuler</button></div></form>;
  // une seule grande action : la prochaine
  const suite = { nouvelle: ["Répondre", parler], parle: ["Accepter la commande", () => setV("accord")], encours: ["C'est livré", () => put({ etat: "livree" }, "La commande est livrée")], livree: r > 0 ? ["Noter un paiement", () => { setP(String(r).replace(".", ",")); setV("paye"); }] : ["Terminer", () => put({ etat: "faite" }, "La commande est terminée")], faite: null }[d.etat];
  const F = [["Où ça en est", enRetard(d) ? "En retard" : ETAT[d.etat]], ["Prix", d.montant ? eur(d.montant) : d.prix || "À voir"], ["Pour le", d.echeance ? leJour(d.echeance) : "Pas de date"], ["Reçu", eur(d.recu)], ...(r > 0 && d.etat !== "nouvelle" ? [["Reste à recevoir", eur(r)]] : [])];
  return <div className="cm-f"><h1>{d.nom}</h1><p className="mc-p">{d.titre}</p><dl>{F.map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>{d.message && <blockquote>{d.message}</blockquote>}
    {suite && <button className="gs-go mc-go" disabled={att} onClick={suite[1]} data-testid="cm-suite">{suite[0]}</button>}
    <div className="mc-l">{d.etat !== "nouvelle" && <button onClick={parler} data-testid="cm-parler"><IoChatbubbleOutline size={20} aria-hidden="true" />{d.etat === "encours" ? "Écrire ou envoyer le travail" : "Écrire"}</button>}{d.etat === "nouvelle" && <button onClick={() => setV("accord")} data-testid="cm-accord">Accepter la commande</button>}{["encours", "livree"].includes(d.etat) && <button onClick={() => setV("accord")} data-testid="cm-changer">Changer le prix ou la date</button>}{["parle", "encours", "faite"].includes(d.etat) && <button onClick={() => setV("paye")} data-testid="cm-payer">Noter un paiement</button>}{d.etat === "faite" && <button onClick={() => put({ etat: "encours" })}>Reprendre la commande</button>}</div>
    {d.reglements.length > 0 && <section><h2>Paiements reçus</h2><ul>{d.reglements.map((x) => <li key={x.id}><b>{eur(x.montant)}</b><span>{leJour(x.le, true)}, {{ virement: "virement", carte: "carte", especes: "espèces", autre: "autre" }[x.moyen]}</span><button aria-label="Retirer ce paiement" onClick={() => faire(() => api.delete(`/admin/offres/demandes/${d.id}/reglements/${x.id}`), "Le paiement est retiré")}><IoTrashOutline size={19} /></button></li>)}</ul></section>}
    <section className="mc-form"><label>Tes notes <small>toi seul les vois</small><textarea rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => note !== d.note && put({ note }, "Ta note est gardée")} data-testid="cm-note" /></label></section>
    <div className="mc-l"><button onClick={async () => { const u = urlIci(`/demande/${d.cle}`); (await copierTexte(u)) ? toast.success(`Lien copié : donne-le à ${d.nom}, vous vous parlerez ici`) : toast(u, { duration: 9000 }); }}><IoCopyOutline size={19} aria-hidden="true" />Copier son lien</button><button onClick={() => (sur ? faire(() => api.delete(`/admin/offres/demandes/${d.id}`), "La commande est retirée").then((ok) => ok && recule()) : setSur(true))} data-testid="cm-retirer"><IoTrashOutline size={19} aria-hidden="true" />{sur ? "Touche encore pour retirer" : "Retirer"}</button></div></div>;
}

export default function Commandes({ etape, setEtape, recule }) {
  const qc = useQueryClient(); const { data, isError, refetch } = useOffres(); const [vieux, setVieux] = useState(false);
  if (etape === "commandes:neuve") return <Neuve qc={qc} fini={recule} />;
  if (!data) return <><h1>Commandes</h1>{isError ? <><p className="mc-p">Tes commandes n'arrivent pas.</p><button className="gs-go mc-go" onClick={() => refetch()}>Réessayer</button></> : <p className="mc-p">Un instant…</p>}</>;
  const L = data.demandes; const une = etape.startsWith("commandes:") && L.find((d) => d.id === etape.slice(10)); if (une) return <Fiche key={une.id + une.etat} d={une} qc={qc} recule={recule} />;
  const rang = (d) => (enRetard(d) ? 0 : { nouvelle: 1, livree: reste(d) ? 2 : 5, encours: 3, parle: 4 }[d.etat] ?? 6);
  const A = L.filter((d) => d.etat !== "faite").sort((a, b) => rang(a) - rang(b) || String(a.echeance || "9").localeCompare(b.echeance || "9") || b.cree.localeCompare(a.cree)); const T = L.filter((d) => d.etat === "faite");
  const att = L.filter((d) => ["encours", "livree"].includes(d.etat)).reduce((s, d) => s + reste(d), 0), tard = L.filter(enRetard).length, cours = L.filter((d) => d.etat === "encours").length;
  return <div data-testid="commandes"><h1>Commandes</h1>
    {L.length > 0 && <dl className="cm-h"><div><dt>En cours</dt><dd>{cours}</dd></div><div><dt>À recevoir</dt><dd>{eur(att)}</dd></div>{tard > 0 && <div><dt>En retard</dt><dd>{tard}</dd></div>}</dl>}
    {!L.length && <p className="mc-p">Les commandes arrivent ici quand quelqu'un demande un de tes services. Tu peux aussi ajouter celles que tu as déjà.</p>}
    <div className="cm">{A.map((d) => <Ligne key={d.id} d={d} onClick={() => setEtape("commandes:" + d.id)} />)}</div>
    <div className="mc-l"><button onClick={() => setEtape("commandes:neuve")} data-testid="cm-neuve"><IoAdd size={23} aria-hidden="true" />Ajouter une commande</button>{!data.page.ouvert && <button onClick={() => setEtape("services")}>Ouvrir mes services au public</button>}{T.length > 0 && <button onClick={() => setVieux(!vieux)} aria-expanded={vieux}>{vieux ? "Cacher les terminées" : `Terminées (${T.length})`}</button>}</div>
    {vieux && <div className="cm">{T.map((d) => <Ligne key={d.id} d={d} onClick={() => setEtape("commandes:" + d.id)} />)}</div>}</div>;
}
