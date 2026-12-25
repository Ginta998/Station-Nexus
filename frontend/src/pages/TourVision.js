import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAtelier } from "@/lib/atelier";
import { BOUSSOLE, MISSION_STATION } from "@/data/vision";
import VisionView from "@/components/atelier/VisionView";
import { md, titreDe, DocNexus, BoutonPDF, Sommaire, PlancheDA } from "@/components/tour/DocNexus";
import data from "@/data/changelog.json";
import MarqueDA, { DepotDA } from "@/components/tour/MarqueDA";
import Chronologie from "@/components/tour/Chronologie";

/* Tour › Vision : le cap de Station Nexus, au même endroit que tout le reste (réservé à l'admin).
   Trois volets : la Boussole et ce qu'on a découvert ; les pistes (l'ancienne page Vision de l'Atelier) ;
   la bibliothèque des documents du projet (lus sur le serveur, jamais dans le site public), modifiables ici. */

// Ce qu'on a découvert en construisant (décembre 2026) : à relire avec la Boussole avant chaque chantier
const DECOUVERTES = [
  ["Le Black Gate est un miroir", "Une œuvre sans auteur, faite de toutes les autres : c'est l'Œuvre Grise du récit, et c'est ce que l'IA générative produit. Notre promesse (une œuvre garde son nom) devient le cœur du récit et de la plateforme à la fois.", "Écrire la règle sur l'IA (voir le document « L'IA et Station Nexus »)."],
  ["La vie d'une Station la protège", "Plus une Station est visitée, soutenue, commentée, moins le Black Gate a de prise. Le jeu récompense exactement ce qui fait vivre un artiste.", "Brancher l'emprise sur les vrais chiffres : abonnés, ventes, retours."],
  ["La double une, comme Steam", "En tête du Marketplace : d'abord les événements du Nexus (festivals, promotions), puis les artistes. Un festival donne une raison de venir à une date précise.", "Préparer un premier festival des Stations avec les artistes de Tengoku Dōjō."],
  ["Le tri avant la vitrine", "Le Next Fest de Steam a été annulé, noyé par l'afflux. N'importe qui peut avoir une Station, mais la une, les festivals et la file de Mina se méritent.", "Une case « déclaration » à la publication, et un tri humain avant la mise en avant."],
  ["Chaque personne vit son histoire", "Choix de quêtes, débats cédés ou tenus, tutoiement, créations : l'Équipe s'en souvient. Deux artistes n'entendent pas la même chose.", "Le voyage : Mina et Rei reconnaissent un artiste dans la Station d'un autre."],
  ["Le voyage entre les Stations", "Un spatioport, des visas (voir un Atelier), des cartes de résident avec une durée et un niveau d'accès. Les artistes se rendent visite, et le public suit.", "Prochain chantier : l'artefact Voyage."],
];
const FAMILLES = [["vision", "La vision"], ["recit", "Le récit"], ["outils", "Les outils"], ["essais", "Les essais"]];

// la Boussole, en document (pour le PDF)
function BoussoleDoc({ num = 0 }) {
  const B = BOUSSOLE;
  return (
    <DocNexus titre="La Boussole" date="à relire avant chaque chantier" famille="boussole" num={num} version={data.version}>
      <p>Station Nexus est une marketplace où chaque créateur possède sa propre Station. Une Station n'est pas une simple page de profil, ni un Linktree plus joli : c'est un espace entièrement dédié à son univers.</p>
      <blockquote>{B.phrase}</blockquote>
      <h2>Les piliers</h2>
      <ul>{B.piliers.map(([t, x]) => <li key={t}><b>{t}.</b> {x}</li>)}</ul>
      <h2>Le test</h2><p>{B.test}</p>
      <h2>Ce qu'on ne fait pas</h2><ul>{B.pas.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2>Ce qu'on a découvert en construisant</h2>
      {DECOUVERTES.map(([t, x, s]) => <div key={t}><h4>{t}</h4><p>{x}</p><p><b>→</b> {s}</p></div>)}
      <h2>La niche et le verrou</h2><p><b>La niche.</b> {B.niche}</p><p><b>Le verrou.</b> {B.verrou}</p>
    </DocNexus>
  );
}

