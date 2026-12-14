import { hashOf } from "@/lib/publish";
import { atelierApi, bootstrapAvecAttente, pickItem } from "@/lib/atelier";

const sansMd = (s) => String(s || "").replace(/\*\*|__|\*|_|`/g, "").replace(/\s+/g, " ").trim();
const mdEnHtml = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");

// Une correction (texte d'origine → nouveau texte) appliquée à un HTML : le paragraphe est retrouvé par son texte.
// Le nouveau texte peut tenir en plusieurs paragraphes (ajoutés à la suite) ou être vide (le paragraphe est effacé).
// Renvoie le nouveau HTML, ou null si le passage n'y est pas.
export function appliquerCorrection(html, e) {
  const d = new DOMParser().parseFromString(`<div>${html || ""}</div>`, "text/html").body.firstChild;
  const cible = sansMd(e.old);
  const el = [...d.querySelectorAll("p,h1,h2,h3,h4,blockquote")].find((x) => sansMd(x.textContent) === cible);
  if (!el) return null;
  const ps = String(e.x || "").split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  if (!ps.length) el.remove();
  else {
    const cur = el.tagName === "BLOCKQUOTE" ? el.querySelector("p") || el : el; cur.innerHTML = mdEnHtml(ps[0]); let ref = el;
    ps.slice(1).forEach((x) => { const n = d.ownerDocument.createElement("p"); n.innerHTML = mdEnHtml(x); ref.after(n); ref = n; });
  }
  return d.innerHTML;
}

// Une correction faite directement sur la Station (en lisant) : le Manuscrit suit, pour ne jamais avoir deux versions.
// - une seule scène : elle prend le nouveau texte du chapitre ;
// - plusieurs scènes : chaque correction va dans la scène qui contient le passage ;
// - ce qui n'a pas pu être placé est gardé sur le chapitre (corrige_en_ligne) et proposé à la reprise dans le Manuscrit,
//   qui prévient avant de republier par-dessus. Rien ne s'écrase en silence.
export async function refleterDansManuscrit(cid, ch, html, edits = null) {
  if (!cid || !ch?.id) return "aucun";
  const items = (await bootstrapAvecAttente())?.items || [];
  const ms = items.find((i) => i.kind === "document" && i.fields?.manuscrit?.creation_id === cid && (i.fields.manuscrit.plan || []).some((n) => n.type === "chapter" && n.published?.chapter_id === ch.id));
  if (!ms) return "aucun";
  const M = ms.fields.manuscrit; const plan = [...M.plan]; const k = plan.findIndex((n) => n.type === "chapter" && n.published?.chapter_id === ch.id);
  const sc = []; for (let i = k + 1; i < plan.length && plan[i].type !== "chapter"; i++) if (plan[i].type === "scene") sc.push(plan[i]);
  const scenes = sc.map((n) => items.find((i) => i.id === n.id)).filter(Boolean);
  const date = new Date().toISOString();
  const noter = async (pub) => { plan[k] = { ...plan[k], published: pub }; await atelierApi.updateItem(ms.id, pickItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...M, plan } } })); };
  if (scenes.length === 1 && sc.length === 1) {
    await atelierApi.updateItem(scenes[0].id, pickItem({ ...scenes[0], content: html }));
    const { corrige_en_ligne, ...p } = plan[k].published || {}; // eslint-disable-line no-unused-vars
    await noter({ ...p, local_hash: hashOf(html), remote_hash: hashOf(html), date });
    return "ok";
  }
  // plusieurs scènes : on place chaque correction dans sa scène
  const contenus = new Map(scenes.map((s) => [s.id, s.content || ""])); const touchees = new Set(); let reste = 0;
  for (const e of edits || []) {
    let ok = false;
    for (const s of scenes) { const h = appliquerCorrection(contenus.get(s.id), e); if (h != null) { contenus.set(s.id, h); touchees.add(s.id); ok = true; break; } }
    if (!ok) reste++;
  }
  if (!edits) reste = 1;
  for (const s of scenes) if (touchees.has(s.id)) await atelierApi.updateItem(s.id, pickItem({ ...s, content: contenus.get(s.id) }));
  const { corrige_en_ligne, ...p } = plan[k].published || {}; // eslint-disable-line no-unused-vars
  if (!reste) { await noter({ ...p, remote_hash: hashOf(html), date }); return "ok"; }
  await noter({ ...p, corrige_en_ligne: { html, date, reste } });
  return "plusieurs";
}

// Corriger directement dans le livre (Station) : chaque passage modifié est retrouvé dans son chapitre (par son texte),
// remplacé, enregistré sur la Station, et le Manuscrit suit.
export async function corrigerDansLeLivre(cid, unitKey, edits, { getCreationFull, updateCreation }) {
  const full = await getCreationFull(cid);
  const units = [...(full[unitKey] || [])]; const parUnite = new Map(); let miss = 0; let suit = 0; let prevenu = 0;
  for (const e of edits) {
    let trouve = false;
    // d'abord le chapitre où l'on lisait, puis les autres (deux chapitres peuvent avoir une phrase identique)
    const ordre = [...(e.unit != null && units[e.unit] ? [e.unit] : []), ...units.map((_, k) => k).filter((k) => k !== e.unit)];
    for (const k of ordre) {
      if (trouve) break;
      const u = units[k]; const rich = !!u.rich || /<\/?(p|h\d|blockquote)/i.test(u.content || "");
      if (rich) {
        const h = appliquerCorrection(u.content, e);
        if (h != null) { units[k] = { ...u, content: h, rich: true }; trouve = true; }
      } else {
        const paras = String(u.content || "").split(/\n{2,}/); const j = paras.findIndex((p) => sansMd(p) === sansMd(e.old));
        if (j >= 0) { paras[j] = String(e.x || "").trim(); units[k] = { ...u, content: paras.filter((x) => x.trim()).join("\n\n") }; trouve = true; }
      }
      if (trouve) parUnite.set(k, [...(parUnite.get(k) || []), e]);
    }
    if (!trouve) miss++;
  }
  if (parUnite.size) {
    const saved = await updateCreation(cid, { ...full, [unitKey]: units }, true);
    if (unitKey === "chapters") for (const [k, es] of parUnite) {
      const ch = (saved?.[unitKey] || units)[k];
      try {
        const html = ch.rich ? ch.content : String(ch.content || "").split(/\n{2,}/).map((p) => `<p>${mdEnHtml(p)}</p>`).join("");
        const r = await refleterDansManuscrit(cid, ch, html, es); if (r === "ok") suit++; else if (r === "plusieurs") prevenu++;
      } catch (_) { /* le Manuscrit pourra reprendre la version en ligne */ }
    }
  }
  return { faits: edits.length - miss, miss, suit, prevenu };
}
