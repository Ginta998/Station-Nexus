// Envoyer un fichier : à qui, lequel, puis un mot. Une étape par écran. Ce qui part est une copie, l'original ne bouge pas.
// 25 déc. (Brichel : « je n'ai pas compris la différence entre un fichier, un texte et un message ») : une seule liste, tous les métiers
// ensemble (planches, illustrations, sons, manuscrits). La nature du fichier se devine, l'artiste n'a pas à la choisir.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoAdd, IoArrowBack, IoClose, IoPaperPlaneOutline, IoPeopleOutline, IoPersonAddOutline, IoReaderOutline } from "react-icons/io5";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { dit, voie } from "@/lib/salle";
import { formeDe, typeSon } from "@/components/atelier/Maquettes";
import { cp, listeGens, ouvrirDiscussion, useCp, useGens } from "./etat";
import { useRetour } from "./retour";
import { envoye } from "./prevenir";
import { Tete } from "./Discussion";
import Fichiers, { ech, MAX, nu } from "./Fichiers";

function Ap({ f, onOter }) { const u = useMemo(() => URL.createObjectURL(f), [f]); useEffect(() => () => URL.revokeObjectURL(u), [u]); return <div><img src={u} alt={f.name} /><button type="button" onClick={onOter} aria-label={`Retirer ${f.name}`}><IoClose size={22} /></button></div>; }