function Boussole() {
  const B = BOUSSOLE;
  return (
    <>
      <header className="tvi-hero">
        <small>// LA BOUSSOLE · À RELIRE AVANT CHAQUE CHANTIER</small>
        <h2>{B.titre}</h2>
        <p className="tvi-phrase">Station Nexus est une marketplace où chaque créateur possède sa propre Station. Une Station n'est pas une simple page de profil, ni un Linktree plus joli : c'est un espace entièrement dédié à son univers.</p>
        <p>{B.phrase}</p>
        <div className="tvi-piliers">{B.piliers.map(([t, x]) => <div key={t}><b>{t}</b><span>{x}</span></div>)}</div>
        <div className="tvi-test"><b>Le test</b> {B.test}</div>
        <div className="tvi-pas">{B.pas.map((x) => <span key={x}>✕ {x}</span>)}</div>
      </header>
      <section className="tvi-mission" data-testid="vision-mission">
        <small>// LA MISSION · CE QUE CHAQUE FILLE DE L'ÉQUIPE SAIT DIRE</small>
        <h3>{MISSION_STATION.titre}</h3>
        <p className="tvi-phrase">{MISSION_STATION.phrase}</p>
        <div className="tvi-piliers">{MISSION_STATION.points.map(([t, x]) => <div key={t}><b>{t}</b><span>{x}</span></div>)}</div>
        <div className="tvi-test"><b>Nexus OS</b> {MISSION_STATION.nexusOS.replace(/^Nexus OS, /, "")}</div>
      </section>
      <h3 className="tc-h">Ce qu'on a découvert en construisant</h3>
      <div className="tvi-dec">
        {DECOUVERTES.map(([t, x, s], n) => (
          <article key={t}><span className="tvi-n mono">{String(n + 1).padStart(2, "0")}</span><b>{t}</b><p>{x}</p><p className="tvi-s">→ {s}</p></article>
        ))}
      </div>
      <h3 className="tc-h">La niche et le verrou</h3>
      <div className="tvi-2"><div className="tc-card"><p><b>La niche.</b> {B.niche}</p></div><div className="tc-card"><p><b>Le verrou.</b> {B.verrou}</p></div></div>
      <div className="tvi-acts"><BoutonPDF nom="Station Nexus — La Boussole" rendre={() => <BoussoleDoc />} testid="tvi-boussole-pdf" /></div>
    </>
  );
}

