// Les Arrivées (côté hôte) : une seule page, de haut en bas. Ce qui t'attend, qui est chez toi, le reste replié.
// Inviter, « Fermé à tous » et l'animation d'arrivée s'ouvrent chacun dans leur fenêtre.
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { VisaCodex, Sceau, Av, Ic } from "./Objets";
import { Couche } from "./Passeport";
import Embarquement from "./Embarquement";
import { NOMV, PIC, COURT, ARR, rg, mot, resteMs, quand, sonScan, son } from "./base";

const Mini4 = ({ niv }) => <span className="mini4">{PIC.map((p, k) => <i key={p} className={k <= rg(niv) ? "on" : ""}><Ic k={p} /></i>)}</span>;
const msg = (e, d) => e?.response?.data?.detail || d;

export default function Arrivees({ ici, dire }) {
  const { data, refetch } = useQuery({ queryKey: ["vt-admin"], queryFn: () => api.get("/admin/voyage").then((r) => r.data) });
  const [fen, setFen] = useState(null); const [journalDe, setJournalDe] = useState(null);
  if (!data) return <p className="muted">Ouverture des arrivées…</p>;
  const V = data.visas || [], att = V.filter((v) => v.statut === "demande"), chez = V.filter((v) => v.statut === "actif");
  const agir = async (url, m, body = {}) => { try { await api.post(url, body); if (m) toast.success(m); refetch(); } catch (e) { toast.error(msg(e, "Ça n'a pas marché")); } };
  const nZ = (data.masques?.univers?.length || 0) + (data.masques?.sections?.length || 0);
  const ouvrirGuichet = async () => { try { await api.put("/admin/voyage-essai", { ouvert: !data.essai_ouvert }); son(data.essai_ouvert ? "close" : "open", { gain: 0.8 }); refetch(); dire(data.essai_ouvert ? "*Elle baisse le rideau.* Guichet fermé. Plus personne ne peut demander de visa." : "*Elle relève le rideau.* Guichet ouvert. Les artistes peuvent ⟨te¦vous⟩ demander un visa.", "sourire"); } catch (e) { toast.error(msg(e, "Le guichet ne bouge pas")); } };
  return (
    <>
      <div className={`guichet-etat${data.essai_ouvert ? " ouvert" : ""}`}>
        <span><b>{data.essai_ouvert ? "Ton guichet est ouvert" : "Ton guichet est fermé"}</b><small className="muted">{data.essai_ouvert ? "Les artistes peuvent te demander un visa." : "Personne ne peut te demander de visa. Tu peux quand même inviter."}</small></span>
        <button type="button" className={`btn sm${data.essai_ouvert ? " ghost" : ""}`} onClick={ouvrirGuichet} data-testid="vt-guichet">{data.essai_ouvert ? "Fermer" : "Ouvrir le guichet"}</button>
      </div>
      <div className="actions-arr">
        <button type="button" className="grand" onClick={() => setFen("inviter")}><Ic k="lettre" /><span><b>Inviter quelqu'un</b><small>Tu choisis ce qu'il peut voir et pour combien de temps.</small></span></button>
        <button type="button" className="grand ghost" onClick={() => setFen("fermes")}><Ic k="cadenas" /><span><b>Fermé à tous</b><small>{nZ ? `${nZ} endroit${nZ > 1 ? "s" : ""} que personne ne voit` : "Choisir ce que personne ne voit"}</small></span></button>
        <button type="button" className="grand ghost" onClick={() => setFen("arrivee")}><Ic k="arrivee" /><span><b>Ton arrivée</b><small>L'animation des voyageurs : {ARR[data.arrivee] || "Futuriste"}</small></span></button>
      </div>
      <section className="bloc-arr"><h2><Ic k="tampon" />À valider{att.length > 0 && <span className="n">{att.length}</span>}</h2><p className="muted sous-t">Ils demandent un visa pour venir chez toi.</p>
        {att.map((v) => (
          <article key={v.id} className="dem" data-testid={`vt-att-${v.id}`}><Av s={{ couleurs: [] }} nom={v.user_name} /><div className="dem-c"><p><b>{v.user_name}</b>{v.origine === "prolongation" && <span className="muted"> · prolongation</span>}</p>{v.message && <q>{v.message}</q>}
            <p className="dem-v"><Mini4 niv={v.niveau} /><span className="vt-nw">Demande un visa {NOMV[v.niveau]} · {COURT[v.duree]}</span></p>
            <div className="row"><button type="button" className="btn" onClick={() => setFen({ valider: v })}><Ic k="tampon" />Valider</button><button type="button" className="lien-btn" onClick={() => agir(`/admin/voyage/${v.id}/refuser`, "Demande refusée, gentiment")}>Refuser</button></div></div></article>
        ))}
        {!att.length && <p className="note">Personne n'attend au guichet.</p>}
      </section>
      <section className="bloc-arr"><h2><Ic k="maison" />Chez toi{chez.length > 0 && <span className="n">{chez.length}</span>}</h2><p className="muted sous-t">Ils ont un visa en cours. Tu peux le retirer à tout moment.</p>
        {chez.map((v) => { const J = (data.journal || []).filter((j) => j.visa_id === v.id || j.user_id === v.user_id); return (
          <article key={v.id} className="dem"><Av s={{ couleurs: [] }} nom={v.user_name} /><div className="dem-c"><p><b>{v.user_name}</b></p>
            <p className="dem-v"><Mini4 niv={v.niveau} /><span className="vt-nw">Visa {NOMV[v.niveau]} · {v.fin ? "encore " + mot(resteMs(v)) : "résident"}</span></p>
            {journalDe === v.id && <ol className="journal">{J.map((j) => <li key={j.id}><small>{quand(j.cree)}</small> {j.t}</li>)}{!J.length && <li>Rien consulté pour l'instant.</li>}</ol>}
            <div className="row"><button type="button" className="btn ghost sm" onClick={() => setJournalDe(journalDe === v.id ? null : v.id)}>{journalDe === v.id ? "Masquer" : "Ce qu'il a consulté"}</button>
              <button type="button" className="btn ghost sm" onClick={() => agir(`/admin/voyage/${v.id}/retirer`, `Visa de ${v.user_name} retiré : il ne peut plus entrer`)}>Retirer le visa</button>
              <button type="button" className="lien-btn" onClick={() => agir(`/admin/voyage/${v.id}/bloquer`, `${v.user_name} est bloqué`)}>Bloquer</button></div></div></article>
        ); })}
        {!chez.length && <p className="note">Personne chez toi pour l'instant.</p>}
      </section>
      <details className="repli"><summary>Notes reçues <span className="n">{(data.notes || []).filter((n) => !n.lu).length}</span></summary>
        {(data.notes || []).map((n) => <div key={n.id} className={`ligne${n.lu ? " lu" : ""}`}><Ic k="plume" /><span><b>{n.user_name}</b>{n.cible && <small className="muted"> · à propos de {n.cible}</small>}<br />{n.texte}</span><span className="row" style={{ gap: 6 }}><small className="muted">{quand(n.cree)}</small>{!n.lu && <button type="button" className="btn ghost sm" onClick={() => agir(`/admin/voyage-notes/${n.id}/lu`)}>Lu</button>}<button type="button" className="lien-btn" onClick={async () => { await api.delete(`/admin/voyage-notes/${n.id}`); refetch(); }}>Effacer</button></span></div>)}
        {!(data.notes || []).length && <p className="muted">Pas encore de note.</p>}
      </details>
      <details className="repli"><summary>Table commune <span className="n">{(data.commun || []).length}</span></summary><TableHote L={data.commun || []} refetch={refetch} /></details>
      {(data.bloques || []).length > 0 && <details className="repli"><summary>Bloqués <span className="n">{data.bloques.length}</span></summary>
        {data.bloques.map((b) => <div key={b.user_id} className="ligne"><Ic k="non" /><span>{b.user_name}<br /><small className="muted">Ses demandes ne t'arrivent plus.</small></span><button type="button" className="btn ghost sm" onClick={async () => { await api.delete(`/admin/voyage-bloques/${b.user_id}`); refetch(); }}>Débloquer</button></div>)}</details>}
      {fen === "inviter" && <Inviter onFermer={() => { setFen(null); refetch(); }} />}
      {fen === "fermes" && <Fermes data={data} onFermer={() => { setFen(null); refetch(); }} />}
      {fen === "arrivee" && <ChoixArrivee ici={ici} actuel={data.arrivee} onFermer={() => { setFen(null); refetch(); }} />}
      {fen?.valider && <Valider v={fen.valider} onFermer={(ok) => { setFen(null); refetch(); if (ok) dire(`*Elle range le visa dans le registre.* Scan validé. ${fen.valider.user_name} peut venir chez ⟨toi¦vous⟩.`, "heureuse"); }} />}
    </>
  );
}

// valider : le visa tel qu'il est demandé, on ajuste, puis le faisceau passe et le sceau apparaît
function Valider({ v, onFermer }) {
  const [c, setC] = useState({ niveau: v.niveau, duree: v.duree }); const [scan, setScan] = useState(0);
  const go = async () => {
    setScan(1); sonScan(0.9);
    try { await api.post(`/admin/voyage/${v.id}/accepter`, c); setTimeout(() => setScan(2), 900); setTimeout(() => { toast.success(`Scan validé : ${v.user_name}, ${NOMV[c.niveau]}, ${COURT[c.duree]}`); onFermer(true); }, 2300); }
    catch (e) { setScan(0); toast.error(msg(e, "Le visa n'a pas pu être validé")); }
  };
  return <Couche label={`Valider le visa de ${v.user_name}`} onFermer={() => !scan && onFermer(false)}><div className="feuille">
    <VisaCodex cote="hote" titre="Visa · Ta Station" champs={[["Titulaire", v.user_name], ["N°", "V-" + v.id.slice(0, 6).toUpperCase()]]} niveau={c.niveau} duree={c.duree} edit={!scan} demande={v} qui={v.user_name}
      onNiveau={(n) => setC((x) => ({ ...x, niveau: n }))} onDuree={(d) => setC((x) => ({ ...x, duree: d }))}>
      <div className={`casetamp${scan ? " scanne" : ""}`}>{scan === 2 ? <Sceau st="ta-station" nom="Ta Station" niveau={c.niveau} date={new Date().toISOString()} taille={112} neuf /> : <span>{scan ? "Scan en cours…" : "Zone de scan"}</span>}</div>
    </VisaCodex>
    <div className="row" style={{ justifyContent: "space-between", marginTop: 12 }}><button type="button" className="btn ghost" disabled={!!scan} onClick={() => onFermer(false)}>Annuler</button><button type="button" className="btn" disabled={!!scan} onClick={go} data-testid="vt-valider"><Ic k="tampon" />Valider</button></div>
  </div></Couche>;
}

function Inviter({ onFermer }) {
  const [c, setC] = useState({ email: "", niveau: "regard", duree: "7j", message: "" }); const [env, setEnv] = useState(false);
  const envoyer = async () => {
    if (!c.email.includes("@")) return toast.error("Écris l'adresse de son compte");
    setEnv(true); try { await api.post("/admin/voyage/inviter", c); toast.success("Invitation envoyée : son visa est ouvert"); onFermer(); } catch (e) { toast.error(msg(e, "L'invitation n'est pas partie")); } finally { setEnv(false); }
  };
  return <Couche label="Inviter quelqu'un" onFermer={onFermer}><div className="feuille">
    <div className="row" style={{ justifyContent: "space-between" }}><h2>Inviter quelqu'un</h2><button type="button" className="btn ghost sm" onClick={onFermer}>Fermer</button></div>
    <label className="f">L'adresse de son compte<input className="in" type="email" autoComplete="off" value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} placeholder="son adresse e-mail" /></label>
    <VisaCodex cote="hote" titre="Invitation · Ta Station" champs={[["Pour", c.email.trim() || "…"]]} niveau={c.niveau} duree={c.duree} edit qui="Ton invité" onNiveau={(n) => setC((x) => ({ ...x, niveau: n }))} onDuree={(d) => setC((x) => ({ ...x, duree: d }))} />
    <details className="mot"><summary>Ajouter un mot</summary><textarea className="in" maxLength={500} value={c.message} onChange={(e) => setC({ ...c, message: e.target.value })} /></details>
    <p className="muted small">Son visa s'ouvre tout de suite. Il le retrouve dans son passeport, dans n'importe quelle Station.</p>
    <div className="row" style={{ justifyContent: "flex-end" }}><button type="button" className="btn" disabled={env} onClick={envoyer}><Ic k="lettre" />Envoyer l'invitation</button></div>
  </div></Couche>;
}

function Fermes({ data, onFermer }) {
  const [M, setM] = useState({ univers: data.masques?.univers || [], sections: data.masques?.sections || [] });
  const basculer = async (cle, id) => {
    const L = M[cle].includes(id) ? M[cle].filter((x) => x !== id) : [...M[cle], id], N = { ...M, [cle]: L };
    setM(N); son("hover", { rate: L.includes(id) ? 0.8 : 1.2, gain: 0.5 });
    try { await api.put("/admin/voyage-masques", N); } catch (e) { toast.error(msg(e, "Pas enregistré")); }
  };
  const Z = [...(data.univers || []).map((u) => ["univers", u.id, u.name, "monde"]), ["sections", "inbox", "Mes brouillons", "boite"], ["sections", "manuscrits", "Mes manuscrits", "livre"]];
  return <Couche label="Fermé à tous" onFermer={onFermer}><div className="feuille">
    <div className="row" style={{ justifyContent: "space-between" }}><h2>Fermé à tous</h2><button type="button" className="btn ghost sm" onClick={onFermer}>Fermer</button></div>
    <p className="muted">Ce que tu fermes ici, personne ne le voit, même avec un visa Collaborateur. Touche pour ouvrir ou fermer.</p>
    {Z.map(([cle, id, nom, i]) => { const f = M[cle].includes(id); return <button type="button" key={cle + id} className={`zone${f ? " ferme" : ""}`} aria-pressed={f} onClick={() => basculer(cle, id)}><Ic k={i} /><span>{nom}</span><em>{f ? "Fermé" : "Ouvert"}</em></button>; })}
  </div></Couche>;
}

function ChoixArrivee({ ici, actuel, onFermer }) {
  const [st, setSt] = useState(actuel || "futuriste"); const [voir, setVoir] = useState(null);
  const choisir = async (k) => { setSt(k); try { await api.put("/admin/voyage-arrivee", { style: k }); } catch (e) { toast.error(msg(e, "Pas enregistré")); } };
  const s = { slug: "apercu-arrivee", nom: ici?.nom || "Ta Station", artiste: ici?.artiste || "", couleurs: ici?.couleurs || [], embleme: ici?.embleme, arrivee: voir };
  return <Couche label="Ton arrivée" onFermer={onFermer}><div className="feuille">
    <div className="row" style={{ justifyContent: "space-between" }}><h2>Ton arrivée</h2><button type="button" className="btn ghost sm" onClick={onFermer}>Fermer</button></div>
    <p className="muted">L'animation que voient les voyageurs en arrivant chez toi. Touche « Voir » pour l'essayer.</p>
    {Object.entries(ARR).map(([k, n]) => <div key={k} className={`zone${st === k ? " choisie" : ""}`}><button type="button" className="lien-plein" onClick={() => choisir(k)} aria-pressed={st === k}><Ic k={st === k ? "ok" : "arrivee"} /><span>{n}</span></button><button type="button" className="btn ghost sm" onClick={() => setVoir(k)}>Voir</button></div>)}
    {voir && <Embarquement s={s} visa={{ niveau: "regard" }} pp={{}} porte="A01" complet={false} onFin={() => setVoir(null)} />}
  </div></Couche>;
}

function TableHote({ L, refetch }) {
  const [p, setP] = useState(null);
  const enreg = async () => { try { if (p.id) await api.put(`/voyage/commun/${p.id}`, { titre: p.titre, texte: p.texte }); else await api.post("/voyage/commun", { titre: p.titre, texte: p.texte }); setP(null); refetch(); } catch (e) { toast.error(msg(e, "Pas enregistré")); } };
  if (p) return <div className="ed-commun"><input className="in" value={p.titre} maxLength={120} onChange={(e) => setP({ ...p, titre: e.target.value })} placeholder="Titre" /><textarea className="in" value={p.texte} onChange={(e) => setP({ ...p, texte: e.target.value })} style={{ minHeight: 200 }} /><div className="row"><button type="button" className="btn ghost" onClick={() => setP(null)}>Annuler</button><button type="button" className="btn" disabled={!p.titre.trim()} onClick={enreg}>Enregistrer</button></div></div>;
  return <><div className="row" style={{ marginBottom: 10 }}><button type="button" className="btn sm" onClick={() => setP({ titre: "", texte: "" })}><Ic k="plus" />Nouvelle page</button></div>
    {L.map((x) => <button type="button" key={x.id} className="ligne lien-plein" onClick={() => setP({ id: x.id, titre: x.titre, texte: x.texte })}><Ic k="mains" /><span><b>{x.titre}</b><br /><small className="muted">{x.auteur} · {quand(x.maj)}</small></span></button>)}
    {!L.length && <p className="muted">La table est vide.</p>}</>;
}
