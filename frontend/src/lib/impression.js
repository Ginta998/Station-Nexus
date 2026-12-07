// Le livre imprimé : formats officiels, marges, dos, couverture complète et export PDF.
// Sources (déc. 2026) : aide KDP (tailles de coupe, marges selon le nombre de pages, fond perdu 3,2 mm,
// dos = pages × 0,0572 mm blanc / 0,0635 mm crème, code-barres 50,8 × 30,5 mm en bas à droite de la 4e,
// charnière de 10 mm), CoolLibri (11 × 17, A5, 16 × 24), BoD (12 × 19, 13,5 × 21,5, 15,5 × 22, 17 × 22), Lulu (10,8 × 17,5).
// Le PDF passe par le moteur d'impression du navigateur (« Enregistrer en PDF ») : texte vectoriel, polices intégrées.

export const MM = 3.7795275591; // pixels CSS par millimètre
export const PT_MM = 0.3527777778; // un point typographique en millimètres
export const PRINT_FORMATS = [
  { k: "poche", n: "Poche", d: "11 × 17 cm · CoolLibri, le poche français", w: 110, h: 170, g: "France" },
  { k: "poche18", n: "Poche allongé", d: "11 × 18 cm · le poche des grandes collections", w: 110, h: 180, g: "France" },
  { k: "lulu-poche", n: "Poche Lulu", d: "10,8 × 17,5 cm · Lulu", w: 108, h: 175, g: "France" },
  { k: "semi", n: "Semi-poche", d: "12 × 19 cm · BoD", w: 120, h: 190, g: "France" },
  { k: "roman", n: "Roman", d: "13,5 × 21,5 cm · BoD, grand format littéraire", w: 135, h: 215, g: "France" },
  { k: "a5", n: "A5", d: "14,8 × 21 cm · CoolLibri, BoD, Lulu : le plus courant", w: 148, h: 210, g: "France" },
  { k: "bod155", n: "Moyen format", d: "15,5 × 22 cm · BoD", w: 155, h: 220, g: "France" },
  { k: "cl1624", n: "Grand format", d: "16 × 24 cm · CoolLibri", w: 160, h: 240, g: "France" },
  { k: "bod1722", n: "Grand format large", d: "17 × 22 cm · BoD", w: 170, h: 220, g: "France" },
  { k: "kdp5x8", n: "5 × 8 po", d: "12,7 × 20,32 cm · Amazon KDP", w: 127, h: 203.2, g: "Amazon KDP" },
  { k: "kdp525", n: "5,25 × 8 po", d: "13,34 × 20,32 cm · Amazon KDP", w: 133.35, h: 203.2, g: "Amazon KDP" },
  { k: "kdp55", n: "5,5 × 8,5 po", d: "13,97 × 21,59 cm · Amazon KDP", w: 139.7, h: 215.9, g: "Amazon KDP" },
  { k: "kdp6x9", n: "6 × 9 po", d: "15,24 × 22,86 cm · Amazon KDP, le plus courant aux États-Unis", w: 152.4, h: 228.6, g: "Amazon KDP" },
  { k: "kdp614", n: "6,14 × 9,21 po", d: "15,6 × 23,39 cm · Amazon KDP", w: 155.956, h: 233.934, g: "Amazon KDP" },
  { k: "carre", n: "Carré", d: "21 × 21 cm · beau livre, jeunesse", w: 210, h: 210, g: "Beau livre" },
  { k: "a4", n: "A4", d: "21 × 29,7 cm · beau livre, livre illustré", w: 210, h: 297, g: "Beau livre" },
];
export const PRINT_PAPERS = [["creme", "Crème", 0.0635, "#f4ecd9"], ["blanc", "Blanc", 0.0572, "#fbfaf6"]];
export const DEF_PRINT = { fmt: "a5", pt: 11, lead: 1.4, paper: "creme", recto: true, folio: true, heads: true, bleed: false, margins: { top: 18, bottom: 22, outer: 15, inner: 18 } };
export const fmtOfPrint = (P) => { const p = { ...DEF_PRINT, ...(P || {}) }; if (p.fmt === "libre") return { k: "libre", n: "Format libre", d: `${p.w || 148} × ${p.h || 210} mm`, w: +p.w || 148, h: +p.h || 210 }; return PRINT_FORMATS.find((f) => f.k === p.fmt) || PRINT_FORMATS[5]; };
// la marge côté reliure (petit fond) minimale de KDP, selon le nombre de pages
export function gutterMin(pages) { return pages <= 150 ? 9.6 : pages <= 300 ? 12.7 : pages <= 500 ? 15.9 : pages <= 700 ? 19.1 : 22.3; }
// les marges réelles : celles choisies, jamais sous les minimums d'impression
export function marginsFor(P, pages = 200) { const p = { ...DEF_PRINT, ...(P || {}) }; const m = { ...DEF_PRINT.margins, ...(p.margins || {}) }; const out = p.bleed ? 9.6 : 6.4;
  return { top: Math.max(out, +m.top || 0), bottom: Math.max(out, +m.bottom || 0), outer: Math.max(out, +m.outer || 0), inner: Math.max(gutterMin(pages) + 3, +m.inner || 0) }; }
