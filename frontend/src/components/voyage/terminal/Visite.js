// La visite : le résumé du visa en arrivant, puis les quatre onglets que le visa ouvre (le serveur ne sort que ce qu'il permet).
import Escouade from "@/components/compagnie/Escouade";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { salle, useSalle, voie, dit } from "@/lib/salle";
import { cp, ouvrirDiscussion } from "@/components/compagnie/etat";
import Mot, { PostIt } from "@/components/compagnie/Mot";
import Pages from "@/components/compagnie/PagesEnsemble";
import { EcouterMaquettes } from "@/components/atelier/Maquettes";
import { ResumeVisa, Ic } from "./Objets";
import { Couche } from "./Passeport";
import { decorOf } from "@/lib/decors";
import Porte from "./Porte";
import { styleLieu } from "./lieu";
import { copier, lienVisa } from "./Inviter";
import { IoArrowBack, IoChatbubbleOutline, IoDesktopOutline, IoKeyOutline } from "react-icons/io5";
import { NIV, NOMV, rg, de, mot, resteMs, quand, son } from "./base";

// ce qu'on peut faire chez l'autre : une image par geste, et seulement ce qui mène quelque part
const VUES = { atelier: ["Visiter son Atelier", "nostalgie-038"], ecrire: ["Lui laisser un mot", "estampe-019"], maquettes: ["Écouter ses maquettes", "vienne-027"], coulisses: ["Lire ses brouillons", "estampe-009"], ensemble: ["Écrire ensemble", "estampe-015"] };
const depuis = (d) => { const j = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return j <= 0 ? "aujourd'hui" : j === 1 ? "hier" : j < 7 ? `il y a ${j} jours` : `le ${quand(d)}`; };
const Tuile = ({ t, im, grande, ...x }) => { const d = decorOf(im); return <button type="button" className={"vh-t" + (grande ? " grande" : "")} {...x}><i style={d ? { backgroundImage: `url(${d.full})` } : undefined} aria-hidden="true" /><b>{t}</b></button>; };

