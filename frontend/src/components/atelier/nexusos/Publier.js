// Publier (24 déc., Brichel) : « avoir ses créations, publiées, pas publiées, et pouvoir gérer leur publication », avec ce qu'il reste à faire.
// C'est LA page de toutes les œuvres : elle remplace les anciennes pages Créations et Publication. Toucher une affiche ouvre la page de l'œuvre
// (OeuvreFiche), la même que partout ailleurs. Rien ne se fait à deux endroits.
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoDownloadOutline } from "react-icons/io5";
import { createCreation, listCategories } from "@/lib/api";
import { oeuvreFromCreation } from "@/components/atelier/StationLink";
import { Tuile, url } from "./gestesCommun";
import { useOeuvres, suiteDe } from "./oeuvres";
import { Taches } from "./Taches";

export default function Publier({ at, apps, ouvrirApp, ouvrirVue, nouvelleOeuvre, onFocus, surOeuvre }) {
  const qc = useQueryClient(); const { W, libres } = useOeuvres(at); const [tout, setTout] = useState(false); const [att, setAtt] = useState("");
  const orphelines = W.filter((w) => w.c && !w.o); // sur la Station, sans dossier dans l'Atelier
  // un manuscrit qui n'a pas encore de page : elle naît en brouillon, déjà reliée des deux côtés
  const ouvrir = async (w) => {
    if (w.c) return surOeuvre({ cid: w.c.id }); if (w.o) return surOeuvre({ id: w.o.id }); if (att) return; setAtt(w.id);
    try { const { ms } = w; const cats = await listCategories(); const scr = ms.fields.manuscrit.kind === "scenario"; const cat = (cats.find((x) => (scr ? /film|cin/i : /livre|roman/i).test(`${x.key} ${x.label || ""}`)) || cats[0] || { key: "livres" }).key;
      const n = await createCreation({ title: w.titre, category: cat, launch_type: "chapters", unit_label: scr ? "Scénario" : "", univers: at.universes.find((u) => u.id === ms.universe_id)?.name || "", brouillon: true, chapters: [], episodes: [], tracks: [] });
      await at.saveItem({ ...ms, fields: { ...ms.fields, manuscrit: { ...ms.fields.manuscrit, creation_id: n.id } } }); await oeuvreFromCreation(at, n, ms.universe_id, true); await qc.invalidateQueries({ queryKey: ["creations"] }); surOeuvre({ cid: n.id });
    } catch (_) { toast.error("Sa page n'a pas pu être préparée. Réessaie."); }
    setAtt("");
  };
  const de = (e) => W.filter((x) => x.etat === e).sort((a, b) => (e === "prevu" ? String(a.date || "9").localeCompare(String(b.date || "9")) : String(b.maj).localeCompare(String(a.maj))));
  const cours = de("cours"), prevu = de("prevu"), ligne = de("ligne"); const n = window.innerWidth < 900 ? 5 : 13;
  const Grille = ({ L, plus }) => <div className="gs-grille pb-g">{L.map((x) => <Tuile key={x.id} t={x.titre} s={att === x.id ? "J'ouvre sa page…" : suiteDe(x)} im={url(x.im)} onClick={() => ouvrir(x)} id={`pub-o-${x.id}`} />)}{plus && <button className="gs-t pb-neuve" onClick={() => nouvelleOeuvre?.()} data-testid="pub-nouvelle"><span className="gs-im"><IoAdd size={44} aria-hidden="true" /></span><b>Nouvelle œuvre</b></button>}</div>;
  const V = [["tasks", "Cockpit", "Toutes tes tâches", () => ouvrirApp("tasks")], ["sorties", "Sorties", "Toute une saison", () => ouvrirApp("sorties")]].filter((x) => apps.includes(x[0]));
  V.push(["detail", "Chapitre par chapitre", "Mettre à jour ce qui a changé", () => ouvrirVue({ name: "publish", detail: 1 })], ["controle", "Contrôle", "Ce qui demande ton attention", () => ouvrirVue({ name: "controle" })], ["focus", "Me concentrer", "Rien d'autre à l'écran", () => onFocus?.()]);
  return <><h1>Publier</h1>
    {at.items?.length > 0 && orphelines.length > 0 && <button className="gs-l" onClick={() => ouvrirVue({ name: "rapatriement" })} data-testid="pub-ramener"><IoDownloadOutline size={20} aria-hidden="true" /><span><b>{orphelines.length > 1 ? `Ramener ${orphelines.length} œuvres de ta Station` : `Ramener « ${orphelines[0].titre} »`}</b><small>Leurs textes deviennent des manuscrits. Rien ne bouge pour ton public.</small></span></button>}
    <section><h2>En cours</h2><Grille L={tout ? cours : cours.slice(0, n)} plus />{!tout && cours.length > n && <button className="pb-non" onClick={() => setTout(true)} data-testid="pub-tout">Voir les {cours.length - n} autres</button>}</section>
    {prevu.length > 0 && <section><h2>Prévues</h2><Grille L={prevu} /></section>}
    {ligne.length > 0 && <section><h2>Sur ta Station</h2><Grille L={ligne} /></section>}
    <section className="pb-bas"><div><h2>À faire aussi</h2><Taches L={libres.slice(0, 6)} at={at} />{libres.length > 6 && <button className="pb-non" onClick={() => ouvrirApp("tasks")}>Les {libres.length} dans le Cockpit</button>}</div>
      <div className="gs-liens">{V.map(([k, t, s, f]) => <button key={k} onClick={f} data-testid={k === "controle" ? "creations-controle" : `pub-v-${k}`}><b>{t}</b><small>{s}</small></button>)}</div></section></>;
}
