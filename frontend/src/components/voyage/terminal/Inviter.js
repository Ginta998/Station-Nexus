// Inviter quelqu'un dans son Atelier : avec une Station (son adresse) ou sans (un lien à garder). Le visa dit ce qu'il ouvre,
// combien de temps, et si l'on entre quand l'hôte est absent. Une question par écran.
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { IoArrowBack, IoClose, IoCopyOutline, IoShareOutline, IoNotificationsOutline, IoKeyOutline } from "react-icons/io5";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { decorOf } from "@/lib/decors";
import { urlIci } from "@/lib/station";
import { dit } from "@/lib/salle";
import { VisaCodex, VisaImage, Sceau, HoloDefs } from "./Objets";
import { NOMV, DITV, phDuree, rg, son, sonScan } from "./base";
import "@/components/atelier/codex.css";
import "./terminal.css";
import "./inviter.css";

const fond = (k) => { const d = decorOf(k); return d ? { backgroundImage: `url(${d.full || d.thumb})` } : undefined; };
export const lienVisa = (cle) => urlIci(`/voyage/v/${cle}`);
export const copier = async (t, ok = "Lien copié") => { try { await navigator.clipboard.writeText(t); toast.success(ok); } catch (_) { toast(t, { duration: 9000 }); } };
export const partagerLien = async (nom, cle) => { const url = lienVisa(cle); if (navigator.share) { try { await navigator.share({ title: "Ton visa", text: `${nom}, voici ton visa pour mon Atelier. Garde ce lien : il t'ouvre la porte à chaque fois.`, url }); return; } catch (e) { if (e?.name === "AbortError") return; } } copier(url); };
export const ACC = { sonne: ["Il faut sonner", "Tu ouvres à chaque fois", IoNotificationsOutline], cles: ["Les clés", "Entrer même quand tu n'es pas là", IoKeyOutline] };

const Choix = ({ L, on, id }) => <div className={"iv-portes" + (L.length === 5 ? " cinq" : "")}>{L.map(([k, t, s, im, cadre]) => <button key={k} type="button" onClick={() => on(k)} data-testid={`${id}-${k}`}><i style={{ ...fond(im), ...cadre }} aria-hidden="true" /><span><b>{t}</b><small>{s}</small></span></button>)}</div>;

