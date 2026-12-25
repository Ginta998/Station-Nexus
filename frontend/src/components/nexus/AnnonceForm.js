import { Attente } from "@/components/Reponse";
import { lazy, Suspense, useState } from "react";
import { toast } from "sonner";
import { IoImageOutline, IoTrashOutline } from "react-icons/io5";
import { uploadJournalImage } from "@/lib/api";
import { enDonnees } from "@/lib/enDonnees";
import { heroAnnonce, imageUne } from "@/lib/une";

const ChoisirImage = lazy(() => import("@/components/image/ChoisirImage"));
const enFichier = (d) => { const [t, b] = d.split(","); const type = /data:([^;]+)/.exec(t)?.[1] || "image/jpeg"; return new File([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], "annonce." + type.split("/")[1], { type }); };

// Une annonce de la une (24 déc., Brichel : « qu'on puisse personnaliser son message, faire des annonces »).
export default function AnnonceForm({ a, une, all, seg, durees, poser, onRetirer }) {
  const [cherche, setCherche] = useState(false); const [envoi, setEnvoi] = useState(false); const [vers, setVers] = useState(a.lien ? "lien" : a.oeuvre ? "oeuvre" : "rien");
  const w = all.find((x) => x.id === a.oeuvre); const h = heroAnnonce(a, w); const img = imageUne(h, une, 900);
  const prendre = async (x) => { setCherche(false); setEnvoi(true); try { const d = await enDonnees(x, 1800); if (!d) throw new Error("image"); poser({ image: (await uploadJournalImage(enFichier(d))).url }); } catch (_) { toast.error("L'image n'a pas pu être ajoutée"); } setEnvoi(false); };
  const champ = (nom, k, def, max, long) => { const P = { key: a.id + k, defaultValue: a[k] || "", placeholder: def, maxLength: max, onBlur: (e) => { const v = e.target.value.trim(); if (v !== (a[k] || "")) poser({ [k]: v }); }, "data-testid": `annonce-${k}` }; const { key, ...R } = P;
    return <label className="une-champ"><span className="une-nom">{nom}</span>{long ? <textarea key={key} rows={3} {...R} /> : <input key={key} {...R} />}</label>; };
  const lien = (e) => { let v = e.target.value.trim(); if (v && !/^(https:\/\/|\/(?!\/))/.test(v)) v = "https://" + v.replace(/^[a-z]+:\/*/i, ""); if (v && !/^(https:\/\/[^\s"'<>\\]+\.[^\s"'<>\\]+|\/[^\s"'<>\\]*)$/.test(v)) { toast.error("Ce lien n'est pas valide"); return; } e.target.value = v; poser({ lien: v }); };
  return <>
    <div className="une-vue" style={img ? { backgroundImage: `url("${img}")` } : undefined}>{!img && <b>{h.kanji}</b>}</div>
    <button type="button" className="une-lien" onClick={() => setCherche(true)} disabled={envoi} data-testid="annonce-image"><IoImageOutline size={20} /> {envoi ? "Envoi de l'image…" : a.image ? "Changer l'image" : "Choisir une image"}</button>
    {a.image && <button type="button" className="une-lien" onClick={() => poser({ image: "" })}><IoTrashOutline size={20} /> {w ? "Reprendre l'image de l'œuvre" : "Retirer l'image"}</button>}
    {champ("Au-dessus du titre", "sur", "Annonce", 40)}
    {champ("Le titre", "titre", w?.title || "Ce que tu annonces", 90)}
    {champ("Ton message", "message", "Quelques mots à tes visiteurs", 240, true)}
    {seg("Son bouton ouvre", [["rien", "Rien"], ["oeuvre", "Une création"], ["lien", "Un lien"]], vers, (k) => { setVers(k); if (k !== "lien" && a.lien) poser({ lien: "" }); if (k === "rien") poser({ lien: "", oeuvre: "", unite: "", uid: "", index: "" }); if (k === "lien") poser({ unite: "", uid: "", index: "" }); }, "annonce-vers")}
    {vers === "oeuvre" && <label className="une-champ"><span className="une-nom">La création</span><select value={a.oeuvre || ""} onChange={(e) => poser({ oeuvre: e.target.value, unite: "", uid: "", index: "" })} data-testid="annonce-oeuvre"><option value="">Choisir…</option>{all.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>}
    {vers === "oeuvre" && a.unite && <p className="une-n">Il ouvre directement {a.unite === "chapter" ? `le chapitre ${a.index}` : a.unite === "episode" ? `l'épisode ${a.index}` : "l'album"}.</p>}
    {vers === "lien" && <label className="une-champ"><span className="une-nom">Le lien</span><input key={a.id + "lien"} defaultValue={a.lien || ""} placeholder="https://…" inputMode="url" onBlur={lien} data-testid="annonce-lien" /></label>}
    {vers !== "rien" && champ("Les mots du bouton", "bouton", "Découvrir", 32)}
    <div className="une-deux">{[["du", "À partir du"], ["au", "Jusqu'au"]].map(([k, l]) => <label key={k} className="une-champ"><span className="une-nom">{l}</span><input type="date" value={a[k] || ""} min={k === "au" ? a.du || undefined : undefined} max={k === "du" ? a.au || undefined : undefined} onChange={(e) => poser({ [k]: e.target.value })} data-testid={`annonce-${k}`} /></label>)}</div>
    <p className="une-n">{a.au ? "Elle quitte la une toute seule après le dernier jour." : "Sans date de fin, elle reste jusqu'à ce que tu la retires."}</p>
    <label className="une-champ"><span className="une-nom">Temps à l'écran</span><select value={a.d || ""} onChange={(e) => poser({ d: e.target.value ? +e.target.value : "" })}><option value="">Comme les autres ({une.defaut} s)</option>{durees.map((x) => <option key={x} value={x}>{x} secondes</option>)}</select></label>
    <button type="button" className="une-lien fin" onClick={onRetirer} data-testid="annonce-retirer"><IoTrashOutline size={20} /> Supprimer l'annonce</button>
    {cherche && <Suspense fallback={<Attente />}><ChoisirImage titre="L'image de l'annonce" onPrendre={prendre} onClose={() => setCherche(false)} /></Suspense>}
  </>;
}
