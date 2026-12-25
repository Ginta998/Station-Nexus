// Une livraison ouverte : on écoute, on lit, on regarde, et chaque retour se pose à l'endroit précis. Les deux côtés voient la même page.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoArrowBack, IoChatbubbleOutline, IoCheckmark, IoSend, IoTrashOutline } from "react-icons/io5";
import { toast } from "sonner";
import { dit, salle } from "@/lib/salle";
import { Lecteur } from "@/components/atelier/Maquettes";
import { cp, ouvrirDiscussion } from "./etat";
import { useRetour } from "./retour";
import { ImageDe, quoi } from "./Discussion";

function Note({ r, mien, moi, fait, effacer, n }) {
  return <div className={"li-n" + (r.fait ? " fait" : "")} onClick={(e) => e.stopPropagation()}><div><b>{n ? `${n}. ` : ""}{r.pid === moi ? "Toi" : r.nom}</b><p>{r.texte}</p></div>
    {mien && <button type="button" onClick={() => fait(r)} aria-pressed={r.fait} aria-label={r.fait ? "Remettre à faire" : "C'est fait"} title={r.fait ? "Remettre à faire" : "C'est fait"}><IoCheckmark size={21} /></button>}
    {(mien || r.pid === moi) && <button type="button" onClick={() => effacer(r)} aria-label="Effacer ce retour" title="Effacer"><IoTrashOutline size={18} /></button>}</div>;
}
function Dire({ dire, place, auto, fin }) {
  const [t, setT] = useState(""); const [att, setAtt] = useState(false); const c = useRef(null); useEffect(() => { if (auto) c.current?.focus({ preventScroll: false }); }, [auto]);
  const go = async (e) => { e?.preventDefault(); if (!t.trim() || att) return; setAtt(true); if (await dire(t.trim())) { setT(""); fin?.(); } setAtt(false); };
  return <form className="li-r" onSubmit={go} onClick={(e) => e.stopPropagation()}><textarea ref={c} rows={1} value={t} maxLength={1500} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") fin?.(); if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(hover:hover)").matches) go(e); }} placeholder={place} aria-label={place} data-testid="li-retour" /><button className="cp-ic go" disabled={!t.trim() || att} aria-label="Poser ce retour" data-testid="li-poser"><IoSend size={20} /></button></form>;
}

