import { useEffect, useRef, useState } from "react";
import {
  IoText, IoRemoveOutline, IoColorPaletteOutline, IoImageOutline, IoMusicalNotes, IoCloudUploadOutline,
  IoArrowUndo, IoArrowRedo, IoListOutline, IoLinkOutline, IoBrushOutline, IoChevronDown, IoMenuOutline, IoClose,
} from "react-icons/io5";
import { MdFormatAlignLeft, MdFormatAlignCenter, MdFormatAlignRight, MdFormatAlignJustify, MdFormatListNumbered, MdFormatIndentIncrease, MdFormatIndentDecrease, MdFormatClear, MdStrikethroughS } from "react-icons/md";
import { uploadAsset, listAssets, assetUrl, listAmbiences, ambienceUrl, uploadJournalImage } from "@/lib/api";
import { atelierApi } from "@/lib/atelier";
import { CoverDialog } from "@/components/atelier/AlexCore";
import { showMenu } from "@/components/atelier/ContextMenu";
import { IoLogoYoutube, IoSearch } from "react-icons/io5";

// Insérer une image : depuis l'appareil, par un lien, ou en cherchant (Wikipédia, SteamGridDB avec ta clé du serveur), avec Pinterest et Google Images à portée.
function ImageMenu({ onFile, onUrl, onFull }) {
  const [url, setUrl] = useState(""); const [q, setQ] = useState(""); const [src, setSrc] = useState("wiki"); const [res, setRes] = useState(null); const [busy, setBusy] = useState(false);
  const search = async (e) => {
    e?.preventDefault(); if (!q.trim()) return; setBusy(true); setRes(null);
    try {
      if (src === "sgdb") { const r = await atelierApi.sgdbSearch(q.trim()); setRes((r.items || []).map((a) => ({ id: a.id, url: a.url, thumb: a.thumb }))); }
      else { const d = await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=${encodeURIComponent(q.trim())}&gsrlimit=16&prop=pageimages&piprop=thumbnail%7Coriginal&pithumbsize=500`).then((r) => r.json());
        setRes(Object.values(d.query?.pages || {}).filter((x) => x.thumbnail).map((x) => ({ id: x.pageid, url: x.original?.source || x.thumbnail.source, thumb: x.thumbnail.source }))); }
    } catch (_) { setRes([]); }
    setBusy(false);
  };
  return (
    <div className="absolute z-30 mt-1 p-3 border rte-pop" style={{ width: 320, background: "var(--bg-secondary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }} data-testid="rte-image-menu">
      <button type="button" className="w-full px-3 py-2 border text-sm mb-2" style={{ borderColor: "var(--border-c)", color: "var(--text-primary)" }} onMouseDown={(e) => e.preventDefault()} onClick={onFile}>Depuis l'appareil…</button>
      {onFull && <button type="button" className="w-full px-3 py-2 border text-sm mb-2 font-semibold" style={{ borderColor: "var(--brand)", color: "var(--brand)" }} onMouseDown={(e) => e.preventDefault()} onClick={onFull} data-testid="rte-image-full">Chercher un artwork (SteamGridDB, affiches, manga, domaine public…)</button>}
      <form className="flex gap-1 mb-2" onSubmit={(e) => { e.preventDefault(); if (/^https?:\/\//.test(url.trim())) onUrl(url.trim()); }}>
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Coller le lien d'une image" className="flex-1 min-w-0 px-2 py-1.5 border text-sm outline-none" style={{ borderColor: "var(--border-c)", background: "var(--bg-primary)", color: "var(--text-primary)" }} data-testid="rte-image-url" />
        <button type="submit" className="px-2 border text-sm" style={{ borderColor: "var(--border-c)", color: "var(--text-primary)" }}>OK</button>
      </form>
      <form className="flex gap-1" onSubmit={search}>
        <select value={src} onChange={(e) => setSrc(e.target.value)} className="px-1 border text-xs" style={{ borderColor: "var(--border-c)", background: "var(--bg-primary)", color: "var(--text-primary)" }}><option value="wiki">Wikipédia</option><option value="sgdb">SteamGridDB</option></select>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une image" className="flex-1 min-w-0 px-2 py-1.5 border text-sm outline-none" style={{ borderColor: "var(--border-c)", background: "var(--bg-primary)", color: "var(--text-primary)" }} data-testid="rte-image-q" />
        <button type="submit" className="px-2 border" style={{ borderColor: "var(--border-c)", color: "var(--text-primary)" }}>{busy ? "…" : <IoSearch size={14} />}</button>
      </form>
      {res && <div className="grid grid-cols-4 gap-1 mt-2 max-h-48 overflow-y-auto">{res.length ? res.map((x) => <button type="button" key={x.id} onMouseDown={(e) => e.preventDefault()} onClick={() => onUrl(x.url)} className="aspect-square bg-cover bg-center border" style={{ backgroundImage: `url(${x.thumb})`, borderColor: "var(--border-c)" }} />) : <p className="col-span-4 text-xs" style={{ color: "var(--text-secondary)" }}>Aucun résultat{src === "sgdb" ? " (SteamGridDB demande la clé sur le serveur)" : ""}.</p>}</div>}
      <p className="text-xs mt-2" style={{ color: "var(--text-secondary)" }}>Ailleurs : <a href={`https://www.pinterest.com/search/pins/?q=${encodeURIComponent(q)}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--brand)" }}>Pinterest ↗</a> · <a href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--brand)" }}>Google Images ↗</a> (copie l'adresse de l'image, puis colle-la au-dessus)</p>
    </div>
  );
}

// Insérer une vidéo YouTube : on cherche, on clique, elle se place dans le texte (vignette cliquable).
// Recherche YouTube (ou lien collé) : réutilisée pour les vidéos et pour les musiques
export function YtSearchBox({ onPick, placeholder = "Chercher sur YouTube ou coller un lien", testid }) {
  const [q, setQ] = useState(""); const [res, setRes] = useState(null); const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e?.preventDefault(); const t = q.trim(); if (!t) return;
    const id = (t.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1]; if (id) return onPick({ id, title: "" });
    setBusy(true); try { setRes(await atelierApi.ytSearch(t)); } catch (_) { setRes([]); } setBusy(false);
  };
  return (
    <div data-testid={testid}>
      <div className="flex gap-1">
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") go(e); }} placeholder={placeholder} className="flex-1 min-w-0 px-2 py-1.5 border text-sm outline-none" style={{ borderColor: "var(--border-c)", background: "var(--bg-primary)", color: "var(--text-primary)" }} data-testid={testid ? testid + "-q" : undefined} />
        <button type="button" onClick={go} className="px-2 border" style={{ borderColor: "var(--border-c)", color: "var(--text-primary)" }} aria-label="Chercher">{busy ? "…" : <IoSearch size={14} />}</button>
      </div>
      {res && <div className="flex flex-col gap-1 mt-2 max-h-60 overflow-y-auto">{res.length ? res.slice(0, 10).map((v) => (
        <button type="button" key={v.id} onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(v)} className="flex gap-2 items-center text-left p-1 border" style={{ borderColor: "var(--border-c)", color: "var(--text-primary)" }} data-testid={testid ? `${testid}-r-${v.id}` : undefined}>
          <span className="flex-shrink-0 w-20 aspect-video bg-cover bg-center" style={{ backgroundImage: `url(https://i.ytimg.com/vi/${v.id}/mqdefault.jpg)` }} /><span className="text-xs line-clamp-2">{v.title}{v.length ? <em className="block opacity-60 not-italic">{v.length}</em> : null}</span>
        </button>)) : <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Aucun résultat.</p>}</div>}
    </div>
  );
}
function YoutubeMenu({ onPick }) {
  return (
    <div className="absolute z-30 mt-1 p-3 border rte-pop" style={{ width: 340, background: "var(--bg-secondary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }} data-testid="rte-yt-menu">
      <YtSearchBox onPick={onPick} />
    </div>
  );
}

const COLORS = ["#ffffff", "var(--brand)", "#e60012", "#ff7a00", "#ffd400", "#00e5a0", "#4d8dff", "#c4b5fd", "#ff4dcb", "#9aa0a6"];
const HILITES = ["transparent", "rgba(255,212,0,0.35)", "rgba(0,229,160,0.3)", "rgba(77,141,255,0.35)", "rgba(255,77,203,0.3)", "rgba(230,0,18,0.35)"];
const SIZES = [["2", "Petit"], ["3", "Normal"], ["5", "Grand"], ["6", "Très grand"]];

function sanitize(html) {
  if (!html) return "";
  return html.replace(/<\/?(script|style|iframe|object)[^>]*>/gi, "").replace(/ on\w+="[^"]*"/gi, "").replace(/ on\w+='[^']*'/gi, "");
}
const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Collage (Google Docs, Word, web…) : on garde gras, italique, souligné, barré, alignement, titres,
// listes, citations, liens, séparateurs et couleurs — on retire polices, tailles et classes parasites.
const PASTE_TAGS = new Set(["B", "STRONG", "I", "EM", "U", "S", "STRIKE", "DEL", "P", "BR", "HR", "DIV", "H2", "H3", "BLOCKQUOTE", "UL", "OL", "LI", "SPAN", "A", "SUB", "SUP"]);
const TAG_MAP = { FONT: "SPAN", H1: "H2", H4: "H3", H5: "H3", H6: "H3", STRIKE: "S", DEL: "S" };
const DARK = /^(#000(000)?|rgb\(0,\s*0,\s*0\)|black|windowtext)$/i;
const LIGHTBG = /^(transparent|#fff(fff)?|white|rgb\(255,\s*255,\s*255\)|rgba\(0,\s*0,\s*0,\s*0\))$/i;

function keptStyle(el) {
  const st = el.style; let out = "";
  const align = st.textAlign; if (/^(center|right|justify)$/.test(align)) out += `text-align:${align};`;
  const fw = st.fontWeight; if (fw === "bold" || Number(fw) >= 600) out += "font-weight:700;";
  if (st.fontStyle === "italic") out += "font-style:italic;";
  const td = `${st.textDecoration || ""} ${st.textDecorationLine || ""}`;
  if (/underline/.test(td)) out += "text-decoration:underline;"; else if (/line-through/.test(td)) out += "text-decoration:line-through;";
  if (st.color && !DARK.test(st.color.trim())) out += `color:${st.color};`;
  const bg = st.backgroundColor; if (bg && !LIGHTBG.test(bg.trim())) out += `background-color:${bg};`;
  const ml = parseFloat(st.marginLeft); if (ml >= 24 && /^(P|DIV|H2|H3)$/.test(el.tagName)) out += `margin-left:${Math.min(ml, 160)}px;`;
  return out;
}
function cleanPasted(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const walk = (node) => {
    let out = "";
    node.childNodes.forEach((ch) => {
      if (ch.nodeType === 3) { out += escapeHtml(ch.nodeValue); return; }
      if (ch.nodeType !== 1) return;
      let tag = ch.tagName.toUpperCase(); tag = TAG_MAP[tag] || tag;
      if (tag === "BR") { out += "<br/>"; return; }
      if (tag === "HR") { out += "<hr/>"; return; }
      // Google Docs enveloppe tout dans <b style="font-weight:normal"> : on le déballe
      if ((tag === "B" || tag === "STRONG") && /normal|^[1-5]00$/.test(ch.style.fontWeight || "")) { out += walk(ch); return; }
      if (!PASTE_TAGS.has(tag)) { out += walk(ch); return; }
      const t = tag.toLowerCase(); const style = keptStyle(ch);
      const inner = walk(ch);
      if (!inner) return;
      if (t === "span" && !style) { out += inner; return; }
      const href = t === "a" ? ` href="${(ch.getAttribute("href") || "").replace(/["<>]/g, "")}" target="_blank" rel="noopener"` : "";
      out += `<${t}${href}${style ? ` style="${style}"` : ""}>${inner}</${t}>`;
    });
    return out;
  };
  return sanitize(walk(doc.body));
}

const fs = { background: "var(--bg-primary)", color: "var(--text-primary)", borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" };
const Sep = () => <span className="w-px h-6 mx-0.5" style={{ background: "var(--border-c)" }} />;
const Btn = ({ onClick, title, children, testid }) => (
  <button type="button" data-testid={testid} title={title} onClick={onClick} onMouseDown={(e) => e.preventDefault()}
    className="rte-btn min-w-[34px] h-[34px] px-2 text-sm border flex items-center justify-center" style={fs}>{children}</button>
);
function Swatches({ list, onPick, testid }) {
  return (
    <div className="absolute z-30 mt-1 p-2 border flex flex-wrap gap-1.5 w-44" style={{ ...fs, background: "var(--bg-secondary)" }} data-testid={testid}>
      {list.map((c) => (
        <button key={c} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(c)} title={c === "transparent" ? "Aucun" : c}
          className="w-6 h-6 border" style={{ background: c === "transparent" ? "repeating-linear-gradient(45deg,#555 0 3px,transparent 3px 6px)" : c, borderColor: "rgba(255,255,255,0.25)", borderRadius: "var(--radius-base)" }} />
      ))}
    </div>
  );
}

function MusicMenu({ creationId, onInsert }) {
  const [assets, setAssets] = useState([]);
  const [amb, setAmb] = useState([]);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  useEffect(() => {
    if (creationId) listAssets(creationId).then((l) => setAssets(l.filter((x) => x.kind === "audio"))).catch(() => {});
    listAmbiences().then(setAmb).catch(() => {});
  }, [creationId]);
  const upload = async (file) => {
    if (!file || !creationId) return;
    setBusy(true);
    try { const name = title.trim() || file.name.replace(/\.[^.]+$/, ""); const a = await uploadAsset(creationId, file, "audio", name); onInsert(assetUrl(a.id), name); }
    finally { setBusy(false); }
  };
  const item = (key, label, fn, testid) => <button key={key} type="button" data-testid={testid} onClick={fn} className="text-left text-xs px-2 py-1.5 border truncate" style={fs}>♪ {label}</button>;
  return (
    <div className="absolute z-30 mt-1 right-0 p-3 border w-72" style={{ ...fs, background: "var(--bg-secondary)" }} data-testid="rte-music-menu" onMouseDown={(e) => e.target.tagName !== "INPUT" && e.preventDefault()}>
      <p className="text-[10px] uppercase tracking-widest mb-2" style={{ color: "var(--text-secondary)" }}>Repère musique (le lecteur le lance d'un toucher)</p>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre affiché (ex : Thème de bataille)" className="w-full px-2 py-1.5 border outline-none text-sm mb-2" style={fs} data-testid="rte-cue-title" />
      <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "var(--text-secondary)" }}>Depuis YouTube (lu par le lecteur intégré)</p>
      <div className="mb-3"><YtSearchBox placeholder="Chercher une musique : Hisaishi, lo-fi, OST…" testid="rte-cue-yt" onPick={(v) => onInsert(`https://www.youtube.com/watch?v=${v.id}`, title.trim() || v.title || "Musique")} /></div>
      <div className="mb-2 max-h-40 overflow-y-auto flex flex-col gap-1">
        {assets.length > 0 && <p className="text-[10px]" style={{ color: "var(--text-secondary)" }}>Pistes de cette création :</p>}
        {assets.map((a) => item(a.id, a.name, () => onInsert(assetUrl(a.id), title || a.name), `rte-cue-existing-${a.id}`))}
        {amb.length > 0 && <p className="text-[10px] mt-1" style={{ color: "var(--text-secondary)" }}>Musiques de la station :</p>}
        {amb.map((a) => item(a.id, a.title, () => onInsert(ambienceUrl(a.id), title || a.title), `rte-cue-ambience-${a.id}`))}
      </div>
      {creationId ? (
        <button type="button" data-testid="rte-cue-upload" disabled={busy} onClick={() => input.current?.click()} className="w-full flex items-center justify-center gap-2 px-2 py-2 border text-xs" style={{ ...fs, opacity: busy ? 0.6 : 1 }}>
          <IoCloudUploadOutline /> {busy ? "Envoi…" : "Importer une piste (max 12 Mo)"}
        </button>
      ) : <p className="text-[10px]" style={{ color: "var(--text-secondary)" }}>Enregistre d'abord la création pour importer tes propres pistes.</p>}
      <input ref={input} type="file" accept="audio/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; upload(f); }} />
    </div>
  );
}

// Éditeur complet façon traitement de texte. `page` : écriture directement dans la mise en page du lecteur.
export default function RichTextEditor({ value, onChange, placeholder = "Écris ton chapitre…", creationId, page = false, title, eyebrow, onTitle }) {
  const [artPick, setArtPick] = useState(false); // la recherche d'artworks d'Alexandrie
  const ref = useRef(null);
  const [menu, setMenu] = useState(null); // color | hilite | music
  const [busy, setBusy] = useState(false);
  const savedRange = useRef(null);
  const imgInput = useRef(null);
  // Barre d'outils repliable (gagne de l'espace entre le titre et le corps). Par défaut repliée sur mobile.
  const [tools, setTools] = useState(() => { try { const v = localStorage.getItem("nx-rte-tools"); if (v !== null) return v === "1"; return window.innerWidth >= 768; } catch (_) { return true; } });
  const toggleTools = () => setTools((t) => { const nv = !t; try { localStorage.setItem("nx-rte-tools", nv ? "1" : "0"); } catch (_) {} return nv; });
  // Sommaire en édition : navigation rapide par chapitres (construit depuis les titres/sous-titres).
  const [outline, setOutline] = useState(false);
  const [heads, setHeads] = useState([]);
  const refreshHeads = () => {
    const root = ref.current; if (!root) return setHeads([]);
    const hs = [...root.querySelectorAll("h1,h2,h3")].filter((h) => (h.textContent || "").trim());
    hs.forEach((h, i) => { h.dataset.oi = i; });
    setHeads(hs.map((h) => ({ i: h.dataset.oi, text: h.textContent.trim(), lvl: +h.tagName[1] })));
  };
  useEffect(() => { if (outline) refreshHeads(); /* eslint-disable-next-line */ }, [outline, value]);
  const jumpTo = (i) => {
    const el = ref.current?.querySelector(`[data-oi="${i}"]`); if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    try { const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } catch (_) {}
    if (window.innerWidth < 760) setOutline(false);
  };

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== (value || "")) ref.current.innerHTML = value || "";
    // eslint-disable-next-line
  }, []);

  const emit = () => { if (ref.current) onChange(sanitize(ref.current.innerHTML.replace(/ data-(?:sec|head|oi)="[^"]*"/g, ""))); };
  const saveSel = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount && ref.current && ref.current.contains(sel.anchorNode)) savedRange.current = sel.getRangeAt(0).cloneRange();
  };
  const restore = () => {
    ref.current?.focus();
    if (savedRange.current) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(savedRange.current); }
  };
  const exec = (cmd, arg) => {
    restore();
    try { document.execCommand("styleWithCSS", false, cmd !== "fontSize"); } catch (_) {}
    document.execCommand(cmd, false, arg);
    saveSel(); emit();
  };
  const insertHTML = (html) => { restore(); document.execCommand("insertHTML", false, html); savedRange.current = null; emit(); };
  const toggle = (m) => { saveSel(); setMenu((v) => (v === m ? null : m)); };

  const onPickImage = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const src = creationId ? assetUrl((await uploadAsset(creationId, file, "image")).id) : (await uploadJournalImage(file)).url;
      insertHTML(`<img src="${src}" class="sx-rich-img" alt=""/><p><br/></p>`);
    } catch (_) { /* image refusée : rien n'est inséré */ }
    finally { setBusy(false); }
  };
  // Clic droit sur une image du texte : sa mise en page à la lecture (normale, pleine page, silhouette), la changer, la retirer
  const [imgEdit, setImgEdit] = useState(null);
  const imgCtx = (e) => {
    const im = e.target?.closest?.("img.sx-rich-img, img"); if (!im || im.closest(".sx-yt") || !ref.current?.contains(im)) return;
    e.preventDefault(); e.stopPropagation();
    const cur = im.getAttribute("data-mode") || "";
    const setMode = (m) => { if (m) im.setAttribute("data-mode", m); else im.removeAttribute("data-mode"); emit(); };
    showMenu(e.clientX, e.clientY, [
      { id: "rimg-mode", label: "Mise en page", icon: <IoImageOutline size={14} />, sub: [["", "Normale"], ["pleine", "Pleine page"], ["contour", "Silhouette à droite"], ["contour-g", "Silhouette à gauche"]].map(([m, l]) => ({ id: "rimg-" + (m || "n"), label: (cur === m ? "✓ " : "") + l, onClick: () => setMode(m) })) },
      { id: "rimg-change", label: "Changer l'image…", icon: <IoImageOutline size={14} />, onClick: () => setImgEdit(im) },
      "-",
      { id: "rimg-del", label: "Retirer l'image", danger: true, onClick: () => { im.remove(); emit(); } },
    ], "Image");
  };
  const insertImageUrl = (u) => { setMenu(null); insertHTML(`<img src="${u.replace(/"/g, "&quot;")}" class="sx-rich-img" alt=""/><p><br/></p>`); };
  const insertYt = (v) => { setMenu(null); insertHTML(`<p><a class="sx-yt" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener noreferrer"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" class="sx-rich-img" alt="${(v.title || "Vidéo YouTube").replace(/"/g, "&quot;")}"/></a></p><p>${v.title ? "▶ " + v.title.replace(/</g, "&lt;") : ""}</p><p><br/></p>`); };
  const insertCue = (url, title) => {
    const t = (title || "Musique").trim().replace(/[<>&"]/g, "");
    insertHTML(`<span class="sx-music-cue" contenteditable="false" data-track="${url}" data-title="${t}">${t}</span>&nbsp;`);
    setMenu(null);
  };
  const addLink = () => {
    saveSel();
    const url = window.prompt("Adresse du lien (https://…)");
    if (url && /^https?:\/\//i.test(url.trim())) exec("createLink", url.trim());
  };
  const onPaste = (e) => {
    e.preventDefault();
    const html = e.clipboardData.getData("text/html");
    const text = e.clipboardData.getData("text/plain");
    const toInsert = html && html.trim() ? cleanPasted(html)
      : (text || "").split(/\n{2,}/).filter(Boolean).map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`).join("");
    ref.current?.focus();
    document.execCommand("insertHTML", false, toInsert || escapeHtml(text || ""));
    emit();
  };

  const toolbar = (
    <div className={`rte-toolbar flex flex-wrap items-center gap-1 p-2 border-b ${page ? "rte-toolbar--page" : ""}${tools ? "" : " rte-toolbar--collapsed"}`} data-testid="rte-toolbar" style={{ borderColor: "var(--border-c)", fontFamily: "var(--font-body)" }}>
      <button type="button" className="rte-tool-toggle rte-btn h-[34px] px-2 text-sm border flex items-center justify-center gap-1" style={fs} onMouseDown={(e) => e.preventDefault()} onClick={toggleTools} title={tools ? "Réduire les outils" : "Afficher les outils de mise en forme"} data-testid="rte-tools-toggle"><b style={{ fontSize: 13 }}>Aa</b><IoChevronDown size={13} style={{ transform: tools ? "none" : "rotate(-90deg)", transition: "transform .2s" }} /></button>
      {page && <button type="button" className={"rte-tool-keep rte-btn h-[34px] px-2 text-sm border flex items-center gap-1" + (outline ? " on" : "")} style={fs} onMouseDown={(e) => e.preventDefault()} onClick={() => setOutline((o) => !o)} title="Sommaire (chapitres)" data-testid="rte-outline-toggle"><IoMenuOutline size={15} /><span className="hide-sm" style={{ fontSize: 12 }}>Sommaire</span></button>}
      {!tools && <span className="rte-tool-hint">Mise en forme</span>}
      <Btn testid="rte-undo" title="Annuler (Ctrl+Z)" onClick={() => exec("undo")}><IoArrowUndo size={15} /></Btn>
      <Btn testid="rte-redo" title="Rétablir (Ctrl+Y)" onClick={() => exec("redo")}><IoArrowRedo size={15} /></Btn>
      <Sep />
      <select data-testid="rte-block" title="Style de paragraphe" defaultValue="" onMouseDown={saveSel}
        onChange={(e) => { const v = e.target.value; e.target.value = ""; if (v) exec("formatBlock", v); }} className="h-[34px] px-2 text-sm border outline-none" style={fs}>
        <option value="" disabled>Style</option><option value="P">Texte normal</option><option value="H2">Titre</option><option value="H3">Sous-titre</option><option value="BLOCKQUOTE">Citation</option>
      </select>
      <select data-testid="rte-size" title="Taille du texte" defaultValue="" onMouseDown={saveSel}
        onChange={(e) => { const v = e.target.value; e.target.value = ""; if (v) exec("fontSize", v); }} className="h-[34px] px-2 text-sm border outline-none" style={fs}>
        <option value="" disabled>Taille</option>{SIZES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <Sep />
      <Btn testid="rte-bold" title="Gras (Ctrl+B)" onClick={() => exec("bold")}><b>G</b></Btn>
      <Btn testid="rte-italic" title="Italique (Ctrl+I)" onClick={() => exec("italic")}><i>I</i></Btn>
      <Btn testid="rte-underline" title="Souligné (Ctrl+U)" onClick={() => exec("underline")}><u>S</u></Btn>
      <Btn testid="rte-strike" title="Barré" onClick={() => exec("strikeThrough")}><MdStrikethroughS size={17} /></Btn>
      <div className="relative">
        <Btn testid="rte-color" title="Couleur du texte" onClick={() => toggle("color")}><IoColorPaletteOutline size={16} /></Btn>
        {menu === "color" && <Swatches testid="rte-color-menu" list={COLORS} onPick={(c) => { exec("foreColor", c); setMenu(null); }} />}
      </div>
      <div className="relative">
        <Btn testid="rte-hilite" title="Surligner" onClick={() => toggle("hilite")}><IoBrushOutline size={16} /></Btn>
        {menu === "hilite" && <Swatches testid="rte-hilite-menu" list={HILITES} onPick={(c) => { exec("hiliteColor", c); setMenu(null); }} />}
      </div>
      <Sep />
      <Btn testid="rte-left" title="Aligner à gauche" onClick={() => exec("justifyLeft")}><MdFormatAlignLeft size={17} /></Btn>
      <Btn testid="rte-center" title="Centrer" onClick={() => exec("justifyCenter")}><MdFormatAlignCenter size={17} /></Btn>
      <Btn testid="rte-right" title="Aligner à droite" onClick={() => exec("justifyRight")}><MdFormatAlignRight size={17} /></Btn>
      <Btn testid="rte-justify" title="Justifier" onClick={() => exec("justifyFull")}><MdFormatAlignJustify size={17} /></Btn>
      <Sep />
      <Btn testid="rte-ul" title="Liste à puces" onClick={() => exec("insertUnorderedList")}><IoListOutline size={17} /></Btn>
      <Btn testid="rte-ol" title="Liste numérotée" onClick={() => exec("insertOrderedList")}><MdFormatListNumbered size={17} /></Btn>
      <Btn testid="rte-outdent" title="Diminuer le retrait" onClick={() => exec("outdent")}><MdFormatIndentDecrease size={17} /></Btn>
      <Btn testid="rte-indent" title="Augmenter le retrait" onClick={() => exec("indent")}><MdFormatIndentIncrease size={17} /></Btn>
      <Sep />
      <Btn testid="rte-hr" title="Ligne de séparation" onClick={() => exec("insertHorizontalRule")}><IoRemoveOutline size={17} /></Btn>
      <Btn testid="rte-link" title="Insérer un lien" onClick={addLink}><IoLinkOutline size={16} /></Btn>
      <Btn testid="rte-p" title="Paragraphe normal" onClick={() => exec("formatBlock", "P")}><IoText size={15} /></Btn>
      <Btn testid="rte-clear" title="Effacer la mise en forme" onClick={() => exec("removeFormat")}><MdFormatClear size={17} /></Btn>
      <Sep />
      <div className="relative">
        <Btn testid="rte-image" title="Insérer une image ici" onClick={() => toggle("image")}>{busy ? "…" : <IoImageOutline size={16} />}</Btn>
        {menu === "image" && <ImageMenu onFile={() => { setMenu(null); imgInput.current?.click(); }} onUrl={insertImageUrl} onFull={() => { setMenu(null); setArtPick(true); }} />}
        {imgEdit && <CoverDialog b={{ id: "rte", title: title || eyebrow || "Artwork", room: "cinema", format: "livre" }} current={imgEdit.getAttribute("src") || ""} onClose={() => setImgEdit(null)} onSave={(u) => { const im = imgEdit; setImgEdit(null); if (u === "") im.remove(); else if (u) im.setAttribute("src", u); emit(); }} />}
        {artPick && <CoverDialog b={{ id: "rte", title: title || eyebrow || "Artwork", room: "cinema", format: "livre" }} current="" multi onSaveMany={(us) => { setArtPick(false); us.forEach((u) => insertImageUrl(u)); }} onSave={(u) => { setArtPick(false); if (u) insertImageUrl(u); }} onClose={() => setArtPick(false)} />}
      </div>
      <div className="relative">
        <Btn testid="rte-youtube" title="Insérer une vidéo YouTube" onClick={() => toggle("yt")}><IoLogoYoutube size={16} /></Btn>
        {menu === "yt" && <YoutubeMenu onPick={insertYt} />}
      </div>
      <input ref={imgInput} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; onPickImage(f); }} />
      <div className="relative">
        <Btn testid="rte-music" title="Insérer une musique ici" onClick={() => toggle("music")}><IoMusicalNotes size={16} /></Btn>
        {menu === "music" && <MusicMenu creationId={creationId} onInsert={insertCue} />}
      </div>
    </div>
  );

  const area = (
    <div ref={ref} data-testid="rte-area" contentEditable suppressContentEditableWarning
      onInput={emit} onBlur={emit} onKeyUp={saveSel} onMouseUp={saveSel} onPaste={onPaste} onFocus={() => setMenu(null)} onContextMenu={imgCtx}
      data-placeholder={placeholder}
      className={page ? "rte-area reader-rich rte-area--page outline-none" : "rte-area px-3 py-3 outline-none text-sm min-h-[140px] max-h-[340px] overflow-y-auto"}
      style={{ color: "var(--text-primary)" }} />
  );

  if (page) return (
    <div data-testid="rte">
      {toolbar}
      {(eyebrow != null || onTitle) && (
        <div className="rte-head">
          {eyebrow != null && <p className="at-eyebrow mono">{eyebrow}</p>}
          {onTitle && <input className="at-ed-title" value={title || ""} onChange={(e) => onTitle(e.target.value)} placeholder="Titre…" data-testid="atelier-editor-title" />}
        </div>
      )}
      {area}
      {outline && (
        <nav className="rte-outline" data-testid="rte-outline">
          <div className="rte-ol-h"><span>Sommaire</span><button onMouseDown={(e) => e.preventDefault()} onClick={() => setOutline(false)} aria-label="Fermer"><IoClose size={16} /></button></div>
          <div className="rte-ol-list">
            {heads.length ? heads.map((h) => <button key={h.i} className={"rte-ol-item l" + h.lvl} onMouseDown={(e) => e.preventDefault()} onClick={() => jumpTo(h.i)}>{h.text}</button>)
              : <p className="rte-ol-empty">Ajoute des titres (Style → Titre / Sous-titre) pour voir les chapitres ici.</p>}
          </div>
        </nav>
      )}
    </div>
  );
  return (
    <div className="border" style={{ borderColor: "var(--border-c)", borderRadius: "var(--radius-base)" }} data-testid="rte">
      <div style={{ background: "var(--bg-secondary)" }}>{toolbar}</div>{area}
    </div>
  );
}
