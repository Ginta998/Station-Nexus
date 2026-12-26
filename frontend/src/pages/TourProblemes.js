// Les problèmes que les gens ont dits à Mina (26 déc. 2026, Brichel) : une liste, de quoi répondre, et trois états.
// La réponse part dans la discussion de la personne (ses Messages) ; backend/problemes.py.
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { dit } from "@/lib/salle";

const ETATS = [["nouveau", "Nouveau"], ["encours", "En cours"], ["regle", "Réglé"]];
const quand = (x) => new Date(x).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function Un({ p, maj }) {
  const [r, setR] = useState(""); const [ouvert, setOuvert] = useState(false); const [im, setIm] = useState(""); const [att, setAtt] = useState(false); const [sur, setSur] = useState(false);
  const faire = async (f, mot, fin) => { if (att) return; setAtt(true); try { await f(); fin?.(); if (mot) toast.success(mot); await maj(); } catch (e) { toast.error(dit(e, "Ça n'a pas marché. Réessaie.")); } setAtt(false); };
  return <article className={"tpb " + p.etat} data-testid={`tpb-${p.id}`}>
    <p className="tpb-de"><b>{p.nom}</b> {quand(p.cree)}</p>
    <p className="tpb-t">{p.texte}</p>
    {p.image && (im ? <img src={im} alt={`Capture de ${p.nom}`} /> : <button className="tc-btn" onClick={() => faire(async () => setIm((await api.get(`/admin/problemes/${p.id}/image`)).data.image))}>Voir la capture</button>)}
    <p className="tpb-ou">{[p.page && `Page : ${p.page}`, p.station && p.station !== "default" && `Station ${p.station}`, p.appareil, p.version && `version ${p.version}`].filter(Boolean).join(" · ")}</p>
    {p.dernier && <p className="tpb-d"><b>{p.dernier.moi ? "Toi" : p.nom} :</b> {p.dernier.texte}</p>}
    {ouvert && <form onSubmit={(e) => { e.preventDefault(); if (r.trim()) faire(() => api.post(`/admin/problemes/${p.id}/repondre`, { texte: r }), "Réponse envoyée", () => { setR(""); setOuvert(false); }); }}><textarea autoFocus rows={4} maxLength={2000} value={r} onChange={(e) => setR(e.target.value)} aria-label={`Ta réponse à ${p.nom}`} placeholder={`Ta réponse à ${p.nom}`} data-testid="tpb-reponse" /><div className="tc-acts"><button className="tc-btn pri" disabled={att || !r.trim()} data-testid="tpb-envoyer">Envoyer</button><button type="button" className="tc-btn" onClick={() => setOuvert(false)}>Annuler</button></div></form>}
    <div className="tc-acts">{!ouvert && p.fil && <button className="tc-btn pri" onClick={() => setOuvert(true)} data-testid="tpb-repondre">Répondre</button>}
      {ETATS.filter(([k]) => k !== p.etat && !(k === "nouveau")).map(([k, t]) => <button key={k} className="tc-btn" disabled={att} onClick={() => faire(() => api.put(`/admin/problemes/${p.id}`, { etat: k }), `Rangé dans « ${t} »`)} data-testid={`tpb-${k}`}>{k === "regle" ? "C'est réglé" : "Je m'en occupe"}</button>)}
      {p.etat === "regle" && <button className="tc-btn danger" disabled={att} onClick={() => (sur ? faire(() => api.delete(`/admin/problemes/${p.id}`), "Effacé") : setSur(true))}>{sur ? "Effacer pour de bon" : "Effacer"}</button>}</div>
  </article>;
}

export default function TourProblemes() {
  const qc = useQueryClient(); const [e, setE] = useState("nouveau");
  const { data: L, isError, refetch } = useQuery({ queryKey: ["tour-problemes"], queryFn: () => api.get("/admin/problemes").then((r) => r.data), refetchInterval: 60000 });
  const maj = async () => { await refetch(); qc.invalidateQueries({ queryKey: ["tour"] }); };
  if (isError) return <div className="tc-card"><p>La liste ne répond pas.</p><button className="tc-btn" onClick={() => refetch()}>Réessayer</button></div>;
  if (!L) return <p className="tc-card">…</p>;
  const n = (k) => L.filter((x) => x.etat === k).length; const V = L.filter((x) => x.etat === e);
  return <section data-testid="tour-problemes"><div className="tpb-o" role="tablist">{ETATS.map(([k, t]) => <button key={k} role="tab" aria-selected={e === k} className={"tc-btn" + (e === k ? " pri" : "")} onClick={() => setE(k)} data-testid={`tpb-o-${k}`}>{t}{n(k) ? ` (${n(k)})` : ""}</button>)}</div>
    {V.length ? <div className="tpb-l">{V.map((p) => <Un key={p.id} p={p} maj={maj} />)}</div> : <p className="tc-card">{e === "nouveau" ? "Rien de nouveau. Ce que les gens disent à Mina arrive ici." : e === "encours" ? "Rien en cours." : "Rien de réglé pour l'instant."}</p>}</section>;
}
