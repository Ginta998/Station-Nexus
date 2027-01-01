// Les sorties choisies une par une (1er janv. 2027, Brichel : « je dois pouvoir choisir l'œuvre ou un chapitre, un épisode »).
// s.u : [{ id, unit, uid, index, title }] dans l'ordre montré ; unit vaut oeuvre, chapter, episode ou track. Rien de caché ni de programmé n'est proposé : cette liste est publique.
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IoArrowBack, IoChevronUp, IoClose } from "react-icons/io5";
import { api, getCreation } from "@/lib/api";
import { cleSortie, ilYa, quoiSortie } from "@/lib/sorties";

const SORTES = [["chapters", "chapter", "Ses chapitres"], ["episodes", "episode", "Ses épisodes"], ["tracks", "track", "Ses titres"]];
export const enSortie = (x) => ({ id: x.id, unit: "oeuvre", uid: "", index: 0, title: "" });
const garde = ({ id, unit, uid, index, title }) => ({ id, unit, uid: uid || "", index: index || 0, title: (title || "").slice(0, 120) });
const enLigne = (u) => !u.masque && (!u.release_at || new Date(u.release_at) <= new Date());
const nom = (u) => (u.unit === "oeuvre" ? "L'œuvre entière" : quoiSortie({ ...u, n: 1 }));

export default function ChoisirSorties({ s, pose, toutes, covers }) {
  const [id, setId] = useState(""), U = s.u || [], x = toutes.find((y) => y.id === id), par = (i) => toutes.find((y) => y.id === i);
  const { data: recent } = useQuery({ queryKey: ["sorties"], queryFn: () => api.get("/sorties").then((r) => r.data), staleTime: 5 * 60e3, retry: 1 });
  const { data: w, isLoading, isError, refetch } = useQuery({ queryKey: ["creation-page", id, x?.it?.updated_at], queryFn: () => getCreation(id), enabled: !!id, staleTime: 60000 });
  const rang = (u) => U.findIndex((y) => cleSortie(y) === cleSortie(u)), touche = (u) => { const i = rang(u); pose({ u: i >= 0 ? U.filter((_, k) => k !== i) : [...U, garde(u)].slice(0, 24) }); };
  const Ligne = ({ u, sur, dit }) => { const i = rang(u); return <li><button type="button" className={i >= 0 ? "on" : ""} aria-pressed={i >= 0} onClick={() => touche(u)} data-testid={"sortie-" + cleSortie(u)}><span>{sur && <small>{sur}</small>}<b>{nom(u)}</b></span>{dit && <em>{dit}</em>}<i>{i >= 0 ? i + 1 : ""}</i></button></li>; };
  const neuves = (recent?.recent || []).filter((u) => par(u.id)).slice(0, 8);
  return <div className="chs">
    {U.length > 0 && <><h4>Sur la rangée, dans cet ordre</h4><ol className="chs-c">{U.map((u, i) => par(u.id) && <li key={cleSortie(u)}><span className="chs-i">{covers[u.id] ? <img src={covers[u.id]} alt="" /> : null}</span><span><b>{par(u.id).title}</b><small>{nom(u)}</small></span>
      <button type="button" disabled={!i} onClick={() => pose({ u: U.map((y, k) => (k === i - 1 ? u : k === i ? U[i - 1] : y)) })} aria-label="Monter" data-testid={"sortie-monter-" + i}><IoChevronUp size={20} /></button><button type="button" onClick={() => touche(u)} aria-label="Retirer" data-testid={"sortie-oter-" + i}><IoClose size={20} /></button></li>)}</ol></>}
    {x ? <><button type="button" className="chs-r" onClick={() => setId("")} data-testid="sortie-retour"><IoArrowBack size={20} />Toutes mes œuvres</button><h4>{x.title}</h4>
      <ol className="chs-l"><Ligne u={enSortie(x)} /></ol>
      {isLoading ? <p className="cpo-p">Un instant…</p> : isError ? <p className="cpo-p">La liste n'a pas pu se charger. <button type="button" className="chs-re" onClick={() => refetch()}>Réessayer</button></p>
        : SORTES.map(([k, unit, dit]) => { const L = (w?.[k] || []).map((u, i) => ({ id, unit, uid: u.id || "", index: i + 1, title: u.title || "", ok: enLigne(u) })).filter((u) => u.ok); return L.length > 0 && <div key={k}><h4>{dit}</h4><ol className="chs-l">{L.map((u) => <Ligne key={cleSortie(u)} u={u} />)}</ol></div>; })}</>
      : <>{neuves.length > 0 && <><h4>Ce qui vient de sortir</h4><ol className="chs-l">{neuves.map((u) => <Ligne key={cleSortie(u)} u={u} sur={par(u.id).title} dit={ilYa(u.at)} />)}</ol></>}
        <h4>Touche une œuvre pour choisir ce que tu montres d'elle</h4><div className="cpo-o">{toutes.map((y) => { const n = U.filter((u) => u.id === y.id).length; return <button type="button" key={y.id} className={n ? "on" : ""} onClick={() => setId(y.id)} data-testid={"sortie-oeuvre-" + y.id}><span>{covers[y.id] ? <img src={covers[y.id]} alt="" loading="lazy" /> : <i lang="ja">{y.emblem}</i>}{n > 0 && <u>{n}</u>}</span><b>{y.title}</b></button>; })}</div></>}
  </div>;
}
