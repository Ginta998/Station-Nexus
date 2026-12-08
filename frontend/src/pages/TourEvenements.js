import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getSettings, updateSettings, listCreations } from "@/lib/api";

// Tour › Une du Nexus : les événements de la Station, façon Steam (promotions, festivals, annonces).
// Ils passent en tête du Marketplace (la grande une, avant les artistes à découvrir) ; un clic mène à leur page,
// avec le texte, les dates et les œuvres concernées. Hors de leurs dates, ils disparaissent seuls.
const TYPES = [["promotion", "Promotion"], ["festival", "Festival"], ["annonce", "Annonce"]];
const vide = () => ({ id: "ev_" + Date.now().toString(36), actif: true, type: "festival", titre: "", accroche: "", texte: "", image: "", couleur: "#e2453a", du: new Date().toISOString().slice(0, 10), au: "", remise: 0, oeuvres: [] });

export default function TourEvenements() {
  const qc = useQueryClient();
  const { data: settings, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const { data: oeuvres = [] } = useQuery({ queryKey: ["creations", "all"], queryFn: () => listCreations() });
  const [edit, setEdit] = useState(null);
  const L = settings?.evenements_nexus || [];
  const ecrire = async (next) => {
    try { await updateSettings({ ...settings, evenements_nexus: next }); try { localStorage.setItem("nx-evts-apercu", JSON.stringify(next)); } catch (_) { /* rien */ } await refetch(); qc.invalidateQueries({ queryKey: ["settings"] }); setEdit(null); toast.success("Une du Nexus mise à jour"); }
    catch (e) { toast.error(e?.response?.data?.detail || "Enregistrement impossible"); }
  };
  const up = (f) => setEdit((x) => { const y = { ...x, oeuvres: [...x.oeuvres] }; f(y); return y; });
  const t = new Date().toISOString().slice(0, 10);
  const etat = (e) => (e.actif === false ? "désactivé" : e.du && e.du > t ? `commence le ${e.du}` : e.au && e.au < t ? "terminé" : "en ligne");
  return (
    <div className="tqq" data-testid="tour-evenements">
      <header className="tn-hero"><small>// LA UNE DU NEXUS · MARKETPLACE</small><h2>Les événements de la Station</h2>
        <p>Promotions, festivals, annonces : ils passent en tête du Marketplace, avant les artistes à découvrir. Un clic ouvre leur page, avec le texte, les dates et les œuvres concernées. Hors de leurs dates, ils disparaissent seuls. La remise est affichée sur la une : les prix eux-mêmes se règlent sur chaque œuvre.</p>
        <div className="tc-acts"><button className="tc-btn pri" onClick={() => setEdit(vide())} data-testid="tev-creer">Créer un événement</button></div></header>
      {edit && (
        <div className="tqe" data-testid="tev-editeur">
          <div className="tqe-row"><label>Titre<input value={edit.titre} onChange={(e) => up((y) => { y.titre = e.target.value; })} maxLength={90} placeholder="Le festival des Stations" data-testid="tev-titre" /></label>
            <label>Type<select value={edit.type} onChange={(e) => up((y) => { y.type = e.target.value; })}>{TYPES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
            <label className="tqe-chk"><input type="checkbox" checked={edit.actif} onChange={(e) => up((y) => { y.actif = e.target.checked; })} />En ligne</label></div>
          <label>Accroche (sur la une)<input value={edit.accroche} onChange={(e) => up((y) => { y.accroche = e.target.value; })} maxLength={160} /></label>
          <label>Texte de la page<textarea value={edit.texte} onChange={(e) => up((y) => { y.texte = e.target.value; })} rows={5} maxLength={3000} placeholder="Une ligne vide sépare les paragraphes." /></label>
          <div className="tqe-row">
            <label>Du<input type="date" value={edit.du} onChange={(e) => up((y) => { y.du = e.target.value; })} /></label>
            <label>Au<input type="date" value={edit.au} onChange={(e) => up((y) => { y.au = e.target.value; })} /></label>
            {edit.type === "promotion" && <label>Remise affichée (%)<input type="number" min={0} max={90} value={edit.remise} onChange={(e) => up((y) => { y.remise = +e.target.value; })} /></label>}
            <label>Couleur<input type="color" value={edit.couleur} onChange={(e) => up((y) => { y.couleur = e.target.value; })} /></label>
          </div>
          <label>Image de fond (adresse https, facultatif)<input value={edit.image} onChange={(e) => up((y) => { y.image = e.target.value; })} placeholder="https://…" /></label>
          <label>Les œuvres concernées ({edit.oeuvres.length})</label>
          <div className="tev-oeuvres">{oeuvres.map((o) => <button key={o.id} className={edit.oeuvres.includes(o.id) ? "on" : ""} onClick={() => up((y) => { y.oeuvres = y.oeuvres.includes(o.id) ? y.oeuvres.filter((x) => x !== o.id) : [...y.oeuvres, o.id]; })}>{o.title || "Sans titre"}</button>)}</div>
          <div className="tc-acts"><button className="tc-btn pri" disabled={!edit.titre.trim()} onClick={() => ecrire([...L.filter((x) => x.id !== edit.id), edit])} data-testid="tev-save">Enregistrer</button>
            <button className="tc-btn" onClick={() => setEdit(null)}>Annuler</button>
            {L.some((x) => x.id === edit.id) && <button className="tc-btn danger" onClick={() => ecrire(L.filter((x) => x.id !== edit.id))}>Supprimer</button>}</div>
        </div>)}
      <div className="tqq-liste">{L.length === 0 && <p className="tc-muted">Aucun événement pour l'instant. Sans eux, le Marketplace montre seulement les rendez-vous automatiques (fêtes, marché de minuit, lanternes).</p>}
        {L.map((e) => (
          <div key={e.id} className="tqq-q" style={{ "--qt": e.couleur }}>
            <div className="tqq-t"><i className="qj-type">{TYPES.find((x) => x[0] === e.type)?.[1]}</i><b>{e.titre}</b><em>{etat(e)}</em></div>
            <p>{e.accroche}</p><small>{e.du || "—"} → {e.au || "sans fin"} · {e.oeuvres.length} œuvre{e.oeuvres.length > 1 ? "s" : ""}{e.remise ? ` · −${e.remise} %` : ""}</small>
            <div className="tqq-a"><button onClick={() => setEdit({ ...e, oeuvres: [...(e.oeuvres || [])] })}>Modifier</button><button onClick={() => window.open(`${process.env.PUBLIC_URL || ""}/marketplace/index.html#evenement/${e.id}`, "_blank")}>Voir sur le Marketplace</button></div>
          </div>))}</div>
    </div>
  );
}
