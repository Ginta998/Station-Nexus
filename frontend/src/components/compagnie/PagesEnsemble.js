// Écrire à plusieurs, en direct : chacun voit l'autre écrire, passage par passage. Un passage est tenu par une personne à la fois.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoAdd, IoClose, IoDocumentTextOutline } from "react-icons/io5";
import { toast } from "sonner";
import { salle, useSalle, dit } from "@/lib/salle";
import { Tete } from "./Discussion";

const propre = (h) => { const d = new DOMParser().parseFromString(h, "text/html"); d.querySelectorAll("div,span,font").forEach((e) => e.replaceWith(...e.childNodes)); return d.body.innerHTML; };
const BAL = /^(p|h1|h2|h3|h4|blockquote|li|pre)$/i;
// un bloc : sa balise (titre, paragraphe…) reste, on écrit dedans
function Bloc({ b, tenu, moiTient, agir, ajouter, retirer, prem }) {
  const r = useRef(null), t = useRef(0), der = useRef(""); const el = (() => { const d = new DOMParser().parseFromString(b.html, "text/html").body; return d.children.length === 1 && BAL.test(d.firstElementChild.tagName) ? { tag: d.firstElementChild.tagName.toLowerCase(), cls: d.firstElementChild.className, dans: d.firstElementChild.innerHTML } : { tag: "div", cls: "", dans: b.html }; })();
  const Tag = el.tag === "li" ? "div" : el.tag;
  useEffect(() => { const n = r.current; if (n && document.activeElement !== n && n.innerHTML !== el.dans) n.innerHTML = el.dans; }, [b.html]); // eslint-disable-line react-hooks/exhaustive-deps
  const html = () => { const x = propre(r.current.innerHTML); return el.tag === "div" ? (/^\s*</.test(x) ? x : `<p>${x}</p>`) : `<${el.tag}${el.cls ? ` class="${el.cls}"` : ""}>${x}</${el.tag}>`; };
  const ecrire = (vite) => { clearTimeout(t.current); const f = () => { const h = html(); if (h !== der.current) { der.current = h; agir({ op: "ecrire", bloc: b.id, html: h }); } }; if (vite) f(); else t.current = setTimeout(f, 220); };
  useEffect(() => () => clearTimeout(t.current), []);
  const touche = (e) => { e.stopPropagation(); if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); const s = window.getSelection(), g = s.getRangeAt(0); g.deleteContents(); g.setEndAfter(r.current.lastChild || r.current); const f = g.extractContents(), d = document.createElement("div"); d.append(f); ecrire(true); ajouter(b.id, `<p>${d.innerHTML}</p>`); }
    if (e.key === "Backspace" && !r.current.textContent && !r.current.querySelector("img")) { e.preventDefault(); retirer(b.id); } };
  const coller = (e) => { e.preventDefault(); const L = (e.clipboardData.getData("text/plain") || "").split(/\r?\n/).filter((x, i, a) => x.trim() || a.length === 1); document.execCommand("insertText", false, L[0] || ""); ecrire(true); if (L.length > 1) ajouter(b.id, null, L.slice(1, 200)); };
  const fige = b.fixe || !!tenu;
  return <div className={"pg-bloc" + (tenu ? " tenu" : "") + (b.fixe ? " fixe" : "")} data-bloc={b.id}>{tenu && <span className="pg-qui"><Tete nom={tenu.nom} t={26} />{tenu.nom} écrit</span>}
    {b.fixe ? <div className="pg-t" title="Ce passage se modifie dans l'Atelier" dangerouslySetInnerHTML={{ __html: b.html }} />
      : <Tag ref={r} className={"pg-t " + el.cls} contentEditable={!fige} suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={prem ? "Premier passage" : "Passage"} data-vide={prem ? "Commence à écrire…" : ""} spellCheck onFocus={() => { der.current = b.html; if (!moiTient) agir({ op: "tenir", bloc: b.id }); }} onBlur={() => { ecrire(true); agir({ op: "lacher", bloc: b.id }); }} onInput={() => ecrire()} onKeyDown={touche} onPaste={coller} />}</div>;
}

