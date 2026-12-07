// Le scénario aux normes : les éléments, le collage (Google Docs, Word, Fountain, texte brut), l'export et les statistiques.
// Mise en page standard : Courier 12 pt, 6 lignes au pouce (≈ 55 lignes par page, 1 page ≈ 1 minute),
// marges 1,5" à gauche, 1" ailleurs ; dialogue à 2,5" du bord, personnage à 3,7", parenthèse à 3,1", transition à droite.

export const SC_EL = [
  ["sh", "Séquence", "INT. LIEU – JOUR"], ["sa", "Action", "Ce que l'on voit"], ["sc", "Personnage", "NOM"], ["sp", "Parenthèse", "(à voix basse)"],
  ["sd", "Dialogue", "Ce qu'il dit"], ["st", "Transition", "COUPE FRANCHE :"], ["ss", "Plan", "GROS PLAN SUR…"], ["sx", "Centré", "FIN"],
];
export const SC_KEYS = new Set(SC_EL.map((x) => x[0]));
// Entrée : l'élément suivant ; Tab : l'élément d'à côté (comme dans les logiciels de scénario)
export const NEXT_ON_ENTER = { sh: "sa", sa: "sa", sc: "sd", sp: "sd", sd: "sa", st: "sh", ss: "sa", sx: "sa" };
export const NEXT_ON_TAB = { sa: "sc", sc: "st", st: "sh", sh: "sa", sd: "sp", sp: "sd", ss: "sa", sx: "sa" };
export const PAGE_SIZES = { letter: { n: "US Letter", w: 215.9, h: 279.4 }, a4: { n: "A4", w: 210, h: 297 } };
export const SC_MARGINS = { top: 25.4, bottom: 25.4, left: 38.1, right: 25.4 };
export const LANGS = { fr: { cont: "SUITE", more: "À SUIVRE", by: "Écrit par", vo: "(V.O.)", os: "(H.C.)", int: "INT.", ext: "EXT.", day: "JOUR", night: "NUIT" }, en: { cont: "CONT'D", more: "MORE", by: "Written by", vo: "(V.O.)", os: "(O.S.)", int: "INT.", ext: "EXT.", day: "DAY", night: "NIGHT" } };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const HEAD_RE = /^(?:\d+[A-Z]?[.)]?\s+)?(INT\.?\s*\/\s*EXT|EXT\.?\s*\/\s*INT|I\/E|INT|EXT|EST|INTÉRIEUR|EXTÉRIEUR)[.\s–-]/i;
const TRANS_RE = /^(CUT TO|SMASH CUT|MATCH CUT|JUMP CUT|DISSOLVE TO|FADE (IN|OUT|TO)|FONDU|ENCHAÎNÉ|ENCHAINE|COUPE|CUT\b|NOIR\b|FERMETURE)|(TO|À|A)\s*:$/i;
const isUpper = (t) => /\p{L}/u.test(t) && t === t.toLocaleUpperCase("fr") && t.length < 60;

// texte brut (ou Fountain) → éléments
export function parseScript(text) {
  const lines = String(text || "").replace(/\r/g, "").replace(/\t/g, "    ").split("\n");
  const out = []; let prev = ""; let inDial = false;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]; const t = raw.trim(); const next = (lines[i + 1] || "").trim();
    if (!t) { inDial = false; prev = ""; continue; }
    let k;
    if (/^\.(?!\.)/.test(t)) k = "sh"; // Fountain : .EN-TÊTE forcé
    else if (/^@/.test(t)) k = "sc";
    else if (/^>.*<$/.test(t)) k = "sx";
    else if (/^>/.test(t)) k = "st";
    else if (/^!/.test(t)) k = "sa";
    else if (HEAD_RE.test(t)) k = "sh";
    else if (inDial && /^\(.*\)$/.test(t)) k = "sp";
    else if (inDial) k = "sd";
    else if (isUpper(t) && TRANS_RE.test(t)) k = "st";
    else if (isUpper(t) && next && !HEAD_RE.test(next) && !/^\s*$/.test(next) && !/[.!?]$/.test(t.replace(/\(.*\)$/, "").trim())) k = "sc";
    else if (/^(GROS PLAN|PLAN|INSERT|CLOSE ON|ANGLE ON|POV|SÉRIE DE PLANS|MONTAGE)\b/i.test(t) && isUpper(t)) k = "ss";
    else k = "sa";
    const txt = t.replace(/^[.@!>]/, "").replace(/<$/, "").replace(/^\d+[A-Z]?[.)]?\s+(?=(INT|EXT|I\/E|EST))/i, "").trim();
    out.push([k, txt]); inDial = k === "sc" || k === "sp" || (k === "sd"); prev = k;
  }
  return out;
}
export const elementsToHtml = (els) => els.map(([k, t]) => `<p class="${k}">${esc(t) || "<br>"}</p>`).join("");

