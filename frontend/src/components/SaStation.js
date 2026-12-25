// Dans les crédits d'une œuvre : relier quelqu'un à sa Station. Il devra accepter ; l'œuvre apparaîtra alors aussi chez lui.
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ICI } from "@/lib/station";
export default function SaStation({ c, onChange }) {
  const [q, setQ] = useState(null); const [L, setL] = useState(null);
  useEffect(() => { if (q === null) return undefined; let vie = true; const t = setTimeout(() => api.get("/stations", { params: { q, limit: 6 } }).then((r) => vie && setL(r.data.filter((s) => s.slug !== ICI && !s.ici))).catch(() => vie && setL(false)), 220); return () => { vie = false; clearTimeout(t); }; }, [q]);
  if (c.station) return <p className="rl-st"><span>{c.ok ? <>Son nom mène à sa Station, <b>{c.station}</b>.</> : <>Relié à <b>{c.station}</b>. Une demande part quand l'œuvre est en ligne : son nom devient un lien dès qu'on l'accepte.</>}</span><button type="button" className="rl-btn" onClick={() => onChange("", "")}>Détacher</button></p>;
  if (q === null) return <button type="button" className="rl-btn" onClick={() => setQ(c.name || "")} data-testid="credit-relier">Relier à sa Station</button>;
  return <div className="rl-st"><input className="rl-in" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Son nom, ou celui de sa Station" data-testid="credit-cherche" />
    {L === false && <span>La recherche ne répond pas. Réessaie.</span>}{L && !L.length && <span>Aucune Station à ce nom. Garde son nom et son lien : il reste crédité.</span>}
    {L && L.map((s) => <button type="button" className="rl-btn" key={s.slug} onClick={() => { onChange(s.slug, s.artiste || s.nom); setQ(null); }} data-testid={`credit-st-${s.slug}`}><b>{s.artiste || s.nom}</b> {s.artiste ? s.nom : ""}</button>)}
    <button type="button" className="rl-btn" onClick={() => setQ(null)}>Annuler</button></div>;
}
