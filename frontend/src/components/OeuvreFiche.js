import { lazy, Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoClose, IoCreateOutline, IoEyeOutline, IoChevronForward, IoJournalOutline } from "react-icons/io5";
import { getCreation, getCreationFull, updateCreation, posterUrl } from "@/lib/api";
import { atelierApi, bootstrapAvecAttente, pickItem } from "@/lib/atelier";
import { manuscritDe, manuscritDepuisStation, estTexte } from "@/lib/oeuvreManuscrit";
import { WORLD_STYLES } from "@/components/nexus/world";
import "@/components/oeuvre-fiche.css";

const EditorDialog = lazy(() => import("@/components/EditorDialog"));

/*
  La page d'une œuvre, faite comme le Manuscrit : la même sur la Station et dans l'Atelier, en plein écran.
  D'abord sa carte. Puis quatre tuiles dans l'ordre du chemin (Le contenu, La sortie, L'objet, La vitrine), et le Journal.
  Chaque tuile ouvre un seul écran. Une œuvre écrite vit dans le Manuscrit : c'est lui qui décide du texte, du papier et de l'objet.
*/
const TYPE = { chapters: "Chapitres", episodes: "Série", film: "Film", link: "Film", album: "Album", reader: "Texte", info: "Fiche" };
const prix = (p) => (Number(p) || 0).toFixed(2).replace(".", ",") + " €";
const acces = (c) => { const a = c.acces || (c.is_paid ? "achat" : "libre"); return a === "libre" ? "Gratuit" : a === "abonnement" ? "Avec l'abonnement" : a === "les_deux" ? `${prix(c.price_eur)} ou abonnement` : prix(c.price_eur); };

