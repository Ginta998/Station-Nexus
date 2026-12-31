import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { listCreations } from "@/lib/api";
import { INCURSIONS } from "@/data/equipe/incursions";
import { EVENTS } from "@/data/equipe/events";
import { EVENTS_RATURE } from "@/data/equipe/events_rature";
import { EVENTS_CALENDRIER } from "@/data/equipe/calendrier";
import { EQUIPE, faceUrl } from "@/data/equipe";
import { mem, memSave, questProposer } from "@/components/equipe/memoire";
import { QUETES_ARTEFACTS } from "@/data/equipe/quetes_artefacts";
import { QUETES_TEMP } from "@/data/equipe/quetes_temp";
import { tempOuverte, tempReste, tempRevient } from "@/lib/tempQuetes";
import CHANGELOG from "@/data/changelog.json";

// Tour › Nouveautés : une ligne par nouveauté, triable, et un bouton « Essayer » qui mène exactement à elle.
// Pendant l'essai, un bouton « Revenir aux Nouveautés » ramène ici sans rejouer l'entrée de la tour (RetourEssai).
// Les essais ne comptent pas dans la progression.
const ss = (o) => { try { Object.entries(o).forEach(([k, v]) => (v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v))); } catch (_) { /* rien */ } };
const CATS = [["tout", "Tout"], ["lecture", "Lecture"], ["voyage", "Voyage"], ["station", "Station"], ["equipe", "Équipe et quêtes"], ["atelier", "Atelier"], ["tour", "Tour"]];

