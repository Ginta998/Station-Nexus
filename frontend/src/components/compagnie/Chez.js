// En visite dans la Station de quelqu'un : la Station est ouverte à tous, l'Atelier a une porte. Elle se voit ici, dans l'accueil,
// pour qui a un visa (ou peut en demander un). On y lit si l'artiste est là ; c'est en la touchant qu'on arrive devant la sonnette.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IoClose } from "react-icons/io5";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { ICI } from "@/lib/station";
import { mesVisas, voie, dit } from "@/lib/salle";
import { cp, useCp } from "./etat";
import { Tete } from "./Discussion";
import { actif, de, son } from "@/components/voyage/terminal/base";
import { fondLieu } from "@/components/voyage/terminal/lieu";
import "@/components/voyage/terminal/porte.css";
import "./compagnie.css";
import "./mot.css";

export const monLien = () => mesVisas().find((x) => (x.station || "") === ICI);
const VUS = "nx_mercis"; const mercisVus = () => { try { return JSON.parse(localStorage.getItem(VUS) || "[]"); } catch (_) { return []; } };

// monté une fois (CompagnieHost), hors de chez soi : où en est la porte, qui est là, ce qui m'est revenu
export function VeilleChez({ pp, dest, dehors }) {
  const nav = useNavigate(); const lien = monLien(); const ici = (dest || []).find((x) => x.ici); const mien = ici && pp?.visas?.[ici.slug];
  const v = lien ? voie({ cle: lien.cle }) : mien && actif(mien) ? voie({ station: ici.slug }) : null; const id = v?.id || "";
  const q = useQuery({ queryKey: ["chez", id], enabled: !!v, retry: false, staleTime: 0, refetchOnMount: "always", queryFn: () => v.get("/voyage/porte", { params: dehors ? { ou: "station" } : {} }), refetchInterval: (x) => (x.state.error ? 300000 : dehors ? 15000 : 60000) });
  const d = v && !q.isError ? q.data : null;
  useEffect(() => { cp.maj({ chez: d ? { ...d, v } : ici && !ici.chez_toi && pp ? { station: ici, sans: true, attend: mien?.statut === "demande", guichet: ici.guichet } : null }); return () => cp.maj({ chez: null }); }, [d, id, ici?.slug, mien?.statut, !!pp]); // eslint-disable-line react-hooks/exhaustive-deps
  const qui = d ? d.station.artiste || d.station.nom : "";
  useEffect(() => { if (!d) return; const V = mercisVus(), n = d.mots.filter((m) => m.merci && !V.includes(m.id)); if (!n.length) return; try { localStorage.setItem(VUS, JSON.stringify([...n.map((m) => m.id), ...V].slice(0, 200))); } catch (_) { /* rien */ } son("grant", { gain: 0.7 }); toast(`${qui} te dit merci`, { id: "nx-merci", description: n[0].texte ? `« ${n[0].texte.slice(0, 90)} »` : "Pour ton dessin", duration: 9000 }); }, [d]); // eslint-disable-line react-hooks/exhaustive-deps
  const [vu, setVu_] = useState(() => { try { return sessionStorage.getItem("nx_appel") || ""; } catch (_) { return ""; } }); const setVu = (x) => { setVu_(x); try { sessionStorage.setItem("nx_appel", x); } catch (_) { /* rien */ } }; const appel = dehors && d?.appel && d.appel !== vu; useEffect(() => { if (appel) { son("grant", { gain: 1.1 }); son("grant", { at: 0.35, rate: 1.25, gain: 1.1 }); } }, [appel]);
  if (!appel) return null;
  return <div className="cp-sonne" role="alertdialog" aria-label={`${qui} t'ouvre son Atelier`} data-testid="chez-appel"><Tete nom={qui} la t={52} /><div><b>{qui} t'ouvre son Atelier</b><small>La porte est ouverte</small><div><button className="cp-go" onClick={() => { setVu(d.appel); nav("/voyage/chez"); }} data-testid="chez-entrer">Entrer</button><button className="cp-lg" onClick={() => setVu(d.appel)}>Plus tard</button></div></div></div>;
}

function Demande({ s, onFermer }) {
  const qui = s.artiste || s.nom; const [t, setT] = useState(""); const [att, setAtt] = useState(false); const qc = useQueryClient();
  const go = async (e) => { e.preventDefault(); setAtt(true); try { await api.post("/voyage/demande", { niveau: "ensemble", duree: "30j", message: t.trim() }, { params: { station: s.slug } }); toast.success(`Ta demande est chez ${qui}`); qc.invalidateQueries({ queryKey: ["vt-passeport"] }); onFermer(); } catch (x) { toast.error(dit(x, "La demande n'est pas partie")); setAtt(false); } };
  return createPortal(<div className="cp mot-feuille ecrit" role="dialog" aria-label={`Demander un visa à ${qui}`}><button className="cp-ic mf-x" onClick={onFermer} aria-label="Fermer"><IoClose size={24} /></button><form className="ch-dem" onSubmit={go}><h2>Dis-lui pourquoi tu viens</h2><textarea autoFocus value={t} maxLength={500} onChange={(e) => setT(e.target.value)} aria-label="Ton message" placeholder="J'aime ce que tu fais, et…" /><p>{qui} choisit ce que ton visa ouvre.</p><button className="mot-go" disabled={att} data-testid="chez-demander">Demander un visa</button></form></div>, document.body);
}

export const Battants = ({ s }) => <><span className="pte-lum" aria-hidden="true" />{["g", "d"].map((c) => <span key={c} className={"pte-b " + c} aria-hidden="true"><span style={{ backgroundImage: fondLieu(s) }}><i /><span className="pte-plaque">{(s.embleme || s.nom || "N")[0]}</span></span></span>)}<span className="pte-sol" aria-hidden="true" /></>;
export const etatPorte = (d) => { const q = d.station.artiste || d.station.nom; return d.appel || (d.porte === "ouverte" && d.visa.acces !== "cles") ? "La porte est ouverte" : d.porte === "ouverte" ? (d.hote_la ? `${q} est là, et tu as les clés` : "Tu as les clés") : d.porte === "attente" ? "Ça sonne…" : d.hote_la ? `${q} est là. Sonne !` : "Il faut sonner"; };

// dans l'accueil de la Station visitée
export default function PorteAtelier() {
  const { chez: d } = useCp(); const nav = useNavigate(); const [dem, setDem] = useState(false); if (!d || (d.sans && !d.guichet && !d.attend)) return null; const s = d.station, qui = s.artiste || s.nom;
  return <section className="ch-porte"><button type="button" className={"pte mini" + (d.hote_la ? " la" : "")} disabled={d.attend} onClick={() => (d.sans ? setDem(true) : nav("/voyage/chez"))} data-testid="chez-porte"><Battants s={s} /><span className="ch-t"><b>{d.visa?.oeuvre ? d.visa.oeuvre.titre : `L'Atelier ${de(qui)}`}</b><small>{d.sans ? (d.attend ? "Ta demande attend sa réponse" : "Demander un visa") : etatPorte(d)}</small></span></button>{dem && <Demande s={s} onFermer={() => setDem(false)} />}</section>;
}
