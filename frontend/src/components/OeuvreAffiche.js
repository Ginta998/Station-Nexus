import { Attente } from "@/components/Reponse";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { IoColorWandOutline, IoImageOutline, IoTrashOutline } from "react-icons/io5";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { bgUrl, getCreationFull, getSettings, updateCreation, updateSettings } from "@/lib/api";
import { enAffiche, imageUne, lireUne } from "@/lib/une";
import { enDonnees } from "@/lib/enDonnees";
import AfficheVive from "@/components/affiche/AfficheVive";

const ChoisirImage = lazy(() => import("@/components/image/ChoisirImage"));
const ComposerAffiche = lazy(() => import("@/components/affiche/ComposerAffiche"));

const choisirPaysage = async (qc, id, vue) => { const s = await getSettings(), u = lireUne(s), d = { ...(u.slides[id] || {}) }; if (vue) d.vue = vue; else delete d.vue; const { une: _v, ...dem } = s.demarrage || {}; await updateSettings({ ...s, demarrage: dem, une: { ...u, slides: { ...u.slides, [id]: d } } }); qc.invalidateQueries({ queryKey: ["settings"] }); }; // eslint-disable-line no-unused-vars
// L'image paysage (31 déc., Brichel : « sur Steam tu as deux images… le héros, l'image longue ») : celle qu'on voit quand l'œuvre est la première de sa rangée, et à la une.
// Une affiche composée la fabrique toute seule ; l'artiste peut mettre la sienne ; sans rien, l'affiche debout sur son flou.
function Paysage({ c, img, onSaved, sfx, creer }) {
  const qc = useQueryClient(); const { data: reg } = useQuery({ queryKey: ["settings"], queryFn: getSettings, staleTime: 60000 }); const une = lireUne(reg);
  const [neuve, setNeuve] = useState(""), [cherche, setCherche] = useState(false), [busy, setBusy] = useState(false);
  const composee = enAffiche(c, une), sienne = !!c.has_bg || (c.bg_image || "").length > 4, src = neuve || (composee ? imageUne(c, une) : sienne ? bgUrl(c.id, c.updated_at) : "");
  // à qui revient la place, quand il y a les deux : « image » = celle de l'artiste, vide = celle de l'affiche composée (le même choix que dans les réglages de la une)
  const choisir = (vue) => choisirPaysage(qc, c.id, vue);
  const faire = async (f, mot) => { if (busy) return; setBusy(true); try { await f(); try { sfx?.("save"); } catch (_) { /* rien */ } toast.success(mot); setNeuve(""); } catch (_) { toast.error("L'image paysage n'a pas pu être enregistrée"); } setBusy(false); };
  const mettre = (bg) => async () => { const full = await getCreationFull(c.id); const sv = await updateCreation(c.id, { ...full, bg_image: bg }, true); if (c.affiche?.une && (enAffiche(c, une) === !!bg)) await choisir(bg ? "image" : ""); onSaved?.(sv); };
  const prendre = async (x) => { const d = await enDonnees(x, 1920); if (!d) { toast.error("Image illisible"); return; } setCherche(false); setNeuve(d); };
  return (
    <div className="of-pay" data-testid="fiche-paysage">
      <button type="button" className="of-pay-i" onClick={() => setCherche(true)} disabled={!!neuve} aria-label="Mettre une image paysage">{src ? <img src={src} alt="" /> : img ? <><i style={{ backgroundImage: `url(${img})` }} /><img className="deb" src={img} alt="" /></> : <span>Son image paysage</span>}</button>
      <div className="of-afs-d">
        <b>En paysage</b><p>{neuve ? "Tu la gardes ?" : composee ? "Faite avec ton affiche." : sienne ? "Ton image." : "Pour la première de la rangée et la une."}</p>
        {neuve ? <>
          <button type="button" className="of-afb go" disabled={busy} onClick={() => faire(mettre(neuve), "L'image paysage est changée")} data-testid="fiche-paysage-garder">{busy ? "…" : "Garder"}</button>
          <button type="button" className="of-afb" disabled={busy} onClick={() => setNeuve("")}>Annuler</button>
        </> : <>
          <button type="button" className="of-afb" onClick={() => setCherche(true)} data-testid="fiche-paysage-image"><IoImageOutline size={18} /><span>Mettre une image</span></button>
          {composee ? <button type="button" className="of-afb" onClick={creer}><IoColorWandOutline size={18} /><span>Retoucher</span></button>
            : c.affiche?.une ? <button type="button" className="of-afb" disabled={busy} onClick={() => faire(() => choisir(""), "L'affiche composée est de retour")} data-testid="fiche-paysage-composee"><IoColorWandOutline size={18} /><span>Celle de l'affiche</span></button>
              : <button type="button" className="of-afb" onClick={creer} data-testid="fiche-paysage-creer"><IoColorWandOutline size={18} /><span>La créer</span></button>}
          {sienne && !composee && <button type="button" className="of-afb" disabled={busy} onClick={() => faire(mettre(""), "Image paysage retirée")} data-testid="fiche-paysage-retirer"><IoTrashOutline size={18} /><span>Retirer</span></button>}
        </>}
      </div>
      {cherche && <Suspense fallback={<Attente />}><ChoisirImage titre="Son image paysage" onPrendre={prendre} onClose={() => setCherche(false)} /></Suspense>}
    </div>
  );
}

