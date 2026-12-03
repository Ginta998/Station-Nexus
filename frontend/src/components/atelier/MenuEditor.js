import { useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoClose, IoArrowUp, IoArrowDown, IoChevronBack, IoChevronForward, IoEyeOffOutline, IoEyeOutline, IoAdd, IoExitOutline, IoRefresh, IoBookmarkOutline } from "react-icons/io5";
import { PAGE_KEYS, menuOps, entryLabel, entrySub, tabLabel, pageLabel, EntryIcon, RefIcon, pageIconRef, pageShortcut } from "@/components/atelier/groups";
import IconPicker from "@/components/atelier/IconPicker";
import { addShortcut } from "@/components/atelier/Shortcuts";

// Organiser le menu de l'Atelier : des espaces (une ou plusieurs pages, en onglets), des pages masquées.
// Tout s'enregistre à chaque geste ; « Menu d'origine » remet tout comme avant.
export default function MenuEditor({ at, menu, save, pack, start = {}, onClose }) {
  const [nw, setNw] = useState(start.create ? { label: "", page: start.create } : null);
  const set = (m) => save(m);
  const [pick, setPick] = useState(start.icon || null); // { entry } ou { page }
  const pickEntry = pick?.entry && menu.entries.find((x) => x.id === pick.entry);
  const where = (p) => menu.entries.find((e) => e.pages.includes(p));
  const create = () => {
    if (!nw?.page) return;
    set(menuOps.create(menu, nw.label.trim() || pageLabel(nw.page), nw.page)); setNw(null); toast.success("Nouvel espace créé");
  };
  return createPortal(
    <div className="at-modal mn-wrap" onClick={onClose} data-testid="menu-editor">
      <div className="at-modal-c mn" onClick={(e) => e.stopPropagation()}>
        <div className="at-modal-h"><h2>Organiser le menu</h2><button onClick={onClose} aria-label="Fermer"><IoClose size={20} /></button></div>
        <p className="at-sub mn-lead">Un <b>espace</b> rassemble une ou plusieurs pages ; à plusieurs, elles deviennent des onglets en haut. Sépare une page, range-la ailleurs, masque-la, crée tes propres espaces. Rien n'est supprimé : une page masquée se remet d'un geste.</p>
        <div className="mn-list">
          {menu.entries.map((e, i) => (
            <section key={e.id} className="mn-e" data-testid={`menu-entry-${e.id}`}>
              <div className="mn-eh">
                <button type="button" className="mn-ic" onClick={() => setPick(e.pages.length > 1 ? { entry: e.id } : { page: e.pages[0] })} title="Changer l'icône" data-testid={`menu-icon-${e.id}`}><EntryIcon e={e} menu={menu} pack={pack} size={20} /></button>
                <div className="mn-names">
                  <input value={e.label || ""} placeholder={entryLabel({ ...e, label: "" })} onChange={(ev) => set(menuOps.rename(menu, e.id, ev.target.value, e.sub))} aria-label="Nom de l'espace" data-testid={`menu-name-${e.id}`} />
                  <input className="mono" value={e.sub || ""} placeholder={entrySub({ ...e, sub: "" })} onChange={(ev) => set(menuOps.rename(menu, e.id, e.label, ev.target.value))} aria-label="Sous-titre" />
                </div>
                <div className="mn-acts">
                  <button className="at-icon" disabled={i === 0} onClick={() => set(menuOps.moveEntry(menu, e.id, -1))} aria-label="Monter"><IoArrowUp size={14} /></button>
                  <button className="at-icon" disabled={i === menu.entries.length - 1} onClick={() => set(menuOps.moveEntry(menu, e.id, 1))} aria-label="Descendre"><IoArrowDown size={14} /></button>
                </div>
              </div>
              <div className="mn-pages">
                {e.pages.map((p, j) => (
                  <div key={p} className="mn-p" data-testid={`menu-page-${p.replace("@", "")}`}>
                    {e.pages.length > 1 && <button type="button" className="mn-pic" onClick={() => setPick({ page: p })} title="Icône de l'onglet" aria-label="Icône"><RefIcon r={pageIconRef(menu, p)} pack={pack} size={15} fallback={p} /></button>}
                    <b>{e.pages.length > 1 ? tabLabel(p) : pageLabel(p)}</b>
                    {e.pages.length > 1 && <>
                      <button className="at-icon" disabled={j === 0} onClick={() => set(menuOps.movePage(menu, e.id, p, -1))} aria-label="Onglet vers la gauche"><IoChevronBack size={13} /></button>
                      <button className="at-icon" disabled={j === e.pages.length - 1} onClick={() => set(menuOps.movePage(menu, e.id, p, 1))} aria-label="Onglet vers la droite"><IoChevronForward size={13} /></button>
                      <button className="at-icon" onClick={() => set(menuOps.separate(menu, p))} title="En faire une page à part" aria-label="Séparer" data-testid={`menu-sep-${p.replace("@", "")}`}><IoExitOutline size={13} /></button>
                    </>}
                    <select value="" onChange={(ev) => ev.target.value && set(menuOps.moveTo(menu, p, ev.target.value))} aria-label="Ranger dans un autre espace" data-testid={`menu-move-${p.replace("@", "")}`}>
                      <option value="">Ranger dans…</option>
                      {menu.entries.filter((x) => x !== e).map((x) => <option key={x.id} value={x.id}>{entryLabel(x)}</option>)}
                    </select>
                    {!p.startsWith("@") && <button className="at-icon" onClick={() => addShortcut(at, pageShortcut(p))} title="Ajouter aux raccourcis" aria-label="Raccourci"><IoBookmarkOutline size={13} /></button>}
                    {p !== "settings" && <button className="at-icon" onClick={() => set(menuOps.hide(menu, p))} title="Masquer du menu" aria-label="Masquer" data-testid={`menu-hide-${p.replace("@", "")}`}><IoEyeOffOutline size={13} /></button>}
                  </div>))}
              </div>
              <div className="mn-ef">
                {e.pages.length > 1 && <button className="at-btn ghost sm" onClick={() => set(menuOps.dissolve(menu, e.id))}>Défaire l'espace</button>}
              </div>
            </section>
          ))}
        </div>

        <div className="mn-new">
          {nw ? (
            <div className="mn-newf" data-testid="menu-new-form">
              <input autoFocus value={nw.label} onChange={(e) => setNw({ ...nw, label: e.target.value })} placeholder="Nom du nouvel espace (ex. Atelier d'écriture)" onKeyDown={(e) => e.key === "Enter" && create()} data-testid="menu-new-name" />
              <select value={nw.page} onChange={(e) => setNw({ ...nw, page: e.target.value })} aria-label="Première page">
                <option value="">Première page…</option>
                {PAGE_KEYS.filter((p) => p !== "settings").map((p) => <option key={p} value={p}>{pageLabel(p)}{where(p) ? ` (dans ${entryLabel(where(p))})` : " (masquée)"}</option>)}
              </select>
              <button className="at-btn" onClick={create} disabled={!nw.page} data-testid="menu-new-ok">Créer</button>
              <button className="at-btn ghost" onClick={() => setNw(null)}>Annuler</button>
            </div>
          ) : <button className="at-btn ghost" onClick={() => setNw({ label: "", page: "" })} data-testid="menu-new"><IoAdd size={15} /> Nouvel espace</button>}
        </div>

        {menu.hidden.length > 0 && (
          <div className="mn-hid" data-testid="menu-hidden">
            <p className="mono">MASQUÉES · TOUJOURS LÀ, HORS DU MENU</p>
            <div className="mn-pages">{menu.hidden.map((p) => (
              <div key={p} className="mn-p off"><b>{pageLabel(p)}</b>
                <button className="at-icon" onClick={() => set(menuOps.separate(menu, p))} title="Remettre dans le menu" aria-label="Remettre" data-testid={`menu-show-${p.replace("@", "")}`}><IoEyeOutline size={13} /></button>
                <select value="" onChange={(ev) => ev.target.value && set(menuOps.moveTo(menu, p, ev.target.value))} aria-label="Ranger dans un espace"><option value="">Ranger dans…</option>{menu.entries.map((x) => <option key={x.id} value={x.id}>{entryLabel(x)}</option>)}</select>
              </div>))}</div>
          </div>
        )}
        <div className="at-modal-f"><button className="at-btn ghost" onClick={() => { save(null); toast.success("Menu d'origine remis"); }} data-testid="menu-reset"><IoRefresh size={14} /> Menu d'origine</button><span className="grow" /><button className="at-btn" onClick={onClose}>Terminé</button></div>
      </div>
      {pick && <IconPicker pack={pack} title={pickEntry ? `Icône de « ${entryLabel(pickEntry)} »` : `Icône de ${pageLabel(pick.page)}`} cur={pickEntry ? pickEntry.icon : menu.icons?.[pick.page]}
        onPick={(r) => { set(pickEntry ? menuOps.setIcon(menu, pickEntry.id, r) : menuOps.setPageIcon(menu, pick.page, r)); setPick(null); }} onClose={() => setPick(null)} />}
    </div>, document.querySelector(".at-root") || document.body);
}