// du HTML collé (Google Docs, Word, une page web) : chaque paragraphe garde son retrait, qui dit quel élément c'est
// (dialogue à 1", parenthèse à 1,6", personnage à 2,2", transition à droite) ; sans retrait, on lit le texte comme Fountain.
const ptOf = (v) => { const m = String(v || "").match(/(-?[\d.]+)\s*(pt|px|in|cm|mm)?/); if (!m) return 0; const x = parseFloat(m[1]); return { pt: x, px: x * 0.75, in: x * 72, cm: x * 28.35, mm: x * 2.835 }[m[2] || "px"] || x; };
export function pasteScript(html, text) {
  if (html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const blocks = [...doc.body.querySelectorAll("p, li, h1, h2, h3, h4, h5, h6")].filter((b) => !b.querySelector("p, li"));
    if (blocks.length > 1) {
      const rows = blocks.map((b) => { const st = b.getAttribute("style") || ""; const ind = ptOf((st.match(/margin-left:\s*([^;]+)/) || [])[1]) + ptOf((st.match(/(?:^|;)\s*padding-left:\s*([^;]+)/) || [])[1]) + Math.max(0, ptOf((st.match(/text-indent:\s*([^;]+)/) || [])[1]));
        const al = ((st.match(/text-align:\s*(\w+)/) || [])[1] || b.getAttribute("align") || "").toLowerCase();
        const inl = []; b.childNodes.forEach((c) => inl.push(c)); return { b, t: (b.textContent || "").replace(/\u00a0/g, " ").trim(), ind, al }; }).filter((r) => r.t);
      const base = Math.min(...rows.map((r) => r.ind)); const spread = Math.max(...rows.map((r) => r.ind)) - base;
      if (spread > 30 || rows.some((r) => r.al === "right" || r.al === "center")) {
        const out = []; let prev = "";
        for (const r of rows) { const d = r.ind - base; let k;
          if (HEAD_RE.test(r.t)) k = "sh";
          else if (r.al === "right") k = "st";
          else if (r.al === "center") k = isUpper(r.t) && !/^(FIN|THE END)$/i.test(r.t) && r.t.length < 40 ? "sc" : "sx";
          else if (d > 140) k = isUpper(r.t) && TRANS_RE.test(r.t) ? "st" : "sc";
          else if (d > 95) k = /^\(/.test(r.t) ? "sp" : "sd";
          else if (d > 40) k = /^\(/.test(r.t) && (prev === "sc" || prev === "sd") ? "sp" : "sd";
          else k = isUpper(r.t) && TRANS_RE.test(r.t) ? "st" : "sa";
          out.push(`<p class="${k}">${inlineOf(r.b)}</p>`); prev = k; }
        return cleanScript(out.join(""));
      }
      // pas de retraits : on relit le texte, paragraphe par paragraphe
      const txt = rows.map((r) => r.t).join("\n");
      return elementsToHtml(parseScript(blankBetween(txt)));
    }
  }
  return elementsToHtml(parseScript(text));
}
// sans lignes vides, une réplique s'arrête avant une ligne en capitales, un en-tête ou une transition
function blankBetween(txt) { const L = txt.split("\n"); const out = []; L.forEach((l, i) => { out.push(l); const nx = L[i + 1]; if (nx === undefined) return; const t = l.trim(); const n = nx.trim();
  const isChar = isUpper(t) && !HEAD_RE.test(t) && !TRANS_RE.test(t) && !/[.!?]$/.test(t.replace(/\(.*\)$/, "").trim()); const isPar = /^\(.*\)$/.test(t);
  if (!isChar && !isPar) out.push(""); }); return out.join("\n"); }
const inlineOf = (b) => { const box = b.cloneNode(true); box.querySelectorAll("span").forEach((sp) => { const st = sp.getAttribute("style") || ""; let wrap = sp;
  const mk = (tag) => { const e = sp.ownerDocument.createElement(tag); e.append(...wrap.childNodes); wrap.append(e); };
  if (/font-weight:\s*(bold|[6-9]00)/.test(st)) mk("b"); if (/font-style:\s*italic/.test(st)) mk("i"); if (/text-decoration[^;]*underline/.test(st)) mk("u"); }); return box.innerHTML; };

// le HTML d'un scénario, nettoyé : seulement nos éléments, gras, italique, souligné (analysé dans un document inerte)
export function cleanScript(html) {
  const box = new DOMParser().parseFromString(`<div>${String(html || "")}</div>`, "text/html").body.firstChild; if (!box) return "";
  const doc = box.ownerDocument; const out = doc.createElement("div");
  const inline = (n, into) => { [...n.childNodes].forEach((c) => { if (c.nodeType === 3) { into.append(doc.createTextNode(c.data)); return; } if (c.nodeType !== 1) return;
    if (/^(B|STRONG|I|EM|U)$/.test(c.tagName)) { const e = doc.createElement(c.tagName === "STRONG" ? "b" : c.tagName === "EM" ? "i" : c.tagName.toLowerCase()); inline(c, e); into.append(e); return; }
    if (c.tagName === "BR") { into.append(doc.createElement("br")); return; } if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|SVG|IMG)$/.test(c.tagName)) return; inline(c, into); }); };
  const walk = (n) => [...n.childNodes].forEach((c) => {
    if (c.nodeType === 3) { if (c.data.trim()) { const p = doc.createElement("p"); p.className = "sa"; p.textContent = c.data.trim(); out.append(p); } return; }
    if (c.nodeType !== 1) return; if (c.tagName === "DIV" && c.querySelector("p,div")) { walk(c); return; }
    const k = [...c.classList].find((x) => SC_KEYS.has(x)) || "sa"; const p = doc.createElement("p"); p.className = k; inline(c, p); if (!p.childNodes.length) p.append(doc.createElement("br")); out.append(p); });
  walk(box); return out.innerHTML;
}

