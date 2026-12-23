import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IoArrowBack, IoSaveOutline } from "react-icons/io5";
import { toast } from "sonner";
import { getJournalEntry, createJournalEntry, updateJournalEntry, listJournalCategories, listCreations, mediaUrl, API,
  createJournalCategory, updateJournalCategory, deleteJournalCategory } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { BlocksEditor, ImagePick, ArtSearch, FilePick } from "@/components/journal/BlocksEditor";
import { IoMusicalNotes } from "react-icons/io5";
import ArtefactLecteur from "@/components/journal/ArtefactLecteur";
import { SORTES, sorteDe, ARTEFACT_DE } from "@/lib/journalSortes";
import { atelierApi } from "@/lib/atelier";
import { WEARS } from "@/components/journal/TapeObject";
import MicRecorder from "@/components/journal/MicRecorder";
import LabHead from "@/components/LabHead";
import { ouvrirFicheShop, attenteDe, garderAttente, oublierAttente } from "@/lib/shopFiche";

// Les artefacts installés : Livret et Présentation s'ouvrent à ceux qui les ont, les autres sont menés au Nexus Shop
function useInstalles() {
  const { data } = useQuery({ queryKey: ["atelier-config-mods"], queryFn: () => atelierApi.config(), staleTime: 60000 });
  return data ? data.modules || [] : null;
}
function SortePick({ f, set, mods, versShop }) {
  const cur = sorteDe(f);
  return (
    <div className="jr-sortes" role="radiogroup" aria-label="Ce que c'est" data-testid="journal-sorte">
      {SORTES.map((o) => { const A = ARTEFACT_DE[o.k], manque = A && mods && !mods.includes(A.mod); return (
        <button key={o.k} type="button" role="radio" aria-checked={cur === o.k} className={"jr-sorte" + (cur === o.k ? " on" : "")} onClick={() => (manque && cur !== o.k ? versShop(A.mod) : cur !== o.k && set(o.init(f)))} data-testid={`journal-sorte-${o.k}`}>
          <o.I size={24} /><b>{o.t}</b><small>{manque ? "À prendre dans le Nexus Shop" : o.d}</small>
        </button>); })}
    </div>
  );
}
// Le livret ou la présentation de l'entrée : on le choisit (ou on le crée) dans son artefact, une copie vient ici
function DocPick({ f, onOuvrir }) {
  const A = ARTEFACT_DE[f.format], L = f.doc ? f.doc.pages || f.doc.slides || [] : [];
  return (
    <div className={"jr-doc " + f.format} data-testid="journal-doc">
      <i style={f.doc && f.cover ? { backgroundImage: `url(${mediaUrl(f.cover)})` } : undefined} aria-hidden="true" />
      <div><b>{f.doc ? f.doc.pages ? f.doc.pages[0]?.t?.titre || A.n : f.doc.titre || f.doc.slides[0]?.titre || A.n : `Choisis ${A.un}, ou crée-le`}</b>
        {f.doc && <small>{L.length} page{L.length > 1 ? "s" : ""}</small>}
        <span className="jr-doc-b" style={f.doc ? undefined : { marginTop: 14 }}>
          <button type="button" className="jr-pick on" onClick={() => onOuvrir(f.doc)} data-testid="journal-doc-ouvrir">{f.doc ? `Modifier ${f.format === "livret" ? "le livret" : "la présentation"}` : `Ouvrir ${A.n}`}</button>
          {f.doc && <button type="button" className="jr-pick" onClick={() => onOuvrir(null)} data-testid="journal-doc-autre">En prendre {f.format === "livret" ? "un autre" : "une autre"}</button>}
        </span></div>
    </div>
  );
}

const BACKEND_URL = API.replace(/\/api(\/.*)?$/, "");
const versCouv = (u) => (typeof u !== "string" ? "" : BACKEND_URL && u.startsWith(BACKEND_URL + "/api/") ? u.slice(BACKEND_URL.length) : /^(\/api\/|https:\/\/)/.test(u) ? u : "");
const today = () => new Date().toISOString().slice(0, 10);
const blank = { title: "", subtitle: "", category_id: "", creation_id: "", date: today(), cover: "", blocks: [{ type: "text", _k: "t0" }], show_home: false, published: true, format: "livre", look: "presse", tape_url: "", tape_label: "", tape_voice: "", tape_wear: "usee", doc: null };

