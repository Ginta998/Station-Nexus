// Un palier : sa carte devant soi, puis son image, sa couleur, son nom, son prix et ce qu'il donne. Tout ce qu'on change se voit tout de suite sur la carte.
import { lazy, Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoAdd, IoCheckmark, IoClose, IoImageOutline, IoTrashOutline } from "react-icons/io5";
import { getMembershipPlan, getSettings, uploadJournalImage } from "@/lib/api";
import { derniere, imageDe, modele, modeles, offerts } from "@/lib/soutien";
import { legere } from "@/lib/legere";
import { dit } from "@/lib/salle";
import { CarteMembre } from "@/components/CarteSoutien";
import { useCreations } from "./oeuvres";
import "@/components/atelier/offres.css";
const ChoisirImage = lazy(() => import("@/components/image/ChoisirImage"));

const COULEURS = [["#4089ff", "Bleu"], ["#7a5cff", "Violet"], ["#c23b5a", "Rubis"], ["#e5484d", "Rouge"], ["#d9772b", "Orange"], ["#c98a2b", "Or"], ["#2f9e6f", "Vert"], ["#1f9aa8", "Turquoise"], ["#8a93a6", "Argent"]];
// des idées à toucher, jamais remplies d'office : l'artiste promet seulement ce qu'il choisit
const IDEES = ["Mes croquis et mes brouillons", "Ton nom dans mes remerciements", "Un message de moi chaque mois", "Tu votes pour la suite", "Une image à garder chaque mois"];

