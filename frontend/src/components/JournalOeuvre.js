import { lazy, Suspense, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IoNewspaperOutline, IoMicOutline, IoImagesOutline, IoBookOutline, IoCreateOutline } from "react-icons/io5";
import { listJournal } from "@/lib/api";
import { useCouche } from "@/lib/couches";

const JournalEditor = lazy(() => import("@/pages/JournalEditor"));
const ICONE = { cassette: IoMicOutline, galerie: IoImagesOutline, article: IoNewspaperOutline };
const sorteDe = (j) => (j.format === "cassette" ? "cassette" : (j.blocks || [])[0]?.type === "gallery" ? "galerie" : "article");
const NOUV = [["article", "Un article", IoNewspaperOutline], ["cassette", "Une cassette", IoMicOutline], ["galerie", "Une galerie", IoImagesOutline], ["livret", "Un livret", IoBookOutline, true]];

// Le journal de bord de l'œuvre : il devient le making of de sa fiche.
// Une entrée s'écrit ici, par-dessus : « Retour » ou « Enregistrer » ramènent exactement ici (on ne quitte pas l'œuvre).
export function JournalOeuvre({ c }) {
  const qc = useQueryClient();
  const { data: l = [] } = useQuery({ queryKey: ["journal", "oeuvre", c.id], queryFn: () => listJournal({ creation_id: c.id, limit: 200 }) });
  const mine = l.filter((j) => j.creation_id === c.id);
  const [ed, setEd] = useState(null); // { id } ou { sorte }
  const fin = () => { setEd(null); qc.invalidateQueries({ queryKey: ["journal"] }); };
  useCouche(!!ed, () => fin()); // le geste retour referme l'entrée, pas l'œuvre
  return (
    <div className="rl-jr" data-testid="editor-journal">
      <p className="rl-sub"><b>En parallèle</b><span>Le journal de bord de cette œuvre devient le making of de sa fiche.</span></p>
      <p className="rl-lbl">AJOUTER</p>
      <div className="rl-jr-nouv">{NOUV.map(([k, t, I, off]) => <button type="button" key={k} disabled={off} onClick={() => setEd({ sorte: k })} data-testid={`jr-nouv-${k}`}><I size={22} /><b>{t}</b>{off && <small>Bientôt</small>}</button>)}</div>
      <p className="rl-lbl" style={{ marginTop: 18 }}>{mine.length ? `${mine.length} ENTRÉE${mine.length > 1 ? "S" : ""}` : "RIEN POUR L'INSTANT"}</p>
      {mine.length > 0 && <ol className="rl-jr-l">{mine.map((j) => { const I = ICONE[sorteDe(j)]; return (
        <li key={j.id}><button type="button" onClick={() => setEd({ id: j.id })}><I size={20} /><span><b>{j.title}</b><small>{(j.date || "").split("-").reverse().join(".")} · {sorteDe(j)}{j.published ? "" : " · brouillon"}</small></span><IoCreateOutline size={17} /></button></li>); })}</ol>}
      {ed && createPortal(<div className="jr-editlayer" data-testid="journal-edit-layer"><Suspense fallback={null}><JournalEditor id={ed.id || ""} creation={c.id} sorte={ed.sorte || ""} onDone={fin} /></Suspense></div>, document.body)}
    </div>
  );
}