export default function TourNouveautes({ go }) {
  const nav = useNavigate(); const { setSpectator } = useApp();
  const { data: oeuvres = [] } = useQuery({ queryKey: ["creations", "all"], queryFn: () => listCreations() });
  const [cat, setCat] = useState("tout"); const [q, setQ] = useState(""); const [plus, setPlus] = useState(8); const [ouvert, setOuvert] = useState(null);
  const derniere = CHANGELOG.patches?.[0]?.v;
  // vu : Sayuri ne le propose plus à l'accueil (jusqu'à la prochaine version)
  useEffect(() => { try { localStorage.setItem("nx-tour-vu", CHANGELOG.version); } catch (_) { /* rien */ } }, []);
  // chaque essai pose le bouton de retour, puis emmène pile au bon endroit
  const essai = (nom, fn) => () => { ss({ "nx-essai": nom }); setSpectator?.(false); fn(); };
  const vivre = (id, { vite = false, visiteur = false, ines = false } = {}) => {
    ss({ "nx-essai": "Incursion", "nx-inc-force": id, "nx-inc-test": "1", "nx-inc-vite": vite ? "1" : null, "nx-inc-ouvrir": ines ? "1" : null });
    const m = mem(); if (m.inc) delete m.inc[id]; if (m.incB) m.incB = null; m.incS = 0; memSave(m);
    setSpectator?.(visiteur); nav("/");
    if (visiteur) toast("Vue visiteur : la Station est normale, rien ne se décolore. Reviens en mode artiste depuis le menu.");
  };
  const absence = () => { ss({ "nx-essai": "Absence", "nx-inc-absence": "1", "nx-inc-test": "1", "nx-inc-force": null }); const m = mem(); m.incJ = null; m.incS = 0; memSave(m); setSpectator?.(false); nav("/"); };
  const jouer = (e) => {
    ss({ "nx-essai": e.titre, "nx-ev-force": e.id }); setSpectator?.(!!e.visiteur);
    if (e.host === "rei") { ss({ "nx-ouvrir-rei": "1" }); nav("/atelier"); }
    else if (e.host === "sayuri" && (e.where || []).includes("tour")) go?.("vue");
    else { nav("/"); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-parler", { detail: e.host })), 1800); }
  };
  const quete = (id) => { const host = [...QUETES_ARTEFACTS, ...QUETES_TEMP].find((x) => x.id === id)?.steps[0].who; questProposer(id); ss({ "nx-essai": "Quête" }); setSpectator?.(false); if (host === "rei") { ss({ "nx-ouvrir-rei": "1" }); nav("/atelier"); } else { nav("/"); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-parler", { detail: host || "mina" })), 1800); } };
  const remiseQ = () => { const m = mem(); QUETES_ARTEFACTS.forEach((x) => { if (m.q) delete m.q[x.id]; if (m.qp) delete m.qp[x.id]; }); delete m.art; memSave(m); toast.success("Quêtes d'artefacts remises à zéro"); };
  const remise = () => { const m = mem(); ["inc", "incJ", "incG", "incS", "incB", "incN"].forEach((k) => delete m[k]); memSave(m); ss({ "nx-inc-force": null, "nx-inc-test": null, "nx-inc-vite": null, "nx-inc-absence": null, "nx-inc-ouvrir": null }); toast.success("Incursions remises à zéro"); };
  // la lecture des planches : on ouvre directement une œuvre qui en a (sinon, on dit comment en ajouter)
  const planches = () => {
    const o = oeuvres.find((x) => (x.chapters || []).some((c) => (c.pages || 0) > 0 || (c.planches || []).length));
    if (!o) { toast("Aucune œuvre n'a encore de planches. Dans l'éditeur d'une œuvre, ouvre un chapitre et ajoute un PDF, un CBZ ou des images.", { duration: 7000 }); return; }
    const i = Math.max(0, (o.chapters || []).findIndex((c) => (c.pages || 0) > 0 || (c.planches || []).length));
    ss({ "nx-essai": "Lecture des planches" }); setSpectator?.(false); nav(`/oeuvre/${o.id}`, { state: { lire: i } });
  };
  const versVoyage = (vue) => essai("Le Voyage", () => { if (vue) ss({ "nx-voyage-vue": vue }); nav("/voyage"); });

  const atelier = (nom, vue, apres) => essai(nom, () => { ss({ "nx-at-view": vue, "nx-at-essai": vue }); nav("/atelier"); if (apres) setTimeout(apres, 1800); });
  const E = [
    { id: "manga", v: "1.24.0", cat: "atelier", t: "Le Carnet se lit aussi comme un manga", d: "Dans la création d'un carnet, étape Format : « Sens de lecture », de droite à gauche. Tes propres planches, tournées dans l'autre sens.", go: atelier("Le Carnet", "carnet") },
    { id: "tiroirs", v: "1.24.0", cat: "atelier", t: "Manuscrit : les choix en tiroir", d: "Papier, couleurs, polices : une ligne par réglage, qui s'ouvre sur ses choix. Plus besoin de faire défiler des grilles.", go: atelier("Le Manuscrit", "manuscrit") },
    { id: "hors-ligne", v: "1.24.0", cat: "station", t: "Écrire sans connexion", d: "Ce que tu écris sans réseau est gardé sur ton appareil, puis envoyé tout seul quand la connexion revient.", go: () => toast("Coupe le réseau de ton téléphone, écris dans un artefact, puis rallume : tout part au retour de la connexion.", { duration: 7000 }) },
    { id: "permission", v: "1.24.0", cat: "equipe", t: "Les questions personnelles, avec ta permission", d: "Avant une question sur toi, elles demandent si tu veux bien. « Pas maintenant » ne change rien à votre lien.", go: essai("Les questions de l'Équipe", () => { ss({ "nx-eq-connaitre": "1" }); nav("/"); setTimeout(() => window.dispatchEvent(new Event("nx-eq-ouvrir")), 1800); }) },
    { id: "tour-a-part", v: "1.24.0", cat: "tour", t: "La tour, un lieu à part", d: "Plus rien du thème de ta Station ici : bulles, pastilles et carte prennent les couleurs de la tour.", go: () => go?.("carte") },
    { id: "ceremonie", v: "1.23.0", cat: "equipe", t: "Quête accomplie", d: "La cérémonie de fin de quête, façon FF14, avec la récompense et où la retrouver.", go: () => window.dispatchEvent(new CustomEvent("nx-quest-banner", { detail: { sorte: "fin", titre: "Le café trop sucré", recompense: { type: "album", id: "chill-cat" }, souvenir: "Une tasse, quatre sucres" } })) },
    { id: "mes-rec", v: "1.23.0", cat: "equipe", t: "Mes récompenses, dans le journal", d: "Ce que tu as gagné et où le retrouver.", go: essai("Journal des quêtes", () => window.dispatchEvent(new CustomEvent("nx-journal", { detail: { voir: "recompenses" } }))) },
    { id: "elise", v: "1.23.0", cat: "atelier", t: "L'atelier d'Élise, dans le Nexus Shop", d: "Chaque artefact : accroche, description, image, prix, masqué ou non. Et Élise les essaie tous et te rend un rapport.", go: essai("Nexus Shop", () => { ss({ "nx-shop-vue": "gerer" }); nav("/shop"); }) },
    { id: "voyage-gout", v: "1.7.6", cat: "voyage", t: "Le goût du voyage", d: "Les départs en affiches : destination du jour, Stations suivies, « Je me laisse surprendre », visite libre sans visa.", go: versVoyage("voyager") },
    { id: "affiche", v: "1.7.6", cat: "voyage", t: "Ton affiche et tes Stations amies", d: "Ta bannière, ton accroche et trois Stations amies, dans Voyage › Arrivées.", go: versVoyage("arrivees"), plus: "Bouton « Ton affiche »." },
    { id: "amies", v: "1.7.6", cat: "station", t: "Les Stations amies, en bas de l'accueil", d: "Le chemin de tes lecteurs vers les Stations que tu recommandes.", go: essai("Stations amies", () => { ss({ "nx-defile": "stations-amies" }); nav("/"); }) },
    { id: "adresse", v: "1.7.6", cat: "station", t: "Une adresse par Station", d: "stationexus.store/ada, comme les pages des studios sur Steam. Ta Station répond aussi à /brichel.", go: () => { window.location.assign("/brichel"); } },
    { id: "voyage", v: "1.7.5", cat: "voyage", t: "Le terminal du Voyage", d: "Dans ton menu, toi seul : départs, guichet, embarquement, passeport, arrivées. Mina au terminal.", go: versVoyage("accueil") },
    { id: "journal-q", v: "1.7.6", cat: "equipe", t: "Le journal des quêtes, refait", d: "Au premier plan, avec les visages de l'Équipe et tes liens avec chacune.", go: essai("Journal des quêtes", () => window.dispatchEvent(new Event("nx-journal"))) },
    { id: "planches", v: "1.7.4", cat: "lecture", t: "Lire un manga comme un livre", d: "PDF, CBZ ou images par chapitre ; sens manga, BD ou webtoon ; double page, zoom, reprise.", go: planches },
    { id: "pesee", v: "1.7.3", cat: "tour", t: "La pesée de la Station", d: "Ce que ta Station pèse vraiment, ligne par ligne, et les formules de stockage.", go: () => go?.("donnees") },
    { id: "carnet", v: "", cat: "atelier", t: "Le Carnet : le poids du papier", d: "Le réglage « Grammage », dans la fenêtre de création d'un carnet.", go: essai("Le Carnet", () => { ss({ "nx-at-view": "carnet", "nx-at-essai": "carnet" }); nav("/atelier"); setTimeout(() => toast("Crée un carnet : le grammage est dans la fenêtre de création.", { duration: 6000 }), 5000); }) },
    { id: "incursions", v: "", cat: "equipe", t: "Les incursions des Effaceurs", d: "L'Effaceur arrive dans ta Station ; lance une musique d'abord, elle se retourne.", liste: "incursions" },
    { id: "quetes-art", v: "", cat: "equipe", t: "Les quêtes d'artefacts d'Élise", d: "Forger un artefact, puis apprendre à s'en servir.", liste: "quetes" },
    { id: "quetes-temp", v: "", cat: "equipe", t: "Les quêtes temporaires et les missions du public", d: "Quelques jours, puis elles partent ; les missions sont chez Mina, côté visiteur.", liste: "temp" },
    { id: "fetes", v: "", cat: "equipe", t: "Les fêtes, les anniversaires et les saisons", d: "Une scène une fois par an, et les décors de saison.", liste: "fetes" },
    { id: "blackgate", v: "", cat: "equipe", t: "Les Effaceurs du Black Gate : passages et questions", d: "L'Équipe réagit selon son passé.", liste: "rature" },
    { id: "punk", v: "", cat: "equipe", t: "Punk et Sayuri : ce que disent les bips", d: "Punk ne dit que « bip », Sayuri traduit.", liste: "punk" },
    { id: "dev", v: "", cat: "tour", t: "La page Dev", d: "Rei explique la Station : notes de version, backlog, carte.", go: () => go?.("dev") },
  ];
  const t = q.trim().toLowerCase();
  const L = E.filter((x) => (cat === "tout" || x.cat === cat) && (!t || (x.t + " " + x.d).toLowerCase().includes(t)));
  const nouvelles = L.filter((x) => x.v === derniere), autres = L.filter((x) => x.v !== derniere);
  const Ev = ({ e }) => <div className="tn2-mini"><span><b>{e.titre}</b><small>{e.visiteur ? "PUBLIC" : "ARTISTE"} · {EQUIPE[e.host]?.nom.split(" ")[0]}</small></span><button type="button" className="tc-btn" onClick={() => jouer(e)}>Jouer</button></div>;
  const listes = useMemo(() => ({
    incursions: <>{INCURSIONS.map((x) => (
      <div key={x.id} className="tn2-mini"><img src={faceUrl(x.ennemi)} alt="" className="tn2-face" /><span><b>{EQUIPE[x.ennemi]?.nom}</b><small>Vient {x.horaire}</small></span>
        <span className="tn2-acts"><button type="button" className="tc-btn pri" onClick={() => vivre(x.id)}>Vivre</button><button type="button" className="tc-btn" onClick={() => vivre(x.id, { vite: true })}>Accéléré</button><button type="button" className="tc-btn" onClick={() => vivre(x.id, { ines: true })}>Chez Inès</button><button type="button" className="tc-btn" onClick={() => vivre(x.id, { visiteur: true })}>Visiteur</button></span></div>))}
      <div className="tn2-acts"><button type="button" className="tc-btn" onClick={absence}>Simuler dix jours d'absence</button><button type="button" className="tc-btn" onClick={remise}>Remettre à zéro</button></div></>,
    quetes: <>{QUETES_ARTEFACTS.map((x) => <div key={x.id} className="tn2-mini"><span><b>{x.titre}</b><small>{x.type === "artefact" ? "FORGE" : "APPRENDRE"} · {x.steps.length} ÉTAPES</small></span><button type="button" className="tc-btn" onClick={() => quete(x.id)}>Lancer</button></div>)}
      <div className="tn2-acts"><button type="button" className="tc-btn" onClick={remiseQ}>Remettre ces quêtes à zéro</button></div></>,
    temp: <>{QUETES_TEMP.map((x) => { const o = tempOuverte(x.temp); return <div key={x.id} className="tn2-mini"><span><b>{x.titre}</b><small>{o ? `OUVERTE ENCORE ${tempReste(x.temp) + 1} J` : `REVIENT DANS ${tempRevient(x.temp)} J`}</small></span><button type="button" className="tc-btn" onClick={() => quete(x.id)}>Lancer</button></div>; })}
      <div className="tn2-mini"><span><b>Les missions du public</b><small>VISITEUR · CHEZ MINA</small></span><button type="button" className="tc-btn" onClick={() => { ss({ "nx-essai": "Missions du public" }); setSpectator?.(true); nav("/"); setTimeout(() => window.dispatchEvent(new Event("nx-eq-ouvrir")), 1800); }}>Voir</button></div></>,
    fetes: <>{EVENTS_CALENDRIER.map((e) => <Ev key={e.id} e={e} />)}
      <div className="tn2-acts">{[["neige", "Noël"], ["nouvel_an", "Nouvel an"], ["halloween", "Halloween"], ["petales", "Pétales"], ["aucune", "Sans décor"]].map(([k, l]) => <button type="button" key={k} className="tc-btn" onClick={() => { ss({ "nx-essai": "Saison", "nx-saison": k }); window.dispatchEvent(new Event("nx-saison")); setSpectator?.(false); nav("/"); }}>{l}</button>)}</div></>,
    rature: <>{EVENTS_RATURE.map((e) => <Ev key={e.id} e={e} />)}</>,
    punk: <>{EVENTS.filter((e) => e.id.startsWith("punk_")).map((e) => <Ev key={e.id} e={e} />)}</>,
  }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const Ligne = ({ x }) => (
    <article className={`tn2-l${ouvert === x.id ? " ouvert" : ""}`} data-testid={`tn-${x.id}`}>
      <div className="tn2-h">
        <span className="tn2-v">{x.v ? `v${x.v}` : "—"}</span>
        <span className="tn2-t"><b>{x.t}</b><small>{x.d}{x.plus ? " " + x.plus : ""}</small></span>
        {x.go ? <button type="button" className="tc-btn pri" onClick={x.go} data-testid={`tn-essayer-${x.id}`}>Essayer</button>
          : <button type="button" className="tc-btn" aria-expanded={ouvert === x.id} onClick={() => setOuvert(ouvert === x.id ? null : x.id)} data-testid={`tn-voir-${x.id}`}>{ouvert === x.id ? "Replier" : "Voir les essais"}</button>}
      </div>
      {ouvert === x.id && x.liste && <div className="tn2-liste">{listes[x.liste]}</div>}
    </article>
  );
  return (
    <div className="tn tn2" data-testid="tour-nouveautes">
      <header className="tn2-top">
        <div><small>// NOUVEAUTÉS · VERSION {CHANGELOG.version}</small><h2>Les nouveautés</h2></div>
        <div className="tn2-filtres"><input className="tn2-in" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une nouveauté" aria-label="Chercher une nouveauté" />
          <select className="tn2-in" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Sujet">{CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
      </header>
      {(() => { const N = (CHANGELOG.patches?.[0]?.groups?.Nouveau || []).filter((x) => !t || x.toLowerCase().includes(t)); return cat === "tout" && N.length > 0 && <section className="tn2-neuf"><h3 className="tn2-sec">Ce qui vient de changer</h3><ul>{N.slice(0, plus).map((x) => <li key={x}>{x}</li>)}</ul>{N.length > plus && <button type="button" className="tc-btn" onClick={() => setPlus(plus + 20)} data-testid="tn-plus">Voir la suite</button>}</section>; })()}
      {nouvelles.length > 0 && <><h3 className="tn2-sec">Dans la version {derniere}</h3>{nouvelles.map((x) => <Ligne key={x.id} x={x} />)}</>}
      {autres.length > 0 && <><h3 className="tn2-sec">À essayer d'un geste</h3>{autres.map((x) => <Ligne key={x.id} x={x} />)}</>}
      {!L.length && <p className="tn-lead">Aucune nouveauté ne répond à cette recherche.</p>}
      <p className="tn2-pied">Pendant un essai, le bouton « Revenir aux Nouveautés » te ramène ici directement. Les notes complètes sont dans l'onglet <button type="button" className="tn2-lien" onClick={() => go?.("dev")}>Dev</button>.</p>
    </div>
  );
}