export const spineMm = (pages, paper = "creme") => Math.max(0, pages) * ((PRINT_PAPERS.find((x) => x[0] === paper) || PRINT_PAPERS[0])[2]);
export const BLEED = 3.175;
export function coverDims(P, pages) { const f = fmtOfPrint(P); const sp = spineMm(pages, (P || {}).paper || "creme"); return { w: f.w, h: f.h, spine: sp, bleed: BLEED, totalW: BLEED * 2 + f.w * 2 + sp, totalH: BLEED * 2 + f.h, spineText: pages >= 80 }; }
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const fmtMm = (v) => (Math.round(v * 10) / 10).toLocaleString("fr-FR");

// avertissements avant d'imprimer : ce qui ferait refuser le fichier, ou un livre difficile à lire
export function printWarnings(P, pages) {
  const p = { ...DEF_PRINT, ...(P || {}) }; const out = [];
  if (p.pt < 9) out.push(`Texte à ${p.pt} pt : c'est très petit pour un livre imprimé (un roman se compose en général entre 10 et 12 pt).`);
  if (p.pt > 14) out.push(`Texte à ${p.pt} pt : c'est un très grand corps. Parfait pour un livre en gros caractères, mais ton livre fera ${pages} pages.`);
  if (pages < 24) out.push(`${pages} pages : la plupart des imprimeurs (dont KDP) demandent au moins 24 pages.`);
  if (pages > 828) out.push(`${pages} pages : au-delà de 828 pages, KDP n'imprime plus ; il faudra un plus grand format ou deux tomes.`);
  if (pages < 80) out.push("Moins de 80 pages : KDP n'imprime pas de texte sur le dos.");
  const m = marginsFor(p, pages); const want = gutterMin(pages); if (m.inner < want) out.push(`Marge de reliure trop petite pour ${pages} pages : au moins ${fmtMm(want)} mm.`);
  return out;
}

/* --- le PDF : une page imprimée par la vraie mise en page du navigateur --- */
export function printHtml(title, css, body) {
  const iframe = document.createElement("iframe");
  Object.assign(iframe.style, { position: "fixed", right: "0", bottom: "0", width: "0", height: "0", border: "0", opacity: "0" });
  document.body.appendChild(iframe); const doc = iframe.contentWindow.document;
  doc.open(); doc.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(title)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,400;0,600;1,400&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Cormorant+Garamond:wght@500;600&display=swap"><style>${css}</style></head><body>${body}</body></html>`); doc.close();
  const go = () => { try { iframe.contentWindow.focus(); iframe.contentWindow.print(); } catch (_) { /* rien */ } setTimeout(() => iframe.remove(), 4000); };
  const wait = [doc.fonts ? doc.fonts.ready : Promise.resolve(), ...[...doc.images].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))];
  Promise.race([Promise.all(wait), new Promise((r) => setTimeout(r, 6000))]).then(() => setTimeout(go, 300));
}