// la carte d'un palier, telle que le public la verra
export function useCarte() {
  const { data: site } = useQuery({ queryKey: ["settings"], queryFn: getSettings }); const all = useCreations(); const a = derniere(all.filter((c) => !c.brouillon));
  return (f) => ({ station: site?.name || "Ta Station", kanji: a?.kanji || "核", palier: f.name || "Son nom", prix: f.price_eur || 0, couleur: f.couleur, image: imageDe(f, a) });
}
export default function Palier({ s, i, att, garder, fini }) {
  const f0 = s.formules[i]; const [f, setF] = useState(() => ({ id: "", name: "", price_eur: "", image: "", couleur: "", ...f0, perks: f0?.perks?.length ? f0.perks : [] })); const [p, setP] = useState(f0 ? String(f0.price_eur).replace(".", ",") : "");
  const [neuf, setNeuf] = useState(""); const [img, setImg] = useState(false); const [monte, setMonte] = useState(false); const [sur, setSur] = useState(false); const [err, setErr] = useState(""); const carte = useCarte(); const [U] = useState(modeles); const [u, setU] = useState(() => (U.find(([, L]) => L.some((x) => modele(x.id) === f0?.image)) || U[0])[0]);
  const { data: plan } = useQuery({ queryKey: ["membership-plan"], queryFn: getMembershipPlan }); const auto = offerts(plan?.tiers?.find((t) => t.id === f.id));
  const maj = (x) => { setErr(""); setF((y) => ({ ...y, ...x })); }; const prix = Number(p.replace(",", ".")) || 0; const perks = (L) => maj({ perks: L.slice(0, 12) });
  const L = (x) => s.formules.flatMap((y, j) => (j === i ? (x ? [x] : []) : [y])).concat(!f0 && x ? [x] : []);
  const ajoute = (x) => { const v = x.trim(); if (v && !f.perks.includes(v)) perks([...f.perks, v]); setNeuf(""); };
  const prendre = async (x) => { setImg(false); if (typeof x === "string") { maj({ image: x }); return; } setMonte(true); try { maj({ image: (await uploadJournalImage(await legere(x, 1200))).url }); } catch (e) { toast.error(dit(e, "L'image n'est pas arrivée. Réessaie.")); } finally { setMonte(false); } };
  const ok = (e) => { e.preventDefault(); if (!f.name.trim()) { setErr("Donne un nom à ton palier."); return; } if (!(prix >= 1 && prix <= 500)) { setErr("Écris un prix entre 1 et 500 €."); return; }
    const der = neuf.trim(); garder({ formules: L({ ...f, name: f.name.trim(), price_eur: prix, perks: [...f.perks.map((x) => x.trim()).filter(Boolean), ...(der ? [der] : [])] }) }, "Ton palier est gardé", fini); };
  const reste = IDEES.filter((x) => !f.perks.includes(x));
  return <form className="ed" onSubmit={ok} noValidate data-testid="palier"><div className="ed-v"><h1>{f0 ? f0.name : "Un autre palier"}</h1><CarteMembre {...carte({ ...f, price_eur: prix })} nom="Ton nom" />
      <div className="pal-a"><button type="button" className="ed-img" onClick={() => setImg(true)} data-testid="pa-image"><IoImageOutline size={21} aria-hidden="true" />{monte ? "L'image arrive…" : "Changer l'image"}</button>{f.image && <button type="button" className="ed-img" onClick={() => maj({ image: "" })} data-testid="pa-sans">Ma dernière œuvre</button>}</div></div>
    <div className="ed-f mc-form"><fieldset><legend>Un modèle tout prêt</legend><div className="pal-u">{U.map(([n]) => <button type="button" key={n} aria-pressed={u === n} onClick={() => setU(n)} data-testid={`pal-u-${n}`}>{n}</button>)}</div>
        <div className="pal-m">{(U.find(([n]) => n === u) || U[0])[1].map((x) => <button type="button" key={x.id} style={{ "--brand": x.couleur }} aria-label={x.nom} title={x.nom} aria-pressed={f.image === modele(x.id)} onClick={() => maj({ image: modele(x.id), couleur: x.couleur })} data-testid={`pal-m-${x.id}`}><i style={{ backgroundImage: `url("${x.d.thumb || x.d.full}")` }} /><i />{f.image === modele(x.id) && <IoCheckmark size={26} aria-hidden="true" />}</button>)}</div></fieldset>
      <fieldset><legend>Sa couleur</legend><div className="pal-c">{COULEURS.map(([c, n]) => <button type="button" key={c} style={{ background: c }} aria-label={n} title={n} aria-pressed={f.couleur === c} onClick={() => maj({ couleur: c })}>{f.couleur === c && <IoCheckmark size={24} aria-hidden="true" />}</button>)}
        <label className="pal-l" style={{ background: f.couleur && !COULEURS.some(([c]) => c === f.couleur) ? f.couleur : undefined }}><IoAdd size={24} aria-hidden="true" /><input type="color" aria-label="Une autre couleur" value={f.couleur || "#4089ff"} onChange={(e) => maj({ couleur: e.target.value })} data-testid="pa-couleur" /></label></div>
        <button type="button" className="pal-t" aria-pressed={!f.couleur} onClick={() => maj({ couleur: "" })}>{f.couleur ? "Suivre la couleur de ma Station" : "Elle suit la couleur de ta Station"}</button></fieldset>
      <label>Son nom<input value={f.name} maxLength={40} onChange={(e) => maj({ name: e.target.value })} data-testid="mc-nom" /></label>
      <label>Le prix, par mois, en euros<input inputMode="decimal" value={p} maxLength={6} onChange={(e) => { setErr(""); setP(e.target.value.replace(/[^\d,.]/g, "")); }} data-testid="mc-prix" /></label>
      <fieldset><legend>Ce que la personne reçoit <small>si tu veux</small></legend>
        {auto.length > 0 && <ul className="pal-o">{auto.map((x) => <li key={x}><IoCheckmark size={20} aria-hidden="true" />{x}<small>automatique</small></li>)}</ul>}
        {f.perks.map((x, k) => <div className="pal-p" key={k}><input value={x} maxLength={140} aria-label={`Avantage ${k + 1}`} onChange={(e) => perks(f.perks.map((y, j) => (j === k ? e.target.value : y)))} data-testid={`pa-p-${k}`} /><button type="button" aria-label={`Retirer « ${x} »`} onClick={() => perks(f.perks.filter((_, j) => j !== k))}><IoClose size={22} /></button></div>)}
        {f.perks.length < 12 && <div className="pal-p"><input value={neuf} maxLength={140} placeholder="Écris un avantage" aria-label="Un avantage de plus" onChange={(e) => setNeuf(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ajoute(neuf); } }} data-testid="pa-neuf" /><button type="button" aria-label="Ajouter" onClick={() => ajoute(neuf)} data-testid="pa-plus"><IoAdd size={24} /></button></div>}
        {reste.length > 0 && f.perks.length < 12 && <div className="pal-i"><p>Des idées, si tu peux les tenir</p>{reste.map((x) => <button type="button" key={x} onClick={() => ajoute(x)}><IoAdd size={18} aria-hidden="true" />{x}</button>)}</div>}</fieldset>
      {err && <p className="mc-err" role="alert">{err}</p>}<button className="gs-go mc-go" disabled={att || monte} data-testid="mc-garder">Garder</button>
      {f0 && s.formules.length > 1 && <div className="mc-l"><button type="button" onClick={() => (sur ? garder({ formules: L(null) }, "Le palier est retiré", fini) : setSur(true))} data-testid="mc-retirer"><IoTrashOutline size={19} aria-hidden="true" />{sur ? "Touche encore pour le retirer" : "Retirer ce palier"}</button></div>}</div>
    {img && <Suspense fallback={null}><ChoisirImage titre="L'image de la carte" onPrendre={prendre} onClose={() => setImg(false)} /></Suspense>}</form>;
}
