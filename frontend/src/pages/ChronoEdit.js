import { useState } from "react";
import { toast } from "sonner";
import { IoAddOutline, IoCloudUploadOutline, IoTrashOutline } from "react-icons/io5";
import { CHAPITRES, ETAPES } from "@/data/chronologie";
import { uploadJournalImage } from "@/lib/api";

/* La Chronologie au crayon : on réécrit les textes d'un chapitre ou d'une étape, on masque une étape,
   on en ajoute une (avec ses captures). Rien n'est perdu : les textes d'origine restent dans le code. */
const CH_F = [["t", "Titre du chapitre"], ["d", "Période"], ["x", "Ce qu'il raconte", 3]];
const ET_F = [["titre", "Titre"], ["date", "Date"], ["pourquoi", "Pourquoi", 4], ["texte", "Ce qu'on voyait", 5]];

function Champs({ champs, base, val, onSet }) {
  return champs.map(([k, l, rows]) => {
    const v = val?.[k] ?? base?.[k] ?? "";
    return <label key={k}>{l}{rows ? <textarea rows={rows} value={v} onChange={(e) => onSet(k, e.target.value)} /> : <input value={v} onChange={(e) => onSet(k, e.target.value)} />}</label>;
  });
}

export default function ChronoEdit({ edits = {}, ajouts = [], onChange }) {
  const [envoi, setEnvoi] = useState("");
  const cache = new Set(edits.cache || []);
  const setEdit = (id, k, v) => onChange({ ...edits, [id]: { ...(edits[id] || {}), [k]: v } }, ajouts);
  const masquer = (id, oui) => onChange({ ...edits, cache: oui ? [...cache, id] : [...cache].filter((x) => x !== id) }, ajouts);
  const setAjout = (id, k, v) => onChange(edits, ajouts.map((a) => (a.id === id ? { ...a, [k]: v } : a)));
  const ajouter = (ch) => onChange(edits, [...ajouts, { id: "a-" + Date.now().toString(36), ch, titre: "Nouvelle étape", date: "", pourquoi: "", texte: "", images: [] }]);
  const retirer = (id) => onChange(edits, ajouts.filter((a) => a.id !== id));
  const capture = async (a, f) => {
    if (!f) return; if (f.size > 8 * 1024 * 1024) { toast.error("Image trop lourde (8 Mo au plus)"); return; }
    setEnvoi(a.id);
    try { const r = await uploadJournalImage(f); setAjout(a.id, "images", [...(a.images || []), [r.url, "", "tel"]].slice(0, 4)); }
    catch (_) { toast.error("L'image n'a pas pu être envoyée"); }
    setEnvoi("");
  };
  return (
    <div className="mna-ce">
      {CHAPITRES.map((c) => {
        const ets = ETAPES.filter((e) => e.ch === c.k); const plus = ajouts.filter((a) => a.ch === c.k);
        return (
          <details key={c.k} className="mna-ce-ch" style={{ "--c": c.c }}>
            <summary><b>{c.n}</b>{edits["ch:" + c.k]?.t || c.t}<small>{ets.length + plus.length} étapes</small></summary>
            <Champs champs={CH_F} base={c} val={edits["ch:" + c.k]} onSet={(k, v) => setEdit("ch:" + c.k, k, v)} />
            {ets.map((e) => (
              <details key={e.id} className={"mna-ce-et" + (cache.has(e.id) ? " cache" : "")}>
                <summary>{edits[e.id]?.titre || e.titre}{cache.has(e.id) && <em>masquée</em>}</summary>
                <Champs champs={ET_F} base={e} val={edits[e.id]} onSet={(k, v) => setEdit(e.id, k, v)} />
                <label className="mna-ce-case"><input type="checkbox" checked={cache.has(e.id)} onChange={(ev) => masquer(e.id, ev.target.checked)} />Masquer cette étape</label>
              </details>))}
            {plus.map((a) => (
              <details key={a.id} className="mna-ce-et ajout" open={!a.texte}>
                <summary>{a.titre || "Nouvelle étape"}<em>ajoutée</em></summary>
                <Champs champs={ET_F} base={a} val={null} onSet={(k, v) => setAjout(a.id, k, v)} />
                <div className="mna-ce-imgs">
                  {(a.images || []).map((im, i) => (
                    <div key={im[0]} className="mna-ce-img">
                      <input value={im[1]} placeholder="Légende" onChange={(ev) => setAjout(a.id, "images", a.images.map((x, j) => (j === i ? [x[0], ev.target.value, x[2]] : x)))} />
                      <button type="button" onClick={() => setAjout(a.id, "images", a.images.map((x, j) => (j === i ? [x[0], x[1], x[2] === "pc" ? "tel" : "pc"] : x)))}>{im[2] === "pc" ? "Écran" : "Téléphone"}</button>
                      <button type="button" aria-label="Retirer la capture" onClick={() => setAjout(a.id, "images", a.images.filter((_, j) => j !== i))}><IoTrashOutline /></button>
                    </div>))}
                  {(a.images || []).length < 4 && <label className="mna-ce-up"><IoCloudUploadOutline />{envoi === a.id ? "Envoi…" : "Ajouter une capture"}<input type="file" accept="image/*" hidden onChange={(ev) => capture(a, ev.target.files?.[0])} /></label>}
                </div>
                <button type="button" className="mna-ce-del" onClick={() => retirer(a.id)}><IoTrashOutline /> Supprimer cette étape</button>
              </details>))}
            <button type="button" className="mna-ce-add" onClick={() => ajouter(c.k)}><IoAddOutline /> Ajouter une étape à ce chapitre</button>
          </details>);
      })}
    </div>
  );
}
