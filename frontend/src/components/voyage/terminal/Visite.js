// La visite : le résumé du visa en arrivant, puis les quatre onglets que le visa ouvre (le serveur ne sort que ce qu'il permet).
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { salle, useSalle, voie, dit } from "@/lib/salle";
import { cp, ouvrirDiscussion } from "@/components/compagnie/etat";
import { Tete } from "@/components/compagnie/Discussion";
import Mot from "@/components/compagnie/Mot";
import Pages from "@/components/compagnie/PagesEnsemble";
import { EcouterMaquettes } from "@/components/atelier/Maquettes";
import { ResumeVisa, Ic } from "./Objets";
import { Couche } from "./Passeport";
import { NIV, NOMV, rg, mot, resteMs, quand, fondDe, son } from "./base";

const ONG = [["atelier", "Son Atelier", "oeil", 0], ["ecrire", "Lui écrire", "plume", 1], ["coulisses", "Ses coulisses", "rideau", 2], ["ensemble", "Créer ensemble", "mains", 3]];

// la porte : ouverte, à sonner, on attend, pas maintenant, personne
function Porte({ s, porte, sonner, peutEcrire, v }) {
  const qui = s.artiste || s.nom; const [mot, setMot] = useState(false);
  const T = { fermee: [`La porte de ${qui}`, "Sonne : on t'ouvre si quelqu'un est là."], attente: ["Ça sonne…", `${qui} a cinq minutes pour t'ouvrir. Tu peux garder cette page ouverte.`], non: ["Pas maintenant", `${qui} ne peut pas t'ouvrir tout de suite. Reviens un peu plus tard.`], absent: ["Personne ne répond", `${qui} verra que tu es passé. Tu peux discuter en attendant : ton message l'attendra.`] }[porte] || ["", ""];
  return <article className={"vt-porte p-" + porte}><div className="vt-seuil" style={{ backgroundImage: fondDe(s) }} aria-hidden="true"><i /></div><h2>{T[0]}</h2><p>{T[1]}</p>
    <div className="row">{porte !== "attente" && <button type="button" className="btn" onClick={sonner} data-testid="vt-sonner">{porte === "fermee" ? "Sonner" : "Sonner encore"}</button>}<button type="button" className="btn ghost" onClick={() => ouvrirDiscussion()}>Discuter</button>{peutEcrire && !mot && <button type="button" className="btn ghost" onClick={() => setMot(true)} data-testid="vt-mot-porte">Laisser un mot</button>}</div>
    {mot && <Mot v={v} qui={qui} onFait={() => setMot(false)} />}</article>;
}

