import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  IoAdd, IoArrowBack, IoBookOutline, IoChevronBack, IoChevronDown, IoChevronForward, IoChevronUp, IoClose, IoCreateOutline, IoEyeOutline, IoImageOutline,
  IoListOutline, IoLogoYoutube, IoMusicalNotesOutline, IoPlaySkipBackOutline, IoScanOutline, IoShareOutline, IoTextOutline, IoTrashOutline, IoDocumentTextOutline,
  IoCheckmark, IoArrowUndo, IoArrowRedo, IoSparklesOutline, IoSwapHorizontal, IoRainyOutline, IoFlameOutline, IoCloudyOutline, IoColorPaletteOutline,
} from "react-icons/io5";
import { Reader, Rail, CoverDialog, ReaderMusic, JaquetteFields, JaqPreview, jaqClean, htmlToAlexBlocks, useSpineFont } from "@/components/atelier/AlexCore";
import { labConfirm } from "@/components/atelier/LabDialog";
import { JAQ_PRESETS, RELIURES, CODEX_TEX, cxTex, cxFam } from "@/lib/jaquette";
import { THEMES as LOOKS, THEME_INFO as LOOK_INFO, lookFrom, WEB_FONTS, fontHref } from "@/data/alexandrie/looks";
import { STRUCTURES, cleanHtml, fmtN, textToHtml, toBook, today, typewriter, uid, words } from "@/lib/manuscrit";
import { createWriter, makeSound, typoFr } from "@/lib/ecriture";
import { ambiance, AMBIANCES } from "@/lib/ambiance";
import { uploadJournalImage } from "@/lib/api";
import "@/components/atelier/manuscrit.css";

// ============ MANUSCRIT — écrire un livre ============
// Un manuscrit est un livre d'Alexandrie qu'on écrit : sa jaquette, sa reliure (ou un Codex), son papier.
// On écrit directement dans ses pages (la page tourne toute seule), à la machine à écrire, ou en continu.
// Les chapitres sont des onglets au bord des pages ; « Lire » ouvre le livre comme le verront les lecteurs.

const FONTS_ID = "ms-fonts";
function useFonts() {
  useEffect(() => { if (document.getElementById(FONTS_ID)) return; const l = document.createElement("link"); l.id = FONTS_ID; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,400;0,600;1,400&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Courier+Prime:ital,wght@0,400;0,700;1,400&display=swap"; document.head.appendChild(l); }, []);
}
const TFONTS = { livre: ["Celle du livre", "La police de lecture de son intérieur", ""], literata: ["Littéraire", "Literata, faite pour les longs textes", '"Literata",Georgia,serif'], garamond: ["Garamond", "Le classique des romans", '"EB Garamond",Garamond,Georgia,serif'], moderne: ["Moderne", "Sans empattement, nette", "Inter,system-ui,sans-serif"], machine: ["Machine à écrire", "Chaque lettre frappée", '"Courier Prime","Special Elite",monospace'] };
const MODES = [["livre", "Livre", "Les pages tournent toutes seules"], ["machine", "Machine à écrire", "La feuille remonte, la ligne reste là"], ["fluide", "Fluide", "Le texte continue, sans pages"]];
const STATES = [["brouillon", "Brouillon"], ["station", "Sur ta Station"], ["soutien", "Soutiens"]];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ytId = (u) => (String(u || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/) || [])[1] || null;
const DEF_TEXT = { size: 19, font: "livre", lh: 1.6, align: "justify", indent: true, typing: true };

/* ---------- Le stockage : l'Atelier (pour de vrai) ou la mémoire (l'essai, rien n'est gardé) ---------- */
export function useAtelierStore(at) {
  const list = useMemo(() => (at.items || []).filter((i) => i.kind === "document" && i.fields?.manuscrit).sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || ""))), [at.items]);
  const scenes = useMemo(() => new Map((at.items || []).filter((i) => i.kind === "scene" && i.fields?.ms).map((i) => [i.id, i])), [at.items]);
  return {
    list, scenes, universes: at.universes || [],
    async createMs({ title, goal, daily, universe_id, jaq, look, paper, lines }) {
      const st = STRUCTURES[0];
      const ms = await at.createItem({ kind: "document", title, universe_id: universe_id || null, fields: { manuscrit: { v: 2, plan: [], goal, daily, stats: {}, hue: Math.floor(Math.random() * 360), jaq: jaq || null, look: look || "", paper: paper || {}, lines: lines || "" } } });
      const plan = [];
      for (const [t, x] of st.plan) {
        if (t === "sc") { const sc = await at.createItem({ kind: "scene", title: x, content: "<p></p>", universe_id: universe_id || null, fields: { ms: ms.id } }); plan.push({ id: sc.id, type: "scene", title: x, status: "idee" }); }
        else plan.push({ id: uid(), type: t === "part" ? "part" : "chapter", title: x });
      }
      return at.saveItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...ms.fields.manuscrit, plan } } });
    },
    saveMs: (ms) => at.saveItem(ms),
    async removeMs(ms) { for (const n of ms.fields.manuscrit.plan || []) if (n.type === "scene" && scenes.has(n.id)) await at.removeItem(n.id); await at.removeItem(ms.id); },
    createScene: (ms, title, content = "<p></p>") => at.createItem({ kind: "scene", title, content, universe_id: ms.universe_id || null, fields: { ms: ms.id } }),
    saveScene: (sc) => at.saveItem(sc),
    removeScene: (sc) => at.removeItem(sc.id),
    upload: async (file) => (await uploadJournalImage(file)).url,
  };
}
export function useMemoryStore(seed) {
  const [state, setState] = useState(() => seed());
  const ref = useRef(state); ref.current = state;
  const put = (fn) => setState((s) => { const n = fn(s); ref.current = n; return n; });
  return {
    list: state.list, scenes: state.scenes, universes: [], demo: true,
    async createMs({ title, goal, daily, jaq, look, paper, lines }) {
      const st = STRUCTURES[0]; const sc = new Map(ref.current.scenes); const plan = [];
      for (const [t, x] of st.plan) { if (t === "sc") { const id = uid(); sc.set(id, { id, kind: "scene", title: x, content: "<p></p>", fields: { ms: "" } }); plan.push({ id, type: "scene", title: x, status: "idee" }); } else plan.push({ id: uid(), type: t === "part" ? "part" : "chapter", title: x }); }
      const ms = { id: uid(), kind: "document", title, updated_at: new Date().toISOString(), fields: { manuscrit: { v: 2, plan, goal, daily, stats: {}, hue: 200, jaq: jaq || null, look: look || "", paper: paper || {}, lines: lines || "" } } };
      put((s) => ({ list: [ms, ...s.list], scenes: sc })); return ms;
    },
    async saveMs(ms) { const m = { ...ms, updated_at: new Date().toISOString() }; put((s) => ({ ...s, list: s.list.map((x) => (x.id === m.id ? m : x)) })); return m; },
    async removeMs(ms) { put((s) => ({ ...s, list: s.list.filter((x) => x.id !== ms.id) })); },
    async createScene(ms, title, content = "<p></p>") { const sc = { id: uid(), kind: "scene", title, content, fields: { ms: ms.id } }; put((s) => { const m = new Map(s.scenes); m.set(sc.id, sc); return { ...s, scenes: m }; }); return sc; },
    async saveScene(sc) { put((s) => { const m = new Map(s.scenes); m.set(sc.id, sc); return { ...s, scenes: m }; }); return sc; },
    async removeScene(sc) { put((s) => { const m = new Map(s.scenes); m.delete(sc.id); return { ...s, scenes: m }; }); },
    // l'essai n'envoie rien : l'image reste dans la page (réduite, pour rester légère)
    upload: (file) => new Promise((res, rej) => { const u = URL.createObjectURL(file); const im = new Image(); im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)); const c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL("image/jpeg", 0.85)); }; im.onerror = rej; im.src = u; }),
  };
}

/* ---------- Le livre d'un manuscrit (pour l'étagère et la lecture) ---------- */
const msWords = (ms, scenes) => (ms.fields.manuscrit.plan || []).reduce((a, n) => a + (n.type === "scene" ? words(scenes.get(n.id)?.content) : 0), 0);
export function msBook(ms, scenes) {
  const M = ms.fields.manuscrit; const jaq = M.jaq || {};
  // un manuscrit en cours n'est pas « à compléter » : c'est un livre qui s'écrit
  return { id: "ms:" + ms.id, msId: ms.id, mine: true, title: ms.title || "Sans titre", sub: M.sub || "", room: "atelier", type: "recit", cote: "MS", house: "MANUSCRIT", kind: "ROMAN",
    n: msWords(ms, scenes), words: Math.max(2001, msWords(ms, scenes)), format: jaq.format === "codex" ? "codex" : "livre", spine: jaq, color: M.hue ?? 12, ...(paperSpec(M) ? { look: paperSpec(M) } : {}) };
}
// une vidéo posée dans le texte devient un lien que le lecteur d'Alexandrie sait lire
const forReader = (html) => String(html || "").replace(/<figure[^>]*data-yt="([\w-]{11})"[^>]*>[\s\S]*?(?:<figcaption>([\s\S]*?)<\/figcaption>)?[\s\S]*?<\/figure>/g, (m, id, cap) => `<p><a href="https://youtu.be/${id}">https://youtu.be/${id}</a> ${cap || ""}</p>`);
const readBook = (ms, scenes, cover) => { const sc = new Map([...scenes].map(([k, v]) => [k, { ...v, content: forReader(v.content) }])); const b = toBook(ms, sc, htmlToAlexBlocks); const base = msBook(ms, scenes); return { ...b, words: Math.max(2001, b.words || 0), id: base.id, format: base.format, spine: base.spine, look: base.look, coverUrl: cover }; };

/* ---------- L'artefact ---------- */
export default function ManuscritView({ at, radio }) {
  const store = useAtelierStore(at);
  return <ManuscritStudio store={store} radio={radio} />;
}

export function ManuscritStudio({ store, radio = null, startId = null }) {
  useFonts();
  const [openId, setOpenId] = useState(startId); const [readId, setReadId] = useState(null);
  const ms = store.list.find((m) => m.id === openId) || null;
  useEffect(() => { if (openId && !ms) setOpenId(null); }, [openId, ms]);
  const reading = store.list.find((m) => m.id === readId) || null;
  const book = useMemo(() => (reading ? readBook(reading, store.scenes, reading.fields.manuscrit.cover) : null), [reading]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {ms ? <Writer key={ms.id} store={store} ms={ms} radio={radio} hidden={!!book} onBack={() => setOpenId(null)} onRead={() => setReadId(ms.id)} />
        : <Shelf store={store} onOpen={setOpenId} onRead={setReadId} />}
      {book && <Reader key={book.id} book={book} at={null} radio={radio} cover={book.coverUrl} backLabel="Revenir au manuscrit" onClose={() => setReadId(null)} />}
    </>
  );
}

