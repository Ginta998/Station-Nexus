// Le planning, dans Publier (25 déc. 2026) : un mois, tout ce qui a une date, et le geste pour programmer une sortie. Publier n'en montre que la prochaine date.
import { lazy, Suspense, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoCalendarOutline, IoChevronBack, IoChevronForward, IoOpenOutline, IoTrashOutline } from "react-icons/io5";
import { api, createRoadmap, deleteRoadmap, getSettings, listRoadmap, posterUrl, setSortie, updateRoadmap, updateSettings } from "@/lib/api";
import { RATINGS } from "@/components/Classement";
import { confirmer } from "@/components/Engagement";
import { dit } from "@/lib/salle";
import { goStation } from "@/components/atelier/StationLink";
import { teinte } from "@/components/OeuvreSortie";
import { jour } from "./Taches";
import { Tuile, url } from "./gestesCommun";
const GCalPanel = lazy(() => import("@/components/atelier/GCalPanel")); // Google Agenda : il était dans le Cockpit
const Mot = { oeuvre: "Sortie", suite: "Nouvelle partie", annonce: "Évènement", commande: "Commande à rendre", rdv: "Rendez-vous, toi seul le vois", tache: "À faire" };
const dire = (x, o = { weekday: "long", day: "numeric", month: "long" }) => new Date(x + "T12:00").toLocaleDateString("fr-FR", o);
const Maj = (t) => t[0].toUpperCase() + t.slice(1);

const useCalendrier = () => useQuery({ queryKey: ["admin-calendrier"], queryFn: () => api.get("/admin/calendrier").then((r) => r.data), staleTime: 15000 });
export function PortePlanning({ onClick }) {
  const { data = [] } = useCalendrier(); const a = jour(new Date()); const p = data.find((e) => e.le && !e.periode && e.le >= a);
  return <button className="gs-l pl-porte" onClick={onClick} data-testid="pub-planning"><IoCalendarOutline size={30} aria-hidden="true" /><span><b>Planning</b><small>{p ? `${p.titre}, ${dire(p.le)}` : "Choisis quand sortent tes œuvres"}</small></span></button>;
}

