import { lazy, Suspense, useState } from "react";
import { Attente } from "@/components/Reponse";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJournalEntry, listJournalCategories, listCreations } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { ArticleCalque } from "@/components/journal/Article";
import ArtefactLecteur from "@/components/journal/ArtefactLecteur";
import { ARTEFACT_DE } from "@/lib/journalSortes";
const TapePlayer = lazy(() => import("@/components/journal/TapePlayer")); // le magnéto, seulement pour une cassette
const JournalEditor = lazy(() => import("@/pages/JournalEditor")); // l'éditeur, seulement pour qui écrit

// Une entrée du journal s'ouvre directement, par-dessus la page d'où l'on vient (journal, accueil, fiche d'une création) :
// un article défile de haut en bas, une cassette joue dans le magnéto, un livret se feuillette, une présentation se projette.
// Fermer ramène exactement au même endroit. Pour l'admin, un bouton « Modifier » ouvre l'éditeur par-dessus, puis revient à la lecture.
export function JournalEditLayer({ id, onDone }) {
  return createPortal(<div className="jr-editlayer" data-testid="journal-edit-layer"><Suspense fallback={<Attente />}><JournalEditor id={id} onDone={onDone} /></Suspense></div>, document.body);
}
export default function JournalOverlay({ id, onClose, onEdit }) {
  const { isAdmin } = useApp(); const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const { data: e } = useQuery({ queryKey: ["journal-entry", id], queryFn: () => getJournalEntry(id), enabled: !!id });
  const { data: cats = [] } = useQuery({ queryKey: ["journal-cats"], queryFn: listJournalCategories });
  const { data: creations = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() });
  if (!id || !e) return null;
  if (editing) return <JournalEditLayer id={id} onDone={() => { setEditing(false); qc.invalidateQueries({ queryKey: ["journal-entry", id] }); qc.invalidateQueries({ queryKey: ["journal"] }); }} />;
  if (e.format === "cassette") return <Suspense fallback={<Attente />}><TapePlayer entry={e} onClose={onClose} /></Suspense>;
  const edit = onEdit || (isAdmin ? () => setEditing(true) : null);
  if (ARTEFACT_DE[e.format] && e.doc) return <ArtefactLecteur format={e.format} doc={e.doc} onClose={onClose} onEdit={edit ? () => edit() : undefined} />;
  return <ArticleCalque e={e} cat={cats.find((c) => c.id === e.category_id)} crea={creations.find((c) => c.id === e.creation_id)} onClose={onClose} onEdit={edit ? () => edit() : undefined} />;
}
