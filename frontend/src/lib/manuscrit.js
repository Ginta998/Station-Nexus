// Manuscrit : le modèle d'un roman (plan, scènes, compteur) et les sons de la machine à écrire.
// Un manuscrit est une fiche de l'Atelier (genre « document ») ; chaque scène est une fiche « scène » à part,
// enregistrée seule quand on l'écrit (le reste du livre ne repart jamais au serveur).

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const today = () => new Date().toLocaleDateString("sv-SE");
export const words = (s) => (String(s || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;
export const readMin = (n) => Math.max(1, Math.round(n / 230));
export const fmtN = (n) => new Intl.NumberFormat("fr-FR").format(Math.round(n || 0));

export const STATUS = [
  ["idee", "Idée", "#9aa0a6"],
  ["brouillon", "Brouillon", "#e0a63a"],
  ["relu", "Relu", "#4d8dff"],
  ["fini", "Fini", "#2fbf71"],
];
export const statusOf = (k) => STATUS.find((s) => s[0] === k) || STATUS[0];

// Les structures de départ (les Templates du roman) : on part d'un plan, jamais d'une page blanche
export const STRUCTURES = [
  { k: "vierge", n: "Page blanche", d: "Un chapitre, une scène. Le reste vient en écrivant.", plan: [["ch", "Chapitre 1"], ["sc", "Première scène"]] },
  { k: "actes", n: "Trois actes", d: "Mise en place, confrontation, résolution : la colonne vertébrale du récit.", plan: [["part", "Acte I · La mise en place"], ["ch", "Le monde ordinaire"], ["sc", "Ouverture"], ["ch", "L'élément déclencheur"], ["sc", "Ce qui change tout"], ["part", "Acte II · La confrontation"], ["ch", "Le point de non-retour"], ["sc", "La décision"], ["ch", "Le milieu"], ["sc", "Le retournement"], ["ch", "La chute"], ["sc", "Tout est perdu"], ["part", "Acte III · La résolution"], ["ch", "Le climax"], ["sc", "L'affrontement"], ["ch", "Après"], ["sc", "La dernière image"]] },
  { k: "heros", n: "Voyage du héros", d: "L'appel, l'épreuve, le retour : douze étapes, de l'ordinaire à la transformation.", plan: [["part", "Le départ"], ["ch", "Le monde ordinaire"], ["sc", "Avant"], ["ch", "L'appel"], ["sc", "L'appel"], ["ch", "Le refus"], ["sc", "Le refus"], ["ch", "Le mentor"], ["sc", "La rencontre"], ["part", "L'initiation"], ["ch", "Le seuil"], ["sc", "Le passage"], ["ch", "Les épreuves"], ["sc", "Alliés et ennemis"], ["ch", "La caverne"], ["sc", "L'approche"], ["ch", "L'épreuve suprême"], ["sc", "La mort symbolique"], ["ch", "La récompense"], ["sc", "Ce qu'il gagne"], ["part", "Le retour"], ["ch", "Le chemin du retour"], ["sc", "La poursuite"], ["ch", "La résurrection"], ["sc", "Le dernier combat"], ["ch", "Le retour avec l'élixir"], ["sc", "Ce qui a changé"]] },
  { k: "kishotenketsu", n: "Kishōtenketsu", d: "La structure en quatre temps des récits japonais : pas de conflit obligatoire, un retournement.", plan: [["part", "Ki · L'introduction"], ["ch", "Ki"], ["sc", "Le décor et les personnages"], ["part", "Shō · Le développement"], ["ch", "Shō"], ["sc", "Ce qui se déploie"], ["part", "Ten · Le retournement"], ["ch", "Ten"], ["sc", "L'imprévu"], ["part", "Ketsu · La conclusion"], ["ch", "Ketsu"], ["sc", "Tout se relie"]] },
];

// Le texte d'une scène reste sobre et sûr : paragraphes, intertitres, citations, listes, gras, italique, souligné, surligné,
// une taille de texte (en pixels), liens, séparateurs, images et vidéos YouTube posées entre deux paragraphes.
// Analysé dans un document inerte (DOMParser) : rien ne se charge ni ne s'exécute pendant le nettoyage.
const OK = new Set(["P", "BR", "H3", "H4", "BLOCKQUOTE", "STRONG", "B", "EM", "I", "U", "A", "UL", "OL", "LI", "HR", "MARK", "SPAN", "FIGURE", "FIGCAPTION", "IMG"]);
export const safeImg = (u) => /^(https:\/\/[^\s"'<>]+|\/api\/[\w\-./?=&%]+|data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+)$/i.test(String(u || ""));
export function cleanHtml(html) {
  const box = new DOMParser().parseFromString(`<div>${String(html || "")}</div>`, "text/html").body.firstChild;
  if (!box) return "";
  const doc = box.ownerDocument;
  const walk = (n) => {
    [...n.childNodes].forEach((c) => {
      if (c.nodeType === 3) return;
      if (c.nodeType !== 1) { c.remove(); return; }
      if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|SVG|MATH|TEMPLATE|LINK|META|BASE|FORM|INPUT|BUTTON|TEXTAREA|SELECT|VIDEO|AUDIO|SOURCE|PICTURE)$/.test(c.tagName)) { c.remove(); return; }
      walk(c);
      if (c.tagName === "DIV") { const p = doc.createElement("p"); p.append(...c.childNodes); c.replaceWith(p); return; }
      if (c.tagName === "H1" || c.tagName === "H2") { const p = doc.createElement("h3"); p.append(...c.childNodes); c.replaceWith(p); return; }
      // ce que Google Docs et Word expriment en style : gras, italique, souligné, centré (le reste du style est oublié)
      { const st = c.getAttribute("style") || "";
        if (/^(B|STRONG)$/.test(c.tagName) && /font-weight:\s*(normal|[1-5]00)/.test(st)) { c.replaceWith(...c.childNodes); return; }
        if (c.tagName === "SPAN" && !/background-color/.test(st) && !/font-size/.test(st)) { let w = null; const wrap = (tag) => { const e = doc.createElement(tag); if (w) { e.append(...w.childNodes); w.append(e); } else { e.append(...c.childNodes); w = e; } };
          if (/font-weight:\s*(bold|[6-9]00)/.test(st)) wrap("strong"); if (/font-style:\s*italic/.test(st)) wrap("em"); if (/text-decoration[^;]*underline/.test(st)) wrap("u");
          if (w) { let top = w; while (top.parentNode) top = top.parentNode; c.replaceWith(w); return; } }
        if (/^(P|H3|H4)$/.test(c.tagName) && /text-align:\s*(left|center|right|justify)/.test(st)) c.setAttribute("data-al", st.match(/text-align:\s*(left|center|right|justify)/)[1]); }
      if (!OK.has(c.tagName)) { c.replaceWith(...c.childNodes); return; }
      const href = c.tagName === "A" ? c.getAttribute("href") || "" : ""; const cls = c.getAttribute("class") || ""; const src = c.getAttribute("src") || "";
      const fs = parseFloat((c.getAttribute("style") || "").match(/font-size:\s*([\d.]+)px/)?.[1] || ""); const bg = /background-color/.test(c.getAttribute("style") || "");
      // un repère musique (le lecteur le lance d'un toucher, comme dans Alexandrie) et un lien vidéo gardent ce qui les fait marcher
      const cue = c.tagName === "SPAN" && /\bsx-music-cue\b/.test(cls) ? { t: c.getAttribute("data-track") || "", n: (c.getAttribute("data-title") || c.textContent || "Musique").slice(0, 120) } : null;
      const yt = c.getAttribute("data-yt") || ""; const ds = c.getAttribute("data-src") || ""; const al = /^(left|center|right|justify)$/.test(c.getAttribute("data-al") || "") ? c.getAttribute("data-al") : (c.getAttribute("style") || "").match(/text-align:\s*(left|center|right|justify)/)?.[1] || "";
      [...c.attributes].forEach((a) => c.removeAttribute(a.name));
      if (c.tagName === "A") { if (/^https?:\/\//i.test(href)) { c.setAttribute("href", href); c.setAttribute("target", "_blank"); c.setAttribute("rel", "noopener noreferrer"); if (/\bsx-yt\b/.test(cls)) c.className = "sx-yt"; } else c.replaceWith(...c.childNodes); }
      if (cue) { if (/^(https?:\/\/|\/)/i.test(cue.t) || /^[\w][\w\-./?=&%]*$/.test(cue.t)) { c.className = "sx-music-cue"; c.setAttribute("contenteditable", "false"); c.setAttribute("data-track", cue.t); c.setAttribute("data-title", cue.n); c.textContent = cue.n; } else c.replaceWith(...c.childNodes); return; }
      if (c.tagName === "P" && /\bms-sep\b/.test(cls)) c.className = "ms-sep";
      if (/^(P|H3|H4)$/.test(c.tagName) && al) c.setAttribute("style", `text-align:${al}` + (al === "justify" ? "" : ";text-indent:0"));
      if (c.tagName === "SPAN") { if (bg) { const m = doc.createElement("mark"); m.append(...c.childNodes); c.replaceWith(m); } else if (fs >= 8 && fs <= 96) c.setAttribute("style", `font-size:${Math.round(fs)}px`); else c.replaceWith(...c.childNodes); }
      if (c.tagName === "IMG") { const u = safeImg(ds) ? ds : src; if (safeImg(u)) { c.setAttribute("src", u); c.setAttribute("alt", ""); } else c.remove(); }
      if (c.tagName === "FIGURE") { const k = (cls.match(/\b(s|m|l)\b/) || [])[1] || "m"; c.className = k + (/^[\w-]{11}$/.test(yt) ? " ms-ytf" : ""); if (/^[\w-]{11}$/.test(yt)) c.setAttribute("data-yt", yt); else if (!c.querySelector("img")) c.remove(); }
    });
  };
  walk(box);
  // du texte posé à nu (sans paragraphe) devient un paragraphe
  [...box.childNodes].forEach((c) => { if (c.nodeType === 3 && c.data.trim()) { const p = doc.createElement("p"); c.replaceWith(p); p.append(c); } else if (c.nodeType === 1 && /^(STRONG|B|EM|I|U|A|BR|SPAN|MARK)$/.test(c.tagName)) { const p = doc.createElement("p"); c.replaceWith(p); p.append(c); } });
  return box.innerHTML;
}
// un texte collé : des paragraphes simples, sans les styles d'ailleurs
export const textToHtml = (t) => String(t || "").replace(/\r/g, "").split(/\n\s*\n|\n/).map((x) => x.trim()).filter(Boolean)
  .map((x) => `<p>${x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`).join("");

// Le plan : une liste ordonnée (parties, chapitres, scènes) ; une scène appartient au chapitre qui la précède
export function outline(plan) {
  const out = []; let part = null; let ch = null;
  for (const n of plan || []) {
    if (n.type === "part") { part = { ...n, chapters: [] }; out.push(part); ch = null; continue; }
    if (n.type === "chapter") { ch = { ...n, scenes: [] }; if (!part) { part = { id: "_", type: "part", title: "", chapters: [], ghost: true }; out.push(part); } part.chapters.push(ch); continue; }
    if (!ch) { ch = { id: "_c" + n.id, type: "chapter", title: "", scenes: [], ghost: true }; if (!part) { part = { id: "_", type: "part", title: "", chapters: [], ghost: true }; out.push(part); } part.chapters.push(ch); }
    ch.scenes.push(n);
  }
  return out;
}
export const chapterOf = (plan, sid) => { let ch = null; for (const n of plan) { if (n.type === "chapter") ch = n; if (n.id === sid) return ch; } return null; };

// Le manuscrit devient un livre d'Alexandrie, pour le lire comme un lecteur (avec le feuilleteur du Carnet)
export function toBook(ms, scenes, blocksOf) {
  const plan = ms.fields?.manuscrit?.plan || []; const chapters = []; let cur = null; let n = 0;
  const flush = () => { if (cur && (cur.blocks.length || cur.title)) chapters.push(cur); };
  for (const node of plan) {
    if (node.type === "part") { flush(); cur = { title: node.title, blocks: [] }; continue; }
    if (node.type === "chapter") { flush(); cur = { title: node.title, blocks: [] }; continue; }
    const sc = scenes.get(node.id); if (!sc) continue; if (!cur) cur = { title: "", blocks: [] };
    const html = sc.content || ""; n += words(html);
    if (cur.blocks.length) cur.blocks.push({ t: "sp", x: "" }, { t: "p", x: "✦", al: "center" }, { t: "sp", x: "" });
    // les paragraphes d'un roman : un alinéa, pas de blanc entre eux
    cur.blocks.push(...blocksOf(html.replace(/<p class="ms-sep">[^<]*<\/p>/g, "<p>✦</p>")).map(({ k, ...b }) => (b.t === "p" && b.x === "✦" ? { ...b, al: "center" } : b)));
  }
  flush();
  if (!chapters.length) chapters.push({ title: "", blocks: [{ t: "p", x: "Le manuscrit est encore vide." }] });
  return { id: "ms:" + ms.id, mine: true, preview: true, title: ms.title || "Sans titre", sub: ms.fields?.manuscrit?.sub || "", room: "atelier", type: "recit", about: "", cote: "MS", chapters, words: n, links: [], format: "livre", color: ms.fields?.manuscrit?.hue ?? 12 };
}

/* --- la machine à écrire : chaque touche frappe, le chariot revient, la cloche sonne en bout de ligne --- */
let AC = null; let NB = null;
const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (_) { /* pas de son */ } return AC; };
const noise = (c) => { if (NB) return NB; const n = Math.floor(c.sampleRate * 0.6); const b = c.createBuffer(1, n, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; NB = b; return b; };
function hit(t, { f = 2400, q = 1.4, g = 0.18, len = 0.045, low = 0 } = {}) {
  const c = AC; const s = c.createBufferSource(); s.buffer = noise(c); const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f * (0.9 + Math.random() * 0.2); bp.Q.value = q;
  const gn = c.createGain(); gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(bp).connect(gn).connect(c.destination); s.start(t, Math.random() * 0.4); s.stop(t + len + 0.02);
  if (low) { const o = c.createOscillator(); o.type = "triangle"; o.frequency.setValueAtTime(low, t); o.frequency.exponentialRampToValueAtTime(low * 0.5, t + 0.05); const og = c.createGain(); og.gain.setValueAtTime(g * 0.6, t); og.gain.exponentialRampToValueAtTime(0.0008, t + 0.07); o.connect(og).connect(c.destination); o.start(t); o.stop(t + 0.09); }
}
export const typewriter = {
  key(vol = 1) { const c = ac(); if (!c) return; const t = c.currentTime; hit(t, { f: 2600, g: 0.16 * vol, low: 140 }); hit(t + 0.012, { f: 900, g: 0.08 * vol, len: 0.03 }); },
  space(vol = 1) { const c = ac(); if (!c) return; const t = c.currentTime; hit(t, { f: 700, q: 0.8, g: 0.16 * vol, len: 0.06, low: 90 }); },
  back(vol = 1) { const c = ac(); if (!c) return; const t = c.currentTime; hit(t, { f: 1500, g: 0.1 * vol, len: 0.03 }); },
  // le retour du chariot : un cliquetis qui glisse, puis le choc en butée
  ret(vol = 1) { const c = ac(); if (!c) return; const t = c.currentTime; for (let i = 0; i < 9; i++) hit(t + i * 0.028, { f: 1800 + i * 90, g: 0.05 * vol, len: 0.02 }); hit(t + 0.29, { f: 600, q: 0.7, g: 0.22 * vol, len: 0.09, low: 110 }); },
  bell(vol = 1) { const c = ac(); if (!c) return; const t = c.currentTime; [2093, 2637].forEach((f, i) => { const o = c.createOscillator(); o.type = "sine"; o.frequency.value = f; const g = c.createGain(); g.gain.setValueAtTime(0.05 * vol / (i + 1), t); g.gain.exponentialRampToValueAtTime(0.0005, t + 1.1); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 1.2); }); },
};

/* --- l'ambiance de l'écriture immersive : une pluie douce, générée (aucun fichier) --- */
let rain = null;
export function setRain(on, vol = 0.5) {
  const c = ac(); if (!c) return;
  if (!on) { if (rain) { const r = rain; rain = null; r.g.gain.setTargetAtTime(0, c.currentTime, 0.4); setTimeout(() => { try { r.s.stop(); } catch (_) { /* déjà arrêtée */ } }, 1600); } return; }
  if (rain) { rain.g.gain.setTargetAtTime(0.09 * vol, c.currentTime, 0.3); return; }
  const n = c.sampleRate * 4; const b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let last = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2 + (Math.random() < 0.0009 ? (Math.random() - 0.5) * 0.6 : 0); } }
  const s = c.createBufferSource(); s.buffer = b; s.loop = true; const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600; const g = c.createGain(); g.gain.value = 0;
  s.connect(lp).connect(g).connect(c.destination); s.start(); g.gain.setTargetAtTime(0.09 * vol, c.currentTime, 0.8); rain = { s, g };
}
