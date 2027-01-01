// Une date de sortie, réglée là où elle s'affiche : depuis le compte à rebours de l'accueil et depuis la page Planning (28 déc. 2026, Brichel).
// d : une date de lib/sorties (œuvre, suite, évènement) ; sans d : choisir d'abord ce qui sort.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoClose, IoArrowBack, IoAdd, IoTrashOutline } from "react-icons/io5";
import { api, createRoadmap, deleteRoadmap, getCreationFull, posterUrl, setSortie, updateCreation, updateRoadmap } from "@/lib/api";
import { aVenir } from "@/lib/sorties";
import { atelierApi, bootstrapAvecAttente, pickItem } from "@/lib/atelier";
import { RATINGS } from "@/components/Classement";
import { confirmer } from "@/components/Engagement";
import { useCouche } from "@/lib/couches";
import { dit } from "@/lib/salle";
import { teinte } from "@/components/OeuvreSortie";
import { jour } from "@/components/atelier/nexusos/Taches";
import Prevenir, { DEFAUT, utiles } from "./Prevenir";
import "./planning.css";

const VIDE = { creation_id: "", title: "", subtitle: "", description: "", poster: "", date_type: "exact", release_date: "", approx_label: "", approx_date: "" };
const CLE = { chapter: "chapters", episode: "episodes", track: "tracks" };
// la suite d'une œuvre : sa date vit sur l'œuvre, et dans le Manuscrit quand le texte en vient
async function changerSuite(d, iso) {
  const full = await getCreationFull(d.it.id), k = CLE[d.unit] || Object.values(CLE).find((x) => (full[x] || []).some((u) => u.id === d.uid)); const L = full[k] || [], i = d.uid ? L.findIndex((u) => u.id === d.uid) : d.index - 1; if (!L[i]) throw new Error("absent"); const uid = L[i].id;
  await updateCreation(d.it.id, { ...full, [k]: L.map((u, n) => (n === i ? { ...u, release_at: iso } : u)) }, true);
  try { const items = (await bootstrapAvecAttente())?.items || []; for (const it of items) { const M = it.fields?.manuscrit; if (M?.creation_id === d.it.id && (M.plan || []).some((x) => x.published?.chapter_id === uid)) await atelierApi.updateItem(it.id, pickItem({ ...it, fields: { ...it.fields, manuscrit: { ...M, plan: M.plan.map((x) => (x.published?.chapter_id === uid ? { ...x, published: { ...x.published, release_at: iso } } : x)) } } })); } } catch (_) { /* la Station fait foi */ }
}

export default function ReglerSortie({ d = null, le = null, creations = [], onClose, versPage, prochaine = null, neuve = null, annoncer }) {
  const qc = useQueryClient(); const [x, setX] = useState(d); const [sort, setSort] = useState(false); const R = useRef(null);
  const fermer = () => { setSort(true); setTimeout(onClose, 180); };
  const retour = () => { if (!d && x) { setX(null); return false; } fermer(); return true; }; const rr = useRef(retour); rr.current = retour;
  useCouche(true, () => rr.current());
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); rr.current(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, []);
  const relire = () => Promise.all(["creations", "sorties", "roadmap", "admin-calendrier", "creation"].map((k) => qc.invalidateQueries({ queryKey: [k] })));
  const P = creations.filter((c) => c.brouillon || aVenir(c));
  return createPortal(<div className={"rgs-v" + (sort ? " sort" : "")} onPointerDown={(e) => { if (e.target === e.currentTarget) fermer(); }}><div className="rgs" role="dialog" aria-modal="true" aria-label="La date de sortie" ref={R} data-testid="regler-sortie">
    <header><button type="button" onClick={() => rr.current()} aria-label={!d && x ? "Revenir" : "Fermer"} data-testid="rgs-fermer">{!d && x ? <IoArrowBack size={22} /> : <IoClose size={24} />}</button><h2>{x ? x.titre || "Un évènement" : (prochaine || neuve ? "Les sorties" : "Qu'est-ce qui sort ?")}</h2></header>
    {x ? <Fiche key={x.cle} d={x} jourVoulu={le} fini={async () => { await relire(); fermer(); }} versPage={versPage} /> : <div className="rgs-c">
      {prochaine && <button type="button" className="rgs-l" onClick={() => setX(prochaine.cachee ? { ...prochaine, montrer: true } : prochaine)} data-testid="rgs-prochaine"><span><b>{prochaine.titre}</b><small>La prochaine sortie{prochaine.at ? `, ${new Date(prochaine.at).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}` : ""}</small></span></button>}
      {neuve?.it && annoncer && <button type="button" className="rgs-l" onClick={() => { fermer(); setTimeout(annoncer, 200); }} data-testid="rgs-annoncer"><span><b>Annoncer {neuve.it.title}</b><small>Ta dernière sortie, montrée à la une</small></span></button>}
      {(prochaine || neuve) && P.length > 0 && <p className="rgs-p">Donner une date à une œuvre</p>}
      {P.length > 0 && <div className="rgs-g">{P.map((c) => <button type="button" key={c.id} onClick={() => setX({ cle: "o" + c.id, genre: "oeuvre", it: c, at: c.sort_le || "", titre: c.title, cachee: !aVenir(c) })} data-testid={`rgs-o-${c.id}`}><span style={c.has_poster ? { backgroundImage: `url(${posterUrl(c.id, c.updated_at, 300)})` } : undefined}>{!c.has_poster && (c.title || "?")[0]}</span><b>{c.title}</b></button>)}</div>}
      <button type="button" className="rgs-l" onClick={() => setX({ cle: "neuf", genre: "event", e: VIDE, titre: "" })} data-testid="rgs-autre"><IoAdd size={24} aria-hidden="true" /><span><b>Autre chose</b><small>Un salon, un concert, une annonce</small></span></button>
    </div>}</div></div>, document.body);
}

