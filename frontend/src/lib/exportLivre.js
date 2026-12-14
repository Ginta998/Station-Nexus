import { zipSync, strToU8 } from "fflate";

// ============ EXPORTER UN LIVRE : EPUB (liseuses) et Word (.docx) ============
// Tout se fabrique dans le navigateur, rien ne part sur un serveur.
// On garde le texte et sa forme simple : paragraphes, titres dans le texte, italique, gras, souligné, citations, listes, pauses ✦.
// Les images, vidéos et repères musique restent sur la Station (ils ne vont pas sur une liseuse ni dans Word).

const xesc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);
const fileName = (t) => (String(t || "livre").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "livre");

// le texte d'un chapitre, réduit à des blocs simples : { t: "p"|"h"|"q"|"li"|"sep", runs: [{ x, b, i, u }] }
export function blocsDe(html) {
  const box = new DOMParser().parseFromString(`<div>${String(html || "")}</div>`, "text/html").body.firstChild;
  const out = [];
  const runsOf = (el, st = {}) => {
    const r = [];
    el.childNodes.forEach((c) => {
      if (c.nodeType === 3) { if (c.data) r.push({ x: c.data.replace(/\s+/g, " "), ...st }); return; }
      if (c.nodeType !== 1) return;
      const t = c.tagName;
      if (t === "BR") { r.push({ x: "\n", ...st }); return; }
      if (/^(IMG|FIGURE|IFRAME|VIDEO|AUDIO|SCRIPT|STYLE|SVG)$/.test(t) || c.classList?.contains("sx-music-cue")) return;
      r.push(...runsOf(c, { ...st, ...(t === "B" || t === "STRONG" ? { b: true } : {}), ...(t === "I" || t === "EM" ? { i: true } : {}), ...(t === "U" ? { u: true } : {}) }));
    });
    return r;
  };
  const push = (t, el) => { const runs = runsOf(el); const plain = runs.map((x) => x.x).join("").trim(); if (t === "sep" || plain) out.push({ t, runs }); };
  const walk = (el) => el.childNodes.forEach((c) => {
    if (c.nodeType === 3) { if (c.data.trim()) out.push({ t: "p", runs: [{ x: c.data.trim() }] }); return; }
    if (c.nodeType !== 1) return;
    const t = c.tagName;
    if (c.classList.contains("ms-sep") || t === "HR") { out.push({ t: "sep", runs: [] }); return; }
    if (/^H[1-6]$/.test(t)) return push("h", c);
    if (t === "BLOCKQUOTE") { c.querySelectorAll(":scope > p").length ? c.querySelectorAll(":scope > p").forEach((p) => push("q", p)) : push("q", c); return; }
    if (t === "UL" || t === "OL") { c.querySelectorAll(":scope > li").forEach((li) => push("li", li)); return; }
    if (t === "DIV" || t === "SECTION") return walk(c);
    if (/^(FIGURE|IMG|IFRAME|VIDEO|AUDIO)$/.test(t)) return;
    push("p", c);
  });
  if (box) walk(box);
  return out;
}