export default function Inviter({ onFermer }) {
  const [e, setE] = useState("qui"); const [h, setH] = useState([]); const [c, setC] = useState({ sans: true, nom: "", email: "", quoi: "", niveau: "ensemble", duree: "30j", acces: "sonne", oeuvre: null }); const [att, setAtt] = useState(false); const [fait, setFait] = useState(null); const [q, setQ] = useState("");
  const va = (x) => { setH((y) => [...y, e]); setE(x); son("hover", { gain: 0.5 }); }; const recule = () => { if (!h.length) return onFermer(); setE(h[h.length - 1]); setH(h.slice(0, -1)); return undefined; };
  const { data: at } = useQuery({ queryKey: ["iv-atelier"], enabled: e === "oeuvre", queryFn: () => api.get("/atelier/bootstrap").then((r) => r.data) }); const { data: mq } = useQuery({ queryKey: ["iv-mq"], enabled: e === "oeuvre", queryFn: () => api.get("/maquettes").then((r) => r.data) });
  useEffect(() => { const f = (x) => { if (x.key === "Escape") { x.stopPropagation(); onFermer(); } }; window.addEventListener("keydown", f, true); return () => window.removeEventListener("keydown", f, true); }, [onFermer]);
  const oeuvres = useMemo(() => { const I = (at?.items || []).filter((i) => i.title && !i.fields?.template && !i.fields?.vision && !i.fields?.alexandrie && i.kind !== "file"); const L = [...I.filter((i) => i.fields?.manuscrit).map((i) => ({ id: i.id, t: i.title, s: "Manuscrit", m: 1 })), ...(mq || []).map((m) => ({ id: "mq:" + m.id, t: m.titre, s: "Maquette", m: 1 })), ...I.filter((i) => !i.fields?.manuscrit).map((i) => ({ id: i.id, t: i.title, s: "Page" }))]; const k = q.trim().toLowerCase(); return L.filter((x) => !k || x.t.toLowerCase().includes(k)).slice(0, 80); }, [at, mq, q]);
  const nom = c.sans ? c.nom.trim() : c.email.trim();
  const delivrer = async () => { if (att) return; setAtt(true); const corps = { niveau: c.niveau, duree: c.duree, acces: c.acces, oeuvre: c.oeuvre?.id || "" };
    try { const r = c.sans ? await api.post("/admin/voyage-lien", { ...corps, prenom: c.nom.trim() }) : await api.post("/admin/voyage/inviter", { ...corps, email: c.email.trim() }); sonScan(0.8); setTimeout(() => son("grant", { gain: 1.1 }), 700); setFait(r.data); window.dispatchEvent(new Event("nx-visas")); } catch (x) { toast.error(dit(x, "Le visa n'a pas pu être délivré. Réessaie.")); } setAtt(false); };
  let corps, titre;
  if (fait) { titre = c.sans ? `Le visa de ${fait.user_name}` : "Le visa est ouvert"; corps = <div className="iv-fait"><VisaImage className="pose" niveau={fait.niveau} oeuvre={c.oeuvre?.t} nom={fait.user_name} dit={phDuree(c.duree)}><span className="vsa-sceau"><Sceau st="ta-station" nom="Ta Station" niveau={fait.niveau} date={fait.debut || fait.cree} taille={132} neuf coul="#fff" /></span></VisaImage>
    {fait.cle ? <><p>Envoie ce lien à {fait.user_name}, et à personne d'autre : il ouvre ton Atelier à qui le possède. Il sert à chaque visite, sans compte.</p><button type="button" className="iv-go" onClick={() => partagerLien(fait.user_name, fait.cle)} data-testid="iv-envoyer"><IoShareOutline size={21} />Envoyer le lien</button><button type="button" className="iv-lien" onClick={() => copier(lienVisa(fait.cle), `Lien de ${fait.user_name} copié`)} data-testid="iv-copier" data-lien={lienVisa(fait.cle)}><IoCopyOutline size={19} />Copier</button></> : <p>{fait.user_name} le trouve dans son passeport, sur sa Station.</p>}
    <button type="button" className="iv-lien" onClick={onFermer}>Terminer</button></div>; }
  else if (e === "qui") { titre = "Qui veux-tu inviter ?"; corps = <Choix id="iv" on={(k) => { setC({ ...c, sans: k === "sans" }); va("nom"); }} L={[["sans", "Sans Station", "Un lien suffit", "nostalgie-008"], ["avec", "Avec une Station", "Vos Stations se relient", "nostalgie-068"]]} />; }
  else if (e === "nom") { titre = c.sans ? "Quel est son prénom ?" : "Quelle est l'adresse de son compte ?"; corps = <form className="iv-nom" onSubmit={(x) => { x.preventDefault(); if (nom && (c.sans || nom.includes("@"))) va("quoi"); }}><input autoFocus value={c.sans ? c.nom : c.email} type={c.sans ? "text" : "email"} maxLength={c.sans ? 60 : 200} autoComplete="off" onChange={(x) => setC({ ...c, [c.sans ? "nom" : "email"]: x.target.value })} placeholder={c.sans ? "Lina" : "son adresse e-mail"} aria-label={titre} data-testid="iv-nom" /><button className="iv-go" disabled={!nom || (!c.sans && !nom.includes("@"))} data-testid="iv-suite">Continuer</button></form>; }
  else if (e === "quoi") { titre = `Quel visa pour ${c.sans ? nom : "ton invité"} ?`; corps = <Choix id="iv" on={(k) => { setC({ ...c, quoi: k, niveau: { tout: "ensemble", voir: "regard" }[k] || (k === "oeuvre" ? "notes" : k), oeuvre: null }); va(k === "oeuvre" ? "oeuvre" : "acces"); }} L={[["tout", NOMV.ensemble, DITV.hote.ensemble, "nocturne-092", { backgroundSize: "150%", backgroundPosition: "2% 85%" }], ["coulisses", NOMV.coulisses, DITV.hote.coulisses, "hiver-026"], ["notes", NOMV.notes, DITV.hote.notes, "estampe-008", { backgroundPosition: "50% 84%" }], ["voir", NOMV.regard, DITV.hote.regard, "vienne-022", { backgroundPosition: "50% 78%" }], ["oeuvre", "Une seule œuvre", "Rien d'autre", "vienne-035", { backgroundPosition: "50% 38%" }]]} />; }
  else if (e === "oeuvre") { titre = "Laquelle ?"; corps = <div className="iv-oeuvres"><input value={q} onChange={(x) => setQ(x.target.value)} placeholder="Chercher" aria-label="Chercher une œuvre" />{oeuvres.map((x) => <button type="button" key={x.id} onClick={() => { setC({ ...c, oeuvre: x }); va("acces"); }} data-testid={`iv-o-${x.id}`}><b>{x.t}</b><small>{x.s}</small></button>)}{at && mq && !oeuvres.length && <p>Rien à ce nom dans ton Atelier.</p>}</div>; }
  else if (e === "acces") { titre = "Et quand tu n'es pas là ?"; corps = <Choix id="iv" on={(k) => { setC({ ...c, acces: k }); va("visa"); }} L={[["sonne", ACC.sonne[0], ACC.sonne[1], "vienne-015"], ["cles", ACC.cles[0], ACC.cles[1], "licinio-38"]]} />; }
  else { titre = "Son visa"; corps = <div className="iv-visa"><VisaCodex cote="hote" titre={c.sans ? "Titre de séjour" : "Visa"} champs={[["Pour", nom], ["Entrée", ACC[c.acces][0]], ...(c.oeuvre ? [["Ouvre", c.oeuvre.t]] : [])]} niveau={c.niveau} duree={c.duree} edit qui={c.sans ? nom : "Ton invité"} oeuvre={c.oeuvre?.t} onNiveau={(n) => { if (c.oeuvre && rg(n) > 1) toast("Pour une seule œuvre : la lire, ou y laisser un mot"); else setC({ ...c, niveau: n }); }} onDuree={(d) => setC({ ...c, duree: d })} /><button type="button" className="iv-go" disabled={att} onClick={delivrer} data-testid="iv-delivrer">Tamponner son visa</button></div>; }
  return createPortal(<div className="vtm vtm-couche"><div className="iv cp" role="dialog" aria-label={titre} data-prive data-testid="iv"><HoloDefs /><header>{!fait && <button type="button" className="iv-lien" onClick={recule}><IoArrowBack size={20} />{h.length ? "Retour" : "Fermer"}</button>}<span /><button type="button" className="cp-ic" onClick={onFermer} aria-label="Fermer"><IoClose size={23} /></button></header><div className="iv-in" key={e + !!fait}><h1>{titre}</h1>{corps}</div></div></div>, document.body);
}
