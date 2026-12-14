import { useMemo, useState } from "react";
import { IoSearch } from "react-icons/io5";
import { isOeuvre, KINDS } from "@/lib/atelier";
import { sections, subSections, appShortcut, allApps } from "@/components/atelier/Shortcuts";

// Choisir un raccourci : des familles en onglets, une recherche, des tuiles (au lieu d'une liste déroulante sans fin)
export default function ShortcutPicker({ at, onPick }) {
  const [fam, setFam] = useState("pages");
  const [q, setQ] = useState("");
  const FAM = useMemo(() => ({
    pages: ["Pages", [...sections().map(([k, l, kj]) => ({ s: { t: "view", v: k }, l, kj })), ...subSections().map((x) => ({ s: x, l: x.label, kj: "・" }))]],
    univers: ["Univers", at.universes.map((u) => ({ s: { t: "universe", id: u.id }, l: u.name, kj: u.kanji || u.name[0], c: u.color }))],
    oeuvres: ["Œuvres", at.items.filter(isOeuvre).map((o) => ({ s: { t: "item", id: o.id }, l: o.title || "Sans titre", kj: "作" }))],
    fiches: ["Fiches", at.items.filter((i) => !isOeuvre(i) && i.title).slice(0, 400).map((i) => ({ s: { t: "item", id: i.id }, l: i.title, kj: KINDS[i.kind]?.kanji || "・" }))],
    apps: ["Apps", allApps(at).map((a) => ({ s: appShortcut(a), l: a.title, kj: a.k || a.title[0], c: a.color }))],
  }), [at.universes, at.items, at.links]); // eslint-disable-line react-hooks/exhaustive-deps
  const n = q.trim().toLowerCase();
  const list = (n ? Object.values(FAM).flatMap(([, l]) => l) : FAM[fam][1]).filter((x) => !n || x.l.toLowerCase().includes(n)).slice(0, 60);
  return (
    <div className="scp" data-testid="shortcut-picker">
      <label className="scp-q"><IoSearch size={16} aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une page, un univers, une fiche…" aria-label="Chercher" data-testid="shortcut-picker-q" /></label>
      {!n && <div className="scp-tabs" role="tablist">{Object.entries(FAM).filter(([, [, l]]) => l.length).map(([k, [l, items]]) => <button key={k} role="tab" aria-selected={fam === k} className={fam === k ? "on" : ""} onClick={() => setFam(k)} data-testid={`scp-tab-${k}`}>{l}<small>{items.length}</small></button>)}</div>}
      <div className="scp-grid">
        {list.map((x, i) => <button key={i} onClick={() => onPick(x.s)} style={x.c ? { "--c": x.c } : undefined} data-testid={`scp-item-${i}`}><b>{x.kj}</b><span>{x.l}</span></button>)}
        {!list.length && <p className="scp-vide">Rien ne correspond.</p>}
      </div>
    </div>
  );
}
