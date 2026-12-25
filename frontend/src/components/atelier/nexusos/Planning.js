// Le planning, dans Publier (25 déc. 2026) : un mois, tout ce qui a une date, et le geste pour programmer une sortie. Publier n'en montre que la prochaine date.
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoCalendarOutline, IoChevronBack, IoChevronForward } from "react-icons/io5";
import { api, posterUrl, setSortie } from "@/lib/api";
import { dit } from "@/lib/salle";
import { goStation } from "@/components/atelier/StationLink";
import { teinte } from "@/components/OeuvreSortie";
import { jour } from "./Taches";
import { Tuile, url } from "./gestesCommun";
const Mot = { oeuvre: "Sortie", suite: "Nouvelle partie", annonce: "Annonce", commande: "Commande à rendre" };
const dire = (x, o = { weekday: "long", day: "numeric", month: "long" }) => new Date(x + "T12:00").toLocaleDateString("fr-FR", o);
const Maj = (t) => t[0].toUpperCase() + t.slice(1);

const useCalendrier = () => useQuery({ queryKey: ["admin-calendrier"], queryFn: () => api.get("/admin/calendrier").then((r) => r.data), staleTime: 15000 });
export function PortePlanning({ onClick }) {
  const { data = [] } = useCalendrier(); const a = jour(new Date()); const p = data.find((e) => e.le >= a);
  return <button className="gs-l pl-porte" onClick={onClick} data-testid="pub-planning"><IoCalendarOutline size={30} aria-hidden="true" /><span><b>Planning</b><small>{p ? `${p.titre}, ${dire(p.le)}` : "Choisis quand sortent tes œuvres"}</small></span></button>;
}

export default function Planning({ setEtape, surOeuvre, versCommande }) {
  const { data: E = [], isError, refetch } = useCalendrier();
  const [m, setM] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); }); const [j, setJ] = useState(""); const auj = jour(new Date());
  const deb = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(); const C = [...Array(deb).fill(""), ...Array.from({ length: n }, (_, i) => jour(new Date(m.getFullYear(), m.getMonth(), i + 1)))]; const cle = jour(m).slice(0, 7);
  const L = j ? E.filter((e) => e.le === j) : E.filter((e) => e.le >= (cle === auj.slice(0, 7) ? auj : cle) && e.le.startsWith(cle)); const im = (e) => (e.cid ? url(posterUrl(e.cid, e.v, 200)) : undefined);
  const aller = (k) => { setJ(""); setM(new Date(m.getFullYear(), m.getMonth() + k, 1)); }; const ouvrir = (e) => (e.cid ? surOeuvre({ cid: e.cid }) : e.genre === "commande" ? versCommande(e.id) : goStation("/planning"));
  return <><h1>Planning</h1><section className="pl" data-testid="planning"><header className="pl-h"><h2>{Maj(m.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }))}</h2><button onClick={() => aller(-1)} aria-label="Mois précédent" data-testid="pl-avant"><IoChevronBack size={24} /></button><button onClick={() => aller(1)} aria-label="Mois suivant" data-testid="pl-apres"><IoChevronForward size={24} /></button></header>
    {isError && <p className="mc-p">Tes dates n'arrivent pas. <button className="pb-non" onClick={() => refetch()}>Réessayer</button></p>}
    <div className="pl-c"><div className="pl-g"><div className="pl-s" aria-hidden="true">{["L", "M", "M", "J", "V", "S", "D"].map((x, i) => <span key={i}>{x}</span>)}</div>{C.map((d, i) => { const D = d ? E.filter((e) => e.le === d) : []; const p = D.find((e) => e.cid); return d ? <button key={d} className={`${d === auj ? "auj " : ""}${D.length ? "plein " : ""}${p ? "im" : ""}`} style={p ? im(p) : undefined} aria-pressed={j === d} aria-label={`${dire(d)}${D.length ? ` : ${D.map((e) => e.titre).join(", ")}` : ""}`} onClick={() => setJ(j === d ? "" : d)} data-testid={`pl-${d}`}><b>{Number(d.slice(8))}</b>{D.length > 0 && !p && <i />}{D.length > 1 && <em>{D.length}</em>}</button> : <span key={"v" + i} />; })}</div>
      <div className="pl-l"><h3>{j ? Maj(dire(j)) : "Ce qui arrive"}</h3>{!L.length && <p>{j ? "Rien ce jour-là." : "Rien de prévu ce mois-ci."}</p>}{L.slice(0, 8).map((e, i) => { return <button key={i} className="pl-e" onClick={() => ouvrir(e)}><span className="gs-im" style={im(e)}>{!e.cid && <i>{e.titre[0]}</i>}</span><span><b>{e.titre}</b><small>{[Mot[e.genre], e.genre === "suite" && e.oeuvre, !j && dire(e.le, { weekday: "short", day: "numeric", month: "short" }), e.heure].filter(Boolean).join(", ")}</small></span></button>; })}
        {(!j || j >= auj) && <button className="gs-go" onClick={() => setEtape("prog:" + j)} data-testid="pl-programmer"><IoAdd size={22} aria-hidden="true" />{j ? `Programmer le ${dire(j, { day: "numeric", month: "long" })}` : "Programmer une sortie"}</button>}</div></div></section></>;
}

