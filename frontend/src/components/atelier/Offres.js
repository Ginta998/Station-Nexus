// Mes services (25 déc. 2026) : l'artiste compose tout, quel que soit son métier. Choisir et modifier sont deux écrans.
// Les demandes arrivent ici et sont des discussions : on répond et on livre au même endroit que partout (backend/offres.py).
import { lazy, Suspense, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoCheckmark, IoChatbubbleOutline, IoCopyOutline, IoImageOutline, IoOpenOutline, IoTrashOutline } from "react-icons/io5";
import { api, posterUrl, uploadJournalImage } from "@/lib/api";
import { urlIci } from "@/lib/station";
import { copierTexte } from "@/lib/copier";
import { dit } from "@/lib/salle";
import { METIERS, PRIX, decorDe } from "@/lib/metiers";
import { ouvrirDiscussion } from "@/components/compagnie/etat";
import { goStation } from "@/components/atelier/StationLink";
import { Service } from "@/pages/Travailler";
import { useCreations } from "./nexusos/oeuvres";
import { fond, Porte, Inter } from "./nexusos/gestesCommun";
import "@/pages/travailler.css";
import "./offres.css";
const ChoisirImage = lazy(() => import("@/components/image/ChoisirImage"));

const quand = (d) => { const n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return n <= 0 ? "Aujourd'hui" : n === 1 ? "Hier" : new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); };
export const useOffres = () => useQuery({ queryKey: ["admin-offres"], queryFn: () => api.get("/admin/offres").then((r) => r.data), staleTime: 0, refetchInterval: 20000 });
// une photo de téléphone n'arrive pas entière chez chaque visiteur
const legere = async (f) => { try { const b = await createImageBitmap(f), k = Math.min(1, 1800 / Math.max(b.width, b.height)); if (k === 1 && f.size < 9e5) return f; const c = document.createElement("canvas"); c.width = b.width * k; c.height = b.height * k; c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); return await new Promise((r) => c.toBlob((x) => r(x ? new File([x], "service.jpg", { type: "image/jpeg" }) : f), "image/jpeg", 0.86)); } catch (_) { return f; } };
let brouillon = null; // le service qu'on vient de choisir dans « Que sais-tu faire ? »