// l'intérieur : pages simples au format de coupe, marges miroir (petit fond côté reliure), folios, chapitres en belle page
export function interiorPdf({ title, author, front, chapters, P, font, pages, blanks = [] }) {
  const p = { ...DEF_PRINT, ...(P || {}) }; const f = fmtOfPrint(p); const m = marginsFor(p, pages); const b = p.bleed ? BLEED : 0;
  const css = `@page{size:${f.w + b}mm ${f.h + 2 * b}mm;margin:${m.top + b}mm ${m.outer + b}mm ${m.bottom + b}mm ${m.inner}mm}
@page :left{margin-left:${m.outer + b}mm;margin-right:${m.inner}mm${p.folio ? ";@bottom-left{content:counter(page);font:9pt " + font + ";vertical-align:top;padding-top:4mm}" : ""}}
@page :right{margin-left:${m.inner}mm;margin-right:${m.outer + b}mm${p.folio ? ";@bottom-right{content:counter(page);font:9pt " + font + ";vertical-align:top;padding-top:4mm}" : ""}}
@page :first{@bottom-left{content:none}@bottom-right{content:none}}
@page nofolio{@bottom-left{content:none}@bottom-right{content:none}}
*{box-sizing:border-box}html,body{margin:0;padding:0}
body{font:${p.pt}pt/${p.lead} ${font};color:#111;text-align:justify;hyphens:auto;-webkit-hyphens:auto;orphans:2;widows:2;font-kerning:normal}
p{margin:0}p+p{text-indent:1.5em}
.fm{page:nofolio;break-after:page;text-align:center}
.tp{padding-top:28%}.tp h1{font:600 2.2em/1.15 ${font};margin:0 0 .6em}.tp .a{font-size:1.15em;letter-spacing:.06em}
.cp{display:flex;flex-direction:column;justify-content:flex-end;height:100%;font-size:.82em;text-align:left;line-height:1.5}.cp p+p{text-indent:0;margin-top:.5em}
.dd{padding-top:35%;font-style:italic}
.toc{text-align:left}.toc h2{font:600 1.3em/1.3 ${font};text-align:center;margin:3em 0 2em}.toc div{display:flex;gap:.5em}.toc span{flex:1;border-bottom:1px dotted #999;transform:translateY(-.3em)}
.ch{break-before:page}hr{break-after:page;border:0;height:0;margin:0}.blank{break-before:page;page:nofolio;height:10mm}
.ch h1{font:600 1.75em/1.2 ${font};text-align:center;margin:22% 0 2.2em;hyphens:none}
.ch h1 small{display:block;font:500 .42em/1 ${font};letter-spacing:.3em;text-transform:uppercase;margin-bottom:1.2em;color:#555}
.ch h3{font-size:1.05em;margin:1.2em 0 .4em;text-indent:0}
.ch p.ms-sep{text-align:center;text-indent:0;margin:.8em 0}
.ch figure{margin:1em auto;break-inside:avoid;text-align:center}.ch figure img{max-width:100%;max-height:${Math.round(f.h * 0.6)}mm}.ch figcaption{font-size:.85em;font-style:italic}
.ch figure.s{width:52%}.ch figure.m{width:82%}
.ch blockquote{margin:.6em 0 .6em 1.5em;font-style:italic}`;
  const fm = []; const fr = front || {};
  if (fr.titlePage !== false) fm.push(`<section class="fm tp"><h1>${esc(title)}</h1><p class="a">${esc(author || "")}</p></section>`);
  if (fr.copyright !== false) fm.push(`<section class="fm cp"><p>© ${new Date().getFullYear()} ${esc(author || "")}. Tous droits réservés.</p>${fr.isbn ? `<p>ISBN : ${esc(fr.isbn)}</p>` : ""}${fr.legal ? `<p>Dépôt légal : ${esc(fr.legal)}</p>` : ""}${fr.printer ? `<p>Imprimé par ${esc(fr.printer)}</p>` : ""}<p>Le Code de la propriété intellectuelle interdit les copies ou reproductions destinées à une utilisation collective.</p></section>`);
  if (fr.dedication) fm.push(`<section class="fm dd"><p>${esc(fr.dedication)}</p></section>`);
  if (fr.toc) fm.push(`<section class="fm toc"><h2>Table des matières</h2>${chapters.map((c, i) => `<div>${i + 1}. ${esc(c.title)}<span></span></div>`).join("")}</section>`);
  const body = fm.join("") + chapters.map((c, i) => (blanks[i] ? '<section class="blank"></section>' : "") + `<section class="ch"><h1><small>Chapitre ${i + 1}</small>${esc(c.title)}</h1>${c.html}</section>`).join("");
  printHtml(title, css, body);
}

// la couverture complète : 4e, dos et 1re sur une seule planche, avec le fond perdu
export function coverPdf({ title, html, dims }) {
  const css = `@page{size:${dims.totalW}mm ${dims.totalH}mm;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0}body{width:${dims.totalW}mm;height:${dims.totalH}mm;overflow:hidden}`;
  printHtml(title + " · couverture", css, html);
}
