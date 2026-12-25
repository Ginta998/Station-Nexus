// Les services d'un artiste (25 déc. 2026) : chaque service est une grande image et une page à lui. L'artiste compose tout, quel que soit
// son métier (components/atelier/Offres.js). La demande devient une discussion, sans compte à créer ; le travail repart par les livraisons.
import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { IoArrowBack, IoCopyOutline, IoCreateOutline } from "react-icons/io5";
import { toast } from "sonner";
import { api, getSettings, posterUrl } from "@/lib/api";
import { imgSrc } from "@/lib/atelier";
import { decorOf } from "@/lib/decors";
import { decorDe, prixDe } from "@/lib/metiers";
import { ICI, urlIci } from "@/lib/station";
import { dit, garderVisa, voie } from "@/lib/salle";
import { copierTexte } from "@/lib/copier";
import { versEtape } from "@/lib/versAtelier";
import { useApp } from "@/context/AppContext";
import { ouvrirDiscussion } from "@/components/compagnie/etat";
import QuickControls from "@/components/QuickControls";
import MobileMenu from "@/components/MobileMenu";
import "./travailler.css";

export const imageDe = (o) => { if (o?.image) return imgSrc(o.image); const d = decorOf(decorDe(o?.genre)); return d ? d.full || d.thumb : ""; };
const secours = (o) => (e) => { const d = imageDe({ genre: o.genre }); if (d && e.currentTarget.src !== d && !e.currentTarget.dataset.s) { e.currentTarget.dataset.s = 1; e.currentTarget.src = d; } }; // une image perdue ne laisse jamais un trou
const AUTRE = { id: "autre", titre: "Une autre idée", texte: "", genre: "autre", prix_type: "parler", oeuvres: [] };
function Haut({ retour, mot, gerer }) { return <header className="sv-haut sx-safe-top"><span className="g"><button type="button" onClick={retour} data-testid="tv-retour"><IoArrowBack size={20} aria-hidden="true" />{mot}</button></span><span>{gerer && <button type="button" onClick={gerer} data-testid="tv-regler"><IoCreateOutline size={19} aria-hidden="true" />Gérer</button>}<MobileMenu /><QuickControls /></span></header>; }
export const Service = ({ o, onClick, gros, id }) => <button type="button" className={`sv-c${gros ? " gros" : ""}`} onClick={onClick} data-testid={id}><img src={imageDe(o)} alt="" loading="lazy" onError={secours(o)} /><span><b>{o.titre || "Sans nom"}</b><small>{prixDe(o)}</small></span></button>;

