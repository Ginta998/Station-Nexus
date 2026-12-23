import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IoHome, IoArrowBack, IoCreateOutline, IoTrashOutline, IoRadioOutline } from "react-icons/io5";
import { toast } from "sonner";
import { getJournalEntry, listJournal, listJournalCategories, listCreations, deleteJournalEntry, mediaUrl } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import MobileMenu from "@/components/MobileMenu";
import Article from "@/components/journal/Article";
import ArtefactLecteur from "@/components/journal/ArtefactLecteur";
import { ARTEFACT_DE } from "@/lib/journalSortes";
import TapePlayer from "@/components/journal/TapePlayer";

export default function JournalEntry() {
  const { id } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { sfx, isAdmin } = useApp();
  const [reading, setReading] = useState(false);
  const { data: e, isError } = useQuery({ queryKey: ["journal-entry", id], queryFn: () => getJournalEntry(id) });
  const { data: all = [] } = useQuery({ queryKey: ["journal", isAdmin], queryFn: () => listJournal() });
  const { data: cats = [] } = useQuery({ queryKey: ["journal-cats"], queryFn: listJournalCategories });
  const { data: creations = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() });
  const cat = cats.find((c) => c.id === e?.category_id);
  const crea = creations.find((c) => c.id === e?.creation_id);
  const { prev, next } = useMemo(() => { const i = all.findIndex((x) => x.id === id); return { prev: all[i + 1], next: i > 0 ? all[i - 1] : null }; }, [all, id]);

  const A = ARTEFACT_DE[e?.format];
  const del = async () => {
    if (!window.confirm("Supprimer cette entrée du journal ?")) return;
    await deleteJournalEntry(id); qc.invalidateQueries({ queryKey: ["journal"] }); toast.success("Entrée supprimée"); nav("/journal");
  };

  if (isError) return <div className="min-h-screen grid place-items-center jr-page"><p className="jr-empty">Cette page du journal est introuvable.</p></div>;
  if (!e) return <div className="min-h-screen jr-page" />;

  return (
    <div className="relative min-h-screen w-full jr-page" data-testid="journal-entry-page">
        <div className="jr-hero-top jr-dessus max-w-6xl mx-auto px-5 md:px-10">
          <button data-testid="journal-entry-back" onClick={() => { sfx("back"); nav("/journal"); }} className="jr-btn" aria-label="Retour au journal"><IoArrowBack /></button>
          <button data-testid="journal-entry-home" onClick={() => { sfx("nav"); nav("/"); }} className="jr-btn" aria-label="Accueil"><IoHome /></button>
          <div className="flex items-center gap-2">
            {isAdmin && <button data-testid="journal-entry-edit" onClick={() => nav(`/journal/${id}/modifier`)} className="jr-btn"><IoCreateOutline /> Modifier</button>}
            {isAdmin && <button data-testid="journal-entry-delete" onClick={del} className="jr-btn" aria-label="Supprimer"><IoTrashOutline /></button>}
            <MobileMenu />
          </div>
        </div>
      <Article e={e} cat={cat} crea={crea} onCrea={() => window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: crea.id } }))}
        avant={e.format === "cassette" ? <button className="jr-read" onClick={() => { sfx("select"); setReading(true); }} data-testid="journal-entry-listen"><IoRadioOutline /> Écouter la cassette</button>
          : A && e.doc ? <button className={"jr-ouvrir " + e.format} onClick={() => { sfx("select"); setReading(true); }} data-testid="journal-entry-read"><i style={e.cover ? { backgroundImage: `url(${mediaUrl(e.cover)})` } : undefined} /><span><b>{A.lire}</b><small>{(e.doc.pages || e.doc.slides || []).length} pages</small></span></button> : null}
        apres={<nav className="jr-pn">
          {prev ? <button onClick={() => nav(`/journal/${prev.id}`)} data-testid="journal-prev"><small className="mono">← ENTRÉE PRÉCÉDENTE</small>{prev.title}</button> : <span />}
          {next ? <button className="r" onClick={() => nav(`/journal/${next.id}`)} data-testid="journal-next"><small className="mono">ENTRÉE SUIVANTE →</small>{next.title}</button> : <span />}
        </nav>} />
      {e.format === "cassette" && reading && <TapePlayer entry={e} onClose={() => setReading(false)} />}
      {A && e.doc && reading && <ArtefactLecteur format={e.format} doc={e.doc} onClose={() => setReading(false)} />}
    </div>
  );
}
