import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoAdd, IoArrowBack, IoArrowRedo, IoClose, IoTrashOutline, IoWarningOutline } from "react-icons/io5";
import { charName } from "@/lib/scenario";
import "@/components/atelier/manuscritRecit.css";

// ============ Le récit : qui est dans quelle scène, les intrigues, les causes ============
// Une grille scènes × personnages (comme les tableaux des scénaristes) : les présences se trouvent seules
// (un scénario : ceux qui parlent ou qu'on nomme ; un livre : les personnages nommés dans le texte), et se corrigent d'un geste.
// Les intrigues (A, B, C…) et leurs temps forts par scène ; les causes : une scène découle d'une autre. Si une scène
// passe avant ce qui la cause, le tableau prévient.

const COLORS = ["#d1495b", "#3d8bfd", "#e8a33d", "#2a9d8f", "#9b5de5", "#f15bb5", "#5c946e", "#ff7b39", "#4d7cfe", "#b5838d"];
const uid = () => Math.random().toString(36).slice(2, 9);
const plain = (h) => { const d = new DOMParser().parseFromString(`<div>${h || ""}</div>`, "text/html"); return (d.body.textContent || "").replace(/\s+/g, " "); };
const reName = (n) => new RegExp(`(^|[^\\p{L}])(${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?=$|[^\\p{L}])`, "iu");
export const BEATS = ["Ouverture", "Incident déclencheur", "Premier tournant", "Point de non-retour", "Milieu", "Tout est perdu", "Climax", "Résolution"];

// les scènes du récit, dans l'ordre : un livre (les scènes de ses chapitres) ou un scénario (ses séquences)
export function storyScenes({ ms, scenes, chaptersOf, normPlan, scriptHtml }) {
  const M = ms.fields.manuscrit;
  if (M.kind === "scenario") {
    const d = new DOMParser().parseFromString(`<div>${scriptHtml || ""}</div>`, "text/html").body.firstChild; const out = []; let cur = null; let speaker = null; const seen = {};
    [...(d?.children || [])].forEach((p) => { const k = (p.className || "").split(" ")[0]; const t = (p.textContent || "").trim();
      if (k === "sh" || !cur) { const head = k === "sh" ? t : ""; const base = head.toLocaleUpperCase("fr").replace(/\s+/g, " "); seen[base] = (seen[base] || 0) + 1; cur = { key: "sq:" + base + "#" + seen[base], title: head || "Avant la première séquence", ch: 0, text: "", speakers: new Map(), i: out.length }; out.push(cur); speaker = null; if (k === "sh") return; }
      cur.text += " " + t;
      if (k === "sc") { speaker = charName(t); if (speaker) cur.speakers.set(speaker, (cur.speakers.get(speaker) || 0) + 1); } else if (k !== "sd" && k !== "sp") speaker = null; });
    return out.filter((s) => s.title !== "Avant la première séquence" || s.text.trim());
  }
  const out = [];
  chaptersOf(normPlan(M.plan)).forEach((c, ci) => c.scenes.forEach((n) => { const sc = scenes.get(n.id); out.push({ key: n.id, title: n.title || sc?.title || "Scène", ch: ci, chTitle: c.node.title, text: plain(sc?.content), speakers: new Map(), i: out.length }); }));
  return out;
}

// qui est là : déclaré (corrigé à la main) ou trouvé dans le texte
export function presence(story, sc, ch) {
  const S = (story.sc || {})[sc.key] || {};
  if ((S.no || []).includes(ch.id)) return false;
  if ((S.yes || []).includes(ch.id)) return true;
  if (sc.speakers.has(ch.name.toLocaleUpperCase("fr"))) return true;
  return [ch.name, ...String(ch.alias || "").split(",")].map((x) => x.trim()).filter((x) => x.length > 1).some((x) => reName(x).test(sc.text));
}
// une scène qui découle d'une autre placée après elle
export function causeIssues(story, list) {
  const at = new Map(list.map((s, i) => [s.key, i])); const out = [];
  list.forEach((s, i) => ((story.sc || {})[s.key]?.causes || []).forEach((c) => { const j = at.get(c); if (j != null && j > i) out.push({ s, c: list[j], i, j }); }));
  return out;
}

