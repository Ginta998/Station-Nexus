import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  IoAdd, IoArrowBack, IoBookOutline, IoChevronDown, IoChevronUp, IoClose, IoCreateOutline, IoEllipsisHorizontal, IoGridOutline,
  IoLinkOutline, IoListOutline, IoMoonOutline, IoRainyOutline, IoRemoveOutline, IoStatsChartOutline, IoTrashOutline, IoVolumeHighOutline, IoVolumeMuteOutline,
} from "react-icons/io5";
import { Reader, htmlToAlexBlocks } from "@/components/atelier/AlexCore";
import { showMenu } from "@/components/atelier/ContextMenu";
import { labConfirm, labPrompt } from "@/components/atelier/LabDialog";
import { STATUS, STRUCTURES, chapterOf, cleanHtml, fmtN, outline, readMin, setRain, statusOf, textToHtml, toBook, today, typewriter, uid, words } from "@/lib/manuscrit";
import "@/components/atelier/manuscrit.css";

// ============ MANUSCRIT — écrire un roman, à la façon Station Nexus ============
// Un plan (parties, chapitres, scènes), trois façons d'écrire (la page, l'immersion, la machine à écrire),
// un compteur sans culpabilité, une vue en tableau, et « Lire comme un livre » avec le feuilleteur du Carnet.

const FONTS_ID = "ms-fonts";
function useFonts() {
  useEffect(() => { if (document.getElementById(FONTS_ID)) return; const l = document.createElement("link"); l.id = FONTS_ID; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,400;0,600;1,400&family=Special+Elite&family=Courier+Prime:ital,wght@0,400;0,700;1,400&display=swap"; document.head.appendChild(l); }, []);
}
const MODES = [["page", "Page"], ["immersif", "Immersif"], ["machine", "Machine à écrire"]];
const PREFS = "nx-ms-prefs";
const readPrefs = () => { try { return { mode: "page", son: true, ruban: "noir", strict: false, pluie: false, ...(JSON.parse(localStorage.getItem(PREFS) || "{}")) }; } catch (_) { return { mode: "page", son: true, ruban: "noir", strict: false, pluie: false }; } };

/* ---------- Le stockage : l'Atelier (pour de vrai) ou la mémoire (l'essai, rien n'est gardé) ---------- */
export function useAtelierStore(at) {
  const list = useMemo(() => (at.items || []).filter((i) => i.kind === "document" && i.fields?.manuscrit).sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || ""))), [at.items]);
  const scenes = useMemo(() => new Map((at.items || []).filter((i) => i.kind === "scene" && i.fields?.ms).map((i) => [i.id, i])), [at.items]);
  return {
    list, scenes, universes: at.universes || [],
    async createMs({ title, structure, goal, daily, universe_id }) {
      const st = STRUCTURES.find((s) => s.k === structure) || STRUCTURES[0];
      const ms = await at.createItem({ kind: "document", title, universe_id: universe_id || null, fields: { manuscrit: { v: 1, plan: [], goal, daily, stats: {}, hue: Math.floor(Math.random() * 360) } } });
      const plan = [];
      for (const [t, x] of st.plan) {
        if (t === "sc") { const sc = await at.createItem({ kind: "scene", title: x, content: "<p></p>", universe_id: universe_id || null, fields: { ms: ms.id } }); plan.push({ id: sc.id, type: "scene", title: x, status: "idee" }); }
        else plan.push({ id: uid(), type: t === "part" ? "part" : "chapter", title: x });
      }
      return at.saveItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...ms.fields.manuscrit, plan } } });
    },
    saveMs: (ms) => at.saveItem(ms),
    async removeMs(ms) { for (const n of ms.fields.manuscrit.plan || []) if (n.type === "scene" && scenes.has(n.id)) await at.removeItem(n.id); await at.removeItem(ms.id); },
    createScene: (ms, title) => at.createItem({ kind: "scene", title, content: "<p></p>", universe_id: ms.universe_id || null, fields: { ms: ms.id } }),
    saveScene: (sc) => at.saveItem(sc),
    removeScene: (sc) => at.removeItem(sc.id),
  };
}
export function useMemoryStore(seed) {
  const [state, setState] = useState(() => seed());
  const ref = useRef(state); ref.current = state;
  const put = (fn) => setState((s) => { const n = fn(s); ref.current = n; return n; });
  return {
    list: state.list, scenes: state.scenes, universes: [], demo: true,
    async createMs({ title, structure, goal, daily }) {
      const st = STRUCTURES.find((s) => s.k === structure) || STRUCTURES[0]; const sc = new Map(ref.current.scenes); const plan = [];
      for (const [t, x] of st.plan) { if (t === "sc") { const id = uid(); sc.set(id, { id, kind: "scene", title: x, content: "<p></p>", fields: { ms: "" } }); plan.push({ id, type: "scene", title: x, status: "idee" }); } else plan.push({ id: uid(), type: t === "part" ? "part" : "chapter", title: x }); }
      const ms = { id: uid(), kind: "document", title, updated_at: new Date().toISOString(), fields: { manuscrit: { v: 1, plan, goal, daily, stats: {}, hue: 200 } } };
      put((s) => ({ list: [ms, ...s.list], scenes: sc })); return ms;
    },
    async saveMs(ms) { const m = { ...ms, updated_at: new Date().toISOString() }; put((s) => ({ ...s, list: s.list.map((x) => (x.id === m.id ? m : x)) })); return m; },
    async removeMs(ms) { put((s) => ({ ...s, list: s.list.filter((x) => x.id !== ms.id) })); },
    async createScene(ms, title) { const sc = { id: uid(), kind: "scene", title, content: "<p></p>", fields: { ms: ms.id } }; put((s) => { const m = new Map(s.scenes); m.set(sc.id, sc); return { ...s, scenes: m }; }); return sc; },
    async saveScene(sc) { put((s) => { const m = new Map(s.scenes); m.set(sc.id, sc); return { ...s, scenes: m }; }); return sc; },
    async removeScene(sc) { put((s) => { const m = new Map(s.scenes); m.delete(sc.id); return { ...s, scenes: m }; }); },
  };
}

