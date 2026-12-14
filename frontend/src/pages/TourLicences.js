import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoArchiveOutline, IoDownloadOutline, IoDocumentAttachOutline, IoOpenOutline, IoCheckmarkCircle, IoEllipseOutline, IoTimeOutline } from "react-icons/io5";
import { getLicences, saveLicence, retirerLicence, addPreuve, getPreuve, exportLicences } from "@/lib/api";
import { labConfirm } from "@/components/atelier/LabDialog";

/* Le registre des licences : de quoi prouver, des années plus tard, ce que disait la licence d'un asset le jour où on l'a pris.
   Si un auteur (itch.io ou ailleurs) change ses termes du jour au lendemain, c'est la version d'origine qui compte : il faut pouvoir la montrer.
   Chaque fiche se juge sur six preuves ; les fichiers joints gardent leur empreinte et leur date, et ne se modifient jamais.
   Rien ne s'efface : retirer une fiche la range, ses preuves restent (même après une suppression totale de la Station). */
const VIDE = { asset: "", auteur: "", lien: "", plateforme: "itch.io", licence: "", termes: "", commercial: null, modification: null, attribution: "", obtenu_le: "", cout: "", ou: "", notes: "", archive_url: "" };
const CONNUS = [
  { asset: "The Spec-Tacular Pack (portraits de l'Équipe)", auteur: "Fritzenko", plateforme: "itch.io", licence: "Usage personnel et commercial ; modifier, recolorer, redimensionner autorisé",
    commercial: true, modification: true, ou: "Portraits de l'Équipe Nexus (Sayuri, Rei, Élise, Inès, Mina), dans toute la Station, le Shop et le Marketplace", notes: "Retouches : portraits détourés, 7 expressions, bouche ouverte, clignement, regard de côté ; Rei retouchée." },
  { asset: "Candy (identité sonore de la Station)", auteur: "Ocular Sounds", plateforme: "achat", licence: "Usage commercial inclus ; ne pas redistribuer les fichiers tels quels",
    commercial: true, modification: true, ou: "Splash, entrer dans un univers, quêtes, Équipe, Effaceurs, lancements, Radio ; et les compositions (plusieurs sons superposés)", notes: "Fichiers convertis en MP3 courts (coupés après la fin du son) ; rangés dans sons/candy et sons/compositions." },
  { asset: "Next Gen UI", auteur: "Ocular Sounds", plateforme: "achat", licence: "Usage commercial inclus ; ne pas redistribuer les fichiers tels quels",
    commercial: true, modification: true, ou: "Interface (clics, ouvrir, fermer, revenir, clavier), la tour, Nexus OS, les alertes", notes: "Fichiers convertis en MP3 courts ; rangés dans sons/nextgen." },
];
const SORTES = [["capture", "Capture de la page"], ["recu", "Reçu ou e-mail d'achat"], ["fichier", "Fichier de licence du pack"], ["courriel", "Réponse écrite de l'auteur"], ["autre", "Autre"]];
// les six preuves qui protègent
export const preuvesDe = (l) => [
  ["Termes copiés tels quels", (l.termes || "").trim().length > 20],
  ["Capture datée de la page", (l.preuves || []).some((p) => p.sorte === "capture")],
  ["Archive publique (Wayback Machine)", /^https:\/\/web\.archive\.org\//.test(l.archive_url || "")],
  ["Reçu ou trace de téléchargement", (l.preuves || []).some((p) => p.sorte === "recu" || p.sorte === "courriel")],
  ["Fichier de licence du pack", (l.preuves || []).some((p) => p.sorte === "fichier")],
  ["Usage commercial confirmé", l.commercial === true],
];
const when = (x) => (x ? new Date(x).toLocaleString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "");
const lire = (f) => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = ko; r.readAsDataURL(f); });

