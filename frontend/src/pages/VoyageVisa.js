// L'arrivée d'un invité sans compte : son titre de séjour. La première fois, le tampon ; ensuite, la porte directement.
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { voie, garderVisa, oublierVisa } from "@/lib/salle";
import Visite from "@/components/voyage/terminal/Visite";
import Embarquement from "@/components/voyage/terminal/Embarquement";
import { HoloDefs, Sceau } from "@/components/voyage/terminal/Objets";
import { fondDe, son, sonScan, quand } from "@/components/voyage/terminal/base";
import { copier, lienVisa } from "@/components/voyage/terminal/Inviter";
import { ICI } from "@/lib/station";
import "@/components/atelier/codex.css";
import "@/components/voyage/terminal/terminal.css";

const PEUT = { regard: ["Voir son Atelier"], notes: ["Voir son Atelier", "Laisser des mots"], coulisses: ["Voir son Atelier", "Laisser des mots", "Lire ses brouillons, écouter ses maquettes"], ensemble: ["Voir son Atelier et son écran", "Laisser des mots", "Lire ses brouillons, écouter ses maquettes", "Écrire, dessiner et jouer ensemble"] };
export default function VoyageVisa() {
  const { cle } = useParams(); const nav = useNavigate(); const v = useMemo(() => voie({ cle }), [cle]); const [e, setE] = useState(""); const [garde, setGarde] = useState(false);
  const q = useQuery({ queryKey: ["vt-porte", v.id], queryFn: () => v.get("/voyage/porte"), retry: (n, x) => n < 3 && x?.response?.status !== 404 });
  const d = q.data;
  useEffect(() => { try { window.__nxPreFin?.(); } catch (_) { /* rien */ } }, []);
  useEffect(() => { if (!d || e) return; setE(d.visa.vu ? "dedans" : "papier"); garderVisa({ cle, station: ICI, nom: d.station.nom, artiste: d.station.artiste, couleurs: d.station.couleurs }); }, [d, e, cle]);
  useEffect(() => { if (q.error?.response?.status === 404) oublierVisa(cle); }, [q.error, cle]);
  if (q.isError && !d) return <main className="vtm vv" data-testid="vv-fini"><div className="vt-porte"><h2>{q.error?.response?.status === 404 ? "Ce visa n'est plus valable" : "La Station ne répond pas"}</h2><p>{q.error?.response?.status === 404 ? "Il a expiré, ou il a été retiré. Demande un nouveau lien à la personne qui t'a invité." : "Vérifie ta connexion, puis réessaie."}</p><div className="row">{q.error?.response?.status !== 404 && <button className="btn" onClick={() => q.refetch()}>Réessayer</button>}<button className="btn ghost" onClick={() => nav("/")}>Voir la Station</button></div></div></main>;
  if (!d || !e) return <main className="vtm vv"><p className="muted">Ton visa se présente…</p></main>;
  const s = d.station, qui = s.artiste || s.nom, V = d.visa;
  const tamponner = () => { setE("tampon"); sonScan(0.5); son("grant", { at: 0.1, rate: 0.7, gain: 1.3 }); v.post("/voyage/tampon").catch(() => {}); };
  if (e === "papier" || e === "tampon") return <main className="vtm vv"><HoloDefs /><div className="vv-seuil" style={{ backgroundImage: fondDe(s) }}><article className="vv-papier" data-testid="vv-papier">
    <p className="haut">{s.nom}</p><h1>{V.user_name},<br />{qui} t'ouvre {V.oeuvre ? "une œuvre" : "son Atelier"}</h1>{V.oeuvre && <p><b>{V.oeuvre.titre}</b></p>}
    <ul>{(V.oeuvre ? ["La découvrir", ...(V.niveau === "notes" ? ["Laisser des mots"] : [])] : PEUT[V.niveau]).map((x) => <li key={x}>{x}</li>)}</ul><div className="vv-zone"><p>{V.fin ? `Valable jusqu'au ${quand(V.fin)}` : "Valable sans limite"}</p>{e === "tampon" && <div className="vv-tampon pose"><Sceau st={s.slug} nom={s.nom} embleme={s.embleme} niveau={V.niveau} date={V.debut || V.cree} taille={134} neuf coul={s.couleurs?.[1]} /></div>}</div>{V.message && <p>« {V.message} »</p>}
    {e === "papier" ? <button className="iv-go" onClick={tamponner} data-testid="vv-tamponner">Faire tamponner mon visa</button> : <button className="iv-go" onClick={() => { setGarde(true); setE("arrive"); }} data-testid="vv-entrer">Entrer</button>}</article></div></main>;
  return <main className="vtm vv" data-testid="vv"><HoloDefs />{e === "arrive" && <Embarquement s={{ ...s, slug: s.slug || "ici" }} visa={V} pp={{}} porte="A01" etape0={3} onFin={() => setE("dedans")} />}
    {garde && <div className="vv-garde panel pad"><p><b>Garde ce lien.</b> C'est ta clé pour revenir chez {qui}, à tout moment.</p><button className="btn" onClick={() => copier(lienVisa(cle), "Lien copié : garde-le")} data-testid="vv-garder">Copier mon lien</button><button className="btn ghost" onClick={() => setGarde(false)}>C'est fait</button></div>}
    <Visite s={s} visa={V} v={v} arrive={e === "arrive"} onPartir={() => nav("/")} /></main>;
}