export default function Livrer({ d }) {
  const G = useGens().filter((x) => !x.l.v.salon); const { lieux } = useCp(); const chez = lieux.some((l) => l.v.id === "moi");
  const [qui, setQui] = useState(() => (d.v ? { v: d.v, fil: d.fil, nom: d.nom } : null)); const [type, setType] = useState(""); const [o, setO] = useState(null); const [mot, setMot] = useState(""); const [att, setAtt] = useState("");  const [err, setErr] = useState("");
  const fermer = () => cp.maj({ livrer: null }); const page = useRef(null);
  const son = async (f, titre, forme) => { if (!f) return; setErr(""); setAtt("Lecture du son…"); try { const x = forme || await formeDe(f); const ty = typeSon(f); setType("son"); setO({ titre: titre || (f.name || "").replace(/\.[^.]+$/, "").slice(0, 120), f: new File([f], f.name || "son", { type: ty }), ...x }); } catch (_) { setErr("Ce fichier ne se lit pas : essaie en MP3 ou en WAV."); } setAtt(""); };
  const images = (F) => { const L = [...F].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type)); if (!L.length) { setErr("Ce fichier ne s'envoie pas ici : une image (JPEG, PNG, WebP), un son ou un texte (.txt)."); return; } setErr(""); setType("images"); setO((x) => { const A = [...(x?.L || []), ...L]; if (A.length > MAX) toast(`${MAX} images au plus à la fois : les premières sont là`); return { titre: x?.titre || L[0].name.replace(/\.[^.]+$/, "").slice(0, 120), L: A.slice(0, MAX) }; }); };
  const maquette = async (m, w) => { const x = w || m.versions[m.versions.length - 1]; setAtt("Un instant…"); try { const b = (await api.get(`/maquettes/${m.id}/son/${x.id}`, { responseType: "blob", timeout: 120000 })).data; setType("son"); setO({ titre: m.titre, f: new File([b], "maquette", { type: b.type }), duree: x.duree, pics: x.pics, m, w: x }); } catch (_) { setErr("Cette maquette ne vient pas. Réessaie."); } setAtt(""); };
  const texte = (f) => f.text().then((x) => { setErr(""); setType("texte"); setO({ titre: f.name.replace(/\.[^.]+$/, "").slice(0, 120), html: x.slice(0, 400000), ecrire: true }); });
  // la nature du fichier se lit toute seule
  const fichiers = (F) => { const f = F?.[0]; if (!f) return; if (/^audio\//.test(f.type) || /\.(mp3|wav|m4a|flac|ogg|aac)$/i.test(f.name)) son(f); else if (/^text\/plain|markdown/.test(f.type) || /\.(txt|md)$/i.test(f.name)) texte(f); else images(F); };
  const planches = async (x) => { setErr(""); setAtt("Un instant…"); try { const U = await x.lire(), F = []; for (let i = 0; i < Math.min(U.length, MAX); i += 1) { setAtt(`Page ${i + 1} sur ${Math.min(U.length, MAX)}…`); const r = await fetch(U[i]); if (!r.ok) throw new Error(String(r.status)); const b = await r.blob(); F.push(new File([b], `${x.titre} ${i + 1}`, { type: b.type })); } images(F); setO((y) => (y ? { ...y, titre: x.titre.slice(0, 120) } : y)); if (U.length > MAX) toast(`Les ${MAX} premières pages. Envoie la suite dans un second fichier`); } catch (_) { setErr("Ces images ne viennent pas. Réessaie."); } setAtt(""); };
  // déposé directement dans la discussion, ou parti d'une maquette
  useEffect(() => { if (d.fichiers) fichiers(d.fichiers); else if (d.choix) prendre(d.choix); else if (d.maquette) maquette(d.maquette, d.version); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { page.current?.scrollTo(0, 0); }, [type, o, qui]);
  const recule = () => { setErr(""); if (o) { setO(null); setType(""); if (d.fichiers || d.maquette || d.choix) fermer(); } else if (qui && !d.v) setQui(null); else fermer(); };
  useRetour(true, recule);
  const partir = async (e) => { e.preventDefault(); if (att) return; setErr(""); const b = new FormData(); b.append("fil", qui.fil || ""); b.append("type", type); b.append("titre", o.titre || ""); b.append("mot", mot);
    if (type === "texte") b.append("html", o.ecrire ? o.html.split(/\n+/).filter((x) => x.trim()).map((x) => `<p>${ech(x)}</p>`).join("") : o.html); if (type === "son") { b.append("files", o.f); b.append("duree", String(o.duree || 0)); b.append("pics", JSON.stringify(o.pics || [])); } if (type === "images") o.L.forEach((f) => b.append("files", f));
    setAtt("Envoi…"); try { await qui.v.post("/salle/envois", b, { timeout: 600000, onUploadProgress: (x) => setAtt(x.total ? `Envoi ${Math.round(x.loaded / x.total * 100)} %` : "Envoi…") }); const g = cp.lire().plein; fermer(); ouvrirDiscussion({ v: qui.v.id, fil: qui.fil, plein: g }); envoye(o.titre || "Sans titre", qui); } catch (x) { setErr(dit(x, "Le fichier n'est pas parti. Tout est encore là : réessaie.")); setAtt(""); } };
  const court = qui?.fil === "tous" ? "tous" : qui?.nom?.split(" ")[0];
  const prendre = (x) => (x.son ? maquette(x.son) : x.lire ? planches(x) : (setType("texte"), setO({ titre: x.titre, html: x.html })));
  return createPortal(<section className="cp li" ref={page} role="dialog" aria-modal="true" aria-label="Envoyer un fichier" data-prive data-testid="livrer"><header><button type="button" className="cp-ic" onClick={recule} aria-label="Retour" data-testid="li-retourner"><IoArrowBack size={24} /></button><span /><button type="button" className="cp-ic" onClick={fermer} aria-label="Fermer"><IoClose size={24} /></button></header>
    <div className="li-c">
      {!qui ? <><h1>À qui ?</h1>{G.length ? <div className="li-gens">{G.map((x) => <button type="button" key={x.l.v.id + x.f.fil} onClick={() => setQui({ v: x.l.v, fil: x.f.fil, nom: x.nom })} data-testid={`li-a-${x.f.fil}`}>{x.tous ? <span className="cp-tete" style={{ "--t": "58px" }}><IoPeopleOutline size={26} /></span> : <Tete nom={x.nom} photo={x.photo} la={x.f.la} t={58} />}<b>{x.nom}</b></button>)}</div> : <><p className="li-de">Personne encore. Il suffit d'un prénom pour commencer.</p>{chez && <button type="button" className="cp-go" onClick={() => cp.maj({ livrer: null, nouveau: { apres: (fil) => cp.maj({ livrer: { v: voie(), fil, nom: listeGens(cp.lire()).find((x) => x.f.fil === fil)?.nom || "" } }) } })}><IoPersonAddOutline size={21} />Choisir quelqu'un</button>}</>}</>
      : !o ? <><h1>{`Quel fichier pour ${court} ?`}</h1><Fichiers chez={chez} att={att} onAppareil={fichiers} onChoix={prendre} />
          {!chez && <button type="button" className="cp-lg" onClick={() => { setType("texte"); setO({ titre: "", html: "", ecrire: true }); }} data-testid="li-ecrire"><IoReaderOutline size={21} />Coller un long texte</button>}</>
      : <form className="li-ch" onSubmit={partir}><label><input className="t" value={o.titre} maxLength={160} onChange={(e) => setO({ ...o, titre: e.target.value })} placeholder="Son titre" aria-label="Titre" data-testid="li-titre" /></label>
        {type === "son" && <><div className="li-onde" aria-hidden="true">{(o.pics || []).filter((_, i) => i % 2 === 0).map((p, i) => <i key={i} style={{ height: Math.max(3, p) + "%" }} />)}</div>{o.m?.versions.length > 1 && <div className="mq-vers" role="radiogroup" aria-label="Version">{o.m.versions.map((x) => <button type="button" key={x.id} role="radio" aria-checked={x.id === o.w.id} className={x.id === o.w.id ? "on" : ""} onClick={() => maquette(o.m, x)}>{x.nom}</button>)}</div>}</>}
        {type === "texte" && (o.ecrire ? <textarea className="long" value={o.html} onChange={(e) => setO({ ...o, html: e.target.value })} placeholder="Ton texte" aria-label="Ton texte" maxLength={400000} data-testid="li-long" /> : <p className="lv-page" style={{ color: "inherit", height: 190, margin: 0, fontSize: 18 }}>{nu(o.html).slice(0, 700)}</p>)}
        {type === "images" && <><div className="li-im">{o.L.map((f, i) => <Ap key={f.name + f.size + i} f={f} onOter={() => { const L = o.L.filter((_, j) => j !== i); setO(L.length ? { ...o, L } : null); if (!L.length) setType(""); }} />)}</div>{o.L.length < MAX && <label className="cp-lg" style={{ width: "fit-content" }}><IoAdd size={21} />Ajouter<input type="file" hidden multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => { images(e.target.files); e.target.value = ""; }} /></label>}</>}
        <label><textarea value={mot} maxLength={600} onChange={(e) => setMot(e.target.value)} placeholder={`Un mot pour ${court}, si tu veux`} aria-label="Un mot" data-testid="li-mot" /></label>
        <button className="cp-go" disabled={!!att || (o.ecrire && !o.html.trim())} data-testid="li-partir"><IoPaperPlaneOutline size={21} />{att || `Envoyer à ${court}`}</button></form>}
      {err && <p className="cp-vide" role="alert">{err}</p>}</div></section>, document.body);
}
