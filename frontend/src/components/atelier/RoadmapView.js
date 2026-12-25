import { useMemo, useState } from "react";
import { IoAdd, IoCheckmark, IoCreateOutline, IoTrashOutline, IoEllipseOutline, IoCheckmarkCircle } from "react-icons/io5";
import { toast } from "sonner";
import { todayStr } from "@/lib/atelier";
import { labConfirm } from "@/components/atelier/LabDialog";

const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toLocaleDateString("sv-SE"); };
const daysBetween = (a, b) => Math.max(0, Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000));
const fdate = (d) => (d ? new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "—");

// Un objectif, et les étapes qui y mènent : avec une date, elles se répartissent d'aujourd'hui jusqu'à elle.
function Neuf({ at, onDone }) {
  const [title, setTitle] = useState(""); const [deadline, setDeadline] = useState(""); const [uni, setUni] = useState(""); const [steps, setSteps] = useState(""); const [busy, setBusy] = useState(false);
  const gen = async () => {
    const list = steps.split("\n").map((s) => s.trim()).filter(Boolean);
    if (!title.trim()) return toast.error("Écris ton objectif");
    setBusy(true);
    try {
      const start = todayStr(); const span = deadline ? Math.max(list.length, daysBetween(start, deadline)) : 0;
      const but = await at.saveRecord("goals", { road: true, kind: "phase", title: title.trim(), start, due: deadline, universe_id: uni, status: "active" });
      for (let i = 0; i < list.length; i++) await at.saveRecord("goals", { road: true, kind: "milestone", title: list[i], due: !deadline ? "" : i === list.length - 1 ? deadline : addDays(start, Math.round(span * (i + 1) / list.length)), phase: but.id, universe_id: uni, status: "active" });
      toast.success("Objectif posé"); onDone();
    } catch { toast.error("L'objectif n'a pas pu être enregistré. Réessaie."); setBusy(false); }
  };
  return (
    <div className="at-panel rm-retro" data-testid="roadmap-retro">
      <div className="at-form grid">
        <label className="wide">Où veux-tu arriver ?<input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sortir mon premier album" data-testid="roadmap-retro-title" /></label>
        <label>Pour quand ?<input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} data-testid="roadmap-retro-deadline" /></label>
        <label>Univers<select value={uni} onChange={(e) => setUni(e.target.value)}><option value="">—</option>{at.universes.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
      </div>
      <label className="rm-steps">Les étapes, une par ligne
        <textarea rows={5} value={steps} onChange={(e) => setSteps(e.target.value)} placeholder={"Écrire\nEnregistrer\nMixer"} data-testid="roadmap-retro-steps" />
      </label>
      {deadline && <p className="rm-hint">Les étapes se placent toutes seules entre aujourd'hui et cette date.</p>}
      <div className="at-inline"><button className="at-btn" disabled={busy} onClick={gen} data-testid="roadmap-retro-gen"><IoCheckmark size={15} /> Poser l'objectif</button><button className="at-btn ghost" onClick={onDone}>Annuler</button></div>
    </div>
  );
}

// Formulaire court d'un jalon ou d'une phase
function NodeForm({ at, rec, onDone }) {
  const [v, setV] = useState(rec);
  const isPhase = v.kind !== "milestone";
  const save = async () => {
    if (!String(v.title || "").trim()) return toast.error("Donne un titre");
    await at.saveRecord("goals", { ...v, title: v.title.trim() });
    toast.success("Enregistré"); onDone();
  };
  return (
    <div className="at-panel at-recform" data-testid="roadmap-form">
      <div className="at-form grid">
        <label className="wide">{isPhase ? "Objectif" : "Étape"}<input autoFocus value={v.title || ""} onChange={(e) => setV({ ...v, title: e.target.value })} data-testid="roadmap-form-title" /></label>
        <label>Pour quand ?<input type="date" value={v.due || ""} onChange={(e) => setV({ ...v, due: e.target.value })} data-testid="roadmap-form-due" /></label>
        <label>Univers<select value={v.universe_id || ""} onChange={(e) => setV({ ...v, universe_id: e.target.value })}><option value="">—</option>{at.universes.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
        <label className="wide">Notes<textarea rows={2} value={v.notes || ""} onChange={(e) => setV({ ...v, notes: e.target.value })} /></label>
      </div>
      <div className="at-inline"><button className="at-btn" onClick={save}><IoCheckmark size={15} /> Enregistrer</button><button className="at-btn ghost" onClick={onDone}>Annuler</button></div>
    </div>
  );
}

// Les objectifs, chacun avec ses étapes
export default function RoadmapView({ at }) {
  const [retro, setRetro] = useState(false);
  const [edit, setEdit] = useState(null); // {rk fields} en cours d'édition/création
  const today = todayStr();
  const records = at.records || [];
  const phases = useMemo(() => records.filter((r) => r.rk === "goals" && r.kind !== "milestone").sort((a, b) => (a.status === "done") - (b.status === "done") || (a.due || "9").localeCompare(b.due || "9")), [records]);
  const milestones = useMemo(() => records.filter((r) => r.rk === "goals" && r.kind === "milestone"), [records]);
  const forPhase = (pid) => milestones.filter((m) => m.phase === pid).sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
  const loose = milestones.filter((m) => !m.phase || !phases.some((p) => p.id === m.phase)).sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
  const uni = (id) => at.universes.find((u) => u.id === id);

  const toggle = (m) => at.saveRecord("goals", { ...m, status: m.status === "done" ? "active" : "done" });
  const del = async (m) => (await labConfirm(`Supprimer « ${m.title} » ?`)) && at.removeRecord("goals", m.id);
  const delPhase = async (p) => { if (!(await labConfirm(`Supprimer l'objectif « ${p.title} » et ses étapes ?`))) return; forPhase(p.id).forEach((m) => at.removeRecord("goals", m.id)); at.removeRecord("goals", p.id); };

  const Node = ({ m }) => {
    const u = uni(m.universe_id);
    const done = m.status === "done";
    const late = !done && m.due && m.due < today;
    return (
      <div className={"rm-node" + (done ? " done" : "") + (late ? " late" : "")} data-testid={`roadmap-node-${m.id}`}>
        <button className="rm-dot" onClick={() => toggle(m)} title={done ? "Marquer à faire" : "Marquer atteint"}>{done ? <IoCheckmarkCircle size={22} /> : <IoEllipseOutline size={22} />}</button>
        <div className="rm-body">
          <div className="rm-when mono">{m.due ? fdate(m.due) : ""}{late && <span className="rm-late">À reprendre</span>}</div>
          <b>{m.title}</b>
          {(u || m.notes) && <small>{u && <span style={{ color: u.color }}>{u.name}</span>}{u && m.notes ? " · " : ""}{m.notes}</small>}
        </div>
        <div className="rm-acts">
          <button className="at-icon" onClick={() => setEdit(m)} aria-label="Modifier"><IoCreateOutline size={15} /></button>
          <button className="at-icon danger" onClick={() => del(m)} aria-label="Supprimer"><IoTrashOutline size={15} /></button>
        </div>
      </div>
    );
  };

  return (
    <div className="at-view" data-testid="roadmap">
      {!retro && !edit && <div className="at-newbar rm-bar"><button className="at-btn" onClick={() => setRetro(true)} data-testid="objectif-neuf"><IoAdd size={16} /> Objectif</button></div>}

      {retro && <Neuf at={at} onDone={() => setRetro(false)} />}
      {edit && <NodeForm at={at} rec={edit} onDone={() => setEdit(null)} />}

      {phases.length === 0 && loose.length === 0 && !retro && (
        <p className="at-empty big">Où veux-tu arriver ? Écris un objectif, puis les étapes qui y mènent.</p>
      )}

      {phases.map((p) => {
        const ms = forPhase(p.id); const done = ms.filter((m) => m.status === "done").length;
        const u = uni(p.universe_id); const fini = p.status === "done"; const pct = fini ? 100 : ms.length ? Math.round(done / ms.length * 100) : Math.min(100, Number(p.progress) || 0);
        const col = p.color || u?.color || "var(--brand)";
        return (
          <section key={p.id} className="rm-phase" style={{ "--u": col }} data-testid={`roadmap-phase-${p.id}`}>
            <header className="rm-phase-h">
              <div className="rm-phase-t">
                <h2>{p.title}</h2>
                <small>{fini ? "Atteint" : p.status === "pause" ? "En pause" : p.due ? `Pour le ${fdate(p.due)}` : "Sans date"}{u ? `, ${u.name}` : ""}{ms.length ? `, ${done} étape${done > 1 ? "s" : ""} sur ${ms.length}` : ""}</small>{p.notes && <p className="rm-note">{p.notes}</p>}
              </div>
              <div className="rm-phase-acts">
                <button className="at-icon" onClick={() => at.saveRecord("goals", { ...p, status: fini ? "active" : "done" })} aria-pressed={fini} aria-label={fini ? "Remettre en cours" : "Objectif atteint"} title={fini ? "Remettre en cours" : "Objectif atteint"} data-testid={`objectif-fait-${p.id}`}>{fini ? <IoCheckmarkCircle size={18} /> : <IoCheckmark size={17} />}</button>
                <button className="at-icon" onClick={() => setEdit({ road: true, kind: "milestone", phase: p.id, universe_id: p.universe_id || "", due: p.due || "", status: "active" })} title="Ajouter une étape" aria-label="Ajouter une étape"><IoAdd size={16} /></button>
                <button className="at-icon" onClick={() => setEdit(p)} title="Modifier l'objectif" aria-label="Modifier l'objectif"><IoCreateOutline size={15} /></button>
                <button className="at-icon danger" onClick={() => delPhase(p)} title="Supprimer l'objectif" aria-label="Supprimer l'objectif"><IoTrashOutline size={15} /></button>
              </div>
            </header>
            <div className="rm-prog"><span style={{ width: pct + "%" }} /></div>
            <div className="rm-track">
              {ms.map((m) => <Node key={m.id} m={m} />)}
            </div>
          </section>
        );
      })}

      {loose.length > 0 && (
        <section className="rm-phase" style={{ "--u": "var(--warm)" }}>
          <header className="rm-phase-h"><div className="rm-phase-t"><h2>Étapes sans objectif</h2></div></header>
          <div className="rm-track">{loose.map((m) => <Node key={m.id} m={m} />)}</div>
        </section>
      )}
    </div>
  );
}