function Editeur({ o0, i, page, garder, att, fini }) {
  const [o, setO] = useState(() => ({ titre: "", texte: "", prix_type: "fixe", montant: 0, delai: "", besoin: "", genre: "autre", image: "", oeuvres: [], ...o0 })); const [m, setM] = useState(o0?.montant ? String(o0.montant).replace(".", ",") : "");
  const [img, setImg] = useState(false); const [monte, setMonte] = useState(false); const [sur, setSur] = useState(false); const [err, setErr] = useState(""); const creations = useCreations();
  const pub = creations.filter((c) => !c.brouillon && !c.coming_soon && c.has_poster !== false).slice(0, 24); const maj = (x) => { setErr(""); setO((y) => ({ ...y, ...x })); };
  const montant = Number(m.replace(",", ".")) || 0; const vu = { ...o, montant };
  const prendre = async (x) => { setImg(false); if (typeof x === "string") { maj({ image: x }); return; } setMonte(true); try { maj({ image: (await uploadJournalImage(await legere(x))).url }); } catch (e) { toast.error(dit(e, "L'image n'est pas arrivée. Réessaie.")); } finally { setMonte(false); } };
  const ok = (e) => { e.preventDefault(); if (!o.titre.trim()) { setErr("Donne un nom à ton service."); return; } if (o.prix_type !== "parler" && !montant) { setErr("Écris ton prix, ou choisis « Vous en parlez »."); return; } const L = [...page.offres]; const n = { ...vu, montant: o.prix_type === "parler" ? 0 : montant }; if (i < L.length) L[i] = n; else L.push(n); garder({ ...page, offres: L }, "Ton service est gardé", fini); };
  const retirer = () => { if (!sur) { setSur(true); return; } const L = page.offres.filter((_, j) => j !== i); garder({ ...page, offres: L, ouvert: page.ouvert && L.length > 0 }, "Le service est retiré", fini); };
  return <form className="ed" onSubmit={ok} noValidate data-testid="sv-editeur"><div className="ed-v"><div className="sv"><Service o={vu} onClick={() => setImg(true)} id="ed-carte" /></div><button type="button" className="ed-img" onClick={() => setImg(true)} data-testid="ed-image"><IoImageOutline size={21} aria-hidden="true" />{monte ? "L'image arrive…" : "Changer l'image"}</button></div>
    <div className="ed-f mc-form"><label>Le nom<input value={o.titre} maxLength={80} onChange={(e) => maj({ titre: e.target.value })} data-testid="ed-titre" /></label>
      <label>Ce que la personne reçoit<textarea rows={4} maxLength={600} value={o.texte} onChange={(e) => maj({ texte: e.target.value })} data-testid="ed-texte" /></label>
      <fieldset><legend>Le prix</legend><div className="ed-p">{PRIX.map(([k, t]) => <button type="button" key={k} aria-pressed={o.prix_type === k} onClick={() => maj({ prix_type: k })} data-testid={`ed-p-${k}`}>{t}</button>)}</div>{o.prix_type !== "parler" && <label className="ed-m"><span>En euros</span><input inputMode="decimal" value={m} maxLength={8} onChange={(e) => { setErr(""); setM(e.target.value.replace(/[^\d,.]/g, "")); }} data-testid="ed-montant" /></label>}</fieldset>
      <label>Le délai <small>si tu veux</small><input value={o.delai} maxLength={40} onChange={(e) => maj({ delai: e.target.value })} /></label>
      <label>Ce que tu dois savoir pour commencer <small>si tu veux</small><textarea rows={2} maxLength={300} value={o.besoin} onChange={(e) => maj({ besoin: e.target.value })} data-testid="ed-besoin" /></label>
      {pub.length > 0 && <fieldset><legend>Montre ce que tu as déjà fait</legend><div className="ed-o">{pub.map((c) => { const la = o.oeuvres.includes(c.id); return <button type="button" key={c.id} aria-pressed={la} aria-label={c.title} onClick={() => maj({ oeuvres: la ? o.oeuvres.filter((x) => x !== c.id) : [...o.oeuvres, c.id].slice(-6) })}><img src={posterUrl(c.id, c.updated_at, 200)} alt="" />{la && <i><IoCheckmark size={22} /></i>}</button>; })}</div></fieldset>}
      {err && <p className="mc-err" role="alert">{err}</p>}<button className="gs-go mc-go" disabled={att || monte} data-testid="ed-garder">Garder</button>
      {i < page.offres.length && <div className="mc-l"><button type="button" onClick={retirer} data-testid="ed-retirer"><IoTrashOutline size={19} aria-hidden="true" />{sur ? "Touche encore pour le retirer" : "Retirer ce service"}</button></div>}</div>
    {img && <Suspense fallback={null}><ChoisirImage titre="L'image de ton service" onPrendre={prendre} onClose={() => setImg(false)} /></Suspense>}</form>;
}
function TextePage({ page, garder, att, fini }) {
  const [t, setT] = useState(page.titre || ""); const [x, setX] = useState(page.mot || "");
  return <form className="mc-form" onSubmit={(e) => { e.preventDefault(); garder({ ...page, titre: t, mot: x }, "Le texte est changé", fini); }}><h1>Le texte de la page</h1><label>Le titre <small>vide, il dit « Travailler avec » et ton nom</small><input value={t} maxLength={80} onChange={(e) => setT(e.target.value)} data-testid="sv-titre" /></label><label>Un mot pour ceux qui arrivent <small>si tu veux</small><textarea rows={4} maxLength={600} value={x} onChange={(e) => setX(e.target.value)} /></label><button className="gs-go mc-go" disabled={att}>Garder</button></form>;
}
function Demande({ d }) {
  const qc = useQueryClient(); const [sur, setSur] = useState(false); const fait = async (f, mot) => { try { await f(); qc.invalidateQueries({ queryKey: ["admin-offres"] }); qc.invalidateQueries({ queryKey: ["admin-soutien"] }); if (mot) toast.success(mot); } catch (e) { toast.error(dit(e, "Ça n'est pas passé. Réessaie.")); } };
  const parler = () => { ouvrirDiscussion({ fil: d.id, plein: true }); setTimeout(() => qc.invalidateQueries({ queryKey: ["admin-offres"] }), 2500); };
  return <article className="dm" data-testid={`ofr-d-${d.id}`}><button className="dm-t" onClick={parler}><span><b>{d.nom}</b><small>{[d.titre, d.prix, quand(d.cree)].filter(Boolean).join(", ")}</small><em>{d.message}</em></span>{d.neufs > 0 && <i>{d.neufs}</i>}</button>
    <div className="mc-l"><button onClick={parler} data-testid={`ofr-parler-${d.id}`}><IoChatbubbleOutline size={20} aria-hidden="true" />Répondre</button><button onClick={() => fait(() => api.put(`/admin/offres/demandes/${d.id}`, { etat: d.etat === "faite" ? "encours" : "faite" }))}><IoCheckmark size={21} aria-hidden="true" />{d.etat === "faite" ? "Reprendre" : "C'est terminé"}</button><button onClick={() => (sur ? fait(() => api.delete(`/admin/offres/demandes/${d.id}`), "La demande est retirée") : setSur(true))}><IoTrashOutline size={19} aria-hidden="true" />{sur ? "Touche encore pour retirer" : "Retirer"}</button></div></article>;
}

