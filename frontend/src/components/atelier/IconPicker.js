import { useState } from "react";
import { createPortal } from "react-dom";
import { IoClose, IoArrowUndo } from "react-icons/io5";
import { PAGES, RefIcon } from "@/components/atelier/groups";
import { packNames, PackIcon } from "@/lib/icons";
import { ICON_LIBS, LibIcon } from "@/lib/iconlib";

// Choisir une icône pour une page ou un espace du menu : celles des pages, le pack de l'Atelier, la bibliothèque
export default function IconPicker({ title, cur, pack, onPick, onClose }) {
  const names = pack ? packNames(pack) : [];
  const tabs = [["pages", "Pages"], ...(names.length ? [["pack", "Pack de l'Atelier"]] : []), ...ICON_LIBS.map((s) => [s.key, s.label])];
  const [tab, setTab] = useState(() => (String(cur || "").startsWith("lib:") ? cur.split(":")[1] : String(cur || "").startsWith("ic:") && names.length ? "pack" : "pages"));
  const lib = ICON_LIBS.find((s) => s.key === tab);
  const items = tab === "pages" ? Object.keys(PAGES).map((k) => [k, PAGES[k].label, <RefIcon r={k} pack={pack} size={26} />])
    : tab === "pack" ? names.map((n) => ["ic:" + n, n, <PackIcon pack={pack} name={n} size={26} />])
    : lib ? Array.from({ length: lib.n }, (_, i) => [`lib:${lib.key}:${i}`, lib.names[i] || "", <LibIcon id={`lib:${lib.key}:${i}`} size={26} />]) : [];
  return createPortal(
    <div className="at-modal mn-wrap ip-wrap" onClick={onClose} data-testid="icon-picker">
      <div className="at-modal-c mn ip" onClick={(e) => e.stopPropagation()}>
        <div className="at-modal-h"><h2>{title}</h2><button onClick={onClose} aria-label="Fermer"><IoClose size={20} /></button></div>
        <div className="ip-tabs" role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)} data-testid={`icon-tab-${k}`}>{l}</button>)}</div>
        <div className="ip-grid">{items.map(([r, l, el]) => (
          <button key={r} type="button" className={"ip-it" + (cur === r ? " on" : "")} onClick={() => onPick(r)} title={l} aria-label={l || r} data-testid={`icon-${r.replace(/:/g, "-")}`}>{el}</button>))}</div>
        <div className="at-modal-f">
          <button className="at-btn ghost" onClick={() => onPick(null)} data-testid="icon-reset"><IoArrowUndo size={14} /> Icône d'origine</button>
          <span className="grow" />{lib && <small className="mono ip-by">{lib.label.toUpperCase()} · {lib.by}</small>}
        </div>
      </div>
    </div>, document.querySelector(".at-root") || document.body);
}
