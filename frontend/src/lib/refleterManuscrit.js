import { hashOf } from "@/lib/publish";
import { atelierApi, bootstrapAvecAttente, pickItem } from "@/lib/atelier";

// Une faute corrigée directement sur la Station (crayon, en lisant) : le Manuscrit suit, pour ne jamais avoir deux versions.
// Un chapitre d'une seule scène prend le nouveau texte ; s'il en a plusieurs, le Manuscrit garde les siennes (rien n'est écrasé).
export async function refleterDansManuscrit(cid, ch, html) {
  if (!cid || !ch?.id) return "aucun";
  const items = (await bootstrapAvecAttente())?.items || [];
  const ms = items.find((i) => i.kind === "document" && i.fields?.manuscrit?.creation_id === cid && (i.fields.manuscrit.plan || []).some((n) => n.type === "chapter" && n.published?.chapter_id === ch.id));
  if (!ms) return "aucun";
  const M = ms.fields.manuscrit; const plan = [...M.plan]; const k = plan.findIndex((n) => n.type === "chapter" && n.published?.chapter_id === ch.id);
  const sc = []; for (let i = k + 1; i < plan.length && plan[i].type !== "chapter"; i++) if (plan[i].type === "scene") sc.push(plan[i]);
  if (sc.length !== 1) return "plusieurs";
  const scene = items.find((i) => i.id === sc[0].id); if (!scene) return "aucun";
  await atelierApi.updateItem(scene.id, pickItem({ ...scene, content: html }));
  plan[k] = { ...plan[k], published: { ...plan[k].published, local_hash: hashOf(html), remote_hash: hashOf(html), date: new Date().toISOString() } };
  await atelierApi.updateItem(ms.id, pickItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...M, plan } } }));
  return "ok";
}