export default function Offres({ etape, setEtape, recule }) {
  const qc = useQueryClient(); const [att, setAtt] = useState(false); const { data, isError, refetch } = useOffres();
  if (!data) return <><h1>Mes services</h1>{isError ? <button className="gs-go mc-go" onClick={() => refetch()}>Réessayer</button> : <p className="mc-p">Un instant…</p>}</>;
  const { page, demandes } = data; const lien = urlIci("/services");
  const garder = async (p, mot, fini) => { if (att) return; setAtt(true); try { const r = (await api.put("/admin/offres", p)).data; qc.setQueryData(["admin-offres"], (x) => ({ ...x, page: r })); ["offres", "admin-soutien"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); if (mot) toast.success(mot); fini?.(); } catch (e) { toast.error(dit(e, "Ce n'est pas enregistré. Réessaie.")); } finally { setAtt(false); } };
  const neuf = (o) => { brouillon = o; setEtape(`services:s${page.offres.length}`); }; const e = etape || "services";
  if (e === "services:texte") return <TextePage page={page} garder={garder} att={att} fini={recule} />;
  if (e === "services:neuf") return <><h1>Que sais-tu faire ?</h1><div className="gs-portes mt" style={{ "--n": 4 }}>{METIERS.map(([k, t, , L], i) => <Porte key={k} i={i} im={fond(decorDe(k))} t={t} onClick={() => (L.length ? setEtape(`services:m-${k}`) : neuf({ genre: k }))} id={`mt-${k}`} />)}</div></>;
  if (e.startsWith("services:m-")) { const g = e.slice(11); const M = METIERS.find((x) => x[0] === g) || METIERS[0]; return <><h1>{M[1]}</h1><div className="mc-f">{M[3].map((t) => <button key={t} onClick={() => neuf({ genre: g, titre: t })} data-testid={`mt-x-${M[3].indexOf(t)}`}><b>{t}</b></button>)}<button onClick={() => neuf({ genre: g })} data-testid="mt-autre"><b><IoAdd size={22} aria-hidden="true" />Autre chose</b></button></div></>; }
  if (e.startsWith("services:s")) { const i = Number(e.slice(10)); return <><h1>{page.offres[i] ? page.offres[i].titre : "Ton service"}</h1><Editeur key={i} i={i} o0={page.offres[i] || brouillon} page={page} garder={garder} att={att} fini={() => { brouillon = null; if (page.offres[i]) recule(); else setEtape("services", true); }} /></>; }
  const G = [["Nouvelles demandes", demandes.filter((d) => d.etat === "nouvelle")], ["En cours", demandes.filter((d) => d.etat === "encours")], ["Terminées", demandes.filter((d) => d.etat === "faite")]].filter(([, L]) => L.length);
  return <div data-testid="offres"><h1>Mes services</h1>
    {G.map(([t, L]) => <section key={t}><h2>{t}</h2>{L.map((d) => <Demande key={d.id} d={d} />)}</section>)}
    <section>{G.length > 0 && <h2>Ce que je propose</h2>}{!page.offres.length && <p className="mc-p" style={{ marginBottom: 22 }}>Dis ce que tu sais faire. On te le demande depuis ta Station, et vous en parlez ici.</p>}
      <div className="sv"><div className="sv-mes">{page.offres.map((o, i) => <Service key={o.id || i} o={o} onClick={() => setEtape(`services:s${i}`)} id={`sv-mien-${i}`} />)}{page.offres.length < 12 && <button type="button" className="sv-plus" onClick={() => setEtape("services:neuf")} data-testid="sv-ajouter"><IoAdd size={44} aria-hidden="true" /><b>{page.offres.length ? "Un autre service" : "Mon premier service"}</b></button>}</div></div></section>
    {page.offres.length > 0 && <section><Inter t="Ma page" s={page.ouvert ? "Ton public voit tes services et peut t'écrire." : "Personne ne voit encore tes services."} on={page.ouvert} att={att} onChange={(v) => garder({ ...page, ouvert: v })} id="sv-ouvert" />
      <div className="mc-l">{page.ouvert && <button onClick={async () => { (await copierTexte(lien)) ? toast.success("Lien copié") : toast(lien, { duration: 9000 }); }} data-testid="ofr-lien"><IoCopyOutline size={20} aria-hidden="true" />Copier le lien</button>}{page.ouvert && <button onClick={() => goStation("/services")} data-testid="ofr-voir"><IoOpenOutline size={20} aria-hidden="true" />Voir la page</button>}<button onClick={() => setEtape("services:texte")} data-testid="ofr-texte">Changer le texte</button></div>
      <p className="mc-p petit">Le paiement ne passe pas encore par la Station : vous le réglez entre vous.</p></section>}</div>;
}
