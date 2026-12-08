import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { NIVEAUX_VISA, DUREES_VISA, nomNiveau, nomDuree, STATUTS_VISA, reste, porte } from "@/components/voyage/voyageData";
import "@/components/voyage/voyage.css";

// L'artefact Voyage, côté hôte : le spatioport de ta Station.
// Le tableau des arrivées (les visas), les demandes au guichet, les invitations, les endroits masqués,
// les notes laissées par les invités et la table commune.
const ONG = [["arrivees", "Arrivées"], ["inviter", "Inviter"], ["masques", "Endroits masqués"], ["notes", "Notes"], ["commun", "Table commune"]];

function Tableau({ visas, agir }) {
  const dem = visas.filter((v) => v.statut === "demande");
  const cours = visas.filter((v) => v.statut === "actif");
  const fini = visas.filter((v) => !["demande", "actif"].includes(v.statut)).slice(0, 12);
  const [choix, setChoix] = useState({});
  const ch = (id, k, v) => setChoix((c) => ({ ...c, [id]: { ...(c[id] || {}), [k]: v } }));
  return (
    <>
      <h3 className="vy-h">Au guichet · {dem.length} demande{dem.length > 1 ? "s" : ""}</h3>
      {!dem.length && <p className="vy-vide">Personne au guichet. Les artistes qui ont un compte sur ta Station peuvent demander un visa depuis le spatioport.</p>}
      {dem.map((v) => { const c = choix[v.id] || {}; return (
        <div key={v.id} className="vy-dem" data-testid={`vy-dem-${v.id}`}>
          <div><b>{v.user_name}</b><small>{v.origine === "prolongation" ? "demande une prolongation" : "demande"} « {nomNiveau(v.niveau)} » pour {nomDuree(v.duree)}</small>{v.message && <p>« {v.message} »</p>}</div>
          <div className="vy-ctl">
            <select value={c.niveau || v.niveau} onChange={(e) => ch(v.id, "niveau", e.target.value)} aria-label="Niveau accordé">{NIVEAUX_VISA.map((n) => <option key={n.k} value={n.k}>{n.nom}</option>)}</select>
            <select value={c.duree || v.duree} onChange={(e) => ch(v.id, "duree", e.target.value)} aria-label="Durée accordée">{DUREES_VISA.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
            <button className="vy-btn pri" onClick={() => agir(`/admin/voyage/${v.id}/accepter`, "post", c, "Visa accordé")} data-testid={`vy-ok-${v.id}`}>Tamponner</button>
            <button className="vy-btn" onClick={() => agir(`/admin/voyage/${v.id}/refuser`, "post", {}, "Demande refusée")}>Refuser</button>
          </div>
        </div>); })}
      <h3 className="vy-h">Tableau des arrivées</h3>
      <div className="vy-board" role="table" aria-label="Visas en cours">
        <div className="vy-row vy-head" role="row"><span>PORTE</span><span>VOYAGEUR</span><span>NIVEAU</span><span>DURÉE</span><span>STATUT</span><span /></div>
        {!cours.length && <div className="vy-row" role="row"><span>—</span><span className="vy-flap">AUCUNE ARRIVÉE</span><span /><span /><span /><span /></div>}
        {cours.map((v, i) => (
          <div key={v.id} className="vy-row" role="row" style={{ "--i": i }}>
            <span className="vy-flap">{porte(v.id)}</span><span className="vy-flap">{v.user_name}</span>
            <span><select value={v.niveau} onChange={(e) => agir(`/admin/voyage/${v.id}`, "put", { niveau: e.target.value }, "Niveau changé")} aria-label="Niveau">{NIVEAUX_VISA.map((n) => <option key={n.k} value={n.k}>{n.nom}</option>)}</select></span>
            <span><select value={v.duree} onChange={(e) => agir(`/admin/voyage/${v.id}`, "put", { duree: e.target.value }, "Durée changée : elle repart d'aujourd'hui")} aria-label="Durée">{DUREES_VISA.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></span>
            <span className="vy-flap ok">{v.duree === "resident" ? "RÉSIDENT" : reste(v.fin).toUpperCase()}</span>
            <span><button className="vy-btn" onClick={() => agir(`/admin/voyage/${v.id}/retirer`, "post", {}, "Visa retiré")} data-testid={`vy-retirer-${v.id}`}>Retirer</button></span>
          </div>))}
      </div>
      {!!fini.length && <><h3 className="vy-h">Passés</h3><ul className="vy-passes">{fini.map((v) => <li key={v.id}><b>{v.user_name}</b> · {nomNiveau(v.niveau)} · {STATUTS_VISA[v.statut] || v.statut}</li>)}</ul></>}
    </>
  );
}

export default function VoyageView() {
  const { data, refetch, isError } = useQuery({ queryKey: ["voyage-admin"], queryFn: () => api.get("/admin/voyage").then((r) => r.data), refetchInterval: 60000 });
  const [o, setO] = useState("arrivees");
  const [inv, setInv] = useState({ email: "", niveau: "regard", duree: "7j", message: "" });
  const [page, setPage] = useState(null);
  const agir = async (url, m, body, ok) => { try { await api[m](url, body); toast.success(ok); refetch(); } catch (e) { toast.error(e?.response?.data?.detail || "Impossible"); } };
  const D = data || { visas: [], notes: [], commun: [], masques: { univers: [], sections: [] }, univers: [] };
  const nonLues = D.notes.filter((n) => !n.lu).length;
  const dem = D.visas.filter((v) => v.statut === "demande").length;
  const masque = (k, id) => { const M = { ...D.masques }; const L = new Set(M[k] || []); if (L.has(id)) L.delete(id); else L.add(id); agir("/admin/voyage-masques", "put", { ...M, [k]: [...L] }, "Endroits masqués mis à jour"); };
  return (
    <section className="at-view vy" data-testid="voyage-hote">
      <header className="vy-hero">
        <div className="vy-stars" aria-hidden="true" />
        <p className="vy-k">// SPATIOPORT · TA STATION</p>
        <h1>Voyage</h1>
        <p className="vy-sub">Les artistes de passage demandent un visa au guichet ; toi, tu tamponnes, tu choisis jusqu'où ils vont, et pour combien de temps. Tu peux aussi les inviter.</p>
      </header>
      <div className="vy-essai" data-testid="vy-essai">{D.essai_ouvert ? <><b>Guichet ouvert pour l'essai</b><span>Les artistes qui ont un compte sur ta Station peuvent demander un visa.</span><button className="vy-btn" onClick={() => agir("/admin/voyage-essai", "put", { ouvert: false }, "Guichet fermé")}>Fermer le guichet</button></>
        : <><b>Guichet fermé</b><span>L'artefact est en essai : personne ne peut demander de visa tant que tu ne l'ouvres pas.</span><button className="vy-btn pri" onClick={() => agir("/admin/voyage-essai", "put", { ouvert: true }, "Guichet ouvert pour l'essai")} data-testid="vy-ouvrir">Ouvrir pour l'essai</button></>}</div>
      {isError && <p className="vy-vide">Le spatioport ne répond pas. Réessaie dans un instant.</p>}
      <nav className="vy-ong">{ONG.map(([k, n]) => <button key={k} className={o === k ? "on" : ""} onClick={() => setO(k)} data-testid={`vy-ong-${k}`}>{n}{k === "arrivees" && dem ? <i>{dem}</i> : null}{k === "notes" && nonLues ? <i>{nonLues}</i> : null}</button>)}</nav>
      {o === "arrivees" && <Tableau visas={D.visas} agir={agir} />}
      {o === "inviter" && (
        <div className="vy-card">
          <p>Un visa envoyé de ta main est valable tout de suite. L'artiste doit avoir un compte sur ta Station (avec cette adresse).</p>
          <label>Adresse de l'artiste<input type="email" value={inv.email} onChange={(e) => setInv({ ...inv, email: e.target.value })} placeholder="artiste@exemple.fr" data-testid="vy-inv-email" /></label>
          <div className="vy-niv">{NIVEAUX_VISA.map((n) => <button key={n.k} className={inv.niveau === n.k ? "on" : ""} onClick={() => setInv({ ...inv, niveau: n.k })}><b>{n.nom}</b><small>{n.desc}</small></button>)}</div>
          <label>Durée<select value={inv.duree} onChange={(e) => setInv({ ...inv, duree: e.target.value })}>{DUREES_VISA.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
          <label>Un mot (facultatif)<textarea value={inv.message} maxLength={500} onChange={(e) => setInv({ ...inv, message: e.target.value })} rows={3} /></label>
          <button className="vy-btn pri" onClick={() => agir("/admin/voyage/inviter", "post", inv, "Visa envoyé")} disabled={!inv.email.includes("@")} data-testid="vy-inviter">Envoyer le visa</button>
        </div>)}
      {o === "masques" && (
        <div className="vy-card">
          <p>Ce que tu masques n'apparaît à aucun invité, quel que soit son niveau. Le serveur le retire avant même de répondre.</p>
          <h3 className="vy-h">Tes mondes</h3>
          {!D.univers.length && <p className="vy-vide">Aucun monde pour l'instant.</p>}
          <div className="vy-mask">{D.univers.map((u) => { const m = D.masques.univers.includes(u.id); return <button key={u.id} className={m ? "on" : ""} onClick={() => masque("univers", u.id)} aria-pressed={m}><i style={{ background: u.color || "var(--brand)" }} />{u.name}<span>{m ? "Masqué" : "Visible"}</span></button>; })}</div>
          <h3 className="vy-h">Les coulisses</h3>
          <div className="vy-mask">{[["inbox", "Inbox (les idées en vrac)"], ["manuscrits", "Les manuscrits"]].map(([k, n]) => { const m = D.masques.sections.includes(k); return <button key={k} className={m ? "on" : ""} onClick={() => masque("sections", k)} aria-pressed={m}>{n}<span>{m ? "Masqué" : "Visible"}</span></button>; })}</div>
        </div>)}
      {o === "notes" && (
        <div className="vy-notes">
          {!D.notes.length && <p className="vy-vide">Pas encore de note. Les invités au niveau « Notes » et plus peuvent t'en laisser.</p>}
          {D.notes.map((n) => <article key={n.id} className={"vy-note" + (n.lu ? " lu" : "")}><small>{n.user_name} · {new Date(n.cree).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}{n.cible ? ` · à propos de « ${n.cible} »` : ""}</small><p>{n.texte}</p>
            <div>{!n.lu && <button className="vy-btn" onClick={() => agir(`/admin/voyage-notes/${n.id}/lu`, "post", {}, "Rangée")}>Lu</button>}<button className="vy-btn" onClick={() => agir(`/admin/voyage-notes/${n.id}`, "delete", undefined, "Note effacée")}>Effacer</button></div></article>)}
        </div>)}
      {o === "commun" && (
        <div className="vy-card">
          <p>La table commune : des pages que toi et les invités « Ensemble » écrivez à plusieurs.</p>
          <button className="vy-btn pri" onClick={() => setPage({ titre: "", texte: "" })}>Nouvelle page</button>
          {page && <div className="vy-ed"><input value={page.titre} onChange={(e) => setPage({ ...page, titre: e.target.value })} placeholder="Titre" maxLength={120} /><textarea value={page.texte} onChange={(e) => setPage({ ...page, texte: e.target.value })} rows={8} />
            <div><button className="vy-btn pri" disabled={!page.titre.trim()} onClick={async () => { await agir(page.id ? `/voyage/commun/${page.id}` : "/voyage/commun", page.id ? "put" : "post", { titre: page.titre, texte: page.texte }, "Page enregistrée"); setPage(null); }}>Enregistrer</button><button className="vy-btn" onClick={() => setPage(null)}>Annuler</button></div></div>}
          {D.commun.map((c) => <article key={c.id} className="vy-page" onClick={() => setPage(c)}><b>{c.titre}</b><small>{c.auteur} · {new Date(c.maj).toLocaleDateString("fr-FR")}</small><p>{String(c.texte).slice(0, 220)}</p></article>)}
        </div>)}
    </section>
  );
}
