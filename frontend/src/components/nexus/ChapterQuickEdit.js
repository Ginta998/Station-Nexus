import { useEffect, useState } from "react";
import { toast } from "sonner";
import { raison } from "@/lib/raison";
import { getCreationFull, updateCreation } from "@/lib/api";
import PageWriter from "@/components/PageWriter";
import EpisodeFiche from "@/components/nexus/EpisodeFiche";
import { naturePasDite } from "@/lib/oeuvreManuscrit";
import { useQueryClient } from "@tanstack/react-query";
import { refleterDansManuscrit } from "@/lib/refleterManuscrit";

/*
  Modifier un chapitre (ou un épisode) sans quitter le monde : depuis la lecture (bouton « Modifier »)
  ou depuis la liste des chapitres (crayon, « + Nouveau chapitre »). On charge la création complète,
  on change seulement ce chapitre, on enregistre tout le reste tel quel.
  index = null : nouveau chapitre ajouté à la fin.
*/
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const toHtml = (u) => (u?.rich ? u.content || "" : String(u?.content || "").split(/\n{2,}/).filter((p) => p.trim()).map((p) => `<p>${esc(p).replace(/\n/g, "<br/>")}</p>`).join(""));

export default function ChapterQuickEdit({ creationId, unitKey = "chapters", index, onClose, onSaved }) {
  const word = unitKey === "episodes" ? "Épisode" : "Chapitre";
  const [full, setFull] = useState(null);
  const [title, setTitle] = useState("");
  const [html, setHtml] = useState("");
  const [saving, setSaving] = useState(false);
  const isNew = index == null;
  const qc = useQueryClient();

  useEffect(() => {
    let on = true;
    getCreationFull(creationId).then((c) => {
      if (!on) return;
      setFull(c);
      const u = isNew ? null : (c[unitKey] || [])[index];
      setTitle(u?.title || ""); setHtml(toHtml(u));
    }).catch(() => { toast.error("Impossible de charger la création"); onClose(); });
    return () => { on = false; };
  }, [creationId, unitKey, index]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    if (!full || saving) return;
    setSaving(true);
    try {
      const units = [...(full[unitKey] || [])];
      const base = isNew ? { title: "", content: "", description: "", image: "", rich: true, has_music: false } : units[index];
      const unit = { ...base, title: title.trim(), content: html, rich: true };
      if (isNew) units.push(unit); else units[index] = unit;
      const saved = await updateCreation(creationId, { ...full, [unitKey]: units }, true);
      // le Manuscrit suit la correction (un chapitre relié, d'une seule scène)
      let ms = "aucun"; if (!isNew && unitKey === "chapters") { try { ms = await refleterDansManuscrit(creationId, (saved?.[unitKey] || units)[index], html); qc.invalidateQueries({ queryKey: ["atelier"] }); } catch (_) { /* le Manuscrit pourra reprendre la version en ligne */ } }
      toast.success(isNew ? `${word} ajouté` : ms === "ok" ? `${word} enregistré, et le Manuscrit suit` : ms === "plusieurs" ? `${word} enregistré. Le Manuscrit a plusieurs scènes ici : il te propose la correction à la reprise` : `${word} enregistré`);
      onSaved?.(isNew ? units.length - 1 : index);
      onClose();
    } catch (e) { toast.error("Enregistrement impossible : " + raison(e)); }
    setSaving(false);
  };

  // une série vidéo : une petite fiche (lien, titre, résumé, vignette, sortie), pas une page d'écriture
  const saveEp = async (v) => {
    if (!full || saving) return; setSaving(true);
    try { const units = [...(full.episodes || [])]; const base = isNew ? { content: "", rich: false, has_music: false } : units[index];
      const unit = { ...base, ...v }; if (isNew) units.push(unit); else units[index] = unit;
      await updateCreation(creationId, { ...full, episodes: units, serie_video: true }, true);
      toast.success(isNew ? "Épisode ajouté" : "Épisode enregistré"); onSaved?.(isNew ? units.length - 1 : index); onClose();
    } catch (e) { toast.error("Enregistrement impossible : " + raison(e)); }
    setSaving(false);
  };
  if (!full) return null;
  if (unitKey === "episodes" && !naturePasDite(full)) return <EpisodeFiche creationId={creationId} acc={full.accent} serie={full.title} numero={isNew ? (full.episodes || []).length + 1 : index + 1} ep={isNew ? null : (full.episodes || [])[index]} nouveau={isNew} onClose={onClose} onSave={saveEp} saving={saving}
    onDelete={isNew ? null : async () => { try { await deleteUnit(creationId, "episodes", index); toast.success("Épisode supprimé"); onSaved?.(null); onClose(); } catch (_) { toast.error("Suppression impossible"); } }} />;
  return (
    <PageWriter kicker={`${full.title} · ${isNew ? `Nouveau ${word.toLowerCase()}` : `${word} ${index + 1}`}`}
      title={title} onTitle={setTitle} html={html} onHtml={setHtml}
      image={!isNew ? (full[unitKey] || [])[index]?.image : null}
      creationId={creationId} onClose={onClose} onSave={save} saving={saving} saveLabel="Enregistrer"
      note="« Retour » abandonne les changements ; « Enregistrer » les publie tout de suite." />
  );
}

// Supprimer un chapitre : même principe (la création complète, moins ce chapitre)
export async function deleteUnit(creationId, unitKey, index) {
  const c = await getCreationFull(creationId);
  const units = (c[unitKey] || []).filter((_, i) => i !== index);
  await updateCreation(creationId, { ...c, [unitKey]: units }, true);
}