export function StoryBoard({ ms, list, saveMs, scr, onClose, onGo }) {
  const M = ms.fields.manuscrit; const story = { chars: [], lines: [], sc: {}, ...(M.story || {}) };
  // les personnages : ceux qu'on a déclarés, plus (dans un scénario) tous ceux qui parlent
  const chars = useMemo(() => { const out = [...story.chars]; if (scr) { const known = new Set(out.map((c) => c.name.toLocaleUpperCase("fr"))); const all = new Map(); list.forEach((s) => s.speakers.forEach((n, k) => all.set(k, (all.get(k) || 0) + n)));
    [...all.entries()].sort((a, b) => b[1] - a[1]).forEach(([k]) => { if (!known.has(k)) out.push({ id: "n:" + k, name: k, color: COLORS[out.length % COLORS.length], auto: true }); }); } return out; }, [story.chars, list, scr]); // eslint-disable-line react-hooks/exhaustive-deps
  const [sel, setSel] = useState(null); const [nm, setNm] = useState(""); const [ln, setLn] = useState(""); const [tab, setTab] = useState("grille");
  const save = (o) => saveMs({ story: { ...story, ...o } });
  const scOf = (k) => (story.sc || {})[k] || {};
  const setSc = (k, o) => save({ sc: { ...(story.sc || {}), [k]: { ...scOf(k), ...o } } });
  const P = useMemo(() => chars.map((c) => list.map((s) => presence(story, s, c))), [chars, list, story]); // eslint-disable-line react-hooks/exhaustive-deps
  const issues = causeIssues(story, list);
  const toggle = (s, c, on) => { const S = scOf(s.key); const yes = new Set(S.yes || []); const no = new Set(S.no || []); if (on) { no.delete(c.id); yes.add(c.id); } else { yes.delete(c.id); no.add(c.id); } setSc(s.key, { yes: [...yes], no: [...no] }); };
  const addChar = () => { const n = nm.trim(); if (!n) return; if (chars.some((c) => c.name.toLocaleLowerCase("fr") === n.toLocaleLowerCase("fr"))) { toast("Ce personnage est déjà là"); return; } save({ chars: [...story.chars, { id: uid(), name: n.slice(0, 40), alias: "", color: COLORS[chars.length % COLORS.length] }] }); setNm(""); };
  const addLine = () => { const n = ln.trim(); if (!n) return; save({ lines: [...story.lines, { id: uid(), name: n.slice(0, 40), color: COLORS[(story.lines.length + 3) % COLORS.length] }] }); setLn(""); };
  const lineOn = (s, l) => (scOf(s.key).lines || []).includes(l.id);
  // les chiffres de chaque personnage : combien de scènes, la première, la dernière, la plus longue absence
  const stats = chars.map((c, ci) => { const row = P[ci]; const idx = row.map((v, i) => (v ? i : -1)).filter((i) => i >= 0); let gap = 0; for (let k = 1; k < idx.length; k++) gap = Math.max(gap, idx[k] - idx[k - 1] - 1);
    const lines = list.reduce((a, s) => a + (s.speakers.get(c.name.toLocaleUpperCase("fr")) || 0), 0); return { c, n: idx.length, first: idx[0], last: idx[idx.length - 1], gap, lines }; });
  const S = sel != null ? list[sel] : null;
  const head = (s, i) => <th key={s.key}><button className={"rc-col" + (sel === i ? " on" : "") + (issues.some((x) => x.i === i) ? " warn" : "")} onClick={() => setSel(sel === i ? null : i)} title={`${s.title}${scOf(s.key).beat ? " · " + scOf(s.key).beat : ""}`} data-testid={`rc-col-${i}`}>
    <b>{i + 1}</b>{scOf(s.key).beat && <i className="rc-beat" />}{issues.some((x) => x.i === i) && <IoWarningOutline size={11} />}</button></th>;
  return createPortal(
    <div className="rc" role="dialog" aria-modal="true" aria-label="Le récit" data-testid="rc">
      <header className="rc-top">
        <button className="rc-ib" onClick={onClose} aria-label="Revenir au texte"><IoArrowBack size={16} /></button>
        <div className="rc-tt"><span className="mono">LE RÉCIT · 筋 · {list.length} {scr ? "SÉQUENCES" : "SCÈNES"} · {chars.length} PERSONNAGES</span><b>{ms.title}</b></div>
        <span className="grow" />
        <nav className="rc-tabs">{[["grille", "La grille"], ["chiffres", "Les chiffres"]].map(([k, n]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)} data-testid={`rc-tab-${k}`}>{n}</button>)}</nav>
      </header>
      {issues.length > 0 && <div className="rc-warn" data-testid="rc-issues"><IoWarningOutline size={16} /><span>{issues.map((x, k) => <span key={k}>{scr ? "La séquence" : "La scène"} {x.i + 1} découle de la {x.j + 1}, qui vient après elle. </span>)}</span></div>}
      {tab === "grille" ? <div className="rc-main">
        <div className="rc-grid-wrap">
          {!list.length ? <p className="rc-empty">{scr ? "Ton scénario n'a pas encore de séquence : écris « INT. » ou « EXT. » au début d'une ligne." : "Ton livre n'a pas encore de scène."}</p> :
          <table className="rc-grid">
            <thead><tr><th className="rc-sticky">{scr ? "Séquence" : "Scène"}</th>{list.map(head)}</tr></thead>
            <tbody>
              <tr className="rc-sec"><th className="rc-sticky" colSpan={1}>PERSONNAGES</th><td colSpan={list.length} /></tr>
              {chars.map((c, ci) => <tr key={c.id}><th className="rc-sticky"><i style={{ background: c.color }} />{c.name}<small>{stats[ci].n}</small></th>
                {list.map((s, i) => <td key={s.key} className={sel === i ? "on" : ""}><button className={"rc-cell" + (P[ci][i] ? " in" : "")} style={{ "--c": c.color }} onClick={() => toggle(s, c, !P[ci][i])} aria-label={`${c.name} dans ${s.title} : ${P[ci][i] ? "oui" : "non"}`} /></td>)}</tr>)}
              <tr className="rc-sec"><th className="rc-sticky">INTRIGUES</th><td colSpan={list.length} /></tr>
              {story.lines.map((l) => <tr key={l.id}><th className="rc-sticky"><i style={{ background: l.color, borderRadius: 2 }} />{l.name}<small>{list.filter((s) => lineOn(s, l)).length}</small></th>
                {list.map((s, i) => <td key={s.key} className={sel === i ? "on" : ""}><button className={"rc-cell sq" + (lineOn(s, l) ? " in" : "")} style={{ "--c": l.color }} onClick={() => { const cur = new Set(scOf(s.key).lines || []); if (cur.has(l.id)) cur.delete(l.id); else cur.add(l.id); setSc(s.key, { lines: [...cur] }); }} aria-label={`${l.name} dans ${s.title}`} /></td>)}</tr>)}
            </tbody>
          </table>}
          <div className="rc-add">
            <div><input className="ax-in" value={nm} onChange={(e) => setNm(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addChar()} placeholder={scr ? "Un personnage qui ne parle pas encore" : "Un personnage (Mara, le gardien…)"} data-testid="rc-char" /><button className="msx-pri" onClick={addChar}><IoAdd size={15} /> Personnage</button></div>
            <div><input className="ax-in" value={ln} onChange={(e) => setLn(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addLine()} placeholder="Une intrigue (A : l'enquête, B : l'amour…)" data-testid="rc-line" /><button className="msx-pri" onClick={addLine}><IoAdd size={15} /> Intrigue</button></div>
            <p className="msx-m">{scr ? "Les personnages qui parlent ou qu'on nomme dans l'action sont trouvés tout seuls." : "Un personnage est coché dès que son nom (ou un de ses surnoms) apparaît dans la scène."} Touche une case pour corriger ; touche un numéro pour la fiche de la scène.</p>
          </div>
        </div>
        {S && <aside className="rc-side" data-testid="rc-side">
          <div className="rc-sh"><span className="mono">{scr ? "SÉQUENCE" : `CH. ${S.ch + 1} · SCÈNE`} {sel + 1}</span><button className="rc-ib" onClick={() => setSel(null)} aria-label="Fermer"><IoClose size={15} /></button></div>
          <h3>{S.title}</h3>
          <button className="ax-ghost msx-wide" onClick={() => onGo(S)}><IoArrowRedo size={14} /> Aller au texte</button>
          <p className="mono msx-lab">LE TEMPS FORT</p>
          <input className="ax-in msx-wide" list="rc-beats" value={scOf(S.key).beat || ""} maxLength={60} onChange={(e) => setSc(S.key, { beat: e.target.value })} placeholder="Incident déclencheur, révélation…" data-testid="rc-beat" />
          <datalist id="rc-beats">{BEATS.map((b) => <option key={b} value={b} />)}</datalist>
          <p className="mono msx-lab">QUI EST LÀ</p>
          <div className="msx-chips">{chars.map((c, ci) => <button key={c.id} className={"msx-chip" + (P[ci][sel] ? " on" : "")} onClick={() => toggle(S, c, !P[ci][sel])}><i className="rc-dot" style={{ background: c.color }} />{c.name}</button>)}</div>
          {story.lines.length > 0 && <><p className="mono msx-lab">LES INTRIGUES</p>
            <div className="msx-chips">{story.lines.map((l) => <button key={l.id} className={"msx-chip" + (lineOn(S, l) ? " on" : "")} onClick={() => { const cur = new Set(scOf(S.key).lines || []); if (cur.has(l.id)) cur.delete(l.id); else cur.add(l.id); setSc(S.key, { lines: [...cur] }); }}><i className="rc-dot sq" style={{ background: l.color }} />{l.name}</button>)}</div></>}
          <p className="mono msx-lab">ELLE DÉCOULE DE…</p>
          <select className="ax-in msx-wide" value="" onChange={(e) => { if (!e.target.value) return; const cur = new Set(scOf(S.key).causes || []); cur.add(e.target.value); setSc(S.key, { causes: [...cur] }); }} data-testid="rc-cause">
            <option value="">Ajouter une cause : une scène qui la provoque</option>
            {list.map((x, i) => (x.key === S.key ? null : <option key={x.key} value={x.key}>{i + 1}. {x.title}</option>))}
          </select>
          {(scOf(S.key).causes || []).map((k) => { const j = list.findIndex((x) => x.key === k); if (j < 0) return null; const bad = j > sel; return (
            <div key={k} className={"rc-cause" + (bad ? " bad" : "")}><span>{bad && <IoWarningOutline size={13} />}{j + 1}. {list[j].title}{bad ? " · vient après !" : ""}</span><button onClick={() => setSc(S.key, { causes: (scOf(S.key).causes || []).filter((x) => x !== k) })} aria-label="Retirer"><IoTrashOutline size={13} /></button></div>); })}
          {(() => { const fx = list.filter((x) => (scOf(x.key).causes || []).includes(S.key)); return fx.length ? <><p className="mono msx-lab">ELLE PROVOQUE</p>{fx.map((x) => <div key={x.key} className="rc-cause"><span>{x.i + 1}. {x.title}</span></div>)}</> : null; })()}
        </aside>}
      </div> : <div className="rc-stats">
        <table className="msx-ctab">
          <thead><tr><th>Personnage</th><th>{scr ? "Séq." : "Scènes"}</th><th>Part</th><th>1re</th><th>Dernière</th><th>Absence</th>{scr && <th>Répl.</th>}</tr></thead>
          <tbody>{stats.map((x) => <tr key={x.c.id}><td><i className="rc-dot" style={{ background: x.c.color }} />{x.c.name}</td><td>{x.n}</td><td>{list.length ? Math.round((x.n / list.length) * 100) : 0} %</td><td>{x.first != null ? x.first + 1 : "–"}</td><td>{x.last != null ? x.last + 1 : "–"}</td><td>{x.gap ? `${x.gap} ${scr ? "séq." : "sc."}` : "–"}</td>{scr && <td>{x.lines}</td>}</tr>)}</tbody>
        </table>
        <p className="msx-m">« Absence » : le plus grand nombre de {scr ? "séquences" : "scènes"} d'affilée sans ce personnage. Un personnage important absent trop longtemps se fait oublier du lecteur.</p>
        {story.lines.length > 0 && <><p className="mono msx-lab">LES INTRIGUES DANS LE RÉCIT</p>
          {story.lines.map((l) => <div key={l.id} className="rc-strip"><b><i className="rc-dot sq" style={{ background: l.color }} />{l.name}</b><div>{list.map((s, i) => <span key={s.key} className={lineOn(s, l) ? "in" : ""} style={{ "--c": l.color }} title={`${i + 1}. ${s.title}`} />)}</div></div>)}</>}
        <p className="mono msx-lab">LES TEMPS FORTS</p>
        {list.filter((s) => scOf(s.key).beat).length ? list.map((s, i) => scOf(s.key).beat ? <p key={s.key} className="rc-bt"><b>{i + 1}</b> {scOf(s.key).beat} <small>· {s.title}</small></p> : null) : <p className="msx-m">Aucun temps fort encore : ouvre une scène dans la grille pour en poser un.</p>}
      </div>}
    </div>, document.querySelector(".at-root") || document.body);
}