export function PageLive({ v, id, onFermer }) {
  const [P, setP] = useState(null); const [tient, setT] = useState({}); const [err, setErr] = useState(""); const [etat, setEtat] = useState(""); const S = useSalle(); const vers = useRef(null), file = useRef(Promise.resolve()); const PR = useRef(null); PR.current = P;
  const lire = useCallback(async () => { try { const d = await v.get(`/salle/page/${encodeURIComponent(id)}`); setP((x) => { if (!x) return d; const act = document.activeElement?.closest?.("[data-bloc]")?.dataset.bloc; return { ...d, blocs: d.blocs.map((b) => (b.id === act ? x.blocs.find((y) => y.id === act) || b : b)) }; }); setT(d.tient); setErr(""); } catch (e) { setErr(dit(e, "La page ne s'ouvre pas")); } }, [v, id]);
  useEffect(() => { lire(); const i = setInterval(() => { if (document.visibilityState === "visible") lire(); }, 20000);
    const f = salle.sur("page", ({ d, de, c }) => { if (d.page !== id || c === salle.c) return; void de;
      if (d.op === "tenir" || d.op === "ecrire") setT((t) => ({ ...Object.fromEntries(Object.entries(t).filter(([, x]) => x.pid !== d.pid)), [d.bloc]: { pid: d.pid, nom: d.nom, vu: Date.now() } }));
      if (d.op === "lacher") setT((t) => { const n = { ...t }; delete n[d.bloc]; return n; });
      setP((x) => { if (!x) return x; if (d.op === "ecrire") return { ...x, blocs: x.blocs.map((b) => (b.id === d.bloc ? { ...b, html: d.html, par: d.nom } : b)) }; if (d.op === "ajouter") { if (x.blocs.some((b) => b.id === d.neuf.id)) return x; const k = x.blocs.findIndex((b) => b.id === d.apres); const L = x.blocs.slice(); L.splice(k < 0 ? L.length : k + 1, 0, d.neuf); return { ...x, blocs: L }; } if (d.op === "retirer") return { ...x, blocs: x.blocs.filter((b) => b.id !== d.bloc) }; if (d.op === "titre") return { ...x, titre: d.titre }; return x; }); });
    const m = setInterval(() => setT((t) => { const L = Object.entries(t).filter(([, x]) => !x.vu || Date.now() - x.vu < 13000); return L.length === Object.keys(t).length ? t : Object.fromEntries(L); }), 3000);
    return () => { clearInterval(i); clearInterval(m); f(); }; }, [lire, id]);
  // les gestes partent dans l'ordre, un par un
  const agir = useCallback((o) => { const p = file.current.then(async () => { if (o.op === "ecrire") setEtat("…"); try { const r = await v.post(`/salle/page/${encodeURIComponent(id)}`, { ...o, c: salle.c }); if (o.op !== "tenir" && o.op !== "lacher") setEtat("Enregistré"); return r; } catch (e) { const s = e?.response?.status; if (o.op !== "lacher") { setEtat("Pas enregistré"); if (s === 409) { toast(dit(e, "Quelqu'un écrit ici")); document.activeElement?.blur?.(); lire(); } else toast.error(dit(e, "Pas enregistré : vérifie ta connexion")); } return null; } }); file.current = p; return p; }, [v, id, lire]);
  const ajouter = async (apres, html, lignes) => { const e = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;"); let a = apres; for (const h of lignes ? lignes.map((x) => `<p>${e(x)}</p>`) : [html]) { const r = await agir({ op: "ajouter", apres: a, html: h }); if (!r?.bloc) return; const y = a; vers.current = r.bloc.id; setP((x) => { if (x.blocs.some((b) => b.id === r.bloc.id)) return x; const k = x.blocs.findIndex((b) => b.id === y), L = x.blocs.slice(); L.splice(k + 1, 0, r.bloc); return { ...x, blocs: L }; }); a = r.bloc.id; } };
  const retirer = async (bid) => { const L = PR.current.blocs, k = L.findIndex((b) => b.id === bid); if (L.length < 2) return; const av = L[Math.max(0, k - 1)]; const r = await agir({ op: "retirer", bloc: bid }); if (r) { vers.current = av.id === bid ? L[k + 1].id : av.id; setP((x) => ({ ...x, blocs: x.blocs.filter((b) => b.id !== bid) })); } };
  useEffect(() => { if (!vers.current) return; const n = document.querySelector(`[data-bloc="${vers.current}"] [contenteditable]`); if (n) { const fin = vers.current; vers.current = null; n.focus(); const s = window.getSelection(), g = document.createRange(); g.selectNodeContents(n); g.collapse(!!n.textContent && !!fin && n.previousSibling == null && false); s.removeAllRanges(); s.addRange(g); } }, [P]);
  const autres = S.presents.filter((p) => p.pid !== S.moi);
  return createPortal(<div className="cp pg" role="dialog" aria-label={P?.titre || "Page à plusieurs"} data-testid="pg" data-main-ok>
    <header><span className="cp-gens">{autres.map((p) => <Tete key={p.pid} nom={p.nom} photo={p.photo} la t={32} />)}</span><small role="status">{etat}</small><button className="cp-ic" onClick={onFermer} aria-label="Fermer la page" data-testid="pg-fermer"><IoClose size={23} /></button></header>
    <div className="pg-corps">{err && <p role="alert">{err}</p>}{P && <><input className="pg-titre" value={P.titre} readOnly={id.startsWith("item:")} maxLength={120} aria-label="Titre" onKeyDown={(e) => e.stopPropagation()} onChange={(e) => setP({ ...P, titre: e.target.value })} onBlur={() => { if (!id.startsWith("item:")) agir({ op: "titre", titre: P.titre }); }} />
      {P.blocs.map((b, i) => <Bloc key={b.id} b={b} prem={i === 0 && P.blocs.length === 1} tenu={tient[b.id] && tient[b.id].pid !== P.moi ? tient[b.id] : null} moiTient={tient[b.id]?.pid === P.moi} agir={agir} ajouter={ajouter} retirer={retirer} />)}
      <button className="pg-plus" onClick={() => ajouter(P.blocs[P.blocs.length - 1].id, "<p></p>")}><IoAdd size={20} />Continuer</button></>}</div></div>, document.body);
}

export default function Pages({ v, hote, fiches = [] }) {
  const [L, setL] = useState(null); const [id, setId] = useState(null); const [err, setErr] = useState("");
  const lire = useCallback(() => v.get("/salle/pages").then((d) => { setL(d); setErr(""); }).catch((e) => setErr(dit(e, "La table ne répond pas"))), [v]);
  useEffect(() => { lire(); const i = setInterval(lire, 15000); return () => clearInterval(i); }, [lire]);
  const neuve = async () => { try { const c = await v.post("/voyage/commun", { titre: "Sans titre", texte: "" }); await lire(); setId(c.id); } catch (e) { toast.error(dit(e, "La page n'est pas créée")); } };
  return <div className="pgs"><button type="button" className="btn" onClick={neuve} data-testid="pg-neuve"><IoAdd size={19} />Nouvelle page</button>{err && <p role="alert">{err}</p>}
    {L?.length > 0 && <div className="pgs-g">{L.map((x) => <button type="button" key={x.id} onClick={() => setId(x.id)} data-testid={`pg-${x.id}`}><b>{x.titre}</b><span>{(x.texte || "").slice(0, 160)}</span><small>{x.auteur}</small></button>)}</div>}
    {L && !L.length && <p className="muted">La table est vide. Pose la première page : vous l'écrirez en même temps.</p>}
    {fiches.length > 0 && <><h3 className="vh">Dans l'Atelier de {hote}</h3><div className="pgs-l">{fiches.slice(0, 60).map((f) => <button type="button" key={f.id} onClick={() => setId("item:" + f.id)} data-testid={`pg-item-${f.id}`}><IoDocumentTextOutline size={19} /><span>{f.title}</span></button>)}</div></>}
    {id && <PageLive v={v} id={id} onFermer={() => { setId(null); lire(); }} />}</div>;
}
