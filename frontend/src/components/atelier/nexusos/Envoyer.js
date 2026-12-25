// Envoyer à quelqu'un (25 déc., Brichel : « une personne, c'est pas clair ; on ne peut pas clairement définir à qui on envoie »).
// Un seul écran : ses contacts en haut (celui qu'on a choisi est écrit dans le titre), un message, la grille des fichiers, et ce qui est déjà parti.
// étapes : gens · gens:QUI · gens:QUI/ID (un lien, pour quelqu'un hors des discussions) · gens:+ (quelqu'un d'autre) ; i:ID part d'un travail déjà choisi et demande seulement à qui.
import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoArrowForward, IoChatbubbleOutline, IoCheckmark, IoClose, IoCopyOutline, IoNotificationsOutline, IoPaperPlaneOutline, IoPersonAddOutline } from "react-icons/io5";
import { posterUrl, mediaUrl, shareLink } from "@/lib/api";
import { atelierApi } from "@/lib/atelier";
import { copierTexte } from "@/lib/copier";
import { urlIci } from "@/lib/station";
import { dit } from "@/lib/salle";
import { cleDe, cp, ouvrirDiscussion, useGens } from "@/components/compagnie/etat";
import { Tete } from "@/components/compagnie/Discussion";
import Fichiers, { nu } from "@/components/compagnie/Fichiers";
import { prevenir } from "@/components/compagnie/prevenir";

const plat = (x) => String(x || "").trim().split(/\s+/)[0].toLowerCase();
const court = (n) => String(n || "").trim().split(/\s+/)[0];
// tout le monde au même endroit : ceux avec qui tu discutes, et ceux qui ont déjà un lien de lecture
function useMonde(ms) {
  const D = useGens().filter((x) => !x.tous);
  const { data: B = [] } = useQuery({ queryKey: ["gens", ms.slice(0, 8).map((m) => m.id).join()], enabled: ms.length > 0, staleTime: 30000, queryFn: async () => (await Promise.all(ms.slice(0, 8).map((m) => atelierApi.betaList(m.id).then((d) => d.invites.filter((i) => !i.revoked).map((i) => ({ i, m, n: d.retours.filter((x) => x.invite_id === i.id).length }))).catch(() => [])))).flat() });
  const L = D.map((x) => ({ k: "d|" + cleDe(x), nom: x.nom, photo: x.photo, la: x.f.la, x, liens: B.filter((b) => plat(b.i.name) === plat(x.nom)) }));
  B.forEach((b) => { if (L.some((p) => plat(p.nom) === plat(b.i.name))) { const p = L.find((y) => plat(y.nom) === plat(b.i.name)); if (!p.x && !p.liens.includes(b)) p.liens.push(b); return; } L.push({ k: "b|" + b.i.name, nom: b.i.name, liens: [b] }); });
  return L;
}
const sous = (p) => { const b = p.liens.find((y) => y.n) || p.liens[0]; return b ? `${b.n ? "T'a répondu sur" : b.i.seen ? "A ouvert" : "N'a pas encore ouvert"} ${b.m.title || "ton texte"}` : p.la ? "Est là en ce moment" : "Dans tes discussions"; };

function QuiEstCe({ monde, choisir }) {
  const [nom, setNom] = useState(""); const [err, setErr] = useState("");
  return <>{monde.length > 0 && <div className="gs-gens">{monde.map((p) => <button type="button" key={p.k} onClick={() => choisir(p.k)} data-testid={`env-${plat(p.nom)}`}><Tete nom={p.nom} photo={p.photo} la={p.la} t={48} /><span><b>{p.nom}</b><small>{sous(p)}</small></span><IoArrowForward size={20} aria-hidden="true" /></button>)}</div>}
    <section><h2>{monde.length ? "Quelqu'un d'autre" : "Écris son prénom"}</h2><form className="gs-ret env-n" onSubmit={(e) => { e.preventDefault(); const n = nom.trim(); if (!n) { setErr("Écris son prénom."); return; } const deja = monde.find((p) => plat(p.nom) === plat(n)); choisir(deja ? deja.k : "n|" + n); }}><label>Son prénom<input value={nom} onChange={(e) => { setNom(e.target.value); setErr(""); }} maxLength={60} autoComplete="off" data-testid="env-prenom" /></label><button className="gs-go" data-testid="env-suite">Continuer</button><p role="alert">{err}</p></form></section></>;
}

