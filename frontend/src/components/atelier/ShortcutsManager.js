import { useState } from "react";
import { IoChevronBack, IoChevronForward, IoClose, IoAdd } from "react-icons/io5";
import { scInfo, scKey, addShortcut } from "@/components/atelier/Shortcuts";
import ShortcutPicker from "@/components/atelier/ShortcutPicker";

// Les raccourcis (la barre du bas du Hub, et le widget Raccourcis de Cristal) : des tuiles, qu'on avance, recule ou retire
export default function ShortcutsManager({ at }) {
  const list = at.config.shortcuts || [];
  const [open, setOpen] = useState(false);
  const save = (l) => at.saveConfig({ shortcuts: l });
  const move = (i, d) => { const l = [...list]; [l[i], l[i + d]] = [l[i + d], l[i]]; save(l); };
  return (
    <div data-testid="shortcuts-manager">
      <div className="scm-grid">
        {list.map((s, i) => { const inf = scInfo(s, at); return (
          <div key={scKey(s)} className="scm-t" style={inf?.color ? { "--c": inf.color } : undefined} data-testid={`shortcut-row-${i}`}>
            <b>{inf?.kanji || "?"}</b><span>{inf?.label || "Élément supprimé"}</span>
            <span className="scm-a">
              <button disabled={i === 0} onClick={() => move(i, -1)} aria-label="Avancer"><IoChevronBack size={14} /></button>
              <button disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label="Reculer"><IoChevronForward size={14} /></button>
              <button onClick={() => save(list.filter((_, j) => j !== i))} aria-label="Retirer" data-testid={`shortcut-remove-${i}`}><IoClose size={14} /></button>
            </span>
          </div>); })}
        <button className={"scm-add" + (open ? " on" : "")} onClick={() => setOpen(!open)} data-testid="shortcut-add"><IoAdd size={18} />{open ? "Fermer" : "Ajouter"}</button>
      </div>
      {!list.length && !open && <p className="at-sub">Aucun raccourci pour l'instant. Ajoute-en ici, ou par clic droit / appui long sur un univers, une fiche ou une app.</p>}
      {open && <ShortcutPicker at={at} onPick={(s) => addShortcut(at, s)} />}
    </div>
  );
}