function Fiche({ l, onEdit }) {
  const qc = useQueryClient(); const [sorte, setSorte] = useState("capture"); const [busy, setBusy] = useState(false);
  const pr = preuvesDe(l); const n = pr.filter((x) => x[1]).length;
  const joindre = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
    if (f.size > 6 * 1024 * 1024) { toast.error("6 Mo au plus par preuve"); return; }
    setBusy(true);
    try { await addPreuve(l.id, { nom: f.name, sorte, data: await lire(f) }); qc.invalidateQueries({ queryKey: ["licences"] }); toast.success("Preuve gardée, avec son empreinte et sa date"); }
    catch (err) { toast.error(err?.response?.data?.detail || "Preuve refusée"); }
    setBusy(false);
  };
  const voir = async (p) => { try { const b = await getPreuve(p.id); const u = URL.createObjectURL(b); window.open(u, "_blank", "noopener"); setTimeout(() => URL.revokeObjectURL(u), 60000); } catch (_) { toast.error("Preuve illisible"); } };
  return (
    <div className="tl-fiche" data-testid={`licence-${l.id}`}>
      <div className="tl-h">
        <div><b>{l.asset}</b><small>{[l.auteur, l.plateforme, l.licence].filter(Boolean).join(" · ")}</small></div>
        <span className={"tl-score" + (n >= 5 ? " ok" : n >= 3 ? " mi" : "")} title="Preuves réunies">{n}/6</span>
      </div>
      <ul className="tl-pr">{pr.map(([t, ok]) => <li key={t} className={ok ? "ok" : ""}>{ok ? <IoCheckmarkCircle /> : <IoEllipseOutline />}{t}</li>)}</ul>
      {l.ou && <p className="tl-ou"><b>Où :</b> {l.ou}</p>}
      {(l.preuves || []).length > 0 && <ul className="tl-files">{l.preuves.map((p) => (
        <li key={p.id}><button onClick={() => voir(p)}><IoDocumentAttachOutline /> {p.nom}</button><small>{SORTES.find((s) => s[0] === p.sorte)?.[1]} · {when(p.ajoute_le)} · SHA-256 {p.sha256.slice(0, 12)}…</small></li>))}</ul>}
      <div className="tl-act">
        <select value={sorte} onChange={(e) => setSorte(e.target.value)}>{SORTES.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
        <label className={"tc-btn" + (busy ? " busy" : "")}><IoDocumentAttachOutline /> Joindre une preuve<input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" hidden onChange={joindre} /></label>
        {l.lien && <a className="tc-btn" href={`https://web.archive.org/save/${l.lien}`} target="_blank" rel="noopener noreferrer"><IoArchiveOutline /> Archiver la page</a>}
        {l.lien && <a className="tc-btn" href={l.lien} target="_blank" rel="noopener noreferrer"><IoOpenOutline /> Voir</a>}
        <button className="tc-btn" onClick={() => onEdit(l)}>Modifier</button>
      </div>
      {(l.historique || []).length > 0 && <details className="tl-hist"><summary><IoTimeOutline /> Historique ({l.historique.length})</summary>
        <ul>{l.historique.slice().reverse().map((h, i) => <li key={i}>{when(h.le)} · <b>{h.champ}</b> avant : {String(h.avant ?? "—").slice(0, 160)}</li>)}</ul></details>}
    </div>
  );
}

