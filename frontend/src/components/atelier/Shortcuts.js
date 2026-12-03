import { useState } from "react";
import { IoChevronUp, IoChevronDown, IoAdd } from "react-icons/io5";
import { toast } from "sonner";
import { KINDS, isOeuvre } from "@/lib/atelier";
import { DEFAULT_APPS, popOut } from "@/lib/embed";
import { PAGES } from "@/components/atelier/groups";

// Raccourcis de la barre du bas (téléphone) : vers n'importe quel endroit de l'Atelier
// Toutes les pages de l'Atelier (voir groups.js), plus la recherche ; et leurs sous-sections (Cinéma › Séries…)
export const sections = () => [...Object.entries(PAGES).map(([k, P]) => [k.replace("@", ""), P.label, P.kj]), ["search", "Recherche", "探"]];
export const subSections = () => Object.entries(PAGES).flatMap(([k, P]) => (P.subs || []).map(([s, l]) => ({ t: "view", v: k, sub: s, label: `${P.label} › ${l}` })));
const ACTIONS = ["search", "bunny", "focus"];

export const scKey = (s) => `${s.t}:${s.id || s.v || s.key}${s.sub ? "/" + s.sub : ""}`;

export function scInfo(s, at) {
  if (s.t === "view") { const x = sections().find(([k]) => k === s.v); return x ? { label: s.label || x[1], kanji: x[2] } : null; }
  if (s.t === "universe") { const u = at.universes.find((x) => x.id === s.id); return u ? { label: u.name, kanji: u.kanji || u.name[0], color: u.color } : null; }
  if (s.t === "item") {
    const it = at.items.find((x) => x.id === s.id); if (!it) return null;
    return { label: it.title || "Sans titre", kanji: isOeuvre(it) ? "作" : KINDS[it.kind]?.kanji || "・", color: at.universes.find((u) => u.id === it.universe_id)?.color };
  }
  if (s.t === "app") return { label: s.title, kanji: s.k || s.title[0], color: s.color };
  return null;
}

export function runShortcut(s, a) {
  if (s.t === "view") return ACTIONS.includes(s.v) ? a.action(s.v) : a.go({ name: s.v, ...(s.sub ? { sub: s.sub, ...(s.v === "alexandrie" ? { room: s.sub } : {}) } : {}) });
  if (s.t === "universe") return a.go({ name: "universe", id: s.id });
  if (s.t === "item") { const it = a.at.items.find((x) => x.id === s.id); return isOeuvre(it) ? a.go({ name: "oeuvre", id: s.id }) : a.open(s.id); }
  if (s.t === "app") {
    const m = (() => { try { return JSON.parse(localStorage.getItem("nexus-app-mode") || "{}")[s.key]; } catch { return null; } })();
    if (m === "tab") return window.open(s.url, "_blank", "noopener");
    if (m === "embed") return a.launch({ title: s.title, url: s.url });
    return popOut(s.url, "nexus-" + s.key);
  }
}

export const addShortcut = async (at, s) => {
  const list = at.config.shortcuts || [];
  if (list.some((x) => scKey(x) === scKey(s))) return toast.message("Déjà dans tes raccourcis");
  await at.saveConfig({ shortcuts: [...list, s] }); toast.success("Ajouté aux raccourcis");
};
export const appShortcut = (a) => ({ t: "app", key: a.key, title: a.title, url: a.url, color: a.color, k: a.k });
export const allApps = (at) => [...DEFAULT_APPS, ...at.links.filter((l) => l.kind === "app").map((l) => ({ key: l.id, title: l.title, url: l.url, color: l.color, k: l.title[0] }))];

export function ShortcutBar({ at, run, onAdd, onBunny }) {
  const list = (at.config.shortcuts || []).map((s) => ({ s, i: scInfo(s, at) })).filter((x) => x.i);
  const [open, setOpen] = useState(() => localStorage.getItem("nexus-sc-open") === "1");
  const [hidden, setHidden] = useState(() => localStorage.getItem("nexus-sc-hidden") === "1");
  if (!list.length && !onBunny) return null;
  const hide = (h) => { localStorage.setItem("nexus-sc-hidden", h ? "1" : "0"); setHidden(h); };
  if (hidden) return <button className="at-sc-tab" onClick={() => hide(false)} aria-label="Afficher les raccourcis" data-testid="atelier-shortcuts-show"><IoChevronUp size={16} /></button>;
  const toggle = () => setOpen((o) => { localStorage.setItem("nexus-sc-open", o ? "0" : "1"); return !o; });
  return (
    <nav className={"at-scbar" + (open ? " open" : "")} data-testid="atelier-shortcuts">
      <button className="at-sc-toggle" onClick={toggle} aria-label={open ? "Remettre en bas" : "Déployer"} data-testid="atelier-shortcuts-toggle">{open ? <IoChevronDown size={16} /> : <IoChevronUp size={16} />}</button>
      <div className="at-sc-list">
        {onBunny && <button className="at-sc bunny" onClick={() => { if (open) toggle(); onBunny(); }} data-testid="atelier-shortcut-bunny"><span className="kj">兎</span><span className="lb">Bunny</span></button>}
        {list.map(({ s, i }) => (
          <button key={scKey(s)} className="at-sc" style={{ "--u": i.color || "var(--brand)" }} onClick={() => { if (open) toggle(); run(s); }} data-testid={`atelier-shortcut-${scKey(s).replace(/[^\w-]/g, "-")}`}>
            <span className="kj">{i.kanji}</span><span className="lb">{i.label}</span>
          </button>
        ))}
        <button className="at-sc" onClick={() => hide(true)} data-testid="atelier-shortcuts-hide"><span className="kj"><IoChevronDown size={16} /></span><span className="lb">Masquer</span></button>
        <button className="at-sc add" onClick={onAdd} data-testid="atelier-shortcuts-manage"><span className="kj"><IoAdd size={16} /></span><span className="lb">Gérer</span></button>
      </div>
    </nav>
  );
}
