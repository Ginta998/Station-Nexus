// Les boutons du vocal : appeler ou rejoindre ; puis couper son micro et raccrocher. Les mêmes partout (28 déc.).
import { useEffect, useState } from "react";
import { IoCall, IoCallOutline, IoMicOffOutline, IoMicOutline } from "react-icons/io5";
import { salle, useSalle } from "@/lib/salle";
import { basculer, enVocal, quitter, rejoindre, useVocal } from "./moteurVocal";
import { couleurDe } from "./Curseurs";
import { Tete } from "./Discussion";

const prenoms = (S, L) => { const N = L.map((k) => (S.presents.find((p) => p.pid === k)?.nom || "").split(" ")[0]); return N.length > 2 ? `${N[0]} et ${N.length - 1} autres` : N.join(" et "); };
// où en est la voix de quelqu'un, en mots
export const voix = (p, S, V) => { const x = S.vocal[p.pid]; if (!x) return ""; const moi = p.pid === S.moi; if (V.on && !moi && V.lien[p.pid] !== "la") return V.lien[p.pid] === "rate" ? "Sa voix ne passe pas" : "Connexion"; return x.muet ? "Micro coupé" : V.parle[p.pid] ? "Parle" : "En vocal"; };

// « long » : avec les mots, dans le panneau de l'escouade ; sinon, à côté des visages
export default function Vocal({ long = false }) {
  const S = useSalle(), V = useVocal(); if (!S.vocalOk) return null;
  const la = enVocal(S).filter((k) => k !== S.moi), ferme = V.muet || V.sansMicro;
  const mic = V.sansMicro ? "Ouvrir mon micro" : V.muet ? "Rouvrir mon micro" : "Couper mon micro", appel = la.length ? "Rejoindre" : "Appeler";
  return <div className={"voc" + (long ? " long" : "")} data-testid={long ? "vocal-long" : "vocal"}>
    {!V.on || V.entre ? <button type="button" className={"voc-a" + (la.length ? " la" : "")} disabled={V.entre} onClick={() => rejoindre()} aria-label={la.length ? `Rejoindre le vocal avec ${prenoms(S, la)}` : "Appeler en vocal"} title={la.length ? `Rejoindre ${prenoms(S, la)}` : "Appeler en vocal"} data-testid={long ? "voc-entrer-long" : "voc-entrer"}><IoCallOutline size={20} aria-hidden="true" />{(long || la.length > 0) && <span>{V.entre ? "Un instant" : long ? (la.length ? `Rejoindre ${prenoms(S, la)} en vocal` : "Appeler en vocal") : appel}</span>}</button>
      : <><button type="button" className={"voc-m" + (ferme ? " non" : "")} onClick={basculer} aria-pressed={!ferme} aria-label={mic} title={mic} data-testid={long ? "voc-micro-long" : "voc-micro"}>{ferme ? <IoMicOffOutline size={20} aria-hidden="true" /> : <IoMicOutline size={20} aria-hidden="true" />}{long && <span>{mic}</span>}</button>
        <button type="button" className="voc-r" onClick={() => quitter()} aria-label="Raccrocher" title="Raccrocher" data-testid={long ? "voc-raccrocher-long" : "voc-raccrocher"}><IoCall size={19} aria-hidden="true" />{long && <span>Raccrocher</span>}</button></>}</div>;
}

// hors du bureau et de la visite, ou quand une page les couvre : les mêmes boutons, avec les visages, en haut de l'écran
export function VocalSuivi() {
  const S = useSalle(), V = useVocal(); const [cache, setCache] = useState(false);
  useEffect(() => { if (!V.on) { setCache(false); return undefined; } let n = 0; const f = () => { const e = [...document.querySelectorAll("[data-testid=vocal]")].filter((x) => !x.closest(".voc-suivi")); n = e.some((x) => { const r = x.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > window.innerHeight) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (x.contains(t) || t.closest(".esc-v,[data-sonner-toaster]")); }) ? 0 : n + 1; setCache(n > 1); }; const i = setInterval(f, 500); return () => clearInterval(i); }, [V.on]);
  if (!V.on || !cache) return null; const L = S.presents.filter((p) => S.vocal[p.pid] && p.pid !== salle.e.moi);
  return <div className="voc-suivi" role="group" aria-label="Vocal en cours" data-testid="vocal-suivi">{L.slice(0, 4).map((p) => <span key={p.pid} className={"esc-p" + (V.parle[p.pid] ? " parle" : "")} style={{ "--c": couleurDe(p.pid) }} title={p.nom}><Tete nom={p.nom} photo={p.photo} /></span>)}{L.length > 4 && <b>+{L.length - 4}</b>}{L.length === 0 && <span className="voc-seul">En attente</span>}<Vocal /></div>;
}
