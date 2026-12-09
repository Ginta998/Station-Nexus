import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAtelier } from "@/lib/atelier";
import { BOUSSOLE } from "@/data/vision";
import VisionView from "@/components/atelier/VisionView";

/* Tour › Vision : le cap de Station Nexus, au même endroit que tout le reste (réservé à l'admin).
   Trois volets : la Boussole et ce qu'on a découvert ; les pistes (l'ancienne page Vision de l'Atelier) ;
   la bibliothèque des documents du projet (lus sur le serveur, jamais dans le site public), modifiables ici. */

// Ce qu'on a découvert en construisant (décembre 2026) : à relire avec la Boussole avant chaque chantier
const DECOUVERTES = [
  ["Le Black Gate est un miroir", "Une œuvre sans auteur, faite de toutes les autres : c'est l'Œuvre Grise du récit, et c'est ce que l'IA générative produit. Notre promesse (une œuvre garde son nom) devient le cœur du récit et de la plateforme à la fois.", "Écrire la règle sur l'IA (voir le document « L'IA et Station Nexus »)."],
  ["La vie d'une Station la protège", "Plus une Station est visitée, soutenue, commentée, moins le Black Gate a de prise. Le jeu récompense exactement ce qui fait vivre un artiste.", "Brancher l'emprise sur les vrais chiffres : abonnés, ventes, retours."],
  ["La double une, comme Steam", "En tête du Marketplace : d'abord les événements du Nexus (festivals, promotions), puis les artistes. Un festival donne une raison de venir à une date précise.", "Préparer un premier festival des Stations avec les artistes de Tengoku Dōjō."],
  ["Le tri avant la vitrine", "Le Next Fest de Steam a été annulé, noyé par l'afflux. N'importe qui peut avoir une Station, mais la une, les festivals et la file de Mina se méritent.", "Une case « déclaration » à la publication, et un tri humain avant la mise en avant."],
  ["Chaque personne vit son histoire", "Choix de quêtes, débats cédés ou tenus, tutoiement, créations : l'Équipe s'en souvient. Deux artistes n'entendent pas la même chose.", "Le voyage : Inès et Rei reconnaissent un artiste dans la Station d'un autre."],
  ["Le voyage entre les Stations", "Un spatioport, des visas (voir un Atelier), des cartes de résident avec une durée et un niveau d'accès. Les artistes se rendent visite, et le public suit.", "Prochain chantier : l'artefact Voyage."],
];
const FAMILLES = [["vision", "La vision"], ["recit", "Le récit"], ["outils", "Les outils"], ["essais", "Les essais"]];

