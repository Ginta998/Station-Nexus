import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ITEM_MIME } from "@/components/atelier/ContextMenu";
import { labConfirm } from "@/components/atelier/LabDialog";
import { dropToFolder } from "@/components/atelier/itemActions";
import { isFolder } from "@/lib/atelier";

// Les gestes du Drive (Nexus OS, repris de l'essai) : on soulève un élément (appui long au doigt, ou on le saisit à la souris),
// on le glisse vers un dossier, un univers, l'Inbox ou la corbeille. Deux grandes cibles apparaissent en bas pendant le geste ;
// le nom de l'endroit visé suit le doigt, et la page défile toute seule près des bords.
const idDe = (el) => { const c = el?.closest?.("[data-testid^='atelier-item-']"); return c ? c.dataset.testid.replace("atelier-item-", "") : null; };

export default function DragCibles({ at }) {
  const [actif, setActif] = useState(false); const [vise, setVise] = useState(""); const [pos, setPos] = useState(null);
  const tenu = useRef(null); const atR = useRef(at); atR.current = at;
  const poser = async (ids, cible) => {
    const A = atR.current; const L = ids.map((id) => A.items.find((x) => x.id === id)).filter((x) => x && !isFolder(x));
    if (!L.length) return;
    if (cible.k === "inbox") { for (const it of L) await A.saveItem({ ...it, universe_id: null, fields: { ...(it.fields || {}), folder_id: null } }); toast.success(L.length > 1 ? `${L.length} éléments renvoyés dans l'Inbox` : "Renvoyé dans l'Inbox"); }
    else if (cible.k === "corbeille") { if (!(await labConfirm(L.length > 1 ? `Supprimer ces ${L.length} éléments ?` : `Supprimer « ${L[0].title || "Sans titre"} » ?`))) return; for (const it of L) await A.removeItem(it.id); toast.success("Supprimé"); }
    else if (cible.k === "dossier") L.forEach((it) => dropToFolder(A, cible.id)(it.id));
    else if (cible.k === "univers") { for (const it of L) await A.saveItem({ ...it, universe_id: cible.id, fields: { ...(it.fields || {}), folder_id: null } }); toast.success(`Rangé dans ${A.universes.find((u) => u.id === cible.id)?.name || "l'univers"}`); }
  };
  const cibleDe = (el) => {
    if (!el) return null; const t = el.closest?.("[data-drag-cible]"); if (t) return { k: t.dataset.dragCible, nom: t.dataset.nom };
    const f = el.closest?.("[data-drop-folder]"); if (f) return { k: "dossier", id: f.dataset.dropFolder, nom: f.dataset.nom || "le dossier" };
    const u = el.closest?.("[data-drop-universe]"); if (u) return { k: "univers", id: u.dataset.dropUniverse, nom: u.dataset.nom || "l'univers" };
    return null;
  };
  // à la souris : le glisser-déposer du navigateur montre les cibles
  useEffect(() => {
    const deb = (e) => { if ([...(e.dataTransfer?.types || [])].includes(ITEM_MIME)) setActif(true); };
    const fin = () => setTimeout(() => setActif(false), 50);
    window.addEventListener("dragstart", deb, true); window.addEventListener("dragend", fin, true); window.addEventListener("drop", fin, true);
    return () => { window.removeEventListener("dragstart", deb, true); window.removeEventListener("dragend", fin, true); window.removeEventListener("drop", fin, true); };
  }, []);
  // au doigt : un appui long soulève l'élément
  useEffect(() => {
    let t = 0;
    const down = (e) => { if (e.pointerType !== "touch") return; const id = idDe(e.target); if (!id) return; const x0 = e.clientX, y0 = e.clientY;
      t = setTimeout(() => { window.__nxTenu = true; tenu.current = { id, titre: (atR.current.items.find((i) => i.id === id)?.title) || "Élément", x0, y0, bouge: false }; setActif(true); setPos({ x: x0, y: y0 }); navigator.vibrate?.(12); }, 480);
      const annule = (ev) => { if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) > 10 && !tenu.current) { clearTimeout(t); window.removeEventListener("pointermove", annule); } };
      window.addEventListener("pointermove", annule); };
    const move = (e) => { if (!tenu.current) return; e.preventDefault(); if (Math.abs(e.clientX - tenu.current.x0) + Math.abs(e.clientY - tenu.current.y0) > 12) tenu.current.bouge = true; setPos({ x: e.clientX, y: e.clientY }); const c = cibleDe(document.elementFromPoint(e.clientX, e.clientY)); setVise(c ? c.nom : "");
      const sc = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".nxo-corps, .at-main"); if (sc) { if (e.clientY < 90) sc.scrollBy(0, -14); else if (e.clientY > window.innerHeight - 160) sc.scrollBy(0, 14); } };
    const up = (e) => { clearTimeout(t); const h = tenu.current; if (!h) return; tenu.current = null; window.__nxTenu = false; setActif(false); setPos(null); setVise("");
      // relâché sans bouger : le menu de l'élément, comme un appui long ordinaire
      if (!h.bouge) { const el = document.querySelector(`[data-testid="atelier-item-${h.id}"]`); el?.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: h.x0, clientY: h.y0 })); return; }
      const c = cibleDe(document.elementFromPoint(e.clientX, e.clientY)); if (c) poser([h.id], c); };
    window.addEventListener("pointerdown", down, true); window.addEventListener("pointermove", move, { passive: false }); window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", up, true);
    return () => { window.removeEventListener("pointerdown", down, true); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", up, true); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const drop = (k, nom) => ({ "data-drag-cible": k, "data-nom": nom, onDragOver: (e) => { e.preventDefault(); e.currentTarget.classList.add("on"); }, onDragLeave: (e) => e.currentTarget.classList.remove("on"),
    onDrop: (e) => { e.preventDefault(); e.currentTarget.classList.remove("on"); const ids = (e.dataTransfer.getData(ITEM_MIME) || "").split(",").filter(Boolean); setActif(false); if (ids.length) poser(ids, { k }); } });
  if (!actif) return null;
  return (<>
    {pos && tenu.current && <div className="dg-tenu" style={{ left: pos.x, top: pos.y }}><b>{tenu.current.titre}</b>{vise && <small>→ {vise}</small>}</div>}
    <div className="dg-cibles" data-testid="drag-cibles"><div className="dg-c" {...drop("inbox", "l'Inbox")}>Renvoyer dans l'Inbox</div><div className="dg-c rouge" {...drop("corbeille", "la corbeille")}>Corbeille</div></div>
  </>);
}
