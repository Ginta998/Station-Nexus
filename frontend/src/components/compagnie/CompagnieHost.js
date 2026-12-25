// La compagnie, montée une fois pour toute la Station : la sonnette, la discussion, l'écran montré ou regardé, la main passée.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoChatbubbleEllipsesOutline, IoDesktopOutline, IoHandLeftOutline, IoLogoYoutube } from "react-icons/io5";
import { api } from "@/lib/api";
import { ICI } from "@/lib/station";
import { useAuth } from "@/context/AuthContext";
import { useApp } from "@/context/AppContext";
import { salle, useSalle, voie, mesVisas, dit } from "@/lib/salle";
import { actif, de, son } from "@/components/voyage/terminal/base";
import { cp, useCp, ouvrirDiscussion } from "./etat";
import Discussion, { Tete } from "./Discussion";
import Inviter from "@/components/voyage/terminal/Inviter";
import { PageLive } from "./PagesEnsemble";
import EcranEnDirect from "./Ecran";
import Curseurs from "./Curseurs";
import VideoEnsemble from "./VideoEnsemble";
import { montrer, arreter, montre, surMontrer, rejouerClic, rejouerTouche } from "./montrer";
import { VeilleChez } from "./Chez";
import Passages from "./Passages";
import MaPorte from "@/components/voyage/terminal/MaPorte";
import "./compagnie.css";

export function BoutonCompagnie({ className = "" }) {
  const { neufs, ouvert } = useCp(); const S = useSalle(); const P = S.presents.filter((p) => p.pid !== S.moi);
  return <button type="button" className={"cp-bouton " + className + (P.length ? " monde" : "")} onClick={() => cp.maj({ ouvert: !ouvert, fil: null })} aria-label={`Discussion${neufs ? `, ${neufs} message${neufs > 1 ? "s" : ""}` : ""}${P.length ? `, ${P.map((p) => p.nom).join(", ")} est là` : ""}`} title="Discussion" data-testid="cp-bouton">
    {P.slice(0, 3).map((p) => <Tete key={p.pid} nom={p.nom} photo={p.photo} la t={24} />)}<IoChatbubbleEllipsesOutline size={20} />{neufs > 0 && <i className="cp-n">{neufs > 9 ? "9+" : neufs}</i>}</button>;
}

