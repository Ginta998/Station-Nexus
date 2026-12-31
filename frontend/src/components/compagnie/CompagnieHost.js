// La compagnie, montée une fois pour toute la Station : la sonnette, la discussion, l'écran montré ou regardé, la main passée.
import { Attente } from "@/components/Reponse";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoChatbubbleEllipsesOutline, IoCallOutline, IoDesktopOutline, IoEnterOutline, IoHandLeftOutline, IoLogoYoutube } from "react-icons/io5";
import { api } from "@/lib/api";
import { ICI } from "@/lib/station";
import { setAppBadge } from "@/lib/push";
import { useAuth } from "@/context/AuthContext";
import { useApp } from "@/context/AppContext";
import { SALON, salle, useSalle, voie, mesVisas, garderVisa, oublierVisa, dit } from "@/lib/salle";
import { actif, de, son } from "@/components/voyage/terminal/base";
import { cp, useCp, ouvrirDiscussion } from "./etat";
import { commencer, passer } from "./Escouade";
import { VocalSuivi } from "./Vocal";
import { rejoindre, quitter, useVocal } from "./moteurVocal";
import Discussion, { Tete } from "./Discussion";
const Envoi = lazy(() => import("./Envoi")), Livrer = lazy(() => import("./Livrer")), Nouveau = lazy(() => import("./Nouveau")), Probleme = lazy(() => import("./Probleme")), Feuille = lazy(() => import("./Feuille"));
import Inviter from "@/components/voyage/terminal/Inviter";
import { PageLive } from "./PagesEnsemble";
import EcranEnDirect from "./Ecran";
import Curseurs from "./Curseurs";
import VideoEnsemble from "./VideoEnsemble";
import { arreter, montre, surMontrer, rejouerClic, rejouerTouche, garderMains } from "./montrer";
import { VeilleChez } from "./Chez";
import { VoyageRapide } from "@/components/voyage/proches";
import Passages from "./Passages";
import { notifier } from "@/components/atelier/nexusos/systeme";
import MaPorte from "@/components/voyage/terminal/MaPorte";
import "./compagnie.css";

export function BoutonCompagnie({ className = "" }) {
  const { neufs, ouvert } = useCp(); const S = useSalle(); const P = S.presents.filter((p) => p.pid !== S.moi);
  return <button type="button" className={"cp-bouton " + className + (P.length ? " monde" : "")} onClick={() => ouvert ? cp.maj({ ouvert: false }) : ouvrirDiscussion()} aria-label={`Discussion${neufs ? `, ${neufs} message${neufs > 1 ? "s" : ""}` : ""}${P.length ? `, ${P.map((p) => p.nom).join(", ")} est là` : ""}`} title="Discussion" data-testid="cp-bouton">
    {P.slice(0, 3).map((p) => <Tete key={p.pid} nom={p.nom} photo={p.photo} la t={24} />)}{P.length > 3 && <b>+{P.length - 3}</b>}<IoChatbubbleEllipsesOutline size={20} />{neufs > 0 && <i className="cp-n">{neufs > 9 ? "9+" : neufs}</i>}</button>;
}

