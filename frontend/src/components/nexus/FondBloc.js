// Une image derrière une rangée ou un bloc, d'un bord à l'autre (1er janv. 2027, Brichel : « c'est juste mettre une image de fond »).
// fi : l'adresse d'une image, ou « d:ville », « d:formes », « d:ete » pour les dessins de la Station ; fv : le voile, pour que les mots se lisent.
import { lazy, Suspense, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { mediaUrl, uploadJournalImage } from "@/lib/api";
import "@/components/nexus/anime.css";

const ChoisirImage = lazy(() => import("@/components/image/ChoisirImage"));
export const DESSINS = [["ville", "La ville, la nuit"], ["formes", "Les formes"], ["ete", "Plein été"]];
const dessinDe = (h) => (h?.fond === "image" && (h.fi || "d:ville").startsWith("d:") ? (h.fi || "d:ville").slice(2) : "");
export const voileDe = (h) => h?.fv ?? (dessinDe(h) ? 0 : 45);
export const clsFond = (h) => (dessinDe(h) ? " nb-d nb-d-" + dessinDe(h) : "");
export function FondBloc({ h }) {
  if (h?.fond !== "image") return null; const d = dessinDe(h);
  return <span className={"fdb" + (d ? " fd-" + d : "")} style={d ? undefined : { backgroundImage: `url("${mediaUrl(h.fi)}")` }} aria-hidden="true"><i style={{ opacity: voileDe(h) / 100 }} /></span>;
}
export function ReglerFond({ h, pose }) {
  const [cherche, setCherche] = useState(false), [envoi, setEnvoi] = useState(false), d = dessinDe(h), v = voileDe(h);
  const prendre = async (x) => { setCherche(false); if (typeof x === "string" && !x.startsWith("data:")) { pose({ fi: x }); return; } setEnvoi(true);
    try { const f = typeof x === "string" ? new File([await (await fetch(x)).blob()], "image.webp") : x; pose({ fi: (await uploadJournalImage(f)).url }); } catch (_) { toast.error("Cette image n'a pas pu être gardée. Réessaie."); } setEnvoi(false); };
  return <div className="fdb-r"><div className="fdb-g">
    <button type="button" aria-pressed={!d} onClick={() => setCherche(true)} disabled={envoi} data-testid="fond-mien"><span className="fdb-v" style={d ? undefined : { backgroundImage: `url("${mediaUrl(h.fi)}")` }} /><b>{envoi ? "Un instant…" : d ? "Une image à moi" : "Changer l'image"}</b></button>
    {DESSINS.map(([k, n]) => <button type="button" key={k} aria-pressed={d === k} onClick={() => pose({ fi: "d:" + k, fv: undefined })} data-testid={"fond-" + k}><span className={"fdb-v fd-" + k} /><b>{n}</b></button>)}</div>
    <div className="cpo-me"><label><span>Assombrir ou éclaircir<i>{v} %</i></span><input type="range" min={0} max={90} step={5} value={v} onChange={(e) => pose({ fv: +e.target.value })} style={{ "--p": v / 90 }} data-testid="fond-voile" /></label></div>
    {cherche && createPortal(<Suspense fallback={null}><ChoisirImage titre="L'image derrière" station="fond" onPrendre={prendre} onClose={() => setCherche(false)} /></Suspense>, document.body)}</div>;
}
