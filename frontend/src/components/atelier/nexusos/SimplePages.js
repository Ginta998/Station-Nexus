// Le mode simple (31 déc. 2026, Brichel : « mettre des images en fond et faire quelque chose de vraiment beau »).
// Cinq grandes images, d'un bord à l'autre de l'écran : une par page, une seule pour toutes, ou aucune. « Modifier » ouvre le choix.
import { lazy, Suspense, useState } from "react";
import { toast } from "sonner";
import { IoImageOutline } from "react-icons/io5";
import { NxIcon } from "@/lib/icons";
import { atelierApi, imgSrc } from "@/lib/atelier";
import { decorOf } from "@/lib/decors";
import { GESTES, GS_COURT, GS_IC } from "@/components/atelier/nexusos/Gestes";
import "@/components/atelier/nexusos/simplePages.css";

const ChoisirImage = lazy(() => import("@/components/image/ChoisirImage"));
const DEF = { creer: "nostalgie-030", publier: "vienne-028", comptes: "estampe-016", voyage: "nuages-rose", detendre: "nocturne-103", tout: "licinio-43" };
const NOM = (g) => (g === "voyage" ? "Voyager" : g === "comptes" ? GS_COURT[g] : GESTES[g]);
const FORMES = [["", "Bandes"], ["carres", "Carrés"]]; // 31 déc. (Brichel) : collées d'un bord à l'autre, ou quatre grands carrés et une bande
const MODES = [["", "Une image par page"], ["une", "Une seule image"], ["sans", "Sans image"]];

export default function SimplePages({ S, save, edit, ouvrir, son }) {
  const [qui, setQui] = useState(null); const [att, setAtt] = useState(false); const mode = S.simpleM || "", forme = S.simpleF || "", im = S.simpleIm || {};
  const src = (k) => { if (im[k]) return imgSrc(im[k]); const d = decorOf(DEF[k]); return d ? d.full || d.thumb : ""; };
  const fd = (k) => { const u = src(k); return u ? { backgroundImage: `url(${JSON.stringify(u)})` } : undefined; };
  const poser = (k, u) => { S.simpleIm = { ...im, [k]: u }; if (!u) delete S.simpleIm[k]; save(); };
  const prendre = async (x) => { const k = qui; setAtt(true); try { const u = typeof x === "string" ? x : (await atelierApi.upload(x)).url; poser(k, u); setQui(null); } catch (_) { toast.error("L'image n'a pas pu être gardée. Réessaie."); } setAtt(false); };
  const change = (k) => { son("clic"); setQui(k); };
  return (<>
    <div className={"nxo-simple" + (mode === "sans" ? "" : " im" + (mode ? " une" : "")) + (forme === "carres" ? " car" : "") + (edit ? " mod" : "")} data-testid="nxos-simple">
      {mode === "une" && <i className="sp-im tout" style={fd("tout")} aria-hidden="true" />}
      {Object.keys(GESTES).map((g, i) => <button key={g} style={{ "--i": i }} onClick={() => (edit && !mode ? change(g) : ouvrir(g))} aria-label={edit && !mode ? `Changer l'image de ${NOM(g)}` : NOM(g)} data-testid={`nxos-simple-${g}`}>
        {!mode && <i className="sp-im" style={fd(g)} aria-hidden="true" />}<span className="sp-t"><NxIcon name={GS_IC[g][0]}>{GS_IC[g][1]}</NxIcon><b>{NOM(g)}</b>{edit && !mode && <small><IoImageOutline size={18} aria-hidden="true" />Changer</small>}</span></button>)}
    </div>
    {edit && <div className="sp-mod" data-testid="simple-modifier">{FORMES.map(([k, l]) => <button key={"f" + k} className={forme === k ? "on" : ""} aria-pressed={forme === k} onClick={() => { S.simpleF = k; save(); son("clic"); }} data-testid={`simple-forme-${k || "bandes"}`}>{l}</button>)}<i className="sp-sep" aria-hidden="true" />{MODES.map(([k, l]) => <button key={k} className={mode === k ? "on" : ""} aria-pressed={mode === k} onClick={() => { S.simpleM = k; save(); son("clic"); }} data-testid={`simple-mode-${k || "chacune"}`}>{l}</button>)}
      {mode === "une" && <button className="fort" onClick={() => change("tout")} data-testid="simple-image"><IoImageOutline size={18} aria-hidden="true" />Choisir l'image</button>}
      {Object.keys(im).length > 0 && mode !== "sans" && <button onClick={() => { S.simpleIm = {}; save(); son("clic"); }} data-testid="simple-origine">Images d'origine</button>}</div>}
    {qui && !att && <Suspense fallback={null}><ChoisirImage titre={qui === "tout" ? "L'image de ton écran" : `L'image de ${NOM(qui)}`} onPrendre={prendre} onClose={() => setQui(null)} /></Suspense>}
  </>);
}
