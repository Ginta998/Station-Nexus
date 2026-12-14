// La visite : le résumé du visa en arrivant, puis les quatre onglets que le visa ouvre (le serveur ne sort que ce qu'il permet).
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { ResumeVisa, Ic } from "./Objets";
import { Couche } from "./Passeport";
import { NIV, NOMV, rg, mot, resteMs, quand, fondDe } from "./base";

const ONG = [["atelier", "Son Atelier", "oeil", 0], ["ecrire", "Lui écrire", "plume", 1], ["coulisses", "Ses coulisses", "rideau", 2], ["ensemble", "Créer ensemble", "mains", 3]];

export default function Visite({ s, visa, pp, arrive, onRetour, onPlus, onPartir, dire }) {
  const st = `?station=${encodeURIComponent(s.slug)}`;
  const [o, setO] = useState("atelier"); const [voirVisa, setVoirVisa] = useState(!!arrive);
  const { data, isError } = useQuery({ queryKey: ["vt-atelier", s.slug], queryFn: () => api.get("/voyage/atelier" + st).then((r) => r.data), retry: false });
  const niveau = data?.niveau || visa.niveau, r = rg(niveau), O = ONG.find((x) => x[0] === o), ouvert = r >= O[3];
  const choisir = (k) => { setO(k); const x = ONG.find((y) => y[0] === k); dire(r >= x[3] ? { atelier: `Ce que ${s.artiste || "l'artiste"} ⟨t'¦vous ⟩ouvre de son Atelier.`, ecrire: `⟨Ta¦Votre⟩ note arrivera dans la boîte de ${s.artiste || "l'artiste"}.`, coulisses: "*Elle baisse la voix.* Ce qui n'est pas encore sorti. Discrétion, n'est-ce pas ?", ensemble: "La table commune : ce que vous écrivez ensemble." }[k] : `*Elle vérifie ⟨ton¦votre⟩ visa.* Cette porte demande le visa ${NOMV[NIV[x[3]]]}.`, r >= x[3] ? "sourire" : "serieuse"); };
  if (isError) return <div className="panel pad"><p>Ton visa ne permet plus d'entrer. Il a peut-être expiré, ou {s.artiste || "l'hôte"} l'a retiré.</p><div className="row" style={{ marginTop: 12 }}><button type="button" className="btn" onClick={onRetour}>Revenir au terminal</button></div></div>;
  let corps;
  if (!ouvert) corps = <div className="verrou"><Ic k="cadenas" /><b>Ton visa n'ouvre pas cet onglet</b><span className="muted">Il faut le visa {NOMV[NIV[O[3]]]}.</span><button type="button" className="btn sm" onClick={() => onPlus(NIV[O[3]])}>Demander plus d'accès</button></div>;
  else if (!data) corps = <p className="muted">Ouverture du sas…</p>;
  else if (o === "atelier") corps = <Atelier data={data} />;
  else if (o === "ecrire") corps = <Ecrire st={st} s={s} />;
  else if (o === "coulisses") corps = <Coulisses data={data} />;
  else corps = <Ensemble st={st} />;
  return (
    <>
      <div className="row retour"><button type="button" className="btn ghost sm" onClick={onRetour}>← Revenir au terminal</button><button type="button" className="btn sm" onClick={onPartir} data-testid="vt-ouvrir-station"><Ic k="maison" />Ouvrir sa Station</button>
        <button type="button" className={`btn ghost sm visa-btn${voirVisa ? " on" : ""}`} aria-expanded={voirVisa} onClick={() => setVoirVisa((x) => !x)}><Ic k="tampon" />Visa {NOMV[niveau]} · {mot(resteMs(visa))}</button></div>
      {voirVisa && <ResumeVisa s={s} visa={{ ...visa, niveau }} matiere={pp.matiere} numero={pp.numero} onPlus={() => onPlus(NIV[Math.min(3, r + 1)])} onReplier={() => setVoirVisa(false)} />}
      <article className="visite">
        <div className="ban" style={{ backgroundImage: fondDe(s) }} />
        <div className="tete"><span className="av" style={{ "--a": s.couleurs?.[0], "--b": s.couleurs?.[1] }}>{(s.embleme || s.nom)[0]}</span><div><p className="k">{arrive ? "Bienvenue sur" : "Tu visites"}</p><h2>{s.nom}</h2><small className="muted">{s.artiste}</small></div></div>
        <nav className="onglets">{ONG.map(([k, t, i, n]) => <button type="button" key={k} className={`og${k === o ? " on" : ""}${r >= n ? "" : " ferme"}`} onClick={() => choisir(k)}><Ic k={r >= n ? i : "cadenas"} /><span>{t}{r < n && <small>Visa {NOMV[NIV[n]]}</small>}</span></button>)}</nav>
        <div className="corps">{corps}</div>
      </article>
    </>
  );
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
  return <>
    <h3 className="vh">Brouillons</h3>{data.inbox ? <Fiches L={data.inbox} vide="Pas de brouillon en ce moment." /> : <p className="muted">Gardés fermés par l'artiste.</p>}
    <h3 className="vh">Manuscrits</h3>{data.manuscrits ? <Fiches L={data.manuscrits} vide="Pas de manuscrit en cours." /> : <p className="muted">Gardés fermés par l'artiste.</p>}
  </>;
}
function Ecrire({ st, s }) {
  const [t, setT] = useState(""); const [env, setEnv] = useState([]);
  const deposer = async () => { if (!t.trim()) return; try { await api.post("/voyage/notes" + st, { texte: t.trim(), cible: "" }); setEnv((x) => [{ t: t.trim(), d: new Date().toISOString() }, ...x]); setT(""); toast.success(`Note déposée chez ${s.artiste || s.nom}`); } catch (e) { toast.error(e?.response?.data?.detail || "La note n'est pas partie"); } };
  return <>
    <label className="f">Une note pour {s.artiste || s.nom}<textarea className="in" maxLength={2000} value={t} onChange={(e) => setT(e.target.value)} placeholder="Ce qui t'a touché, une idée, une question…" /></label>
    <div className="row" style={{ marginTop: 10 }}><button type="button" className="btn" onClick={deposer}>Déposer la note</button></div>
    {env.map((n, i) => <div key={i} className="ligne" style={{ marginTop: 10 }}><span>{n.t}</span><small className="muted">{quand(n.d)}</small></div>)}
  </>;
}
function Ensemble({ st }) {
  const { data = [], refetch } = useQuery({ queryKey: ["vt-commun", st], queryFn: () => api.get("/voyage/commun" + st).then((r) => r.data) });
  const [p, setP] = useState(null);
  const enreg = async () => { try { if (p.id) await api.put(`/voyage/commun/${p.id}${st}`, { titre: p.titre, texte: p.texte }); else await api.post("/voyage/commun" + st, { titre: p.titre, texte: p.texte }); setP(null); refetch(); toast.success("Posé sur la table"); } catch (e) { toast.error(e?.response?.data?.detail || "La page n'est pas enregistrée"); } };
  if (p) return <div className="ed-commun">
    <input className="in" value={p.titre} maxLength={120} onChange={(e) => setP({ ...p, titre: e.target.value })} placeholder="Titre" />
    <textarea className="in" value={p.texte} onChange={(e) => setP({ ...p, texte: e.target.value })} style={{ minHeight: 220 }} placeholder="On écrit à plusieurs…" />
    <div className="row"><button type="button" className="btn ghost" onClick={() => setP(null)}>Annuler</button><button type="button" className="btn" disabled={!p.titre.trim()} onClick={enreg}>Poser sur la table</button></div>
  </div>;
  return <>
    <div className="row" style={{ marginBottom: 12 }}><button type="button" className="btn" onClick={() => setP({ titre: "", texte: "" })}><Ic k="plus" />Nouvelle page</button></div>
    {data.length ? <div className="postits">{data.map((x) => <button type="button" key={x.id} className="postit" onClick={() => setP({ id: x.id, titre: x.titre, texte: x.texte })}><b>{x.titre}</b>{(x.texte || "").slice(0, 140)}<small className="muted">{x.auteur} · {quand(x.maj)}</small></button>)}</div> : <p className="muted">La table est vide. Pose la première page.</p>}
  </>;
}
