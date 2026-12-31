// Le Voyage : une seule page, la même dans le dock de l'Atelier et dans le menu de la Station (25 déc., Brichel : « ça doit être une seule et même chose »).
// Partir (mes proches, les départs, les services des autres), Inviter, Visiteurs, Passeport. Mina tient le terminal.
// Vers une Station : son guichet, le visa, la carte d'embarquement, puis l'embarquement et l'arrivée.
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IoAdd, IoChatbubbleOutline } from "react-icons/io5";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { warmPack } from "@/lib/sound";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { HoloDefs, PassObj, Hotesse, Ic } from "@/components/voyage/terminal/Objets";
import { Departs, Guichet } from "@/components/voyage/terminal/Departs";
import Passeport, { Personnaliser } from "@/components/voyage/terminal/Passeport";
import Arrivees from "@/components/voyage/terminal/Arrivees";
import Embarquement, { dejaVenu } from "@/components/voyage/terminal/Embarquement";
import { habillerDemos, StationDemo } from "@/components/voyage/terminal/Demo";
import { useGalerie } from "@/components/atelier/nexusos/galerie";
import { actif, resteMs, mot, porteDe } from "@/components/voyage/terminal/base";
import { cp, ouvrirDiscussion } from "@/components/compagnie/etat";
import { METIERS, prixDe } from "@/lib/metiers";
import { imageDe } from "@/pages/Travailler";
import { decorOf } from "@/lib/decors";
import { allerChez, ouvrir, PorteDe, useProches } from "./proches";
import "@/components/atelier/codex.css";
import "@/components/voyage/terminal/terminal.css";
import "@/components/voyage/terminal/inviter.css";
import "@/components/voyage/terminal/porte.css";
import "@/components/compagnie/compagnie.css";
import "./page.css";

const VUS = "sx_voyage_sceaux";
const demos = () => { try { return JSON.parse(localStorage.getItem("sx_voyage_demo") || "{}"); } catch (_) { return {}; } };

// qui sait faire quoi, dans toutes les Stations : on cherche un métier, on voit des services, on arrive chez l'artiste
const useServices = () => useQuery({ queryKey: ["voyage-services"], queryFn: () => api.get("/voyage/services").then((r) => (Array.isArray(r.data) ? r.data : [])), staleTime: 120000, retry: 1 });
const chezLui = (o) => window.location.assign(`${o.adresse.replace(/\/$/, "")}/services?s=${o.id}`);
const image = (o) => { const u = imageDe({ ...o, image: o.image?.startsWith("/api/") && !o.image.startsWith("/api/~") ? `/api/~${o.station}${o.image.slice(4)}` : o.image }); return u ? { backgroundImage: `url(${JSON.stringify(u)})` } : undefined; };
function Metier({ g }) {
  const { data, isError, refetch } = useServices(); const L = (data || []).filter((o) => o.genre === g);
  return isError ? <button type="button" className="btn" onClick={() => refetch()}>Réessayer</button> : !data ? <p className="muted">Un instant…</p> : !L.length ? <p className="muted">Personne ne propose ça pour l'instant.</p>
    : <div className="vo-d s">{L.map((o) => <button type="button" key={o.station + o.id} style={image(o)} onClick={() => chezLui(o)} data-testid={`vg-s-${o.station}-${o.id}`}><span><b>{o.titre}</b><small>{o.artiste}</small><small>{prixDe(o)}</small></span></button>)}</div>;
}
function Services({ aller, proposer }) {
  const { data: SV = [] } = useServices(); const mets = METIERS.map((m) => [m, SV.filter((o) => o.genre === m[0])]).filter(([, L]) => L.length);
  return <section data-testid="vg-metiers"><h2>De qui as-tu besoin ?</h2>{mets.length > 0 ? <div className="vo-d">{mets.map(([m, L]) => <button type="button" key={m[0]} style={{ backgroundImage: `url(${decorOf(m[2])?.full || ""})` }} onClick={() => aller("metier:" + m[0])} data-testid={`vg-m-${m[0]}`}><span><b>{m[1]}</b><small>{L.length > 1 ? `${L.length} services` : `${L[0].titre}, ${L[0].artiste}`}</small></span></button>)}</div> : <p className="muted">Les services des autres artistes arriveront ici.</p>}
    <button type="button" className="vo-l" onClick={proposer} data-testid="vg-proposer"><IoAdd size={22} aria-hidden="true" />Proposer ce que je sais faire</button></section>;
}