export default function Planning({ at, setEtape, surOeuvre, versCommande, versTaches }) {
  const { data = [], isError, refetch } = useCalendrier(); const E = [...data.filter((e) => e.le && !e.periode), ...(at?.records || []).filter((x) => x.rk === "events" && x.date).map((x) => ({ le: x.date, heure: x.time || "", genre: "rdv", titre: x.title, id: x.id, lieu: x.place })), ...(at?.tasks || []).filter((t) => t.due && !t.done).map((t) => ({ le: String(t.due).slice(0, 10), heure: "", genre: "tache", titre: t.title, id: t.id }))].sort((a, b) => (a.le + a.heure).localeCompare(b.le + b.heure)), S = data.filter((e) => e.periode);
  const [m, setM] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); }); const [j, setJ] = useState(""); const [tout, setTout] = useState(false); const auj = jour(new Date());
  const deb = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(); const C = [...Array(deb).fill(""), ...Array.from({ length: n }, (_, i) => jour(new Date(m.getFullYear(), m.getMonth(), i + 1)))]; const cle = jour(m).slice(0, 7);
  const L = j ? E.filter((e) => e.le === j) : E.filter((e) => e.le >= (cle === auj.slice(0, 7) ? auj : cle) && e.le.startsWith(cle)); const im = (e) => (e.cid ? url(posterUrl(e.cid, e.v, 200)) : undefined);
  const aller = (k) => { setJ(""); setM(new Date(m.getFullYear(), m.getMonth() + k, 1)); }; const ouvrir = (e) => (e.cid ? surOeuvre({ cid: e.cid }) : e.genre === "commande" ? versCommande(e.id) : e.genre === "tache" ? versTaches() : setEtape((e.genre === "rdv" ? "annonce:rdv-" : "annonce:") + e.id));
  return <><h1>Planning</h1><section className="pl" data-testid="planning"><header className="pl-h"><h2>{Maj(m.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }))}</h2><button onClick={() => aller(-1)} aria-label="Mois précédent" data-testid="pl-avant"><IoChevronBack size={24} /></button><button onClick={() => aller(1)} aria-label="Mois suivant" data-testid="pl-apres"><IoChevronForward size={24} /></button></header>
    {isError && <p className="mc-p">Tes dates n'arrivent pas. <button className="pb-non" onClick={() => refetch()}>Réessayer</button></p>}
    <div className="pl-c"><div className="pl-g"><div className="pl-s" aria-hidden="true">{["L", "M", "M", "J", "V", "S", "D"].map((x, i) => <span key={i}>{x}</span>)}</div>{C.map((d, i) => { const D = d ? E.filter((e) => e.le === d) : []; const p = D.find((e) => e.cid); return d ? <button key={d} className={`${d === auj ? "auj " : ""}${D.length ? "plein " : ""}${p ? "im" : ""}`} style={p ? im(p) : undefined} aria-pressed={j === d} aria-label={`${dire(d)}${D.length ? ` : ${D.map((e) => e.titre).join(", ")}` : ""}`} onClick={() => setJ(j === d ? "" : d)} data-testid={`pl-${d}`}><b>{Number(d.slice(8))}</b>{D.length > 0 && !p && <i />}{D.length > 1 && <em>{D.length}</em>}</button> : <span key={"v" + i} />; })}</div>
      <div className="pl-l"><h3>{j ? Maj(dire(j)) : "Ce qui arrive"}</h3>{!L.length && <p>{j ? "Rien ce jour-là." : "Rien de prévu ce mois-ci."}</p>}{L.slice(0, tout ? 999 : 6).map((e, i) => { return <button key={i} className="pl-e" onClick={() => ouvrir(e)}><span className="gs-im" style={im(e)}>{!e.cid && <i>{e.titre[0]}</i>}</span><span><b>{e.titre}</b><small>{[Mot[e.genre], e.genre === "suite" && e.oeuvre, !j && dire(e.le, { weekday: "short", day: "numeric", month: "short" }), e.heure, e.lieu].filter(Boolean).join(", ")}</small></span></button>; })}
        {L.length > 6 && <button className="pb-non" onClick={() => setTout(!tout)} data-testid="pl-tout">{tout ? "Replier" : `Tout voir (${L.length})`}</button>}
        {(!j || j >= auj) && <button className="gs-go" onClick={() => setEtape("prog:" + j)} data-testid="pl-programmer"><IoAdd size={22} aria-hidden="true" />{j ? `Programmer le ${dire(j, { day: "numeric", month: "long" })}` : "Programmer une sortie"}</button>}</div></div>
    <div className="mc-l"><button onClick={() => setEtape("annonce:neuf" + j)} data-testid="pl-annonce"><IoAdd size={22} aria-hidden="true" />Ajouter un évènement</button><button onClick={() => goStation("/planning")} data-testid="pl-public"><IoOpenOutline size={20} aria-hidden="true" />Voir ce que voit mon public</button><button onClick={() => setEtape("planning:texte")}>Changer le texte de la page</button></div>
    {S.length > 0 && <section><h2>Sans jour précis</h2>{S.map((e) => <button key={e.id} className="pl-e" onClick={() => ouvrir(e)}><span className="gs-im"><i>{(e.titre || "?")[0]}</i></span><span><b>{e.titre}</b><small>{e.periode}</small></span></button>)}</section>}<Suspense fallback={null}><GCalPanel days={30} discret /></Suspense></section></>;
}