function CategoryManager({ cats, refetch }) {
  const [name, setName] = useState(""); const [color, setColor] = useState("#3f86ff");
  const add = async () => { if (!name.trim()) return; await createJournalCategory({ name, color, order: cats.length }); setName(""); refetch(); toast.success("Catégorie ajoutée"); };
  return (
    <div className="jr-catman" data-testid="journal-cat-manager">
      {cats.map((c) => (
        <div key={c.id} className="row">
          <input type="color" value={c.color} onChange={(e) => updateJournalCategory(c.id, { ...c, color: e.target.value }).then(refetch)} />
          <input className="jr-in" defaultValue={c.name} onBlur={(e) => e.target.value.trim() && e.target.value !== c.name && updateJournalCategory(c.id, { ...c, name: e.target.value }).then(refetch)} data-testid={`journal-cat-name-${c.id}`} />
          <button onClick={() => window.confirm(`Supprimer « ${c.name} » ?`) && deleteJournalCategory(c.id).then(refetch)} aria-label="Supprimer">×</button>
        </div>
      ))}
      <div className="row"><input type="color" value={color} onChange={(e) => setColor(e.target.value)} /><input className="jr-in" placeholder="Nouvelle catégorie" value={name} onChange={(e) => setName(e.target.value)} data-testid="journal-cat-new" /><button onClick={add} data-testid="journal-cat-add">+</button></div>
    </div>
  );
}