export default function Visite({ s, visa, pp, arrive, v: voieDonnee, onRetour, onPlus, dire = () => {} }) {
  const v = useMemo(() => voieDonnee || voie({ station: s.slug }), [voieDonnee, s.slug]); const S = useSalle();
  const [o, setO] = useState(""); const [voirVisa, setVoirVisa] = useState(!!arrive && !!pp);
  // la porte se relit souvent quand on attend, rarement sinon
  const pq = useQuery({ queryKey: ["vt-porte", v.id], queryFn: () => v.get("/voyage/porte"), retry: 1, staleTime: 0, refetchOnMount: "always", refetchInterval: (q) => (q.state.data?.porte === "attente" ? 2500 : q.state.data?.porte === "ouverte" ? 60000 : 5000) });
  const porte = pq.data?.porte, dedans = porte === "ouverte"; const oeuvre = pq.data?.visa?.oeuvre;
  useEffect(() => { cp.maj({ voyage: true }); return () => { cp.maj({ voyage: false, regarde: false }); salle.partir(); }; }, [v]);
  useEffect(() => { if (dedans) salle.entrer(v); }, [dedans, v]);
  useEffect(() => { if (S.fini && dedans && salle.v?.id === v.id) pq.refetch(); }, [S.fini]); // eslint-disable-line react-hooks/exhaustive-deps
  // les battants s'écartent quand la porte s'ouvre devant soi (ou qu'on arrive avec les clés)
  const devant = useRef(!!arrive && !pp); const [ouvre, setOuvre] = useState(null); if (porte && !dedans) devant.current = true;
  useEffect(() => { if (!dedans || !devant.current) return undefined; devant.current = false; setOuvre("la"); const a = setTimeout(() => { son("open", { rate: 0.6, lp: 2200, gain: 1.2 }); setOuvre("oui"); }, 450), b = setTimeout(() => setOuvre(null), 2100); return () => { clearTimeout(a); clearTimeout(b); }; }, [dedans]);
  const battants = porte && (!dedans || devant.current || ouvre);
  const { data, isError } = useQuery({ queryKey: ["vt-atelier", v.id], queryFn: () => v.get("/voyage/atelier"), retry: false, staleTime: 0, refetchOnMount: "always", enabled: dedans, refetchInterval: 60000 });
  const sonner = async () => { son("grant", { gain: 1 }); try { await v.post("/voyage/sonner"); } catch (e) { toast.error(dit(e, "La sonnette ne répond pas")); } pq.refetch(); };
  const niveau = data?.niveau || pq.data?.visa?.niveau || visa.niveau, r = rg(niveau), hote = s.artiste || s.nom;
  const mq = useQuery({ queryKey: ["vt-mq", v.id], queryFn: () => v.get("/maquettes"), retry: false, staleTime: 0, refetchOnMount: "always", enabled: dedans && r >= 2 && !oeuvre, refetchInterval: 60000 });
  const choisir = (k) => { setO(k); window.scrollTo({ top: 0 }); if (k) dire({ atelier: `Ce que ${s.artiste || "l'artiste"} ⟨t'¦vous ⟩ouvre de son Atelier.`, ecrire: `⟨Ton¦Votre⟩ mot arrivera sur le bureau de ${s.artiste || "l'artiste"}.`, coulisses: "*Elle baisse la voix.* Ce qui n'est pas encore sorti. Discrétion, n'est-ce pas ?", maquettes: "Des morceaux en travail. Écoute⟨¦z⟩ jusqu'au bout.", ensemble: "La table commune : ce que vous écrivez ensemble." }[k]); };
  // ce que l'artiste m'a envoyé et que je n'ai pas encore vu : c'est la première chose que je vois en arrivant, porte ouverte ou non
  const eq = useQuery({ queryKey: ["envois", v.id], queryFn: () => v.get("/salle/envois"), retry: 1, staleTime: 0, refetchOnMount: "always", refetchInterval: 20000 }), fq = useQuery({ queryKey: ["vt-fils", v.id], queryFn: () => v.get("/salle/fils"), retry: 1, staleTime: 0, refetchOnMount: "always", refetchInterval: 20000 });
  const envoye = (eq.data || []).find((e) => !e.moi && !e.vu), ecrits = (fq.data?.fils || []).reduce((n, f) => n + (f.neufs || 0), 0);
  const recu = envoye ? { t: `${hote} t'a envoyé « ${envoye.titre} »`, f: () => { cp.maj({ envoi: { v, id: envoye.id } }); setTimeout(() => eq.refetch(), 2500); } } : ecrits ? { t: ecrits > 1 ? `${hote} t'a écrit, ${ecrits} messages` : `${hote} t'a écrit`, f: () => { ouvrirDiscussion(); setTimeout(() => fq.refetch(), 2500); } } : null;
  const P = S.presents.filter((p) => p.pid !== S.moi);
  const dehors = pq.isError || isError; useEffect(() => { if (dehors) { cp.maj({ regarde: false }); window.scrollTo({ top: 0 }); } }, [dehors]);
  if (dehors) return <div className="panel pad"><p>Ton visa ne permet plus d'entrer. Il a peut-être expiré, ou {s.artiste || "l'hôte"} l'a retiré.</p>{onRetour && <div className="row" style={{ marginTop: 12 }}><button type="button" className="btn" onClick={onRetour}>Retour à sa Station</button></div>}</div>;
  let corps;
  if (!data) corps = <p className="muted">Ouverture du sas…</p>;
  else if (oeuvre) corps = <><Oeuvre o={data.oeuvre} v={v} noter={r >= 1} />{r >= 1 && <><h3 className="vh">Laisser un mot</h3><Mot v={v} qui={hote} cible={oeuvre.titre} /></>}</>;
  else if (o === "atelier") corps = <Atelier data={data} />;
  else if (o === "ecrire") corps = <Mot v={v} qui={hote} />;
  else if (o === "maquettes") corps = <EcouterMaquettes v={v} noter={r >= 1} />;
  else if (o === "coulisses") corps = <Coulisses data={data} />;
  else if (o === "ensemble") corps = <Pages v={v} hote={hote} fiches={[...data.fiches, ...(data.inbox || [])]} />;
  const la = data && { atelier: data.fiches.length, ecrire: r >= 1, maquettes: mq.data?.some((m) => m.versions.length), coulisses: (data.inbox?.length || 0) + (data.manuscrits?.length || 0), ensemble: r >= 3 };
  // ce qui vit : le plus récent de ce que mon visa ouvre, et ce que mes mots sont devenus
  const recents = data ? [...(mq.data || []).filter((m) => m.versions.length).map((m) => ({ k: "maquettes", id: m.id, t: m.titre, s: "Maquette", d: m.maj })), ...(data.manuscrits || []).map((m) => ({ k: "coulisses", id: m.id, t: m.title, s: "Manuscrit", d: m.maj })), ...(data.inbox || []).map((m) => ({ k: "coulisses", id: m.id, t: m.title, s: "Brouillon", d: m.maj })), ...data.fiches.map((m) => ({ k: "atelier", id: m.id, t: m.title, s: "Fiche", d: m.maj }))].filter((x) => x.d).sort((a, b) => String(b.d).localeCompare(String(a.d))).slice(0, 4) : [];
  const mots = pq.data?.mots || [];
  const vie = (recents.length > 0 || mots.length > 0) && <div className="vh-vie">{recents.length > 0 && <section><h3>{hote} travaille sur</h3><div className="vh-der">{recents.map((x) => <button type="button" key={x.k + x.id} onClick={() => choisir(x.k)}><b>{x.t}</b><small>{x.s}, {depuis(x.d)}</small></button>)}</div></section>}
    {mots.length > 0 && <section><h3>Tes mots</h3><div className="vh-mots" data-testid="vh-mots">{mots.map((m) => <figure key={m.id}><PostIt n={{ ...m, taille: "m" }} /><figcaption>{m.merci ? `${hote} te dit merci` : m.pris ? "Sur son bureau" : "Pas encore lu"}</figcaption></figure>)}</div></section>}</div>;
  const tete = <header className="vh-tete" style={styleLieu(s)}><div className="vh-haut">{onRetour && <button type="button" onClick={onRetour} aria-label="Retour à sa Station" title="Retour à sa Station"><IoArrowBack size={23} /></button>}<span />{v.cle && <button type="button" onClick={() => copier(lienVisa(v.cle), "Ton lien est copié : garde-le pour revenir")} aria-label="Copier mon lien pour revenir" title="Copier mon lien pour revenir" data-testid="vv-garder"><IoKeyOutline size={22} /></button>}</div>
    <h2>Chez {hote}</h2>{P.length ? <Escouade /> : <p><span>{hote} n'est pas là pour l'instant</span></p>}</header>;
  const accueil = data && <div className="vh-g">
    {recu && <Tuile grande t={recu.t} im="nostalgie-078" onClick={recu.f} data-testid="vt-recu" />}
    {S.ecran && <Tuile grande t={`Regarder l'écran ${de(S.ecran.nom)}`} im="nocturne-063" onClick={() => cp.maj({ regarde: true })} data-testid="vt-regarder" />}
    <Tuile t="Discuter" im="vienne-033" onClick={() => ouvrirDiscussion()} data-testid="vt-discuter" />
    {Object.entries(VUES).filter(([k]) => la[k]).map(([k, [t, im]]) => <Tuile key={k} t={t} im={im} onClick={() => choisir(k)} data-testid={`vt-og-${k}`} />)}
    {P.length > 0 && <Tuile t={S.video?.id && P.some((p) => p.ou === "Regarde la vidéo") ? `Rejoindre ${S.video.titre ? `« ${S.video.titre} »` : "la vidéo"}` : "Regarder une vidéo ensemble"} im="nocturne-140" onClick={() => cp.maj({ video: true })} data-testid="vt-video" />}
    {onPlus && r < 3 && <button type="button" className="vh-plus" onClick={() => onPlus(NIV[r + 1])}>Demander plus d'accès</button>}</div>;
  return (
    <>
      {pp && <div className="row retour"><button type="button" className={`btn ghost sm visa-btn${voirVisa ? " on" : ""}`} aria-expanded={voirVisa} onClick={() => setVoirVisa((x) => !x)}><Ic k="tampon" />Visa {NOMV[niveau]} · {mot(resteMs(visa))}</button></div>}
      {voirVisa && pp && <ResumeVisa s={s} visa={{ ...visa, niveau }} matiere={pp.matiere} numero={pp.numero} onPlus={() => onPlus(NIV[Math.min(3, r + 1)])} onReplier={() => setVoirVisa(false)} />}
      {battants && <Porte s={s} porte={porte} sonner={sonner} peutEcrire={r >= 1} v={v} ouvre={ouvre === "oui"} onRetour={onRetour} />}
      {pq.data && !dedans && recu && <div className="vh-g"><Tuile grande t={recu.t} im="nostalgie-078" onClick={recu.f} data-testid="vt-recu" /></div>}
      {!pq.data ? <p className="muted">Tu arrives devant la porte…</p> : !dedans ? null : <article className="vh-chez" data-testid="vt-direct">
        {o ? <div className="vh-barre"><button type="button" className="vh-retour" onClick={() => choisir("")} data-testid="vt-accueil"><IoArrowBack size={22} />Chez {hote}</button><span /><Escouade />
          {S.ecran && <button type="button" onClick={() => cp.maj({ regarde: true })} aria-label={`Regarder l'écran ${de(S.ecran.nom)}`} title="Regarder son écran" data-testid="vt-regarder"><IoDesktopOutline size={22} /></button>}<button type="button" onClick={() => ouvrirDiscussion()} aria-label="Discuter" title="Discuter" data-testid="vt-discuter"><IoChatbubbleOutline size={22} /></button></div> : tete}
        {oeuvre && <div className="vh-suite"><button type="button" className="btn ghost" onClick={() => ouvrirDiscussion()} data-testid="vt-discuter"><Ic k="lettre" />Discuter</button></div>}
        {o && <h2 className="vh-titre">{VUES[o][0]}</h2>}
        {o || oeuvre || !data ? <div className="vh-corps">{corps}</div> : <>{accueil}{vie}</>}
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
function Coulisses({ data }) {
  return <>{data.manuscrits?.length > 0 && <><h3 className="vh">Manuscrits</h3><Fiches L={data.manuscrits} /></>}{data.inbox?.length > 0 && <><h3 className="vh">Brouillons</h3><Fiches L={data.inbox} /></>}</>;
}
