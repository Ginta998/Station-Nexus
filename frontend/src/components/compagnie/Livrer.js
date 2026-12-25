// Livrer : à qui, quoi, puis un mot. Une étape par écran. Ce qui part est une copie, l'original ne bouge pas.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoAdd, IoArrowBack, IoClose, IoMusicalNotesOutline, IoPaperPlaneOutline, IoPeopleOutline, IoPersonAddOutline, IoReaderOutline } from "react-icons/io5";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { dit } from "@/lib/salle";
import { decorOf } from "@/lib/decors";
import { formeDe, typeSon } from "@/components/atelier/Maquettes";
import { cp, ouvrirDiscussion, useCp, useGens } from "./etat";
import { useRetour } from "./retour";
import { mmss, Tete } from "./Discussion";

const fond = (k) => { const d = decorOf(k); return d ? { backgroundImage: `url(${d.full || d.thumb})` } : undefined; };
const nu = (x) => String(x || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const ech = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// les textes de l'Atelier : les documents, et chaque chapitre d'un manuscrit
function textesDe(items) {
  const S = new Map(items.map((i) => [i.id, i])), dans = new Set(), L = [];
  items.filter((i) => i.fields?.manuscrit && !i.fields?.template).forEach((m) => { const C = []; (m.fields.manuscrit.plan || []).forEach((n) => { if (n.type === "chapter") C.push({ t: n.title, h: "" }); else if (n.type === "scene") { dans.add(n.id); if (!C.length) C.push({ t: "", h: "" }); C[C.length - 1].h += S.get(n.id)?.content || ""; } }); C.forEach((c, i) => { if (nu(c.h)) L.push({ id: m.id + i, titre: c.t || (C.length > 1 ? `Chapitre ${i + 1}` : m.title), sous: m.title || "Manuscrit", html: c.h, maj: m.updated_at }); }); });
  items.forEach((i) => { if (!dans.has(i.id) && !i.fields?.manuscrit && !i.fields?.template && !i.fields?.vision && nu(i.content).length > 1) L.push({ id: i.id, titre: i.title || nu(i.content).slice(0, 50), sous: nu(i.content).slice(0, 90), html: i.content, maj: i.updated_at }); });
  return L.sort((a, b) => String(b.maj || "").localeCompare(String(a.maj || "")));
}
function Ap({ f, onOter }) { const u = useMemo(() => URL.createObjectURL(f), [f]); useEffect(() => () => URL.revokeObjectURL(u), [u]); return <div><img src={u} alt={f.name} /><button type="button" onClick={onOter} aria-label={`Retirer ${f.name}`}><IoClose size={22} /></button></div>; }

export default function Livrer({ d }) {
  const G = useGens(); const { lieux } = useCp(); const chez = lieux.some((l) => l.v.id === "moi");
  const [qui, setQui] = useState(() => (d.v ? { v: d.v, fil: d.fil, nom: d.nom } : null)); const [type, setType] = useState(d.type || ""); const [o, setO] = useState(null); const [mot, setMot] = useState(""); const [att, setAtt] = useState(""); const [M, setM] = useState(null); const [T, setT] = useState(null); const [err, setErr] = useState("");
  const fermer = () => cp.maj({ livrer: null }); const page = useRef(null);
  const son = async (f, titre, forme) => { if (!f) return; setErr(""); setAtt("Lecture du son…"); try { const x = forme || await formeDe(f); const ty = typeSon(f); setType("son"); setO({ titre: titre || (f.name || "").replace(/\.[^.]+$/, "").slice(0, 120), f: new File([f], f.name || "son", { type: ty }), ...x }); } catch (_) { setErr("Ce fichier ne se lit pas : essaie en MP3 ou en WAV."); } setAtt(""); };
  const images = (F) => { const L = [...F].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type)); if (!L.length) { setErr("Des images JPEG, PNG ou WebP."); return; } setErr(""); setType("images"); setO((x) => { const A = [...(x?.L || []), ...L]; if (A.length > 20) toast("Vingt images au plus par livraison"); return { titre: x?.titre || L[0].name.replace(/\.[^.]+$/, "").slice(0, 120), L: A.slice(0, 20) }; }); };
  const maquette = async (m, w) => { const x = w || m.versions[m.versions.length - 1]; setAtt("Un instant…"); try { const b = (await api.get(`/maquettes/${m.id}/son/${x.id}`, { responseType: "blob", timeout: 120000 })).data; setType("son"); setO({ titre: m.titre, f: new File([b], "maquette", { type: b.type }), duree: x.duree, pics: x.pics, m, w: x }); } catch (_) { setErr("Cette maquette ne vient pas. Réessaie."); } setAtt(""); };
  // déposé directement dans la discussion, ou parti d'une maquette
  useEffect(() => { if (d.fichiers) { const f = d.fichiers[0]; if (/^audio\//.test(f.type) || /\.(mp3|wav|m4a|flac|ogg|aac)$/i.test(f.name)) son(f); else images(d.fichiers); } else if (d.maquette) maquette(d.maquette, d.version); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!chez || o) return; if (type === "son" && !M) api.get("/maquettes").then((r) => setM(r.data.filter((m) => m.versions.length))).catch(() => setM([])); if (type === "texte" && !T) api.get("/atelier/bootstrap").then((r) => setT(textesDe(r.data.items || []))).catch(() => setT([])); }, [type, chez, o]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { page.current?.scrollTo(0, 0); }, [type, o, qui]);
  const recule = () => { setErr(""); if (o) { setO(null); if (d.fichiers || d.maquette) fermer(); } else if (type && !d.type) setType(""); else if (qui && !d.v) setQui(null); else fermer(); };
  useRetour(true, recule);
  const partir = async (e) => { e.preventDefault(); if (att) return; setErr(""); const b = new FormData(); b.append("fil", qui.fil || ""); b.append("type", type); b.append("titre", o.titre || ""); b.append("mot", mot);
    if (type === "texte") b.append("html", o.ecrire ? o.html.split(/\n+/).filter((x) => x.trim()).map((x) => `<p>${ech(x)}</p>`).join("") : o.html); if (type === "son") { b.append("files", o.f); b.append("duree", String(o.duree || 0)); b.append("pics", JSON.stringify(o.pics || [])); } if (type === "images") o.L.forEach((f) => b.append("files", f));
    setAtt("Envoi…"); try { await qui.v.post("/salle/envois", b, { timeout: 600000, onUploadProgress: (x) => setAtt(x.total ? `Envoi ${Math.round(x.loaded / x.total * 100)} %` : "Envoi…") }); const g = cp.lire().plein; fermer(); ouvrirDiscussion({ v: qui.v.id, fil: qui.fil, plein: g }); toast.success(`« ${o.titre || "Sans titre"} » est livré`); } catch (x) { setErr(dit(x, "La livraison n'est pas partie. Tout est encore là : réessaie.")); setAtt(""); } };
  const court = qui?.fil === "tous" ? "tous" : qui?.nom?.split(" ")[0];
  const choix = (I, t, s, k, f, on) => <button type="button" key={k} onClick={f} data-testid={`li-c-${k}`}><I size={24} aria-hidden="true" style={{ flex: "none" }} /><span><b>{t}</b><small>{s}</small></span>{on}</button>;
  const fic = (accept, multi, f, t, id) => <label className="cp-go"><IoAdd size={22} />{t}<input type="file" hidden accept={accept} multiple={multi} onChange={(e) => { f(multi ? e.target.files : e.target.files[0]); e.target.value = ""; }} data-testid={id} /></label>;
  return createPortal(<section className="cp li" ref={page} role="dialog" aria-modal="true" aria-label="Livrer" data-prive data-testid="livrer"><header><button type="button" className="cp-ic" onClick={recule} aria-label="Retour" data-testid="li-retourner"><IoArrowBack size={24} /></button><span /><button type="button" className="cp-ic" onClick={fermer} aria-label="Fermer"><IoClose size={24} /></button></header>
    <div className="li-c">
      {!qui ? <><h1>À qui ?</h1>{G.length ? <div className="li-gens">{G.map((x) => <button type="button" key={x.l.v.id + x.f.fil} onClick={() => setQui({ v: x.l.v, fil: x.f.fil, nom: x.nom })} data-testid={`li-a-${x.f.fil}`}>{x.tous ? <span className="cp-tete" style={{ "--t": "58px" }}><IoPeopleOutline size={26} /></span> : <Tete nom={x.nom} photo={x.photo} la={x.f.la} t={58} />}<b>{x.nom}</b></button>)}</div> : <><p className="li-de">Invite d'abord quelqu'un : son visa ouvre la discussion, et les livraisons avec.</p>{chez && <button type="button" className="cp-go" onClick={() => cp.maj({ livrer: null, inviter: true })}><IoPersonAddOutline size={21} />Inviter quelqu'un</button>}</>}</>
      : !type ? <><h1>{`Que veux-tu livrer à ${court} ?`}</h1><div className="li-p"><button type="button" style={fond("nocturne-100")} onClick={() => setType("son")} data-testid="li-son"><span><b>Un son</b><small>Une maquette, une prise, une voix</small></span></button><button type="button" style={fond("nostalgie-078")} onClick={() => setType("texte")} data-testid="li-texte"><span><b>Un texte</b><small>Un chapitre, une scène, un document</small></span></button><label style={fond("vienne-038")}><span><b>Des images</b><small>Une planche, un croquis, une affiche</small></span><input type="file" hidden multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => { images(e.target.files); e.target.value = ""; }} data-testid="li-images" /></label></div></>
      : !o ? (type === "son" ? <><h1>Quel son ?</h1><p className="li-de" /> {fic("audio/*,.mp3,.wav,.m4a,.flac,.ogg", false, (f) => son(f), att || "Un fichier de ton appareil", "li-fic-son")}{M?.length > 0 && <><h2>Tes maquettes</h2><div className="li-l">{M.map((m) => choix(IoMusicalNotesOutline, m.titre, `${m.versions[m.versions.length - 1].nom}, ${mmss(m.versions[m.versions.length - 1].duree)}`, m.id, () => maquette(m)))}</div></>}</>
        : type === "texte" ? <><h1>Quel texte ?</h1><p className="li-de" /><button type="button" className="cp-go" onClick={() => setO({ titre: "", html: "", ecrire: true })} data-testid="li-ecrire"><IoAdd size={22} />Écrire ou coller un texte</button>{T?.length > 0 && <><h2>Dans ton Atelier</h2><div className="li-l">{T.slice(0, 60).map((x) => choix(IoReaderOutline, x.titre, x.sous, x.id, () => setO({ titre: x.titre, html: x.html })))}</div></>}</>
          : <h1>Quelles images ?</h1>)
      : <form className="li-ch" onSubmit={partir}><label><input className="t" value={o.titre} maxLength={160} onChange={(e) => setO({ ...o, titre: e.target.value })} placeholder="Son titre" aria-label="Titre" data-testid="li-titre" /></label>
        {type === "son" && <><div className="li-onde" aria-hidden="true">{(o.pics || []).filter((_, i) => i % 2 === 0).map((p, i) => <i key={i} style={{ height: Math.max(3, p) + "%" }} />)}</div>{o.m?.versions.length > 1 && <div className="mq-vers" role="radiogroup" aria-label="Version">{o.m.versions.map((x) => <button type="button" key={x.id} role="radio" aria-checked={x.id === o.w.id} className={x.id === o.w.id ? "on" : ""} onClick={() => maquette(o.m, x)}>{x.nom}</button>)}</div>}</>}
        {type === "texte" && (o.ecrire ? <textarea className="long" value={o.html} onChange={(e) => setO({ ...o, html: e.target.value })} placeholder="Ton texte" aria-label="Ton texte" maxLength={400000} data-testid="li-long" /> : <p className="lv-page" style={{ color: "inherit", height: 190, margin: 0, fontSize: 18 }}>{nu(o.html).slice(0, 700)}</p>)}
        {type === "images" && <><div className="li-im">{o.L.map((f, i) => <Ap key={f.name + f.size + i} f={f} onOter={() => { const L = o.L.filter((_, j) => j !== i); setO(L.length ? { ...o, L } : null); if (!L.length) setType(d.type || ""); }} />)}</div>{o.L.length < 20 && <label className="cp-lg" style={{ width: "fit-content" }}><IoAdd size={21} />Ajouter<input type="file" hidden multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => { images(e.target.files); e.target.value = ""; }} /></label>}</>}
        <label><textarea value={mot} maxLength={600} onChange={(e) => setMot(e.target.value)} placeholder={`Un mot pour ${court}, si tu veux`} aria-label="Un mot" data-testid="li-mot" /></label>
        <button className="cp-go" disabled={!!att || (o.ecrire && !o.html.trim())} data-testid="li-partir"><IoPaperPlaneOutline size={21} />{att || `Livrer à ${court}`}</button></form>}
      {err && <p className="cp-vide" role="alert">{err}</p>}</div></section>, document.body);
}
