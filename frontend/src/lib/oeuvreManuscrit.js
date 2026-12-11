// Une œuvre écrite vit dans le Manuscrit : roman, feuilleton, scénario. Le Manuscrit est de base, il n'y a plus de doublon.
import { uid } from "@/lib/manuscrit";
import { getCreationFull } from "@/lib/api";
import { DEF_SCRIPT, DEF_SHEET } from "@/components/atelier/Manuscrit";

// le manuscrit d'une création (relié par fields.manuscrit.creation_id)
export const manuscritDe = (items, cid) => (items || []).find((i) => i.kind === "document" && i.fields?.manuscrit && i.fields.manuscrit.creation_id === cid && !i.fields.manuscrit.vgroup) || (items || []).find((i) => i.kind === "document" && i.fields?.manuscrit?.creation_id === cid);

// créer le manuscrit d'une œuvre ; chapters : [{ title, content, published }] pour reprendre des chapitres déjà écrits
export async function creerManuscrit(at, { title, universe_id = null, kind = "livre", creation_id = "", chapters = null }) {
  const scr = kind === "scenario";
  const ms = await at.createItem({ kind: "document", title, universe_id, fields: { manuscrit: { v: 2, kind: scr ? "scenario" : "livre", ...(scr ? { script: { ...DEF_SCRIPT }, sheet: { ...DEF_SHEET } } : {}), plan: [], goal: 0, daily: scr ? 0 : 500, stats: {}, hue: Math.floor(Math.random() * 360), jaq: null, look: "", paper: "", lines: "", creation_id } } });
  const plan = [];
  const list = chapters && chapters.length ? chapters : [{ title: scr ? title : "Chapitre 1", content: scr ? '<p class="sh"><br></p>' : "<p></p>" }];
  for (const ch of list) {
    const node = { id: uid(), type: "chapter", title: ch.title || "Chapitre", ...(ch.published ? { published: ch.published } : {}) };
    plan.push(node);
    const sc = await at.createItem({ kind: "scene", title: scr ? "Scénario" : ch.title || "Scène", content: ch.content || "<p></p>", universe_id, fields: { ms: ms.id } });
    plan.push({ id: sc.id, type: "scene", title: scr ? "Scénario" : ch.title || "Scène", status: ch.published ? "fini" : "idee" });
  }
  const fin = { ...ms, fields: { ...ms.fields, manuscrit: { ...ms.fields.manuscrit, plan } } };
  return (await at.saveItem(fin)) || fin;
}

export { versManuscrit } from "@/lib/versAtelier";

// une œuvre écrite ? (des chapitres de texte ; un scénario se publie aussi en chapitre. Un simple extrait reste dans l'œuvre)
export const estTexte = (c) => !!c && c.launch_type === "chapters" && !c.sens_lecture;
const enHtml = (ch) => ch.rich ? ch.content || "<p></p>" : String(ch.content || "").split(/\n{2,}/).filter((x) => x.trim()).map((p) => `<p>${p.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>`).join("") || "<p></p>";
// les chapitres déjà sur la Station deviennent le manuscrit (rien n'est perdu : ils restent en ligne, reliés)
export async function manuscritDepuisStation(at, c, universe_id = null) {
  const full = await getCreationFull(c.id);
  const chs = full.launch_type === "chapters" ? (full.chapters || []).map((ch, i) => ({ title: ch.title || `Chapitre ${i + 1}`, content: enHtml(ch),
    published: { target: "chapter", unit: "chapters", creation_id: c.id, chapter_id: ch.id || "", index: i, unit_word: "chapitre", title: ch.title || "", date: new Date().toISOString() } })) : [];
  const scr = /sc[ée]nario/i.test(`${full.launch_label || ""} ${full.unit_label || ""}`);
  return creerManuscrit(at, { title: c.title, universe_id, kind: scr ? "scenario" : "livre", creation_id: c.id, chapters: chs.length ? chs : null });
}