export default function OeuvreFiche({ initial, categories = [], onClose, onSaved, sec, at = null, onManuscrit, nav }) {
  const qc = useQueryClient();
  const [c, setC] = useState(initial);
  const [sub, setSub] = useState(null); // { only, section, titre }
  const [busy, setBusy] = useState(false);
  const ouvre = (o) => setSub({ ...o, c }); // l'écran garde la version du moment où il s'ouvre
  const loc = useLocation(); const p0 = useState(loc.pathname)[0];
  useEffect(() => { if (loc.pathname !== p0) onClose(); }, [loc.pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  const { data: boot } = useQuery({ queryKey: ["atelier"], queryFn: bootstrapAvecAttente, staleTime: Infinity, enabled: !at });
  const items = at ? at.allItems || at.items : boot?.items || [];
  const ms = c ? manuscritDe(items, c.id) : null;
  const texte = estTexte(c);
  const recharge = async () => { try { const n = await getCreation(c.id); setC(n); } catch (_) { /* rien */ } qc.invalidateQueries({ queryKey: ["creations"] }); onSaved?.(); };
  // ouverte avec une section précise (« Modifier l'ambiance » depuis la fiche du monde…) : l'écran qui la contient
  useEffect(() => {
    if (!sec) return;
    if (sec === "id") return ouvre({ only: ["id"], titre: "La carte" });
    if (sec === "publish") return ouvre({ only: ["publish"], titre: "La sortie" });
    if (sec === "objet") return ouvre({ only: ["objet"], titre: "L'objet" });
    if (sec === "content") return ouvre({ only: ["content"], titre: "Le contenu" });
    ouvre({ only: ["world", "themes", "media", "credits", "sound"], section: sec, titre: "La vitrine" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const atLike = at || { createItem: (b) => atelierApi.createItem(b), saveItem: (it) => atelierApi.updateItem(it.id, pickItem(it)) };
  const ouvrirManuscrit = async () => {
    if (ms) return onManuscrit?.(ms.id);
    setBusy(true);
    try {
      const m = await manuscritDepuisStation(atLike, c);
      qc.invalidateQueries({ queryKey: ["atelier"] });
      onManuscrit?.(m.id);
    } catch (_) { toast.error("Le Manuscrit ne s'ouvre pas pour l'instant"); }
    setBusy(false);
  };
  const enLigne = async (v) => {
    setBusy(true);
    try { const full = await getCreationFull(c.id); await updateCreation(c.id, { ...full, brouillon: !v }, true); await recharge(); toast.success(v ? "Elle est sur ta Station" : "En brouillon : elle n'est plus visible"); }
    catch (_) { toast.error("Impossible pour l'instant"); }
    setBusy(false);
  };

  if (!c) return null;
  const n = c.launch_type === "episodes" ? (c.episodes || []).length : c.launch_type === "album" ? (c.tracks || []).length : (c.chapters || []).length || c.chapters_count || 0;
  const contenu = texte ? (ms ? `${n} chapitre${n > 1 ? "s" : ""} en ligne · dans le Manuscrit` : n ? `${n} chapitre${n > 1 ? "s" : ""} · à ramener dans le Manuscrit` : "S'écrit dans le Manuscrit")
    : c.launch_type === "episodes" ? `${n} épisode${n > 1 ? "s" : ""}` : c.launch_type === "album" ? `${n} titre${n > 1 ? "s" : ""}` : c.launch_type === "chapters" ? `${n} chapitre${n > 1 ? "s" : ""} de planches` : c.launch_type === "film" ? (c.film_url || c.has_film ? "Le film est là" : "Le film à ajouter") : "La présentation";
  const sortie = c.coming_soon ? `Bientôt${c.release_month ? " · " + c.release_month + " " + (c.release_year || "") : ""}` : acces(c);
  const objet = (texte && ms) ? "Sa reliure est dans le Manuscrit" : c.object_format ? { livre: "Livre", vhs: "Cassette VHS", vinyle: "Vinyle", codex: "Codex", manga: "Manga" }[c.object_format] || c.object_format : "Selon l'œuvre";
  const monde = WORLD_STYLES[c.world_style] || (c.world_style ? "Ton thème" : "Automatique");
  const img = posterUrl(c.id, c.updated_at, 600);

  const page = (
    <div className="of" role="dialog" aria-label={`L'œuvre ${c.title}`} data-testid="oeuvre-fiche" style={{ "--of-acc": c.accent || "var(--brand,#e2453a)" }}>
      <header className="of-top">
        <button type="button" className="of-ico" onClick={onClose} aria-label="Fermer" data-testid="fiche-close"><IoClose size={20} /></button>
        <b>{c.title || "Sans titre"}</b>
        <button type="button" className="of-ico" onClick={() => { onClose(); nav?.(`/oeuvre/${c.id}`); }} aria-label="Voir sur la Station" title="Voir sur la Station"><IoEyeOutline size={18} /></button>
      </header>
      <div className="of-corps">
        {/* la carte de l'œuvre */}
        <section className="of-carte" data-testid="fiche-carte">
          <span className="of-fond" style={{ backgroundImage: `url(${img})` }} />
          <button type="button" className="of-aff" onClick={() => ouvre({ only: ["id"], titre: "La carte" })} style={{ backgroundImage: `url(${img})` }} aria-label="Changer l'affiche" />
          <div className="of-id">
            <p className="of-k">{[texte ? "Livre" : TYPE[c.launch_type] || "Œuvre", c.univers].filter(Boolean).join(" · ")}</p>
            <h1>{c.title || "Sans titre"}</h1>
            {c.tagline ? <p className="of-tag">{c.tagline}</p> : <p className="of-tag vide">Une phrase pour donner envie…</p>}
            <div className="of-etat" role="group" aria-label="Sur la Station" data-testid="fiche-brouillon">
              <button type="button" className={c.brouillon ? "on" : ""} onClick={() => !c.brouillon && enLigne(false)} disabled={busy}>Brouillon</button>
              <button type="button" className={!c.brouillon ? "on vert" : ""} onClick={() => c.brouillon && enLigne(true)} disabled={busy}>Sur ma Station</button>
            </div>
            <button type="button" className="of-mod" onClick={() => ouvre({ only: ["id"], titre: "La carte" })} data-testid="fiche-carte-mod"><IoCreateOutline /> Modifier la carte</button>
          </div>
        </section>

        {/* le chemin : quatre tuiles */}
        <div className="of-tuiles">
          <button type="button" className="of-t t-contenu" onClick={texte ? ouvrirManuscrit : () => ouvre({ only: ["content"], titre: "Le contenu" })} disabled={busy} data-testid="fiche-contenu">
            <span className="of-n">01 · CRÉER</span><b>Le contenu</b><small>{contenu}</small>
            <span className={"of-vis v-contenu k-" + (texte ? "txt" : c.launch_type === "episodes" || c.launch_type === "film" || c.launch_type === "link" ? "ep" : c.launch_type === "album" ? "son" : c.sens_lecture ? "pl" : "txt")} style={{ "--im": `url(${img})` }} aria-hidden="true"><i /><i /><i /></span>
            <em>{texte ? (ms || !n ? "Manuscrit" : "Le ramener") : "Ouvrir"} <IoChevronForward /></em>
          </button>
          <button type="button" className="of-t" onClick={() => ouvre({ only: ["publish"], titre: "La sortie" })} data-testid="fiche-sortie">
            <span className="of-n">02 · PUBLIER</span><b>La sortie</b><small>{sortie}</small>
            <span className="of-vis v-sortie" aria-hidden="true"><i className={c.brouillon ? "" : "on"} /></span>
            <em>Régler <IoChevronForward /></em>
          </button>
          <button type="button" className="of-t" onClick={(texte && ms) ? () => onManuscrit?.(ms.id) : () => ouvre({ only: ["objet"], titre: "L'objet" })} data-testid="fiche-objet">
            <span className="of-n">03 · FORGER</span><b>L'objet</b><small>{objet}</small>
            <span className={"of-vis v-objet o-" + (c.object_format || (c.launch_type === "album" ? "vinyle" : c.launch_type === "episodes" || c.launch_type === "film" ? "vhs" : "livre"))} style={{ "--im": `url(${img})` }} aria-hidden="true"><i /></span>
            <em>{(texte && ms) ? "Manuscrit" : "Habiller"} <IoChevronForward /></em>
          </button>
          <button type="button" className="of-t" onClick={() => ouvre({ only: ["world", "themes", "media", "credits", "sound"], titre: "La vitrine" })} data-testid="fiche-vitrine">
            <span className="of-n">04 · VITRINE</span><b>La vitrine</b><small>Monde : {monde}</small>
            <span className="of-vis v-vitrine" style={{ "--im": `url(${img})` }} aria-hidden="true"><b>{c.title}</b></span>
            <em>Régler <IoChevronForward /></em>
          </button>
        </div>
        {texte && <button type="button" className="of-lien" onClick={() => ouvre({ only: ["content"], titre: "Les chapitres en ligne" })}>Les chapitres en ligne : titres, images, musique <IoChevronForward /></button>}
        <button type="button" className="of-jr" onClick={() => ouvre({ only: ["journal"], titre: "Le journal" })} data-testid="fiche-journal"><IoJournalOutline size={20} /><span><b>Le journal de bord</b><small>En parallèle : il devient le making of de sa fiche</small></span><IoChevronForward /></button>
      </div>
      {sub && <Suspense fallback={null}><EditorDialog open initial={sub.c || c} categories={categories} only={sub.only} section={sub.section} titre={sub.titre} onClose={() => { setSub(null); recharge(); }} onSaved={() => recharge()} /></Suspense>}
    </div>
  );
  return createPortal(page, document.body);
}
