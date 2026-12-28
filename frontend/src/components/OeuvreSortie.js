// La sortie d'une œuvre : le seul endroit où elle se règle. Une date (elle sort seule ce jour-là) et ce que le public voit d'ici là :
// rien, ou « Bientôt ». Une fois sortie, il reste une seule chose : promouvoir l’œuvre.
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { setSortie } from "@/lib/api";
import { confirmer } from "@/components/Engagement";
import { jour } from "@/components/atelier/nexusos/Taches";
import { dateDe, heureDe } from "@/components/atelier/nexusos/oeuvres";

// l'horloge du champ date suit le thème (claire sur sombre, sombre sur clair)
export const teinte = (el) => { if (!el) return; const m = (getComputedStyle(el).color.match(/[\d.]+/g) || [0, 0, 0]).map(Number); el.style.colorScheme = m[0] + m[1] + m[2] > 380 ? "dark" : "light"; };

export default function OeuvreSortie({ c, at, taches = [], classer, onSortie, connaitre }) {
  const qc = useQueryClient(); const [f, setF] = useState(null); const [att, setAtt] = useState(false); const annoncee = !c.brouillon && c.coming_soon;
  if (!c.brouillon && !annoncee) return connaitre ? <button type="button" className="of-suite" onClick={connaitre} data-testid="pub-connaitre">Promouvoir cette œuvre</button> : null;
  const garder = async (le, annonce, fin) => { if (att) return; if ((le || annonce) && !(await confirmer({ id: c.id, titre: c.title, mot: "Confirmer" }))) return; setAtt(true); try { const { ok, ...r } = await setSortie(c.id, le, annonce); onSortie(r); qc.invalidateQueries({ queryKey: ["creations"] }); await fin?.(); setF(null); } catch (e) { const d = e?.response?.data?.detail; toast.error(typeof d === "string" ? d : "La date n'a pas pu être gardée"); } setAtt(false); }; // eslint-disable-line no-unused-vars
  // ses choses à faire qui n'ont pas de jour se répartissent jusqu'à la sortie
  const valide = (e) => { e.preventDefault(); const d = f.le ? new Date(f.le) : null; if ((!d && !f.annonce) || (d && (Number.isNaN(+d) || d <= new Date()))) { toast.error("Choisis une date à venir"); return; } if (!classer()) return;
    garder(d ? d.toISOString() : "", f.annonce, async () => { if (!d) { toast.success("L'œuvre est annoncée sur ta Station"); return; } const L = taches.filter((t) => !t.due), n = Math.max(0, Math.floor((d - Date.now()) / 864e5)); for (let i = 0; i < L.length; i += 1) { const j = new Date(); j.setDate(j.getDate() + Math.round(((i + 1) * n) / (L.length + 1))); await at?.saveTask?.({ ...L[i], due: jour(j) }); }
      toast.success(`L'œuvre sortira toute seule, ${dateDe(d)}`, L.length ? { description: L.length > 1 ? `Tes ${L.length} choses à faire sont réparties d'ici là.` : "Ta chose à faire a son jour." } : undefined); }); };
  const ouvrir = () => { const d = c.sort_le ? new Date(c.sort_le) : null; const s = new Date(Date.now() + 7 * 864e5); setF({ le: d ? `${jour(d)}T${d.toTimeString().slice(0, 5)}` : annoncee ? "" : `${jour(s)}T18:00`, annonce: !!annoncee }); };
  if (f) return <form className="of-date" onSubmit={valide}><label>L'œuvre sort le<input type="datetime-local" ref={teinte} value={f.le} min={`${jour(new Date())}T00:00`} onChange={(e) => setF({ ...f, le: e.target.value })} data-testid="pub-quand" /></label>
    <fieldset><legend>D'ici là, ton public…</legend>{[[false, "Ne voit rien", "pub-cachee"], [true, "Voit « Bientôt »", "pub-annonce"]].map(([v, t, id]) => <button key={id} type="button" aria-pressed={f.annonce === v} onClick={() => setF({ ...f, annonce: v })} data-testid={id}>{t}</button>)}</fieldset>
    {f.annonce && <p>Son affiche et sa page se montrent, avec un compte à rebours. Son contenu reste caché. {!f.le && "Sans date, l'œuvre reste annoncée."}</p>}
    <div><button type="submit" className="of-suite" disabled={att} data-testid="pub-dater">Garder</button><button type="button" className="of-lien" onClick={() => setF(null)}>Annuler</button></div></form>;
  const mois = [c.release_month, c.release_year].filter(Boolean).join(" ");
  if (!c.sort_le && !annoncee) return <div className="of-date"><button type="button" className="of-lien" onClick={ouvrir} data-testid="pub-choisir">Choisir une date de sortie</button></div>;
  return <div className="of-date"><p data-testid="pub-datee">{c.sort_le ? <>L'œuvre sort toute seule <b>{dateDe(c.sort_le)}, à {heureDe(c.sort_le)}</b>.</> : mois ? <>Annoncée pour <b>{mois}</b>.</> : "Annoncée, sans date."} {annoncee ? "Ton public voit « Bientôt »." : "D'ici là, toi seul vois l'œuvre."}</p>
    <div><button type="button" className="of-lien" onClick={ouvrir} data-testid="pub-choisir">{c.sort_le ? "Changer" : "Choisir la date"}</button><button type="button" className="of-lien" onClick={() => garder("", false)} disabled={att} data-testid="pub-sans">{annoncee ? "Ne plus annoncer l'œuvre" : "Enlever la date"}</button></div></div>;
}