export default function CompagnieHost() {
  const { user } = useAuth(); const { isAdmin } = useApp(); const loc = useLocation(); const S = useSalle(); const { ouvert, regarde, voyage, inviter, page, video, maPorte } = useCp(); const [m, setM] = useState(montre());
  useEffect(() => surMontrer(setM), []);
  const enVoyage = loc.pathname.startsWith("/voyage/v/") || loc.pathname === "/voyage/chez"; const splash = loc.pathname === "/atelier";
  const pq = useQuery({ queryKey: ["vt-passeport", user?.id], queryFn: () => api.get("/voyage/passeport").then((r) => r.data), enabled: !!user, retry: false, staleTime: 60000, refetchInterval: 120000 });
  const dq = useQuery({ queryKey: ["vt-dest", user?.id], queryFn: () => api.get("/voyage/destinations").then((r) => r.data), enabled: !!user && !!pq.data, retry: false, staleTime: 300000 });
  const [porte, setPorte] = useState({ actifs: 0, n: 0, sonnent: [], dehors: [] });
  // les lieux où l'on a le droit de parler : chez soi, et partout où un visa est en cours
  const lieux = useMemo(() => {
    const L = [], D = dq.data || []; const chezMoi = isAdmin && !enVoyage ? { v: voie(), nom: "Chez toi", moi: true } : null;
    if (chezMoi) L.push(chezMoi); else if (!enVoyage) { const s = D.find((x) => x.chez_toi); if (s && pq.data) L.push({ v: voie({ station: s.slug }), nom: "Chez toi", moi: true }); }
    Object.entries(pq.data?.visas || {}).forEach(([slug, x]) => { if (actif(x) && !x.demo) { const s = D.find((y) => y.slug === slug); L.push({ v: voie({ station: slug }), nom: s?.artiste || s?.nom || slug, adresse: s?.adresse }); } });
    mesVisas().filter((x) => (x.station || "") === ICI && (enVoyage || !isAdmin)).forEach((x) => L.push({ v: voie({ cle: x.cle }), nom: x.artiste || x.nom }));
    return L;
  }, [isAdmin, pq.data, dq.data, enVoyage, loc.pathname, S.la]); // eslint-disable-line react-hooks/exhaustive-deps
  const lieuxR = useRef(lieux); lieuxR.current = lieux;
  const cleL = lieux.map((l) => l.v.id).join();
  const nomsL = lieux.map((l) => l.nom).join("|"); useEffect(() => { cp.maj({ lieux }); }, [cleL, nomsL]); // eslint-disable-line react-hooks/exhaustive-deps
  // chez soi : la porte. On demande souvent quand quelqu'un peut sonner, rarement sinon
  const voirPorte = useCallback(() => api.get("/admin/voyage-porte").then((r) => setPorte(r.data)).catch(() => {}), []);
  useEffect(() => { if (!isAdmin || enVoyage) return undefined; voirPorte(); const i = setInterval(() => { if (document.visibilityState === "visible" || porte.n) voirPorte(); }, porte.actifs ? 12000 : 15000); const h = () => voirPorte(); window.addEventListener("nx-visas", h); return () => { clearInterval(i); window.removeEventListener("nx-visas", h); }; }, [isAdmin, enVoyage, porte.actifs > 0, porte.n > 0, voirPorte]); // eslint-disable-line react-hooks/exhaustive-deps
  // la salle : la mienne quand j'ai des visas en cours, celle de l'autre pendant une visite (la page de visite s'en charge)
  useEffect(() => { if (voyage || enVoyage) return; const l = lieux.find((x) => x.moi); if (isAdmin && porte.actifs > 0 && l) salle.entrer(l.v); else if (salle.v && !voyage) { arreter(); salle.partir(); } }, [porte.actifs > 0, cleL, voyage, enVoyage, isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { salle.ou = splash ? "Dans Nexus OS" : loc.pathname.startsWith("/voyage") ? "En voyage" : "Sur la Station"; }, [splash, loc.pathname]);
  // les amis au travail, chez eux : on n'est pas seul (dit une fois par visite), et les messages quand la discussion est fermée
  const [amis, setAmis] = useState([]); const dits = useRef(new Set()); const visiter = (l) => window.location.assign(`${l.adresse.replace(/\/$/, "")}/voyage/chez`);
  useEffect(() => { if (!lieux.length || ouvert) return undefined; const f = async () => { let n = 0; const la = [], R = {}; await Promise.all(lieuxR.current.map((l) => l.v.get("/salle/fils").then((d) => { R[l.v.id] = d; n += d.fils.reduce((a, x) => a + x.neufs, 0); if (l.adresse && d.fils.some((x) => x.hote && x.la)) la.push(l); }).catch(() => {}))); cp.maj({ neufs: n, data: R }); setAmis(la); const dire = (l, n = 0, calme = 0) => { const pris = document.documentElement.dataset.splash || document.querySelector(".cp-sonne,.nxos-splash:not(.fin),.nxs2,.at-dem"); if (n < 80 && (pris || calme < 3)) { setTimeout(() => dire(l, n + 1, pris ? 0 : calme + 1), 1300); return; } toast(`${l.nom} est dans son Atelier`, { id: "cp-ami-" + l.v.id, duration: 9000, action: { label: "Aller à sa porte", onClick: () => visiter(l) } }); }; la.filter((l) => !dits.current.has(l.v.id)).forEach((l) => { dits.current.add(l.v.id); dire(l); }); }; f(); const i = setInterval(() => { if (document.visibilityState === "visible") f(); }, 30000); return () => clearInterval(i); }, [cleL, nomsL, ouvert]); // eslint-disable-line react-hooks/exhaustive-deps
  const oR = useRef(ouvert); oR.current = ouvert;
  useEffect(() => { const D = [
    salle.sur("msg", (e) => { if (e.de === salle.e.moi || oR.current) return; cp.maj({ neufs: cp.lire().neufs + 1 }); salle.v?.get("/salle/fils").then((d) => cp.maj({ data: { ...cp.lire().data, [salle.v?.id]: d } })).catch(() => {}); son("select", { gain: 0.7 }); const f = e.d.fil === "tous" ? "tous" : salle.v.id === "moi" ? e.d.fil : e.d.fil; toast(e.d.nom, { id: "cp-msg", description: e.d.texte || "Une image", action: { label: "Répondre", onClick: () => ouvrirDiscussion({ fil: f, v: salle.v?.id }) } }); }),
    salle.sur("presence", (e) => { if (e.d.arrive && e.de !== salle.e.moi) { son("open", { gain: 0.6 }); toast(`${e.d.arrive} est là`, { id: "cp-pres" }); } if (e.d.part) toast(`${e.d.part} n'est plus là`, { id: "cp-pres" }); }),
    salle.sur("sonne", () => { voirPorte(); }), salle.sur("dehors", (e) => { voirPorte(); son("open", { gain: 0.6 }); toast(`${e.d.nom} visite ta Station`, { id: "cp-dehors", duration: 12000, action: { label: "Lui ouvrir l'Atelier", onClick: () => appeler(e.d) } }); }), salle.sur("clic", (e) => rejouerClic(e.d, e.de)), salle.sur("touche", (e) => rejouerTouche(e.d)),
    salle.sur("page", ({ d, de }) => { if (d.op !== "tenir" && d.op !== "ecrire") return; if (document.querySelector("[data-testid=pg]")) return; const k = d.page + de, L = (window.__nxPg = window.__nxPg || {}); if (Date.now() - (L[k] || 0) < 240000 || d.op !== "ecrire") return; L[k] = Date.now(); const v = salle.v; toast(`${d.nom} écrit${d.titre ? ` dans « ${d.titre} »` : ""}`, { id: "cp-pg", duration: 9000, action: { label: "Rejoindre", onClick: () => cp.maj({ page: { v, id: d.page } }) } }); }),
    salle.sur("video", (e) => { if (e.d.id && !cp.lire().video && window.__nxVid !== e.d.id) { window.__nxVid = e.d.id; toast(`${e.d.nom} regarde une vidéo`, { id: "cp-vid", description: e.d.titre || undefined, duration: 15000, action: { label: "Regarder ensemble", onClick: () => cp.maj({ video: true }) } }); } }),
    salle.sur("main-demande", (e) => { if (montre()) toast(`${e.d.nom} demande la main`, { id: "cp-main", duration: 15000, action: { label: "Passer la main", onClick: () => passer(e.de) } }); }),
    salle.sur("ecran", (e) => { if (e.d.debut && e.de !== salle.e.moi && salle.e.ecran) { cp.maj({ invite: true }); toast(`${e.d.nom} te montre son écran`, { id: "cp-ecr", duration: 12000, action: { label: "Regarder", onClick: () => cp.maj({ regarde: true }) } }); } }),
  ]; return () => D.forEach((f) => f()); }, [voirPorte]);
  // la main se passe une fois l'écran vraiment parti (le premier envoi peut prendre deux secondes)
  const passer = async (pid) => { for (let i = 0; i < 60 && pid && salle.e.ecran?.de !== salle.e.moi; i++) await new Promise((r) => setTimeout(r, 200)); return salle.maintenant("main", { a: pid }).catch((e) => toast.error(dit(e, "La main n'est pas passée"))); };
  useEffect(() => { if (S.main || !m) toast.dismiss("cp-main"); }, [S.main, m]);
  useEffect(() => { const d = document.documentElement.dataset; if (m) d.nxMontre = "1"; else delete d.nxMontre; return () => { delete d.nxMontre; }; }, [m]);
  const appeler = async (x) => { try { await api.post(`/admin/voyage/${x.id}/appeler`); toast.success(`${x.nom} est invité à entrer`, { id: "cp-dehors" }); } catch (e) { toast.error(dit(e, "L'invitation n'est pas partie")); } };
  const D = isAdmin && !enVoyage ? porte.dehors || [] : [];
  const sonne = porte.sonnent?.[0]; const dernier = useRef("");
  useEffect(() => { if (sonne && dernier.current !== sonne.id + sonne.sonne) { dernier.current = sonne.id + sonne.sonne; son("grant", { gain: 1.1 }); son("grant", { at: 0.35, rate: 1.25, gain: 1.1 }); } }, [sonne]);
  const repondre = async (ouvrir, ecran) => { try { await api.post(`/admin/voyage/${sonne.id}/porte`, { ouvrir }); setPorte((p) => ({ ...p, sonnent: p.sonnent.slice(1) })); if (ecran) commencer(); } catch (e) { toast.error(dit(e, "La porte ne répond pas")); } };
  const commencer = async () => { for (let i = 0; i < 20 && !salle.e.la; i++) await new Promise((r) => setTimeout(r, 200)); try { await montrer(); } catch (_) { toast.error("Ton écran ne peut pas être montré ici"); } };
  const P = S.presents.filter((p) => p.pid !== S.moi); const peutMontrer = S.la && isAdmin && !enVoyage && salle.v?.id === "moi";
  const flotte = lieux.length > 0 && !splash && !loc.pathname.startsWith("/salon") && (isAdmin ? porte.actifs > 0 || lieux.length > 1 : true);
  const pasVideo = !S.la;
  const haut = (P.length > 0 || D.length > 0 || (amis.length > 0 && !enVoyage)) && <div className="cp-ici">{!enVoyage && amis.map((l) => <div key={l.v.id} className="cp-dehors"><span>{l.nom} est dans son Atelier</span><button className="cp-lg" onClick={() => visiter(l)} data-testid={`cp-ami-${l.v.id}`}>Aller à sa porte</button></div>)}{D.map((x) => <div key={x.id} className="cp-dehors"><span>{x.nom} visite ta Station</span><button className="cp-go" onClick={() => appeler(x)} data-testid={`cp-appeler-${x.id}`}>Lui ouvrir l'Atelier</button></div>)}{P.length > 0 && <p>{P.map((p) => p.nom).join(", ")} {P.length > 1 ? "sont là" : "est là"}</p>}
    {peutMontrer && P.length > 0 && (!S.ecran || m || S.ecran.de === S.moi) && <button className={"cp-go" + (m ? " off" : "")} onClick={() => (m ? arreter() : commencer())} data-testid="cp-montrer"><IoDesktopOutline size={19} />{m ? "Arrêter de montrer" : "Montrer mon écran"}</button>}
    {m && P.map((p) => <button key={p.pid} className="cp-lg" onClick={() => passer(S.main === p.pid ? null : p.pid)} data-testid={`cp-passer-${p.pid}`}><IoHandLeftOutline size={18} />{S.main === p.pid ? `Reprendre la main à ${p.nom}` : `Passer la main à ${p.nom}`}</button>)}
    {!pasVideo && P.length > 0 && <button className="cp-lg" onClick={() => cp.maj({ video: true, ouvert: false })} data-testid="cp-voir-video"><IoLogoYoutube size={19} />{S.video?.id ? "Rejoindre la vidéo" : "Regarder une vidéo ensemble"}</button>}
    {S.ecran && S.ecran.de !== S.moi && !regarde && <button className="cp-go" onClick={() => cp.maj({ regarde: true, ouvert: false })} data-testid="cp-regarder"><IoDesktopOutline size={19} />Regarder l'écran {de(S.ecran.nom)}</button>}</div>;
  return <div className="cp cp-hote" data-prive>
    {!isAdmin && <VeilleChez pp={pq.data} dest={dq.data} dehors={!enVoyage} />}{isAdmin && splash && <Passages cache={!!sonne} />}
    {sonne && !enVoyage && <div className="cp-sonne" role="alertdialog" aria-label={`${sonne.nom} sonne`} data-testid="cp-sonne"><Tete nom={sonne.nom} la t={52} /><div><b>{sonne.nom} sonne</b><small>{sonne.oeuvre ? `Pour « ${sonne.oeuvre} »` : "À la porte de ton Atelier"}</small>
      <div><button className="cp-go" onClick={() => repondre(true)} data-testid="cp-ouvrir">Ouvrir</button>{!sonne.oeuvre && <button className="cp-lg" onClick={() => repondre(true, true)} data-testid="cp-ouvrir-ecran">Ouvrir et montrer mon écran</button>}<button className="cp-lg" onClick={() => repondre(false)}>Pas maintenant</button></div></div></div>}
    {m && <div className="cp-temoin" role="status"><i /><span>{S.main && S.main !== S.moi ? `${P.find((p) => p.pid === S.main)?.nom || ""} a la main` : P.length ? `${P.map((p) => p.nom.split(" ")[0]).join(", ")} ${P.length > 1 ? "voient" : "voit"} ton écran` : "Ton écran est prêt à être vu"}</span>{S.main && S.main !== S.moi && <button onClick={() => passer(null)} data-testid="cp-reprendre">Reprendre</button>}<button onClick={arreter} data-testid="cp-arreter">Arrêter</button></div>}
    {flotte && !ouvert && !regarde && !voyage && <BoutonCompagnie className="flotte" />}
    {ouvert && <><div className="cp-voile" onClick={() => cp.maj({ ouvert: false })} /><Discussion onFermer={() => cp.maj({ ouvert: false })} haut={haut} /></>}
    {m && <Curseurs />}
    {video && S.la && <VideoEnsemble onFermer={() => cp.maj({ video: false })} />}
    {maPorte && isAdmin && <MaPorte onFermer={() => cp.maj({ maPorte: false })} />}
    {inviter && isAdmin && <Inviter onFermer={() => cp.maj({ inviter: false })} />}
    {page && <PageLive key={page.id} v={page.v} id={page.id} onFermer={() => cp.maj({ page: null })} />}
    {regarde && S.la && <EcranEnDirect onFermer={() => cp.maj({ regarde: false })} />}
  </div>;
}
