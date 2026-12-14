import { getCreationFull, updateCreation } from "@/lib/api";
import { publishChapter, hashOf } from "@/lib/publish";
import { msChapters } from "@/components/atelier/Manuscrit";

// Publier, programmer, mettre à jour ou dépublier un chapitre du Manuscrit, en un geste, depuis la liste des chapitres.
// Le chapitre part tel qu'il est dans le Manuscrit (même texte que la fenêtre « Publier ») ; l'état est noté sur le chapitre.

const scenesDe = (items) => new Map((items || []).filter((i) => i.kind === "scene").map((i) => [i.id, i]));
export const chapitresDuManuscrit = (ms, items) => (ms ? msChapters(ms, scenesDe(items)) : []);

// l'état d'un chapitre : brouillon, en ligne, programmé ; modifié dans le Manuscrit depuis ; corrigé dans le livre
export function etatChapitre({ ch, it }, creation = null) {
  const p = ch.node.published;
  if (!p) return { k: "brouillon", l: "Brouillon" };
  if ((creation?.chapters || []).find((u) => u.id === p.chapter_id)?.masque) return { k: "masque", l: "Masqué", masque: true, change: !!p.local_hash && hashOf(it.content || "") !== p.local_hash, corrige: p.corrige_en_ligne || null };
  const prog = p.release_at && new Date(p.release_at) > new Date();
  return { k: prog ? "prog" : "ok", l: prog ? "Programmé" : "En ligne", date: prog ? p.release_at : "", change: !!p.local_hash && hashOf(it.content || "") !== p.local_hash, corrige: p.corrige_en_ligne || null };
}

const noter = async (at, ms, nodeId, published, extra = null) => {
  const M = ms.fields.manuscrit;
  const plan = (M.plan || []).map((n) => (n.id === nodeId ? { ...n, published } : n));
  return at.saveItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...M, plan, ...(extra || {}) } } });
};

// publier maintenant (release_at vide) ou à une date ; rating : la classification, demandée une seule fois par œuvre
export async function publierChapitre(at, ms, { ch, it }, { creation_id, release_at = "", rating = null }) {
  const p = ch.node.published;
  const extra = rating?.rating ? { rating: rating.rating, rating_topics: rating.rating === "tp" ? [] : rating.topics || [], rating_blur: rating.rating === "18" && !!rating.blur } : null;
  const np = await publishChapter(it, { creation_id, mode: p?.chapter_id ? "replace" : "new", chapter_id: p?.chapter_id || "", title: ch.node.title || it.title, unit: "chapters", release_at, extra });
  await noter(at, ms, ch.node.id, np, { creation_id, ...(rating?.rating ? { rating: rating.rating, ratingTopics: rating.topics || [], ratingBlur: !!rating.blur } : {}) });
  return np;
}

// dépublier : le chapitre quitte la Station (son texte reste dans le Manuscrit) ; les numéros des suivants se recalent
export async function depublierChapitre(at, ms, { ch }) {
  const p = ch.node.published; if (!p) return;
  const full = await getCreationFull(p.creation_id);
  const units = full.chapters || []; const idx = units.findIndex((u) => u.id === p.chapter_id);
  if (idx >= 0) await updateCreation(p.creation_id, { ...full, chapters: units.filter((_, i) => i !== idx) }, true);
  const M = ms.fields.manuscrit;
  const plan = (M.plan || []).map((n) => {
    if (n.id === ch.node.id) { const { published, ...rest } = n; return rest; } // eslint-disable-line no-unused-vars
    if (n.type === "chapter" && n.published && idx >= 0 && (n.published.index ?? 0) > idx) return { ...n, published: { ...n.published, index: n.published.index - 1 } };
    return n;
  });
  return at.saveItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...M, plan } } });
}

// la correction faite dans le livre est reprise (ou laissée) : on ne la propose plus
export async function oublierCorrection(at, ms, nodeId) {
  const M = ms.fields.manuscrit;
  const plan = (M.plan || []).map((n) => { if (n.id !== nodeId || !n.published?.corrige_en_ligne) return n; const { corrige_en_ligne, ...p } = n.published; return { ...n, published: p }; }); // eslint-disable-line no-unused-vars
  return at.saveItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...M, plan } } });
}

// masquer : le chapitre quitte la vue du public, sans rien supprimer (image, musique, commentaires) ; réafficher d'un geste
export async function masquerChapitre(creation_id, chapter_id, masque, unit = "chapters") {
  const full = await getCreationFull(creation_id);
  const units = (full[unit] || []).map((u) => (u.id === chapter_id ? { ...u, masque: !!masque } : u));
  return updateCreation(creation_id, { ...full, [unit]: units }, true);
}