// L'affiche de l'œuvre : sa section à elle, en haut de la page (28 déc., Brichel : « je ne sais pas du tout comment accéder à l'éditeur »).
// L'image, ce qu'elle est en une phrase, et deux choix : la créer ici, ou mettre une image. Une image choisie se montre d'abord ; rien ne part sans « Garder ».
export default function OeuvreAffiche({ c, img, onSaved, onAffiche, sfx, viens = 0, ouvre = 0 }) {
  const [neuve, setNeuve] = useState(""); const [busy, setBusy] = useState(false); const [compose, setCompose] = useState(false); const [cherche, setCherche] = useState(false);
  const el = useRef(null); const tap = () => { try { sfx?.("select"); } catch (_) { /* rien */ } };
  // les films de l'affiche manquent (page fermée trop tôt) : on les refait, sans rien demander
  useEffect(() => { const a = c.affiche; if (a?.v && !(a.film && a.film_une && a.film_fond && a.film_fond_v)) import("@/lib/affiche/fabrique").then((m) => m.reprendre(c.id, a, () => onAffiche?.())); }, [c.id, c.affiche?.v]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setNeuve(""); }, [c.id, c.updated_at]);
  useEffect(() => { if (viens) setTimeout(() => el.current?.closest(".of-corps")?.scrollTo({ top: 0, behavior: "smooth" }), 60); }, [viens]);
  useEffect(() => { if (ouvre) setCompose(true); }, [ouvre]);
  const qc = useQueryClient(), pour = useRef(""); const creer = () => { tap(); pour.current = ""; setCompose(true); }, creerLarge = () => { tap(); pour.current = "large"; setCompose(true); };
  // une première affiche créée depuis « Debout » ne prend pas la place de l'image paysage de l'artiste ; créée depuis « En paysage », oui
  const faiteIci = (a) => { if (a && !c.affiche?.une && c.has_bg && !pour.current) choisirPaysage(qc, c.id, "image").catch(() => {}); onAffiche?.(); }; const chercher = () => { tap(); setCherche(true); };
  const prendre = async (x) => { const d = await enDonnees(x); if (!d) { toast.error("Image illisible"); return; } setCherche(false); setNeuve(d); };
  const garder = async () => {
    if (busy) return; setBusy(true);
    try { const full = await getCreationFull(c.id); const sv = await updateCreation(c.id, { ...full, poster: neuve }, true); try { sfx?.("save"); } catch (_) { /* rien */ } toast.success("L'affiche est changée"); onSaved?.(sv); setNeuve(""); }
    catch (_) { toast.error("L'affiche n'a pas pu être enregistrée"); }
    setBusy(false);
  };
  const faite = !!c.affiche?.v; const vue = neuve || img; const titreChange = faite && c.affiche.titre && c.affiche.titre !== c.title;
  const mot = neuve ? "Ta nouvelle image. Tu la gardes ?" : titreChange ? "Le titre a changé depuis : retouche-la." : faite ? "Créée ici. Tu peux tout retoucher." : img ? "Ton image. Tu peux aussi en créer une ici." : "Pas encore d'affiche.";
  return (
    <div className="of-afs" data-testid="fiche-affiche" ref={el}>
      <button type="button" className="of-aff" onClick={vue ? creer : chercher} disabled={!!neuve} aria-label={faite ? "Retoucher l'affiche" : "Créer l'affiche"} data-testid="fiche-identite-affiche">
        <span className={"of-aff-i" + (vue ? "" : " vide")} style={vue ? { backgroundImage: `url(${vue})` } : undefined}>{!vue && "Son affiche"}{!neuve && <AfficheVive it={c} />}</span>
        <i className="of-cr tl" /><i className="of-cr tr" /><i className="of-cr bl" /><i className="of-cr br" /></button>
      <div className="of-afs-d">
        <b>Debout</b><p>{mot}</p>
        {neuve ? <>
          <button type="button" className="of-afb go" onClick={garder} disabled={busy} data-testid="fiche-affiche-garder">{busy ? "…" : "Garder"}</button>
          <button type="button" className="of-afb" onClick={() => setNeuve("")} disabled={busy}>Annuler</button>
        </> : <>
          <button type="button" className="of-afb go" onClick={creer} data-testid="fiche-composer"><IoColorWandOutline size={18} /><span>{faite ? "Retoucher" : "Créer l'affiche"}</span></button>
          <button type="button" className="of-afb" onClick={chercher} data-testid="fiche-image"><IoImageOutline size={18} /><span>Mettre une image</span></button>
        </>}
      </div>
      <Paysage c={c} img={vue} onSaved={onSaved} sfx={sfx} creer={creerLarge} />
      {cherche && <Suspense fallback={<Attente />}><ChoisirImage titre="Son affiche" onPrendre={prendre} onClose={() => setCherche(false)} /></Suspense>}
      {compose && <Suspense fallback={<Attente />}><ComposerAffiche c={c} vers={pour.current === "large" ? "large" : "debout"} onClose={() => setCompose(false)} onFait={faiteIci} /></Suspense>}
    </div>
  );
}