/* ---------- L'artefact ---------- */
export default function ManuscritView({ at }) {
  const store = useAtelierStore(at);
  return <ManuscritStudio store={store} />;
}

export function ManuscritStudio({ store, startId = null, compact = false }) {
  useFonts();
  const [openId, setOpenId] = useState(startId);
  const ms = store.list.find((m) => m.id === openId) || null;
  useEffect(() => { if (openId && !ms) setOpenId(null); }, [openId, ms]);
  return ms ? <Desk key={ms.id} store={store} ms={ms} onBack={() => setOpenId(null)} compact={compact} /> : <Shelf store={store} onOpen={setOpenId} />;
}

/* ---------- Les manuscrits ---------- */
function Shelf({ store, onOpen }) {
  const [neu, setNeu] = useState(false);
  return (
    <section className="ms-shelf" data-testid="ms-shelf">
      <header className="ms-shead">
        <p className="mono ms-kick">// MANUSCRIT · 稿</p>
        <h1>Tes manuscrits</h1>
        <p className="ms-sub">Un plan, des scènes, trois façons d'écrire. Tout ce que tu écris reste privé jusqu'à ce que tu le publies.</p>
      </header>
      <div className="ms-grid">
        <button className="ms-new" onClick={() => setNeu(true)} data-testid="ms-new"><IoAdd size={26} /><b>Nouveau manuscrit</b><small>Choisis une structure de départ</small></button>
        {store.list.map((m) => { const M = m.fields.manuscrit; const n = (M.plan || []).reduce((a, x) => a + (x.type === "scene" ? words(store.scenes.get(x.id)?.content) : 0), 0);
          const chs = (M.plan || []).filter((x) => x.type === "chapter").length; const pct = M.goal ? Math.min(100, (n / M.goal) * 100) : 0;
          return (
            <button key={m.id} className="ms-card" onClick={() => onOpen(m.id)} style={{ "--h": M.hue ?? 12 }} data-testid="ms-card">
              <span className="ms-spine" aria-hidden="true"><i>{(m.title || "?").slice(0, 1)}</i></span>
              <span className="ms-cb"><span className="mono">{chs} CHAPITRE{chs > 1 ? "S" : ""} · {fmtN(n)} MOTS</span><b>{m.title || "Sans titre"}</b>
                {M.goal ? <span className="ms-prog"><i style={{ width: pct + "%" }} /><em className="mono">{Math.round(pct)} % DE {fmtN(M.goal)}</em></span> : null}</span>
            </button>
          ); })}
      </div>
      {neu && <NewMs store={store} onClose={() => setNeu(false)} onDone={(m) => { setNeu(false); onOpen(m.id); }} />}
    </section>
  );
}

function NewMs({ store, onClose, onDone }) {
  const [title, setTitle] = useState(""); const [st, setSt] = useState("actes"); const [goal, setGoal] = useState(80000); const [daily, setDaily] = useState(500);
  const [uni, setUni] = useState(""); const [busy, setBusy] = useState(false);
  const go = async (e) => { e.preventDefault(); if (busy) return; setBusy(true);
    try { const m = await store.createMs({ title: title.trim() || "Sans titre", structure: st, goal: Math.max(0, Math.min(2000000, Number(goal) || 0)), daily: Math.max(0, Math.min(20000, Number(daily) || 0)), universe_id: uni }); onDone(m); }
    catch (_) { toast.error("Le manuscrit n'a pas pu être créé"); setBusy(false); } };
  return createPortal(
    <div className="ms-dlg-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="ms-dlg" onSubmit={go} data-testid="ms-newdlg">
        <header><span className="mono">NOUVEAU MANUSCRIT</span><button type="button" onClick={onClose} aria-label="Fermer"><IoClose size={18} /></button></header>
        <label className="ms-f"><span className="mono">TITRE</span><input autoFocus value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} placeholder="Le titre de ton roman" data-testid="ms-title" /></label>
        <span className="mono ms-fl">STRUCTURE DE DÉPART</span>
        <div className="ms-structs">{STRUCTURES.map((s) => <button type="button" key={s.k} className={st === s.k ? "on" : ""} onClick={() => setSt(s.k)}><b>{s.n}</b><small>{s.d}</small></button>)}</div>
        <div className="ms-row">
          <label className="ms-f"><span className="mono">OBJECTIF DU LIVRE (MOTS)</span><input type="number" min="0" step="1000" value={goal} onChange={(e) => setGoal(e.target.value)} /></label>
          <label className="ms-f"><span className="mono">PAR JOUR D'ÉCRITURE</span><input type="number" min="0" step="50" value={daily} onChange={(e) => setDaily(e.target.value)} /></label>
        </div>
        {store.universes.length > 0 && <label className="ms-f"><span className="mono">UNIVERS</span><select value={uni} onChange={(e) => setUni(e.target.value)}><option value="">Aucun</option>{store.universes.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>}
        <footer><button type="button" className="ms-btn ghost" onClick={onClose}>Annuler</button><button className="ms-btn" disabled={busy} data-testid="ms-create">{busy ? "…" : "Commencer"}</button></footer>
      </form>
    </div>, document.body);
}

