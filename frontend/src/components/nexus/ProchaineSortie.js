// Le compte à rebours de l'accueil. 28 déc. 2026 (Brichel) : il suit tout ce qui a une date (une œuvre, la suite d'une œuvre, un évènement),
// et il se règle ici même. Une date que le public ne voit pas encore se montre à l'artiste, avec le geste pour la montrer.
import { useEffect, useState } from "react";
import { IoCalendarOutline } from "react-icons/io5";
import { posterUrl } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { dateDe, heureDe } from "@/components/atelier/nexusos/oeuvres";

const p2 = (n) => String(n).padStart(2, "0");
export function useCompte(at, fini) {
  const [t, setT] = useState(Date.now()); const d = Math.max(0, new Date(at) - t), zero = d === 0;
  useEffect(() => { const i = setInterval(() => setT(Date.now()), 1000); return () => clearInterval(i); }, []);
  useEffect(() => { if (!zero || !fini) return undefined; const i = setTimeout(fini, 4000); return () => clearTimeout(i); }, [zero]); // eslint-disable-line react-hooks/exhaustive-deps
  return { zero, j: Math.floor(d / 864e5), h: p2(Math.floor(d / 36e5) % 24), m: p2(Math.floor(d / 6e4) % 60), s: p2(Math.floor(d / 1e3) % 60) };
}
export const imageDe = (d, w = 600) => (d.poster ? d.poster : d.it?.has_poster ? posterUrl(d.it.id, d.it.updated_at, w) : "");
export const quandDe = (d) => (!d.at ? d.quand || "Bientôt" : d.jour ? dateDe(d.at) : `${dateDe(d.at)} à ${heureDe(d.at)}`);
function Compte({ d, fini }) { const c = useCompte(d.at, fini); return <span className="cd-num" data-testid="drop-compte">{c.zero ? (d.jour ? "C'est aujourd'hui" : "C'est l'heure") : <>{c.j}<small>J</small> {c.h}<small>:</small>{c.m}<small>:</small>{c.s}</>}</span>; }

export default function ProchaineSortie({ s, kanji, admin, ouvrir, regler, programmer, planning, liste, dansListe, relire }) {
  const { sfx } = useApp(); const clic = (f) => (e) => { e.stopPropagation(); sfx("select"); f(); };
  if (!s) return admin ? <section className="sx-drop" data-testid="drop-vide"><div className="drop vide"><div className="dinfo"><div className="dt">Aucune sortie prévue</div><div className="ds">Toi seul vois cette ligne. Choisis une date, et le compte à rebours apparaît.</div><button type="button" className="notify" onClick={clic(programmer)} data-testid="drop-programmer"><IoCalendarOutline size={17} aria-hidden="true" /> Programmer une sortie</button></div></div></section> : null;
  const { it, at } = s, im = imageDe(s, 360);
  return <section className="sx-drop"><div className="drop" onClick={() => (it && !s.cachee ? ouvrir(it.id) : planning())} data-testid="drop">
    <div className={"dpos" + (im ? " bimg" : "")} style={im ? { backgroundImage: `url(${im})` } : undefined}>{!im && <span className="dk">{it?.kanji || (s.genre === "event" ? s.titre[0] : kanji)}</span>}</div>
    <div className="dinfo">
      <div className="dl mono" data-testid="drop-quand">{quandDe(s)}</div>
      <div className="dt">{s.titre}</div>
      <div className="ds">{s.suite || s.texte || it?.tagline || it?.synopsis || ""}</div>
      {at && <div className="cd"><Compte key={at} d={s} fini={relire} /></div>}
      {admin && s.cachee && <div className="dcache" data-testid="drop-cachee">Toi seul vois ce compte à rebours.</div>}
      {admin ? <div className="dact"><button type="button" className="notify" onClick={clic(() => regler(s))} data-testid="drop-regler"><IoCalendarOutline size={17} aria-hidden="true" /> {s.cachee ? "Le montrer à mon public" : at ? "Changer la date" : "Choisir la date"}</button><button type="button" className="notify doux" onClick={clic(planning)} data-testid="drop-planning">Planning</button></div>
        : it ? <button type="button" className="notify" onClick={clic(() => liste(it))} data-testid="drop-notify">{dansListe(it) ? "✓ Dans ma liste" : "Préviens-moi"}</button> : <button type="button" className="notify" onClick={clic(planning)}>Voir le planning</button>}
    </div></div></section>;
}