/* ---------- EPUB 3 ---------- */
const xhtmlRuns = (runs) => runs.map((r) => { let s = r.x === "\n" ? "<br/>" : xesc(r.x); if (r.u) s = `<u>${s}</u>`; if (r.i) s = `<em>${s}</em>`; if (r.b) s = `<strong>${s}</strong>`; return s; }).join("");
function xhtmlChapitre(c, lang) {
  let body = "", list = false;
  for (const b of blocsDe(c.html)) {
    if (b.t !== "li" && list) { body += "</ul>"; list = false; }
    if (b.t === "li" && !list) { body += "<ul>"; list = true; }
    body += b.t === "sep" ? '<p class="sep">✦</p>' : b.t === "h" ? `<h2>${xhtmlRuns(b.runs)}</h2>` : b.t === "q" ? `<blockquote><p>${xhtmlRuns(b.runs)}</p></blockquote>` : b.t === "li" ? `<li>${xhtmlRuns(b.runs)}</li>` : `<p>${xhtmlRuns(b.runs)}</p>`;
  }
  if (list) body += "</ul>";
  return `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${lang}" lang="${lang}"><head><meta charset="utf-8"/><title>${xesc(c.title)}</title><link rel="stylesheet" href="livre.css"/></head><body><section epub:type="chapter"><h1>${xesc(c.title)}</h1>${body}</section></body></html>`;
}
const EPUB_CSS = "body{font-family:serif;line-height:1.5;margin:0 5%}h1{font-size:1.6em;text-align:center;margin:2.5em 0 1.5em;page-break-before:always}h2{font-size:1.15em;margin:1.5em 0 .6em}p{margin:0;text-indent:1.4em;text-align:justify}h1+p,h2+p,.sep+p{text-indent:0}.sep{text-align:center;text-indent:0;margin:1em 0}blockquote{margin:1em 2em;font-style:italic}.titre{text-align:center;margin-top:30%}.titre h1{page-break-before:avoid;font-size:2em}.titre p{text-indent:0;text-align:center}";

export function epubLivre({ title, author = "", lang = "fr", chapters = [] }) {
  const id = "urn:uuid:" + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36));
  const now = new Date().toISOString().replace(/\.\d+Z$/, "Z");
  const ch = chapters.map((c, i) => ({ ...c, title: c.title || `Chapitre ${i + 1}`, f: `ch${String(i + 1).padStart(3, "0")}.xhtml` }));
  const files = {
    mimetype: [strToU8("application/epub+zip"), { level: 0 }], // en premier et non compressé : c'est la règle de l'EPUB
    "META-INF/container.xml": strToU8('<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/livre.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'),
    "OEBPS/livre.css": strToU8(EPUB_CSS),
    "OEBPS/titre.xhtml": strToU8(`<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="${lang}" lang="${lang}"><head><meta charset="utf-8"/><title>${xesc(title)}</title><link rel="stylesheet" href="livre.css"/></head><body><div class="titre"><h1>${xesc(title)}</h1>${author ? `<p>${xesc(author)}</p>` : ""}</div></body></html>`),
    "OEBPS/nav.xhtml": strToU8(`<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${lang}" lang="${lang}"><head><meta charset="utf-8"/><title>Sommaire</title></head><body><nav epub:type="toc" id="toc"><h1>Sommaire</h1><ol>${ch.map((c) => `<li><a href="${c.f}">${xesc(c.title)}</a></li>`).join("")}</ol></nav></body></html>`),
    "OEBPS/livre.opf": strToU8(`<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="${lang}"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bookid">${id}</dc:identifier><dc:title>${xesc(title)}</dc:title>${author ? `<dc:creator>${xesc(author)}</dc:creator>` : ""}<dc:language>${lang}</dc:language><meta property="dcterms:modified">${now}</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="css" href="livre.css" media-type="text/css"/><item id="titre" href="titre.xhtml" media-type="application/xhtml+xml"/>${ch.map((c, i) => `<item id="c${i}" href="${c.f}" media-type="application/xhtml+xml"/>`).join("")}</manifest><spine><itemref idref="titre"/>${ch.map((c, i) => `<itemref idref="c${i}"/>`).join("")}</spine></package>`),
  };
  ch.forEach((c) => { files["OEBPS/" + c.f] = strToU8(xhtmlChapitre(c, lang)); });
  return { blob: new Blob([zipSync(files, { level: 6 })], { type: "application/epub+zip" }), name: fileName(title) + ".epub" };
}

/* ---------- Word (.docx) ---------- */
const wRuns = (runs) => runs.map((r) => {
  const pr = (r.b ? "<w:b/>" : "") + (r.i ? "<w:i/>" : "") + (r.u ? '<w:u w:val="single"/>' : "");
  if (r.x === "\n") return "<w:r><w:br/></w:r>";
  return `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ""}<w:t xml:space="preserve">${xesc(r.x)}</w:t></w:r>`;
}).join("");
const wP = (style, inner, extra = "") => `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ""}${extra}</w:pPr>${inner}</w:p>`;

