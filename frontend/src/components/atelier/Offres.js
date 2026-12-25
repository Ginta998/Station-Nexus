// Commandes (25 déc. 2026) : les vraies demandes, et la page publique « Travailler avec moi » qui les reçoit (backend/offres.py).
// Une demande est une discussion : on répond et on livre au même endroit que partout. Plus aucun exemple, plus aucun chiffre inventé.
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoArrowBack, IoCheckmark, IoChatbubbleOutline, IoCopyOutline, IoCreateOutline, IoOpenOutline, IoTrashOutline } from "react-icons/io5";
import { api } from "@/lib/api";
import { urlIci } from "@/lib/station";
import { copierTexte } from "@/lib/copier";
import { dit } from "@/lib/salle";
import { ouvrirDiscussion } from "@/components/compagnie/etat";
import { goStation } from "@/components/atelier/StationLink";
import "./offres.css";

const quand = (d) => { const n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return n <= 0 ? "Aujourd'hui" : n === 1 ? "Hier" : new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); };
const VIDE = { titre: "", texte: "", prix: "", delai: "" };

function MaPage({ page, onFini }) {
  const qc = useQueryClient(); const [p, setP] = useState(() => ({ ...page, offres: page.offres.length ? page.offres : [{ ...VIDE }] })); const [att, setAtt] = useState(false);
  const maj = (i, k, v) => setP((x) => ({ ...x, offres: x.offres.map((o, j) => (j === i ? { ...o, [k]: v } : o)) }));
  const garder = async (ouvert) => { if (att) return; if (ouvert && !p.offres.some((o) => o.titre.trim())) { toast.error("Donne un nom à au moins une offre"); return; } setAtt(true);
    try { await api.put("/admin/offres", { ...p, ouvert }); await qc.invalidateQueries({ queryKey: ["admin-offres"] }); qc.invalidateQueries({ queryKey: ["offres"] }); toast.success(ouvert ? "Ta page est ouverte à ton public" : page.ouvert ? "Ta page est fermée" : "C'est gardé. Ta page reste fermée."); onFini(); }
    catch (e) { toast.error(dit(e, "Ta page n'est pas enregistrée. Réessaie.")); setAtt(false); } };
  return <div className="ofr-in"><button className="ofr-x" onClick={onFini} data-testid="ofr-retour"><IoArrowBack size={20} aria-hidden="true" />Tes demandes</button><h1>Travailler avec moi</h1>
    <label className="ofr-mot">Un mot pour ceux qui arrivent <small>(facultatif)</small><textarea rows={3} maxLength={600} value={p.mot} onChange={(e) => setP({ ...p, mot: e.target.value })} data-testid="ofr-mot" /></label>
    {p.offres.map((o, i) => <fieldset key={o.id || i}><legend>{o.titre.trim() || `Offre ${i + 1}`}</legend>
      <label>Ce que tu proposes<input value={o.titre} maxLength={80} onChange={(e) => maj(i, "titre", e.target.value)} placeholder="Une couverture illustrée" data-testid={`ofr-titre-${i}`} /></label>
      <label className="l">Ce que la personne reçoit<textarea rows={3} maxLength={600} value={o.texte} onChange={(e) => maj(i, "texte", e.target.value)} data-testid={`ofr-texte-${i}`} /></label>
      <label>Ton prix<input value={o.prix} maxLength={40} onChange={(e) => maj(i, "prix", e.target.value)} placeholder="À partir de…, ou sur devis" data-testid={`ofr-prix-${i}`} /></label>
      <label>Ton délai<input value={o.delai} maxLength={40} onChange={(e) => maj(i, "delai", e.target.value)} placeholder="Deux semaines" /></label>
      {p.offres.length > 1 && <button type="button" className="ofr-l" onClick={() => setP((x) => ({ ...x, offres: x.offres.filter((_, j) => j !== i) }))}><IoTrashOutline size={18} aria-hidden="true" />Retirer cette offre</button>}</fieldset>)}
    {p.offres.length < 12 && <button type="button" className="ofr-l" onClick={() => setP((x) => ({ ...x, offres: [...x.offres, { ...VIDE }] }))} data-testid="ofr-plus"><IoAdd size={21} aria-hidden="true" />Une autre offre</button>}
    <div className="ofr-pied"><button className="ofr-go" disabled={att} onClick={() => garder(true)} data-testid="ofr-ouvrir">{page.ouvert ? "Garder" : "Ouvrir ma page"}</button><button className="ofr-l" disabled={att} onClick={() => garder(false)} data-testid="ofr-fermer">{page.ouvert ? "Fermer ma page" : "Garder sans ouvrir"}</button></div></div>;
}