function Documents() {
  const { data: docs = [], refetch, isLoading, isError } = useQuery({ queryKey: ["vision-docs"], queryFn: () => api.get("/admin/vision/docs").then((r) => r.data) });
  const [cur, setCur] = useState("backlog"); const [q, setQ] = useState(""); const [edit, setEdit] = useState(null);
  const doc = docs.find((d) => d.id === cur) || docs[0];
  const html = useMemo(() => (doc ? md(doc.texte, { sansTitre: true }) : ""), [doc]);
  const numDe = (d) => docs.findIndex((x) => x.id === d.id) + 1;
  const page = (d) => { const t = titreDe(d.texte, d.titre); return <DocNexus key={d.id} titre={t.titre} date={t.date} famille={d.famille} num={numDe(d)} html={md(d.texte, { sansTitre: true })} avant={d.id === "direction-visuelle" ? <><MarqueDA impression /><PlancheDA /></> : null} />; };
  const vus = q.trim() ? docs.filter((d) => (d.titre + " " + d.texte).toLowerCase().includes(q.trim().toLowerCase())) : docs;
  const enregistrer = async () => { try { await api.put(`/admin/vision/docs/${doc.id}`, { texte: edit }); toast.success("Document enregistré"); setEdit(null); refetch(); } catch (e) { toast.error(e?.response?.data?.detail || "Enregistrement impossible"); } };
  const revenir = async () => { try { await api.delete(`/admin/vision/docs/${doc.id}`); toast.success("Retour au texte d'origine"); refetch(); } catch (_) { toast.error("Impossible"); } };
  if (isLoading) return <p className="tvi-vide">Chargement des documents…</p>;
  if (isError || !docs.length) return <p className="tvi-vide">Les documents n'ont pas pu être lus. Ils vivent sur le serveur (backend/docs_vision), jamais dans le site public.</p>;
  return (
    <div className="tvi-lib" data-testid="tvi-lib">
      <aside>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher dans les documents" aria-label="Chercher dans les documents" />
        {FAMILLES.map(([f, n]) => { const L = vus.filter((d) => d.famille === f); return L.length ? (
          <div key={f}><small className="mono">{n.toUpperCase()}</small>
            {L.map((d) => <button key={d.id} className={d.id === doc?.id ? "on" : ""} onClick={() => { setCur(d.id); setEdit(null); }} data-testid={`tvi-doc-${d.id}`}>{d.titre}{d.modifie && <i title="Retouché dans la tour">●</i>}</button>)}
          </div>) : null; })}
        <p className="tvi-note">{docs.length} documents, copiés du projet. Une retouche faite ici passe devant le texte d'origine.</p>
        <BoutonPDF nom="Station Nexus — le dossier" label="Tout le dossier en PDF" rendre={() => <><Sommaire items={docs.map((d) => ({ id: d.id, titre: titreDe(d.texte, d.titre).titre, famille: d.famille }))} />{docs.map(page)}</>} testid="tvi-dossier-pdf" />
      </aside>
      <article className="tvi-doc">
        <div className="tvi-acts">
          {edit === null ? <button className="tc-btn" onClick={() => setEdit(doc.texte)} data-testid="tvi-modifier">Modifier</button>
            : <><button className="tc-btn pri" onClick={enregistrer} data-testid="tvi-enregistrer">Enregistrer</button><button className="tc-btn" onClick={() => setEdit(null)}>Annuler</button></>}
          {doc.modifie && edit === null && <button className="tc-btn" onClick={revenir}>Revenir au texte d'origine</button>}
          {edit === null && <BoutonPDF nom={"Station Nexus — " + titreDe(doc.texte, doc.titre).titre} rendre={() => page(doc)} testid="tvi-pdf" />}
        </div>
        {edit === null ? (() => { const t = titreDe(doc.texte, doc.titre); return <DocNexus titre={t.titre} date={t.date} famille={doc.famille} num={numDe(doc)} html={html} avant={doc.id === "direction-visuelle" ? <><MarqueDA /><PlancheDA /></> : null} />; })()
          : <textarea className="tvi-ed" value={edit} onChange={(e) => setEdit(e.target.value)} spellCheck aria-label="Texte du document (Markdown)" />}
      </article>
    </div>
  );
}

// Tour › Projet › Direction artistique : la marque et les planches, en grand, et le PDF
export function DirectionArtistique() {
  return (
    <div className="tvi-da" data-testid="tour-da">
      <div className="tvi-acts"><BoutonPDF nom="Station Nexus — direction artistique" rendre={() => <><MarqueDA impression /><PlancheDA /></>} testid="tvi-da-pdf" /></div>
      <DocNexus titre="Direction artistique" date="10 décembre 2026" famille="vision" num={7} avant={<div className="dn-corps"><DepotDA /><MarqueDA /><PlancheDA /></div>} />
    </div>
  );
}

function Pistes() {
  const at = useAtelier(); const nav = useNavigate();
  // une piste s'ouvre dans l'éditeur de l'Atelier
  const open = (id) => { try { sessionStorage.setItem("nx-at-edit", id); } catch (_) { /* rien */ } nav("/atelier"); };
  if (!at?.items) return <p className="tvi-vide">Chargement des pistes…</p>;
  return <div className="tvi-pistes"><VisionView at={at} open={open} /></div>;
}

// ce qu'on nous dit à travers l'Équipe : les piques qui visent le site (« ton site rame »), anonymes, comptées (backend/retours_equipe.py)
function Retours() {
  const { data = [], isLoading } = useQuery({ queryKey: ["eq-retours"], queryFn: () => api.get("/admin/equipe/retours").then((r) => r.data) });
  if (isLoading) return <p className="tvi-vide">Chargement…</p>;
  return (
    <div className="tvi-ret" data-testid="tvi-ret">
      <p className="tvi-note">Quand quelqu'un répond une pique qui vise le site (« c'est peut-être ton site qui est mal optimisé »), elle remonte ici, anonyme. Soixante jours.</p>
      {!data.length ? <p className="tvi-vide">Personne ne s'est plaint du site à l'Équipe. Pour l'instant.</p>
        : <ul>{data.map((x) => <li key={x.k}><b>{x.n}</b><span>{x.texte}</span><small className="mono">{x.semaine} cette semaine</small></li>)}</ul>}
    </div>
  );
}

const VOLETS = [["boussole", "La Boussole"], ["chrono", "La Chronologie"], ["pistes", "Les pistes"], ["docs", "Les documents"], ["retours", "Ce qu'on nous dit"]];
export default function TourVision() {
  const [v, setV] = useState(() => { try { const x = localStorage.getItem("nx-tvi-volet"); return VOLETS.some(([k]) => k === x) ? x : "boussole"; } catch (_) { return "boussole"; } });
  const pick = (k) => { setV(k); try { localStorage.setItem("nx-tvi-volet", k); } catch (_) { /* rien */ } };
  return (
    <div className="tvi" data-testid="tour-vision">
      <nav className="tvi-vol nx-seg" role="tablist">{VOLETS.map(([k, n], i) => <button key={k} role="tab" aria-selected={v === k} className={v === k ? "on" : ""} onClick={() => pick(k)} data-testid={`tvi-${k}`}><i>{String(i + 1).padStart(2, "0")}</i>{n}</button>)}</nav>
      {v === "boussole" && <Boussole />}
      {v === "chrono" && <Chronologie />}
      {v === "pistes" && <Pistes />}
      {v === "docs" && <Documents />}
      {v === "retours" && <Retours />}
    </div>
  );
}