export default function Travailler() {
  const nav = useNavigate(); const { isAdmin } = useApp(); const [sp, setSp] = useSearchParams(); const voulu = sp.get("s");
  const q = useQuery({ queryKey: ["offres"], queryFn: () => api.get("/offres").then((r) => r.data), staleTime: 0 }); const { data: s } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [f, setF] = useState({ nom: "", message: "", mail: "" }); const [att, setAtt] = useState(false); const [err, setErr] = useState("");
  const qui = s?.name || "l'artiste"; const p = q.data; const o = voulu ? (voulu === "autre" ? AUTRE : p?.offres?.find((x) => x.id === voulu)) : null;
  useEffect(() => { window.scrollTo(0, 0); setErr(""); }, [voulu]);
  const set = (k) => (e) => { setErr(""); setF((x) => ({ ...x, [k]: e.target.value })); };
  const gerer = isAdmin ? () => versEtape(nav, "comptes", "services") : null;
  const envoyer = async (e) => { e.preventDefault(); if (att) return; if (!f.nom.trim() || !f.message.trim()) { setErr("Écris ton prénom et ton projet."); return; } setAtt(true);
    try { const { cle } = (await api.post("/offres/demandes", { offre: o.id === "autre" ? "" : o.id, ...f })).data; garderVisa({ cle, station: ICI, nom: qui, artiste: qui, demande: true }); nav(`/demande/${cle}`, { state: { envoye: true }, replace: true }); }
    catch (x) { setErr(dit(x, "Ta demande n'est pas partie. Ton texte est toujours là : réessaie.")); setAtt(false); } };
  if (p?.ouvert && o) return <main className="sv page" data-testid="tv-demande"><Haut retour={() => setSp({})} mot="Services" gerer={gerer} />
    <div className="sv-tete"><img src={imageDe(o)} alt="" onError={secours(o)} /><div><h1>{o.titre}</h1><p>{prixDe(o)}</p></div></div>
    <div className="sv-corps"><section>{o.texte && <p className="sv-txt">{o.texte}</p>}{o.delai && <p className="sv-delai"><small>Délai</small><b>{o.delai}</b></p>}
      {o.oeuvres?.length > 0 && <><h2>Déjà fait</h2><div className="sv-ex">{o.oeuvres.map((c) => <button key={c.id} type="button" onClick={() => nav(`/oeuvre/${c.id}`)}><img src={posterUrl(c.id, c.v, 400)} alt="" /><b>{c.titre}</b></button>)}</div></>}
      {o.id === "autre" && <p className="sv-txt">Raconte ce que tu imagines. {qui} te dira si c'est possible.</p>}</section>
      <form onSubmit={envoyer} noValidate><h2>Ta demande</h2>
        <label>Ton projet<textarea rows={6} value={f.message} maxLength={2000} onChange={set("message")} placeholder={o.besoin || "Ce que tu imagines, et pour quand"} data-testid="tv-message" /></label>
        <label>Ton prénom<input value={f.nom} maxLength={60} autoComplete="given-name" onChange={set("nom")} data-testid="tv-nom" /></label>
        <label>Ton mail <small>pour savoir quand on te répond, si tu veux</small><input type="email" inputMode="email" autoComplete="email" value={f.mail} maxLength={200} onChange={set("mail")} data-testid="tv-mail" /></label>
        {err && <p className="sv-err" role="alert">{err}</p>}<button className="sv-go" disabled={att} data-testid="tv-envoyer">{att ? "Ta demande part…" : "Envoyer"}</button><p className="sv-note">Tu ne paies rien maintenant.</p></form></div></main>;
  return <main className="sv" data-testid="travailler-page"><Haut retour={() => nav("/")} mot="La Station" gerer={p?.ouvert ? gerer : null} /><div className="sv-in">
    <h1>{p?.titre || (p && !p.ouvert ? "Services" : `Travailler avec ${qui}`)}</h1>
    {q.isLoading && <p className="sv-mot">Un instant…</p>}
    {q.isError && <div className="sv-mot" role="alert"><p>La page ne répond pas.</p><button className="sv-go" onClick={() => q.refetch()}>Réessayer</button></div>}
    {p && !p.ouvert && <div className="sv-mot"><p>{isAdmin ? "Ta page est fermée. Ton public ne la voit pas." : `${qui} ne prend pas de demandes en ce moment.`}</p>{isAdmin && <button className="sv-go" onClick={gerer} data-testid="tv-regler">Préparer mes services</button>}</div>}
    {p?.ouvert && <>{p.mot && <p className="sv-mot">{p.mot}</p>}<div className={`sv-g n${Math.min(p.offres.length, 4)}`}>{p.offres.map((x, i) => <Service key={x.id} o={x} gros={i === 0} onClick={() => setSp({ s: x.id })} id={`tv-o-${x.id}`} />)}</div>
      <button type="button" className="sv-autre" onClick={() => setSp({ s: "autre" })} data-testid="tv-o-autre">Tu as une autre idée ? <b>Raconte-la</b></button></>}
  </div></main>;
}

// le lien du client : sa demande et la discussion, d'où qu'il revienne
export function DemandeSuivie() {
  const { cle } = useParams(); const nav = useNavigate(); const { data: s } = useQuery({ queryKey: ["settings"], queryFn: getSettings }); const qui = s?.name || "L'artiste";
  const envoye = !!window.history.state?.usr?.envoye;
  const q = useQuery({ queryKey: ["demande", cle], queryFn: () => voie({ cle }).get("/salle/fils"), staleTime: 0, retry: (n, e) => n < 3 && !(e?.response?.status < 500) });
  const d = q.data?.fils?.find((x) => x.demande)?.demande; const euro = (n) => `${Number(n).toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2, maximumFractionDigits: 2 })} €`;
  const [att, setAtt] = useState(false); const accepter = async () => { if (att) return; setAtt(true); try { await voie({ cle }).post("/offres/accord", { montant: d.montant || 0, echeance: d.echeance || "" }); toast.success(`C'est accepté. ${qui} le sait.`); } catch (e) { toast.error(dit(e, "Ta réponse n'est pas partie. Réessaie.")); } await q.refetch(); setAtt(false); };
  const ouvrir = () => ouvrirDiscussion({ v: cle, fil: "", plein: true });
  useEffect(() => { if (!q.data || !s) return undefined; garderVisa({ cle, station: ICI, nom: qui, artiste: qui, demande: true }); if (d?.etat !== "propose" && (!envoye || q.data.fils?.some((x) => x.neufs > 0))) { const t = setTimeout(ouvrir, 500); return () => clearTimeout(t); } return undefined; }, [!!q.data, !!s, cle]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!q.data || new URLSearchParams(window.location.search).get("mail") !== "non") return; voie({ cle }).put("/salle/mail", { on: false }).then(() => { toast.success("Tu ne recevras plus de mail pour cette discussion", { duration: 12000 }); window.history.replaceState(window.history.state, "", window.location.pathname); }).catch(() => toast.error("Ton choix n'est pas enregistré. Réessaie.")); }, [!!q.data, cle]);
  useEffect(() => { window.scrollTo(0, 0); }, [!!q.data]);
  const perdu = q.isError && q.error?.response?.status < 500;
  return <main className="sv" data-testid="demande-page"><Haut retour={() => nav("/")} mot="La Station" /><div className="sv-in etroit">
    {q.isError ? <><h1>{perdu ? "Cette demande est fermée" : "La Station ne répond pas"}</h1><button className="sv-go" onClick={() => (perdu ? nav("/services") : q.refetch())}>{perdu ? "Voir les services" : "Réessayer"}</button></>
      : !q.data ? <p className="sv-mot">Un instant…</p>
        : <><h1>{envoye ? `${qui} a ${d?.etat === "message" ? "ton message" : "ta demande"}` : d?.etat === "propose" ? `${qui} te propose` : `Ta discussion avec ${qui}`}</h1><p className="sv-mot">{d?.etat === "message" ? "Vous vous parlez ici." : "Vous vous parlez ici. Son travail t'arrivera au même endroit."}</p>
          {d && ["propose", "encours", "livree", "faite"].includes(d.etat) && <dl className="sv-suivi" data-testid="demande-suivi">{[["Ta commande", d.titre], ["Où ça en est", { propose: "À toi de répondre", encours: "En cours", livree: "Livrée", faite: "Terminée" }[d.etat]], d.montant > 0 && ["Prix", euro(d.montant)], d.echeance && ["Pour le", new Date(d.echeance + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" })], d.recu > 0 && ["Déjà payé", euro(d.recu)]].filter(Boolean).map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>}
          {d?.etat === "propose" && <><button className="sv-go sv-oui" disabled={att} onClick={accepter} data-testid="demande-accepter">{att ? "Un instant…" : "J'accepte"}</button><p className="sv-note sv-regle">Tu ne paies rien ici. Tu règles avec {qui}.</p></>}
          <button className={d?.etat === "propose" ? "sv-lien" : "sv-go"} onClick={ouvrir} data-testid="demande-ouvrir">{d?.etat === "propose" ? "En parler d'abord" : "Ouvrir la discussion"}</button>
          <button className="sv-lien" onClick={() => copierTexte(urlIci(`/demande/${cle}`)).then((ok) => (ok ? toast.success("Lien copié : garde-le pour revenir") : toast(urlIci(`/demande/${cle}`), { duration: 12000 })))} data-testid="demande-lien"><IoCopyOutline size={19} aria-hidden="true" />Copier mon lien pour revenir</button></>}
  </div></main>;
}