export default function Offres({ dans }) {
  const qc = useQueryClient(); const [vue, setVue] = useState(""); const [sur, setSur] = useState("");
  const { data, isError, refetch } = useQuery({ queryKey: ["admin-offres"], queryFn: () => api.get("/admin/offres").then((r) => r.data), staleTime: 0, refetchInterval: 20000 });
  useEffect(() => { (document.querySelector("[data-testid=offres]")?.closest(".nxo-geste") || document.querySelector("[data-testid=offres]"))?.scrollTo?.(0, 0); }, [vue]);
  if (!data) return <section className={dans ? "ofr dans" : "at-view ofr"} data-testid="offres"><div className="ofr-in">{isError ? <><h1>Tes demandes n'arrivent pas</h1><button className="ofr-go" onClick={() => refetch()}>Réessayer</button></> : <p className="ofr-p">Un instant…</p>}</div></section>;
  const { page, demandes } = data; const lien = urlIci("/travailler");
  const changer = async (d, etat) => { try { await api.put(`/admin/offres/demandes/${d.id}`, { etat }); qc.invalidateQueries({ queryKey: ["admin-offres"] }); } catch (e) { toast.error(dit(e, "Ça n'est pas passé. Réessaie.")); } };
  const retirer = async (d) => { if (sur !== d.id) { setSur(d.id); setTimeout(() => setSur((x) => (x === d.id ? "" : x)), 4000); return; } try { await api.delete(`/admin/offres/demandes/${d.id}`); qc.invalidateQueries({ queryKey: ["admin-offres"] }); toast.success("La demande est retirée"); } catch (e) { toast.error(dit(e, "Ça n'est pas passé. Réessaie.")); } };
  const parler = async (d) => { ouvrirDiscussion({ fil: d.id, plein: true }); setTimeout(() => qc.invalidateQueries({ queryKey: ["admin-offres"] }), 2500); };
  if (vue) return <section className={dans ? "ofr dans" : "at-view ofr"} data-testid="offres"><MaPage page={page} onFini={() => setVue("")} /></section>;
  const G = [["Nouvelles", demandes.filter((d) => d.etat === "nouvelle")], ["En cours", demandes.filter((d) => d.etat === "encours")], ["Terminées", demandes.filter((d) => d.etat === "faite")]].filter(([, L]) => L.length);
  return <section className={dans ? "ofr dans" : "at-view ofr"} data-testid="offres"><div className="ofr-in"><h1>{demandes.length ? "Tes demandes" : page.ouvert ? "Ta page est ouverte" : "Travailler avec moi"}</h1>
    {!page.ouvert ? <><p className="ofr-p">{demandes.length ? "Ta page est fermée : personne ne peut t'écrire de nouvelle demande." : "Une page de ta Station où l'on choisit ce que tu proposes et où l'on te raconte son projet. Tu réponds et tu livres dans la discussion."}</p><button className="ofr-go" onClick={() => setVue("page")} data-testid="ofr-preparer">Préparer ma page</button></>
      : <>{!demandes.length && <p className="ofr-p">Personne n'a encore demandé. Partage le lien : c'est lui qui amène tes clients.</p>}
        <div className="ofr-liens"><button onClick={async () => { (await copierTexte(lien)) ? toast.success("Lien copié") : toast(lien, { duration: 9000 }); }} data-testid="ofr-lien"><IoCopyOutline size={19} aria-hidden="true" />Copier le lien</button><button onClick={() => goStation("/travailler")} data-testid="ofr-voir"><IoOpenOutline size={19} aria-hidden="true" />Voir la page</button><button onClick={() => setVue("page")} data-testid="ofr-modifier"><IoCreateOutline size={19} aria-hidden="true" />Modifier</button></div></>}
    {G.map(([t, L]) => <section key={t}><h2>{t}</h2>{L.map((d) => <article key={d.id} data-testid={`ofr-d-${d.id}`}><button className="ofr-d" onClick={() => parler(d)}><span><b>{d.nom}</b><small>{[d.titre, d.prix, quand(d.cree)].filter(Boolean).join(", ")}</small><em>{d.message}</em></span>{d.neufs > 0 && <i>{d.neufs}</i>}</button>
      <div><button onClick={() => parler(d)} data-testid={`ofr-parler-${d.id}`}><IoChatbubbleOutline size={19} aria-hidden="true" />Répondre</button><button onClick={() => changer(d, d.etat === "faite" ? "encours" : "faite")}><IoCheckmark size={20} aria-hidden="true" />{d.etat === "faite" ? "Reprendre" : "C'est terminé"}</button><button onClick={() => retirer(d)}><IoTrashOutline size={18} aria-hidden="true" />{sur === d.id ? "Touche encore pour retirer" : "Retirer"}</button></div></article>)}</section>)}
    {page.ouvert && <p className="ofr-note">Le paiement ne passe pas encore par la Station : vous le réglez entre vous.</p>}
  </div></section>;
}
