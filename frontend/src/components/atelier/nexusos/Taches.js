// Les choses à faire d'une œuvre (et celles qui n'en ont pas) : la page Publier et la page de l'œuvre montrent les mêmes.
import { useState } from "react";
import { toast } from "sonner";
import { IoAdd, IoCheckmark } from "react-icons/io5";
import { dateDe } from "./oeuvres";

export const jour = (d) => { const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
// les tâches : cocher termine, écrire ajoute (reliée à l'œuvre si elle est donnée)
export function Taches({ L, at, lien, sansTitre }) {
  const [neuf, setNeuf] = useState("");
  const finir = (t) => Promise.resolve(at.saveTask?.({ ...t, done: true, status: "done" })).then(() => toast(`Fait : ${t.title}`, { action: { label: "Annuler", onClick: () => at.saveTask?.({ ...t, done: false, status: t.status === "done" ? "todo" : t.status || "todo" }) } })).catch(() => toast.error("Ça n'a pas pu être enregistré"));
  const ajoute = async (e) => { e.preventDefault(); const v = neuf.trim(); if (!v) return; try { await at.saveTask?.({ title: v, done: false, ...(lien || {}) }); setNeuf(""); } catch (_) { toast.error("La tâche n'a pas pu être ajoutée"); } };
  return <div className="gs-taches">{L.map((t) => <button key={t.id} onClick={() => finir(t)} aria-label={`Terminer : ${t.title}`} data-testid={`pub-t-${t.id}`}><i><IoCheckmark size={16} /></i><span><b>{t.title}</b>{t.due && <small className={t.due < jour(new Date()) ? "tard" : ""}>{dateDe(t.due + "T12:00", true)}</small>}</span></button>)}
    <form onSubmit={ajoute}><input value={neuf} onChange={(e) => setNeuf(e.target.value)} placeholder={sansTitre || "Ajouter une chose à faire"} aria-label="Ajouter une chose à faire" maxLength={300} data-testid="geste-tache" /><button aria-label="Ajouter"><IoAdd size={20} /></button></form></div>;
}