// Page de la station (/journal/nouveau, /journal/:id/modifier) ou, dans l'atelier, avec `id` et `onDone` :
// on reste alors dans l'atelier, « Retour » et « Enregistrer » ramènent à la liste.
export default function JournalEditor({ id: idProp, onDone, creation = "", sorte = "" }) {
  const params = useParams(); const id = idProp !== undefined ? idProp || undefined : params.id;
  const nav = useNavigate(); const qc = useQueryClient(); const loc = useLocation();
  const { sfx, isAdmin } = useApp();
  // une entrée écrite depuis l'œuvre (/journal/nouveau?creation=…) lui est rattachée d'office
  const repris = useRef(attenteDe(id)); // de retour du Shop : l'entrée en cours, telle qu'on l'avait laissée
  const [f, setF] = useState(() => { if (repris.current) return repris.current; let b = blank; try { const c = creation || new URLSearchParams(loc.search).get("creation"); if (c) b = { ...b, creation_id: c }; } catch (_) { /* rien */ } const R = window.__nxJournalDoc; if (R && !id) { window.__nxJournalDoc = null; return { ...b, format: R.art, doc: R.doc, title: R.titre || "", cover: versCouv(R.couv) }; } return sorte ? { ...b, ...SORTES.find((x) => x.k === sorte)?.init?.(b) } : b; }); const [saving, setSaving] = useState(false); const [showCats, setShowCats] = useState(false);
  const { data: entry } = useQuery({ queryKey: ["journal-entry", id], queryFn: () => getJournalEntry(id), enabled: !!id });
  const { data: cats = [], refetch: refetchCats } = useQuery({ queryKey: ["journal-cats"], queryFn: listJournalCategories });
  const { data: creations = [] } = useQuery({ queryKey: ["creations"], queryFn: () => listCreations() });
  useEffect(() => { if (entry && !repris.current) setF({ ...blank, ...entry, blocks: (entry.blocks || []).map((b, i) => ({ ...b, _k: `b${i}` })) }); }, [entry]);
  const set = (p) => setF((o) => ({ ...o, ...p }));
  const mods = useInstalles(); const doc = ARTEFACT_DE[f.format]; const [art, setArt] = useState(null); // null, ou { doc } : l'artefact est ouvert pour choisir
  const auShop = useRef(false), fR = useRef(f); fR.current = f;
  useEffect(() => { oublierAttente(); return () => { if (auShop.current) garderAttente(id, fR.current); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const versShop = (mod) => { sfx("nav"); auShop.current = true; ouvrirFicheShop(mod, nav); };
  const recu = (m) => { sfx("select"); setF((o) => ({ ...o, doc: m.doc, title: o.title.trim() ? o.title : m.titre || "", cover: versCouv(m.couv) || o.cover })); setArt(null); toast.success(f.format === "livret" ? "Le livret est dans l'entrée" : "La présentation est dans l'entrée"); };

  if (!isAdmin) return <div className="min-h-screen grid place-items-center jr-page"><p className="jr-empty">Réservé à l'administrateur.</p></div>;

  const save = async () => {
    if (!f.title.trim()) return toast.error("Donne un titre à l'entrée");
    if (doc && !f.doc) return toast.error(`Choisis d'abord ${doc.un}`);
    setSaving(true);
    try {
      const payload = { ...f, blocks: f.blocks.map(({ _k, ...b }) => b) };
      ["id", "created_at", "updated_at"].forEach((k) => delete payload[k]);
      const r = id ? await updateJournalEntry(id, payload) : await createJournalEntry(payload);
      qc.invalidateQueries({ queryKey: ["journal"] }); qc.invalidateQueries({ queryKey: ["journal-entry", r.id] });
      toast.success(id ? "Entrée mise à jour" : f.published ? "Entrée publiée — les abonnés sont notifiés" : "Brouillon enregistré");
      auShop.current = false; sfx("select"); if (onDone) onDone(r); else nav(`/journal/${r.id}`);
    } catch (e) { toast.error(e?.response?.data?.detail || "Enregistrement impossible"); }
    setSaving(false);
  };

  return (
    <div className={"relative w-full jr-page" + (onDone ? " jr-embed" : " min-h-screen")} data-testid="journal-editor">
      <div className="max-w-3xl mx-auto px-5 md:px-8 py-8">
        <div className="flex items-center justify-between gap-2 mb-8">
          <button onClick={() => { auShop.current = false; sfx("back"); if (onDone) onDone(null); else nav(id ? `/journal/${id}` : "/journal"); }} className="jr-btn" aria-label="Retour" data-testid="journal-editor-back"><IoArrowBack /></button>
          <button onClick={save} disabled={saving} className="jr-btn jr-btn-brand" data-testid="journal-save"><IoSaveOutline /> {saving ? "Enregistrement…" : id ? "Enregistrer" : "Publier"}</button>
        </div>
        <LabHead label="JOURNAL DE BORD" code={id ? "J-MOD" : "J-NEW"} title={id ? "Modifier l'entrée" : "Nouvelle entrée"} />
        <p className="jr-sec mono"><b>01</b> COUVERTURE</p>

        <div className="jr-cover-edit" style={f.cover ? { backgroundImage: `url(${mediaUrl(f.cover)})` } : undefined}>
          <ImagePick label={f.cover ? "Changer la couverture" : "Ajouter une image de couverture"} onDone={([u]) => set({ cover: u })} testid="journal-cover-pick" />
          <ArtSearch term={f.title} label="Chercher une couverture" onPick={(u) => set({ cover: u })} />
          {f.cover && <button className="jr-pick" onClick={() => set({ cover: "" })}>Retirer</button>}
        </div>

        <p className="jr-sec mono"><b>02</b> TITRE</p>
        <input className="jr-in jr-in-title font-display" placeholder="Titre de l'entrée" value={f.title} onChange={(e) => set({ title: e.target.value })} data-testid="journal-title-input" />
        <input className="jr-in" placeholder="Sous-titre / chapeau (facultatif)" value={f.subtitle} onChange={(e) => set({ subtitle: e.target.value })} data-testid="journal-subtitle-input" />

        <p className="jr-sec mono"><b>03</b> CE QUE C'EST</p>
        <SortePick f={f} set={(p) => set({ ...p, ...(p.format !== f.format && ARTEFACT_DE[p.format] ? { doc: null } : {}) })} mods={mods} versShop={versShop} />
        {doc && <DocPick f={f} onOuvrir={(d) => { sfx("select"); setArt({ doc: d }); }} />}
        {art && doc && <ArtefactLecteur key={art.doc ? "m" : "n"} format={f.format} doc={art.doc} choix onClose={() => setArt(null)} onDoc={recu} />}
        {f.format === "cassette" && (
          <div className="jr-tape-ed" data-testid="journal-tape">
            <p className="jr-sec mono"><b>03·B</b> L'ENREGISTREMENT</p>
            <div className="flex flex-wrap items-center gap-3">
              <MicRecorder onDone={(u) => set({ tape_url: u })} label={f.tape_url ? "Réenregistrer au micro" : "Enregistrer au micro"} testid="journal-tape-mic" />
              <FilePick accept="audio/*" icon={<IoMusicalNotes />} label={f.tape_url ? "Remplacer l'enregistrement" : "Ou déposer un fichier (mp3, m4a, wav…)"} onDone={([u]) => set({ tape_url: u })} testid="journal-tape-pick" />
              {f.tape_url && <audio controls preload="none" src={mediaUrl(f.tape_url)} />}
            </div>
            <div className="jr-opts">
              <label>Étiquette<input className="jr-in" value={f.tape_label || ""} onChange={(e) => set({ tape_label: e.target.value })} placeholder="Enregistrement n°1" data-testid="journal-tape-label" /></label>
              <label>Voix<input className="jr-in" value={f.tape_voice || ""} onChange={(e) => set({ tape_voice: e.target.value })} placeholder="Brichel" /></label>
            </div>
            <div className="tp-wear jr-wear" role="radiogroup" aria-label="Grain de la cassette">{WEARS.map(([k, t, sub]) => <button type="button" key={k} role="radio" aria-checked={(f.tape_wear || "usee") === k} className={(f.tape_wear || "usee") === k ? "on" : ""} onClick={() => set({ tape_wear: k })}><b>{t}</b><small>{sub}</small></button>)}</div>
            <p className="jr-hint">L'image de couverture (en haut) s'imprime sur l'étiquette et colore le fond du lecteur. Le texte, s'il y en a, sert de transcription ; une cassette peut très bien ne contenir que la voix.</p>
          </div>
        )}

        <p className="jr-sec mono"><b>04</b> RÉGLAGES</p>
        <div className="jr-opts">
          <label>Date<input type="date" className="jr-in" value={f.date} onChange={(e) => set({ date: e.target.value })} data-testid="journal-date-input" /></label>
          <label>Catégorie
            <div className="flex gap-2"><select className="jr-in" value={f.category_id} onChange={(e) => set({ category_id: e.target.value })} data-testid="journal-category-select">
              <option value="">Sans catégorie</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select><button className="jr-pick" onClick={() => setShowCats((v) => !v)} data-testid="journal-cat-toggle">Gérer</button></div>
          </label>
          <label>Création associée
            <select className="jr-in" value={f.creation_id} onChange={(e) => set({ creation_id: e.target.value })} data-testid="journal-creation-select">
              <option value="">Aucune</option>{creations.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
        </div>
        {showCats && <CategoryManager cats={cats} refetch={refetchCats} />}
        <div className="jr-toggles">
          <label className="jr-check"><input type="checkbox" checked={f.show_home} onChange={(e) => set({ show_home: e.target.checked })} data-testid="journal-home-toggle" /> Afficher sur l'accueil</label>
          <label className="jr-check"><input type="checkbox" checked={f.published} onChange={(e) => set({ published: e.target.checked })} data-testid="journal-published-toggle" /> Publiée (sinon brouillon)</label>
        </div>
        {f.creation_id && <p className="jr-hint">Elle apparaîtra aussi sur la fiche de la création.</p>}

        {!doc && <><p className="jr-sec mono"><b>05</b> CONTENU{f.format === "cassette" ? <> <i>/</i> TRANSCRIPTION, FACULTATIVE</> : null}</p>
          <BlocksEditor blocks={f.blocks} onChange={(blocks) => set({ blocks })} /></>}
      </div>
    </div>
  );
}