// etape / setEtape : le fil du dock (son bouton Retour marche ici aussi) ; sans eux, la page tient le sien
export default function VoyagePage({ etape: e0, setEtape: s0 }) {
  const nav = useNavigate(), qc = useQueryClient(); const { isAdmin, sfx } = useApp(); const { user, openAuth } = useAuth(); const dansAtelier = !!s0;
  const [e1, s1] = useState(() => { try { const v = sessionStorage.getItem("nx-voyage-vue"); sessionStorage.removeItem("nx-voyage-vue"); return v === "arrivees" ? "visiteurs" : v === "passeport" ? v : null; } catch (_) { return null; } });
  const etape = dansAtelier ? e0 : e1; const cle = ["vt-passeport", user?.id];
  const aller = useCallback((x) => { (s0 || s1)(x || null); if (!s0) window.scrollTo({ top: 0 }); }, [s0]);
  const pq = useQuery({ queryKey: cle, queryFn: () => api.get("/voyage/passeport").then((r) => r.data), enabled: !!user, retry: false, staleTime: 60000 });
  const dq = useQuery({ queryKey: ["vt-dest", user?.id], queryFn: () => api.get("/voyage/destinations").then((r) => r.data), enabled: !!user, retry: false, staleTime: 300000 });
  const aq = useQuery({ queryKey: ["vt-admin"], queryFn: () => api.get("/admin/voyage").then((r) => r.data), enabled: !!user && isAdmin });
  // les visas de démo (Stations de démonstration) restent dans ce navigateur et s'ajoutent au passeport
  const [tour, setTour] = useState(0); const pp = useMemo(() => (pq.data ? { ...pq.data, visas: { ...(pq.data.visas || {}), ...demos() } } : null), [pq.data, tour]); // eslint-disable-line react-hooks/exhaustive-deps
  const setPp = (f) => { qc.setQueryData(cle, (x) => { const n = f({ ...x, visas: { ...(x?.visas || {}), ...demos() } }); return { ...n, visas: Object.fromEntries(Object.entries(n.visas || {}).filter(([, v]) => !v.demo)) }; }); setTour((t) => t + 1); };
  const [perso, setPerso] = useState(false); const [emb, setEmb] = useState(null); const [demo, setDemo] = useState(null); const [retour, setRetour] = useState(false);
  const [mina, setMina] = useState({ t: "", e: "sourire" }); const dire = (t, e = "sourire") => setMina({ t, e });
  const G = useGalerie(); const dest = useMemo(() => { const L = dq.data || []; return [...L, ...habillerDemos(G).filter((d) => !L.some((x) => x.slug === d.slug))]; }, [dq.data, G]);
  const { proches, pret } = useProches(); const ici = dest.find((s) => s.ici); const att = (aq.data?.visas || []).filter((v) => v.statut === "demande").length;
  const vue = !etape ? "partir" : etape.startsWith("chez:") ? "chez" : etape.startsWith("metier:") ? "metier" : etape; const sel = vue === "chez" ? dest.find((s) => s.slug === etape.slice(5)) : null;
  const nSceaux = pp?.sceaux?.length || 0; const [vus, setVus] = useState(() => { try { return +localStorage.getItem(VUS) || 0; } catch (_) { return 0; } }); const neufs = Math.max(0, nSceaux - vus); const [neufPass, setNeufPass] = useState(false);
  useEffect(() => { warmPack("s-crepuscule"); }, []);
  useEffect(() => { if (vue !== "passeport" || !pp) return; setNeufPass(neufs > 0); setVus(nSceaux); try { localStorage.setItem(VUS, String(nSceaux)); } catch (_) { /* rien */ } }, [vue, !!pp]); // eslint-disable-line react-hooks/exhaustive-deps
  // partir pour de vrai : la Station visitée s'ouvre à son adresse. Même site, donc on y reste connecté.
  const partir = (s) => {
    if (s.ici) return nav("/");
    if (s.demo) { setDemo(s); return; }
    if (s.adresse) { allerChez(s); return; }
    toast(`Dans la plateforme en ligne, la Station de ${s.artiste || s.nom} s'ouvre ici, à son adresse.`);
  };
  // chez un proche : la première fois, l'embarquement en entier ; ensuite, son arrivée seulement, puis sa porte
  const entrer = (s) => { const v = pp?.visas?.[s.slug]; if (dejaVenu(s.slug)) { allerChez(s, true); return; } if (actif(v)) setEmb({ s, v, porte: true }); else aller("chez:" + s.slug); };
  const recharger = () => Promise.all([pq.refetch(), dq.refetch()]);
  // ce que dit Mina, une phrase par endroit
  useEffect(() => {
    if (!pp) return; const p = (x) => (x.artiste || x.nom).split(" ")[0]; const exp = dest.find((s) => { const v = pp.visas?.[s.slug]; return actif(v) && resteMs(v) < 1728e5; });
    if (vue === "partir") dire(att ? `Bienvenue au terminal. ${att} artiste${att > 1 ? "s" : ""} attend${att > 1 ? "ent" : ""} votre réponse, dans Visiteurs.` : exp ? `Bienvenue au terminal. Votre visa pour ${exp.nom} expire dans ${mot(resteMs(pp.visas[exp.slug]))}.` : proches.some((x) => x.la) ? `Bienvenue au terminal. ${p(proches.find((x) => x.la).s)} est dans son Atelier, en ce moment.` : "Bienvenue au terminal. Choisissez une Station, je m'occupe du reste.", att ? "surprise" : "sourire");
    if (vue === "chez" && sel) { const v = pp.visas?.[sel.slug]; dire(sel.chez_toi ? "C'est chez vous, ici." : actif(v) ? (resteMs(v) < 1728e5 ? `Votre visa expire bientôt. Je peux demander à ${p(sel)} de le prolonger.` : `Votre carte d'embarquement pour ${sel.nom}. Porte ${porteDe(sel.slug)}, bon voyage !`) : v?.statut === "demande" ? `${p(sel)} n'a pas encore répondu à votre demande. Je vous préviens dès que c'est fait.` : "Sa Station est ouverte à tous. Pour entrer dans son Atelier, demandez-lui un visa.", actif(v) ? "heureuse" : "sourire"); }
    if (vue === "visiteurs") dire(att ? `${att} artiste${att > 1 ? "s" : ""} attend${att > 1 ? "ent" : ""} votre réponse. Vous relisez, vous validez.` : "Voici qui vient chez vous, et ce que chacun peut voir.", att ? "surprise" : "sourire");
    if (vue === "passeport") dire(nSceaux ? `${nSceaux} sceau${nSceaux > 1 ? "x" : ""}. Chaque voyage en ajoute un.` : "Votre premier voyage y posera un sceau.", "heureuse");
    if (vue === "metier") dire("Choisissez un service : je vous emmène chez l'artiste.");
  }, [vue, sel?.slug, !!pp, att, proches.some((x) => x.la)]); // eslint-disable-line react-hooks/exhaustive-deps

  const ferme = (t, b) => <div className="vtm vo" data-testid="voyage-terminal"><h1>Où veux-tu voyager ?</h1><Hotesse texte={t} expr="neutre" />{b}</div>;
  if (!user) return ferme("Le terminal est réservé aux créateurs. Connectez-vous à votre compte.", <button type="button" className="btn" onClick={() => openAuth("login")}>Me connecter</button>);
  if (!isAdmin) return ferme("Le terminal s'ouvre depuis votre propre Station. Ici, vous êtes en visite.", <button type="button" className="btn" onClick={() => nav("/")}>Revenir à la Station</button>);
  const P = [["partir", "Partir", <Ic k="avion" key="a" />, () => aller(null)], ["inviter", "Inviter", <Ic k="lettre" key="l" />, () => cp.maj({ inviter: true })], ["visiteurs", "Visiteurs", <Ic k="arrivee" key="r" />, () => aller("visiteurs")], ["passeport", "Passeport", <PassObj pp={pp || {}} mini key="p" />, () => aller("passeport")]];
  const ou = { chez: "partir", metier: "partir" }[vue] || vue;
  const titre = { partir: "Où veux-tu voyager ?", chez: sel?.chez_toi ? "Chez toi" : `Chez ${sel?.artiste || sel?.nom || ""}`, metier: METIERS.find((m) => "metier:" + m[0] === etape)?.[1] || "Services", visiteurs: "Qui vient chez toi ?", passeport: "Mon passeport" }[vue];
  let corps;
  if (!pp || (vue === "partir" && (dq.isLoading || !pret))) corps = pq.isError && !pp ? <><p className="muted">Le terminal ne répond pas.</p><button type="button" className="btn" onClick={recharger}>Réessayer</button></> : <p className="muted">Ouverture du terminal…</p>;
  else if (vue === "chez") corps = !sel ? <p className="muted">{dq.isLoading ? "Un instant…" : "Cette Station n'est plus au départ."}</p> : <Guichet key={sel.slug} s={sel} pp={pp} setPp={setPp} recharger={recharger} onEmbarquer={(st, v, complet) => (!complet && dejaVenu(st.slug) && !st.demo ? partir(st) : setEmb({ s: st, v, complet }))} />;
  else if (vue === "metier") corps = <Metier g={etape.slice(7)} />;
  else if (vue === "visiteurs") corps = <Arrivees ici={ici} dest={dest} dire={dire} />;
  else if (vue === "passeport") corps = <Passeport pp={pp} noms={Object.fromEntries(dest.map((s) => [s.slug, s.nom]))} neuf={neufPass} onPerso={() => setPerso(true)} />;
  else corps = <>
    {proches.length > 0 ? <section className="vo-pro"><h2>Tes proches</h2><div className="vo-p">{proches.map((x) => <div key={x.s.slug}><PorteDe x={x} onClick={() => entrer(x.s)} data-testid={`vg-${x.s.slug}`} />
      <p><button type="button" onClick={() => ouvrirDiscussion({ fil: null, v: x.s.slug })}><IoChatbubbleOutline size={19} aria-hidden="true" />Écrire{x.neufs > 0 && <i className="cp-n">{x.neufs}</i>}</button><button type="button" onClick={() => aller("chez:" + x.s.slug)} data-testid={`vg-visa-${x.s.slug}`}><Ic k="tampon" />Mon visa</button></p></div>)}</div></section>
      : pret && <button type="button" className="vo-inv" onClick={() => cp.maj({ inviter: true })} data-testid="vg-inviter-grand"><b>Fais venir quelqu'un</b><small>Avec ou sans Station. Un lien suffit</small></button>}
    <Departs dest={dest} pp={pp} sans={proches.map((x) => x.s.slug)} onChoisir={(s) => aller("chez:" + s.slug)} />
    <Services aller={aller} proposer={() => { const d = { g: "comptes", etape: "services" }; if (dansAtelier) window.dispatchEvent(new CustomEvent("nx-etape", { detail: d })); else { try { sessionStorage.setItem("nx-at-etape", "comptes/services"); } catch (_) { /* rien */ } nav("/atelier"); } }} /></>;

  const toucher = (e) => { const b = e.target.closest("button,label.ci-imp"); if (!b || b.disabled || b.matches(".pa,.vd button,.zone,.matieres button")) return; try { sfx(b.matches(".pn,.dl,.affiche,.og,.pte") ? "nav" : b.matches(".ghost,.retour,.lien-btn") ? "back" : "select"); } catch (_) { /* rien */ } };
  return (
    <div className={"vtm vo" + (dansAtelier ? " dedans" : "")} data-testid="voyage-terminal" onClickCapture={toucher}>
      <HoloDefs />
      {!dansAtelier && ["chez", "metier"].includes(vue) && <button type="button" className="btn ghost sm retour" onClick={() => aller(null)}>← Les départs</button>}
      <h1>{titre}</h1>
      <nav className="panneaux" aria-label="Le Voyage">{P.map(([k, t, i, f]) => <button type="button" key={k} className={`pn${ou === k ? " on" : ""}`} aria-current={ou === k ? "page" : undefined} onClick={f} data-testid={`vo-${k}`}>{i}<span>{t}</span>{k === "visiteurs" && att > 0 && <b className="pastille">{att}</b>}{k === "passeport" && neufs > 0 && <b className="pastille">{neufs}</b>}</button>)}</nav>
      <Hotesse texte={mina.t} expr={mina.e} />
      <div className="vue" key={etape || "partir"}>{corps}</div>
      {perso && pp && <Personnaliser pp={pp} onMaj={(patch) => setPp((x) => ({ ...x, ...patch }))} onFermer={() => setPerso(false)} />}
      {demo && !retour && <StationDemo s={demo} onRentrer={() => setRetour(true)} />}
      {retour && <Embarquement s={{ slug: ici?.slug || "ici", nom: ici?.nom || "Ta Station", artiste: "Retour chez toi", couleurs: ici?.couleurs, arrivee: ici?.arrivee || "futuriste" }} visa={null} pp={pp} porte="A01" etape0={3} onFin={() => { setRetour(false); setDemo(null); aller(null); }} />}
      {emb && <Embarquement s={emb.s} visa={emb.v} pp={pp} porte={porteDe(emb.s.slug)} complet={emb.complet} tenir={!emb.s.ici && !emb.s.demo && !!emb.s.adresse} onFin={() => { const e = emb; if (!e.s.ici && !e.s.demo && e.s.adresse) { ouvrir(e.s, e.porte); return; } setEmb(null); partir(e.s); }} />}
    </div>
  );
}
