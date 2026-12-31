// L'arrivée d'un invité sans compte : son titre de séjour. La première fois, le tampon ; ensuite, la porte directement.
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { IoCheckmark } from "react-icons/io5";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { voie, garderVisa, oublierVisa } from "@/lib/salle";
import Visite from "@/components/voyage/terminal/Visite";
import { HoloDefs, Sceau, VisaImage } from "@/components/voyage/terminal/Objets";
import { son, sonScan, quand } from "@/components/voyage/terminal/base";
import { copier, lienVisa } from "@/components/voyage/terminal/Inviter";
import { habitPorte, styleLieu } from "@/components/voyage/terminal/lieu";
import { etatPorte, monLien } from "@/components/compagnie/Chez";
import Battants from "@/components/voyage/terminal/Battants";
import { useAuth } from "@/context/AuthContext";
import { ICI } from "@/lib/station";
import "@/components/atelier/codex.css";
import "@/components/voyage/terminal/terminal.css";

const PEUT = { regard: ["Voir son Atelier"], notes: ["Voir son Atelier", "Laisser des mots"], coulisses: ["Voir son Atelier", "Laisser des mots", "Lire ses brouillons, écouter ses maquettes"], ensemble: ["Voir son Atelier et son écran", "Laisser des mots", "Lire ses brouillons, écouter ses maquettes", "Écrire, dessiner et jouer ensemble"] };
export default function VoyageVisa() {
  const { cle } = useParams(); const nav = useNavigate(); const v = useMemo(() => voie({ cle }), [cle]); const [e, setE] = useState("");
  const q = useQuery({ queryKey: ["vt-porte", v.id], queryFn: () => v.get("/voyage/porte"), staleTime: 0, refetchOnMount: "always", refetchInterval: 20000, retry: (n, x) => n < 3 && x?.response?.status !== 404 });
  const d = q.data;
  useEffect(() => { try { window.__nxPreFin?.(); } catch (_) { /* rien */ } }, []);
  useEffect(() => { if (!d || e) return; setE(d.visa.vu ? "hall" : "papier"); garderVisa({ cle, station: ICI, nom: d.station.nom, artiste: d.station.artiste, couleurs: d.station.couleurs }); }, [d, e, cle]);
  useEffect(() => { if (q.error?.response?.status === 404) oublierVisa(cle); }, [q.error, cle]);
  if (q.isError && !d) return <main className="vtm vv" data-testid="vv-fini"><div className="vt-porte"><h2>{q.error?.response?.status === 404 ? "Ce visa n'est plus valable" : "La Station ne répond pas"}</h2><p>{q.error?.response?.status === 404 ? "Il a expiré, ou il a été retiré. Demande un nouveau lien à la personne qui t'a invité." : "Vérifie ta connexion, puis réessaie."}</p><div className="row">{q.error?.response?.status !== 404 && <button className="btn" onClick={() => q.refetch()}>Réessayer</button>}<button className="btn ghost" onClick={() => nav("/")}>Voir la Station</button></div></div></main>;
  if (!d || !e) return <main className="vtm vv"><p className="muted">Ton visa se présente…</p></main>;
  const s = d.station, qui = s.artiste || s.nom, V = d.visa;
  const tamponner = () => { setE("tampon"); sonScan(0.5); son("grant", { at: 0.1, rate: 0.7, gain: 1.3 }); v.post("/voyage/tampon").catch(() => {}); };
  if (e === "papier" || e === "tampon") return <main className="vtm vv"><HoloDefs /><div className="vv-seuil" style={styleLieu(s)}><article className="vv-papier" data-testid="vv-papier">
    <VisaImage niveau={V.niveau} oeuvre={V.oeuvre?.titre} haut={s.nom} nom={V.user_name} dit={V.fin ? `Valable jusqu'au ${quand(V.fin)}` : "Valable sans limite"}>{e === "tampon" && <span className="vsa-sceau vv-tampon pose"><Sceau st={s.slug} nom={s.nom} embleme={s.embleme} niveau={V.niveau} date={V.debut || V.cree} taille={132} neuf coul="#fff" /></span>}</VisaImage>
    <h1>{qui} t'ouvre {V.oeuvre ? "une œuvre" : "son Atelier"}</h1>
    <ul>{(V.oeuvre ? ["La découvrir", ...(V.niveau === "notes" ? ["Laisser des mots"] : [])] : PEUT[V.niveau]).map((x) => <li key={x}><IoCheckmark aria-hidden="true" />{x}</li>)}</ul>{V.message && <p>« {V.message} »</p>}
    {e === "papier" ? <button className="iv-go" onClick={tamponner} data-testid="vv-tamponner">Faire tamponner mon visa</button> : <button className="iv-go" onClick={() => setE("hall")} data-testid="vv-entrer">Entrer</button>}{e === "tampon" && <button type="button" className="vv-cle" onClick={() => copier(lienVisa(cle), "Lien copié : garde-le")}>Copier mon lien pour revenir</button>}</article></div></main>;
  // le hall : la Station est ouverte à tous, l'Atelier a sa porte
  return createPortal(<main className="hall" data-testid="hall"><h1>Chez {qui}</h1>
    <button type="button" className="ha-s" onClick={() => nav("/")} data-testid="hall-station"><i style={styleLieu(s)} aria-hidden="true" /><span className="ch-t"><b>Visiter sa Station</b><small>Ses œuvres, ouvertes à tous</small></span></button>
    <button type="button" className={"pte mini" + (d.hote_la ? " la" : "") + habitPorte(s).className} style={habitPorte(s).style} onClick={() => nav("/voyage/chez")} data-testid="hall-atelier"><Battants s={s} /><span className="ch-t"><b>{V.oeuvre ? V.oeuvre.titre : "Aller à son Atelier"}</b><small>{etatPorte(d)}</small></span></button></main>, document.body);
}

// devant la porte, puis chez l'autre : on y arrive depuis sa Station
export function VoyageChez() {
  const nav = useNavigate(); const { user } = useAuth(); const lien = monLien(); const cle = lien?.cle || "";
  const q = useQuery({ queryKey: ["vt-chez", cle, user?.id], enabled: !!(cle || user), queryFn: () => voie({ cle }).get("/voyage/porte"), staleTime: 0, refetchOnMount: "always", retry: (n, x) => n < 3 && !(x?.response?.status < 500) }); const d = q.data; const slug = d?.station.slug || "";
  const v = useMemo(() => (cle ? voie({ cle }) : voie({ station: slug })), [cle, slug]);
  useEffect(() => { try { window.__nxPreFin?.(); } catch (_) { /* rien */ } }, []);
  if (!(cle || user) || (q.isError && !d)) return <main className="vtm vv" data-testid="vv-fini"><div className="vt-porte"><h2>Cet Atelier s'ouvre avec un visa</h2><p>La Station, elle, est ouverte à tous.</p><div className="row"><button className="btn" onClick={() => nav("/")}>Visiter la Station</button></div></div></main>;
  if (!d) return <main className="vtm vv"><p className="muted">Tu arrives devant la porte…</p></main>;
  return <main className="vtm vv" data-testid="vv"><HoloDefs /><Visite s={d.station} visa={d.visa} v={v} arrive onRetour={() => nav("/")} /></main>;
}
