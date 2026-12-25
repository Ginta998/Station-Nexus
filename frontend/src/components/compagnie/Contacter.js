// « Écris à quelqu'un pour moi » : dans la bulle, Rei prend le message et le fait partir. Rien ne part sans que tu touches Envoyer.
// Aucune IA : elle reconnaît le prénom, et garde tes mots tels quels.
import { useEffect, useMemo, useRef, useState } from "react";
import { IoClose, IoPaperPlaneOutline } from "react-icons/io5";
import Visage from "@/components/equipe/Visage";
import { EQUIPE } from "@/data/equipe";
import { playVoix } from "@/lib/sound";
import { dit } from "@/lib/salle";
import { cp, ouvrirDiscussion, useGens } from "./etat";
import { Tete } from "./Discussion";

const plat = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function comprendre(t, G) { // « Écris à Lina que j'ai fini la planche » → Lina, « J'ai fini la planche »
  const m = /^\s*(?:rei\s*[, ]\s*)?(?:peux-tu |tu peux )?(?:écris|écrire|ecris|dis|dire|envoie|envoyer|réponds|reponds|préviens|previens)(?:-lui)?\s+(?:(?:un|ce)\s+(?:petit\s+)?(?:mot|message)\s+)?(?:à\s+|a\s+)?(.+)$/is.exec(t); const r = m ? m[1] : t; const p = plat(r);
  const x = G.filter((g) => !g.tous).map((g) => ({ g, n: [g.nom, g.nom.split(" ")[0]].find((n) => p.startsWith(plat(n)) && !/[a-z0-9]/.test(p[plat(n).length] || " ")) })).find((y) => y.n); if (!x) return { g: null, texte: "" };
  const s = r.slice(x.n.length).replace(/^\s*(?:[:,]\s*)?(?:de ma part\s+)?(?:que\s+|qu['’]|:\s*)?/i, "").trim(); return { g: x.g, texte: s ? s[0].toUpperCase() + s.slice(1) : "" };
}
export default function Contacter({ onFermer }) {
  const G = useGens(), P = useMemo(() => G.filter((x) => !x.tous && !x.l.v.salon), [G]); const m = EQUIPE.rei; const [t, setT] = useState(""); const [choix, setChoix] = useState(null); const [att, setAtt] = useState(false); const [fini, setFini] = useState(""); const [err, setErr] = useState(""); const c = useRef(null);
  useEffect(() => { playVoix("rei", "entre"); if (window.matchMedia("(hover:hover)").matches) c.current?.focus(); }, []);
  const lu = comprendre(t, P), g = lu.g || choix, texte = lu.g ? lu.texte : choix ? t.trim() : ""; const nom = g?.nom.split(" ")[0];
  const dire = fini ? `C'est parti. Je te passe ${fini}.` : err || (!P.length ? "Je n'ai encore personne à joindre pour toi. Donne-moi un prénom, et je prends la suite." : g && texte ? `Pour ${nom} : « ${texte} ». Je l'envoie ?` : g ? `${nom}, d'accord. Tu veux lui dire quoi ?` : "Dis-moi à qui, et quoi. Je m'en occupe.");
  const envoyer = async (e) => { e?.preventDefault(); if (!g || !texte || att) return; setAtt(true); setErr(""); try { await g.l.v.post("/salle/messages", { fil: g.f.fil, texte, image: "" }); playVoix("rei", "heureuse"); setFini(nom); setTimeout(() => { onFermer(); ouvrirDiscussion({ v: g.l.v.id, fil: g.f.fil }); }, 1100); } catch (x) { setErr(dit(x, "Ça n'est pas passé. Je garde ton mot : on réessaie ?")); setAtt(false); } };
  return <div className="eq-bulle ct" style={{ "--eq": m.couleur }} role="dialog" aria-label="Écrire à quelqu'un avec Rei" data-testid="contacter"><div className="eq-head"><span className="eq-face"><Visage who="rei" expr={fini ? "heureuse" : err ? "inquiete" : "sourire"} talking={false} /></span><div className="eq-id"><b>{m.nom}</b></div><button type="button" className="eq-x" onClick={onFermer} aria-label="Fermer"><IoClose size={18} /></button></div>
    <p className="ct-dit" aria-live="polite">{dire}</p>
    {!fini && (P.length ? <><div className="ct-g">{P.slice(0, 8).map((x) => <button type="button" key={x.l.v.id + x.f.fil} className={g === x ? "on" : ""} aria-pressed={g === x} onClick={() => { setChoix(x); if (lu.g) setT(lu.texte); c.current?.focus(); }} data-testid={`ct-${x.f.fil}`}><Tete nom={x.nom} photo={x.photo} la={x.f.la} t={46} /><span>{x.nom.split(" ")[0]}</span></button>)}</div>
      <form onSubmit={envoyer}><textarea ref={c} rows={2} value={t} maxLength={1500} onChange={(e) => { setT(e.target.value); setErr(""); }} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(hover:hover)").matches) envoyer(e); }} placeholder={choix ? `Ton mot pour ${nom}` : `Écris à ${P[0].nom.split(" ")[0]} que j'ai fini`} aria-label="Ton message" data-testid="ct-texte" /><button className="cp-go" disabled={!g || !texte || att} data-testid="ct-envoyer"><IoPaperPlaneOutline size={19} />{g ? `Envoyer à ${nom}` : "Envoyer"}</button></form></>
      : <button type="button" className="cp-go" onClick={() => { onFermer(); cp.maj({ nouveau: {} }); }}>Écrire à quelqu'un</button>)}</div>;
}
