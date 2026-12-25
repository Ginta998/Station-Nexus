// Une œuvre écrite vit dans le Manuscrit : roman, feuilleton, scénario. Le Manuscrit est de base, il n'y a plus de doublon.
import { uid } from "@/lib/manuscrit";
import { getCreationFull, updateCreation, createCreation, listCategories } from "@/lib/api";
import { oeuvreFromCreation } from "@/components/atelier/StationLink";
import { linkFromChapter } from "@/lib/publish";
import { DEF_SCRIPT, DEF_SHEET } from "@/components/atelier/Manuscrit";
import { worldStyleOf } from "@/components/nexus/world";
import { fmtOfCreation } from "@/components/nexus/NexusHome";
// changer de rangement ne change pas ce que voient les visiteurs : l'ambiance et l'objet automatiques sont figés tels qu'ils étaient
export const figerApparence = (full) => ({ world_style: full.world_style || worldStyleOf(full), object_format: full.object_format || fmtOfCreation(full) });

// le manuscrit d'une création (relié par fields.manuscrit.creation_id)
export const manuscritDe = (items, cid) => (items || []).find((i) => i.kind === "document" && i.fields?.manuscrit && i.fields.manuscrit.creation_id === cid && !i.fields.manuscrit.vgroup) || (items || []).find((i) => i.kind === "document" && i.fields?.manuscrit?.creation_id === cid);

// créer le manuscrit d'une œuvre ; chapters : [{ title, content, published }] pour reprendre des chapitres déjà écrits
export async function creerManuscrit(at, { title, universe_id = null, kind = "livre", creation_id = "", chapters = null, jaq = null, unite = "" }) {
  const scr = kind === "scenario";
  const ms = await at.createItem({ kind: "document", title, universe_id, fields: { manuscrit: { v: 2, kind: scr ? "scenario" : "livre", ...(scr ? { script: { ...DEF_SCRIPT }, sheet: { ...DEF_SHEET } } : {}), plan: [], goal: 0, daily: scr ? 0 : 500, stats: {}, hue: Math.floor(Math.random() * 360), jaq: jaq || null, ...(unite ? { unite } : {}), look: "", paper: "", lines: "", creation_id } } });
  const plan = [];
  const list = chapters && chapters.length ? chapters : [{ title: scr ? title : unite === "épisode" ? "Épisode 1" : "Chapitre 1", content: scr ? '<p class="sh"><br></p>' : "<p></p>" }];
  for (const ch of list) {
    const node = { id: uid(), type: "chapter", title: ch.title || "Chapitre", ...(ch.published ? { published: ch.published } : {}) };
    plan.push(node);
    // la scène ne répète pas le titre du chapitre (il est déjà au-dessus)
    const st = scr ? "Scénario" : "Scène 1";
    const sc = await at.createItem({ kind: "scene", title: st, content: ch.content || "<p></p>", universe_id, fields: { ms: ms.id } });
    plan.push({ id: sc.id, type: "scene", title: st, status: ch.published ? "fini" : "idee" });
  }
  const fin = { ...ms, fields: { ...ms.fields, manuscrit: { ...ms.fields.manuscrit, plan } } };
  return (await at.saveItem(fin)) || fin;
}

// un manuscrit et sa page : elle naît en brouillon (toi seul la vois), déjà reliée des deux côtés. Rend l'identifiant de la page.
export async function donnerPage(at, ms) {
  const M = ms.fields.manuscrit; if (M.creation_id) return M.creation_id;
  const cats = await listCategories(); const scr = M.kind === "scenario"; const cat = (cats.find((x) => (scr ? /film|cin/i : /livre|roman/i).test(`${x.key} ${x.label || ""}`)) || cats[0] || { key: "livres" }).key;
  const n = await createCreation({ title: ms.title || "Sans titre", category: cat, launch_type: "chapters", unit_label: scr ? "Scénario" : "", univers: at.universes?.find((u) => u.id === ms.universe_id)?.name || "", brouillon: true, chapters: [], episodes: [], tracks: [], ...(M.rating ? { rating: M.rating, rating_topics: M.ratingTopics || [], rating_blur: !!M.ratingBlur } : {}) });
  await at.saveItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...M, creation_id: n.id } } }); await oeuvreFromCreation(at, n, ms.universe_id, true);
  window.dispatchEvent(new CustomEvent("nx-creations")); return n.id;
}