export function docxLivre({ title, author = "", lang = "fr-FR", chapters = [] }) {
  let body = wP("Title", wRuns([{ x: title || "Sans titre" }])) + (author ? wP("Subtitle", wRuns([{ x: author }])) : "");
  chapters.forEach((c, i) => {
    body += wP("Heading1", wRuns([{ x: c.title || `Chapitre ${i + 1}` }]), "<w:pageBreakBefore/>");
    let first = true;
    for (const b of blocsDe(c.html)) {
      if (b.t === "sep") { body += wP("Pause", wRuns([{ x: "✦" }])); first = true; continue; }
      if (b.t === "h") { body += wP("Heading2", wRuns(b.runs)); first = true; continue; }
      if (b.t === "q") { body += wP("Quote", wRuns(b.runs)); continue; }
      if (b.t === "li") { body += wP("ListParagraph", wRuns([{ x: "• " }, ...b.runs])); continue; }
      body += wP(first ? "FirstParagraph" : "", wRuns(b.runs)); first = false;
    }
  });
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1418" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const font = '<w:rFonts w:ascii="Garamond" w:hAnsi="Garamond" w:cs="Garamond"/>';
  const st = (id, name, ppr, rpr, extra = "") => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/>${extra}<w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr>${font}<w:sz w:val="24"/><w:lang w:val="${lang}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`
    + `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:firstLine="397"/><w:jc w:val="both"/></w:pPr></w:style>`
    + st("FirstParagraph", "First Paragraph", '<w:ind w:firstLine="0"/>', "")
    + st("Title", "Title", '<w:spacing w:before="2400" w:after="240"/><w:ind w:firstLine="0"/><w:jc w:val="center"/>', '<w:sz w:val="56"/>', "<w:qFormat/>")
    + st("Subtitle", "Subtitle", '<w:ind w:firstLine="0"/><w:jc w:val="center"/>', '<w:i/><w:sz w:val="28"/>', "<w:qFormat/>")
    + st("Heading1", "heading 1", '<w:keepNext/><w:spacing w:before="1200" w:after="480"/><w:ind w:firstLine="0"/><w:jc w:val="center"/><w:outlineLvl w:val="0"/>', '<w:sz w:val="36"/>', "<w:qFormat/>")
    + st("Heading2", "heading 2", '<w:keepNext/><w:spacing w:before="360" w:after="120"/><w:ind w:firstLine="0"/><w:jc w:val="left"/><w:outlineLvl w:val="1"/>', '<w:b/><w:sz w:val="26"/>', "<w:qFormat/>")
    + st("Quote", "Quote", '<w:spacing w:before="120" w:after="120"/><w:ind w:left="720" w:right="720" w:firstLine="0"/>', "<w:i/>", "<w:qFormat/>")
    + st("ListParagraph", "List Paragraph", '<w:ind w:left="360" w:firstLine="0"/><w:jc w:val="left"/>', "")
    + st("Pause", "Pause", '<w:spacing w:before="240" w:after="240"/><w:ind w:firstLine="0"/><w:jc w:val="center"/>', "")
    + "</w:styles>";
  const esc2 = xesc(title || "");
  const files = {
    "[Content_Types].xml": strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'),
    "_rels/.rels": strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'),
    "word/_rels/document.xml.rels": strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'),
    "word/document.xml": strToU8(doc),
    "word/styles.xml": strToU8(styles),
    "docProps/core.xml": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${esc2}</dc:title>${author ? `<dc:creator>${xesc(author)}</dc:creator>` : ""}<dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().replace(/\.\d+Z$/, "Z")}</dcterms:created></cp:coreProperties>`),
  };
  return { blob: new Blob([zipSync(files, { level: 6 })], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }), name: fileName(title) + ".docx" };
}

export function telecharger({ blob, name }) {
  const u = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}
