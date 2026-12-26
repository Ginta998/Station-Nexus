import { useEffect, useMemo, useRef, useState } from "react";
import { IoSearch, IoAdd, IoClose } from "react-icons/io5";
import { KINDS, stripHtml, isOeuvre } from "@/lib/atelier";
import { PAGES, pageOn } from "@/components/atelier/groups";
import { useCreations } from "@/components/atelier/nexusos/oeuvres";
import { ouvrirFicheShop } from "@/lib/shopFiche";
import { useApp } from "@/context/AppContext";
import { archiveCodes, pad } from "@/lib/archive";
import "@/components/atelier/labo.css";

// La recherche de l'Atelier (Ctrl K). 26 déc. (Brichel) : elle trouve vraiment tout, sans signe à taper : les applis, les artefacts pas encore
// installés, les réglages, les œuvres de la Station, les textes, les univers, les livres. Et elle s'appelle « Rechercher ».
const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const faire = (u) => window.dispatchEvent(new CustomEvent("nx-os-faire", { detail: u }));
const REGLAGES = [["Le son", "volume sons musique bruit couper", "os:reglage:son"], ["Le démarrage", "splash ouverture entrée animation", "os:reglage:demarrage"], ["La sécurité", "code mot de passe sayuri protéger", "os:reglage:securite"], ["L'apparence", "texte taille police lettres couleur", "os:reglage:apparence"], ["Le thème et le fond", "habiller couleurs fond écran image décor plaque", "os:habiller"], ["Ajouter un widget", "widgets bureau horloge météo", "os:widgets"], ["Déplacer les widgets", "modifier le bureau ranger", "os:modifier"], ["La barre du bas", "dock boutons", "os:dock"]];
const MOTS = { mannequin: "pose dessin corps", carnet: "dessin croquis", manuscrit: "écrire livre roman scénario", "@galerie": "images photos fonds", "@web": "internet site", stats: "chiffres visites", tasks: "tâches à faire", comptes: "urssaf impôts", "@comptes": "csc argent ventes services soutien commandes", creations: "publier partager œuvres" };
const TABS = [["all", "TOUT"], ["p", "APPLIS"], ["u", "UNIVERS"], ["o", "ŒUVRES"], ["e", "ÉLÉMENTS"]];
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

  const cr = useCreations();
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
      .map((b) => ({ key: "b" + b.id, cat: "e", code: "AX", kj: "書", title: b.title, sub: ["LIVRE", (b.author || "").toUpperCase()].filter(Boolean).join(" · "), type: "Livre", where: "Alexandrie", date: "", prev: b.blurb || "", run: () => { close(); go({ name: "alexandrie", book: b.id }); } })) : [];
    // les applis, les réglages et les œuvres de la Station : ce qui commence par le mot cherché passe devant
    const nq = norm(needle), oui = (...t) => t.some((y) => norm(y).split(/[^a-z0-9]+/).some((w) => w.startsWith(nq)) || norm(y).startsWith(nq)); const mods = at.config?.modules || [];
    const applis = nq.length < 2 ? [] : Object.entries(PAGES).filter(([k, P]) => !["@bunny", "devlog", "publish"].includes(k) && oui(P.label, P.tab, P.sub, MOTS[k])).map(([k, P]) => { const la = k.startsWith("@") ? !P.module || mods.includes(P.module) : pageOn(k, mods);
      return { key: "p" + k, cat: "p", code: "→", kj: P.kj || "門", title: P.label, sub: la ? (P.sub || "").toUpperCase() : "PAS ENCORE INSTALLÉ", type: la ? "Appli" : "Nexus Shop", where: "Atelier", date: "", r: norm(P.label).startsWith(nq) ? 0 : 1, run: () => { close(); if (la) faire("app:" + k); else ouvrirFicheShop(P.module); } }; }).sort((a, b) => a.r - b.r);
    const regl = nq.length < 2 ? [] : REGLAGES.filter(([t, m]) => oui(t, m)).map(([t, , u]) => ({ key: "r" + u, cat: "p", code: "→", kj: "設", title: t, sub: "RÉGLAGE", type: "Réglage", where: "Atelier", date: "", run: () => { close(); faire(u); } }));
    const lies = new Set(items.map((i) => norm(i.title))); const oeuvres = nq.length < 2 ? [] : cr.filter((c) => oui(c.title, c.tagline) && !lies.has(norm(c.title))).slice(0, 12).map((c) => ({ key: "c" + c.id, cat: "o", code: "→", kj: c.kanji || "作", title: c.title, sub: "ŒUVRE DE TA STATION", type: "Œuvre", where: c.univers || "Station", date: day(c.updated_at), run: () => { close(); faire("oeuvre:" + c.id); } }));
    return [...applis, ...regl, ...oeuvres, ...unis, ...items, ...livres].filter((r) => tab === "all" || r.cat === tab);
  }, [needle, at, texts, codes, go, open, tab, mode, reste, biblio, cr]); // eslint-disable-line react-hooks/exhaustive-deps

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
        <div className="ai-top"><h2 id="ai-t" className="ai-title">Rechercher</h2><button onClick={close} aria-label="Fermer">FERMER <IoClose size={13} /></button></div>
        <label className="ai-in">
          <IoSearch size={17} aria-hidden="true" />
          <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); }} onKeyDown={onKey} placeholder="Un texte, une œuvre, un artefact, un réglage" aria-label="Rechercher" data-testid="atelier-palette-input" />
          <kbd>ÉCHAP</kbd>
        </label>
        <div className="ai-tabs" role="tablist" aria-label="Filtrer">
          {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); sfx?.("nav"); input.current?.focus(); }}>{l}</button>)}
        </div>
        <div className="ai-head" aria-hidden="true"><span>FICHIER</span><span>TITRE / 題名</span><span>TYPE</span><span>UNIVERS</span><span>MODIFIÉ</span></div>
        <div className="ai-list" ref={list}>
          {results.length === 0 && <p className="ai-empty">{needle ? `Rien ne s'appelle « ${q.trim()} ».` : "Tape les premières lettres."}</p>}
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
        <div className="ai-foot"><span>{results.length} RÉSULTAT{results.length > 1 ? "S" : ""}</span><span className="keys">↑↓ NAVIGUER · TAB FILTRER · ENTRÉE OUVRIR</span></div>
      </div>
    </div>
  );
}