function Fiche({ d, jourVoulu, fini, versPage }) {
  const ev = d.genre === "event", oe = d.genre === "oeuvre", c = d.it; const t0 = d.at ? new Date(d.at) : null; const s7 = new Date(Date.now() + 7 * 864e5);
  const [le, setLe] = useState(jour(jourVoulu || t0 || s7)); const [h, setH] = useState(d.jour ? "" : t0 ? t0.toTimeString().slice(0, 5) : "18:00");
  const [vu, setVu] = useState(oe ? !!d.montrer || !(d.cachee && c.sort_le) : true); const [age, setAge] = useState(""); const [nom, setNom] = useState(d.e?.title || ""); const [mot, setMot] = useState(ev ? d.e?.description || "" : oe ? c.sortie_mot || "" : d.texte || ""); const [rap, setRap] = useState(() => (ev ? d.e?.rappels || (d.e?.id ? ["veille"] : DEFAUT) : oe ? (d.montrer && !c.rappels?.includes("veille") ? DEFAUT : c.rappels || DEFAUT) : d.rappels || DEFAUT));
  const [err, setErr] = useState(""); const [att, setAtt] = useState(false); const [sur, setSur] = useState(false); const nomLu = (ev ? nom.trim() : d.titre) + (d.genre === "suite" && d.index ? `, ${{ chapter: "chapitre", episode: "épisode", track: "titre" }[d.unit] || "suite"} ${d.index}` : ""); const quand = () => new Date(`${le}T${h || "00:00"}`);
  const faire = async (g, bravo, suite) => { if (att) return; setAtt(true); setErr(""); try { await g(); toast.success(bravo, suite ? { description: suite } : undefined); await fini(); } catch (e) { setErr(dit(e, "Ce n'est pas enregistré. Réessaie.")); setAtt(false); } };
  const garder = async (e) => { e.preventDefault(); if (att) return; const q = quand();
    if (Number.isNaN(+q)) { setErr("Choisis un jour."); return; } if (ev && !h ? le < jour(new Date()) : q <= new Date()) { setErr("Cette date est déjà passée. Choisis-en une à venir."); return; }
    if (ev && !nom.trim() && !d.e?.creation_id) { setErr("Donne-lui un nom."); return; } if (oe && !c.rating && !age) { setErr("Il manque l'âge conseillé."); return; }
    const dire = q.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + (h ? ` à ${h.replace(":", " h ")}` : "");
    if (ev) { const { id, created_at, reminder_sent, rappels_le, auto, at, ...p } = { ...VIDE, ...d.e, title: nom.trim(), description: mot.trim(), rappels: utiles(rap, q, !h, false), date_type: "exact", release_date: h ? q.toISOString() : le }; faire(() => (id ? updateRoadmap(id, p) : createRoadmap(p)), "Le compte à rebours est lancé", dire); return; } // eslint-disable-line no-unused-vars
    if (oe) { if (!(c.engage && c.sort_le) && !(await confirmer({ id: c.id, titre: c.title, mot: "Programmer" }))) return; faire(() => setSortie(c.id, q.toISOString(), vu, age, { mot: mot.trim(), rappels: utiles(rap, q, false, !vu) }), vu ? "Le compte à rebours est lancé" : "C'est programmé, toi seul le sais", dire); return; }
    faire(async () => { if (Math.abs(q - new Date(d.at)) > 59e3) await changerSuite(d, q.toISOString()); if (d.uid) await api.put(`/creations/${c.id}/rappel`, { uid: d.uid, mot: mot.trim(), rappels: utiles(rap, q, false, false) }); }, "C'est enregistré", dire); };
  const enlever = () => { if (!sur) { setSur(true); return; } faire(() => (ev ? deleteRoadmap(d.e.id) : setSortie(c.id, "", false)), ev ? "C'est supprimé" : "La date est enlevée", ev ? "" : "L'œuvre redevient un brouillon."); };
  return <form className="rgs-c" onSubmit={garder} noValidate>
    {d.suite && !ev && d.genre === "suite" && <p className="rgs-p">{d.suite}</p>}
    {ev && <label>Son nom<input value={nom} maxLength={120} onChange={(e) => setNom(e.target.value)} placeholder="Convention, concert, annonce" data-testid="rgs-nom" /></label>}
    <div className="rgs-2"><label>Le jour<input type="date" ref={teinte} value={le} min={jour(new Date())} onChange={(e) => { setErr(""); setLe(e.target.value); }} data-testid="rgs-jour" /></label><label>L'heure<input type="time" ref={teinte} value={h} onChange={(e) => { setErr(""); setH(e.target.value); }} required={!ev} data-testid="rgs-heure" /></label></div>
    <label>Quelques mots pour donner envie<textarea rows={3} maxLength={300} value={mot} onChange={(e) => setMot(e.target.value)} placeholder={d.it?.tagline || "Ce que tes abonnés vont découvrir"} data-testid="rgs-mot" /></label>
    {ev && !h && <p className="rgs-p">Sans heure, le compte à rebours va jusqu'au début de ce jour.</p>}
    {oe && <fieldset><legend>Ton public</legend><div className="rgs-d">{[[true, "Voit le compte à rebours"], [false, "Ne voit rien"]].map(([v, t]) => <button type="button" key={t} aria-pressed={vu === v} onClick={() => setVu(v)} data-testid={v ? "rgs-vu" : "rgs-cache"}>{t}</button>)}</div></fieldset>}
    {oe && <p className="rgs-p">{vu ? "Son affiche se montre. Son contenu reste caché, et l'œuvre s'ouvre toute seule à l'heure dite." : "L'œuvre sort toute seule à l'heure dite, sans être annoncée avant."}</p>}
    <Prevenir rap={rap} setRap={setRap} quand={quand()} jour={ev && !h} surprise={oe && !vu} nom={nomLu} mot={mot.trim() || (oe && c.tagline) || ""} cid={ev ? d.e?.id || "" : c.id} aGarder={!ev && !!d.at && !d.montrer && !(oe ? c : d).rappels} />
    {oe && !c.rating && <fieldset><legend>À partir de quel âge ?</legend><div className="rgs-a">{RATINGS.map(([k, t]) => <button key={k} type="button" aria-pressed={age === k} onClick={() => { setErr(""); setAge(k); }} data-testid={`rgs-age-${k}`}>{t}</button>)}</div></fieldset>}
    {err && <p className="rgs-e" role="alert">{err}</p>}
    <button type="submit" className="rgs-ok" disabled={att} data-testid="rgs-garder">{att ? "Un instant…" : "Garder"}</button>
    {((ev && d.e?.id) || (oe && (c.sort_le || !d.cachee))) && <button type="button" className={"rgs-x" + (sur ? " sur" : "")} onClick={enlever} disabled={att} data-testid="rgs-enlever"><IoTrashOutline size={19} aria-hidden="true" />{sur ? (ev ? "Touche encore pour supprimer" : "Touche encore pour enlever la date") : ev ? "Supprimer" : "Enlever la date"}</button>}
    {!ev && versPage && <button type="button" className="rgs-x" onClick={() => versPage(d)} data-testid="rgs-page">{d.genre === "suite" ? "Voir toutes ses dates" : "Ouvrir la page de l'œuvre"}</button>}
  </form>;
}