function Form({ init, onClose }) {
  const qc = useQueryClient(); const [f, setF] = useState({ ...VIDE, ...init }); const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const tri = (k, t) => <label className="tl-tri">{t}<select value={f[k] == null ? "" : f[k] ? "1" : "0"} onChange={(e) => setF({ ...f, [k]: e.target.value === "" ? null : e.target.value === "1" })}><option value="">Je ne sais pas</option><option value="1">Oui</option><option value="0">Non</option></select></label>;
  const save = async () => {
    if (!f.asset.trim()) { toast.error("Le nom de l'asset d'abord"); return; }
    try { await saveLicence(f); qc.invalidateQueries({ queryKey: ["licences"] }); toast.success("Fiche enregistrée"); onClose(); } catch (e) { toast.error(e?.response?.data?.detail?.[0]?.msg || e?.response?.data?.detail || "Enregistrement impossible"); }
  };
  const retirer = async () => { if (!(await labConfirm("Ranger cette fiche ? Elle et ses preuves restent dans l'export."))) return; await retirerLicence(f.id); qc.invalidateQueries({ queryKey: ["licences"] }); onClose(); };
  return (
    <div className="tc-card tl-form" data-testid="licence-form">
      <div className="tl-grid">
        <label>Asset<input value={f.asset} onChange={set("asset")} placeholder="Nom du pack, de la police, du morceau…" /></label>
        <label>Auteur<input value={f.auteur} onChange={set("auteur")} /></label>
        <label>Lien (https)<input value={f.lien} onChange={set("lien")} placeholder="https://auteur.itch.io/pack" /></label>
        <label>Plateforme<input value={f.plateforme} onChange={set("plateforme")} /></label>
        <label>Licence<input value={f.licence} onChange={set("licence")} placeholder="CC BY 4.0, licence de l'auteur…" /></label>
        <label>Obtenu le<input type="date" value={f.obtenu_le} onChange={set("obtenu_le")} /></label>
        <label>Prix payé<input value={f.cout} onChange={set("cout")} placeholder="Gratuit, 4,99 $…" /></label>
        <label>Archive (Wayback Machine)<input value={f.archive_url} onChange={set("archive_url")} placeholder="https://web.archive.org/web/…" /></label>
        {tri("commercial", "Usage commercial permis")}{tri("modification", "Modification permise")}
      </div>
      <label>Les termes, copiés tels quels le jour où tu l'as pris<textarea rows={6} value={f.termes} onChange={set("termes")} placeholder="Colle ici tout le texte de la licence." /></label>
      <label>Crédit à afficher (si demandé)<input value={f.attribution} onChange={set("attribution")} /></label>
      <label>Où il sert dans la Station<input value={f.ou} onChange={set("ou")} /></label>
      <label>Notes<textarea rows={2} value={f.notes} onChange={set("notes")} /></label>
      <div className="tl-act"><button className="tc-btn pri" onClick={save}>Enregistrer</button><button className="tc-btn" onClick={onClose}>Annuler</button>{f.id && <button className="tc-btn" onClick={retirer}>Ranger la fiche</button>}</div>
    </div>
  );
}

export default function TourLicences() {
  const { data = [], refetch } = useQuery({ queryKey: ["licences"], queryFn: getLicences });
  const [edit, setEdit] = useState(null);
  const manquants = CONNUS.filter((k) => !data.some((d) => d.asset === k.asset));
  const ajouterConnus = async () => { for (const k of manquants) await saveLicence({ ...VIDE, ...k }); refetch(); toast.success("Assets connus ajoutés : il reste à joindre les preuves"); };
  const exporter = async () => {
    const j = await exportLicences(); const b = new Blob([JSON.stringify(j, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `registre-licences-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const tot = data.length; const sures = data.filter((l) => preuvesDe(l).filter((x) => x[1]).length >= 5).length;
  return (
    <div className="tl" data-testid="tour-licences">
      <div className="tc-card tl-intro">
        <p><b>Six preuves par asset</b>, datées et intouchables : si un auteur change sa licence, la version d'origine reste prouvée.</p>
        <p className="tl-stat"><b>{sures}</b> / {tot} asset{tot > 1 ? "s" : ""} bien protégé{sures > 1 ? "s" : ""} (5 preuves sur 6 ou plus)</p>
      </div>
      <div className="tl-act top">
        <button className="tc-btn pri" onClick={() => setEdit({})} data-testid="licence-new"><IoAdd /> Nouvel asset</button>
        {manquants.length > 0 && <button className="tc-btn" onClick={ajouterConnus}>Ajouter les assets connus de la Station</button>}
        <button className="tc-btn" onClick={exporter}><IoDownloadOutline /> Exporter le registre</button>
      </div>
      {edit && <Form init={edit} onClose={() => setEdit(null)} />}
      {data.map((l) => <Fiche key={l.id} l={l} onEdit={(x) => setEdit(x)} />)}
      {!data.length && <p className="tc-muted">Aucun asset enregistré pour l'instant.</p>}
    </div>
  );
}