// programmer : quand, puis quelle œuvre. L'œuvre sort seule à l'heure dite.
export function Programmer({ depart, W, avoirPage, surOeuvre, fini }) {
  const qc = useQueryClient(); const dans7 = jour(new Date(Date.now() + 7 * 864e5)); const [le, setLe] = useState(`${depart && depart > jour(new Date()) ? depart : depart || dans7}T18:00`); const [ann, setAnn] = useState(true); const [att, setAtt] = useState("");
  const P = W.filter((w) => ["cours", "prevu"].includes(w.etat)), S = W.filter((w) => w.etat === "ligne" && w.c);
  const [sans, setSans] = useState(null); const choisir = async (w, age = "") => { if (att) return; const d = new Date(le); if (Number.isNaN(+d) || d <= new Date()) { toast.error("Choisis une date et une heure à venir"); return; } setAtt(w.id);
    try { const cid = w.c?.id || (await avoirPage(w)); if (!cid) throw new Error(); const c = w.c || {}; if (!c.rating && !age) { setSans(w); return; }
      if (!(await confirmer({ id: cid, titre: w.titre, mot: "Programmer" }))) return;
      await setSortie(cid, d.toISOString(), ann, age); setSans(null); ["creations", "admin-calendrier"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); toast.success(`« ${w.titre} » sortira toute seule`, { description: d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) }); fini(); }
    catch (e) { toast.error(dit(e, "La sortie n'est pas programmée. Réessaie.")); } finally { setAtt(""); } };
  if (sans) return <><h1>À partir de quel âge ?</h1><p className="mc-p" style={{ marginBottom: 20 }}>« {sans.titre} » sort quand tu l'as dit. Il manque juste ça.</p><div className="mc-f">{RATINGS.map(([k, t, s]) => <button key={k} disabled={!!att} onClick={() => choisir(sans, k)} data-testid={`pg-age-${k}`}><b>{t}</b><span>{s}</span></button>)}</div><div className="mc-l"><button onClick={() => setSans(null)}>Annuler</button></div></>;
  return <><h1>Programmer une sortie</h1><div className="mc-form"><label>Le jour et l'heure<input type="datetime-local" ref={teinte} value={le} min={`${jour(new Date())}T00:00`} onChange={(e) => setLe(e.target.value)} data-testid="pg-quand" /></label><fieldset><legend>D'ici là, ton public</legend><div className="ed-p deux">{[[true, "Voit le compte à rebours"], [false, "Ne voit rien"]].map(([v, t]) => <button type="button" key={t} aria-pressed={ann === v} onClick={() => setAnn(v)} data-testid={v ? "pg-annonce" : "pg-cachee"}>{t}</button>)}</div></fieldset></div>
    <section><h2>Quelle œuvre ?</h2>{P.length ? <div className="gs-grille pb-g">{P.map((w) => <Tuile key={w.id} t={w.titre} s={att === w.id ? "Un instant…" : w.date ? "A déjà une date : elle change" : ""} im={url(w.im)} onClick={() => choisir(w)} id={`pg-o-${w.id}`} />)}</div> : <p className="mc-p">Toutes tes œuvres sont déjà sur ta Station.</p>}</section>
    {S.length > 0 && <section><h2>La suite d'une œuvre en ligne</h2><p className="mc-p" style={{ marginBottom: 16 }}>Un chapitre, un épisode ou un titre se programme sur sa page.</p><div className="gs-rang pb-r">{S.map((w) => <Tuile key={w.id} t={w.titre} s={w.prets.length ? `${w.prets.length} prêt${w.prets.length > 1 ? "s" : ""}` : ""} im={url(w.im)} onClick={() => surOeuvre({ cid: w.c.id })} id={`pg-s-${w.id}`} />)}</div></section>}</>;
}

