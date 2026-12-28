// Le compte à rebours de l'accueil. 28 déc. 2026 (Brichel) : il comptait toujours jusqu'au dimanche 20 h, quelle que soit l'œuvre.
// Il suit maintenant la vraie date, celle qu'on règle sur la page de l'œuvre ; l'artiste a le bouton pour y aller.
import { useEffect, useState } from "react";
import { IoCalendarOutline } from "react-icons/io5";
import { posterUrl } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { dateDe, heureDe } from "@/components/atelier/nexusos/oeuvres";

const p2 = (n) => String(n).padStart(2, "0");
function Compte({ at, fini }) {
  const [t, setT] = useState(Date.now()); const d = Math.max(0, new Date(at) - t), zero = d === 0;
  useEffect(() => { const i = setInterval(() => setT(Date.now()), 1000); return () => clearInterval(i); }, []);
  useEffect(() => { if (!zero) return undefined; const i = setTimeout(fini, 4000); return () => clearTimeout(i); }, [zero]); // eslint-disable-line react-hooks/exhaustive-deps
  if (zero) return <span className="cd-num">C'est l'heure</span>;
  return <span className="cd-num">{Math.floor(d / 864e5)}<small>J</small> {p2(Math.floor(d / 36e5) % 24)}<small>:</small>{p2(Math.floor(d / 6e4) % 60)}<small>:</small>{p2(Math.floor(d / 1e3) % 60)}</span>;
}

export default function ProchaineSortie({ s, kanji, admin, ouvrir, regler, programmer, liste, dansListe, relire }) {
  const { sfx } = useApp(); const clic = (f) => (e) => { e.stopPropagation(); sfx("select"); f(); };
  if (!s) return admin ? <section className="sx-drop" data-testid="drop-vide"><div className="drop vide"><div className="dinfo"><div className="dt">Aucune sortie prévue</div><div className="ds">Toi seul vois cette ligne. Donne une date à une œuvre, et le compte à rebours apparaît.</div><button type="button" className="notify" onClick={clic(programmer)} data-testid="drop-programmer"><IoCalendarOutline size={17} aria-hidden="true" /> Programmer une sortie</button></div></div></section> : null;
  const { it, at } = s; const mois = [it.release_month, it.release_year].filter(Boolean).join(" ");
  return <section className="sx-drop"><div className="drop" onClick={() => ouvrir(it.id)} data-testid="drop">
    <div className={"dpos" + (it.has_poster ? " bimg" : "")} style={it.has_poster ? { backgroundImage: `url(${posterUrl(it.id, it.updated_at, 360)})` } : undefined}>{!it.has_poster && <span className="dk">{it.kanji || kanji}</span>}</div>
    <div className="dinfo">
      <div className="dl mono" data-testid="drop-quand">{at ? `${dateDe(at)} à ${heureDe(at)}` : mois ? `Bientôt · ${mois}` : "Bientôt"}</div>
      <div className="dt">{it.title}</div>
      <div className="ds">{s.suite || it.tagline || it.synopsis || ""}</div>
      {at && <div className="cd"><Compte key={at} at={at} fini={relire} /></div>}
      {admin ? <button type="button" className="notify" onClick={clic(() => regler(s))} data-testid="drop-regler"><IoCalendarOutline size={17} aria-hidden="true" /> {at ? "Changer la date" : "Choisir la date"}</button>
        : <button type="button" className="notify" onClick={clic(() => liste(it))} data-testid="drop-notify">{dansListe(it) ? "✓ Dans ma liste" : "Préviens-moi"}</button>}
    </div></div></section>;
}
