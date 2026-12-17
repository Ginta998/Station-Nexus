import { useEffect, useMemo, useRef, useState } from "react";
import { IoSearch, IoAdd, IoClose } from "react-icons/io5";
import { KINDS, stripHtml, isOeuvre } from "@/lib/atelier";
import { PAGES, pageOn } from "@/components/atelier/groups";
import { useApp } from "@/context/AppContext";
import { archiveCodes, pad } from "@/lib/archive";
import "@/components/atelier/labo.css";

// Index des archives (Ctrl K) — recherche de tout l'Atelier, façon répertoire de laboratoire, au clavier
const TABS = [["all", "TOUT"], ["u", "UNIVERS"], ["o", "ŒUVRES"], ["e", "ÉLÉMENTS"]];
const day = (d) => { if (!d) return "—"; const x = new Date(d); return isNaN(x) ? "—" : x.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "2-digit" }); };

export default function CommandPalette({ at, go, open, onClose, newUniverse }) {
  const { sfx } = useApp();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("all");
  const [sel, setSel] = useState(0);
  const input = useRef(null);
  const list = useRef(null);
  useEffect(() => { input.current?.focus(); sfx?.("open"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => { sfx?.("close"); onClose(); };

  const texts = useMemo(() => Object.fromEntries(at.items.map((i) => [i.id, `${i.title} ${(i.tags || []).join(" ")} ${stripHtml(i.content)}`.toLowerCase()])), [at.items]);
  // Codes d'archive stables : ordre de création
  const codes = useMemo(() => archiveCodes(at.items), [at.items]);
  // « + » pour créer, « > » pour aller quelque part (une appli de l'Atelier)
  const mode = q.trimStart().startsWith("+") ? "plus" : q.trimStart().startsWith(">") ? "aller" : "";
  const reste = mode ? q.trimStart().slice(1).trim() : q.trim();
  const needle = mode ? "" : q.trim().toLowerCase();

  const [biblio, setBiblio] = useState(null);
  useEffect(() => { if (biblio || q.trim().length < 2) return; import("@/data/alexandrie").then((m) => setBiblio((m.BOOKS || []).map((b) => ({ id: b.id, title: b.title, author: b.author, room: b.room, blurb: String(b.blurb || b.about || b.summary || "").slice(0, 500) })))).catch(() => setBiblio([])); }, [q, biblio]);
  const results = useMemo(() => {
    const uname = (id) => at.universes.find((u) => u.id === id)?.name;
    const unis = at.universes.map((u, i) => ({ u, i })).filter(({ u }) => !needle || `${u.name} ${u.group || ""}`.toLowerCase().includes(needle)).slice(0, needle ? 10 : 6)
      .map(({ u, i }) => ({ key: "u" + u.id, cat: "u", code: `U-${pad(i + 1, 2)}`, kj: u.kanji || u.name[0], color: u.color, title: u.name, sub: u.group ? u.group.toUpperCase() : "UNIVERS", type: "Univers", where: "—", date: day(u.updated_at), run: () => go({ name: "universe", id: u.id }) }));
    const items = (needle ? at.items.filter((i) => texts[i.id].includes(needle)) : at.items.slice(0, 12)).slice(0, 40).map((i) => {
      const t = texts[i.id]; const p = needle ? t.indexOf(needle) : -1;
      const snip = p > (i.title || "").length ? "…" + t.slice(Math.max(0, p - 30), p + 60) + "…" : "";
      const oe = isOeuvre(i);
      const r = { prev: stripHtml(i.content || "").slice(0, 700), key: "i" + i.id, cat: oe ? "o" : "e", code: codes[i.id], kj: KINDS[i.kind]?.kanji, title: i.title || "Sans titre", sub: oe ? "ŒUVRE" : (KINDS[i.kind]?.label || "").toUpperCase(), snip, type: oe ? "Œuvre" : KINDS[i.kind]?.label, where: uname(i.universe_id) || "Inbox", date: day(i.updated_at), run: () => open(i.id) };
      // un livre d'Alexandrie s'ouvre dans Alexandrie, pas dans l'éditeur de documents
      if (i.fields?.vision) Object.assign(r, { sub: "VISION", type: "Vision", where: "Vision" });
      if (i.fields?.alexandrie) Object.assign(r, { sub: "LIVRE", type: "Livre", where: "Alexandrie", run: () => go({ name: "alexandrie", book: i.fields.alexandrie.of || "item:" + i.id }) });
      return r;
    });
    if (mode === "plus") return [];
    if (mode === "aller") { const n = reste.toLowerCase(); return Object.entries(PAGES).filter(([k, P]) => !k.startsWith("@") && pageOn(k, at.config?.modules || []) && (!n || `${P.label} ${P.sub || ""}`.toLowerCase().includes(n))).slice(0, 20)
      .map(([k, P]) => ({ key: "p" + k, cat: "p", code: "→", kj: P.kj || "門", title: P.label, sub: (P.sub || "").toUpperCase(), type: "Appli", where: "Atelier", date: "", run: () => { close(); go({ name: k }); } })); }
    // les livres d'Alexandrie (titre, auteur, salle), chargés seulement quand on cherche
    const livres = needle.length >= 2 ? (biblio || []).filter((b) => `${b.title} ${b.author || ""} ${b.room || ""}`.toLowerCase().includes(needle)).slice(0, 12)
      .map((b) => ({ key: "b" + b.id, cat: "e", code: "AX", kj: "書", title: b.title, sub: (b.author || "").toUpperCase(), type: "Livre", where: "Alexandrie", date: "", prev: b.blurb || "", run: () => { close(); go({ name: "alexandrie", book: b.id }); } })) : [];
    return [...unis, ...items, ...livres].filter((r) => tab === "all" || r.cat === tab);
  }, [needle, at, texts, codes, go, open, tab, mode, reste, biblio]); // eslint-disable-line react-hooks/exhaustive-deps

  const actions = useMemo(() => mode === "aller" ? [] : mode === "plus" ? [
    { key: "c-note", title: reste ? `Une idée dans l'Inbox : « ${reste} »` : "Une idée dans l'Inbox", run: async () => { const it = await at.createItem({ kind: "note", title: reste || "Idée" }); close(); open(it.id); } },
    { key: "c-doc", title: reste ? `Un document : « ${reste} »` : "Un document", run: async () => { const it = await at.createItem({ kind: "document", title: reste || "Sans titre", content: "" }); close(); open(it.id); } },
    { key: "c-ms", title: "Un manuscrit", run: () => { close(); go({ name: "manuscrit" }); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-ms-nouveau", { detail: "livre" })), 420); } },
    { key: "c-sc", title: "Un scénario", run: () => { close(); go({ name: "manuscrit" }); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-ms-nouveau", { detail: "scenario" })), 420); } },
    { key: "c-uni", title: "Un univers", run: newUniverse },
  ] : [
    { key: "a-note", title: needle ? `Créer la note « ${q.trim()} »` : "Nouvelle note dans l'Inbox", run: async () => { const it = await at.createItem({ kind: "note", title: q.trim() }); open(it.id); } },
    { key: "a-uni", title: "Nouvel univers", run: newUniverse },
  ], [needle, q, at, open, newUniverse, mode, reste]); // eslint-disable-line react-hooks/exhaustive-deps
  const all = [...results, ...actions];

  useEffect(() => setSel(0), [needle, tab]);
  useEffect(() => { list.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: "nearest" }); }, [sel]);
  const onKey = (e) => {
    if (e.key === "Escape") close();
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(all.length - 1, s + 1)); sfx?.("hover"); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); sfx?.("hover"); }
    if (e.key === "Tab") { e.preventDefault(); const i = TABS.findIndex(([k]) => k === tab); setTab(TABS[(i + (e.shiftKey ? TABS.length - 1 : 1)) % TABS.length][0]); sfx?.("nav"); }
    if (e.key === "Enter") all[sel]?.run();
  };

  return (
    <div className="ai-wrap" onClick={close} data-testid="atelier-palette">
      <div className="ai" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="ai-t">
        <div className="ai-top"><span>ATELIER / RÉPERTOIRE DES ARCHIVES</span><button onClick={close} aria-label="Fermer">FERMER <IoClose size={13} /></button></div>
        <h2 id="ai-t" className="ai-title">INDEX DES ARCHIVES</h2>
        <label className="ai-in">
          <IoSearch size={17} aria-hidden="true" />
          <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); }} onKeyDown={onKey} placeholder="Chercher · « + » pour créer · « > » pour aller dans une appli" aria-label="Rechercher dans les archives" data-testid="atelier-palette-input" />
          <kbd>ÉCHAP</kbd>
        </label>
        <div className="ai-tabs" role="tablist" aria-label="Filtrer">
          {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); sfx?.("nav"); input.current?.focus(); }}>{l}</button>)}
        </div>
        <div className="ai-head" aria-hidden="true"><span>FICHIER</span><span>TITRE / 題名</span><span>TYPE</span><span>UNIVERS</span><span>MODIFIÉ</span></div>
        <div className="ai-list" ref={list}>
          {results.length === 0 && <p className="ai-empty">Aucune archive ne correspond{needle ? ` à « ${q.trim()} »` : ""}.</p>}
          {results.map((r, i) => (
            <button key={r.key} data-i={i} className={"ai-row" + (i === sel ? " on" : "")} style={{ animationDelay: `${Math.min(i, 12) * 22}ms` }} onMouseEnter={() => setSel(i)} onClick={r.run} data-testid={`atelier-palette-result-${i}`}>
              <span className="code">{r.code}</span>
              <span className="tx"><b><i style={r.color ? { color: r.color } : undefined}>{r.kj}</i>{r.title}</b><small>{r.sub}</small>{r.snip && <em>{r.snip}</em>}</span>
              <span className="ty">{r.type}</span>
              <span className="wh">{r.where}</span>
              <span className="dt">{r.date}</span>
            </button>
          ))}
          <div className="ai-acts">
            {actions.map((a, j) => { const i = results.length + j; return (
              <button key={a.key} data-i={i} className={"ai-act" + (i === sel ? " on" : "")} onMouseEnter={() => setSel(i)} onClick={a.run} data-testid={`atelier-palette-result-${i}`}><IoAdd size={14} aria-hidden="true" />{a.title}</button>
            ); })}
          </div>
        </div>
        {results[sel] && (results[sel].prev || results[sel].snip) && <aside className="ai-ap" aria-label="Aperçu" data-testid="atelier-palette-apercu"><small>{results[sel].type} · {results[sel].where}</small><b>{results[sel].title}</b><p>{results[sel].prev || results[sel].snip}</p></aside>}
        <div className="ai-foot"><span>{results.length} RÉSULTAT{results.length > 1 ? "S" : ""}</span><span className="keys">↑↓ NAVIGUER · TAB FILTRER · ENTRÉE OUVRIR</span><span className="db">BASE INTERNE <i /> CONNECTÉE</span></div>
      </div>
    </div>
  );
}