/* ---------- L'étagère : des livres, comme dans Alexandrie ---------- */
function Shelf({ store, onOpen, onRead }) {
  const [neu, setNeu] = useState(false); const [relier, setRelier] = useState(null);
  const books = useMemo(() => store.list.map((m) => msBook(m, store.scenes)), [store.list, store.scenes]);
  const covers = useMemo(() => Object.fromEntries(store.list.map((m) => [msBook(m, store.scenes).id, m.fields.manuscrit.cover || ""])), [store.list]); // eslint-disable-line react-hooks/exhaustive-deps
  const [sel, setSel] = useState(() => books[0]?.id || null);
  const b = books.find((x) => x.id === sel) || books[0] || null; const ms = b ? store.list.find((m) => m.id === b.msId) : null;
  const del = async () => { if (!ms) return; if (!(await labConfirm(`Supprimer « ${ms.title} » et ses ${fmtN(b.n)} mots ?`))) return; await store.removeMs(ms); setSel(null); toast("Manuscrit supprimé"); };
  const M = ms?.fields.manuscrit; const chs = M ? (M.plan || []).filter((x) => x.type === "chapter") : []; const pub = chs.filter((c) => c.state && c.state !== "brouillon").length;
  return (
    <section className="at-view ax-view msx-shelf" data-testid="ms-shelf">
      <header className="ax-top msx-shead">
        <div className="ax-top-t">
          <p className="at-eyebrow mono">// MANUSCRIT · 稿 · {books.length} LIVRE{books.length > 1 ? "S" : ""} EN COURS</p>
          <h1>Tes manuscrits</h1>
          <p className="msx-sub">Choisis un livre, sa reliure et son papier, puis écris directement dans ses pages. Tout reste privé jusqu'à ce que tu le publies.</p>
        </div>
        <button className="msx-pri" onClick={() => setNeu(true)} data-testid="ms-new"><IoAdd size={16} /> Nouveau manuscrit</button>
      </header>
      {books.length ? <Rail code="MS" label="EN COURS D'ÉCRITURE" list={books} upFrom={books.length} selId={b?.id} onSel={setSel} covers={covers} wish={[]} kanji="稿" onOpen={(x) => onOpen(x.msId)} />
        : <button className="msx-empty" onClick={() => setNeu(true)}><IoAdd size={26} /><b>Ton premier manuscrit</b><small>Un livre, une reliure, un papier : à toi de choisir</small></button>}
      {ms && (
        <div className="msx-notice" data-testid="ms-notice">
          <div className="msx-nb">
            <p className="mono msx-k">{b.format === "codex" ? "CODEX" : "LIVRE"} · {chs.length} CHAPITRE{chs.length > 1 ? "S" : ""} · {fmtN(b.n)} MOTS{M.out ? " · SORTI" : pub ? ` · ${pub} PUBLIÉ${pub > 1 ? "S" : ""}` : ""}</p>
            <h2>{ms.title}</h2>
            {M.goal ? <p className="msx-prog"><i style={{ width: Math.min(100, (b.n / M.goal) * 100) + "%" }} /><em className="mono">{Math.round(Math.min(100, (b.n / M.goal) * 100))} % DE {fmtN(M.goal)} MOTS</em></p> : null}
            <div className="msx-acts">
              <button className="msx-pri" onClick={() => onOpen(ms.id)} data-testid="ms-write"><IoCreateOutline size={16} /> Écrire</button>
              <button className="ax-ghost" onClick={() => onRead(ms.id)}><IoBookOutline size={15} /> Lire</button>
              <button className="ax-ghost" onClick={() => setRelier(ms)} data-testid="ms-relier"><IoColorPaletteOutline size={15} /> Relier : livre et papier</button>
              <button className="ax-ghost" onClick={del}><IoTrashOutline size={15} /> Supprimer</button>
            </div>
          </div>
        </div>
      )}
      {neu && <BookAtelier store={store} onClose={() => setNeu(false)} onDone={(m) => { setNeu(false); onOpen(m.id); }} />}
      {relier && <BookAtelier store={store} ms={relier} onClose={() => setRelier(null)} onDone={() => setRelier(null)} />}
    </section>
  );
}

/* ---------- Le papier : tout ce qu'on a (couleurs, textures d'Alexandrie, âge, réglure, identités) ---------- */
export const PTONES = [["blanc", "Blanc", "#fbfaf6"], ["creme", "Crème", "#f3ecdd"], ["ivoire", "Ivoire", "#efe6cf"], ["vieilli", "Vieilli", "#ead9b8"], ["sepia", "Sépia", "#e3cfa8"], ["kraft", "Kraft", "#c9a77c"],
  ["gris", "Gris perle", "#dcd9d2"], ["bleu", "Bleuté", "#e3e9ee"], ["rose", "Rosé", "#f1e2dc"], ["vert", "Vert d'eau", "#e2e8da"], ["ardoise", "Ardoise", "#2b2f35"], ["nuit", "Encre de nuit", "#16130f"], ["noir", "Noir", "#1c1b1d"]];
export const PTEX = [["plain", "Lisse"], ["grain", "Grain"], ["laid", "Vergé"], ["fiber", "Fibres"], ["canvas", "Toile"], ["washi", "Washi"], ["frost", "Glacé"], ["watercolor", "Aquarelle"], ["sand", "Sable"], ["news", "Journal"],
  ["fog", "Brume"], ["vignette", "Bords sombres"], ["candle", "Bougie"], ["film", "Pellicule"], ["screen", "Trame"], ["scan", "Écran"], ["stars", "Étoiles"], ["nebula", "Nébuleuse"], ["deco", "Art déco"], ["rig", "Plaque"], ["circle", "Cercle"]];
export const PAGES_AGE = [[0, "Neuf"], [1, "Un peu jauni"], [2, "Ancien"]];
const lumOf = (h) => { const n = parseInt(String(h).slice(1), 16); return ((n >> 16 & 255) * 0.299 + (n >> 8 & 255) * 0.587 + (n & 255) * 0.114) / 255; };
const mix = (h, k) => { const n = parseInt(String(h).slice(1), 16); const f = (v) => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, "0"); return "#" + f(n >> 16 & 255) + f(n >> 8 & 255) + f(n & 255); };
// l'identité de la page (celle du lecteur d'Alexandrie) : une identité choisie, retouchée par le papier
export function paperSpec(M) {
  const P = M.paper || {}; const over = {}; const t = PTONES.find((x) => x[0] === P.tone);
  if (t) { const dark = lumOf(t[2]) < 0.4; Object.assign(over, { p: t[2], p2: mix(t[2], dark ? 0.06 : -0.06), p3: mix(t[2], dark ? 0.12 : -0.15), ink: dark ? "#ece6d9" : "#211c15", ink2: dark ? "#a9a294" : "#6a5f4e" }); }
  if (P.tex) over.tex = P.tex;
  if (!M.look && !Object.keys(over).length) return null;
  if (!M.look) Object.assign(over, { d: "Cormorant Garamond", r: "Spectral" });
  return { theme: M.look || undefined, over };
}
const sampleHtml = (title) => `<p class="k">CHAPITRE 1</p><h4>${esc(title || "Ton livre")}</h4><p>La pluie tombait depuis trois jours sur la ville basse. Les néons des enseignes se dédoublaient dans les flaques, et personne ne levait plus les yeux.</p><p>Elle avait appris à se méfier des choses qui étaient en approche.</p>`;

// la page telle qu'elle sera : papier, texture, âge, réglure, encre et polices
function PagePreview({ M, title, two = true }) {
  const look = lookFrom(paperSpec(M) || { theme: "", over: {} }); const codex = M.jaq?.format === "codex"; const cxT = codex ? cxTex(M.jaq) : "";
  const st = look ? { "--paper": look.p, "--ink": look.ink, "--ink-2": look.ink2, "--acc": look.acc, "--bk-d": `"${look.d}"`, "--bk-r": `"${look.r}"` } : {};
  const page = (k) => <div key={k} className={"msb-pg" + (look ? ` tex-${look.tex}` : "") + (codex ? ` cx cxt-${cxT}` : "") + ` age-${(M.paper || {}).age || 0}` + (M.lines ? ` ln-${M.lines}` : "") + (k ? " r" : " l")} style={st} dangerouslySetInnerHTML={{ __html: k ? `<p>Il éteignit sa lampe. Dans le noir, les phares de la rame ne faisaient aucune ombre.</p><p>— Qui est là ? demanda-t-il.</p><i class="n">2</i>` : sampleHtml(title) + '<i class="n">1</i>' }} />;
  return <div className={"msb-book" + (two ? "" : " one")}>{page(0)}{two && page(1)}</div>;
}

// le papier, choisi comme dans le Carnet (sert dans l'atelier du livre et dans le panneau « Papier »)
function PaperFields({ M, set }) {
  const P = M.paper || {}; const codex = M.jaq?.format === "codex"; const look = lookFrom(paperSpec(M) || { theme: "", over: {} });
  const setP = (k, v) => set({ paper: { ...P, [k]: v } });
  if (codex) return <><p className="msx-m">Un Codex a des pages de verre : leur matière (Lames, Cristal, Strates, Circuit…) se choisit dans « Le livre ».</p>
    <Lab>LA RÉGLURE</Lab><div className="msx-chips">{[["", "Uni"], ["ligne", "Ligné"], ["quadrille", "Quadrillé"], ["points", "Pointillé"]].map(([k, n]) => <Chip key={k || "u"} on={(M.lines || "") === k} onClick={() => set({ lines: k })}>{n}</Chip>)}</div></>;
  const base = look?.p || "#f3ecdd";
  return (
    <>
      <Lab>LA COULEUR DU PAPIER</Lab>
      <div className="msb-tones">
        <button className={!P.tone ? "on" : ""} onClick={() => setP("tone", "")} title="Celle de l'intérieur choisi"><i style={{ background: M.look ? (LOOKS[M.look]?.p || base) : "#f3ecdd" }} /><span>Auto</span></button>
        {PTONES.map(([k, n, c]) => <button key={k} className={P.tone === k ? "on" : ""} onClick={() => setP("tone", k)} data-testid={`ms-tone-${k}`}><i style={{ background: c }} /><span>{n}</span></button>)}
      </div>
      <Lab>LA TEXTURE</Lab>
      <div className="msb-texs">
        <button className={!P.tex ? "on" : ""} onClick={() => setP("tex", "")}><i className={"tex-" + (M.look ? LOOKS[M.look]?.tex || "plain" : "plain")} style={{ "--paper": base }} /><span>Auto</span></button>
        {PTEX.map(([k, n]) => <button key={k} className={P.tex === k ? "on" : ""} onClick={() => setP("tex", k)} data-testid={`ms-tex-${k}`}><i className={"tex-" + k} style={{ "--paper": base, "--acc": look?.acc || "#7a1a1a" }} /><span>{n}</span></button>)}
      </div>
      <Lab>L'ÂGE DU PAPIER</Lab>
      <div className="msx-chips">{PAGES_AGE.map(([k, n]) => <Chip key={k} on={(P.age || 0) === k} onClick={() => setP("age", k)} tid={`ms-age-${k}`}>{n}</Chip>)}</div>
      <Lab>LA RÉGLURE</Lab>
      <div className="msx-chips">{[["", "Uni"], ["ligne", "Ligné"], ["quadrille", "Quadrillé"], ["points", "Pointillé"]].map(([k, n]) => <Chip key={k || "u"} on={(M.lines || "") === k} onClick={() => set({ lines: k })} tid={`ms-lines-${k || "uni"}`}>{n}</Chip>)}</div>
      <p className="msx-m">Les lignes suivent la taille de ton texte.</p>
      <Lab>L'INTÉRIEUR · POLICES, ENCRE, ORNEMENTS</Lab>
      <p className="msx-m">Les identités des livres d'Alexandrie. Choisir une identité reprend son papier ; tu peux ensuite en changer la couleur et la texture.</p>
      <div className="msx-looks">
        <button className={!M.look ? "on" : ""} onClick={() => set({ look: "", paper: { age: P.age || 0 } })} data-testid="ms-look-none"><i style={{ background: "#f3ecdd", color: "#211c15" }}>Aa</i><b>Classique</b><small>Papier crème, Spectral</small></button>
        {Object.entries(LOOKS).map(([k, L]) => <button key={k} className={M.look === k ? "on" : ""} onClick={() => set({ look: k, paper: { age: P.age || 0 } })} data-testid={`ms-look-${k}`}><i style={{ background: L.p, color: L.ink, fontFamily: `"${L.d}"`, borderBottom: `3px solid ${L.acc}` }}>Aa</i><b>{k[0].toUpperCase() + k.slice(1)}</b><small>{LOOK_INFO[k] || ""}</small></button>)}
      </div>
    </>
  );
}

