import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoClose, IoCheckmark } from "react-icons/io5";
import { listCreations, getCreation, updateCreation, posterUrl } from "@/lib/api";
import "@/components/nexus/blocs.css";

// Créer ou modifier un univers depuis l'accueil (admin) : un nom, et les créations qu'on y range.
// Un univers n'existe que par le champ « Univers » de ses créations : on écrit ce champ, création par création.
// Ouvert par window.dispatchEvent(new CustomEvent("nx-univers-edit", { detail: { name, ids } })).
export const editUnivers = (detail = {}) => window.dispatchEvent(new CustomEvent("nx-univers-edit", { detail }));

export default function UniversHost() {
  const [cur, setCur] = useState(null);
  useEffect(() => {
    const on = async (e) => {
      try { const all = await listCreations(); setCur({ all, name: e.detail?.name || "", ids: e.detail?.ids || [] }); }
      catch (_) { toast.error("Impossible de charger les créations"); }
    };
    window.addEventListener("nx-univers-edit", on); return () => window.removeEventListener("nx-univers-edit", on);
  }, []);
  if (!cur) return null;
  return <UniversDialog {...cur} onClose={() => setCur(null)} />;
}

function UniversDialog({ all, name: start, ids, onClose }) {
  const qc = useQueryClient();
  const names = useMemo(() => [...new Set(all.map((c) => (c.univers || "").trim()).filter(Boolean))].sort(), [all]);
  // ouvert depuis une création déjà rangée : on part de son univers (et de toutes ses créations)
  const first = (start || (ids.length === 1 ? (all.find((c) => c.id === ids[0])?.univers || "") : "")).trim();
  const [name, setName] = useState(first);
  const inUniv = (n) => new Set(all.filter((c) => n && (c.univers || "").trim() === n).map((c) => c.id));
  const [sel, setSel] = useState(() => new Set([...inUniv(first), ...ids]));
  const [busy, setBusy] = useState(false);
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [onClose]);
  // choisir un univers existant coche ses créations
  const pickName = (n) => { setName(n); setSel(new Set([...inUniv(n), ...ids])); };
  const tog = (id) => setSel((s) => { const x = new Set(s); if (x.has(id)) x.delete(id); else x.add(id); return x; });
  const n = name.trim();
  const save = async () => {
    if (!n) { toast.error("Donne un nom à l'univers"); return; }
    const old = first;
    // à ranger : cochées et pas déjà dans cet univers ; à retirer : qui étaient dans l'univers (ancien ou nouveau nom) et décochées
    const todo = all.filter((c) => { const u = (c.univers || "").trim(); return sel.has(c.id) ? u !== n : (u === n || (old && u === old)); });
    if (!todo.length) { onClose(); return; }
    setBusy(true);
    try {
      for (const c of todo) { const it = await getCreation(c.id); await updateCreation(it.id, { ...it, univers: sel.has(c.id) ? n : "" }); }
      toast.success(`Univers « ${n} » enregistré`); qc.invalidateQueries(); onClose();
    } catch (_) { toast.error("Une création n'a pas pu être rangée"); setBusy(false); }
  };
  return createPortal(
    <div className="uve-wrap" onClick={onClose}>
      <div className="uve" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Univers" data-testid="univers-edit">
        <header><div><small className="mono">UNIVERS · 世界</small><h3>{first ? "Modifier l'univers" : "Nouvel univers"}</h3></div><button onClick={onClose} aria-label="Fermer"><IoClose size={18} /></button></header>
        <label className="uve-f"><span className="mono">NOM</span>
          <input value={name} onChange={(e) => setName(e.target.value)} list="uve-names" placeholder="Les Fonctionnaires de la Mort" autoFocus data-testid="univers-edit-name" />
          <datalist id="uve-names">{names.map((x) => <option key={x} value={x} />)}</datalist>
        </label>
        {names.length > 0 && <div className="uve-chips">{names.map((x) => <button type="button" key={x} className={x === n ? "on" : ""} onClick={() => pickName(x)}>{x}</button>)}</div>}
        <p className="mono uve-l">LES CRÉATIONS DE CET UNIVERS · {sel.size}</p>
        <div className="uve-list">
          {all.map((c) => { const on = sel.has(c.id); const u = (c.univers || "").trim(); return (
            <button type="button" key={c.id} className={"uve-it" + (on ? " on" : "")} onClick={() => tog(c.id)} data-testid={`univers-edit-${c.id}`}>
              <span className="cv" style={c.has_poster ? { backgroundImage: `url("${posterUrl(c.id, c.updated_at, 160)}")` } : undefined} />
              <span className="tx"><b>{c.title || "Sans titre"}</b><small>{u && u !== n ? `Aujourd'hui dans « ${u} »` : u === n && n ? "Déjà dans cet univers" : "Dans aucun univers"}</small></span>
              <i className="ck">{on && <IoCheckmark size={14} />}</i>
            </button>); })}
        </div>
        <footer><span>Une création n'est que dans un univers : la cocher la retire de son univers actuel.</span>
          <button className="uve-ghost" onClick={onClose}>Annuler</button>
          <button className="uve-main" onClick={save} disabled={busy || !n} data-testid="univers-edit-save">{busy ? "Rangement…" : "Enregistrer"}</button></footer>
      </div>
    </div>, document.body);
}