export default function CompagnieHost() {
  const { user } = useAuth(); const { isAdmin, profile } = useApp(); const loc = useLocation(); const S = useSalle(); const { ouvert, regarde, voyage, inviter, page, video, maPorte, livrer, envoi, equipe, nouveau, appli } = useCp(); const [m, setM] = useState(montre()); const vo = useVocal();
  useEffect(() => surMontrer(setM), []);
  const [perdu, setPerdu] = useState(0); useEffect(() => { const f = () => setPerdu((n) => n + 1); window.addEventListener("nx-visas", f); return () => window.removeEventListener("nx-visas", f); }, []); // un lien ouvert pour la première fois compte tout de suite
  // un membre connecté : si l'artiste lui a écrit, la discussion l'attend dans la bulle
  useEffect(() => { if (!user || isAdmin) return undefined; const f = () => { if (document.visibilityState !== "visible") return; api.get("/membres/fil").then(({ data }) => { if (data.cle && !mesVisas().some((x) => x.cle === data.cle)) api.get("/settings").then((r) => garderVisa({ cle: data.cle, station: ICI, nom: r.data?.name || "L'artiste", artiste: r.data?.name || "L'artiste", demande: true })); }).catch(() => {}); }; f(); const i = setInterval(f, 60000); return () => clearInterval(i); }, [user?.id, isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps
  // la réponse à un problème signalé : la même discussion, sur tous ses appareils et dans sa propre Station
  useEffect(() => { if (!user || user.plateforme) return; api.get("/problemes/miens").then(({ data }) => { if (data.cle && !mesVisas().some((x) => x.cle === data.cle)) garderVisa({ cle: data.cle, station: data.station, nom: "Station Nexus", artiste: "Station Nexus", demande: true, probleme: true }); }).catch(() => {}); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [feuille, setFeuille] = useState(null); useEffect(() => { const f = (e) => setFeuille(e.detail || {}); window.addEventListener("nx-feuille", f); return () => window.removeEventListener("nx-feuille", f); }, []); // écrire ou dessiner tout de suite
  const [souci, setSouci] = useState(false); useEffect(() => { const f = () => setSouci(true); window.addEventListener("nx-probleme", f); return () => window.removeEventListener("nx-probleme", f); }, []);
  // un lien éteint par l’artiste : on cesse de l’appeler
  const nav = useNavigate(); useEffect(() => { const f = (e) => nav(e.detail); window.addEventListener("nx-aller", f); return () => window.removeEventListener("nx-aller", f); }, [nav]);
  const { neufs: aLire } = useCp(); useEffect(() => { setAppBadge(aLire); }, [aLire]); // le chiffre sur l'icône du téléphone suit les messages lus
  const enVoyage = loc.pathname.startsWith("/voyage/v/") || loc.pathname === "/voyage/chez"; const splash = loc.pathname === "/atelier";
  const pq = useQuery({ queryKey: ["vt-passeport", user?.id], queryFn: () => api.get("/voyage/passeport").then((r) => r.data), enabled: !!user, retry: false, staleTime: 60000, refetchInterval: 120000 });
  const dq = useQuery({ queryKey: ["vt-dest", user?.id], queryFn: () => api.get("/voyage/destinations").then((r) => r.data), enabled: !!user && !!pq.data, retry: false, staleTime: 300000 });
  const [porte, setPorte] = useState({ actifs: 0, n: 0, sonnent: [], dehors: [] });
  // les lieux où l'on a le droit de parler : chez soi, et partout où un visa est en cours
  const lieux = useMemo(() => {
    const L = [], D = dq.data || []; const chezMoi = isAdmin && !enVoyage ? { v: voie(), nom: "Chez toi", moi: true } : null;
    if (chezMoi) L.push(chezMoi); else if (!enVoyage) { const s = D.find((x) => x.chez_toi); if (s && pq.data) L.push({ v: voie({ station: s.slug }), nom: "Chez toi", moi: true }); }
    Object.entries(pq.data?.visas || {}).forEach(([slug, x]) => { if (actif(x) && !x.demo) { const s = D.find((y) => y.slug === slug); L.push({ v: voie({ station: slug }), nom: s?.artiste || s?.nom || slug, adresse: s?.adresse, s }); } });
    mesVisas().filter((x) => x.probleme || ((x.station || "") === ICI && (enVoyage || !isAdmin))).forEach((x) => L.push({ v: voie({ cle: x.cle, ...(x.probleme ? { station: x.station } : {}) }), nom: x.artiste || x.nom }));
    if (user && !enVoyage) L.push({ v: SALON, nom: "Le Salon" }); // le Salon et les discussions : une seule liste
    return L;
  }, [user?.id, isAdmin, pq.data, dq.data, enVoyage, loc.pathname, S.la, perdu]); // eslint-disable-line react-hooks/exhaustive-deps
  const lieuxR = useRef(lieux); lieuxR.current = lieux;
  const cleL = lieux.map((l) => l.v.id).join();
  const nomsL = lieux.map((l) => l.nom).join("|"); useEffect(() => { cp.maj({ lieux }); }, [cleL, nomsL]); // eslint-disable-line react-hooks/exhaustive-deps
  // chez soi : la porte. On demande souvent quand quelqu'un peut sonner, rarement sinon
  const voirPorte = useCallback(() => api.get("/admin/voyage-porte").then((r) => setPorte(r.data)).catch(() => {}), []);
  useEffect(() => { if (!isAdmin || enVoyage) return undefined; voirPorte(); const i = setInterval(() => { if (document.visibilityState === "visible" || porte.n) voirPorte(); }, porte.actifs ? 12000 : 15000); const h = () => voirPorte(); window.addEventListener("nx-visas", h); return () => { clearInterval(i); window.removeEventListener("nx-visas", h); }; }, [isAdmin, enVoyage, porte.actifs > 0, porte.n > 0, voirPorte]); // eslint-disable-line react-hooks/exhaustive-deps
  // la salle : la mienne quand j'ai des visas en cours, celle de l'autre pendant une visite (la page de visite s'en charge)
  useEffect(() => { if (voyage || enVoyage) return; const l = lieux.find((x) => x.moi); if (isAdmin && porte.actifs > 0 && l) salle.entrer(l.v); else if (salle.v && !voyage) { arreter(); salle.partir(); } }, [porte.actifs > 0, cleL, voyage, enVoyage, isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps
  const [parti, setParti] = useState(false); useEffect(() => { const f = () => setParti(document.visibilityState !== "visible"); document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); }, []);
  const chezLui = loc.pathname.startsWith("/voyage");
  useEffect(() => { salle.dis(parti ? "S'est absenté" : regarde ? "Regarde l'écran" : video ? "Regarde la vidéo" : page ? "Écrit" : splash ? (appli ? `Dans ${appli}` : "Dans l'Atelier") : chezLui ? "En visite" : "Sur la Station"); }, [parti, regarde, video, page, splash, chezLui, S.la, appli]);
  // les amis au travail, chez eux : on n'est pas seul (dit une fois par visite), et les messages quand la discussion est fermée
  const [amis, setAmis] = useState([]); const dits = useRef(new Set());
  useEffect(() => { if (!lieux.length || ouvert) return undefined; const f = async () => { let n = 0; const la = [], R = {}; await Promise.all(lieuxR.current.map((l) => l.v.get("/salle/fils").then((d) => { R[l.v.id] = d; n += d.fils.reduce((a, x) => a + x.neufs, 0); if (l.adresse && d.fils.some((x) => x.hote && x.la)) la.push(l); }).catch((e) => { if (l.v.cle && [403, 404].includes(e?.response?.status)) { oublierVisa(l.v.cle); setPerdu((k) => k + 1); } }))); cp.maj({ neufs: n, data: R }); setAmis(la); /* 25 déc. (Brichel : « les messages vont dans tous les sens ») : la pastille verte et la cloche le disent, rien ne se pose sur le bureau */ const dire = (l) => { if (isAdmin) notifier({ titre: `${l.nom} est dans son Atelier`, cle: "ami-" + l.v.id, silence: true, app: "@voyage" }); }; la.filter((l) => !dits.current.has(l.v.id)).forEach((l) => { dits.current.add(l.v.id); dire(l); }); }; f(); const i = setInterval(() => { if (document.visibilityState === "visible") f(); }, 30000); return () => clearInterval(i); }, [cleL, nomsL, ouvert]); // eslint-disable-line react-hooks/exhaustive-deps
  const maPhoto = pq.data?.photo || profile?.avatar || "";
  // les portraits, une fois par lieu (ils pèsent), gardés pour toute la visite
  useEffect(() => { lieuxR.current.forEach((l) => l.v.get("/salle/fils", { params: { photos: 1 } }).then((d) => { const P = {}; d.fils.forEach((x) => { if (x.photo) P[`${l.v.id}|${x.fil}`] = x.photo; }); cp.maj({ photos: { ...cp.lire().photos, ...P, ...(maPhoto ? { moi: maPhoto } : {}) } }); }).catch(() => {})); }, [cleL, porte.actifs, maPhoto]);
  const oR = useRef(ouvert); oR.current = ouvert;
  // 31 déc. : quelqu'un regarde déjà quand j'arrive (ou que je reviens) : on me le propose aussi ; le film fini, le même pourra être proposé à nouveau
  const spectateur = S.video?.id && S.presents.find((p) => p.pid !== S.moi && p.ou === "Regarde la vidéo"), filmEnCours = spectateur ? S.video.id : "";
  useEffect(() => { if (!filmEnCours) { const t = setTimeout(() => { window.__nxVid = ""; toast.dismiss("cp-vid"); }, 4000); return () => clearTimeout(t); } if (video || window.__nxVid === filmEnCours) return undefined; const t = setTimeout(() => { if (cp.lire().video || window.__nxVid === filmEnCours) return; window.__nxVid = filmEnCours; toast(`${spectateur.nom} regarde une vidéo`, { id: "cp-vid", description: S.video?.titre || undefined, duration: 15000, action: { label: "Regarder ensemble", onClick: () => cp.maj({ video: true }) } }); }, 900); return () => clearTimeout(t); }, [filmEnCours, video]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const D = [
    salle.sur("msg", (e) => { if (e.de === salle.e.moi || oR.current) return; cp.maj({ neufs: cp.lire().neufs + 1 }); salle.v?.get("/salle/fils").then((d) => cp.maj({ data: { ...cp.lire().data, [salle.v?.id]: d } })).catch(() => {}); son("select", { gain: 0.7 }); const f = e.d.fil, voieR = salle.v; toast(e.d.nom, { id: "cp-msg", duration: 6000, ...(e.d.envoi ? { description: `t'a envoyé « ${e.d.envoi.titre} »`, duration: 14000, action: { label: "Ouvrir", onClick: () => cp.maj({ envoi: { v: voieR, id: e.d.envoi.id } }) } } : { description: e.d.texte || "Une image", action: { label: "Répondre", onClick: () => ouvrirDiscussion({ fil: f, v: voieR.id }) } }) }); }),
    salle.sur("envoi", (e) => { if (e.de === salle.e.moi || cp.lire().envoi?.id === e.d.id) return; const v = salle.v; son("select", { gain: 0.6 }); toast(e.d.nom, { id: "cp-env", description: e.d.vu ? `a ouvert « ${e.d.titre} »` : `sur « ${e.d.titre} » : ${e.d.retour}`, duration: 6000, action: { label: "Voir", onClick: () => cp.maj({ envoi: { v, id: e.d.id } }) } }); }),
    salle.sur("presence", (e) => { if (e.d.arrive && e.de !== salle.e.moi) { son("open", { gain: 0.6 }); toast(`${e.d.arrive} est là`, { id: "cp-pres", ...(salle.e.moi === "hote" && !montre() ? { duration: 9000, action: { label: "Montrer mon écran", onClick: () => commencer() } } : {}) }); } if (e.d.part) toast(`${e.d.part} n'est plus là`, { id: "cp-pres" }); }),
    salle.sur("sonne", () => { voirPorte(); }), salle.sur("dehors", (e) => { voirPorte(); son("open", { gain: 0.6 }); toast(`${e.d.nom} visite ta Station`, { id: "cp-dehors", duration: 12000, action: { label: "Lui ouvrir l'Atelier", onClick: () => appeler(e.d) } }); }), salle.sur("clic", (e) => rejouerClic(e.d, e.de)), salle.sur("touche", (e) => rejouerTouche(e.d, e.de)),
    salle.sur("page", ({ d, de }) => { if (d.op !== "tenir" && d.op !== "ecrire") return; if (document.querySelector("[data-testid=pg]")) return; const k = d.page + de, L = (window.__nxPg = window.__nxPg || {}); if (Date.now() - (L[k] || 0) < 240000 || d.op !== "ecrire") return; L[k] = Date.now(); const v = salle.v; toast(`${d.nom} écrit${d.titre ? ` dans « ${d.titre} »` : ""}`, { id: "cp-pg", duration: 6000, action: { label: "Rejoindre", onClick: () => cp.maj({ page: { v, id: d.page } }) } }); }),
    salle.sur("video", (e) => { if (e.d.id && !cp.lire().video && window.__nxVid !== e.d.id) { window.__nxVid = e.d.id; toast(`${e.d.nom} regarde une vidéo`, { id: "cp-vid", description: e.d.titre || undefined, duration: 15000, action: { label: "Regarder ensemble", onClick: () => cp.maj({ video: true }) } }); } }),
    salle.sur("main-demande", (e) => { if (montre()) toast(`${e.d.nom} demande la main`, { id: "cp-main", duration: 15000, action: { label: "Passer la main", onClick: () => passer(e.de, true) } }); }),
    salle.sur("ecran", (e) => { if (e.d.debut && e.de !== salle.e.moi && salle.e.ecran) { cp.maj({ invite: true }); toast(`${e.d.nom} te montre son écran`, { id: "cp-ecr", duration: 12000, action: { label: "Regarder", onClick: () => cp.maj({ regarde: true }) } }); } }),
  ]; return () => D.forEach((f) => f()); }, [voirPorte]);
  const mainsL = S.mains.join(); useEffect(() => { if (mainsL || !m) toast.dismiss("cp-main"); garderMains(m ? mainsL.split(",").filter(Boolean) : []); }, [mainsL, m]);
  useEffect(() => { const d = document.documentElement.dataset; if (m) d.nxMontre = "1"; else delete d.nxMontre; return () => { delete d.nxMontre; }; }, [m]);
  const appeler = async (x) => { try { await api.post(`/admin/voyage/${x.id}/appeler`); toast.success(`${x.nom} est invité à entrer`, { id: "cp-dehors" }); } catch (e) { toast.error(dit(e, "L'invitation n'est pas partie")); } };
  const D = isAdmin && !enVoyage ? porte.dehors || [] : [];
  const sonne = porte.sonnent?.[0]; const dernier = useRef("");
  useEffect(() => { if (sonne && dernier.current !== sonne.id + sonne.sonne) { dernier.current = sonne.id + sonne.sonne; son("grant", { gain: 1.1 }); son("grant", { at: 0.35, rate: 1.25, gain: 1.1 }); } }, [sonne]);
  const repondre = async (ouvrir) => { try { await api.post(`/admin/voyage/${sonne.id}/porte`, { ouvrir }); setPorte((p) => ({ ...p, sonnent: p.sonnent.slice(1) })); } catch (e) { toast.error(dit(e, "La porte ne répond pas")); } };
  const P = S.presents.filter((p) => p.pid !== S.moi); const peutMontrer = S.la && isAdmin && !enVoyage && salle.v?.id === "moi";
  const flotte = !equipe && lieux.length > 0 && !splash && (isAdmin ? porte.actifs > 0 || lieux.length > 2 : true);
  const pasVideo = !S.la; const aMain = P.filter((p) => S.mains.includes(p.pid)).map((p) => p.nom.split(" ")[0]);
  const G = (k, I, t, f, x = "") => <button type="button" key={k} className={x} onClick={f} data-testid={k}><I size={22} aria-hidden="true" /><span>{t}</span></button>;
  // ce qu'on fait ensemble ne se propose qu'avec ceux qui sont dans la même salle, en ce moment
  const haut = (x) => { const la = x.l.v.id === salle.v?.id && (x.tous || x.f.la); return <div className="lz-gestes">
    {x.l.v.id === "moi" && D.filter((y) => x.tous || y.id === x.f.fil).map((x) => G(`cp-appeler-${x.id}`, IoEnterOutline, `Ouvrir à ${x.nom.split(" ")[0]}`, () => appeler(x), "fort"))}
    {la && S.vocalOk && P.length > 0 && G("cp-vocal", IoCallOutline, vo.on ? "Raccrocher" : Object.keys(S.vocal).length ? "Rejoindre le vocal" : "Appeler en vocal", () => (vo.on ? quitter() : rejoindre()), vo.on ? "stop" : "")}
    {(la || m) && peutMontrer && P.length > 0 && (!S.ecran || m || S.ecran.de === S.moi) && G("cp-montrer", IoDesktopOutline, m ? "Arrêter de montrer" : "Montrer mon écran", () => (m ? arreter() : commencer()), m ? "stop" : "")}
    {la && m && P.filter((p) => x.tous || p.pid === x.f.fil).map((p) => G(`cp-passer-${p.pid}`, IoHandLeftOutline, S.mains.includes(p.pid) ? "Reprendre la main" : `Passer la main à ${p.nom.split(" ")[0]}`, () => passer(p.pid, !S.mains.includes(p.pid))))}
    {la && S.ecran && S.ecran.de !== S.moi && !regarde && G("cp-regarder", IoDesktopOutline, `L'écran ${de(S.ecran.nom.split(" ")[0])}`, () => cp.maj({ regarde: true, ouvert: false }), "fort")}
    {la && !pasVideo && P.length > 0 && G("cp-voir-video", IoLogoYoutube, S.video?.id ? "Rejoindre la vidéo" : "Une vidéo ensemble", () => cp.maj({ video: true, ouvert: false }))}</div>; };
  return <div className="cp cp-hote" data-prive>
    {!isAdmin && <VeilleChez pp={pq.data} dest={dq.data} dehors={!enVoyage} />}{isAdmin && splash && <Passages />}
    {sonne && !enVoyage && <div className="cp-sonne" role="alertdialog" aria-label={`${sonne.nom} sonne`} data-testid="cp-sonne"><Tete nom={sonne.nom} la t={52} /><div><b>{sonne.nom} sonne</b><small>{sonne.oeuvre ? `Pour « ${sonne.oeuvre} »` : "À la porte de ton Atelier"}</small>
      <div><button className="cp-go" onClick={() => repondre(true)} data-testid="cp-ouvrir">Ouvrir</button><button className="cp-lg" onClick={() => repondre(false)}>Pas maintenant</button></div></div></div>}
    {m && <div className="cp-temoin" role="status"><i /><span>{aMain.length ? `${aMain.join(", ")} ${aMain.length > 1 ? "ont" : "a"} la main` : P.length ? `${P.map((p) => p.nom.split(" ")[0]).join(", ")} ${P.length > 1 ? "voient" : "voit"} ton écran` : "Ton écran est prêt à être vu"}</span>{aMain.length > 0 && <button onClick={() => passer(null)} data-testid="cp-reprendre">Reprendre</button>}<button onClick={arreter} data-testid="cp-arreter">Arrêter</button></div>}
    {flotte && !ouvert && !regarde && !voyage && <BoutonCompagnie className="flotte" />}
    {ouvert && !livrer && !envoi && <Discussion onFermer={() => cp.maj({ ouvert: false, plein: false })} haut={haut} toi={user?.name || salle.e.presents.find((p) => p.pid === salle.e.moi)?.nom || "Toi"} />}
    <Suspense fallback={<Attente />}>{livrer && <Livrer d={livrer} />}{nouveau && isAdmin && <Nouveau d={nouveau} />}{feuille && isAdmin && <Feuille d={feuille} onFermer={() => setFeuille(null)} />}{souci && <Probleme onFermer={() => setSouci(false)} />}{envoi && <Envoi key={envoi.id} v={envoi.v} id={envoi.id} />}</Suspense>
    <VoyageRapide />{m && <Curseurs />}<VocalSuivi />
    {video && S.la && <VideoEnsemble onFermer={() => cp.maj({ video: false })} />}
    {maPorte && isAdmin && <MaPorte onFermer={() => cp.maj({ maPorte: false })} />}
    {inviter && isAdmin && <Inviter onFermer={() => cp.maj({ inviter: false })} />}
    {page && <PageLive key={page.id} v={page.v} id={page.id} onFermer={() => cp.maj({ page: null })} />}
    {regarde && S.la && <EcranEnDirect onFermer={() => cp.maj({ regarde: false })} />}
  </div>;
}
