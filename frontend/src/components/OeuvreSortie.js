// La sortie d'une œuvre, sur sa page, sous l'interrupteur « Sur ma Station » : une date pour un brouillon, la faire connaître une fois en ligne.
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { setSortie } from "@/lib/api";
import { jour } from "@/components/atelier/nexusos/Taches";
import { dateDe, heureDe } from "@/components/atelier/nexusos/oeuvres";

// l'horloge du champ date suit le thème (claire sur sombre, sombre sur clair)
const teinte = (el) => { if (!el) return; const m = (getComputedStyle(el).color.match(/[\d.]+/g) || [0, 0, 0]).map(Number); el.style.colorScheme = m[0] + m[1] + m[2] > 380 ? "dark" : "light"; };

export default function OeuvreSortie({ c, at, taches = [], classer, onDate, connaitre }) {
  const qc = useQueryClient(); const [quand, setQuand] = useState(null); const [att, setAtt] = useState(false);
  if (!c.brouillon) return connaitre ? <button type="button" className="of-suite" onClick={connaitre} data-testid="pub-connaitre">La faire connaître</button> : null;
  const garder = async (le, fin) => { if (att) return; setAtt(true); try { const r = await setSortie(c.id, le); onDate(r.sort_le || ""); qc.invalidateQueries({ queryKey: ["creations"] }); await fin?.(); setQuand(null); } catch (e) { const d = e?.response?.data?.detail; toast.error(typeof d === "string" ? d : "La date n'a pas pu être gardée"); } setAtt(false); };
  // la date gardée, l'œuvre sortira seule ; ses choses à faire qui n'ont pas de jour se répartissent jusque-là
  const dater = (e) => { e.preventDefault(); const d = new Date(quand); if (!quand || Number.isNaN(+d) || d <= new Date()) { toast.error("Choisis une date à venir"); return; } if (!classer()) return;
    garder(d.toISOString(), async () => { const L = taches.filter((t) => !t.due), n = Math.max(0, Math.floor((d - Date.now()) / 864e5)); for (let i = 0; i < L.length; i += 1) { const j = new Date(); j.setDate(j.getDate() + Math.round(((i + 1) * n) / (L.length + 1))); await at?.saveTask?.({ ...L[i], due: jour(j) }); }
      toast.success(`Elle sortira seule, ${dateDe(d)}`, L.length ? { description: L.length > 1 ? `Tes ${L.length} choses à faire sont réparties d'ici là.` : "Ta chose à faire a son jour." } : undefined); }); };
  const depart = () => { const d = c.sort_le ? new Date(c.sort_le) : new Date(Date.now() + 7 * 864e5); return `${jour(d)}T${c.sort_le ? d.toTimeString().slice(0, 5) : "18:00"}`; };
  if (quand !== null) return <form className="of-date" onSubmit={dater}><label>Le jour et l'heure de sa sortie<input type="datetime-local" ref={teinte} value={quand} min={`${jour(new Date())}T00:00`} onChange={(e) => setQuand(e.target.value)} data-testid="pub-quand" /></label><div><button type="submit" className="of-suite" disabled={att} data-testid="pub-dater">Garder cette date</button><button type="button" className="of-lien" onClick={() => setQuand(null)}>Annuler</button></div></form>;
  return <div className="of-date">{c.sort_le ? <><p data-testid="pub-datee">Elle sort seule <b>{dateDe(c.sort_le)}, à {heureDe(c.sort_le)}</b></p><div><button type="button" className="of-lien" onClick={() => setQuand(depart())} data-testid="pub-choisir">Changer la date</button><button type="button" className="of-lien" onClick={() => garder("")} disabled={att} data-testid="pub-sans">L'enlever</button></div></> : <button type="button" className="of-lien" onClick={() => setQuand(depart())} data-testid="pub-choisir">Choisir une date de sortie</button>}</div>;
}
