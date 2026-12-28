import { Attente } from "@/components/Reponse";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { IoColorWandOutline, IoImageOutline } from "react-icons/io5";
import { getCreationFull, updateCreation } from "@/lib/api";
import { enDonnees } from "@/lib/enDonnees";
import AfficheVive from "@/components/affiche/AfficheVive";

const ChoisirImage = lazy(() => import("@/components/image/ChoisirImage"));
const ComposerAffiche = lazy(() => import("@/components/affiche/ComposerAffiche"));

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
  const creer = () => { tap(); setCompose(true); }; const chercher = () => { tap(); setCherche(true); };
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
        <b>L'affiche</b><p>{mot}</p>
        {neuve ? <>
          <button type="button" className="of-afb go" onClick={garder} disabled={busy} data-testid="fiche-affiche-garder">{busy ? "…" : "Garder"}</button>
          <button type="button" className="of-afb" onClick={() => setNeuve("")} disabled={busy}>Annuler</button>
        </> : <>
          <button type="button" className="of-afb go" onClick={creer} data-testid="fiche-composer"><IoColorWandOutline size={18} /><span>{faite ? "Retoucher" : "Créer l'affiche"}</span></button>
          <button type="button" className="of-afb" onClick={chercher} data-testid="fiche-image"><IoImageOutline size={18} /><span>Mettre une image</span></button>
        </>}
      </div>
      {cherche && <Suspense fallback={<Attente />}><ChoisirImage titre="Son affiche" onPrendre={prendre} onClose={() => setCherche(false)} /></Suspense>}
      {compose && <Suspense fallback={<Attente />}><ComposerAffiche c={c} onClose={() => setCompose(false)} onFait={() => onAffiche?.()} /></Suspense>}
    </div>
  );
}
