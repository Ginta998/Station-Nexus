// La discussion. En petit, c'est la bulle de l'Équipe : les filles et les gens s'y passent la parole. En grand, c'est une liaison entre
// deux personnes : son lieu en haut, un fil lumineux entre les deux portraits, les messages et les livraisons dessous.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoAdd, IoArrowBack, IoClose, IoContractOutline, IoEnterOutline, IoExpandOutline, IoImagesOutline, IoMusicalNotesOutline, IoPeopleOutline, IoPersonAddOutline, IoReaderOutline, IoSend } from "react-icons/io5";
import { toast } from "sonner";
import { salle, useSalle, dit } from "@/lib/salle";
import { cleDe, cp, useCp, useGens } from "./etat";
import { prevenir } from "./prevenir";
import { useRetour } from "./retour";
import Gens, { Onglets, useGlisse } from "./Gens";
import { styleLieu } from "@/components/voyage/terminal/lieu";
import { reduire } from "@/components/voyage/terminal/base";
import "./liaison.css";

export const Tete = ({ nom, photo, la, t }) => <span className={"cp-tete" + (la ? " la" : "")} style={{ ...(photo ? { backgroundImage: `url(${JSON.stringify(photo)})` } : {}), ...(t ? { "--t": t + "px" } : {}) }} aria-hidden="true">{!photo && (nom || "?").trim()[0]?.toUpperCase()}</span>;
const h = (d) => new Date(d).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const jour = (d) => { const x = new Date(d), n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return n === 0 ? "Aujourd'hui" : n === 1 ? "Hier" : x.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); };
const quand = (d) => (jour(d) === "Aujourd'hui" ? h(d) : jour(d) === "Hier" ? "Hier" : new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }));
// un lien envoyé se touche
const lier = (t) => (/https?:\/\//.test(t) ? t.split(/(https?:\/\/[^\s<>"]+)/).map((x, i) => (i % 2 ? <a key={i} href={x} target="_blank" rel="noopener noreferrer">{x.replace(/^https?:\/\//, "")}</a> : x)) : t);
export const mmss = (s) => `${Math.floor((s || 0) / 60)}:${String(Math.floor((s || 0) % 60)).padStart(2, "0")}`;

// une image d'une livraison : privée, elle passe par la voie de la discussion
export function ImageDe({ v, e, i = 0, ...r }) { const [u, setU] = useState(""); useEffect(() => { let vie = true, x = ""; v.get(`/salle/envois/${e}/f/${i}`, { responseType: "blob", timeout: 120000 }).then((b) => { x = URL.createObjectURL(b); if (vie) setU(x); else URL.revokeObjectURL(x); }).catch(() => {}); return () => { vie = false; if (x) URL.revokeObjectURL(x); }; }, [v, e, i]); return u ? <img src={u} alt="" draggable="false" {...r} /> : <span className="lv-att" />; }
const IC = { son: IoMusicalNotesOutline, texte: IoReaderOutline, images: IoImagesOutline };
export const quoi = (e) => (e.type === "son" ? mmss(e.duree) : e.type === "texte" ? "Un texte" : e.n > 1 ? `${e.n} images` : "Une image");
// la livraison, telle qu'elle se voit dans le fil et dans la page des livraisons
export function Colis({ e, v, children, ...r }) {
  const I = IC[e.type] || IoReaderOutline; const P = e.pics?.length ? Array.from({ length: 44 }, (_, i) => e.pics[Math.floor(i / 44 * e.pics.length)]) : [];
  return <button type="button" className={"lv " + e.type} onClick={() => cp.maj({ envoi: { v, id: e.id } })} data-testid={`lv-${e.id}`} {...r}>
    <span className="lv-vue">{e.type === "images" ? <ImageDe v={v} e={e.id} /> : e.type === "son" ? P.map((p, i) => <i key={i} style={{ height: Math.max(5, p) + "%" }} />) : <span className="lv-page">{e.extrait}</span>}</span>
    <span className="lv-t"><I size={19} aria-hidden="true" /><span><b>{e.titre}</b><small>{quoi(e)}{children}</small></span></span></button>;
}

export function Fil({ v, fil, nom, simple, signal, grand }) {
  const [L, setL] = useState(null); const [moi, setMoi] = useState(""); const [vu, setVu] = useState(""); const [plus, setPlus] = useState(false); const cle = `nx-dis:${v.id.slice(0, 12)}:${fil}`; const [t, setT0] = useState(() => { try { return sessionStorage.getItem(cle) || ""; } catch (_) { return ""; } }); const [im, setIm] = useState(""); const [att, setAtt] = useState(false); const [err, setErr] = useState(""); const [loupe, setLoupe] = useState(""); const [ecrit, setEcrit] = useState("");
  const setT = (x) => { setT0(x); try { if (x) sessionStorage.setItem(cle, x); else sessionStorage.removeItem(cle); } catch (_) { /* rien */ } };
  const boite = useRef(null), bas = useRef(true), haut = useRef(0), champ = useRef(null), vus = useRef(null), dernierEcrit = useRef(0), sg = useRef(signal); sg.current = signal;
  const lire = useCallback(async () => { try { const d = await v.get("/salle/messages", { params: { fil } }); setMoi(d.moi); setVu(d.vu || ""); setErr(""); const D = d.messages[d.messages.length - 1]; if (vus.current !== null && D && D.id !== vus.current) sg.current?.(D.pid === d.moi ? "va" : "vient"); vus.current = D?.id || "";
    setL((x) => { const vieux = (x || []).filter((m) => d.messages.length && m.cree < d.messages[0].cree); return [...vieux, ...d.messages]; }); setPlus((p) => (L ? p : d.plus)); } catch (e) { setErr(dit(e, "La discussion ne répond pas. Nouvel essai dans un instant.")); } }, [v, fil]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setL(null); vus.current = null; bas.current = true; lire(); let te = 0; const pour = (d) => d.fil === fil || (fil === "" && d.fil !== "tous");
    const A = [salle.sur("msg", (e) => { if (pour(e.d)) { setEcrit(""); lire(); } }), salle.sur("ecrit", (e) => { if (e.de === salle.e.moi || !pour(e.d) || salle.v?.id !== v.id) return; setEcrit(e.d.nom); sg.current?.("ecrit"); clearTimeout(te); te = setTimeout(() => { setEcrit(""); sg.current?.(""); }, 3600); })];
    const i = setInterval(() => { if (document.visibilityState === "visible") lire(); }, salle.v?.id === v.id ? 15000 : 4000); return () => { A.forEach((f) => f()); clearInterval(i); clearTimeout(te); }; }, [lire, fil, v]);
  useLayoutEffect(() => { const b = boite.current; if (!b) return; if (haut.current) { b.scrollTop = b.scrollHeight - haut.current; haut.current = 0; } else if (bas.current) b.scrollTop = b.scrollHeight; }, [L, ecrit, im]);
  // le clavier du téléphone s'ouvre, une image arrive : on reste en bas
  useEffect(() => { const b = boite.current; if (!b || typeof ResizeObserver === "undefined") return undefined; const f = () => { if (bas.current) b.scrollTop = b.scrollHeight; }; const o = new ResizeObserver(f); o.observe(b); b.addEventListener("load", f, true); return () => { o.disconnect(); b.removeEventListener("load", f, true); }; }, []);
  useLayoutEffect(() => { const c = champ.current; if (!c) return; c.style.height = "auto"; c.style.height = Math.min(c.scrollHeight, 150) + "px"; }, [t]);
  const avant = async () => { const b = boite.current; try { const d = await v.get("/salle/messages", { params: { fil, avant: L[0].cree } }); haut.current = b.scrollHeight - b.scrollTop; setPlus(d.plus); setL((x) => [...d.messages, ...x]); } catch (e) { toast.error(dit(e, "Les anciens messages ne viennent pas")); } };
  // le message se voit tout de suite, un peu pâle, le temps de partir ; s'il ne part pas, il revient dans le champ
  const envoyer = async (e) => { e?.preventDefault(); const x = t.trim(), i = im; if ((!x && !i) || att) return; setAtt(true); bas.current = true; const tmp = { id: "tmp" + Date.now(), pid: moi, nom: "", texte: x, image: i, cree: new Date().toISOString(), part: true }; setT(""); setIm(""); setL((y) => [...(y || []), tmp]); sg.current?.("va");
    try { const m = await v.post("/salle/messages", { fil, texte: x, image: i }); vus.current = m.id; setL((y) => [...(y || []).filter((z) => z.id !== m.id && z.id !== tmp.id), m]); } catch (er) { setL((y) => (y || []).filter((z) => z.id !== tmp.id)); setT(x); setIm(i); toast.error(dit(er, "Le message n'est pas parti. Il est toujours là : réessaie.")); } setAtt(false); if (window.matchMedia("(hover:hover)").matches) champ.current?.focus(); };
  const tape = (x) => { setT(x); if (x && Date.now() - dernierEcrit.current > 2200 && salle.v?.id === v.id) { dernierEcrit.current = Date.now(); salle.dire("ecrit", { fil }); } };
  const image = async (f) => { if (!f) return; try { setIm(await reduire(f, 1280)); } catch (_) { toast.error("Cette image ne s'ouvre pas"); } };
  const sien = useGens().find((x) => x.l.v.id === v.id && x.f.fil === fil && x.f.lien && !x.f.ouvert); // un lien pas encore ouvert : à lui envoyer
  const D = L || [], dm = [...D].reverse().find((m) => m.pid === moi && !m.part), lu = dm && vu && vu >= dm.cree && fil !== "tous";
  return <div className={"cp-fil" + (simple ? " simple" : "")} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const F = [...(e.dataTransfer.files || [])]; if (F.length) cp.maj({ livrer: { v, fil, nom, fichiers: F } }); }}>
    <div className="cp-msgs" ref={boite} onScroll={(e) => { const b = e.currentTarget; bas.current = b.scrollHeight - b.scrollTop - b.clientHeight < 60; }} role="log" aria-label={`Discussion avec ${nom}`}>
      <span className="cp-pousse" />{plus && <button className="cp-lien" onClick={avant}>Voir plus tôt</button>}
      {L && !L.length && <p className="cp-vide">{grand ? `La liaison est ouverte. Écris à ${nom}.` : "Écris le premier mot."}</p>}
      {D.map((m, i) => { const p = D[i - 1], nj = !p || jour(p.cree) !== jour(m.cree), suite = !nj && p.pid === m.pid && new Date(m.cree) - new Date(p.cree) < 240000; const mien = m.pid === moi;
        return <div key={m.id} className="cp-j">{nj && <time>{jour(m.cree)}</time>}<div className={"cp-m" + (mien ? " moi" : "") + (suite ? " suite" : "") + (m.part ? " part" : "") + (m.envoi ? " colis" : "")}>{!suite && <small>{mien || fil !== "tous" ? "" : m.nom + " · "}{h(m.cree)}</small>}{m.envoi && <Colis e={m.envoi} v={v} />}{m.image && <button type="button" className="cp-img" onClick={() => setLoupe(m.image)} aria-label="Voir l'image en grand"><img src={m.image} alt="Envoyée dans la discussion" /></button>}{m.texte && <p>{lier(m.texte)}</p>}{lu && m.id === dm.id && <small className="vu">Vu</small>}</div></div>; })}
      {ecrit && <div className="cp-m cp-ecrit" aria-live="polite"><p><span className="cp-onde" aria-hidden="true"><i /><i /><i /><i /><i /></span>{ecrit.split(" ")[0]} écrit</p></div>}
      {err && <p className="cp-vide" role="alert">{err}</p>}
    </div>
    {im && <div className="cp-joint"><img src={im} alt="À envoyer" /><button onClick={() => setIm("")}>Retirer</button></div>}
    {sien && <button type="button" className="cp-sien" onClick={() => prevenir(sien)} data-testid="cp-son-lien"><b>Envoie son lien à {sien.nom.split(" ")[0]}</b><small>C'est avec lui qu'on te lit ici</small></button>}
    <form className="cp-ecrire" onSubmit={envoyer}><button type="button" className="cp-ic" onClick={() => cp.maj({ livrer: { v, fil, nom } })} aria-label="Envoyer un fichier" title="Envoyer un fichier" data-testid="cp-livrer"><IoAdd size={25} /></button>
      <textarea ref={champ} rows={1} value={t} maxLength={2000} onChange={(e) => tape(e.target.value)} onPaste={(e) => { const f = [...(e.clipboardData?.files || [])].find((x) => /^image\//.test(x.type)); if (f) { e.preventDefault(); image(f); } }} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") e.currentTarget.blur(); if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(hover:hover)").matches) envoyer(e); }} placeholder={nom && fil !== "tous" ? `Écrire à ${nom.split(" ")[0]}` : "Ton message"} aria-label="Ton message" data-testid="cp-texte" />
      <button className="cp-ic go" disabled={att || (!t.trim() && !im)} aria-label="Envoyer" data-testid="cp-envoyer"><IoSend size={19} /></button></form>
    {loupe && createPortal(<button type="button" className="cp-loupe" onClick={() => setLoupe("")} aria-label="Fermer l'image"><img src={loupe} alt="" /></button>, document.body)}
  </div>;
}

// tout ce qui a été confié, dans un sens ou dans l'autre
export function Livraisons() {
  const { lieux } = useCp(); const G = useGens(); const [L, setL] = useState(null); const [err, setErr] = useState(false);
  const lire = useCallback(async () => { const R = await Promise.all(lieux.map((l) => l.v.get("/salle/envois").then((d) => d.map((e) => ({ ...e, l }))).catch(() => null))); setErr(R.length > 0 && R.every((x) => !x)); setL(R.flatMap((x) => x || []).sort((a, b) => b.cree.localeCompare(a.cree))); }, [lieux]);
  useEffect(() => { lire(); const A = [salle.sur("envoi", lire), salle.sur("msg", lire)], i = setInterval(lire, 15000); return () => { A.forEach((f) => f()); clearInterval(i); }; }, [lire]);
  const a = (e) => { const x = G.find((y) => y.l.v.id === e.l.v.id && y.f.fil === e.fil); return x?.tous ? "tous" : x?.nom || "quelqu'un"; };
  return <div className="lz-livs"><div className="lz-lh"><h2>Livraisons</h2>{G.length > 0 && <button type="button" className="cp-go" onClick={() => cp.maj({ livrer: {} })} data-testid="lz-livrer"><IoAdd size={21} />Envoyer un fichier</button>}</div>
    {err && <p className="cp-vide" role="alert">Tes livraisons n'arrivent pas. Nouvel essai dans un instant.</p>}
    {L && !L.length && !err && <p className="cp-vide">Des planches, un morceau, un chapitre : confie ton travail à quelqu'un, et ses retours arrivent ici, au bon endroit.</p>}
    {[["Reçues", (L || []).filter((e) => !e.moi)], ["Envoyées", (L || []).filter((e) => e.moi)]].map(([t, X]) => X.length > 0 && <section key={t}><h3>{t}</h3><div className="lz-lg">{X.map((e) => <Colis key={e.l.v.id + e.id} e={e} v={e.l.v}>{", "}{e.moi ? `à ${a(e)}` : `de ${e.nom.split(" ")[0]}`}<em className={e.neufs || (!e.moi && !e.vu) ? "neuf" : ""}>{!e.moi && !e.vu ? "À découvrir" : e.neufs ? `${e.neufs} nouveau${e.neufs > 1 ? "x" : ""} retour${e.neufs > 1 ? "s" : ""}` : e.retours ? `${e.retours} retour${e.retours > 1 ? "s" : ""}` : e.moi ? (e.vu ? "Vu" : "Pas encore ouvert") : quand(e.cree)}</em></Colis>)}</div></section>)}</div>;
}

const apercu = (x) => (x.f.dernier ? `${x.f.dernier.moi ? "Toi : " : x.tous ? x.f.dernier.nom + " : " : ""}${x.f.dernier.texte}` : x.f.la ? "Est là en ce moment" : "Aucun message");
export default function Discussion({ onFermer, haut, toi = "Toi" }) {
  const { lieux, fil: demande, plein, onglet, choisi, equipe } = useCp(); const S = useSalle(); const L = useGens(); const [sig, setSig] = useState(""); const ts = useRef(0); const [liste, setListe] = useState(false); const [pos, setPos] = useState(null); const boite = useRef(null);
  const lire = useCallback(async () => { const R = {}; await Promise.all(lieux.map(async (l) => { try { R[l.v.id] = await l.v.get("/salle/fils"); } catch (_) { /* ce lieu ne répond plus */ } })); cp.maj({ data: { ...cp.lire().data, ...R }, neufs: Object.values(R).reduce((n, d) => n + d.fils.reduce((a, f) => a + f.neufs, 0), 0) }); }, [lieux]);
  useEffect(() => { lire(); const i = setInterval(lire, 12000), a = salle.sur("msg", () => setTimeout(lire, 400)); return () => { clearInterval(i); a(); }; }, [lire, S.presents.length]);
  // la personne demandée, ou celle qui vient d'écrire, ou la dernière à qui l'on a parlé
  const veut = demande && !demande.onglet ? (!demande.fil && demande.v && L.find((y) => y.l.v.id === demande.v && !y.tous)) || L.find((y) => y.f.fil === demande.fil && (!demande.v || y.l.v.id === demande.v)) || (demande.fil && L.find((y) => y.f.fil === demande.fil)) || null : null;
  const cur = veut || L.find((x) => cleDe(x) === choisi) || L.find((x) => x.f.neufs > 0) || L[0] || null; const ici = cur ? cleDe(cur) : "";
  useEffect(() => { if (veut) { cp.maj({ choisi: ici, fil: null }); setListe(false); } else if (ici && ici !== choisi) cp.maj({ choisi: ici }); }, [veut, ici, choisi]);
  useEffect(() => { toast.dismiss("cp-msg"); }, []);
  useEffect(() => { if (!ici) return undefined; const t = setTimeout(lire, 1200); return () => clearTimeout(t); }, [ici, lire]);
  const signal = useCallback((x) => { clearTimeout(ts.current); setSig(""); if (x) requestAnimationFrame(() => setSig(x)); if (x && x !== "ecrit") ts.current = setTimeout(() => setSig(""), 1300); }, []);
  useEffect(() => { setSig(""); }, [ici]);
  // le retour du téléphone et Échap ferment ce qui est au-dessus
  useRetour(!!plein, onFermer);
  useEffect(() => { if (plein) return undefined; const f = (e) => { if (e.key === "Escape") onFermer(); }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, [plein]); // eslint-disable-line react-hooks/exhaustive-deps
  // la bulle s'ouvre au-dessus du visage, dans le dock ; ailleurs, en bas à droite
  useLayoutEffect(() => { if (plein) return undefined; const f = () => { const b = document.querySelector("[data-testid=nxos-dock-rei]"); if (!b || window.innerWidth < 900 || !b.offsetParent) { setPos(null); return; } const r = b.getBoundingClientRect(); setPos({ right: Math.max(12, window.innerWidth - r.right - 8), bottom: Math.max(12, window.innerHeight - r.top + 10) }); }; f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, [plein]);
  const glisse = useGlisse(ici); const moi = lieux.some((l) => l.v.id === "moi"); const lieu = useMemo(() => cur && styleLieu(cur.l.s && !cur.l.moi ? cur.l.s : { slug: cur.nom }), [ici]); // eslint-disable-line react-hooks/exhaustive-deps
  const etat = cur && (sig === "ecrit" ? "Écrit" : cur.tous ? `${S.presents.length > 1 ? S.presents.length : "Aucune"} personne${S.presents.length > 1 ? "s" : ""} ici` : cur.f.la ? (cur.f.hote ? "Dans son Atelier" : "Chez toi, en ce moment") : cur.f.hote ? "Pas dans son Atelier" : "Pas chez toi en ce moment");
  const vide = <div className="lz-vide"><p>{moi ? "Personne encore. Il suffit d'un prénom pour commencer." : "La discussion s'ouvre dès que tu as un visa."}</p>{moi && <button type="button" className="cp-go" onClick={() => cp.maj({ nouveau: {} })} data-testid="cp-nouveau"><IoPersonAddOutline size={20} />Écrire à quelqu'un</button>}</div>;
  if (!plein) return <div className={"eqh eqa bl" + (pos ? " au-dock" : "")} ref={boite} style={pos ? { right: pos.right, bottom: pos.bottom, left: "auto", top: "auto" } : undefined} {...glisse} data-prive>
    <Onglets mode="messages" visiteur={!moi} /><Gens ici={ici} />
    <section className="eq-bulle bl-b" key={ici} role="dialog" aria-label={cur ? `Discussion avec ${cur.nom}` : "Discussion"} data-testid="bulle-chat">
      {cur ? <><header className={"bl-h " + sig}><Tete nom={cur.nom} photo={cur.photo} la={cur.f.la} t={52} /><div><b>{cur.nom}</b><small>{etat}</small></div>
        <button type="button" className="cp-ic" onClick={() => cp.maj({ plein: true })} aria-label="Plein écran" title="Plein écran" data-testid="bl-grand"><IoExpandOutline size={21} /></button><button type="button" className="cp-ic" onClick={onFermer} aria-label="Fermer la discussion" data-testid="cp-fermer"><IoClose size={23} /></button></header>
        <Fil key={ici} v={cur.l.v} fil={cur.f.fil} nom={cur.nom} signal={signal} /></>
        : <><header className="bl-h"><div><b>Discussion</b></div><button type="button" className="cp-ic" onClick={onFermer} aria-label="Fermer la discussion" data-testid="cp-fermer"><IoClose size={23} /></button></header>{vide}</>}
    </section></div>;
  const G = onglet === "livraisons";
  return createPortal(<section className={"cp lz" + (liste || G ? " liste" : "") + (G ? " livs" : "")} role="dialog" aria-modal="true" aria-label="Discussion" data-prive data-testid="liaison">
    <aside><header><button type="button" className="cp-ic" onClick={onFermer} aria-label="Fermer" data-testid="cp-fermer"><IoClose size={24} /></button><div role="tablist">{[["gens", "Discussions"], ["livraisons", "Livraisons"]].map(([k, t]) => <button type="button" key={k} role="tab" aria-selected={onglet === k} className={onglet === k ? "on" : ""} onClick={() => cp.maj({ onglet: k })} data-testid={`lz-${k}`}>{t}</button>)}</div></header>
      <div className="cp-liste">{L.map((x) => <button type="button" key={cleDe(x)} className={cleDe(x) === ici && !G ? "on" : ""} onClick={() => { cp.maj({ choisi: cleDe(x), onglet: "gens" }); setListe(false); }} data-testid={`cp-fil-${x.f.fil}`}>{x.tous ? <span className="cp-tete" style={{ "--t": "50px" }}><IoPeopleOutline size={23} /></span> : <Tete nom={x.nom} photo={x.photo} la={x.f.la} t={50} />}<span><b>{x.nom}</b><small>{apercu(x)}</small></span>{x.f.neufs > 0 ? <i className="cp-n">{x.f.neufs}</i> : x.f.dernier && <time>{quand(x.f.dernier.cree)}</time>}</button>)}
        {!L.length && vide}{moi && L.length > 0 && <button type="button" onClick={() => cp.maj({ nouveau: {} })} data-testid="cp-nouveau"><span className="cp-tete" style={{ "--t": "50px" }}><IoAdd size={25} /></span><span><b>Écrire à quelqu'un d'autre</b><small>Un membre, ou un prénom</small></span></button>}</div></aside>
    {G ? <main className="lz-main"><button type="button" className="cp-ic lz-ret" onClick={onFermer} aria-label="Fermer"><IoClose size={24} /></button><Livraisons /></main> : cur ? <main className="lz-main" key={ici}>
      <header className={"lz-h " + sig + (cur.f.la ? " la" : "")}><i className="lz-lieu" style={lieu} />
        <nav><button type="button" className="cp-ic lz-ret" onClick={() => setListe(true)} aria-label="Toutes les discussions" data-testid="lz-liste"><IoArrowBack size={24} /></button><span />{cur.l.adresse && <button type="button" className="cp-ic" onClick={() => window.location.assign(`${cur.l.adresse.replace(/\/$/, "")}/voyage/chez`)} aria-label={`Aller à la porte de ${cur.nom}`} title="Aller à sa porte"><IoEnterOutline size={24} /></button>}{equipe && <button type="button" className="cp-ic" onClick={() => cp.maj({ plein: false })} aria-label="Revenir à la bulle" title="Revenir à la bulle" data-testid="lz-petit"><IoContractOutline size={23} /></button>}</nav>
        <div className="lz-l"><Tete nom={toi} photo={cp.lire().photos.moi} la t={54} /><span className="lz-fil" aria-hidden="true"><b /></span>{cur.tous ? <span className="cp-tete" style={{ "--t": "84px" }}><IoPeopleOutline size={38} /></span> : <Tete nom={cur.nom} photo={cur.photo} la={cur.f.la} t={84} />}</div>
        <h2>{cur.nom}</h2><p>{etat}</p></header>
      {haut?.(cur)}<Fil key={ici} v={cur.l.v} fil={cur.f.fil} nom={cur.nom} signal={signal} grand /></main> : <main className="lz-main">{vide}</main>}
  </section>, document.body);
}
