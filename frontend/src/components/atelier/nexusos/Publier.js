// Publier (24 déc., Brichel) : « avoir ses créations, publiées, pas publiées, et pouvoir gérer leur publication », avec ce qu'il reste à faire.
// C'est LA page de toutes les œuvres : elle remplace les anciennes pages Créations et Publication. Toucher une affiche ouvre la page de l'œuvre
// (OeuvreFiche), la même que partout ailleurs. Rien ne se fait à deux endroits.
// 25 déc. : courte. Au téléphone, chaque groupe est une rangée qui glisse ; « Tout voir » la déplie.
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd } from "react-icons/io5";
import { donnerPage } from "@/lib/oeuvreManuscrit";
import { Tuile, url } from "./gestesCommun";
import { useOeuvres, suiteDe } from "./oeuvres";
import { Taches } from "./Taches";
import CreditsRecus from "./CreditsRecus";
import Planning, { Annonce, PortePlanning, Programmer, TextePlanning } from "./Planning";

const date = (a, b) => String(a.date || "9").localeCompare(String(b.date || "9"));
const frais = (a, b) => String(b.maj).localeCompare(String(a.maj));
export default function Publier({ at, apps, ouvrirApp, ouvrirVue, nouvelleOeuvre, onFocus, surOeuvre, etape, setEtape, recule, versCommande }) {
  const qc = useQueryClient(); const { W, libres } = useOeuvres(at); const [tout, setTout] = useState(""); const [att, setAtt] = useState("");
  const orphelines = W.filter((w) => w.c && !w.o); // sur la Station, sans dossier dans l'Atelier
  const ouvrir = async (w) => {
    if (w.c) return surOeuvre({ cid: w.c.id }); if (w.o) return surOeuvre({ id: w.o.id }); if (att) return; setAtt(w.id);
    try { const cid = await donnerPage(at, w.ms); await qc.invalidateQueries({ queryKey: ["creations"] }); surOeuvre({ cid }); } catch (_) { toast.error("Sa page ne s'ouvre pas. Réessaie."); }
    setAtt("");
  };
  if (etape === "planning") return <Planning setEtape={setEtape} surOeuvre={surOeuvre} versCommande={versCommande} />;
  if (etape === "planning:texte") return <TextePlanning fini={recule} />;
  if (etape?.startsWith("annonce:")) return <Annonce id={etape.slice(8)} fini={recule} />;
  if (etape?.startsWith("prog:")) return <Programmer depart={etape.slice(5)} W={W} avoirPage={(w) => (w.ms ? donnerPage(at, w.ms) : null)} surOeuvre={surOeuvre} fini={recule} />;
  // d'abord ce qui est commencé, puis les idées pas encore touchées ; en ligne, d'abord ce qui a une suite prête
  const G = [["cours", "En cours", W.filter((w) => w.etat === "cours").sort((a, b) => !!(b.c || b.ms) - !!(a.c || a.ms) || frais(a, b))], ["prevu", "Annoncées, sans date", W.filter((w) => w.etat === "prevu" && !w.date).sort(date)],
    ["ligne", "Sur ta Station", W.filter((w) => w.etat === "ligne").sort((a, b) => !!b.prets.length - !!a.prets.length || date(a, b) || frais(a, b))]].filter(([k, , L]) => k === "cours" || L.length);
  const n = window.innerWidth < 900 ? 3 : 7;
  const V = [["detail", "Chapitre par chapitre", "Mettre à jour ce qui a changé", () => ouvrirVue({ name: "publish", detail: 1 })], ["controle", "Contrôle", "Ce qui demande ton attention", () => ouvrirVue({ name: "controle" })], ["focus", "Me concentrer", "Rien d'autre à l'écran", () => onFocus?.()]];
  if (at.items?.length > 0 && orphelines.length) V.push(["ramener", orphelines.length > 1 ? `Ramener ${orphelines.length} œuvres` : "Ramener une œuvre", "De ta Station vers l'Atelier", () => ouvrirVue({ name: "rapatriement" })]);
  const Neuve = <button className="gs-t pb-neuve" onClick={() => nouvelleOeuvre?.()} data-testid="pub-nouvelle"><span className="gs-im"><IoAdd size={44} aria-hidden="true" /></span><b>Nouvelle œuvre</b></button>;
  return <><h1>Publier</h1><PortePlanning onClick={() => setEtape("planning")} /><CreditsRecus />
    {G.map(([k, t, L]) => <section key={k}><header className="pb-h"><h2>{t}</h2>{L.length + (k === "cours") > n && <button className="pb-non" onClick={() => setTout(tout === k ? "" : k)} aria-expanded={tout === k} data-testid={`pub-tout-${k}`}>{tout === k ? "Replier" : `Tout voir (${L.length})`}</button>}</header>
      <div className={tout === k ? "gs-grille pb-g" : "gs-rang pb-r"}>{k === "cours" && Neuve}{L.map((x) => <Tuile key={x.id} t={x.titre} s={att === x.id ? "J'ouvre sa page…" : suiteDe(x)} im={url(x.im)} onClick={() => ouvrir(x)} id={`pub-o-${x.id}`} />)}</div></section>)}
    <section className="pb-bas"><div><h2>À faire aussi</h2><Taches L={libres.slice(0, 3)} at={at} />{apps.includes("tasks") && <button className="pb-non" onClick={() => ouvrirApp("tasks")} data-testid="pub-v-tasks">{libres.length > 3 ? `Les ${libres.length} dans le Cockpit` : "Ouvrir le Cockpit"}</button>}</div>
      <div className="gs-liens">{V.map(([k, t, s, f]) => <button key={k} onClick={f} data-testid={{ controle: "creations-controle", ramener: "pub-ramener" }[k] || `pub-v-${k}`}><b>{t}</b><small>{s}</small></button>)}</div></section></>;
}
