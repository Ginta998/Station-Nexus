// « Travailler avec moi » (25 déc. 2026) : ce que l'artiste propose, et la demande d'un client. Sans compte : la demande devient une
// discussion, la même que partout, et le travail repart par les livraisons (backend/offres.py).
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { IoArrowBack, IoArrowForward, IoCopyOutline } from "react-icons/io5";
import { api, getSettings } from "@/lib/api";
import { ICI, urlIci } from "@/lib/station";
import { dit, garderVisa, voie } from "@/lib/salle";
import { copierTexte } from "@/lib/copier";
import { versEtape } from "@/lib/versAtelier";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { ouvrirDiscussion } from "@/components/compagnie/etat";
import QuickControls from "@/components/QuickControls";
import MobileMenu from "@/components/MobileMenu";
import "./travailler.css";

export function Haut({ retour, mot = "Retour" }) { return <header className="tv-haut sx-safe-top"><button type="button" onClick={retour} data-testid="tv-retour"><IoArrowBack size={20} aria-hidden="true" />{mot}</button><span><MobileMenu /><QuickControls /></span></header>; }

export default function Travailler() {
  const nav = useNavigate(); const { isAdmin } = useApp();
  const q = useQuery({ queryKey: ["offres"], queryFn: () => api.get("/offres").then((r) => r.data), staleTime: 0 }); const { data: s } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [o, setO] = useState(null); const [f, setF] = useState({ nom: "", message: "", mail: "" }); const [att, setAtt] = useState(false); const [err, setErr] = useState("");
  const qui = s?.name || "l'artiste"; const p = q.data;
  useEffect(() => { window.scrollTo(0, 0); }, [o]);
  const set = (k) => (e) => { setErr(""); setF((x) => ({ ...x, [k]: e.target.value })); };
  const envoyer = async (e) => { e.preventDefault(); if (att) return; if (!f.nom.trim() || !f.message.trim()) { setErr("Écris ton prénom et ton projet."); return; } setAtt(true); setErr("");
    try { const { cle } = (await api.post("/offres/demandes", { offre: o.id || "", ...f })).data; garderVisa({ cle, station: ICI, nom: qui, artiste: qui, demande: true }); nav(`/demande/${cle}`, { state: { envoye: true }, replace: true }); }
    catch (x) { setErr(dit(x, "Ta demande n'est pas partie. Ton texte est toujours là : réessaie.")); setAtt(false); } };
  if (o) return <main className="tv" data-testid="tv-demande"><Haut retour={() => setO(null)} mot="Les offres" /><div className="tv-in etroit"><h1>{o.titre}</h1>{(o.prix || o.delai) && <p className="tv-prix">{[o.prix, o.delai].filter(Boolean).join(", ")}</p>}
    <form onSubmit={envoyer} noValidate>
      <label>Ton projet<textarea rows={7} value={f.message} maxLength={2000} onChange={set("message")} placeholder="Ce que tu imagines, pour quand, et ce que tu as déjà" data-testid="tv-message" /></label>
      <label>Ton prénom<input value={f.nom} maxLength={60} autoComplete="given-name" onChange={set("nom")} data-testid="tv-nom" /></label>
      <label>Ton mail, pour savoir quand {qui} te répond <small>(facultatif)</small><input type="email" inputMode="email" autoComplete="email" value={f.mail} maxLength={200} onChange={set("mail")} data-testid="tv-mail" /></label>
      {err && <p className="tv-err" role="alert">{err}</p>}
      <button className="tv-go" disabled={att} data-testid="tv-envoyer">{att ? "Ta demande part…" : "Envoyer ma demande"}</button><p className="tv-note">Tu ne paies rien ici. Vous en parlez d'abord.</p></form></div></main>;
  return <main className="tv" data-testid="travailler-page"><Haut retour={() => nav("/")} mot="La Station" /><div className="tv-in">
    <h1>Travailler avec {qui}</h1>
    {q.isLoading && <p className="tv-mot">Un instant…</p>}
    {q.isError && <div className="tv-mot" role="alert"><p>La page ne répond pas.</p><button className="tv-go" onClick={() => q.refetch()}>Réessayer</button></div>}
    {p && !p.ouvert && <div className="tv-mot"><p>{isAdmin ? "Ta page est fermée : ton public ne voit aucune offre." : `${qui} ne prend pas de demandes en ce moment.`}</p>{isAdmin && <button className="tv-go" onClick={() => versEtape(nav, "comptes", "travail")} data-testid="tv-regler">Préparer ma page</button>}</div>}
    {p?.ouvert && <>{p.mot && <p className="tv-mot">{p.mot}</p>}
      <div className="tv-offres">{[...p.offres, { id: "", titre: "Autre chose", texte: "Tu as une idée qui n'est pas dans la liste ? Raconte-la." }].map((x) => <button type="button" key={x.id || "autre"} onClick={() => setO(x)} data-testid={`tv-o-${x.id || "autre"}`}>
        <span><b>{x.titre}</b>{x.texte && <em>{x.texte}</em>}</span><span className="tv-d">{x.prix && <strong>{x.prix}</strong>}{x.delai && <small>{x.delai}</small>}</span><IoArrowForward size={24} aria-hidden="true" /></button>)}</div></>}
  </div></main>;
}

// le lien du client : sa demande et la discussion, d'où qu'il revienne
export function DemandeSuivie() {
  const { cle } = useParams(); const nav = useNavigate(); const { data: s } = useQuery({ queryKey: ["settings"], queryFn: getSettings }); const qui = s?.name || "L'artiste";
  const envoye = !!window.history.state?.usr?.envoye;
  const q = useQuery({ queryKey: ["demande", cle], queryFn: () => voie({ cle }).get("/salle/fils"), staleTime: 0, retry: (n, e) => n < 3 && !(e?.response?.status < 500) });
  const ouvrir = () => ouvrirDiscussion({ v: cle, fil: "", plein: true });
  useEffect(() => { if (!q.data || !s) return; garderVisa({ cle, station: ICI, nom: qui, artiste: qui, demande: true }); if (!envoye || q.data.fils?.some((x) => x.neufs > 0)) { const t = setTimeout(ouvrir, 500); return () => clearTimeout(t); } return undefined; }, [!!q.data, !!s, cle]); // eslint-disable-line react-hooks/exhaustive-deps
  const perdu = q.isError && q.error?.response?.status < 500;
  return <main className="tv" data-testid="demande-page"><Haut retour={() => nav("/")} mot="La Station" /><div className="tv-in etroit">
    {q.isError ? <><h1>{perdu ? "Cette demande est fermée" : "La Station ne répond pas"}</h1><button className="tv-go" onClick={() => (perdu ? nav("/travailler") : q.refetch())}>{perdu ? "Voir les offres" : "Réessayer"}</button></>
      : !q.data ? <p className="tv-mot">Un instant…</p>
        : <><h1>{envoye ? `${qui} a ta demande` : `Ta discussion avec ${qui}`}</h1><p className="tv-mot">Vous vous parlez ici. Son travail t'arrivera au même endroit.</p>
          <button className="tv-go" onClick={ouvrir} data-testid="demande-ouvrir">Ouvrir la discussion</button>
          <button className="tv-lien" onClick={() => copierTexte(urlIci(`/demande/${cle}`)).then((ok) => (ok ? toast.success("Lien copié : garde-le pour revenir") : toast(urlIci(`/demande/${cle}`), { duration: 12000 })))} data-testid="demande-lien"><IoCopyOutline size={19} aria-hidden="true" />Copier mon lien pour revenir</button></>}
  </div></main>;
}