// ce qui n'est pas une œuvre : un salon, un concert, un tournage. Avec un jour, ou seulement une période.
const VIDE = { creation_id: "", title: "", subtitle: "", description: "", poster: "", date_type: "exact", release_date: "", approx_label: "", approx_date: "" };
export function Annonce({ at, id, fini }) {
  const { data } = useQuery({ queryKey: ["roadmap"], queryFn: listRoadmap }); const neuf = id.startsWith("neuf"); const a = data?.find((x) => x.id === id);
  const rdv = id.startsWith("rdv-") && (at?.records || []).find((x) => x.rk === "events" && x.id === id.slice(4));
  if (rdv) return <Fiche key={id} at={at} rdv={rdv} a={{ ...VIDE, title: rdv.title || "", release_date: rdv.date || "", description: rdv.notes || "" }} id={rdv.id} fini={fini} />;
  if (!neuf && !a) return <><h1>Évènement</h1><p className="mc-p">{data ? "Il n'est plus là." : "Un instant…"}</p></>;
  return <Fiche key={id} at={at} a={neuf ? { ...VIDE, release_date: id.slice(4) } : { ...VIDE, ...a }} id={neuf ? "" : id} fini={fini} />;
}
function Fiche({ at, rdv, a, id, fini }) {
  const [moi, setMoi] = useState(!!rdv); const H0 = !rdv && a.date_type === "exact" && /T\d/.test(a.release_date || "") ? new Date(a.release_date) : null; const [h, setH] = useState(rdv?.time || (H0 ? H0.toTimeString().slice(0, 5) : "")); const [lieu, setLieu] = useState(rdv?.place || "");
  const qc = useQueryClient(); const [f, setF] = useState(H0 ? { ...a, release_date: jour(H0) } : a); const [err, setErr] = useState(""); const [att, setAtt] = useState(false); const [sur, setSur] = useState(false); const set = (k) => (e) => { setErr(""); setF({ ...f, [k]: e.target ? e.target.value : e }); }; const jr = f.date_type === "exact";
  const faire = async (g, mot) => { if (att) return; setAtt(true); try { await g(); ["roadmap", "admin-calendrier"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); toast.success(mot); fini(); } catch (e) { setErr(dit(e, "Ce n'est pas enregistré. Réessaie.")); setAtt(false); } };
  const ok = (e) => { e.preventDefault(); if (moi) { if (!f.title.trim() || !f.release_date) { setErr("Donne-lui un nom et un jour."); return; } faire(() => at.saveRecord("events", { ...(rdv || {}), title: f.title.trim(), date: f.release_date, time: h, place: lieu, notes: f.description }), "C'est dans ton planning"); return; } if (!f.title.trim() && !f.creation_id) { setErr("Donne-lui un nom."); return; } if (jr ? !f.release_date : !f.approx_label.trim()) { setErr(jr ? "Choisis un jour." : "Écris la période, par exemple « Printemps 2027 »."); return; } const { id: _i, created_at: _c, reminder_sent: _r, ...p } = f; if (jr && h) p.release_date = new Date(`${p.release_date}T${h}`).toISOString(); faire(() => (id ? updateRoadmap(id, p) : createRoadmap(p)), "C'est dans ton planning"); };
  return <form className="mc-form" onSubmit={ok} noValidate><h1>{id ? f.title || "Évènement" : "Ajouter un évènement"}</h1>{!id && <p className="mc-p">Un salon, un concert, un rendez-vous. Tes œuvres, elles, y sont déjà.</p>}<label>Son nom<input value={f.title} maxLength={120} onChange={set("title")} data-testid="an-nom" /></label>
    {!id && <fieldset><legend>Qui le voit</legend><div className="ed-p deux">{[[false, "Ton public"], [true, "Toi seul"]].map(([v, t]) => <button type="button" key={t} aria-pressed={moi === v} onClick={() => { setErr(""); setMoi(v); if (v) set("date_type")("exact"); }} data-testid={v ? "an-moi" : "an-public"}>{t}</button>)}</div></fieldset>}
    <fieldset><legend>Quand</legend>{!moi && <div className="ed-p deux">{[["exact", "Un jour"], ["approx", "Une période"]].map(([k, t]) => <button type="button" key={k} aria-pressed={f.date_type === k} onClick={() => set("date_type")(k)} data-testid={`an-${k}`}>{t}</button>)}</div>}{jr ? <input type="date" ref={teinte} aria-label="Le jour" value={f.release_date} onChange={set("release_date")} data-testid="an-jour" /> : <input value={f.approx_label} maxLength={60} aria-label="La période" placeholder="Printemps 2027" onChange={set("approx_label")} data-testid="an-periode" />}</fieldset>
    {jr && <label>À quelle heure <small>si tu veux</small><input type="time" ref={teinte} value={h} onChange={(e) => setH(e.target.value)} data-testid="an-heure" /></label>}
    {moi && <><label>Où <small>un lieu, ou un lien</small><input value={lieu} maxLength={200} onChange={(e) => setLieu(e.target.value)} data-testid="an-lieu" /></label></>}
    <label>Une précision <small>si tu veux</small><textarea rows={3} maxLength={600} value={f.description} onChange={set("description")} /></label>{err && <p className="mc-err" role="alert">{err}</p>}<button className="gs-go mc-go" disabled={att} data-testid="an-ok">Garder</button>
    {id && <div className="mc-l"><button type="button" onClick={() => (sur ? faire(() => (rdv ? at.removeRecord("events", id) : deleteRoadmap(id)), "Il est retiré") : setSur(true))} data-testid="an-retirer"><IoTrashOutline size={19} aria-hidden="true" />{sur ? "Touche encore pour le retirer" : "Retirer"}</button></div>}</form>;
}
export function TextePlanning({ fini }) {
  const qc = useQueryClient(); const { data: s } = useQuery({ queryKey: ["settings"], queryFn: getSettings }); const [t, setT] = useState(null); const [x, setX] = useState(null); const [att, setAtt] = useState(false); if (!s) return <h1>Le texte de la page</h1>;
  const ok = async (e) => { e.preventDefault(); if (att) return; setAtt(true); try { const n = await getSettings(); await updateSettings({ ...n, planning_title: t ?? n.planning_title, planning_intro: x ?? n.planning_intro }); qc.invalidateQueries({ queryKey: ["settings"] }); toast.success("Le texte est changé"); fini(); } catch (r) { toast.error(dit(r, "Ce n'est pas enregistré. Réessaie.")); setAtt(false); } };
  return <form className="mc-form" onSubmit={ok}><h1>Le texte de la page</h1><label>Le titre<input value={t ?? s.planning_title ?? ""} maxLength={80} placeholder="Planning des sorties" onChange={(e) => setT(e.target.value)} /></label><label>Un mot <small>si tu veux</small><textarea rows={4} maxLength={600} value={x ?? s.planning_intro ?? ""} onChange={(e) => setX(e.target.value)} /></label><button className="gs-go mc-go" disabled={att}>Garder</button></form>;
}