export default function Visite({ s, visa, pp, arrive, v: voieDonnee, onRetour, onPlus, onPartir, dire = () => {} }) {
  const v = useMemo(() => voieDonnee || voie({ station: s.slug }), [voieDonnee, s.slug]); const S = useSalle();
  const [o, setO] = useState("atelier"); const [voirVisa, setVoirVisa] = useState(!!arrive && !!pp);
  // la porte se relit souvent quand on attend, rarement sinon
  const pq = useQuery({ queryKey: ["vt-porte", v.id], queryFn: () => v.get("/voyage/porte"), retry: 1, refetchInterval: (q) => (q.state.data?.porte === "attente" ? 2500 : q.state.data?.porte === "ouverte" ? 60000 : 15000) });
  const porte = pq.data?.porte, dedans = porte === "ouverte"; const oeuvre = pq.data?.visa?.oeuvre;
  useEffect(() => { cp.maj({ voyage: true }); return () => { cp.maj({ voyage: false, regarde: false }); salle.partir(); }; }, [v]);
  useEffect(() => { if (dedans) salle.entrer(v); }, [dedans, v]);
  useEffect(() => { if (S.fini && dedans && salle.v?.id === v.id) pq.refetch(); }, [S.fini]); // eslint-disable-line react-hooks/exhaustive-deps
  const { data, isError } = useQuery({ queryKey: ["vt-atelier", v.id], queryFn: () => v.get("/voyage/atelier"), retry: false, enabled: dedans, refetchInterval: 60000 });
  const sonner = async () => { son("grant", { gain: 1 }); try { await v.post("/voyage/sonner"); } catch (e) { toast.error(dit(e, "La sonnette ne répond pas")); } pq.refetch(); };
  const niveau = data?.niveau || pq.data?.visa?.niveau || visa.niveau, r = rg(niveau), O = ONG.find((x) => x[0] === o), ouvert = r >= O[3];
  const choisir = (k) => { setO(k); const x = ONG.find((y) => y[0] === k); dire(r >= x[3] ? { atelier: `Ce que ${s.artiste || "l'artiste"} ⟨t'¦vous ⟩ouvre de son Atelier.`, ecrire: `⟨Ton¦Votre⟩ mot arrivera sur le bureau de ${s.artiste || "l'artiste"}.`, coulisses: "*Elle baisse la voix.* Ce qui n'est pas encore sorti. Discrétion, n'est-ce pas ?", ensemble: "La table commune : ce que vous écrivez ensemble." }[k] : "Ce visa-là n'ouvre pas cette porte. Je peux demander plus d'accès."); };
  const P = S.presents.filter((p) => p.pid !== S.moi);
  const dehors = pq.isError || isError; useEffect(() => { if (dehors) { cp.maj({ regarde: false }); window.scrollTo({ top: 0 }); } }, [dehors]);
  if (dehors) return <div className="panel pad"><p>Ton visa ne permet plus d'entrer. Il a peut-être expiré, ou {s.artiste || "l'hôte"} l'a retiré.</p>{onRetour && <div className="row" style={{ marginTop: 12 }}><button type="button" className="btn" onClick={onRetour}>Revenir au terminal</button></div>}</div>;
  let corps;
  if (!ouvert) corps = <div className="verrou"><Ic k="cadenas" /><b>Ton visa n'ouvre pas cet onglet</b><span className="muted">Il faut le visa {NOMV[NIV[O[3]]]}.</span>{onPlus && <button type="button" className="btn sm" onClick={() => onPlus(NIV[O[3]])}>Demander plus d'accès</button>}</div>;
  else if (!data) corps = <p className="muted">Ouverture du sas…</p>;
  else if (oeuvre) corps = <><Oeuvre o={data.oeuvre} v={v} noter={r >= 1} />{r >= 1 && <><h3 className="vh">Laisser un mot</h3><Mot v={v} qui={s.artiste || s.nom} cible={oeuvre.titre} /></>}</>;
  else if (o === "atelier") corps = <Atelier data={data} />;
  else if (o === "ecrire") corps = <Mot v={v} qui={s.artiste || s.nom} />;
  else if (o === "coulisses") corps = <Coulisses data={data} v={v} noter={r >= 1} />;
  else corps = <Pages v={v} hote={s.artiste || s.nom} fiches={[...data.fiches, ...(data.inbox || [])]} />;
  return (
    <>
      <div className="row retour">{onRetour && <button type="button" className="btn ghost sm" onClick={onRetour}>← Revenir au terminal</button>}{onPartir && <button type="button" className="btn ghost sm" onClick={onPartir} data-testid="vt-ouvrir-station"><Ic k="maison" />Ouvrir sa Station</button>}
        {pp && <button type="button" className={`btn ghost sm visa-btn${voirVisa ? " on" : ""}`} aria-expanded={voirVisa} onClick={() => setVoirVisa((x) => !x)}><Ic k="tampon" />Visa {NOMV[niveau]} · {mot(resteMs(visa))}</button>}</div>
      {voirVisa && pp && <ResumeVisa s={s} visa={{ ...visa, niveau }} matiere={pp.matiere} numero={pp.numero} onPlus={() => onPlus(NIV[Math.min(3, r + 1)])} onReplier={() => setVoirVisa(false)} />}
      {!pq.data ? <p className="muted">Tu arrives devant la porte…</p> : !dedans ? <Porte s={s} porte={porte} sonner={sonner} peutEcrire={r >= 1} v={v} /> : <article className="visite">
        <div className="ban" style={{ backgroundImage: fondDe(s) }} />
        <div className="tete"><span className="av" style={{ "--a": s.couleurs?.[0], "--b": s.couleurs?.[1] }}>{(s.embleme || s.nom)[0]}</span><div><p className="k">{arrive ? "Bienvenue sur" : "Tu visites"}</p><h2>{s.nom}</h2><small className="muted">{s.artiste}</small></div></div>
        <div className="vt-direct" data-testid="vt-direct"><span className="cp-gens">{P.map((p) => <Tete key={p.pid} nom={p.nom} photo={p.photo} la />)}</span><span className="vt-qui">{P.length ? `${P.map((p) => p.nom).join(", ")} ${P.length > 1 ? "sont là" : "est là"}` : `${s.artiste || s.nom} n'est pas là pour l'instant`}</span>
          {S.ecran && <button type="button" className="btn" onClick={() => cp.maj({ regarde: true })} data-testid="vt-regarder"><Ic k="oeil" />Regarder l'écran de {S.ecran.nom}</button>}<button type="button" className="btn ghost" onClick={() => ouvrirDiscussion()} data-testid="vt-discuter"><Ic k="lettre" />Discuter</button></div>
        {!oeuvre && <nav className="onglets">{ONG.map(([k, t, i, n]) => <button type="button" key={k} className={`og${k === o ? " on" : ""}${r >= n ? "" : " ferme"}`} onClick={() => choisir(k)} data-testid={`vt-og-${k}`}><Ic k={r >= n ? i : "cadenas"} /><span>{t}{r < n && <small>Visa {NOMV[NIV[n]]}</small>}</span></button>)}</nav>}
        <div className="corps">{corps}</div>
      </article>}
    </>
  );
}