// les séquences et les personnages (pour le plan, les statistiques et le minutage)
export function scriptOutline(html) {
  const doc = new DOMParser().parseFromString(`<div>${html || ""}</div>`, "text/html").body.firstChild; const seqs = []; let cur = null; let speaker = null;
  [...(doc?.children || [])].forEach((p, i) => { const k = p.className; const t = (p.textContent || "").trim();
    if (k === "sh") { cur = { i, head: t, chars: new Map(), lines: 0, words: 0 }; seqs.push(cur); speaker = null; return; }
    if (!cur) { cur = { i: -1, head: "", chars: new Map(), lines: 0, words: 0 }; seqs.push(cur); }
    cur.lines++; cur.words += (t.match(/\S+/g) || []).length;
    if (k === "sc") { speaker = charName(t); if (speaker) { const c = cur.chars.get(speaker) || { lines: 0, words: 0 }; c.lines++; cur.chars.set(speaker, c); } }
    else if (k === "sd" && speaker) { const c = cur.chars.get(speaker); if (c) c.words += (t.match(/\S+/g) || []).length; }
    else if (k !== "sp") speaker = null; });
  return seqs;
}
export const charName = (t) => String(t || "").replace(/\(.*?\)/g, "").replace(/\^$/, "").trim().toLocaleUpperCase("fr");

