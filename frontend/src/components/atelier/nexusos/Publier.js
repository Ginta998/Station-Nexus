// Publier (24 déc., Brichel) : « avoir ses créations, celles qui sont publiées, pas publiées, et pouvoir gérer leur publication »,
// avec le planning relié à ce qu'il reste à faire pour terminer. Une affiche par œuvre, une seule prochaine chose à faire ; toucher montre le reste.
// Aucun outil refait : la page de l'œuvre, le Manuscrit et la fenêtre de publication sont ceux qui existent.
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoCalendarOutline, IoCheckmark, IoChevronForward, IoClose, IoCloudUploadOutline, IoCreateOutline, IoEyeOutline, IoMegaphoneOutline, IoMoonOutline, IoOpenOutline } from "react-icons/io5";
import { createCreation, listCategories, setBrouillon, setSortie } from "@/lib/api";
import { useOuvrirOeuvre } from "@/components/atelier/Creations";
import { askPublish, goStation, oeuvreFromCreation } from "@/components/atelier/StationLink";
import { reagir } from "@/components/atelier/nexusos/systeme";
import { Tuile, url } from "./gestesCommun";
import { useOeuvres, suiteDe, motDe, dateDe, heureDe } from "./oeuvres";

const jour = (d) => { const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
// l'horloge du champ date suit le thème (claire sur sombre, sombre sur clair)
const teinte = (el) => { if (!el) return; const m = (getComputedStyle(el).color.match(/[\d.]+/g) || [0, 0, 0]).map(Number); el.style.colorScheme = m[0] + m[1] + m[2] > 380 ? "dark" : "light"; };
const erreur = (e, t) => { const d = e?.response?.data?.detail; toast.error(typeof d === "string" ? d : t); };

// les tâches : cocher termine, écrire ajoute (reliée à l'œuvre si elle est donnée)
export function Taches({ L, at, lien, sansTitre }) {
  const [neuf, setNeuf] = useState("");
  const finir = (t) => Promise.resolve(at.saveTask?.({ ...t, done: true, status: "done" })).then(() => toast(`Fait : ${t.title}`, { action: { label: "Annuler", onClick: () => at.saveTask?.({ ...t, done: false, status: t.status === "done" ? "todo" : t.status || "todo" }) } })).catch(() => toast.error("Ça n'a pas pu être enregistré"));
  const ajoute = async (e) => { e.preventDefault(); const v = neuf.trim(); if (!v) return; try { await at.saveTask?.({ title: v, done: false, ...(lien || {}) }); setNeuf(""); } catch (_) { toast.error("La tâche n'a pas pu être ajoutée"); } };
  return <div className="gs-taches">{L.map((t) => <button key={t.id} onClick={() => finir(t)} aria-label={`Terminer : ${t.title}`} data-testid={`pub-t-${t.id}`}><i><IoCheckmark size={16} /></i><span><b>{t.title}</b>{t.due && <small className={t.due < jour(new Date()) ? "tard" : ""}>{dateDe(t.due + "T12:00", true)}</small>}</span></button>)}
    <form onSubmit={ajoute}><input value={neuf} onChange={(e) => setNeuf(e.target.value)} placeholder={sansTitre || "Ajouter une chose à faire"} aria-label="Ajouter une chose à faire" maxLength={300} data-testid="geste-tache" /><button aria-label="Ajouter"><IoAdd size={20} /></button></form></div>;
}
const Ligne = ({ I = IoChevronForward, t, s, onClick, id, disabled }) => <button className="gs-l pb-l" onClick={onClick} disabled={disabled} data-testid={id}><I size={20} aria-hidden="true" /><span><b>{t}</b>{s && <small>{s}</small>}</span></button>;

function Oeuvre({ w, at, ouvrirVue, ouvrirFiche, versGeste, setEtape }) {
  const qc = useQueryClient(); const { c, o, ms } = w; const [att, setAtt] = useState(false); const [quand, setQuand] = useState(null); const [retire, setRetire] = useState(false); const [vient, setVient] = useState(false);
  const relire = () => qc.invalidateQueries({ queryKey: ["creations"] });
  const agit = async (f, rate) => { if (att) return; setAtt(true); try { await f(); } catch (e) { erreur(e, rate); } setAtt(false); };
  const manuscrit = () => ouvrirVue({ name: "manuscrit", id: ms.id });
  // la page d'un manuscrit qui n'en a pas : en brouillon, déjà reliée des deux côtés
  const prepare = () => { if (o) return ouvrirFiche(o); return agit(async () => { const cats = await listCategories(); const scr = ms.fields.manuscrit.kind === "scenario"; const cat = (cats.find((x) => (scr ? /film|cin/i : /livre|roman/i).test(`${x.key} ${x.label || ""}`)) || cats[0] || { key: "livres" }).key;
    const n = await createCreation({ title: w.titre, category: cat, launch_type: "chapters", unit_label: scr ? "Scénario" : "", univers: at.universes.find((u) => u.id === ms.universe_id)?.name || "", brouillon: true, chapters: [], episodes: [], tracks: [] });
    await at.saveItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...ms.fields.manuscrit, creation_id: n.id } } }); await oeuvreFromCreation(at, n, ms.universe_id, true); await relire(); setEtape(n.id, true); }, "Sa page n'a pas pu être préparée. Réessaie."); };
  // un chapitre écrit : la fenêtre de publication s'ouvre dessus, tout de suite
  const chapitre = () => agit(async () => { const M = await import("@/components/atelier/Manuscrit"); const sc = new Map((at.allItems || at.items).filter((i) => i.kind === "scene").map((i) => [i.id, i])); const it = M.msChapters(ms, sc).map((x) => x.it).find((x) => !x.fields?.published && !x.fields?.published_j && w.chaps.find((k) => `msch-${k.id}` === x.id || k.id === x.id)?.ecrit);
    if (!it) return manuscrit(); const f = ms.fields.manuscrit; askPublish(it.id, "chapter", { it, save: M.msSaveNode(at, ms.id), creation_id: f.creation_id || c?.id || "", rating: f.rating ? { rating: f.rating, topics: f.ratingTopics || [], blur: !!f.ratingBlur } : null }); }, "La fenêtre de publication ne s'ouvre pas");
  const va = (k) => (k === "page" ? prepare() : k === "manuscrit" ? manuscrit() : k === "chapitre" ? chapitre() : ouvrirFiche(o, k, c));
  // la règle de la Station : rien ne sort sans dire à partir de quel âge
  const classe = () => { if (c.rating) return true; toast("Dis d'abord à partir de quel âge"); ouvrirFiche(o, "credits", c); return false; };
  const publie = () => classe() && agit(async () => { await setBrouillon(c.id, false); await relire(); setVient(true); setQuand(null); reagir("publie", { titre: c.title, app: "publish" }); }, "La publication n'a pas pu se faire. Rien n'a changé.");
  const retirer = () => agit(async () => { await setBrouillon(c.id, true); await relire(); setRetire(false); setVient(false); toast.success("Elle n'est plus sur ta Station. Tout est gardé ici."); }, "Rien n'a changé. Réessaie.");
  // une date : l'œuvre sortira seule, et les choses à faire qui n'ont pas de jour se répartissent jusque-là
  const dater = (e) => { e.preventDefault(); const d = new Date(quand); if (!quand || Number.isNaN(+d) || d <= new Date()) { toast.error("Choisis une date à venir"); return; }
    if (!classe()) return;
    agit(async () => { await setSortie(c.id, d.toISOString()); const L = w.taches.filter((t) => !t.due), n = Math.max(0, Math.floor((d - Date.now()) / 864e5)); for (let i = 0; i < L.length; i += 1) { const j = new Date(); j.setDate(j.getDate() + Math.round(((i + 1) * n) / (L.length + 1))); await at.saveTask?.({ ...L[i], due: jour(j) }); }
      await relire(); setQuand(null); toast.success(`Elle sortira seule, ${dateDe(d)}`, L.length ? { description: L.length > 1 ? `Tes ${L.length} choses à faire sont réparties d'ici là.` : "Ta chose à faire a son jour." } : undefined); }, "La date n'a pas pu être gardée"); };
  const sansDate = () => agit(async () => { await setSortie(c.id, ""); await relire(); }, "Rien n'a changé. Réessaie.");
  const lien = { item_id: (o || ms)?.id || null, universe_id: (o || ms)?.universe_id || null, group: w.titre.slice(0, 80) };
  const demain = () => { const d = new Date(); d.setDate(d.getDate() + 7); return `${jour(d)}T18:00`; };
  const dit = w.etat === "ligne" ? (vient ? "Elle est sur ta Station." : "Sur ta Station") : w.avenir ? `À venir${c.release_month ? `, ${[c.release_month, c.release_year].filter(Boolean).join(" ")}` : ""}` : w.date ? `Sort ${dateDe(w.date)}, à ${heureDe(w.date)}` : "Toi seul la vois";
  const affiche = <span className="gs-im" style={url(w.im)}>{!w.im && <i>{w.titre[0]}</i>}</span>;
  return <div className="pb-o"><header>{affiche}<div className="pb-t"><h1>{w.titre}</h1><p role="status">{dit}</p>
      {vient && <button className="gs-go" onClick={() => versGeste("promouvoir", "c:" + c.id)} data-testid="pub-connaitre"><IoMegaphoneOutline size={20} aria-hidden="true" />La faire connaître</button>}</div></header>
    <div className="pb-c">
      {w.etat !== "ligne" && !w.avenir && <section><h2>{w.reste.length + w.taches.length ? "Avant de la publier" : "Elle est prête"}</h2>{w.reste.map((r) => <Ligne key={r.k + r.t} t={r.t} onClick={() => va(r.k)} disabled={att} id={`pub-r-${r.k}`} />)}<Taches L={w.taches} at={at} lien={lien} /></section>}
      {(w.etat === "ligne" || w.avenir) && <section><h2>La suite</h2>
        {w.prets.length > 0 && <Ligne I={IoCloudUploadOutline} t={`Publier ${w.prets[0].titre}`} s={w.prets.length > 1 ? `Et ${w.prets.length - 1} autre${w.prets.length > 2 ? "s" : ""} après` : "Déjà écrit"} onClick={chapitre} disabled={att} id="pub-chapitre" />}
        {w.date && <Ligne I={IoCalendarOutline} t={c.next_release.title || "Prochaine sortie"} s={`${dateDe(w.date)}, à ${heureDe(w.date)}`} onClick={() => ouvrirFiche(o, "content", c)} id="pub-date" />}
        {ms ? <Ligne I={IoCreateOutline} t={`Écrire le prochain ${motDe(c) || "chapitre"}`} onClick={manuscrit} id="pub-ecrire" /> : motDe(c) && <Ligne I={IoAdd} t={`Ajouter un ${motDe(c)}`} onClick={() => ouvrirFiche(o, "content", c)} id="pub-ajouter" />}<Taches L={w.taches} at={at} lien={lien} /></section>}
      {c && w.etat !== "ligne" && !w.avenir && <section><h2>Sa sortie</h2><button className="gs-go" onClick={publie} disabled={att} data-testid="pub-publier"><IoCloudUploadOutline size={20} aria-hidden="true" />Publier maintenant</button>
        {quand !== null ? <form className="pb-q" onSubmit={dater}><label>Le jour et l'heure<input type="datetime-local" ref={teinte} value={quand} min={`${jour(new Date())}T00:00`} onChange={(e) => setQuand(e.target.value)} data-testid="pub-quand" /></label><button className="gs-go" disabled={att} data-testid="pub-dater">Garder cette date</button><button type="button" className="pb-non" onClick={() => setQuand(null)}>Annuler</button></form>
          : <><Ligne I={IoCalendarOutline} t={w.date ? "Changer la date" : "Choisir une date"} s="Elle sortira seule ce jour-là" onClick={() => setQuand(w.date ? `${jour(new Date(w.date))}T${new Date(w.date).toTimeString().slice(0, 5)}` : demain())} id="pub-choisir" />{w.date && <Ligne I={IoClose} t="Enlever la date" onClick={sansDate} disabled={att} id="pub-sans" />}</>}</section>}
      {c && <section><h2>Sa page</h2>{w.etat === "ligne" && !vient && <Ligne I={IoMegaphoneOutline} t="La faire connaître" s="Lien, visuels, annonce" onClick={() => versGeste("promouvoir", "c:" + c.id)} id="pub-connaitre" />}<Ligne I={IoOpenOutline} t="Modifier sa page" onClick={() => ouvrirFiche(o, "", c)} id="pub-fiche" />{ms && w.etat !== "ligne" && <Ligne I={IoCreateOutline} t="Ouvrir le manuscrit" onClick={manuscrit} id="pub-ms" />}
        {!c.brouillon && <><Ligne I={IoEyeOutline} t="La voir sur ma Station" onClick={() => goStation(`/oeuvre/${c.id}`)} id="pub-voir" />{retire ? <div className="pb-q" role="group" aria-label="Retirer de la Station"><p>Plus personne ne la verra. Tes textes et ses chapitres restent ici.</p><button className="gs-go" onClick={retirer} disabled={att} data-testid="pub-retirer-oui">La retirer</button><button className="pb-non" onClick={() => setRetire(false)}>La laisser en ligne</button></div> : <Ligne I={IoClose} t="La retirer de ma Station" onClick={() => setRetire(true)} id="pub-retirer" />}</>}</section>}
    </div></div>;
}

