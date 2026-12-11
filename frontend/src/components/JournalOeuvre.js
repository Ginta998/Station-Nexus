import { useQuery } from "@tanstack/react-query";
import { IoAdd } from "react-icons/io5";
import { listJournal } from "@/lib/api";

// Le journal de bord de l'œuvre : il devient le making of de sa fiche
export function JournalOeuvre({ c, nav }) {
  const { data: l = [] } = useQuery({ queryKey: ["journal", "oeuvre", c.id], queryFn: () => listJournal({ creation_id: c.id, limit: 200 }) });
  const mine = l.filter((j) => j.creation_id === c.id);
  return (
    <div className="rl-jr" data-testid="editor-journal">
      <p className="rl-sub"><b>En parallèle</b><span>Le journal de bord de cette œuvre devient le making of de sa fiche. Les livrets s'y rangeront aussi.</span></p>
      <button type="button" className="rl-btn go" onClick={() => nav?.(`/journal/nouveau?creation=${c.id}`)}><IoAdd /> Une entrée</button>
      {mine.length ? <ol className="rl-jr-l">{mine.map((j) => <li key={j.id}><small>{(j.date || "").split("-").reverse().join(".")}</small><b>{j.title}</b><button type="button" className="rl-btn ghost" onClick={() => nav?.(`/journal/${j.id}/modifier`)}>Modifier</button></li>)}</ol> : <p className="rl-hint">Rien pour l'instant.</p>}
    </div>
  );
}