/* ---------- L'atelier du livre : créer un manuscrit, ou le relier à neuf, en le voyant ---------- */
const QUICK = [
  ...JAQ_PRESETS.filter((x) => x.k !== "cassette").map((x) => ({ k: x.k, n: x.label, h: x.hint, v: { format: "livre", ...x.v }, sw: { background: x.v.color, borderTop: x.v.bande === "oui" ? `5px solid ${x.v.bandeC}` : undefined } })),
  ...RELIURES.map((r) => ({ k: "rel-" + r.k, n: r.label, h: r.hint, v: { format: "livre", reliure: r.k }, sw: { background: r.sw } })),
  ...CODEX_TEX.map((x) => ({ k: "cx-" + x.k, n: "Codex · " + x.label, h: x.hint, v: { format: "codex", codex: x.k }, sw: { background: x.sw } })),
];
function BookAtelier({ store, ms = null, onClose, onDone }) {
  const M0 = ms?.fields.manuscrit || {};
  const [d, setD] = useState(() => ({ title: ms?.title || "", jaq: M0.jaq || { format: "livre", ...JAQ_PRESETS[0].v }, look: M0.look || "", paper: M0.paper || {}, lines: M0.lines || "", cover: M0.cover || "", goal: M0.goal ?? 80000 }));
  const [open, setOpen] = useState(ms ? "papier" : "titre"); const [view, setView] = useState(ms ? "page" : "livre"); const [busy, setBusy] = useState(false); const [coverDlg, setCoverDlg] = useState(false);
  const set = (o) => setD((x) => ({ ...x, ...o }));
  const setSp = (f) => setD((x) => ({ ...x, jaq: typeof f === "function" ? f(x.jaq) : f }));
  useSpineFont(d.jaq.font);
  const b = { id: ms ? "ms:" + ms.id : "ms:new", title: d.title.trim() || "Ton livre", room: "atelier", mine: true, kind: "ROMAN", house: "MANUSCRIT", format: d.jaq.format === "codex" ? "codex" : "livre", spine: d.jaq, words: 6000, cote: "MS" };
  const Mv = { jaq: d.jaq, look: d.look, paper: d.paper, lines: d.lines };
  const sec = (k, label, sum, body, v) => (
    <div className={"msb-sec" + (open === k ? " open" : "")} key={k}>
      <button className="msb-h" onClick={() => { setOpen(open === k ? null : k); if (v) setView(v); }} data-testid={`ms-sec-${k}`}><b>{label}</b><span>{sum}</span><IoChevronDown size={16} /></button>
      {open === k && <div className="msb-b">{body}</div>}
    </div>);
  const tone = PTONES.find((x) => x[0] === d.paper.tone); const tex = PTEX.find((x) => x[0] === d.paper.tex);
  const save = async () => { if (busy) return; setBusy(true); const title = d.title.trim() || "Sans titre"; const jaq = jaqClean(d.jaq) || { format: "livre" };
    try {
      if (ms) { await store.saveMs({ ...ms, title, fields: { ...ms.fields, manuscrit: { ...ms.fields.manuscrit, jaq, look: d.look, paper: d.paper, lines: d.lines, cover: d.cover } } }); toast("Livre relié à neuf"); onDone && onDone(ms); }
      else { const m = await store.createMs({ title, goal: Math.max(0, Math.min(2000000, Number(d.goal) || 0)), daily: 500, jaq, look: d.look, paper: d.paper, lines: d.lines }); if (d.cover) await store.saveMs({ ...m, fields: { ...m.fields, manuscrit: { ...m.fields.manuscrit, cover: d.cover } } }); onDone && onDone(m); }
    } catch (_) { toast.error("Le manuscrit n'a pas pu être enregistré"); setBusy(false); } };
  return createPortal(
    <div className="msb" role="dialog" aria-modal="true" aria-label="L'atelier du livre" data-testid="ms-atelier">
      <header className="msb-top">
        <button className="ax-rb msx-ib" onClick={onClose} aria-label="Fermer"><IoArrowBack size={16} /></button>
        <div className="msx-tt"><span className="mono">{ms ? "RELIER · 装丁" : "NOUVEAU MANUSCRIT · 稿"}</span><b>L'atelier du livre</b></div>
        <span className="grow" />
        <button className="msx-pri" onClick={save} disabled={busy} data-testid="ms-create">{busy ? "…" : ms ? "Enregistrer" : "Commencer à écrire"}</button>
      </header>
      <div className="msb-prev">
        <div className="msb-seg" role="tablist"><button className={view === "livre" ? "on" : ""} onClick={() => setView("livre")} data-testid="ms-view-livre">Le livre</button><button className={view === "page" ? "on" : ""} onClick={() => setView("page")} data-testid="ms-view-page">Les pages</button></div>
        <div className="msb-stage">{view === "livre" ? <JaqPreview b={b} sp={d.jaq} cover={d.cover} big /> : <PagePreview M={Mv} title={d.title.trim()} two={window.innerWidth >= 760} />}</div>
      </div>
      <div className="msb-opts">
        {sec("titre", "Le titre", d.title.trim() || "—", <input className="ax-in msx-wide" autoFocus={!ms} value={d.title} maxLength={160} onChange={(e) => set({ title: e.target.value })} placeholder="Le titre de ton livre" data-testid="ms-title" />, "livre")}
        {sec("modele", "Modèles prêts", `${QUICK.length} livres`, <div className="jq-cards msx-models">{QUICK.map((x) => { const on = Object.entries(x.v).every(([kk, v]) => (d.jaq[kk] || "") === v); return <button type="button" key={x.k} className={on ? "on" : ""} onClick={() => setSp(x.v)} data-testid={`ms-model-${x.k}`}><i style={x.sw} /><b>{x.n}</b><small>{x.h}</small></button>; })}</div>, "livre")}
        {sec("jaq", "Jaquette, reliure, Codex", d.jaq.format === "codex" ? "Codex" : d.jaq.reliure && d.jaq.reliure !== "aucune" ? "Reliure " + (RELIURES.find((r) => r.k === d.jaq.reliure)?.label || "") : "Jaquette", <JaquetteFields b={b} sp={d.jaq} setSp={setSp} formats={["livre", "codex"]} />, "livre")}
        {sec("cover", "L'image de couverture", d.cover ? "Choisie" : "Aucune", <><p className="msx-m">Une image de ton Drive, de ton ordinateur ou d'un lien : elle habille la jaquette et la tranche.</p><button className="ax-ghost msx-wide" onClick={() => setCoverDlg(true)}><IoImageOutline size={15} /> {d.cover ? "Changer l'image" : "Choisir une image"}</button>{d.cover && <button className="ax-ghost msx-wide" onClick={() => set({ cover: "" })}><IoTrashOutline size={15} /> Retirer l'image</button>}</>, "livre")}
        {sec("papier", "Le papier", d.jaq.format === "codex" ? "Pages de verre" : [tone?.[1] || "Auto", tex?.[1] || "", ["Neuf", "Jauni", "Ancien"][d.paper.age || 0], d.look ? d.look[0].toUpperCase() + d.look.slice(1) : ""].filter(Boolean).join(" · "), <PaperFields M={Mv} set={set} />, "page")}
        {!ms && sec("goal", "Objectif", d.goal ? fmtN(d.goal) + " mots" : "Aucun", <label className="msx-f"><span className="mono">MOTS POUR TOUT LE LIVRE (0 : SANS OBJECTIF)</span><input className="ax-in" type="number" min="0" step="1000" value={d.goal} onChange={(e) => set({ goal: e.target.value })} /></label>)}
      </div>
      {coverDlg && <CoverDialog b={b} current={d.cover} onClose={() => setCoverDlg(false)} onSave={(u) => { setCoverDlg(false); set({ cover: u || "" }); }} />}
    </div>, document.querySelector(".at-root") || document.body);
}

/* ---------- Les chapitres d'un manuscrit (chaque chapitre : son titre et ses scènes) ---------- */
function chaptersOf(plan) { const out = []; let cur = null; for (const n of plan) { if (n.type === "chapter") { cur = { node: n, scenes: [] }; out.push(cur); } else if (n.type === "scene" && cur) cur.scenes.push(n); } return out; }
// un plan sans chapitre au début (des scènes seules) reçoit un premier chapitre, pour écrire dans des pages
function normPlan(plan) { const p = [...(plan || [])]; const i = p.findIndex((n) => n.type !== "part"); if (i < 0 || p[i].type !== "chapter") p.splice(i < 0 ? p.length : i, 0, { id: uid(), type: "chapter", title: "Chapitre 1" }); return p; }
const ytCard = (id) => `<div class="ms-yt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.3v5.4l4.6-2.7z" fill="currentColor"/></svg><span>Vidéo YouTube</span><small>youtu.be/${esc(id)}</small></div>`;
function chapterHtml(ch, scenes, read) {
  let h = `<h1 class="ms-ch">${esc(ch.node.title || "Chapitre")}</h1>`;
  ch.scenes.forEach((n, i) => { const sc = scenes.get(n.id); const body = (cleanHtml(sc?.content || "") || "<p><br></p>").replace(/<p><\/p>/g, "<p><br></p>");
    h += read ? (i ? '<p class="ms-sep">✦</p>' : "") : `<h2 class="ms-sc" data-sc="${esc(n.id)}">${esc(n.title || sc?.title || "Scène")}</h2>`; h += body; });
  if (!ch.scenes.length) h += "<p><br></p>";
  return h;
}
// le texte d'un chapitre, découpé en scènes à chaque titre de scène (ce qui précède le premier va dans la première)
function splitFlow(flow) {
  const out = { title: "", scenes: [] }; let cur = null; const lead = [];
  [...flow.childNodes].forEach((c) => {
    if (c.nodeType === 1 && c.matches("h1.ms-ch")) { out.title = c.textContent.trim(); return; }
    if (c.nodeType === 1 && c.tagName === "H2") { cur = { id: c.dataset.sc || "", title: c.textContent.trim() || "Scène", el: c, html: "" }; out.scenes.push(cur); return; }
    const html = c.nodeType === 1 ? c.outerHTML : c.nodeType === 3 && c.data.trim() ? `<p>${esc(c.data)}</p>` : "";
    if (cur) cur.html += html; else lead.push(html);
  });
  if (lead.join("").replace(/<p><br><\/p>|<p><\/p>/g, "").trim()) { if (out.scenes.length) out.scenes[0].html = lead.join("") + out.scenes[0].html; else out.scenes.push({ id: "", title: "Scène", el: null, html: lead.join("") }); }
  out.scenes.forEach((s) => { s.html = cleanHtml(s.html.replace(/<figure[^>]*data-yt="([\w-]{11})"[^>]*>([\s\S]*?)<\/figure>/g, (m, id, inner) => `<figure class="l ms-ytf" data-yt="${id}">${(inner.match(/<figcaption[\s\S]*?<\/figcaption>/) || [""])[0]}</figure>`)); });
  return out;
}

/* ---------- Le bureau : écrire dans le livre ---------- */
const readUi = () => { try { return { mode: "livre", ...JSON.parse(localStorage.getItem("nx-ms-ui") || "{}") }; } catch (_) { return { mode: "livre" }; } };
function Writer({ store, ms, radio, hidden = false, onBack, onRead }) {
  const msR = useRef(ms); msR.current = ms; const M = ms.fields.manuscrit;
  const plan = useMemo(() => normPlan(M.plan), [M.plan]);
  const chs = useMemo(() => chaptersOf(plan), [plan]);
  const txt = { ...DEF_TEXT, ...(M.text || {}) }; const txtR = useRef(txt); txtR.current = txt;
  const jaq = M.jaq || {}; const codex = jaq.format === "codex"; const cxT = codex ? cxTex(jaq) : ""; const cxF = cxT ? cxFam(cxT) : "";
  const look = useMemo(() => { const sp = paperSpec(M); return sp ? lookFrom(sp) : null; }, [M.look, M.paper]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { [look?.d, look?.r].filter((f) => f && WEB_FONTS.includes(f)).forEach((f) => { const id = "ms-wf-" + f.replace(/ /g, "-"); if (document.getElementById(id)) return; const l = document.createElement("link"); l.id = id; l.rel = "stylesheet"; l.href = fontHref(f); document.head.appendChild(l); }); }, [look]);
  const [ui, setUi] = useState(readUi); const setU = (k, v) => setUi((u) => { const n = { ...u, [k]: v }; try { localStorage.setItem("nx-ms-ui", JSON.stringify(n)); } catch (_) { /* rien */ } return n; });
  const mode = ui.mode;
  const [ci, setCi] = useState(() => Math.min(Math.max(0, M.last?.ci || 0), Math.max(0, chs.length - 1)));
  const ciR = useRef(ci); ciR.current = ci;
  const [read, setRead] = useState(false); const [imm, setImm] = useState(false); const [panel, setPanel] = useState(null); const [pgS, setPgS] = useState({ pg: 0, pc: 1, nv: 2 });
  const [writing, setWriting] = useState(false); const [bub, setBub] = useState(null); const [fig, setFig] = useState(null); const [saved, setSaved] = useState(""); const [picker, setPicker] = useState(null);
  const [sound, setSound] = useState(() => { try { return localStorage.getItem("nx-ms-son") !== "0"; } catch (_) { return true; } }); const soundR = useRef(sound); soundR.current = sound;
  const [counts, setCounts] = useState({});
  const R = { root: useRef(null), body: useRef(null), stage: useRef(null), book: useRef(null), clip: useRef(null), inner: useRef(null), papers: useRef(null), flow: useRef(null), measure: useRef(null), top: useRef(null), fmt: useRef(null) };
  const W = useRef(null); const lastRange = useRef(null); const lastBlock = useRef(null);

  /* --- enregistrer : le manuscrit (plan, titres, réglages) et les scènes touchées --- */
  const saveMs = useCallback((patch) => { const m = msR.current; const n = { ...m, fields: { ...m.fields, manuscrit: { ...m.fields.manuscrit, ...patch } } }; msR.current = n; return store.saveMs(n).catch(() => toast.error("Le manuscrit n'a pas pu être enregistré")); }, [store]);
  const queue = useRef(Promise.resolve()); const dirty = useRef(false); const saveT = useRef(0); const wordsR = useRef(null);
  const flush = useCallback(() => { if (!dirty.current) return queue.current; dirty.current = false; clearTimeout(saveT.current); const fl = R.flow.current; if (!fl || read) return queue.current;
    const ch = chaptersOf(normPlan(msR.current.fields.manuscrit.plan))[ciR.current]; if (!ch) return queue.current;
    const parts = splitFlow(fl);
    queue.current = queue.current.then(async () => {
      const m = msR.current; const p = normPlan(m.fields.manuscrit.plan); const ci0 = p.findIndex((n) => n.id === ch.node.id); if (ci0 < 0) return;
      let end = ci0 + 1; while (end < p.length && p[end].type === "scene") end++;
      const old = p.slice(ci0 + 1, end); const keep = new Map(old.map((n) => [n.id, n])); const nodes = []; let nw = 0;
      for (const s of parts.scenes) {
        let sc = s.id && store.scenes.get(s.id);
        if (!sc) { sc = await store.createScene(m, s.title, s.html); if (s.el) s.el.dataset.sc = sc.id; }
        else if (sc.content !== s.html || sc.title !== s.title) await store.saveScene({ ...sc, title: s.title, content: s.html });
        nodes.push({ ...(keep.get(sc.id) || { status: "brouillon" }), id: sc.id, type: "scene", title: s.title }); keep.delete(sc.id); nw += words(s.html);
      }
      for (const id of keep.keys()) { const sc = store.scenes.get(id); if (sc) store.removeScene(sc).catch(() => {}); }
      p.splice(ci0, end - ci0, { ...p[ci0], title: parts.title || p[ci0].title }, ...nodes);
      // le compteur du jour : les mots gagnés depuis le dernier enregistrement
      const stats = { ...(m.fields.manuscrit.stats || {}) }; const prev = wordsR.current ?? nw; const d = nw - prev; wordsR.current = nw; if (d) { const k = today(); stats[k] = Math.max(0, (stats[k] || 0) + d); }
      await saveMs({ plan: p, stats, last: { ci: ciR.current, pg: W.current ? W.current.S.pg : 0 } }); setSaved("Enregistré");
    }).catch(() => { toast.error("Le texte n'a pas pu être enregistré"); });
    return queue.current; }, [store, saveMs, read]); // eslint-disable-line react-hooks/exhaustive-deps
  const markDirty = () => { dirty.current = true; setSaved("…"); clearTimeout(saveT.current); saveT.current = setTimeout(flush, 900); };
  useEffect(() => () => { flush(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (JSON.stringify(plan) !== JSON.stringify(M.plan || [])) saveMs({ plan }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* --- le moteur des pages --- */
  const heads = (i, S) => { const off = chs.slice(0, ciR.current).reduce((a, c) => a + Math.ceil((counts[c.node.id] || 1) / S.nv) * S.nv, 0); const ch = chs[ciR.current]; return [i === 0 ? "" : S.nv === 2 && i % 2 === 0 ? (msR.current.title || "") : (ch?.node.title || ""), String(off + i + 1)]; };
  const headsR = useRef(heads); headsR.current = heads;
  const sfx = useMemo(() => makeSound(() => codex, () => soundR.current), [codex]);
  useLayoutEffect(() => {
    const w = createWriter({ root: R.root.current, body: R.body.current, stage: R.stage.current, book: R.book.current, clip: R.clip.current, inner: R.inner.current, papers: R.papers.current, flow: R.flow.current, measure: R.measure.current },
      { onChange: (s) => setPgS({ pg: s.pg, pc: s.pc, nv: s.nv }), sound: sfx, heads: (i, S) => headsR.current(i, S), onEdge: (d) => goCh(ciR.current + d, d < 0), barH: () => R.fmt.current?.offsetHeight || 0, topH: () => R.top.current?.getBoundingClientRect().bottom || 56 });
    W.current = w; return () => w.destroy(); }, [sfx]); // eslint-disable-line react-hooks/exhaustive-deps
  const cfg = () => ({ mode, size: txt.size, lhr: txt.lh, lines: ["ligne", "quadrille", "points"].includes(M.lines) ? M.lines : "", ratio: 4 / 3 });
  const relayout = (keepPg = true) => { const w = W.current; if (!w) return; const k = keepPg && w.S.pc ? w.S.pg / w.S.pc : 0; w.layout(cfg()); if (keepPg) w.setPg(Math.round(k * w.S.pc)); measureAll(); };
  const measureAll = () => { const w = W.current; if (!w) return; const c = {}; chs.forEach((ch, i) => { c[ch.node.id] = i === ciR.current ? w.S.pc : w.measure(chapterHtml(ch, store.scenes, read)); }); setCounts(c); setTimeout(() => w.heads(), 0); };
  const decorate = () => { const fl = R.flow.current; const h = fl.querySelector("h1.ms-ch"); if (h) h.dataset.kick = "Chapitre " + (ciR.current + 1);
    fl.querySelectorAll("figure").forEach((f) => { f.contentEditable = "false"; const yt = f.dataset.yt; if (yt && !f.querySelector(".ms-yt")) f.insertAdjacentHTML("afterbegin", ytCard(yt)); let cap = f.querySelector("figcaption"); if (!cap) { cap = document.createElement("figcaption"); f.append(cap); } cap.contentEditable = read ? "false" : "true"; }); };
  const loadCh = (i, pg = 0) => { const w = W.current; const ch = chs[i]; if (!w || !ch) return; ciR.current = i; w.load(chapterHtml(ch, store.scenes, read), pg); decorate(); w.paginate(true); if (pg) w.setPg(pg); wordsR.current = ch.scenes.reduce((a, n) => a + words(store.scenes.get(n.id)?.content), 0); };
  useLayoutEffect(() => { const w = W.current; if (!w) return; w.layout(cfg()); loadCh(ci, M.last?.ci === ci ? M.last?.pg || 0 : 0); measureAll(); }, [mode, read]); // eslint-disable-line react-hooks/exhaustive-deps
  // un manuscrit tout neuf : le curseur attend déjà dans la première scène
  useEffect(() => { const t = setTimeout(() => { if (wordsR.current || read) return; const fl = R.flow.current; const p = fl && [...fl.querySelectorAll("p")].pop(); if (!p) return; const r = document.createRange(); r.selectNodeContents(p); r.collapse(false); fl.focus(); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }, 400); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { relayout(); }, [txt.size, txt.lh, M.lines]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { let t; const on = () => { if (!W.current) return; placeFmt(); const vv = window.visualViewport; if (vv && window.innerWidth < 760 && vv.height < window.innerHeight - 120) { W.current.liftCheck(); return; } clearTimeout(t); t = setTimeout(() => relayout(), 180); }; window.addEventListener("resize", on); return () => { window.removeEventListener("resize", on); clearTimeout(t); }; }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { W.current?.setRead(read); }, [read]);

  const goCh = async (i, end = false) => { if (i < 0 || i >= chs.length || i === ciR.current) return; await flush(); const b = R.book.current; b.classList.add("fade"); sfx.rustle(0.8); setTimeout(() => { setCi(i); ciR.current = i; loadCh(i, end ? 1e6 : 0); b.classList.remove("fade"); setTimeout(() => sfx.land(), 150); }, 200); };
  const turn = (d) => { const w = W.current; if (!w) return; if (!w.turn(d)) goCh(ciR.current + d, d < 0); };
  const addCh = async () => { await flush(); const p = normPlan(msR.current.fields.manuscrit.plan); const n = chaptersOf(p).length + 1; p.push({ id: uid(), type: "chapter", title: "Chapitre " + n, state: "brouillon" }); await saveMs({ plan: p }); toast("Nouveau chapitre : son titre s'écrit sur sa première page"); };
  const prevLen = useRef(chs.length); useEffect(() => { if (chs.length > prevLen.current) { const i = chs.length - 1; setCi(i); ciR.current = i; loadCh(i, 0); measureAll(); } prevLen.current = chs.length; }, [chs.length]); // eslint-disable-line react-hooks/exhaustive-deps

  /* --- la barre d'écriture, la bulle, les images --- */
  const placeFmt = () => { const bar = R.fmt.current; if (!bar) return; if (window.innerWidth < 760) { const vv = window.visualViewport; bar.style.top = ((vv ? vv.offsetTop + vv.height : window.innerHeight) - bar.offsetHeight) + "px"; bar.style.bottom = "auto"; } else { bar.style.top = ""; bar.style.bottom = ""; } };
  useLayoutEffect(placeFmt);
  const exec = (cmd, val) => { R.flow.current.focus(); if (lastRange.current && !R.flow.current.contains(window.getSelection().anchorNode)) { const s = window.getSelection(); s.removeAllRanges(); s.addRange(lastRange.current); } try { document.execCommand("styleWithCSS", false, cmd === "hiliteColor"); } catch (_) { /* rien */ } document.execCommand(cmd, false, val); markDirty(); W.current.follow(); };
  const block = (tag) => { const s = window.getSelection(); if (!s.rangeCount) return; let n = s.anchorNode; const fl = R.flow.current; while (n && n.parentNode !== fl) n = n.parentNode; if (n && n.matches && n.matches("h1.ms-ch")) return; exec("formatBlock", n && n.tagName === tag.toUpperCase() ? "P" : tag); };
  const sceneBreak = () => { R.flow.current.focus(); document.execCommand("insertHTML", false, `<h2 class="ms-sc">Nouvelle scène</h2><p><br></p>`); markDirty(); W.current.follow(); };
  const curSize = () => { const s = window.getSelection(); if (!s.rangeCount) return txt.size; let n = s.anchorNode; if (n && n.nodeType === 1 && n.childNodes[s.anchorOffset]) n = n.childNodes[s.anchorOffset]; if (n && n.nodeType === 3) n = n.parentElement; return n && R.flow.current.contains(n) ? Math.round(parseFloat(getComputedStyle(n).fontSize)) : txt.size; };
  const setSize = (px) => { px = Math.max(8, Math.min(96, Math.round(px))); const fl = R.flow.current; const s = window.getSelection(); if ((!s.rangeCount || !fl.contains(s.anchorNode)) && lastRange.current) { s.removeAllRanges(); s.addRange(lastRange.current); } if (!s.rangeCount) return; fl.focus();
    if (s.isCollapsed) { let n = s.anchorNode; while (n && n.parentNode !== fl) n = n.parentNode; if (!n || n.nodeType !== 1) return; const r = document.createRange(); r.selectNodeContents(n); s.removeAllRanges(); s.addRange(r); }
    try { document.execCommand("styleWithCSS", false, false); } catch (_) { /* rien */ } document.execCommand("fontSize", false, "7"); const made = [];
    fl.querySelectorAll('font[size="7"]').forEach((f) => { const sp = document.createElement("span"); sp.style.fontSize = px + "px"; while (f.firstChild) sp.append(f.firstChild); f.replaceWith(sp); made.push(sp); sp.querySelectorAll("span[style*='font-size']").forEach((x) => { x.style.fontSize = ""; if (!x.getAttribute("style")) x.replaceWith(...x.childNodes); }); });
    if (made.length) { const r = document.createRange(); r.setStartBefore(made[0]); r.setEndAfter(made[made.length - 1]); s.removeAllRanges(); s.addRange(r); lastRange.current = r.cloneRange(); }
    markDirty(); W.current.follow(); setBub((b) => (b ? { ...b, n: (b.n || 0) + 1 } : b)); };
  const fix = (all) => { const fl = R.flow.current; const s = window.getSelection(); const rng = !all && s.rangeCount && !s.isCollapsed ? s.getRangeAt(0) : null; const tw = document.createTreeWalker(fl, NodeFilter.SHOW_TEXT); let tot = 0; let nd;
    while ((nd = tw.nextNode())) { if (rng && !rng.intersectsNode(nd)) continue; if (nd.parentElement.closest("figure,h2.ms-sc")) continue; const [t, n] = typoFr(nd.data); if (t !== nd.data) { nd.data = t; tot += n; } }
    markDirty(); setBub(null); toast(tot ? `${tot} correction${tot > 1 ? "s" : ""} : espaces, apostrophes, guillemets` : "Rien à corriger, la typographie est propre"); };
  const placeNode = (html) => { const fl = R.flow.current; let at = null; const s = window.getSelection(); if (s.rangeCount && fl.contains(s.anchorNode)) { at = s.anchorNode; while (at && at.parentNode !== fl) at = at.parentNode; } if (!at) at = lastBlock.current && fl.contains(lastBlock.current) ? lastBlock.current : fl.lastElementChild; if (at && at.matches && at.matches("h1.ms-ch")) at = at.nextElementSibling || at;
    const box = document.createElement("div"); box.innerHTML = cleanHtml(html) + "<p><br></p>"; const nodes = [...box.childNodes]; if (at) at.after(...nodes); else fl.append(...nodes); decorate(); markDirty(); W.current.paginate(); setTimeout(() => W.current.reveal(nodes[0]), 60); };
  const insertImg = (url) => { if (!url) return; placeNode(`<figure class="m"><img src="${esc(url)}" alt=""><figcaption></figcaption></figure>`); };
  const insertYt = (u) => { const id = ytId(u); if (!id) { toast("Ce lien n'est pas une vidéo YouTube"); return false; } placeNode(`<figure class="l ms-ytf" data-yt="${id}"><figcaption></figcaption></figure>`); return true; };
  const removeFig = (f) => { f.remove(); setFig(null); markDirty(); W.current.paginate(true); toast("Image retirée"); };

  /* --- les gestes et le texte --- */
  useEffect(() => {
    const fl = R.flow.current;
    const onInput = () => { markDirty(); W.current.follow(); if (!read) setWriting(true); };
    const onKey = (e) => { if (e.key === "PageDown") { e.preventDefault(); turn(1); return; } if (e.key === "PageUp") { e.preventDefault(); turn(-1); return; }
      if (!txtR.current.typing || mode !== "machine" || !soundR.current) return; if (e.key === "Enter") typewriter.ret(0.8); else if (e.key === " ") typewriter.space(0.8); else if (e.key === "Backspace") typewriter.back(0.8); else if (e.key.length === 1) typewriter.key(0.8); };
    // coller : du texte seulement, jamais le code d'une autre page
    const onPaste = (e) => { e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData("text/plain") || ""; const html = textToHtml(t); document.execCommand("insertHTML", false, html || esc(t)); markDirty(); W.current.follow(); };
    const onDrop = (e) => e.preventDefault();
    const onClick = (e) => { const f = e.target.closest("figure"); if (f && !e.target.closest("figcaption") && !read) { e.preventDefault(); setFig({ el: f, r: f.getBoundingClientRect() }); } else setFig(null); };
    const onFocus = () => { if (!read) setWriting(true); };
    const onBlur = () => setTimeout(() => { const a = document.activeElement; if (!fl.contains(a) && !R.fmt.current?.contains(a) && !a?.closest?.(".msx-bub")) setWriting(false); }, 180);
    fl.addEventListener("input", onInput); fl.addEventListener("keydown", onKey); fl.addEventListener("paste", onPaste); fl.addEventListener("drop", onDrop); fl.addEventListener("click", onClick); fl.addEventListener("focus", onFocus); fl.addEventListener("blur", onBlur);
    const onSel = () => { const s = window.getSelection(); if (s.rangeCount && fl.contains(s.anchorNode)) { lastRange.current = s.getRangeAt(0).cloneRange(); let n = s.anchorNode; while (n && n.parentNode !== fl) n = n.parentNode; if (n) lastBlock.current = n; W.current.follow(); }
      if (document.activeElement?.closest?.(".msx-bub")) return;
      if (read || !s.rangeCount || s.isCollapsed || !fl.contains(s.anchorNode) || !fl.contains(s.focusNode)) { setBub(null); return; } const r = s.getRangeAt(0).getBoundingClientRect(); setBub((b) => ({ r, n: b?.n || 0 })); };
    document.addEventListener("selectionchange", onSel);
    const onKeyW = (e) => { if (e.key === "Escape") { if (imm) setImm(false); else if (panel) setPanel(null); else setFig(null); } if (document.activeElement !== fl && !e.target.closest?.("input,textarea,select")) { if (e.key === "ArrowRight" || e.key === "PageDown") turn(1); if (e.key === "ArrowLeft" || e.key === "PageUp") turn(-1); } };
    window.addEventListener("keydown", onKeyW);
    return () => { fl.removeEventListener("input", onInput); fl.removeEventListener("keydown", onKey); fl.removeEventListener("paste", onPaste); fl.removeEventListener("drop", onDrop); fl.removeEventListener("click", onClick); fl.removeEventListener("focus", onFocus); fl.removeEventListener("blur", onBlur); document.removeEventListener("selectionchange", onSel); window.removeEventListener("keydown", onKeyW); };
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const openPanel = (k) => { flush(); setPanel((p) => (p === k ? null : k)); setWriting(false); };
  const back = async () => { await flush(); onBack(); };
  const off = chs.slice(0, ci).reduce((a, c) => a + Math.ceil((counts[c.node.id] || 1) / pgS.nv) * pgS.nv, 0); const total = chs.reduce((a, c) => a + Math.ceil((counts[c.node.id] || 1) / pgS.nv) * pgS.nv, 0);
  const pa = off + pgS.pg + 1; const pb = Math.min(off + pgS.pg + pgS.nv, off + pgS.pc);
  const phone = typeof window !== "undefined" && window.innerWidth < 760;
  const numTxt = mode !== "livre" ? `Ch. ${ci + 1} / ${chs.length}` : (pgS.nv === 2 && pb > pa ? `p. ${pa}–${pb}` : `p. ${pa}`) + ` / ${total || "…"}`;
  const fontF = TFONTS[mode === "machine" ? "machine" : txt.font]?.[2] || "";
  const cls = "ax-reader lb msx" + (codex ? ` cx-r cxt-${cxT} cxf-${cxF}` : "") + (look ? ` has-look look-${look.key} tex-${look.tex}` + (look.dark ? " look-dark" : " look-light") : "") + (imm ? " imm" : "") + (hidden ? " msx-hidden" : "") + (codex ? "" : ` age-${(M.paper || {}).age || 0}`) + (writing && !read ? " writing" : "") + (read ? " ms-read" : "") + (txt.indent ? " ms-indent" : "") + " m-" + mode + (pgS.nv === 1 || mode !== "livre" ? " ms-one" : "") + (mode !== "livre" ? " ms-scroll" : "") + (mode === "machine" ? " ms-machine" : "");
  const style = { "--h": M.hue ?? 12, ...(look ? { "--bk-d": `"${look.d}"`, "--bk-r": `"${look.r}"`, "--paper": look.p, "--paper-2": look.p2, "--paper-3": look.p3, "--ink": look.ink, "--ink-2": look.ink2, "--acc": look.acc, "--orn": `"${look.orn}"` } : {}), "--mf": fontF || "var(--bk-r, var(--ax-read, Spectral)), var(--ax-read, Georgia), serif", "--malign": txt.align === "left" ? "left" : "justify" };
  const atStart = pgS.pg === 0 && ci === 0; const atEnd = pgS.pg + pgS.nv >= pgS.pc && ci === chs.length - 1;
  const railBtn = (k, label, Icon, fn, on) => <button key={k} className={on ? "on" : ""} onClick={fn} data-testid={`ms-rail-${k}`}><Icon size={20} /><span>{label}</span></button>;

  return createPortal(
    <div ref={R.root} className={cls} style={style} data-testid="ms-writer" role="dialog" aria-modal="true" aria-label={ms.title}>
      <header ref={R.top} className="msx-top">
        <button className="ax-rb msx-ib" onClick={back} title="Ranger le manuscrit" aria-label="Retour à tes manuscrits" data-testid="ms-back"><IoArrowBack size={16} /></button>
        <div className="msx-tt"><span className="mono">{read ? "LECTURE" : "MANUSCRIT"} · {phone ? `CH. ${ci + 1}/${chs.length}` : `CHAPITRE ${ci + 1} / ${chs.length}`}</span><b>{ms.title}</b></div>
        <span className="grow" />
        <span className="msx-saved mono">{saved}</span>
        <div className="msx-pager">
          {mode === "livre" && <button className="ax-rb msx-ib" onClick={() => { if (W.current.S.pg === 0 && ci > 0 && read) goCh(0); else W.current.jump(0); }} title="Revenir au début du chapitre" aria-label="Revenir au début" data-testid="ms-start"><IoPlaySkipBackOutline size={15} /></button>}
          <button className="ax-rb msx-ib" disabled={atStart && mode === "livre"} onClick={() => (mode === "livre" ? turn(-1) : goCh(ci - 1))} aria-label={mode === "livre" ? "Page précédente" : "Chapitre précédent"} data-testid="ms-prev"><IoChevronBack size={16} /></button>
          <span className="msx-num mono" data-testid="ms-num">{numTxt}</span>
          <button className="ax-rb msx-ib" disabled={atEnd && mode === "livre"} onClick={() => (mode === "livre" ? turn(1) : goCh(ci + 1))} aria-label={mode === "livre" ? "Page suivante" : "Chapitre suivant"} data-testid="ms-next"><IoChevronForward size={16} /></button>
        </div>
        <button className="ax-rb msx-ib" onClick={() => { setImm(true); setPanel(null); }} title="Immersion : rien que la page" aria-label="Immersion" data-testid="ms-imm"><IoScanOutline size={16} /></button>
      </header>
      <div ref={R.body} className="msx-body">
        <div ref={R.stage} className="msx-stage">
          <div ref={R.book} className="msx-book">
            <div ref={R.clip} className="msx-clip"><div ref={R.inner} className="msx-inner"><div ref={R.papers} className="msx-papers" /><div ref={R.flow} className="msx-flow" contentEditable={!read} suppressContentEditableWarning spellCheck lang="fr" role="textbox" aria-multiline="true" aria-label="Le texte du chapitre" data-testid="ms-flow" /></div></div>
            <div className="msx-gutter" aria-hidden="true" />
            {mode === "machine" && <div className="msx-roller" aria-hidden="true"><i /><u /></div>}
            <div className="msx-tabs" role="tablist" aria-label="Chapitres">
              {chs.map((c, i) => <button key={c.node.id} role="tab" aria-selected={i === ci} className={"msx-tab" + (i === ci ? " on" : "")} data-t={c.node.title} aria-label={`Chapitre ${i + 1} : ${c.node.title}`} onClick={() => goCh(i)} data-testid={`ms-tab-${i}`}>{i + 1}</button>)}
              {!read && <button className="msx-tab add" title="Nouveau chapitre" aria-label="Nouveau chapitre" onClick={addCh} data-testid="ms-addch">+</button>}
            </div>
          </div>
        </div>
        {mode === "livre" && <><button className="msx-edge l" disabled={atStart} onClick={() => turn(-1)} aria-label="Page précédente"><IoChevronBack size={24} /></button><button className="msx-edge r" disabled={atEnd} onClick={() => turn(1)} aria-label="Page suivante"><IoChevronForward size={24} /></button></>}
        <div className="msx-measure" aria-hidden="true"><div ref={R.measure} className="msx-flow" /></div>
      </div>
      <nav className="msx-rail" aria-label="Outils du manuscrit">
        {railBtn("plan", "Plan", IoListOutline, () => openPanel("plan"), panel === "plan")}
        {railBtn("papier", "Papier", IoDocumentTextOutline, () => openPanel("papier"), panel === "papier")}
        {railBtn("texte", "Texte", IoTextOutline, () => openPanel("texte"), panel === "texte")}
        {railBtn("musique", "Musique", IoMusicalNotesOutline, () => openPanel("musique"), panel === "musique")}
        {!read && railBtn("images", "Images", IoImageOutline, () => openPanel("images"), panel === "images")}
        {railBtn("publier", "Publier", IoShareOutline, () => openPanel("publier"), panel === "publier")}
        <hr />
        {railBtn("lire", "Lire", IoEyeOutline, async () => { await flush(); setPanel(null); setWriting(false); onRead(); }, false)}
      </nav>
      {writing && !read && !panel && (
        <div ref={R.fmt} className="msx-fmt" role="toolbar" aria-label="Mise en forme" data-testid="ms-fmt" onMouseDown={(e) => { if (!e.target.closest("input")) e.preventDefault(); }}>
          <button onClick={() => exec("undo")} title="Annuler" aria-label="Annuler"><IoArrowUndo size={17} /></button>
          <button onClick={() => exec("redo")} title="Rétablir" aria-label="Rétablir"><IoArrowRedo size={17} /></button><i />
          <button onClick={() => exec("bold")} title="Gras" aria-label="Gras"><b>B</b></button>
          <button onClick={() => exec("italic")} title="Italique" aria-label="Italique"><em style={{ fontFamily: "serif", fontSize: 17 }}>I</em></button>
          <button onClick={() => exec("underline")} title="Souligné" aria-label="Souligné"><u>U</u></button><i />
          <SizeCtl get={curSize} set={setSize} /><i />
          <button onClick={sceneBreak} title="Nouvelle scène" data-testid="ms-scene"><IoAdd size={16} />{!phone && <span>Scène</span>}</button>
          <button onClick={() => { R.flow.current.focus(); document.execCommand("insertHTML", false, '<p class="ms-sep">✦</p><p><br></p>'); markDirty(); }} title="Un blanc dans la scène ✦" aria-label="Séparateur">✦</button>
          <button onClick={() => block("blockquote")} title="Citation" aria-label="Citation">«»</button>
          <button onClick={() => exec("insertUnorderedList")} title="Liste" aria-label="Liste"><IoListOutline size={17} /></button><i />
          <button onClick={() => setPicker("img")} title="Image" aria-label="Image"><IoImageOutline size={17} /></button>
          <button className="msx-done" onClick={() => { R.flow.current.blur(); window.getSelection().removeAllRanges(); setWriting(false); }}><IoCheckmark size={16} /><span>Terminé</span></button>
        </div>
      )}
      {bub && !read && <Bubble r={bub.r} key={bub.n} exec={exec} curSize={curSize} setSize={setSize} fix={() => fix(false)} illu={() => setPicker("img")} topH={() => R.top.current?.getBoundingClientRect().bottom || 56} />}
      {fig && <FigBar f={fig} onClose={() => setFig(null)} onSize={(k) => { fig.el.classList.remove("s", "m", "l"); fig.el.classList.add(k); markDirty(); W.current.paginate(true); setFig({ el: fig.el, r: fig.el.getBoundingClientRect() }); }}
        onCap={() => { const cap = fig.el.querySelector("figcaption"); setFig(null); cap.textContent = cap.textContent || "Légende"; const r = document.createRange(); r.selectNodeContents(cap); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); cap.focus(); markDirty(); }}
        onSwap={fig.el.querySelector("img") ? () => setPicker({ swap: fig.el }) : null} onRemove={() => removeFig(fig.el)} />}
      {panel && <aside className="msx-panel" data-testid={`ms-panel-${panel}`}>
        <div className="msx-ph"><h3>{{ plan: "Plan du manuscrit", papier: "Papier et reliure", texte: "Texte", musique: "Musique", images: "Images et vidéos", publier: "Publier" }[panel]}</h3><button className="ax-rb msx-ib" onClick={() => setPanel(null)} aria-label="Fermer"><IoClose size={16} /></button></div>
        <div className="msx-pb">
          {panel === "plan" && <PlanPanel ms={msR.current} chs={chs} ci={ci} counts={counts} scenes={store.scenes} read={read} flow={R.flow} goCh={goCh} W={W} addCh={addCh} saveMs={saveMs} store={store} flush={flush} onLoad={() => loadCh(ciR.current, 0)} close={() => setPanel(null)} />}
          {panel === "papier" && <><button className="msx-pri msx-wide" style={{ marginTop: 0 }} onClick={() => setPicker("relier")} data-testid="ms-open-relier"><IoColorPaletteOutline size={16} /> L'atelier du livre : reliure, couverture, papier</button><PaperFields M={M} set={(o) => saveMs(o)} /></>}
          {panel === "texte" && <TextPanel txt={txt} mode={mode} setMode={(m) => { flush(); setU("mode", m); }} saveText={(o) => saveMs({ text: { ...txtR.current, ...o } })} sound={sound} setSound={(v) => { setSound(v); try { localStorage.setItem("nx-ms-son", v ? "1" : "0"); } catch (_) { /* rien */ } }} fixAll={() => fix(true)} read={read} />}
          {panel === "musique" && <MusicPanel radio={radio} />}
          {panel === "images" && <ImagesPanel flow={R.flow} pick={() => setPicker("img")} yt={insertYt} reveal={(f) => W.current.reveal(f)} swap={(f) => setPicker({ swap: f })} remove={(f) => removeFig(f)} />}
          {panel === "publier" && <PublishPanel ms={msR.current} chs={chs} saveMs={saveMs} words={chs.reduce((a, c) => a + c.scenes.reduce((x, n) => x + words(store.scenes.get(n.id)?.content), 0), 0)} onRead={async () => { await flush(); onRead(); }} />}
        </div>
      </aside>}
      <button className="msx-immout" onClick={() => setImm(false)} title="Quitter l'immersion" aria-label="Quitter l'immersion"><IoClose size={18} /></button>
      {picker === "img" && <CoverDialog b={msBook(msR.current, store.scenes)} current="" onClose={() => setPicker(null)} onSave={(u) => { setPicker(null); insertImg(u); }} />}
      {picker?.swap && <CoverDialog b={msBook(msR.current, store.scenes)} current={picker.swap.querySelector("img")?.getAttribute("src") || ""} onClose={() => setPicker(null)} onSave={(u) => { const im = picker.swap.querySelector("img"); setPicker(null); if (u && im) { im.src = u; markDirty(); W.current.paginate(true); toast("Image remplacée"); } }} />}
      {picker === "relier" && <BookAtelier store={store} ms={msR.current} onClose={() => setPicker(null)} onDone={() => setPicker(null)} />}
    </div>, document.querySelector(".at-root") || document.body);
}

function SizeCtl({ get, set }) {
  const [v, setV] = useState(() => get());
  useEffect(() => { const on = () => { if (!document.activeElement?.classList?.contains("msx-szv")) setV(get()); }; document.addEventListener("selectionchange", on); return () => document.removeEventListener("selectionchange", on); }, [get]);
  return (
    <span className="msx-size">
      <button onClick={() => { const n = get() - 2; set(n); setV(n); }} title="Plus petit" aria-label="Plus petit">A−</button>
      <input className="msx-szv" type="number" min="8" max="96" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); set(+v); } }} onBlur={() => set(+v)} aria-label="Taille du passage en pixels" />
      <button onClick={() => { const n = get() + 2; set(n); setV(n); }} title="Plus grand" aria-label="Plus grand">A+</button>
    </span>
  );
}
function Bubble({ r, exec, curSize, setSize, fix, illu, topH }) {
  const ref = useRef(null); const [pos, setPos] = useState({ left: -999, top: -999 });
  useLayoutEffect(() => { const b = ref.current.getBoundingClientRect(); if (window.innerWidth < 760) setPos({ left: 8, top: topH() + 6 }); else setPos({ left: Math.max(8, Math.min(window.innerWidth - b.width - 8, r.left + r.width / 2 - b.width / 2)), top: r.top - b.height - 10 < 64 ? r.bottom + 10 : r.top - b.height - 10 }); }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={ref} className="msx-bub" style={pos} role="toolbar" aria-label="Sélection" data-testid="ms-bub" onMouseDown={(e) => { if (!e.target.closest("input")) e.preventDefault(); }}>
      <button onClick={() => exec("bold")} aria-label="Gras"><b>B</b></button><button onClick={() => exec("italic")} aria-label="Italique"><em style={{ fontFamily: "serif", fontSize: 17 }}>I</em></button><button onClick={() => exec("underline")} aria-label="Souligné"><u>U</u></button>
      <button onClick={() => exec("hiliteColor", "rgba(242,200,75,.55)")} title="Surligner" aria-label="Surligner"><span className="msx-hl">ab</span></button><i />
      <SizeCtl get={curSize} set={setSize} /><i />
      <button onClick={fix} data-testid="ms-fix"><IoSparklesOutline size={16} /><span>Corriger</span></button>
      <button onClick={illu}><IoImageOutline size={16} /><span>Illustrer</span></button>
    </div>
  );
}
function FigBar({ f, onSize, onCap, onSwap, onRemove }) {
  const ref = useRef(null); const [pos, setPos] = useState({ left: -999, top: -999 });
  useLayoutEffect(() => { const b = ref.current.getBoundingClientRect(); setPos({ left: Math.max(8, Math.min(window.innerWidth - b.width - 8, f.r.left + f.r.width / 2 - b.width / 2)), top: Math.max(64, f.r.top - b.height - 10) }); }, [f]);
  return (
    <div ref={ref} className="msx-bub msx-fig" style={pos} role="toolbar" aria-label="Image" data-testid="ms-figbar">
      {[["s", "Petite"], ["m", "Moyenne"], ["l", "Pleine largeur"]].map(([k, n]) => <button key={k} className={f.el.classList.contains(k) ? "on" : ""} onClick={() => onSize(k)}>{n}</button>)}<i />
      <button onClick={onCap}><IoCreateOutline size={15} /><span>Légende</span></button>
      {onSwap && <button onClick={onSwap}><IoSwapHorizontal size={15} /><span>Remplacer</span></button>}
      <button onClick={onRemove}><IoTrashOutline size={15} /><span>Retirer</span></button>
    </div>
  );
}

/* ---------- Les panneaux ---------- */
const Lab = ({ children }) => <p className="mono msx-lab">{children}</p>;
const Chip = ({ on, onClick, children, tid }) => <button className={"msx-chip" + (on ? " on" : "")} onClick={onClick} data-testid={tid}>{children}</button>;

function PlanPanel({ ms, chs, ci, counts, scenes, read, flow, goCh, W, addCh, saveMs, store, flush, onLoad, close }) {
  const [q, setQ] = useState(""); const [hits, setHits] = useState([]); const [del, setDel] = useState(null);
  const M = ms.fields.manuscrit; const wOf = (c) => c.scenes.reduce((a, n) => a + words(scenes.get(n.id)?.content), 0); const tot = chs.reduce((a, c) => a + wOf(c), 0); const day = (M.stats || {})[today()] || 0;
  useEffect(() => { const t = setTimeout(() => { const s = q.trim().toLocaleLowerCase("fr"); if (s.length < 2) { setHits([]); return; } const out = [];
    chs.forEach((c, i) => c.scenes.forEach((n) => { const d = new DOMParser().parseFromString(scenes.get(n.id)?.content || "", "text/html"); const t0 = d.body.textContent || ""; const tl = t0.toLocaleLowerCase("fr"); let k = tl.indexOf(s); let seen = 0; while (k >= 0 && seen < 3 && out.length < 30) { out.push({ i, a: t0.slice(Math.max(0, k - 40), k), m: t0.slice(k, k + s.length), z: t0.slice(k + s.length, k + s.length + 60), ch: c.node.title, n: seen }); seen++; k = tl.indexOf(s, k + s.length); } })); setHits(out); }, 160); return () => clearTimeout(t); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  const goHit = async (h) => { if (h.i !== ci) { await goCh(h.i); await new Promise((r) => setTimeout(r, 320)); } const fl = flow.current; const ql = q.trim().toLocaleLowerCase("fr"); const tw = document.createTreeWalker(fl, NodeFilter.SHOW_TEXT); let nd; let k = 0;
    while ((nd = tw.nextNode())) { if (nd.parentElement.closest("h1.ms-ch,h2.ms-sc,figure")) continue; const tl = nd.data.toLocaleLowerCase("fr"); let j = tl.indexOf(ql); while (j >= 0) { if (k++ === h.n) { const r = document.createRange(); r.setStart(nd, j); r.setEnd(nd, j + ql.length); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); if (window.innerWidth < 760) close(); W.current.reveal(r); return; } j = tl.indexOf(ql, j + 1); } } };
  const move = async (i, d) => { await flush(); const p = normPlan(M.plan); const blocks = []; let cur = null; const head = []; for (const n of p) { if (n.type === "chapter") { cur = [n]; blocks.push(cur); } else if (cur && n.type === "scene") cur.push(n); else if (!cur) head.push(n); else blocks.push([n]); }
    const chIdx = blocks.map((b, k) => (b[0].type === "chapter" ? k : -1)).filter((k) => k >= 0); const a = chIdx[i]; const b = chIdx[i + d]; if (a == null || b == null) return; [blocks[a], blocks[b]] = [blocks[b], blocks[a]];
    await saveMs({ plan: [...head, ...blocks.flat()] }); if (i === ci) goCh(i + d); else if (i + d === ci) onLoad(); };
  const remove = async (i) => { await flush(); const c = chs[i]; const p = normPlan(M.plan).filter((n) => n.id !== c.node.id && !c.scenes.some((s) => s.id === n.id)); c.scenes.forEach((n) => { const sc = scenes.get(n.id); if (sc) store.removeScene(sc).catch(() => {}); }); setDel(null); await saveMs({ plan: p }); if (i <= ci) setTimeout(() => goCh(Math.max(0, ci - 1)), 50); toast("Chapitre supprimé"); };
  const parts = (M.plan || []).filter((n) => n.type === "part");
  return (
    <>
      <input className="ax-in msx-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher dans tout le manuscrit" aria-label="Chercher dans tout le manuscrit" data-testid="ms-search" />
      {hits.map((h, k) => <button key={k} className="msx-hit" onClick={() => goHit(h)}><small className="mono">CH. {h.i + 1} · {h.ch}</small>…{h.a}<mark>{h.m}</mark>{h.z}…</button>)}
      {q.trim().length > 1 && !hits.length && <p className="msx-m">Rien trouvé.</p>}
      <p className="msx-m">{chs.length} chapitre{chs.length > 1 ? "s" : ""} · {fmtN(tot)} mots{M.goal ? ` sur ${fmtN(M.goal)}` : ""} · aujourd'hui {fmtN(day)}{M.daily ? ` / ${fmtN(M.daily)}` : ""} mots</p>
      {chs.map((c, i) => { const prevParts = parts.filter((p) => (M.plan || []).indexOf(p) < (M.plan || []).indexOf(c.node) && (i === 0 || (M.plan || []).indexOf(p) > (M.plan || []).indexOf(chs[i - 1].node)));
        return (
          <div key={c.node.id}>
            {prevParts.map((p) => <p key={p.id} className="mono msx-part">{p.title}</p>)}
            <div className={"msx-chrow" + (i === ci ? " on" : "")} onClick={(e) => { if (e.target.closest(".acts")) return; if (i !== ci) goCh(i); else W.current.jump(0); }} data-testid={`ms-plan-ch-${i}`}>
              <span className="n mono">{i + 1}</span>
              <span className="t"><b>{c.node.title}</b><small>{fmtN(wOf(c))} mots · {counts[c.node.id] || 1} p. <em className={"msx-st " + (c.node.state || "brouillon")}>{(STATES.find((s) => s[0] === (c.node.state || "brouillon")) || STATES[0])[1]}</em></small></span>
              {!read && <span className="acts">
                <button disabled={i === 0} onClick={() => move(i, -1)} aria-label="Monter"><IoChevronUp size={15} /></button>
                <button disabled={i === chs.length - 1} onClick={() => move(i, 1)} aria-label="Descendre"><IoChevronDown size={15} /></button>
                <button disabled={chs.length < 2} onClick={() => setDel(i)} aria-label="Supprimer"><IoTrashOutline size={15} /></button></span>}
            </div>
            {del === i && <div className="msx-confirm"><p>Supprimer « {c.node.title} » et ses {fmtN(wOf(c))} mots ? Ce n'est pas annulable.</p><div className="msx-rowb"><button className="ax-ghost" onClick={() => setDel(null)}>Garder</button><button className="msx-pri" onClick={() => remove(i)}>Supprimer</button></div></div>}
            {i === ci && !read && [...(flow.current?.querySelectorAll("h2.ms-sc") || [])].map((h, k) => <button key={k} className="msx-scn" onClick={() => W.current.reveal(h)}>{h.textContent || "Scène"}</button>)}
          </div>); })}
      {!read && <button className="ax-ghost msx-wide" onClick={() => { close(); addCh(); }} data-testid="ms-plan-add"><IoAdd size={15} /> Nouveau chapitre</button>}
      <p className="msx-m">Le titre d'un chapitre s'écrit sur sa première page ; une scène commence avec le bouton « Scène » de la barre d'écriture.</p>
    </>
  );
}

function TextPanel({ txt, mode, setMode, saveText, sound, setSound, fixAll, read }) {
  const [v, setV] = useState(txt.size); useEffect(() => setV(txt.size), [txt.size]);
  const tRef = useRef(0); const live = (n) => { setV(n); clearTimeout(tRef.current); tRef.current = setTimeout(() => saveText({ size: n }), 140); };
  return (
    <>
      <Lab>FAÇON D'ÉCRIRE</Lab>
      {MODES.map(([k, n, d]) => <button key={k} className={"msx-opt" + (mode === k ? " on" : "")} onClick={() => setMode(k)} data-testid={`ms-mode-${k}`}><b>{n}</b><small>{d}</small></button>)}
      <Lab>TAILLE DU TEXTE</Lab>
      <div className="msx-big"><button className="ax-rb msx-ib msx-a" style={{ fontSize: 12 }} onClick={() => live(Math.max(10, v - 1))} aria-label="Plus petit">A</button>
        <input type="range" min="10" max="48" step="1" value={v} onChange={(e) => live(+e.target.value)} aria-label="Taille du texte" data-testid="ms-size" />
        <button className="ax-rb msx-ib msx-a" style={{ fontSize: 20 }} onClick={() => live(Math.min(48, v + 1))} aria-label="Plus grand">A</button><b className="mono">{v} px</b></div>
      <p className="msx-m">De 10 à 48 px pour tout le livre. Pour un seul passage : sélectionne-le, la bulle a sa propre taille (8 à 96 px).</p>
      <Lab>POLICE</Lab>
      {Object.entries(TFONTS).map(([k, [n, d, f]]) => <button key={k} className={"msx-opt" + ((txt.font || "livre") === k ? " on" : "")} onClick={() => saveText({ font: k })} disabled={mode === "machine" && k !== "machine"}><b style={f ? { fontFamily: f } : undefined}>{n}</b><small>{d}</small></button>)}
      {mode === "machine" && <p className="msx-m">À la machine à écrire, chaque lettre est frappée en Courier.</p>}
      <Lab>INTERLIGNE</Lab>
      <div className="msx-chips">{[["Serré", 1.35], ["Normal", 1.6], ["Aéré", 1.9]].map(([n, x]) => <Chip key={n} on={Math.abs(txt.lh - x) < 0.05} onClick={() => saveText({ lh: x })}>{n}</Chip>)}</div>
      <Lab>ALIGNEMENT</Lab>
      <div className="msx-chips"><Chip on={txt.align !== "left"} onClick={() => saveText({ align: "justify" })}>Justifié</Chip><Chip on={txt.align === "left"} onClick={() => saveText({ align: "left" })}>À gauche</Chip><Chip on={!!txt.indent} onClick={() => saveText({ indent: !txt.indent })}>Retrait des paragraphes</Chip></div>
      <Lab>SONS</Lab>
      <div className="msx-chips"><Chip on={sound} onClick={() => setSound(!sound)}>Pages qui tournent</Chip><Chip on={!!txt.typing} onClick={() => saveText({ typing: !txt.typing })}>Touches de la machine</Chip></div>
      {!read && <><Lab>CORRIGER</Lab><button className="ax-ghost msx-wide" onClick={fixAll}><IoSparklesOutline size={15} /> Corriger la typographie du chapitre</button><p className="msx-m">Espaces avant ; : ! ?, apostrophes et guillemets français, points de suspension, doubles espaces.</p></>}
    </>
  );
}

function MusicPanel({ radio }) {
  const [cur, setCur] = useState(ambiance.cur); useEffect(() => ambiance.sub(setCur), []);
  const [vol, setVol] = useState(ambiance.vol);
  const IC = { pluie: IoRainyOutline, feu: IoFlameOutline, vent: IoCloudyOutline };
  return (
    <>
      <p className="msx-m">La musique continue quand tu écris, tournes les pages, changes de chapitre ou quittes le manuscrit.</p>
      <Lab>AMBIANCES</Lab>
      <div className="msx-amb">{AMBIANCES.map(([k, n]) => { const I = IC[k]; return <button key={k} className={cur === k ? "on" : ""} onClick={() => ambiance.play(cur === k ? null : k)} data-testid={`ms-amb-${k}`}><I size={22} /><span>{n}</span></button>; })}</div>
      <div className="msx-big"><span className="msx-m" style={{ margin: 0 }}>Volume</span><input type="range" min="0" max="1" step="0.05" value={vol} onChange={(e) => { setVol(+e.target.value); ambiance.setVol(+e.target.value); }} aria-label="Volume des ambiances" /></div>
      <Lab>LA RADIO ET YOUTUBE</Lab>
      {radio ? <div className="msx-radio"><ReaderMusic radio={radio} onClose={() => {}} /></div> : <p className="msx-m"><IoLogoYoutube size={14} style={{ verticalAlign: "-2px" }} /> Dans ta Station, ta Radio et la recherche YouTube jouent ici, sans quitter la page.</p>}
    </>
  );
}

function ImagesPanel({ flow, pick, yt, reveal, swap, remove }) {
  const [, force] = useState(0); const [link, setLink] = useState(null);
  const figs = [...(flow.current?.querySelectorAll("figure") || [])];
  return (
    <>
      <p className="msx-m">L'image se pose là où est ton curseur, entre deux paragraphes. Touche-la dans la page pour la redimensionner, la remplacer ou la retirer.</p>
      <button className="msx-pri msx-wide" onClick={pick} data-testid="ms-img-add"><IoImageOutline size={16} /> Ajouter une image ici</button>
      <button className="ax-ghost msx-wide" onClick={() => setLink("")}><IoLogoYoutube size={16} /> Insérer une vidéo YouTube</button>
      {link != null && <div className="msx-confirm"><p>Le lien d'une vidéo YouTube : elle se lira dans la page, sur ta Station.</p><input className="ax-in" autoFocus value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/…" /><div className="msx-rowb"><button className="ax-ghost" onClick={() => setLink(null)}>Annuler</button><button className="msx-pri" onClick={() => { if (yt(link)) { setLink(null); setTimeout(() => force((x) => x + 1), 120); } }}>Insérer</button></div></div>}
      <Lab>DANS CE CHAPITRE ({figs.length})</Lab>
      {!figs.length && <p className="msx-m">Aucune image pour l'instant.</p>}
      <div className="msx-imgs">{figs.map((f, k) => { const im = f.querySelector("img"); return (
        <div key={k} className="it">{im ? <img src={im.getAttribute("src")} alt="" /> : <span className="ytm"><IoLogoYoutube size={26} /></span>}
          <div><button onClick={() => reveal(f)}>Voir</button>{im && <button onClick={() => swap(f)}>Remplacer</button>}<button onClick={() => { remove(f); force((x) => x + 1); }}>Retirer</button></div></div>); })}</div>
    </>
  );
}

function PublishPanel({ ms, chs, saveMs, words: nw, onRead }) {
  const [ask, setAsk] = useState(false); const M = ms.fields.manuscrit;
  const setState = (c, k) => { const p = normPlan(M.plan).map((n) => (n.id === c.node.id ? { ...n, state: k, ...(k !== "brouillon" && !n.at ? { at: Date.now() } : {}) } : n)); saveMs({ plan: p }); toast(k === "brouillon" ? "Chapitre repassé en brouillon" : k === "station" ? "Chapitre publié sur ta Station" : "Chapitre réservé à tes soutiens"); };
  const pub = chs.filter((c) => c.node.state && c.node.state !== "brouillon").length; const dr = chs.length - pub;
  const out = () => { const p = normPlan(M.plan).map((n) => (n.type === "chapter" && (!n.state || n.state === "brouillon") ? { ...n, state: "station", at: Date.now() } : n)); saveMs({ plan: p, out: Date.now() }); setAsk(false); toast("Ton livre est sorti : il est dans Alexandrie"); };
  return (
    <>
      <p className="msx-m">Publie ton histoire chapitre après chapitre, pendant que tu l'écris. Tes lecteurs la suivent sur ta Station ; les brouillons restent à toi.</p>
      {chs.map((c, i) => <div key={c.node.id} className="msx-pubrow"><b>{i + 1}. {c.node.title}</b><div className="jq-seg">{STATES.map(([k, n]) => <button key={k} className={(c.node.state || "brouillon") === k ? "on" : ""} onClick={() => setState(c, k)} data-testid={`ms-pub-${i}-${k}`}>{n}</button>)}</div></div>)}
      <Lab>SORTIR LE LIVRE</Lab>
      {M.out ? <p className="msx-m">Sorti le {new Date(M.out).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}, dans Alexandrie, avec sa reliure et sa couverture.</p>
        : <><p className="msx-m">Quand l'histoire est finie : tous les chapitres deviennent un livre, rangé dans Alexandrie sur ta Station. {pub}/{chs.length} chapitre{chs.length > 1 ? "s" : ""} déjà publié{pub > 1 ? "s" : ""}.</p>
          <button className="msx-pri msx-wide" onClick={() => setAsk(true)} data-testid="ms-out"><IoBookOutline size={16} /> Sortir le livre</button>
          {ask && <div className="msx-confirm"><p>Sortir « {ms.title} » : {chs.length} chapitre{chs.length > 1 ? "s" : ""}, {fmtN(nw)} mots.{dr ? ` Les ${dr} brouillon${dr > 1 ? "s" : ""} seront publiés aussi.` : ""}</p><div className="msx-rowb"><button className="ax-ghost" onClick={() => setAsk(false)}>Pas encore</button><button className="msx-pri" onClick={out}>Sortir le livre</button></div></div>}</>}
      <button className="ax-ghost msx-wide" onClick={onRead}><IoEyeOutline size={15} /> Le voir comme un lecteur</button>
    </>
  );
}