// le dernier écran : ce qui part, et vers qui
function Partir({ p, it, ouvrirVue }) {
  const ms = !!it.fields?.manuscrit, n = court(p.nom), titre = it.title || "Sans titre"; const [att, setAtt] = useState(false); const [err, setErr] = useState(""); const [fini, setFini] = useState(""); const [mot, setMot] = useState("");
  const deja = p.liens.find((b) => b.m.id === it.id);
  const oe = !it.kind && it.launch_type !== undefined; // une œuvre de la Station : elle est déjà publique, son lien suffit
  const lien = async () => (oe ? shareLink(it.id) : ms ? `${urlIci()}/beta/${(deja?.i || (await atelierApi.betaInvite(it.id, p.nom))).token}` : `${urlIci()}/d/${(await atelierApi.share(it.id, "comment")).token}`);
  const envoyer = async () => { if (att) return; setAtt(true); setErr("");
    try { const l = await lien(); if (p.x) await p.x.l.v.post("/salle/messages", { fil: p.x.f.fil, texte: `${mot.trim() ? mot.trim() + "\n" : ""}« ${titre} »\n${l}`, image: "" }); setFini(l); } catch (e) { setErr(dit(e, "Ça n'est pas parti. Réessaie.")); } setAtt(false); };
  const passer = async () => { if (navigator.share) { try { await navigator.share({ title: titre, text: `« ${titre} »`, url: fini }); return; } catch (e) { if (e?.name === "AbortError") return; } } copierTexte(fini).then(() => toast.success(`Lien copié : colle-le dans un message à ${n}`)).catch(() => toast.error("Le lien n'a pas pu être copié")); };
  if (fini) return <div className="env-ok" role="status"><IoCheckmark size={34} aria-hidden="true" /><h2>{p.x ? `C'est envoyé à ${p.nom}` : `Le lien ${/^[aeiouyéèêh]/i.test(n) ? "d'" : "de "}${n} est prêt`}</h2><p>{p.x ? `${n} le reçoit dans vos messages et peut te répondre.` : oe ? "Il ouvre directement ton œuvre." : ms ? `Il est à son nom : tu sauras quand ${n} l'ouvre.` : `Colle-le dans un message à ${n}.`}</p>
    {p.x ? <button type="button" className="gs-go" onClick={() => ouvrirDiscussion({ v: p.x.l.v.id, fil: p.x.f.fil })} data-testid="env-discussion"><IoChatbubbleOutline size={19} aria-hidden="true" />Voir la discussion</button> : <button type="button" className="gs-go" onClick={passer} data-testid="env-lien"><IoPaperPlaneOutline size={19} aria-hidden="true" />Envoyer le lien à {n}</button>}</div>;
  return <div className="env-f"><div className="env-q"><Tete nom={p.nom} photo={p.photo} la={p.la} t={60} /><span><small>À</small><b>{p.nom}</b></span></div><p>{oe ? `${n} pourra découvrir « ${titre} » sur ta Station.` : `${n} pourra lire « ${titre} » et te laisser ses retours.`}</p>
    {p.x && <label className="gs-ret">Un mot avec ? <textarea rows={2} value={mot} onChange={(e) => setMot(e.target.value)} maxLength={600} placeholder="Si tu veux" data-testid="env-mot" /></label>}
    <button type="button" className="gs-go" disabled={att} onClick={envoyer} data-testid="env-envoyer"><IoPaperPlaneOutline size={19} aria-hidden="true" />{att ? "Un instant…" : p.x ? `Envoyer à ${n}` : `Préparer le lien pour ${n}`}</button><p role="alert">{err}</p>
    {deja?.n > 0 && <button type="button" className="gs-l" onClick={() => ouvrirVue({ name: "manuscrit", id: it.id })}><IoCheckmark size={20} /><span><b>Lire ses retours</b><small>{deja.n > 1 ? `${deja.n} retours` : "1 retour"}, dans le Manuscrit</small></span></button>}</div>;
}