export default function Envoi({ v, id }) {
  const [e, setE] = useState(null); const [err, setErr] = useState(""); const [ici, setIci] = useState(null); const place = useRef({});
  const lire = useCallback(() => v.get(`/salle/envois/${id}`).then((d) => { setE(d); setErr(""); }).catch((x) => setErr(dit(x, "La livraison ne s'ouvre pas. Vérifie ta connexion."))), [v, id]);
  useEffect(() => { lire(); const a = salle.sur("envoi", (x) => { if (x.d.id === id) lire(); }), i = setInterval(lire, 7000); return () => { a(); clearInterval(i); }; }, [lire, id]);
  const fermer = () => cp.maj({ envoi: null }); useRetour(true, fermer);
  const poser = async (x) => { try { await v.post(`/salle/envois/${id}/retours`, x); await lire(); return true; } catch (er) { toast.error(dit(er, "Le retour n'est pas parti. Réessaie.")); return false; } };
  const fait = (r) => v.put(`/salle/envois/${id}/retours/${r.id}`, { fait: !r.fait }).then(lire).catch((er) => toast.error(dit(er, "Pas enregistré")));
  const effacer = (r) => v.del(`/salle/envois/${id}/retours/${r.id}`).then(lire).catch((er) => toast.error(dit(er, "Pas effacé")));
  const [sur, setSur] = useState(false); const reprendre = async () => { try { await v.del(`/salle/envois/${id}`); fermer(); toast.dismiss("cp-env"); toast.success("Livraison reprise"); } catch (er) { toast.error(dit(er, "La livraison n'est pas reprise")); } };
  // le lecteur des Maquettes, branché sur la livraison : même onde, même boucle, mêmes retours à la seconde
  const vs = useMemo(() => ({ ...v, get: (u, x) => v.get(`/salle/envois/${id}/f/0`, x), post: (u, b) => v.post(`/salle/envois/${id}/retours`, { t: b.t, texte: b.texte }) }), [v, id]);
  const vers = useMemo(() => ({ id: "v", duree: e?.duree, pics: e?.pics || [] }), [e?.duree, e?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const R = e?.retours || [], N = { mien: e?.moi, moi: e?.pid, fait, effacer }; const general = R.filter((r) => (e.type === "texte" ? r.bloc == null : r.img == null));
  return createPortal(<section className="cp li" role="dialog" aria-modal="true" aria-label={e?.titre || "Livraison"} data-prive data-testid="livraison">
    <header><button type="button" className="cp-ic" onClick={fermer} aria-label="Retour" data-testid="li-fermer"><IoArrowBack size={24} /></button><span />{e && <button type="button" className="cp-lg" onClick={() => ouvrirDiscussion({ v: v.id, fil: e.fil })}><IoChatbubbleOutline size={20} />En parler</button>}{e?.moi && <button type="button" className="cp-ic" onClick={() => setSur(!sur)} aria-expanded={sur} aria-label="Reprendre la livraison" title="Reprendre la livraison" data-testid="li-reprendre"><IoTrashOutline size={21} /></button>}</header>
    {sur && <div className="li-sur" role="alertdialog" aria-label="Reprendre la livraison"><p>Reprendre cette livraison ? Elle disparaît des deux côtés, avec ses retours. Ton original ne bouge pas.</p><button type="button" className="cp-go off" onClick={reprendre} data-testid="li-oui">Reprendre</button><button type="button" className="cp-lg" onClick={() => setSur(false)}>Garder</button></div>}
    <div className="li-c">{err && !e && <p className="cp-vide" role="alert">{err}</p>}{e && <>
      <h1>{e.titre}</h1><p className="li-de">{e.moi ? (e.vu ? `Vu le ${new Date(e.vu).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} à ${new Date(e.vu).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}` : "Pas encore ouvert") : `De ${e.nom}`}{", "}{quoi(e).toLowerCase()}</p>
      {e.type === "son" && <div className="mq li-son"><Lecteur m={{ id, titre: e.titre }} vers={vers} v={vs} retours={R.map((r) => ({ ...r, v: "v", nom: r.pid === e.pid ? "Toi" : r.nom }))} noter hote={e.moi} place={place} onRetour={() => lire()} onFait={fait} onEffacer={effacer} /></div>}
      {e.type === "texte" && <div className="li-txt">{e.blocs.map((b, i) => { const L = R.filter((r) => r.bloc === i); return <div key={i} className={"li-b" + (ici === i ? " on" : "")} role="button" tabIndex={0} onClick={() => { if (!String(window.getSelection() || "")) setIci(ici === i ? null : i); }} onKeyDown={(x) => { if (x.key === "Enter" && x.target === x.currentTarget) setIci(i); }} data-testid={`li-bloc-${i}`}>
        <div dangerouslySetInnerHTML={{ __html: b }} />{L.map((r) => <Note key={r.id} r={r} {...N} />)}{ici === i && <Dire auto place="Ce que tu en penses" dire={(texte) => poser({ texte, bloc: i })} fin={() => setIci(null)} />}</div>; })}</div>}
      {e.type === "images" && Array.from({ length: e.n }, (_, i) => { const L = R.filter((r) => r.img === i); return <div key={i}><div className="li-i" onClick={(x) => { const b = x.currentTarget.getBoundingClientRect(); setIci({ img: i, x: (x.clientX - b.left) / b.width, y: (x.clientY - b.top) / b.height }); }} data-testid={`li-img-${i}`}><ImageDe v={v} e={id} i={i} />
        {L.map((r, j) => <button type="button" key={r.id} className={"li-pt" + (r.fait ? " fait" : "")} style={{ left: r.x * 100 + "%", top: r.y * 100 + "%" }} onClick={(x) => { x.stopPropagation(); document.getElementById("li-" + r.id)?.scrollIntoView({ block: "center", behavior: "smooth" }); }} aria-label={`Retour ${j + 1}, ${r.nom}`}>{j + 1}</button>)}{ici?.img === i && <span className="li-pt" style={{ left: ici.x * 100 + "%", top: ici.y * 100 + "%" }}>+</span>}</div>
        <div className="li-sous">{ici?.img === i && <Dire auto place="Ce que tu vois ici" dire={(texte) => poser({ texte, ...ici })} fin={() => setIci(null)} />}{L.map((r, j) => <div key={r.id} id={"li-" + r.id}><Note r={r} n={j + 1} {...N} /></div>)}</div></div>; })}
      {e.type !== "son" && <div className={e.type === "texte" ? "li-txt" : "li-sous"}><h2>Sur l'ensemble</h2>{general.map((r) => <Note key={r.id} r={r} {...N} />)}<Dire place={e.moi ? "Répondre" : "Ton impression"} dire={(texte) => poser({ texte })} /></div>}
    </>}</div></section>, document.body);
}
