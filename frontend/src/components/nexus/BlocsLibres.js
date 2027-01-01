// Les blocs que l'artiste écrit (1er janv. 2027, Brichel : « un petit texte avec une image, un petit message de bienvenue ») et le soutien avec ses vraies cartes.
import { lazy, Suspense, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoArrowForward } from "react-icons/io5";
import { getMembershipPlan, mediaUrl, uploadJournalImage } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { derniere, imageDe } from "@/lib/soutien";
import { ecrisNote, ecrisSoutien, estNote, LIENS, SOUTIEN_DIT, useAccueil } from "@/lib/accueil";
import { CarteMembre, Coupon } from "@/components/CarteSoutien";
import { SupportersStrip } from "@/components/SupportersWall";
import "@/components/nexus/blocsLibres.css";

const ChoisirImage = lazy(() => import("@/components/image/ChoisirImage"));
const lignes = (t) => String(t || "").split(/\n{2,}/).filter((x) => x.trim());
const sur = (u) => (/^https?:\/\//i.test(u || "") ? u : "");

// Texte et image : une seule écriture, six mises en page
export function TexteImage({ k, v, compose }) {
  const nav = useNavigate(), { sfx } = useApp(), n = useAccueil().notes[k] || {}, im = n.im ? mediaUrl(n.im) : "", lien = n.l === "url" ? sur(n.u) : n.l && "/" + n.l, mots = !!(n.t || lignes(n.x).length || (n.b && lien));
  if (!mots && !im) return compose ? <p className="cbr-v">Écris ton texte ou choisis une image : le bloc se remplit ici.</p> : null;
  const va = () => { sfx?.("select"); if (n.l === "url") window.open(lien, "_blank", "noopener,noreferrer"); else nav(lien); };
  return <section className={`txb v-${v}${im ? " im" : ""}${mots ? "" : " seule"}`} data-testid={"texte-" + k}>
    {im && <span className="txb-i"><img src={im} alt="" loading="lazy" draggable={false} /></span>}
    {mots && <div className="txb-t">{n.t && <h2>{n.t}</h2>}{lignes(n.x).map((p, i) => <p key={i}>{p}</p>)}{n.b && lien && <button type="button" className="txb-b" onClick={va}>{n.b}<IoArrowForward size={17} /></button>}</div>}
  </section>;
}

// Le soutien : ses mots à lui, et pour les modèles à cartes, celles qu'il a vraiment créées
const A_CARTES = ["cartes", "main", "seule", "coupon"];
export function Soutien({ v, kanji, all, nom, compose }) {
  const nav = useNavigate(), { sfx, isAdmin } = useApp(), { user } = useAuth(), s = useAccueil().sout, avec = A_CARTES.includes(v);
  const { data: plan } = useQuery({ queryKey: ["membership-plan"], queryFn: getMembershipPlan, enabled: avec });
  const mois = !!(plan?.enabled && plan.soutien?.encaisse !== false), fois = !!(plan?.soutien?.voulu && plan.soutien.encaisse), tiers = mois || isAdmin ? plan?.tiers || [] : [], aff = derniere(all);
  const va = () => { sfx?.("select"); nav("/soutien"); }, L = !avec ? [] : v === "seule" ? tiers.slice(0, 1) : tiers.slice(0, v === "main" ? 3 : 8), coupon = v === "coupon" ? fois || isAdmin : avec && !L.length && fois;
  const [t, x, b] = [s.t ?? SOUTIEN_DIT.t, s.x ?? SOUTIEN_DIT.x, s.b || SOUTIEN_DIT.b];
  return <section className={"sx-soutien" + (avec ? " stc c-" + (coupon ? "coupon" : v) : "")}>
    <div className="sk" aria-hidden="true">{kanji}</div>
    {!avec && <div className="eyebrow mono">// SOUTIEN</div>}
    <div className="stc-t">{t && <h2>{t}</h2>}{x && <p className="slead">{x}</p>}<SupportersStrip /><span className="s-cta" role="button" tabIndex={0} onClick={va} onKeyDown={(e) => e.key === "Enter" && va()}>{b} <IoArrowForward size={16} /></span></div>
    {coupon ? <div className="stc-o"><Coupon station={nom} kanji={kanji} montant={5} nom={user?.name || "toi"} invite="Ton mot ici" /></div>
      : L.length > 0 && <div className={"stc-c n" + L.length}>{L.map((p) => <CarteMembre key={p.id} station={nom} kanji={kanji} palier={p.name} prix={p.price_eur} nom={user?.name || "Ton nom"} image={imageDe(p, aff)} couleur={p.couleur} onClick={va} testid={"soutien-carte-" + p.id} />)}</div>}
    {compose && avec && !mois && v !== "coupon" && L.length > 0 && <p className="cbr-v">Les visiteurs verront tes cartes quand tu auras ouvert le soutien mensuel. D'ici là, ils voient {fois ? "le coupon" : "ton texte"}.</p>}
  </section>;
}

// Dans Composer : ce qu'on écrit se voit au-dessus, tout de suite
const Champ = ({ nom, v, max, lignes: l, onChange, tid, ph }) => <label className="cpo-ch"><span>{nom}</span>{l ? <textarea rows={l} value={v} maxLength={max} placeholder={ph} onChange={(e) => onChange(e.target.value)} data-testid={tid} /> : <input value={v} maxLength={max} placeholder={ph} onChange={(e) => onChange(e.target.value)} data-testid={tid} />}</label>;
export function Ecrire({ k }) {
  const acc = useAccueil(), note = estNote(k), n = note ? acc.notes[k] || {} : acc.sout, pose = (p) => (note ? ecrisNote(k, p) : ecrisSoutien(p)), [cherche, setCherche] = useState(false), [envoi, setEnvoi] = useState(false);
  const prendre = async (x) => { setCherche(false); if (typeof x === "string" && !x.startsWith("data:")) { pose({ im: x }); return; } setEnvoi(true);
    try { const f = typeof x === "string" ? new File([await (await fetch(x)).blob()], "image.webp") : x; pose({ im: (await uploadJournalImage(f)).url }); } catch (_) { toast.error("Cette image n'a pas pu être gardée. Réessaie."); } setEnvoi(false); };
  const D = note ? {} : SOUTIEN_DIT;
  return <div className="cpo-ec">
    {note && <div className="cpo-im"><button type="button" onClick={() => setCherche(true)} disabled={envoi} data-testid="ecrire-image">{n.im ? <img src={mediaUrl(n.im)} alt="" /> : <span />}<b>{envoi ? "Un instant…" : n.im ? "Changer l'image" : "Choisir une image"}</b></button>{n.im && <button type="button" onClick={() => pose({ im: "" })} data-testid="ecrire-image-oter">Retirer</button>}</div>}
    <Champ nom="Titre" v={n.t ?? D.t ?? ""} max={90} ph={note ? "Bienvenue" : ""} onChange={(t) => pose({ t })} tid="ecrire-titre" />
    <Champ nom="Texte" v={n.x ?? D.x ?? ""} max={1400} lignes={4} ph={note ? "Ce que tu veux dire à ceux qui arrivent" : ""} onChange={(x) => pose({ x })} tid="ecrire-texte" />
    {note && <><h4>Un bouton</h4><div className="cpo-g">{LIENS.map(([l, nom]) => <button type="button" key={l} className={(n.l || "") === l ? "on" : ""} aria-pressed={(n.l || "") === l} onClick={() => pose({ l, b: l ? n.b && !LIENS.some((x) => x[2] === n.b) ? n.b : LIENS.find((x) => x[0] === l)[2] : n.b || "" })} data-testid={"ecrire-lien-" + (l || "aucun")}>{nom}</button>)}</div></>}
    {note && n.l === "url" && <><Champ nom="Son adresse" v={n.u || ""} max={400} ph="https://" onChange={(u) => pose({ u: u.trim() })} tid="ecrire-adresse" />{n.u && !sur(n.u) && <p className="cpo-er">L'adresse doit commencer par https://</p>}</>}
    {(!note || n.l) && <Champ nom="Sur le bouton" v={n.b ?? D.b ?? ""} max={40} onChange={(b) => pose({ b })} tid="ecrire-bouton" />}
    {!note && (n.t ?? n.x ?? n.b) !== undefined && <button type="button" className="cpo-plus" onClick={() => pose({ t: undefined, x: undefined, b: undefined })} data-testid="ecrire-origine">Remettre le texte d'origine</button>}
    {cherche && <Suspense fallback={null}><ChoisirImage titre="L'image du bloc" station="fond" onPrendre={prendre} onClose={() => setCherche(false)} /></Suspense>}
  </div>;
}
