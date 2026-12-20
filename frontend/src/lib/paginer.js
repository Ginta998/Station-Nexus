// Découpe un texte mis en colonnes (une colonne = une page) en vraies pages : la page k devient un morceau du livre
// (Range.cloneContents), posé seul sur sa feuille. Le navigateur a déjà fait la mise en page (césures, veuves, images) :
// on cherche seulement, par dichotomie, où commence chaque colonne. Rien n'est recalculé pendant qu'une page tourne.

const ATOM = "img,figure,iframe,svg,video,canvas,hr,.ax-fig,.ax-yt,.ax-yt-ed,button";

export function paginer(flow, { pw, padX }) {
  const fr = flow.getBoundingClientRect(); const x0 = fr.left - flow.scrollLeft + padX;
  const colAt = (x) => Math.floor((x + 1 - x0) / pw);
  const rng = document.createRange();
  // les unités, dans l'ordre du texte : les nœuds de texte visibles et les éléments « d'un seul bloc » (images, vidéos…)
  const units = [];
  const walk = (n) => {
    for (let c = n.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) { if (/\S/.test(c.data)) units.push(c); continue; }
      if (c.nodeType !== 1) continue;
      if (c.matches(ATOM)) { units.push(c); continue; }
      walk(c);
    }
  };
  walk(flow);
  const firstChar = (t) => t.data.search(/\S/);
  const colOfChar = (t, i) => { rng.setStart(t, i); rng.setEnd(t, i + 1); const r = rng.getClientRects()[0] || rng.getBoundingClientRect(); return r && (r.width || r.height) ? colAt(r.left) : null; };
  const colStart = (u) => { if (u.nodeType === 3) { const c = colOfChar(u, Math.max(0, firstChar(u))); return c == null ? -1 : c; } const r = u.getBoundingClientRect(); return r.width || r.height ? colAt(r.left) : -1; };
  const cache = new Map(); const cs = (j) => { if (!cache.has(j)) { let c = colStart(units[j]); if (c < 0) c = j > 0 ? cs(j - 1) : 0; cache.set(j, c); } return cache.get(j); };
  const lastChar = (t) => { const m = t.data.match(/\S\s*$/); return m ? m.index : t.data.length - 1; };
  // le début de la page k : { node, offset } (ou avant un élément)
  const startOf = (k) => {
    let lo = 0; let hi = units.length; while (lo < hi) { const m = (lo + hi) >> 1; if (cs(m) >= k) hi = m; else lo = m + 1; }
    const prev = units[lo - 1];
    if (prev && prev.nodeType === 3) { const lc = colOfChar(prev, lastChar(prev)); if (lc != null && lc >= k) {
      let a = Math.max(0, firstChar(prev)); let b = lastChar(prev);
      while (a < b) { const m = (a + b) >> 1; const c = colOfChar(prev, m); if (c != null && c >= k) b = m; else a = m + 1; }
      return { node: prev, offset: a }; } }
    if (lo >= units.length) return null;
    const u = units[lo];
    // 20 déc. : une page qui commence au tout début d'un encadré, d'une citation ou d'un titre commence AVANT l'élément entier
    // (sinon la page d'avant en gardait une copie vide : une boîte sans texte en bas de page)
    if (u.nodeType === 3) { const blk = u.parentElement?.closest("aside,blockquote,h2,h3,h4,figure,li"); if (blk && flow.contains(blk)) { const t = document.createRange(); t.setStart(blk, 0); t.setEnd(u, Math.max(0, firstChar(u))); if (!t.toString().trim()) return { before: blk }; } }
    return u.nodeType === 3 ? { node: u, offset: 0 } : { before: u };
  };
  return { units: units.length, startOf };
}

// la page k du livre, prête à poser sur une feuille
export function pageNode(flow, starts, k, { cls }) {
  const r = document.createRange(); const a = starts[k]; const b = starts[k + 1];
  if (!a) return null;
  if (a.before) r.setStartBefore(a.before); else r.setStart(a.node, a.offset);
  if (b) { if (b.before) r.setEndBefore(b.before); else r.setEnd(b.node, b.offset); } else r.setEnd(flow, flow.childNodes.length);
  let frag = r.cloneContents();
  // les éléments qui contiennent toute la page (le chapitre, un paragraphe) ne sont pas copiés par cloneContents : on les remet
  for (let n = r.commonAncestorContainer; n && n !== flow; n = n.parentNode) { if (n.nodeType !== 1) continue; const w = n.cloneNode(false); w.append(frag); frag = w; }
  const box = document.createElement("div"); box.className = cls; box.append(frag);
  box.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
  box.querySelectorAll("iframe").forEach((f) => { const d = document.createElement("div"); d.className = "lb-vid"; f.replaceWith(d); });
  box.querySelectorAll("[contenteditable]").forEach((e) => e.removeAttribute("contenteditable"));
  // 20 déc. : un bloc resté vide en fin de page (le début d'un encadré, d'une citation…) est retiré
  const vide = (e) => !e.textContent.trim() && !e.querySelector(ATOM);
  for (let l = box.lastElementChild; l; ) { let d = l; while (d.lastElementChild && !d.matches("aside,blockquote,p,h2,h3,h4,li,figure")) d = d.lastElementChild; if (d !== box && d.matches("aside,blockquote,p,h2,h3,h4,li") && vide(d)) { const par = d.parentElement; d.remove(); l = par === box ? box.lastElementChild : par; if (l === box) break; } else break; }
  // une page qui commence au milieu d'un paragraphe : pas d'alinéa ni de lettrine sur la suite
  const blockOf = (n) => (n.nodeType === 1 ? n : n.parentElement)?.closest("p,blockquote,li,aside,h3");
  if (a.node) { const blk = blockOf(a.node); if (blk) { const t = document.createRange(); t.setStart(blk, 0); t.setEnd(a.node, a.offset); if (t.toString().trim()) { let f = box.firstElementChild; while (f && !f.matches("p,blockquote,li,aside,h3")) f = f.firstElementChild; f?.classList.add("lb-cont"); } } }
  // un mot coupé entre deux pages : le trait d'union, comme sur le papier
  if (b && b.node && b.offset > 0 && /[\p{L}]/u.test(b.node.data[b.offset - 1] || "") && /[\p{L}]/u.test(b.node.data[b.offset] || "")) {
    const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let last = null; while (w.nextNode()) { if (/\S/.test(w.currentNode.data)) last = w.currentNode; }
    if (last) last.data = last.data.replace(/\s*$/, "-");
  }
  // un paragraphe coupé en bas de page : sa dernière ligne reste justifiée, comme dans le livre
  if (b && b.node) { const blk = blockOf(b.node); if (blk) { const t = document.createRange(); t.setStart(blk, 0); t.setEnd(b.node, b.offset); if (t.toString().trim()) { let l = box.lastElementChild; while (l && !l.matches("p,blockquote,li,aside,h3")) l = l.lastElementChild; l?.classList.add("lb-cut"); } } }
  return box;
}