// la même personne parle à nouveau dans la séquence, seulement coupée par de l'action : (SUITE)
export function markContinued(root) {
  let last = null; let interrupted = false;
  [...root.children].forEach((p) => { const k = p.className.split(" ")[0];
    if (k === "sh") { last = null; interrupted = false; return; }
    if (k === "sc") { const n = charName(p.textContent); p.classList.toggle("cont", !!n && n === last && interrupted && !/\((SUITE|CONT'D)\)/i.test(p.textContent)); last = n; interrupted = false; return; }
    if (k === "sa") interrupted = true; else if (k === "st") { last = null; } });
}

// Fountain : le format texte ouvert des scénaristes (Highland, Slugline, Fade In, WriterDuet, Final Draft l'importent)
export function toFountain({ title, author, html }) {
  const doc = new DOMParser().parseFromString(`<div>${html || ""}</div>`, "text/html").body.firstChild;
  const md = (p) => [...p.childNodes].map((c) => (c.nodeType === 3 ? c.data : c.tagName === "B" ? `**${c.textContent}**` : c.tagName === "I" ? `*${c.textContent}*` : c.tagName === "U" ? `_${c.textContent}_` : c.tagName === "BR" ? "\n" : c.textContent)).join("");
  let out = `Title: ${title || "Sans titre"}\nCredit: Écrit par\nAuthor: ${author || ""}\n\n`;
  [...(doc?.children || [])].forEach((p) => { const k = p.className.split(" ")[0]; const t = md(p).trim();
    if (k === "sh") out += `\n${HEAD_RE.test(t) ? "" : "."}${t.toLocaleUpperCase("fr")}\n\n`;
    else if (k === "sc") out += `${isUpper(t) ? "" : "@"}${t.toLocaleUpperCase("fr")}\n`;
    else if (k === "sp") out += `${t.startsWith("(") ? t : `(${t})`}\n`;
    else if (k === "sd") out += `${t}\n\n`;
    else if (k === "st") out += `> ${t.toLocaleUpperCase("fr")}\n\n`;
    else if (k === "sx") out += `> ${t} <\n\n`;
    else out += `${t}\n\n`; });
  return out.replace(/\n{3,}/g, "\n\n");
}

// la mise en page imprimée du scénario (pour le PDF), en pouces comme la norme
export function scriptPrintCss({ size = "letter", lang = "fr", numbers = true }) {
  const P = PAGE_SIZES[size] || PAGE_SIZES.letter; const L = LANGS[lang] || LANGS.fr;
  // Chrome n'imprime rien dans les marges de la page : elles sont réduites, et le texte est replacé à 1,5" et 1" par le corps,
  // pour que les numéros de séquence (à gauche et à droite de l'en-tête) tiennent sur la feuille. La page de titre ne compte pas.
  return `@page{size:${P.w}mm ${P.h}mm;margin:1in .5in 1in .75in;@top-right{content:counter(page) ".";font:12pt "Courier Prime","Courier New",monospace;vertical-align:bottom;padding:0 .5in .25in 0}}
@page title{counter-reset:page 0;@top-right{content:none}}
main.script{padding:0 .5in 0 .75in}
*{box-sizing:border-box}html,body{margin:0}body{font:12pt/1 "Courier Prime","Courier New",Courier,monospace;color:#000;counter-reset:sq}
.tpage{page:title;break-after:page;height:9in;position:relative;text-align:center;padding:0 .5in 0 .75in}.tpage .c{left:.75in!important}.tpage .t{padding-top:3.2in;font-size:12pt;text-transform:uppercase;text-decoration:underline}.tpage .b{margin-top:1em}.tpage .c{position:absolute;left:0;bottom:0;text-align:left;white-space:pre-line}
p{margin:0;orphans:2;widows:2}
.sh,.sa,.sc,.st,.ss,.sx{margin-top:12pt}
.sh,.ss{text-transform:uppercase;break-after:avoid}
${numbers ? `.sh{counter-increment:sq;position:relative}.sh::before{content:counter(sq);position:absolute;left:-.75in}.sh::after{content:counter(sq);position:absolute;right:-.5in}` : ""}
.sc{margin-left:2.2in;text-transform:uppercase;break-after:avoid}.sc.cont::after{content:" (${L.cont})"}
.sp{margin-left:1.6in;margin-right:2in;break-after:avoid;break-inside:avoid}
.sd{margin-left:1in;margin-right:1.5in;break-inside:avoid}
.st{text-align:right;text-transform:uppercase}
.sx{text-align:center}`;
}
