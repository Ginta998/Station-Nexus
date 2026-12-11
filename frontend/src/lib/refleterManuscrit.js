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

// Corriger directement dans le livre (Station) : chaque paragraphe modifié est retrouvé dans son chapitre (par son texte),
// remplacé, enregistré sur la Station, et le Manuscrit suit. Renvoie le nombre de passages non retrouvés.
const sansMd = (s) => String(s || "").replace(/\*\*|__|\*|_|`/g, "").replace(/\s+/g, " ").trim();
const mdEnHtml = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
export async function corrigerDansLeLivre(cid, unitKey, edits, { getCreationFull, updateCreation }) {
  const full = await getCreationFull(cid);
  const units = [...(full[unitKey] || [])]; const touches = new Set(); let miss = 0; let suit = 0;
  for (const e of edits) {
    const cible = sansMd(e.old); let trouve = false;
    // d'abord le chapitre où l'on lisait, puis les autres (deux chapitres peuvent avoir une phrase identique)
    const ordre = [...(e.unit != null && units[e.unit] ? [e.unit] : []), ...units.map((_, k) => k).filter((k) => k !== e.unit)];
    for (const k of ordre) {
      if (trouve) break;
      const u = units[k]; const rich = !!u.rich || /<\/?(p|h\d|blockquote)/i.test(u.content || "");
      if (rich) {
        const d = new DOMParser().parseFromString(`<div>${u.content || ""}</div>`, "text/html").body.firstChild;
        const el = [...d.querySelectorAll("p,h1,h2,h3,h4,blockquote")].find((x) => sansMd(x.textContent) === cible);
        if (el) { el.innerHTML = mdEnHtml(e.x); units[k] = { ...u, content: d.innerHTML, rich: true }; touches.add(k); trouve = true; }
      } else {
        const paras = String(u.content || "").split(/\n{2,}/); const j = paras.findIndex((p) => sansMd(p) === cible);
        if (j >= 0) { paras[j] = e.x; units[k] = { ...u, content: paras.join("\n\n") }; touches.add(k); trouve = true; }
      }
    }
    if (!trouve) miss++;
  }
  if (touches.size) {
    const saved = await updateCreation(cid, { ...full, [unitKey]: units }, true);
    if (unitKey === "chapters") for (const k of touches) { const ch = (saved?.[unitKey] || units)[k]; try { if ((await refleterDansManuscrit(cid, ch, ch.rich ? ch.content : String(ch.content || "").split(/\n{2,}/).map((p) => `<p>${mdEnHtml(p)}</p>`).join(""))) === "ok") suit++; } catch (_) { /* le Manuscrit pourra reprendre la version en ligne */ } }
  }
  return { faits: edits.length - miss, miss, suit };
}