// avec quelqu'un de tes discussions : un message, un fichier, et ce qu'il a déjà reçu
function Contact({ p, n }) {
  const { v } = p.x.l, fil = p.x.f.fil; const [t, setT] = useState(""); const [att, setAtt] = useState(false); const [err, setErr] = useState("");
  const { data: E = [] } = useQuery({ queryKey: ["envois", v.id], queryFn: () => v.get("/salle/envois"), refetchInterval: 15000 }); const L = E.filter((e) => e.fil === fil && e.moi).slice(0, 6);
  const dire = async (e) => { e.preventDefault(); if (!t.trim() || att) return; setAtt(true); setErr(""); try { await v.post("/salle/messages", { fil, texte: t.trim(), image: "" }); setT(""); ouvrirDiscussion({ v: v.id, fil }); } catch (x) { setErr(dit(x, "Ton message n'est pas parti. Réessaie.")); } setAtt(false); };
  const livrer = (x) => cp.maj({ livrer: { v, fil, nom: p.nom, ...x } });
  return <><form className="env-m" onSubmit={dire}><textarea rows={1} value={t} maxLength={2000} onChange={(e) => setT(e.target.value)} placeholder={`Un message pour ${n}`} aria-label={`Un message pour ${n}`} data-testid="env-message" /><button type="submit" disabled={!t.trim() || att} aria-label="Envoyer le message" data-testid="env-dire"><IoPaperPlaneOutline size={21} /></button></form>{err && <p role="alert" className="env-p">{err}</p>}
    <h2>Un fichier</h2><Fichiers chez onAppareil={(F) => livrer({ fichiers: F })} onChoix={(x) => livrer({ choix: x })} />
    {L.length > 0 && <><h2>Déjà envoyé</h2><ul className="env-d">{L.map((e) => <li key={e.id}><button type="button" onClick={() => cp.maj({ envoi: { v, id: e.id } })} data-testid={`env-e-${e.id}`}><span><b>{e.titre}</b><small>{e.retours ? `${e.retours} retour${e.retours > 1 ? "s" : ""}` : e.vu ? "Vu" : "Pas encore ouvert"}</small></span><IoArrowForward size={19} aria-hidden="true" /></button></li>)}</ul></>}
    <p className="env-p">{p.x.f.cle ? `${n} reçoit tout dans vos messages, en ouvrant ton lien.` : `${n} reçoit tout dans ses messages, dans son Atelier.`}</p>{p.x.f.cle && !p.la && <button type="button" className="gs-l env-pv" onClick={() => prevenir(p.x)} data-testid="env-prevenir"><IoNotificationsOutline size={22} /><span><b>Prévenir {n}</b><small>Renvoie-lui son lien</small></span></button>}</>;
}

// ceux qui ont déjà ce travail : copier leur lien, ou le couper
export function Deja({ it, ouvrirVue }) {
  const ms = !!it.fields?.manuscrit; const [D, setD] = useState({ invites: [], retours: [] });
  const lire = useCallback(() => (ms ? atelierApi.betaList(it.id).then(setD).catch(() => {}) : null), [it.id, ms]); useEffect(() => { lire(); }, [lire]);
  const L = D.invites.filter((i) => !i.revoked), de = (i) => D.retours.filter((r) => r.invite_id === i.id).length; if (!L.length) return null;
  return <section className="gs-ret"><h2>Déjà envoyé à</h2><ul>{L.map((i) => <li key={i.id}><span><b>{i.name}</b><small>{de(i) ? `${de(i)} retour${de(i) > 1 ? "s" : ""}` : i.seen ? "A ouvert le lien" : "Pas encore ouvert"}</small></span><button type="button" onClick={() => copierTexte(`${urlIci()}/beta/${i.token}`).then(() => toast.success(`Lien de ${i.name} copié`)).catch(() => toast.error("Le lien n'a pas pu être copié"))} aria-label={`Copier le lien de ${i.name}`}><IoCopyOutline size={18} /></button><button type="button" onClick={async () => { await atelierApi.betaRevoke(it.id, i.id).catch(() => {}); lire(); toast(`Le lien de ${i.name} ne fonctionne plus`); }} aria-label={`Couper le lien de ${i.name}`}><IoClose size={19} /></button></li>)}</ul>
    {D.retours.length > 0 && <button type="button" className="gs-l" onClick={() => ouvrirVue({ name: "manuscrit", id: it.id })}><IoCheckmark size={20} /><span><b>Lire les retours</b><small>Dans le Manuscrit, à côté du texte</small></span></button>}</section>;
}