// programmer : quand, puis quelle œuvre. L'œuvre sort seule à l'heure dite.
export function Programmer({ depart, W, avoirPage, surOeuvre, fini }) {
  const qc = useQueryClient(); const dans7 = jour(new Date(Date.now() + 7 * 864e5)); const [le, setLe] = useState(`${depart && depart > jour(new Date()) ? depart : depart || dans7}T18:00`); const [ann, setAnn] = useState(false); const [att, setAtt] = useState("");
  const P = W.filter((w) => ["cours", "prevu"].includes(w.etat)), S = W.filter((w) => w.etat === "ligne" && w.c);
  const choisir = async (w) => { if (att) return; const d = new Date(le); if (Number.isNaN(+d) || d <= new Date()) { toast.error("Choisis une date et une heure à venir"); return; } setAtt(w.id);
    try { const cid = w.c?.id || (await avoirPage(w)); if (!cid) throw new Error(); const c = w.c || {}; if (!c.rating) { toast("Dis d'abord à partir de quel âge, puis choisis sa date."); surOeuvre({ cid }); return; }
      await setSortie(cid, d.toISOString(), ann); ["creations", "admin-calendrier"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); toast.success(`« ${w.titre} » sortira toute seule`, { description: d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) }); fini(); }
    catch (e) { toast.error(dit(e, "La sortie n'est pas programmée. Réessaie.")); } finally { setAtt(""); } };
  return <><h1>Programmer une sortie</h1><div className="mc-form"><label>Le jour et l'heure<input type="datetime-local" ref={teinte} value={le} min={`${jour(new Date())}T00:00`} onChange={(e) => setLe(e.target.value)} data-testid="pg-quand" /></label><fieldset><legend>D'ici là, ton public</legend><div className="ed-p deux">{[[false, "Ne voit rien"], [true, "Voit « Bientôt »"]].map(([v, t]) => <button type="button" key={t} aria-pressed={ann === v} onClick={() => setAnn(v)} data-testid={v ? "pg-annonce" : "pg-cachee"}>{t}</button>)}</div></fieldset></div>
    <section><h2>Quelle œuvre ?</h2>{P.length ? <div className="gs-grille pb-g">{P.map((w) => <Tuile key={w.id} t={w.titre} s={att === w.id ? "Un instant…" : w.date ? "A déjà une date : elle change" : ""} im={url(w.im)} onClick={() => choisir(w)} id={`pg-o-${w.id}`} />)}</div> : <p className="mc-p">Toutes tes œuvres sont déjà sur ta Station.</p>}</section>
    {S.length > 0 && <section><h2>La suite d'une œuvre en ligne</h2><p className="mc-p" style={{ marginBottom: 16 }}>Un chapitre, un épisode ou un titre se programme sur sa page.</p><div className="gs-rang pb-r">{S.map((w) => <Tuile key={w.id} t={w.titre} s={w.prets.length ? `${w.prets.length} prêt${w.prets.length > 1 ? "s" : ""}` : ""} im={url(w.im)} onClick={() => surOeuvre({ cid: w.c.id })} id={`pg-s-${w.id}`} />)}</div></section>}</>;
}