/* ---------- Le bureau d'écriture ---------- */
function Desk({ store, ms, onBack, compact }) {
  const M = ms.fields.manuscrit; const plan = M.plan || [];
  const [prefs, setPrefs] = useState(readPrefs);
  const setP = (k, v) => setPrefs((p) => { const n = { ...p, [k]: v }; try { localStorage.setItem(PREFS, JSON.stringify(n)); } catch (_) { /* rien */ } return n; });
  const firstScene = plan.find((n) => n.type === "scene")?.id || null;
  const [sel, setCur] = useState(() => { try { const s = localStorage.getItem("nx-ms-cur-" + ms.id); if (s) return s; } catch (_) { /* rien */ } return null; });
  // la scène ouverte : celle choisie, sinon la première du plan (le plan peut arriver juste après l'ouverture)
  const cur = sel && plan.some((n) => n.id === sel && n.type === "scene") ? sel : firstScene;
  useEffect(() => { if (cur) try { localStorage.setItem("nx-ms-cur-" + ms.id, cur); } catch (_) { /* rien */ } }, [cur, ms.id]);
  const [view, setView] = useState("ecrire"); const [side, setSide] = useState(""); const [planOpen, setPlanOpen] = useState(() => window.innerWidth > 820);
  // les panneaux s'ouvrent seuls quand la place le permet (sinon ils passent par-dessus la page, à la demande)
  const deskR = useRef(null);
  useEffect(() => { const w = deskR.current?.clientWidth || window.innerWidth; if (!compact && w > 1180) setSide("info"); if (w <= 860) setPlanOpen(false); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [reading, setReading] = useState(false); const [title, setTitle] = useState(ms.title || "");
  const msR = useRef(ms); msR.current = ms;
  const saveMs = useCallback((patch) => { const m = msR.current; const n = { ...m, ...patch, fields: { ...m.fields, manuscrit: { ...m.fields.manuscrit, ...(patch.ms || {}) } } }; delete n.ms; msR.current = n; return store.saveMs(n); }, [store]);
  const setPlan = (p) => saveMs({ ms: { plan: p } }).catch(() => toast.error("Le plan n'a pas pu être enregistré"));
  const node = plan.find((n) => n.id === cur && n.type === "scene") || null; const scene = node ? store.scenes.get(node.id) : null;
  const total = useMemo(() => plan.reduce((a, n) => a + (n.type === "scene" ? words(store.scenes.get(n.id)?.content) : 0), 0), [plan, store.scenes]);

  // le compteur : les mots écrits aujourd'hui (enregistrés avec le manuscrit, quelques secondes après)
  const statT = useRef(0); const pend = useRef(0);
  const addWords = (d) => { pend.current += d; clearTimeout(statT.current); statT.current = setTimeout(() => { const k = today(); const s = { ...(msR.current.fields.manuscrit.stats || {}) }; s[k] = Math.max(0, (s[k] || 0) + pend.current); pend.current = 0;
    // on ne garde que l'année écoulée
    const keys = Object.keys(s).sort(); if (keys.length > 400) keys.slice(0, keys.length - 400).forEach((x) => delete s[x]); saveMs({ ms: { stats: s } }).catch(() => {}); }, 2500); };
  useEffect(() => () => clearTimeout(statT.current), []);

  // une scène s'enregistre seule, une seconde après la dernière frappe
  const saveT = useRef(0); const lastSc = useRef(null);
  const [saved, setSaved] = useState(true);
  // le texte en cours et la place du curseur survivent au changement de mode (l'immersion s'ouvre par-dessus tout l'écran)
  const draftR = useRef({}); const caretR = useRef({});
  const onText = (html, n0, n1) => { if (!scene) return; draftR.current[scene.id] = html; setSaved(false); addWords(n1 - n0); const sc = { ...scene, content: html }; lastSc.current = sc; clearTimeout(saveT.current);
    saveT.current = setTimeout(() => { store.saveScene(lastSc.current).then(() => setSaved(true)).catch(() => toast.error("La scène n'a pas pu être enregistrée")); }, 1000); };
  const flush = () => { if (lastSc.current && !saved) { clearTimeout(saveT.current); store.saveScene(lastSc.current).then(() => setSaved(true)).catch(() => {}); } };
  useEffect(() => () => { clearTimeout(saveT.current); if (lastSc.current) store.saveScene(lastSc.current).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (id) => { flush(); lastSc.current = null; setCur(id); setView("ecrire"); if ((deskR.current?.clientWidth || window.innerWidth) <= 860) setPlanOpen(false); };

  /* le plan */
  const rename = async (n) => { const t = await labPrompt(n.type === "scene" ? "Titre de la scène" : n.type === "chapter" ? "Titre du chapitre" : "Titre de la partie", n.title); if (t == null) return; const title = t.trim().slice(0, 160);
    setPlan(plan.map((x) => (x.id === n.id ? { ...x, title } : x))); if (n.type === "scene") { const sc = store.scenes.get(n.id); if (sc) store.saveScene({ ...sc, title }).catch(() => {}); } };
  const setNode = (id, patch) => setPlan(plan.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const addScene = async (afterId) => { const sc = await store.createScene(msR.current, "Nouvelle scène"); const p = [...plan]; let at = p.length;
    if (afterId) { const i = p.findIndex((x) => x.id === afterId); const nd = p[i]; at = i + 1; if (nd && nd.type !== "scene") { while (at < p.length && p[at].type === "scene") at++; } }
    p.splice(at, 0, { id: sc.id, type: "scene", title: "Nouvelle scène", status: "idee" }); await setPlan(p); pick(sc.id); };
  const addChapter = (afterId) => { const p = [...plan]; let at = p.length; if (afterId) { at = p.findIndex((x) => x.id === afterId) + 1; while (at < p.length && p[at].type === "scene") at++; }
    const n = plan.filter((x) => x.type === "chapter").length + 1; p.splice(at, 0, { id: uid(), type: "chapter", title: "Chapitre " + n }); setPlan(p); };
  const addPart = () => setPlan([...plan, { id: uid(), type: "part", title: "Nouvelle partie" }]);
  const move = (id, d) => { const p = [...plan]; const i = p.findIndex((x) => x.id === id); const n = p[i];
    // un chapitre se déplace avec ses scènes
    let len = 1; if (n.type !== "scene") { while (p[i + len] && (p[i + len].type === "scene" || (n.type === "part" && p[i + len].type === "chapter"))) len++; }
    const blk = p.splice(i, len); let j = i + d; if (d > 0) { j = i + 1; const nx = p[i]; if (!nx) { p.splice(i, 0, ...blk); return; } if (n.type !== "scene") { while (p[j] && (p[j].type === "scene" || (n.type === "part" && p[j].type === "chapter"))) j++; } }
    else { if (i === 0) { p.splice(0, 0, ...blk); return; } if (n.type !== "scene") { j = i - 1; while (j > 0 && p[j].type !== n.type && !(n.type === "chapter" && p[j].type === "part")) j--; } }
    p.splice(Math.max(0, j), 0, ...blk); setPlan(p); };
  const remove = async (n) => {
    if (n.type === "scene") { const sc = store.scenes.get(n.id); const w = words(sc?.content); if (!(await labConfirm(`Supprimer la scène « ${n.title || "Sans titre"} » ?${w ? `\n${fmtN(w)} mots. Elle reste dans la corbeille de l'Atelier.` : ""}`))) return;
      await setPlan(plan.filter((x) => x.id !== n.id)); if (sc) store.removeScene(sc).catch(() => {}); if (cur === n.id) setCur(plan.find((x) => x.type === "scene" && x.id !== n.id)?.id || null); return; }
    if (!(await labConfirm(`Retirer ${n.type === "part" ? "la partie" : "le chapitre"} « ${n.title} » ? Ses scènes restent, rattachées à ce qui précède.`))) return;
    setPlan(plan.filter((x) => x.id !== n.id)); };
  const menuOf = (n, e) => { e.preventDefault(); e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect();
    showMenu(r.left, r.bottom + 4, [
      { id: "ren", label: "Renommer…", icon: <IoCreateOutline size={14} />, onClick: () => rename(n) },
      { id: "up", label: "Monter", icon: <IoChevronUp size={14} />, onClick: () => move(n.id, -1) },
      { id: "down", label: "Descendre", icon: <IoChevronDown size={14} />, onClick: () => move(n.id, 1) },
      n.type !== "scene" && { id: "addsc", label: "Ajouter une scène", icon: <IoAdd size={14} />, onClick: () => addScene(n.id) },
      n.type === "chapter" && { id: "addch", label: "Ajouter un chapitre après", icon: <IoAdd size={14} />, onClick: () => addChapter(n.id) },
      "-",
      { id: "del", label: n.type === "scene" ? "Supprimer la scène" : "Retirer", icon: <IoTrashOutline size={14} />, danger: true, onClick: () => remove(n) },
    ].filter(Boolean), n.title || "Sans titre"); };

  const book = useMemo(() => (reading ? toBook(msR.current, store.scenes, htmlToAlexBlocks) : null), [reading]); // eslint-disable-line react-hooks/exhaustive-deps
  const mode = prefs.mode; const immersed = view === "ecrire" && mode !== "page";
  const chap = node ? chapterOf(plan, node.id) : null;

  const out = (
    <section ref={deskR} className={"ms-desk" + (immersed ? " ms-imm ms-m-" + mode : "") + (compact ? " compact" : "")} data-testid="ms-desk">
      <header className="ms-bar">
        <button className="ms-ib" onClick={() => { flush(); onBack(); }} title="Tes manuscrits" aria-label="Tes manuscrits" data-testid="ms-back"><IoArrowBack size={17} /></button>
        <button className={"ms-ib ms-planb" + (planOpen ? " on" : "")} onClick={() => setPlanOpen((o) => !o)} title="Le plan" aria-label="Le plan"><IoListOutline size={17} /></button>
        <div className="ms-tt"><span className="mono">MANUSCRIT · {fmtN(total)} MOTS</span>
          <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 160))} onBlur={() => title !== ms.title && saveMs({ title: title.trim() || "Sans titre" })} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} aria-label="Titre du manuscrit" data-testid="ms-mtitle" /></div>
        <span className="ms-grow" />
        <div className="ms-seg" role="tablist" aria-label="Façon d'écrire">{MODES.map(([k, l]) => <button key={k} className={mode === k && view === "ecrire" ? "on" : ""} onClick={() => { setP("mode", k); setView("ecrire"); }} data-testid={"ms-mode-" + k}>{l}</button>)}</div>
        <button className={"ms-ib" + (view === "tableau" ? " on" : "")} onClick={() => { flush(); setView((v) => (v === "tableau" ? "ecrire" : "tableau")); }} title="Le tableau des scènes" aria-label="Le tableau des scènes" data-testid="ms-board"><IoGridOutline size={16} /></button>
        <button className={"ms-ib" + (side === "stats" ? " on" : "")} onClick={() => setSide((s) => (s === "stats" ? "" : "stats"))} title="Le compteur" aria-label="Le compteur" data-testid="ms-stats"><IoStatsChartOutline size={16} /></button>
        <button className="ms-ib ms-read" onClick={() => { flush(); setReading(true); }} title="Lire comme un livre" data-testid="ms-read"><IoBookOutline size={16} /><span>Lire</span></button>
      </header>
      <div className="ms-body">
        {planOpen && <aside className="ms-plan" data-testid="ms-plan">
          <div className="ms-plan-in">
            {outline(plan).map((p) => (
              <div key={p.id} className="ms-part">
                {!p.ghost && <div className="ms-row-part" onContextMenu={(e) => menuOf(p, e)}><span className="mono">PARTIE</span><b onDoubleClick={() => rename(p)}>{p.title}</b><button onClick={(e) => menuOf(p, e)} aria-label="Options"><IoEllipsisHorizontal size={14} /></button></div>}
                {p.chapters.map((c) => (
                  <div key={c.id} className="ms-ch">
                    {!c.ghost && <div className="ms-row-ch" onContextMenu={(e) => menuOf(c, e)}><b onDoubleClick={() => rename(c)}>{c.title}</b><small className="mono">{fmtN(c.scenes.reduce((a, s) => a + words(store.scenes.get(s.id)?.content), 0))}</small><button onClick={(e) => menuOf(c, e)} aria-label="Options"><IoEllipsisHorizontal size={14} /></button></div>}
                    {c.scenes.map((s) => { const w = words(store.scenes.get(s.id)?.content); const S = statusOf(s.status);
                      return (
                        <div key={s.id} className={"ms-row-sc" + (s.id === cur ? " on" : "")} onClick={() => pick(s.id)} onContextMenu={(e) => menuOf(s, e)} data-testid="ms-scene">
                          <button className="ms-dot" style={{ "--c": S[2] }} title={`${S[1]} · touche pour changer`} onClick={(e) => { e.stopPropagation(); const i = STATUS.findIndex((x) => x[0] === S[0]); setNode(s.id, { status: STATUS[(i + 1) % STATUS.length][0] }); }} />
                          <span>{s.title || "Sans titre"}</span><small className="mono">{fmtN(w)}</small>
                          <button onClick={(e) => menuOf(s, e)} aria-label="Options"><IoEllipsisHorizontal size={14} /></button>
                        </div>); })}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="ms-plan-add"><button onClick={() => addScene(cur)} data-testid="ms-addscene"><IoAdd size={14} /> Scène</button><button onClick={() => addChapter(chap?.id || null)}><IoAdd size={14} /> Chapitre</button><button onClick={addPart}><IoAdd size={14} /> Partie</button></div>
        </aside>}
        <main className="ms-main">
          {view === "tableau" ? <Board plan={plan} scenes={store.scenes} cur={cur} onPick={pick} onPlan={setPlan} />
            : scene ? <Writer key={scene.id} scene={scene} initial={draftR.current[scene.id] ?? scene.content} caret={caretR.current} chapter={chap?.title || ""} mode={mode} prefs={prefs} setP={setP} onText={onText} saved={saved} onExit={() => setP("mode", "page")} dayWords={(M.stats || {})[today()] || 0} daily={M.daily || 0} />
              : <div className="ms-empty"><p>Ce manuscrit n'a pas encore de scène.</p><button className="ms-btn" onClick={() => addScene(null)}>Écrire la première scène</button></div>}
        </main>
        {side && !immersed && <aside className="ms-side" data-testid="ms-side">
          {side === "stats" ? <Counter ms={ms} total={total} onGoal={(k, v) => saveMs({ ms: { [k]: v } })} /> : node && <SceneInfo node={node} scene={scene} onNode={(p) => setNode(node.id, p)} onTitle={(t) => { setNode(node.id, { title: t }); if (scene) store.saveScene({ ...scene, title: t }).catch(() => {}); }} />}
          <button className="ms-side-x" onClick={() => setSide("")} aria-label="Fermer le panneau"><IoClose size={16} /></button>
        </aside>}
        {!side && !immersed && node && view === "ecrire" && <button className="ms-side-open mono" onClick={() => setSide("info")}>LA SCÈNE</button>}
      </div>
      {reading && book && <Reader book={book} at={null} cover={null} backLabel="Le manuscrit" noPdf onClose={() => setReading(false)} />}
    </section>
  );
  // l'immersion et la machine à écrire passent au-dessus de toute la Station
  return immersed ? createPortal(out, document.body) : out;
}

/* ---------- L'éditeur : la page, l'immersion, la machine à écrire ---------- */
// la place du curseur, comptée en caractères depuis le début de la scène
const caretAt = (el) => { const s = window.getSelection(); if (!s || !s.rangeCount || !el.contains(s.anchorNode)) return null; const r = document.createRange(); r.selectNodeContents(el); r.setEnd(s.anchorNode, s.anchorOffset); return r.toString().length; };
const putCaret = (el, n) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let left = n; let last = null;
  while (w.nextNode()) { const t = w.currentNode; last = t; if (left <= t.data.length) { const r = document.createRange(); r.setStart(t, left); r.collapse(true); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); return; } left -= t.data.length; }
  const r = document.createRange(); if (last) r.setStart(last, last.data.length); else r.selectNodeContents(el); r.collapse(false); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); };
function Writer({ scene, initial, caret, chapter, mode, prefs, setP, onText, saved, onExit, dayWords, daily }) {
  const ed = useRef(null); const wrap = useRef(null); const nR = useRef(words(scene.content)); const [n, setN] = useState(nR.current);
  const lineTop = useRef(null); const enterR = useRef(false); const typingR = useRef(false);
  useEffect(() => { const el = ed.current; if (!el) return; el.innerHTML = cleanHtml(initial) || "<p><br></p>"; nR.current = words(el.innerHTML); setN(nR.current);
    try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (_) { /* rien */ }
    if (caret[scene.id] != null) { el.focus({ preventScroll: true }); putCaret(el, caret[scene.id]); requestAnimationFrame(follow); }
    return () => { const c = caretAt(el); if (c != null) caret[scene.id] = c; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const changed = () => { const el = ed.current; if (!el) return; if (!el.firstChild) el.innerHTML = "<p><br></p>"; const html = cleanHtml(el.innerHTML); const n1 = words(html); onText(html, nR.current, n1); nR.current = n1; setN(n1); };
  // le paragraphe où l'on écrit (l'immersion éclaire seulement celui-là) et la ligne du chariot (la machine la garde au milieu)
  const follow = () => {
    const el = ed.current; const sel = window.getSelection(); if (!el || !sel || !sel.rangeCount || !el.contains(sel.anchorNode)) return;
    const cc = caretAt(el); if (cc != null) caret[scene.id] = cc;
    let p = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement; while (p && p.parentElement !== el) p = p.parentElement;
    el.querySelectorAll(".ms-cur").forEach((x) => x !== p && x.classList.remove("ms-cur")); p?.classList.add("ms-cur");
    if (mode === "page") return;
    const r = sel.getRangeAt(0).cloneRange(); r.collapse(true); let rc = r.getClientRects()[0]; if (!rc && p) rc = p.getBoundingClientRect(); if (!rc) return;
    const w = wrap.current; if (!w) return; const box = w.getBoundingClientRect(); const target = box.top + box.height * (mode === "machine" ? 0.42 : 0.45);
    const dy = rc.top - target; if (Math.abs(dy) > 2) w.scrollTo({ top: w.scrollTop + dy, behavior: mode === "machine" ? "smooth" : "auto" });
    // la cloche : quand la frappe passe d'elle-même à la ligne suivante (pas sur un retour chariot)
    if (mode === "machine") { if (prefs.son && typingR.current && !enterR.current && lineTop.current != null && rc.top > lineTop.current + 4) typewriter.bell(0.7); lineTop.current = rc.top; }
    enterR.current = false; typingR.current = false;
  };
  useEffect(() => { const f = () => requestAnimationFrame(follow); document.addEventListener("selectionchange", f); return () => document.removeEventListener("selectionchange", f); }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (mode !== "page") { ed.current?.focus(); requestAnimationFrame(follow); } }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (mode === "immersif" && prefs.pluie) setRain(true, 0.6); else setRain(false); return () => setRain(false); }, [mode, prefs.pluie]);
  // le plein écran pour l'immersion et la machine ; Échap revient à la page
  useEffect(() => { if (mode === "page") { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); return undefined; }
    try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch (_) { /* pas de plein écran */ }
    const k = (e) => { if (e.key === "Escape") { e.preventDefault(); onExit(); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const onKey = (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey) { const k = e.key.toLowerCase(); if (k === "b" || k === "i" || k === "u") { e.preventDefault(); document.execCommand(k === "b" ? "bold" : k === "i" ? "italic" : "underline"); changed(); } return; }
    if (mode !== "machine") return;
    // la machine à écrire « sans retour » : on ne revient pas sur ce qui est frappé
    if (prefs.strict && (e.key === "Backspace" || e.key === "Delete")) { e.preventDefault(); if (prefs.son) typewriter.back(0.5); return; }
    if (!prefs.son) return;
    typingR.current = e.key.length === 1; if (e.key === "Enter") enterR.current = true;
    if (e.key === "Enter") typewriter.ret(); else if (e.key === " ") typewriter.space(); else if (e.key === "Backspace" || e.key === "Delete") typewriter.back(); else if (e.key.length === 1) typewriter.key(0.9 + Math.random() * 0.2);
  };
  const onBefore = (e) => { if (mode === "machine" && prefs.strict && /^delete|^historyUndo/.test(e.inputType || "")) e.preventDefault(); };
  const onPaste = (e) => { e.preventDefault(); const html = e.clipboardData?.getData("text/html"); const t = e.clipboardData?.getData("text/plain") || "";
    if (mode === "machine" && prefs.strict) return; document.execCommand("insertHTML", false, html ? cleanHtml(html) : textToHtml(t)); changed(); };
  const cmd = (c, v) => { ed.current?.focus(); document.execCommand(c, false, v); changed(); };
  const link = async () => { const sel = window.getSelection(); const keep = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null; const u = await labPrompt("Adresse du lien (https://…)", "https://"); if (!u) return;
    if (!/^https?:\/\/[^\s]+$/i.test(u.trim())) { toast.error("Une adresse qui commence par https://"); return; } ed.current?.focus(); if (keep) { sel.removeAllRanges(); sel.addRange(keep); } cmd("createLink", u.trim()); };
  const sep = () => cmd("insertHTML", '<p class="ms-sep">✦</p><p><br></p>');
  const block = (tag) => { const cur = document.queryCommandValue("formatBlock"); cmd("formatBlock", cur && cur.toLowerCase() === tag ? "p" : tag); };
  const pct = daily ? Math.min(100, (dayWords / daily) * 100) : 0;
  return (
    <div className={"ms-writer ms-w-" + mode + (prefs.ruban === "rouge" ? " ruban-rouge" : "")}>
      {mode === "page" && <div className="ms-tools" role="toolbar" aria-label="Mise en forme" onMouseDown={(e) => e.preventDefault()}>
        <button onClick={() => cmd("bold")} title="Gras (Ctrl+B)"><b>G</b></button><button onClick={() => cmd("italic")} title="Italique (Ctrl+I)"><i>I</i></button><button onClick={() => cmd("underline")} title="Souligné (Ctrl+U)"><u>S</u></button>
        <span className="ms-tsep" /><button onClick={() => block("h3")} title="Intertitre">T</button><button onClick={() => block("blockquote")} title="Citation">“ ”</button><button onClick={sep} title="Séparateur de scène">✦</button><button onClick={link} title="Lien"><IoLinkOutline size={15} /></button><button onClick={() => cmd("removeFormat")} title="Retirer la mise en forme"><IoRemoveOutline size={15} /></button>
        <span className="ms-grow" /><span className={"mono ms-save" + (saved ? "" : " busy")}>{saved ? "ENREGISTRÉ" : "…"}</span>
      </div>}
      {mode !== "page" && <div className="ms-immbar">
        <span className="mono">{mode === "machine" ? "MACHINE À ÉCRIRE" : "IMMERSION"} · {fmtN(n)} MOTS{daily ? ` · AUJOURD'HUI ${fmtN(dayWords)} / ${fmtN(daily)}` : ""}</span>
        <span className="ms-grow" />
        {mode === "machine" && <><button className={prefs.ruban === "rouge" ? "on" : ""} onClick={() => setP("ruban", prefs.ruban === "rouge" ? "noir" : "rouge")} title="Le ruban : noir ou rouge"><i className="ms-rub" />Ruban</button>
          <button className={prefs.strict ? "on" : ""} onClick={() => setP("strict", !prefs.strict)} title="Premier jet : on ne revient pas en arrière" data-testid="ms-strict">Sans retour</button></>}
        {mode === "immersif" && <button className={prefs.pluie ? "on" : ""} onClick={() => setP("pluie", !prefs.pluie)} title="Une pluie douce"><IoRainyOutline size={15} />Pluie</button>}
        <button className={prefs.son ? "on" : ""} onClick={() => setP("son", !prefs.son)} title={prefs.son ? "Couper le son" : "Le son"}>{prefs.son ? <IoVolumeHighOutline size={15} /> : <IoVolumeMuteOutline size={15} />}</button>
        <button onClick={onExit} title="Revenir à la page (Échap)" data-testid="ms-exit"><IoMoonOutline size={15} />Sortir</button>
      </div>}
      <div className="ms-stage"><div className="ms-scroll" ref={wrap}>
        <article className="ms-paper">
          <header className="ms-ph"><span className="mono">{chapter ? chapter.toUpperCase() : "SCÈNE"}</span><h2>{scene.title || "Sans titre"}</h2></header>
          <div ref={ed} className="ms-ed" contentEditable suppressContentEditableWarning spellCheck lang="fr" onInput={changed} onKeyDown={onKey} onBeforeInput={onBefore} onPaste={onPaste} onKeyUp={() => requestAnimationFrame(follow)} onClick={() => requestAnimationFrame(follow)} data-testid="ms-editor" data-ph="Écris ici." />
        </article>
      </div>
      {/* la machine : sous la ligne qu'on frappe, le rouleau, le guide des caractères et le corps de la machine */}
      {mode === "machine" && <div className="ms-platen" aria-hidden="true"><i className="ms-roll" /><i className="ms-guide"><b /></i><i className="ms-body-m"><span className="mono">NEXUS · TYPE 07</span></i></div>}</div>
      {mode === "page" && <footer className="ms-wfoot mono"><span>{fmtN(n)} MOTS · {readMin(n)} MIN DE LECTURE</span>{daily ? <span className="ms-day"><i style={{ "--w": pct + "%" }} />AUJOURD'HUI {fmtN(dayWords)} / {fmtN(daily)}</span> : null}</footer>}
    </div>
  );
}

/* ---------- La scène : résumé, point de vue, statut ---------- */
function SceneInfo({ node, scene, onNode, onTitle }) {
  const [t, setT] = useState(node.title || ""); const [sum, setSum] = useState(node.summary || ""); const [pov, setPov] = useState(node.pov || "");
  useEffect(() => { setT(node.title || ""); setSum(node.summary || ""); setPov(node.pov || ""); }, [node.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const w = words(scene?.content);
  return (
    <div className="ms-info">
      <span className="mono ms-kick">LA SCÈNE</span>
      <label className="ms-f"><span className="mono">TITRE</span><input value={t} maxLength={160} onChange={(e) => setT(e.target.value)} onBlur={() => t !== node.title && onTitle(t)} /></label>
      <span className="mono ms-fl">ÉTAT</span>
      <div className="ms-stat">{STATUS.map(([k, l, c]) => <button key={k} className={(node.status || "idee") === k ? "on" : ""} style={{ "--c": c }} onClick={() => onNode({ status: k })}><i />{l}</button>)}</div>
      <label className="ms-f"><span className="mono">POINT DE VUE</span><input value={pov} maxLength={80} onChange={(e) => setPov(e.target.value)} onBlur={() => pov !== (node.pov || "") && onNode({ pov })} placeholder="Qui raconte ?" /></label>
      <label className="ms-f"><span className="mono">EN UNE LIGNE</span><textarea rows={4} value={sum} maxLength={600} onChange={(e) => setSum(e.target.value)} onBlur={() => sum !== (node.summary || "") && onNode({ summary: sum })} placeholder="Ce qui se passe, ce qui change." /></label>
      <p className="mono ms-meta">{fmtN(w)} MOTS · {readMin(w)} MIN</p>
    </div>
  );
}

/* ---------- Le compteur : sans culpabilité ---------- */
function Counter({ ms, total, onGoal }) {
  const M = ms.fields.manuscrit; const stats = M.stats || {}; const t = today(); const d0 = stats[t] || 0;
  const now = new Date(); const y = now.getFullYear(); const mo = now.getMonth(); const first = new Date(y, mo, 1); const nd = new Date(y, mo + 1, 0).getDate(); const lead = (first.getDay() + 6) % 7;
  const days = Array.from({ length: nd }, (_, i) => { const k = new Date(y, mo, i + 1).toLocaleDateString("sv-SE"); return { k, d: i + 1, n: stats[k] || 0 }; });
  const max = Math.max(1, ...days.map((x) => x.n)); const written = Object.values(stats).filter((n) => n > 0); const avg = written.length ? written.reduce((a, b) => a + b, 0) / written.length : 0;
  const R = 34; const C = 2 * Math.PI * R; const pd = M.daily ? Math.min(1, d0 / M.daily) : 0; const pb = M.goal ? Math.min(1, total / M.goal) : 0;
  const ask = async (k, label) => { const v = await labPrompt(label, String(M[k] || 0)); if (v == null) return; const n = Math.max(0, Math.min(k === "goal" ? 2000000 : 20000, Math.round(Number(v) || 0))); onGoal(k, n); };
  return (
    <div className="ms-count" data-testid="ms-counter">
      <span className="mono ms-kick">LE COMPTEUR</span>
      <div className="ms-today">
        <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r={R} className="tr" /><circle cx="40" cy="40" r={R} className="fg" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - pd) }} /></svg>
        <div><b>{fmtN(d0)}</b><span className="mono">MOTS AUJOURD'HUI</span><button className="mono" onClick={() => ask("daily", "Combien de mots par jour d'écriture ?")}>OBJECTIF {M.daily ? fmtN(M.daily) : "—"}</button></div>
      </div>
      <div className="ms-book"><div className="mono"><span>LE LIVRE</span><span>{fmtN(total)} / <button onClick={() => ask("goal", "Combien de mots pour tout le livre ?")}>{M.goal ? fmtN(M.goal) : "—"}</button></span></div><i><b style={{ width: pb * 100 + "%" }} /></i><small>{readMin(total)} min de lecture · environ {Math.max(1, Math.round(total / 300))} pages</small></div>
      <span className="mono ms-fl">{now.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }).toUpperCase()}</span>
      <div className="ms-month">{["L", "M", "M", "J", "V", "S", "D"].map((x, i) => <span key={"h" + i} className="mono">{x}</span>)}{Array.from({ length: lead }, (_, i) => <i key={"e" + i} />)}
        {days.map((x) => <i key={x.k} className={(x.n ? "w" : "") + (x.k === t ? " t" : "")} style={{ "--a": x.n ? 0.25 + 0.75 * (x.n / max) : 0 }} title={x.n ? `${x.d} : ${fmtN(x.n)} mots` : `${x.d} : jour neutre`}>{x.d}</i>)}</div>
      <p className="ms-note">Un jour sans écrire est un jour neutre : rien ne se perd. {avg ? `En moyenne, ${fmtN(avg)} mots les jours où tu écris.` : ""}</p>
    </div>
  );
}

/* ---------- Le tableau : les scènes en cartes, chapitre par chapitre ---------- */
function Board({ plan, scenes, cur, onPick, onPlan }) {
  const drag = useRef(null);
  const drop = (targetId, chId) => { const id = drag.current; drag.current = null; if (!id || id === targetId) return; const p = plan.filter((x) => x.id !== id); const n = plan.find((x) => x.id === id);
    let at; if (targetId) at = p.findIndex((x) => x.id === targetId); else { at = p.findIndex((x) => x.id === chId) + 1; while (p[at] && p[at].type === "scene") at++; }
    p.splice(Math.max(0, at), 0, n); onPlan(p); };
  return (
    <div className="ms-board" data-testid="ms-boardview">
      {outline(plan).flatMap((pt) => pt.chapters.map((c) => (
        <div key={c.id} className="ms-col" onDragOver={(e) => e.preventDefault()} onDrop={() => drop(null, c.id)}>
          <header><span className="mono">{pt.ghost ? "" : pt.title.toUpperCase()}</span><b>{c.title || "Sans chapitre"}</b></header>
          {c.scenes.map((s) => { const S = statusOf(s.status); const w = words(scenes.get(s.id)?.content);
            return (
              <article key={s.id} className={"ms-cardsc" + (s.id === cur ? " on" : "")} draggable onDragStart={() => { drag.current = s.id; }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.stopPropagation(); drop(s.id, c.id); }} onClick={() => onPick(s.id)} style={{ "--c": S[2] }}>
                <span className="mono">{S[1].toUpperCase()}{s.pov ? " · " + s.pov.toUpperCase() : ""}</span><b>{s.title || "Sans titre"}</b><p>{s.summary || "—"}</p><small className="mono">{fmtN(w)} MOTS</small>
              </article>); })}
        </div>
      )))}
    </div>
  );
}
