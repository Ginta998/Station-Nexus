import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoCreateOutline, IoCloudUploadOutline, IoCheckmark } from "react-icons/io5";
import { atelierApi } from "@/lib/atelier";
import { getCreationFull, posterUrl, listJournal } from "@/lib/api";
import { publishChapter, isScheduled, relLabel } from "@/lib/publish";
import PageWriter from "@/components/PageWriter";

/*
  Le texte vit dans l'Atelier, la Station le montre.
  Chaque chapitre (ou scénario d'épisode) qu'on écrit ici est un document du Nexus Drive, rangé dans le dossier de l'œuvre.
  En cours › Prêt › Publié (ou programmé). Publier l'envoie sur la Station ; une correction se republie d'un geste.
*/
const plain = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const ITEM = (d) => ({ kind: d.kind || "document", title: d.title || "", content: d.content || "", universe_id: d.universe_id || null, fields: d.fields || {}, tags: d.tags || [], links: d.links || [], image: d.image || "", date: d.date || "", pinned: !!d.pinned, media: d.media || [] });

export default function PiecesAtelier({ c, unit = "chapters", script = false, onRemote }) {
  const qc = useQueryClient();
  const { data: boot, refetch } = useQuery({ queryKey: ["atelier-pieces"], queryFn: atelierApi.bootstrap, staleTime: 15000 });
  const [w, setW] = useState(null); // le document qu'on écrit
  const [busy, setBusy] = useState("");
  const UW = script ? "Script" : "Chapitre";
  const items = boot?.items || [];
  const o = items.find((i) => i.fields?.oeuvre && i.fields?.creation_id === c.id);
  const docs = o ? items.filter((i) => i.fields?.oeuvre_id === o.id && !i.fields?.folder && (i.kind === "document" || i.kind === "note")) : [];
  const enLigne = (c[unit] || []).length;
  const etat = (d) => { const p = d.fields?.published; if (p && p.creation_id === c.id) return isScheduled(p) ? ["prog", `Programmé ${relLabel(p.release_at)}`] : ["ligne", `En ligne · ${UW.toLowerCase()} ${(p.index ?? 0) + 1}`]; return d.fields?.pret ? ["pret", "Prêt"] : ["cours", "En cours"]; };

  const oeuvre = async () => o || atelierApi.createItem(ITEM({ title: c.title, image: posterUrl(c.id, c.updated_at), fields: { oeuvre: true, format: unit === "episodes" ? "serie" : "livre", status: "en cours", color: c.accent || "#ffb340", desc: c.tagline || "", creation_id: c.id } }));
  const ecrire = async () => {
    setBusy("new");
    try {
      const oo = await oeuvre();
      const d = await atelierApi.createItem(ITEM({ title: script ? `${unit === "episodes" ? "Scénario" : "Script"} ${docs.length + 1}` : `Chapitre ${enLigne + docs.filter((x) => !x.fields?.published).length + 1}`, universe_id: oo.universe_id || null, fields: { oeuvre_id: oo.id } }));
      await refetch(); setW(d);
    } catch (_) { toast.error("Impossible pour l'instant"); }
    setBusy("");
  };
  const garde = async (d) => { const r = await atelierApi.updateItem(d.id, ITEM(d)); qc.invalidateQueries({ queryKey: ["atelier-pieces"] }); return r || d; };
  const sauver = async () => { if (!w) return; setBusy("save"); try { await garde(w); toast.success("Gardé dans l'Atelier"); setW(null); refetch(); } catch (_) { toast.error("Enregistrement impossible"); } setBusy(""); };
  const pret = async (d) => { await garde({ ...d, fields: { ...d.fields, pret: !d.fields?.pret } }); refetch(); };
  const publier = async (d) => {
    setBusy(d.id);
    try {
      const p0 = d.fields?.published;
      const p = await publishChapter(d, { creation_id: c.id, mode: p0 && p0.creation_id === c.id ? "replace" : "new", chapter_id: p0?.chapter_id, title: d.title, unit });
      await garde({ ...d, fields: { ...d.fields, pret: true, published: p } });
      const full = await getCreationFull(c.id); onRemote?.(full);
      qc.invalidateQueries({ queryKey: ["creations"] });
      toast.success(p0 ? "Correction publiée" : c.brouillon ? "Chapitre publié. L'œuvre reste en brouillon : passe-la « Sur ma Station » pour qu'on la voie." : "En ligne sur ta Station", { duration: c.brouillon ? 6000 : 3000 }); refetch();
    } catch (_) { toast.error("Publication impossible"); }
    setBusy("");
  };

  return (
    <div className="rl-pieces" data-testid="editor-pieces">
      <p className="rl-sub"><b>{script ? (unit === "episodes" ? "Les scénarios" : "Les scripts") : "Les chapitres"} · dans l'Atelier</b><span>Ce que tu écris est gardé dans ton Atelier, même tant que rien n'est publié. Quand c'est prêt, tu le publies.</span></p>
      <button type="button" className="rl-btn go rl-pieces-new" onClick={ecrire} disabled={!!busy} data-testid="editor-ecrire"><IoAdd /> {busy === "new" ? "Ouverture…" : script ? (unit === "episodes" ? "Écrire un scénario" : "Écrire un script") : "Écrire un chapitre"}</button>
      {docs.length > 0 && <ol className="rl-pieces-l">
        {docs.map((d) => { const [k, l] = etat(d); return (
          <li key={d.id} className={"e-" + k}>
            <button type="button" className="t" onClick={() => setW(d)}><b>{d.title || "Sans titre"}</b><small>{plain(d.content).split(" ").filter(Boolean).length.toLocaleString("fr-FR")} mots</small></button>
            <span className="et"><i />{l}</span>
            <span className="acts">
              <button type="button" className="rl-btn ghost" onClick={() => setW(d)} aria-label="Écrire"><IoCreateOutline /></button>
              {k === "cours" && <button type="button" className="rl-btn ghost" onClick={() => pret(d)}><IoCheckmark /> Prêt</button>}
              {!script && <button type="button" className="rl-btn" onClick={() => publier(d)} disabled={busy === d.id}><IoCloudUploadOutline /> {busy === d.id ? "…" : k === "ligne" || k === "prog" ? "Republier" : "Publier"}</button>}
            </span>
          </li>
        ); })}
      </ol>}
      {w && <PageWriter kicker={`${c.title || "Œuvre"} · dans l'Atelier`} title={w.title} onTitle={(v) => setW((x) => ({ ...x, title: v }))}
        html={w.content || ""} onHtml={(v) => setW((x) => ({ ...x, content: v }))} image={w.image} creationId={c.id}
        onClose={() => setW(null)} onSave={sauver} saving={busy === "save"} saveLabel="Garder dans l'Atelier"
        note="Ton texte est gardé dans l'Atelier. Il ne part sur la Station que quand tu le publies." />}
    </div>
  );
}

// Le journal de bord de l'œuvre : il devient le making of de sa fiche
export function JournalOeuvre({ c, nav }) {
  const { data: l = [] } = useQuery({ queryKey: ["journal", "oeuvre", c.id], queryFn: () => listJournal({ creation_id: c.id, limit: 200 }) });
  const mine = l.filter((j) => j.creation_id === c.id);
  return (
    <div className="rl-jr" data-testid="editor-journal">
      <p className="rl-sub"><b>En parallèle</b><span>Le journal de bord de cette œuvre devient le making of de sa fiche. Les livrets s'y rangeront aussi.</span></p>
      <button type="button" className="rl-btn go" onClick={() => nav?.(`/journal/nouveau?creation=${c.id}`)}><IoAdd /> Une entrée</button>
      {mine.length ? <ol className="rl-jr-l">{mine.map((j) => <li key={j.id}><small>{(j.date || "").split("-").reverse().join(".")}</small><b>{j.title}</b><button type="button" className="rl-btn ghost" onClick={() => nav?.(`/journal/${j.id}/modifier`)}>Modifier</button></li>)}</ol> : <p className="rl-hint">Rien pour l'instant.</p>}
    </div>
  );
}