export { versManuscrit } from "@/lib/versAtelier";

// une œuvre écrite ? (des chapitres de texte ; un scénario se publie aussi en chapitre. Un simple extrait reste dans l'œuvre)
// Une œuvre en épisodes sans aucun lien vidéo : feuilleton écrit ou série vidéo pas encore remplie ? On ne devine pas, on demande
// une fois (réponse gardée : serie_video pour une série, ou le passage en « Texte » pour un feuilleton).
export const naturePasDite = (c) => !!c && c.launch_type === "episodes" && !c.serie_video && !(c.episodes || []).some((e) => String(e.url || "").trim());
export const estFeuilleton = naturePasDite; // (ancien nom)
export const estTexte = (c) => !!c && c.launch_type === "chapters" && !c.sens_lecture;
export const estSerieVideo = (c) => !!c && c.launch_type === "episodes" && !naturePasDite(c);
// un feuilleton écrit devient une œuvre en chapitres nommés « épisodes » : le même texte, la même liste, le Manuscrit peut le prendre
export const episodesEnChapitres = (full) => ({ ...full, ...figerApparence(full), launch_type: "chapters", unit_label: full.unit_label || "Épisodes",
  chapters: (full.episodes || []).map((e) => { const { url, ...r } = e; return { ...r, title: r.title || "", content: r.content || "", rich: r.rich ?? /<\/?(p|h\d|blockquote|br)/i.test(r.content || "") }; }), episodes: [] }); // eslint-disable-line no-unused-vars
// les chapitres déjà sur la Station deviennent le manuscrit. Rien n'est perdu : le texte garde sa mise en forme et ses images,
// chaque chapitre reste relié à celui qui est en ligne (« À jour »). Republier ne remplace que le texte : l'image, le résumé,
// la musique et la date du chapitre sur la Station ne bougent pas.
export async function manuscritDepuisStation(at, c, universe_id = null, { feuilleton = false } = {}) {
  let full = await getCreationFull(c.id);
  if (feuilleton && full.launch_type === "episodes") full = await updateCreation(c.id, episodesEnChapitres(full), true); // feuilleton écrit (choisi) : ses épisodes deviennent des chapitres
  const chs = full.launch_type === "chapters" ? (full.chapters || []).map((ch, i) => { const { html, link } = linkFromChapter(ch, c.id, i); return { title: ch.title || `Chapitre ${i + 1}`, content: html || "<p></p>", published: { ...link, release_at: ch.release_at || "" } }; }) : [];
  const scr = /sc[ée]nario/i.test(`${full.launch_label || ""} ${full.unit_label || ""}`);
  return creerManuscrit(at, { title: c.title, universe_id, kind: scr ? "scenario" : "livre", creation_id: c.id, chapters: chs.length ? chs : null, unite: /pisode/i.test(full.unit_label || "") ? "épisode" : "", jaq: !scr && full.jaquette && (!full.jaquette.format || ["livre", "codex"].includes(full.jaquette.format)) ? { ...full.jaquette } : null });
}


// l'inverse : un feuilleton redevient une série en épisodes (les chapitres gardent leur texte ; on ajoutera les liens)
export const chapitresEnEpisodes = (full) => ({ ...full, ...figerApparence(full), launch_type: "episodes", serie_video: true,
  episodes: (full.chapters || []).map((ch) => { const { planches, pages, has_music, locked, ...r } = ch; return { ...r, url: r.url || "", rich: !!r.rich }; }), chapters: [] }); // eslint-disable-line no-unused-vars