// une seule œuvre : on la lit d'un bout à l'autre
function Oeuvre({ o, v, noter }) {
  if (o.maquette) return <EcouterMaquettes v={v} seule={o.id.slice(3)} noter={noter} />;
  return <div className="vt-lecture" data-testid="vt-oeuvre"><h2>{o.titre}</h2>{o.parties.map((p, i) => <section key={i}>{p.titre && <h3>{p.titre}</h3>}<div dangerouslySetInnerHTML={{ __html: p.html }} /></section>)}{!o.parties.some((p) => p.html) && <p className="muted">Cette page est encore blanche.</p>}</div>;
}

function Lire({ f, onFermer }) {
  return <Couche label={f.title} onFermer={onFermer}><div className="feuille"><div className="row" style={{ justifyContent: "space-between" }}><h2>{f.title}</h2><button type="button" className="btn ghost sm" onClick={onFermer}>Fermer</button></div>
    {f.tags?.length > 0 && <div className="row">{f.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>}
    <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{f.texte || "(fiche vide)"}</p>{f.maj && <small className="muted">Mise à jour le {quand(f.maj)}</small>}</div></Couche>;
}
const Fiches = ({ L, vide }) => {
  const [f, setF] = useState(null);
  if (!L.length) return <p className="muted">{vide}</p>;
  return <><div className="fiches">{L.map((x) => <button type="button" key={x.id} className="fiche-v" onClick={() => setF(x)}><b>{x.title}</b><span className="muted">{(x.texte || "").slice(0, 120)}{(x.texte || "").length > 120 ? "…" : ""}</span></button>)}</div>{f && <Lire f={f} onFermer={() => setF(null)} />}</>;
};
function Atelier({ data }) {
  const [u, setU] = useState("");
  const L = data.fiches.filter((x) => !u || x.universe_id === u);
  return <>
    {data.univers.length > 0 && <div className="filtres"><button type="button" className={`chip${!u ? " on" : ""}`} onClick={() => setU("")}>Tous les mondes</button>{data.univers.map((x) => <button type="button" key={x.id} className={`chip${u === x.id ? " on" : ""}`} onClick={() => setU(x.id)}>{x.name}</button>)}</div>}
    <Fiches L={L} vide="Rien d'ouvert aux visiteurs pour l'instant." />
  </>;
}
function Coulisses({ data, v, noter }) {
  return <>
    <h3 className="vh">Brouillons</h3>{data.inbox ? <Fiches L={data.inbox} vide="Pas de brouillon en ce moment." /> : <p className="muted">Gardés fermés par l'artiste.</p>}
    <h3 className="vh">Manuscrits</h3>{data.manuscrits ? <Fiches L={data.manuscrits} vide="Pas de manuscrit en cours." /> : <p className="muted">Gardés fermés par l'artiste.</p>}
    <h3 className="vh">Maquettes</h3><EcouterMaquettes v={v} noter={noter} />
  </>;
}