// Un petit lecteur de Markdown (titres, listes, tableaux, gras, italique, code) : le texte est échappé d'abord
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inl = (t) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[\s(«])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
function md(src) {
  const L = String(src || "").replace(/\r/g, "").split("\n"); const out = []; let i = 0;
  const cells = (l) => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.replace(/\\\|/g, "|").trim());
  while (i < L.length) {
    const l = L[i];
    if (/^```/.test(l)) { const b = []; i += 1; while (i < L.length && !/^```/.test(L[i])) { b.push(L[i]); i += 1; } i += 1; out.push(`<pre>${esc(b.join("\n"))}</pre>`); continue; }
    const h = l.match(/^(#{1,4})\s+(.*)/); if (h) { const n = Math.min(h[1].length + 1, 5); out.push(`<h${n}>${inl(h[2])}</h${n}>`); i += 1; continue; }
    if (/^\s*\|/.test(l) && i + 1 < L.length && /^\s*\|?\s*:?-{3}/.test(L[i + 1])) {
      const head = cells(l); i += 2; const rows = [];
      while (i < L.length && /^\s*\|/.test(L[i])) { rows.push(cells(L[i])); i += 1; }
      out.push(`<div class="tvi-tab"><table><thead><tr>${head.map((c) => `<th>${inl(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const ol = /^\s*\d+\./.test(l); const items = [];
      while (i < L.length && (/^\s*([-*]|\d+\.)\s+/.test(L[i]) || (/^\s{2,}\S/.test(L[i]) && items.length))) {
        if (/^\s*([-*]|\d+\.)\s+/.test(L[i]) && !/^\s{2,}/.test(L[i])) items.push(L[i].replace(/^\s*([-*]|\d+\.)\s+/, ""));
        else items[items.length - 1] += (/^\s+([-*]|\d+\.)\s+/.test(L[i]) ? "\n• " : " ") + L[i].trim().replace(/^([-*]|\d+\.)\s+/, "");
        i += 1;
      }
      out.push(`<${ol ? "ol" : "ul"}>${items.map((x) => `<li>${inl(x).replace(/\n/g, "<br>")}</li>`).join("")}</${ol ? "ol" : "ul"}>`); continue;
    }
    if (/^>\s?/.test(l)) { out.push(`<blockquote>${inl(l.replace(/^>\s?/, ""))}</blockquote>`); i += 1; continue; }
    if (/^---+\s*$/.test(l)) { out.push("<hr>"); i += 1; continue; }
    if (!l.trim()) { i += 1; continue; }
    const p = [l]; i += 1;
    while (i < L.length && L[i].trim() && !/^(#{1,4}\s|```|\s*\||\s*([-*]|\d+\.)\s|>)/.test(L[i])) { p.push(L[i]); i += 1; }
    out.push(`<p>${inl(p.join(" "))}</p>`);
  }
  return out.join("");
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
      <h3 className="tc-h">Ce qu'on a découvert en construisant</h3>
      <div className="tvi-dec">
        {DECOUVERTES.map(([t, x, s], n) => (
          <article key={t}><span className="tvi-n mono">{String(n + 1).padStart(2, "0")}</span><b>{t}</b><p>{x}</p><p className="tvi-s">→ {s}</p></article>
        ))}
      </div>
      <h3 className="tc-h">La niche et le verrou</h3>
      <div className="tvi-2"><div className="tc-card"><p><b>La niche.</b> {B.niche}</p></div><div className="tc-card"><p><b>Le verrou.</b> {B.verrou}</p></div></div>
    </>
  );
}

function Documents() {
  const { data: docs = [], refetch, isLoading, isError } = useQuery({ queryKey: ["vision-docs"], queryFn: () => api.get("/admin/vision/docs").then((r) => r.data) });
  const [cur, setCur] = useState("backlog"); const [q, setQ] = useState(""); const [edit, setEdit] = useState(null);
  const doc = docs.find((d) => d.id === cur) || docs[0];
  const html = useMemo(() => (doc ? md(doc.texte) : ""), [doc]);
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
      </aside>
      <article className="tvi-doc">
        <div className="tvi-acts">
          {edit === null ? <button className="tc-btn" onClick={() => setEdit(doc.texte)} data-testid="tvi-modifier">Modifier</button>
            : <><button className="tc-btn pri" onClick={enregistrer} data-testid="tvi-enregistrer">Enregistrer</button><button className="tc-btn" onClick={() => setEdit(null)}>Annuler</button></>}
          {doc.modifie && edit === null && <button className="tc-btn" onClick={revenir}>Revenir au texte d'origine</button>}
        </div>
        {edit === null ? <div className="tvi-md" dangerouslySetInnerHTML={{ __html: html }} />
          : <textarea className="tvi-ed" value={edit} onChange={(e) => setEdit(e.target.value)} spellCheck aria-label="Texte du document (Markdown)" />}
      </article>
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

const VOLETS = [["boussole", "La Boussole"], ["pistes", "Les pistes"], ["docs", "Les documents"], ["retours", "Ce qu'on nous dit"]];
export default function TourVision() {
  const [v, setV] = useState(() => { try { return localStorage.getItem("nx-tvi-volet") || "boussole"; } catch (_) { return "boussole"; } });
  const pick = (k) => { setV(k); try { localStorage.setItem("nx-tvi-volet", k); } catch (_) { /* rien */ } };
  return (
    <div className="tvi" data-testid="tour-vision">
      <nav className="tvi-vol">{VOLETS.map(([k, n]) => <button key={k} className={v === k ? "on" : ""} onClick={() => pick(k)} data-testid={`tvi-${k}`}>{n}</button>)}</nav>
      {v === "boussole" && <Boussole />}
      {v === "pistes" && <Pistes />}
      {v === "docs" && <Documents />}
      {v === "retours" && <Retours />}
    </div>
  );
}
