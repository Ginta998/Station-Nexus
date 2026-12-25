import { useState } from "react";
import { IoAdd, IoTrashOutline, IoCreateOutline, IoCheckmark, IoMailOutline, IoCallOutline } from "react-icons/io5";
import { toast } from "sonner";
import { CockpitToday, CockpitBoard, CockpitList, CockpitTemplates, TaskEditor } from "@/components/atelier/CockpitNext";
import { TodayStrip } from "@/components/atelier/CockpitPlan";
import RoadmapView from "@/components/atelier/RoadmapView";
import { labConfirm } from "@/components/atelier/LabDialog";

const CHAMPS = [["name", "Nom", "text"], ["role", "Rôle (illustratrice, monteur, éditeur…)", "text"], ["email", "E-mail", "email"], ["phone", "Téléphone", "tel"], ["universe_id", "Univers", "universe"], ["notes", "Notes", "area"]];

function Fiche({ at, rec, onDone }) {
  const [v, setV] = useState(rec);
  const save = async () => { if (!String(v.name || "").trim()) return toast.error("Écris son nom"); try { await at.saveRecord("contacts", v); toast.success("Enregistré"); onDone(); } catch (_) { toast.error("Pas enregistré. Réessaie."); } };
  const input = ([k, l, t]) => {
    const common = { value: v[k] ?? "", onChange: (e) => setV({ ...v, [k]: e.target.value }), "data-testid": `cockpit-contacts-${k}` };
    if (t === "area") return <label key={k} className="wide">{l}<textarea rows={2} {...common} /></label>;
    if (t === "universe") return <label key={k}>{l}<select {...common}><option value="">—</option>{at.universes.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>;
    return <label key={k}>{l}<input type={t} {...common} /></label>;
  };
  return (
    <div className="at-panel at-recform" data-testid="cockpit-contacts-form">
      <div className="at-form grid">{CHAMPS.map(input)}</div>
      <div className="at-inline"><button className="at-btn" onClick={save} data-testid="cockpit-contacts-save"><IoCheckmark size={15} /> Enregistrer</button><button className="at-btn ghost" onClick={onDone}>Annuler</button></div>
    </div>
  );
}
function Contacts({ at }) {
  const [edit, setEdit] = useState(null);
  const L = at.records.filter((r) => r.rk === "contacts").sort((a, b) => (a.name || "").localeCompare(b.name || "", "fr"));
  return (
    <div className="at-view">
      {edit ? <Fiche at={at} rec={edit} onDone={() => setEdit(null)} /> : <div className="at-newbar"><button className="at-btn" onClick={() => setEdit({})} data-testid="cockpit-contacts-new"><IoAdd size={16} /> Contact</button></div>}
      <div className="at-panel">
        {L.length === 0 && <p className="at-empty">Les personnes avec qui tu travailles.</p>}
        {L.map((r) => { const u = at.universes.find((x) => x.id === r.universe_id); return (
          <div key={r.id} className="at-rec" data-testid={`cockpit-contacts-row-${r.id}`}>
            <div className="tx"><b>{r.name}</b><small>{r.role} {u && <span style={{ color: u.color }}>{u.name}</span>}</small></div>
            <span className="acts">{r.email && <a className="at-icon" href={`mailto:${r.email}`} title={r.email} aria-label={`Écrire à ${r.name}`}><IoMailOutline size={15} /></a>}{r.phone && <a className="at-icon" href={`tel:${r.phone}`} title={r.phone} aria-label={`Appeler ${r.name}`}><IoCallOutline size={15} /></a>}</span>
            <button className="at-icon" onClick={() => setEdit(r)} aria-label="Modifier"><IoCreateOutline size={15} /></button>
            <button className="at-icon danger" onClick={async () => (await labConfirm("Supprimer ce contact ?")) && at.removeRecord("contacts", r.id)} aria-label="Supprimer"><IoTrashOutline size={15} /></button>
          </div>); })}
      </div>
    </div>
  );
}

// 25 déc. (Brichel : pas deux endroits pour la même chose) : les tâches se lisent en liste ou en tableau, un objectif porte ses étapes ;
// les rendez-vous sont dans Publier › Planning, le budget dans C.S.C › Mes chiffres
const ONGLETS = [["today", "Aujourd'hui"], ["list", "Mes tâches"], ["roadmap", "Objectifs"], ["contacts", "Contacts"]];
const VUES = [["list", "Liste"], ["board", "Tableau"]];
export default function CockpitView(props) {
  const at = props.at;
  const [tab, setTab] = useState("today"); const [edit, setEdit] = useState(null); const [modeles, setModeles] = useState(false);
  const taches = tab === "list" || tab === "board"; const aller = (k) => { setModeles(false); setTab(k); };
  return (
    <section className="at-view" data-testid="atelier-cockpit">
      <header className="at-head ck-head"><div><h1>Cockpit</h1></div></header>
      <nav className="ck-nav" aria-label="Le Cockpit">{ONGLETS.map(([k, l]) => { const la = k === "list" ? taches : tab === k; return <button key={k} className={la ? "on" : ""} aria-current={la ? "page" : undefined} onClick={() => aller(k)} data-testid={`cockpit-tab-${k}`}>{l}</button>; })}</nav>
      {taches && <nav className="ck-vues" aria-label="Tes tâches">{VUES.map(([k, l]) => <button key={k} className={tab === k && !modeles ? "on" : ""} aria-pressed={tab === k && !modeles} onClick={() => aller(k)} data-testid={`cockpit-vue-${k}`}>{l}</button>)}<button className={modeles ? "on" : ""} aria-pressed={modeles} onClick={() => setModeles((x) => !x)} data-testid="cockpit-modeles">Partir d'un modèle</button></nav>}
      {taches && modeles ? <CockpitTemplates at={at} /> : <>
        {taches && <TodayStrip at={at} onEdit={setEdit} />}
        {tab === "today" && <CockpitToday {...props} setTab={(k) => { if (k === "templates") { setTab("list"); setModeles(true); } else aller(k); }} />}
        {tab === "board" && <CockpitBoard at={at} onEdit={setEdit} />}
        {tab === "list" && <CockpitList at={at} onEdit={setEdit} />}
        {tab === "roadmap" && <RoadmapView at={at} />}
        {tab === "contacts" && <Contacts at={at} />}
      </>}
      {edit && <TaskEditor at={at} t={edit} onClose={() => setEdit(null)} />}
    </section>
  );
}