export default function Publier({ at, apps, ouvrirApp, ouvrirVue, nouvelleOeuvre, onFocus, versGeste, etape, setEtape }) {
  const { W, libres } = useOeuvres(at); const [fiche, editeur] = useOuvrirOeuvre(at, ouvrirVue); const [tout, setTout] = useState(false);
  const ouvrirFiche = (o, sec, c) => fiche(o?.fields?.creation_id ? o : c ? { fields: { creation_id: c.id } } : o, sec || undefined);
  const w = etape ? W.find((x) => x.id === etape || x.o?.id === etape || x.ms?.id === etape) : null;
  if (w) return <><Oeuvre key={w.id} {...{ w, at, ouvrirVue, ouvrirFiche, versGeste, setEtape }} />{editeur}</>;
  const de = (e) => W.filter((x) => x.etat === e).sort((a, b) => (e === "prevu" ? String(a.date || "9").localeCompare(String(b.date || "9")) : String(b.maj).localeCompare(String(a.maj))));
  const cours = de("cours"), prevu = de("prevu"), ligne = de("ligne"); const n = window.innerWidth < 900 ? 5 : 13;
  const Grille = ({ L, plus }) => <div className="gs-grille pb-g">{L.map((x) => <Tuile key={x.id} t={x.titre} s={suiteDe(x)} im={url(x.im)} onClick={() => setEtape(x.id)} id={`pub-o-${x.id}`} />)}{plus && <button className="gs-t pb-neuve" onClick={() => nouvelleOeuvre?.()} data-testid="pub-nouvelle"><span className="gs-im"><IoAdd size={44} aria-hidden="true" /></span><b>Nouvelle œuvre</b></button>}</div>;
  const V = [["tasks", "Cockpit", "Toutes tes tâches"], ["publish", "Publication", "Chapitre par chapitre"], ["sorties", "Sorties", "Toute une saison"], ["vision", "Vision", "Ton cap"], ["candidatures", "Candidatures", "Prix, festivals"]].filter((x) => apps.includes(x[0]) || x[0] === "publish");
  return <><h1>Tes œuvres</h1>
    <section><h2>En cours</h2><Grille L={tout ? cours : cours.slice(0, n)} plus />{!tout && cours.length > n && <button className="pb-non" onClick={() => setTout(true)} data-testid="pub-tout">Voir les {cours.length - n} autres</button>}</section>
    {prevu.length > 0 && <section><h2>Prévues</h2><Grille L={prevu} /></section>}
    {ligne.length > 0 && <section><h2>Sur ta Station</h2><Grille L={ligne} /></section>}
    <section className="pb-bas"><div><h2>À faire aussi</h2><Taches L={libres.slice(0, 6)} at={at} />{libres.length > 6 && <button className="pb-non" onClick={() => ouvrirApp("tasks")}>Les {libres.length} dans le Cockpit</button>}</div>
      <div><button className="gs-go" onClick={() => onFocus?.()} data-testid="geste-focus"><IoMoonOutline size={19} aria-hidden="true" />Me concentrer</button><div className="gs-liens">{V.map(([k, t, s]) => <button key={k} onClick={() => ouvrirApp(k)}><b>{t}</b><small>{s}</small></button>)}</div></div></section>{editeur}</>;
}