export default function Envoyer({ ms, docs, items, cr, etape, setEtape, ouvrirVue }) {
  const monde = useMonde(ms); const trouve = (id) => items.find((x) => x.id === id) || cr.find((x) => x.id === id);
  if (etape.startsWith("i:")) { const it = trouve(etape.slice(2)); return !it ? <h1>Ce travail n'existe plus</h1> : <><h1>À qui envoyer « {it.title || "Sans titre"} » ?</h1><QuiEstCe monde={monde} choisir={(k) => setEtape(`gens:${encodeURIComponent(k)}/${it.id}`)} /><Deja it={it} ouvrirVue={ouvrirVue} /></>; }
  const aller = (k) => setEtape("gens:" + encodeURIComponent(k));
  if (etape === "gens:+" || (etape === "gens" && !monde.length)) return <><h1>À qui veux-tu envoyer ?</h1><QuiEstCe monde={monde} choisir={aller} /></>;
  const [c, id] = etape === "gens" ? [encodeURIComponent(monde[0].k)] : etape.slice(5).split("/"), k = decodeURIComponent(c); const p = monde.find((x) => x.k === k) || (/^[bn]\|/.test(k) ? { k, nom: k.slice(2), liens: [] } : null);
  if (!p) return <><h1>Un instant…</h1><button type="button" className="gs-l" onClick={() => setEtape("gens:+")}><span><b>Choisir quelqu'un d'autre</b></span></button></>;
  const n = court(p.nom);
  if (id) { const it = trouve(id); return it ? <><h1>{it.title || "Sans titre"}</h1><Partir key={k + id} p={p} it={it} ouvrirVue={ouvrirVue} /></> : <h1>Ce travail n'existe plus</h1>; }
  const gens = monde.some((x) => x.k === k) ? monde : [p, ...monde];
  const T = p.x ? [] : [...ms.map((m) => [m, "Manuscrit"]), ...docs.map((m) => [m, "Texte"]), ...cr.filter((x) => !x.brouillon && x.category !== "avenir").map((x) => [x, "Sur ta Station"])];
  return <div className="env"><h1>Envoyer à {p.nom}</h1>
    <nav className="gn env-g" aria-label="À qui">{gens.slice(0, 12).map((x) => <button type="button" key={x.k} className={x.k === k ? "on" : ""} aria-current={x.k === k} onClick={() => x.k !== k && aller(x.k)} data-testid={`env-${plat(x.nom)}`}><Tete nom={x.nom} photo={x.photo} la={x.la} t={46} /><span>{court(x.nom)}</span></button>)}<button type="button" onClick={() => setEtape("gens:+")} data-testid="env-autre"><span className="cp-tete" style={{ "--t": "46px" }}><IoAdd size={22} /></span><span>Autre</span></button></nav>
    {p.x ? <Contact key={k} p={p} n={n} /> : <>
      <h2>Un lien à son nom</h2>{T.length > 0 ? <div className="fg">{T.map(([m, s]) => { const o = m.has_poster !== undefined ? m : cr.find((x) => x.id === m.fields?.manuscrit?.creation_id); const im = m.image && m.kind ? mediaUrl(m.image) : o?.has_poster ? posterUrl(o.id, o.updated_at, 360) : ""; return <button type="button" key={m.id} onClick={() => setEtape(`gens:${c}/${m.id}`)} data-testid={`geste-r-${m.id}`}><i aria-hidden="true" style={im ? { backgroundImage: `url(${JSON.stringify(im)})` } : undefined}>{!im && <em>{nu(m.content || m.synopsis || m.tagline || m.title).slice(0, 170)}</em>}</i><b>{m.title || "Sans titre"}</b><small>{s}</small></button>; })}</div> : <p className="env-p">Ta première création arrivera ici.</p>}
      <button type="button" className="gs-l" onClick={() => cp.maj({ inviter: true })} data-testid="env-invitation"><IoPersonAddOutline size={22} /><span><b>Inviter {n}</b><small>Pour discuter, et lui envoyer n'importe quel fichier</small></span></button></>}</div>;
}
