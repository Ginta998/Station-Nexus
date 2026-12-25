// La discussion : disponible tout le temps, partout dans la Station. Un fil à deux par visa, et un fil « Tous ensemble » par Atelier.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { IoArrowBack, IoClose, IoImageOutline, IoSend, IoPeopleOutline, IoPersonAddOutline } from "react-icons/io5";
import { toast } from "sonner";
import { salle, useSalle, dit } from "@/lib/salle";
import { cp, useCp } from "./etat";
import { reduire } from "@/components/voyage/terminal/base";

export const Tete = ({ nom, photo, la, t }) => <span className={"cp-tete" + (la ? " la" : "")} style={{ ...(photo ? { backgroundImage: `url(${photo})` } : {}), ...(t ? { "--t": t + "px" } : {}) }} aria-hidden="true">{!photo && (nom || "?").trim()[0]?.toUpperCase()}</span>;
const heure = (d) => { const x = new Date(d), j = new Date(); return x.toDateString() === j.toDateString() ? x.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : x.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); };

export function Fil({ v, fil, nom, simple }) {
  const [L, setL] = useState(null); const [moi, setMoi] = useState(""); const [plus, setPlus] = useState(false); const [t, setT] = useState(""); const [im, setIm] = useState(""); const [att, setAtt] = useState(false); const [err, setErr] = useState("");
  const boite = useRef(null), bas = useRef(true), haut = useRef(0);
  const lire = useCallback(async () => { try { const d = await v.get("/salle/messages", { params: { fil } }); setMoi(d.moi); setErr(""); setL((x) => { const vieux = (x || []).filter((m) => d.messages.length && m.cree < d.messages[0].cree); return [...vieux, ...d.messages]; }); setPlus((p) => (L ? p : d.plus)); cp.maj({ lu: Date.now() }); } catch (e) { setErr(dit(e, "La discussion ne répond pas. Nouvel essai dans un instant.")); } }, [v, fil]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setL(null); bas.current = true; lire(); const a = salle.sur("msg", (e) => { if (e.d.fil === fil || (fil === "" && e.d.fil !== "tous")) lire(); }); const i = setInterval(() => { if (document.visibilityState === "visible") lire(); }, salle.v?.id === v.id ? 15000 : 5000); return () => { a(); clearInterval(i); }; }, [lire, fil, v]);
  useLayoutEffect(() => { const b = boite.current; if (!b) return; if (haut.current) { b.scrollTop = b.scrollHeight - haut.current; haut.current = 0; } else if (bas.current) b.scrollTop = b.scrollHeight; }, [L]);
  const avant = async () => { const b = boite.current; try { const d = await v.get("/salle/messages", { params: { fil, avant: L[0].cree } }); haut.current = b.scrollHeight - b.scrollTop; setPlus(d.plus); setL((x) => [...d.messages, ...x]); } catch (e) { toast.error(dit(e, "Les anciens messages ne viennent pas")); } };
  const envoyer = async (e) => { e?.preventDefault(); const x = t.trim(); if ((!x && !im) || att) return; setAtt(true); bas.current = true; try { const m = await v.post("/salle/messages", { fil, texte: x, image: im }); setT(""); setIm(""); setL((y) => [...(y || []).filter((z) => z.id !== m.id), m]); } catch (er) { toast.error(dit(er, "Le message n'est pas parti. Il est toujours là : réessaie.")); } setAtt(false); };
  const image = async (f) => { if (!f) return; try { setIm(await reduire(f, 1280)); } catch (_) { toast.error("Cette image ne s'ouvre pas"); } };
  return <div className={"cp-fil" + (simple ? " simple" : "")}>
    <div className="cp-msgs" ref={boite} onScroll={(e) => { const b = e.currentTarget; bas.current = b.scrollHeight - b.scrollTop - b.clientHeight < 60; }} role="log" aria-label={`Discussion avec ${nom}`}>
      {plus && <button className="cp-lien" onClick={avant}>Voir plus tôt</button>}
      {L && !L.length && <p className="cp-vide">Écris le premier mot.</p>}
      {(L || []).map((m, i) => { const suite = i && L[i - 1].pid === m.pid && new Date(m.cree) - new Date(L[i - 1].cree) < 240000; return <div key={m.id} className={"cp-m" + (m.pid === moi ? " moi" : "") + (suite ? " suite" : "")}>{!suite && <small>{m.pid === moi ? "" : m.nom + " · "}{heure(m.cree)}</small>}{m.image && <img src={m.image} alt="Envoyée dans la discussion" />}{m.texte && <p>{m.texte}</p>}</div>; })}
      {err && <p className="cp-vide" role="alert">{err}</p>}
    </div>
    {im && <div className="cp-joint"><img src={im} alt="À envoyer" /><button onClick={() => setIm("")}>Retirer</button></div>}
    <form className="cp-ecrire" onSubmit={envoyer}><label className="cp-ic" title="Envoyer une image"><IoImageOutline size={21} /><input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { image(e.target.files?.[0]); e.target.value = ""; }} /></label>
      <textarea rows={1} value={t} maxLength={2000} onChange={(e) => setT(e.target.value)} onPaste={(e) => { const f = [...(e.clipboardData?.files || [])].find((x) => /^image\//.test(x.type)); if (f) { e.preventDefault(); image(f); } }} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(hover:hover)").matches) envoyer(e); }} placeholder="Ton message" aria-label="Ton message" data-testid="cp-texte" />
      <button className="cp-ic go" disabled={att || (!t.trim() && !im)} aria-label="Envoyer" data-testid="cp-envoyer"><IoSend size={19} /></button></form>
  </div>;
}

export default function Discussion({ onFermer, haut }) {
  const { lieux, fil: demande } = useCp(); const S = useSalle(); const [data, setData] = useState({}); const [ou, setOu] = useState(null); // ou : { l, f }
  const lire = useCallback(async () => { const R = {}; await Promise.all(lieux.map(async (l) => { try { R[l.v.id] = await l.v.get("/salle/fils"); } catch (_) { /* ce lieu ne répond plus */ } })); setData((d) => ({ ...d, ...R })); cp.maj({ data: { ...cp.lire().data, ...R }, neufs: Object.values(R).reduce((n, d) => n + d.fils.reduce((a, f) => a + f.neufs, 0), 0) }); }, [lieux]);
  useEffect(() => { lire(); const i = setInterval(lire, 12000), a = salle.sur("msg", lire); return () => { clearInterval(i); a(); }; }, [lire, S.presents.length]);
  const L = lieux.flatMap((l) => (data[l.v.id]?.fils || []).filter((f) => f.fil !== "tous" || data[l.v.id].fils.length > (l.moi ? 2 : 1)).map((f) => ({ l, f, nom: f.fil === "tous" ? (l.moi ? "Tous ensemble, chez toi" : `Tous ensemble, chez ${l.nom}`) : f.hote ? l.nom : f.nom }))).sort((a, b) => String(b.f.dernier?.cree || "").localeCompare(String(a.f.dernier?.cree || "")));
  // un fil demandé (un message qu'on touche, un visiteur qu'on choisit), ou le seul qui existe
  useEffect(() => { if (!demande || !L.length) return; const x = (!demande.fil && demande.v && L.find((y) => y.l.v.id === demande.v && y.f.fil !== "tous")) || L.find((y) => y.f.fil === demande.fil && (!demande.v || y.l.v.id === demande.v)) || L.find((y) => y.f.fil === demande.fil); if (x) { setOu(x); cp.maj({ fil: null }); } }, [demande, L.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = ou || (L.length === 1 ? L[0] : null);
  return <section className="cp-panneau" role="dialog" aria-label="Discussion" data-prive>
    <header>{ou && L.length > 1 && <button className="cp-ic" onClick={() => { setOu(null); lire(); }} aria-label="Toutes les discussions"><IoArrowBack size={20} /></button>}<h2>{cur ? cur.nom : "Discussion"}</h2>{cur && lieux.some((l) => l.v.id === "moi") && <button className="cp-ic" onClick={() => cp.maj({ ouvert: false, inviter: true })} aria-label="Inviter quelqu'un" title="Inviter quelqu'un" data-testid="cp-inviter"><IoPersonAddOutline size={20} /></button>}<button className="cp-ic" onClick={onFermer} aria-label="Fermer la discussion" data-testid="cp-fermer"><IoClose size={22} /></button></header>
    {haut}
    {cur ? <Fil key={cur.l.v.id + cur.f.fil} v={cur.l.v} fil={cur.f.fil} nom={cur.nom} />
      : <div className="cp-liste">{L.map((x) => <button key={x.l.v.id + x.f.fil} onClick={() => setOu(x)} data-testid={`cp-fil-${x.f.fil}`}>{x.f.fil === "tous" ? <span className="cp-tete"><IoPeopleOutline size={20} /></span> : <Tete nom={x.nom} la={x.f.la} />}<span><b>{x.nom}</b><small>{x.f.dernier ? `${x.f.dernier.moi ? "Toi : " : x.f.fil === "tous" ? x.f.dernier.nom + " : " : ""}${x.f.dernier.texte}` : x.f.la ? "Est là en ce moment" : "Aucun message"}</small></span>{x.f.neufs > 0 && <i className="cp-n">{x.f.neufs}</i>}</button>)}
        {!L.length && <p className="cp-vide">Dès que tu délivres un visa, ou que tu en reçois un, la discussion s'ouvre ici.</p>}{lieux.some((l) => l.moi && l.v.id === "moi") && <button className="cp-inviter" onClick={() => cp.maj({ ouvert: false, inviter: true })} data-testid="cp-inviter"><span className="cp-tete">+</span><span><b>Inviter quelqu'un</b><small>Avec ou sans Station</small></span></button>}</div>}
  </section>;
}
