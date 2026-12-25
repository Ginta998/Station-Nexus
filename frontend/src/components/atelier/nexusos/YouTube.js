import { useEffect, useState } from "react";
import { IoAdd, IoCheckmark, IoClose, IoSettingsOutline } from "react-icons/io5";
import { toast } from "sonner";
import { atelierApi } from "@/lib/atelier";
import { labConfirm } from "@/components/atelier/LabDialog";
import "./youtube.css";
import { useSalle } from "@/lib/salle";
import { lancerVideo } from "@/components/compagnie/VideoEnsemble";

// 22 déc. (Brichel) : YouTube dans le Navigateur sans savoir quoi chercher. À côté d'une vidéo : la même chaîne, et d'autres créateurs sur
// le même sujet. Un accueil : les nouveautés des chaînes suivies, les vidéos déjà regardées, les abonnements du compte Google (si on le branche).
const LS = "nx-yt-vues";
const vues = () => { try { return JSON.parse(localStorage.getItem(LS)) || []; } catch (_) { return []; } };
const noterVue = (v) => { if (!v?.id || !v.title) return; try { localStorage.setItem(LS, JSON.stringify([{ id: v.id, title: v.title, author: v.author, ch: v.ch, img: v.img }, ...vues().filter((x) => x.id !== v.id)].slice(0, 24))); } catch (_) { /* rien */ } };
export const ilya = (d) => { if (!d) return ""; const j = (Date.now() - new Date(d)) / 864e5; if (!(j >= 0)) return ""; return j < 1 / 24 ? "à l'instant" : j < 1 ? `il y a ${Math.floor(j * 24)} h` : j < 2 ? "hier" : j < 30 ? `il y a ${Math.floor(j)} jours` : j < 365 ? `il y a ${Math.floor(j / 30)} mois` : `il y a ${Math.floor(j / 365)} an${j >= 730 ? "s" : ""}`; };
const infos = (x) => [x.author, x.views, x.date || ilya(x.le)].filter(Boolean).join(" · ");
const vignette = (x) => ({ backgroundImage: `url(${JSON.stringify(x.img || `https://i.ytimg.com/vi/${x.id}/mqdefault.jpg`)})` }); // img : les exemples de l'aperçu
const erreur = (e, d) => toast.error(e?.response?.data?.detail || d);

export function VideosYT({ L, onVideo, ligne }) {
  return <div className={ligne ? "yt-lignes" : "nav-yt"}>{L.map((x) => <button key={x.id} onClick={() => onVideo(x)}><span className="nav-th" style={vignette(x)}>{x.length && <i>{x.length}</i>}</span><span className="yt-t"><b>{x.title}</b><small>{infos(x)}</small></span></button>)}</div>;
}

function Suivre({ ch, nom, suivie, onChange }) {
  const [on, setOn] = useState(suivie); const [att, setAtt] = useState(false);
  useEffect(() => setOn(suivie), [suivie]);
  const go = async () => { setAtt(true); try { if (on) await atelierApi.ytOublier(ch); else await atelierApi.ytSuivre({ ch, nom }); setOn(!on); onChange?.(!on); } catch (e) { erreur(e, "Impossible pour l'instant"); } setAtt(false); };
  return <button className={"yt-suivre" + (on ? " on" : "")} disabled={att} onClick={go} data-testid="yt-suivre">{on ? <IoCheckmark size={16} /> : <IoAdd size={16} />}{on ? "Suivie" : "Suivre"}</button>;
}

export function PageVideo({ page, onVideo, onChaine }) {
  const [d, setD] = useState(null); const salleY = useSalle(); const avec = salleY.presents.filter((p) => p.pid !== salleY.moi);
  useEffect(() => { let v = true; atelierApi.ytAutour({ v: page.id, ch: page.ch, titre: page.titre, auteur: page.auteur }).then((x) => { if (!v) return; const ok = x?.video ? x : { video: {}, chaine: [], esprit: [] }; setD(ok); noterVue({ id: page.id, title: ok.video.title || page.titre, author: ok.video.author || page.auteur, ch: ok.video.ch || page.ch, img: ok.video.img }); },
    () => v && setD({ video: {}, chaine: [], esprit: [] })); return () => { v = false; }; }, [page.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const V = d?.video || {}; const titre = V.title || page.titre, auteur = V.author || page.auteur, ch = V.ch || page.ch;
  return (<div className="yt-page" data-testid="yt-page">
    <div className="yt-lecteur"><div className="yt-cadre"><iframe title={titre || "Vidéo YouTube"} src={`https://www.youtube-nocookie.com/embed/${page.id}?autoplay=1&rel=0`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /></div>
      {titre && <div className="yt-sous"><h2>{titre}</h2><div><button className="yt-ch" disabled={!ch} onClick={() => onChaine(ch, auteur)}>{auteur}</button>{avec.length > 0 && <button className="yt-suivre on" onClick={() => lancerVideo(page.id, titre || "")} data-testid="yt-ensemble">Regarder avec {avec.map((p) => p.nom).join(", ")}</button>}{ch && <Suivre ch={ch} nom={auteur} suivie={!!d?.suivie} />}</div></div>}</div>
    <aside className="yt-cote">
      {!d && <div className="nav-att"><i /></div>}
      {d?.chaine.length > 0 && <section><h3>De la même chaîne</h3><VideosYT ligne L={d.chaine.slice(0, 6)} onVideo={onVideo} />{d.chaine.length > 6 && <button className="yt-plus" onClick={() => onChaine(ch, auteur)}>Toutes ses vidéos</button>}</section>}
      {d?.esprit.length > 0 && <section><h3>Dans le même esprit</h3><VideosYT ligne L={d.esprit} onVideo={onVideo} /></section>}
      {d && !d.chaine.length && !d.esprit.length && <p className="yt-vide">Pas de suggestion pour cette vidéo.</p>}
    </aside>
  </div>);
}

export function PageChaine({ page, onVideo }) {
  const [d, setD] = useState(null);
  useEffect(() => { let v = true; atelierApi.ytChaine(page.ch).then((x) => v && setD(x), () => v && setD({ videos: [] })); return () => { v = false; }; }, [page.ch]);
  if (!d) return <div className="nav-att"><i /><span>{page.nom}</span></div>;
  return (<div className="yt-acc"><header className="yt-tete"><h1>{d.nom || page.nom}</h1><Suivre ch={page.ch} nom={d.nom || page.nom} suivie={d.suivie} /></header>
    {d.videos?.length ? <VideosYT L={d.videos} onVideo={onVideo} /> : <p className="yt-vide">Les vidéos de cette chaîne n'arrivent pas pour l'instant.</p>}</div>);
}

export function AccueilYT({ onVideo, onChaine }) {
  const [N, setN] = useState(null); const [S, setS] = useState([]); const [E, setE] = useState({}); const [gerer, setGerer] = useState(false); const [lien, setLien] = useState(""); const [tour, setTour] = useState(0); const [vu] = useState(vues);
  useEffect(() => { let v = true; const L = (x) => (Array.isArray(x) ? x : []);
    atelierApi.ytNouveautes().then((x) => { if (!v) return; setN(L(x)); atelierApi.ytSuivis().then((y) => v && setS(L(y)), () => {}); atelierApi.ytEtat().then((y) => v && setE(y || {}), () => {}); }, () => v && setN([])); return () => { v = false; }; }, [tour]);
  const brancher = async () => { try { const { url } = await atelierApi.ytBrancher(); window.location.assign(url); } catch (e) { erreur(e, "Le branchement n'est pas prêt"); } };
  const ajouter = async (e) => { e.preventDefault(); if (!lien.trim()) return; try { const c = await atelierApi.ytSuivre({ lien }); toast.success(`Tu suis ${c.nom}`); setLien(""); setTour((t) => t + 1); } catch (x) { erreur(x, "Chaîne introuvable"); } };
  const oublier = async (s) => { try { await atelierApi.ytOublier(s.ch); setS((L) => L.filter((x) => x.ch !== s.ch)); } catch (x) { erreur(x, "Impossible pour l'instant"); } };
  const debrancher = async () => { if (!(await labConfirm("Débrancher ton compte YouTube ? Les chaînes que tu as suivies ici à la main restent."))) return; try { await atelierApi.ytDebrancher(); setTour((t) => t + 1); } catch (x) { erreur(x, "Impossible pour l'instant"); } };
  return (<div className="yt-acc" data-testid="yt-accueil">
    {S.length > 0 && <div className="yt-chs">{S.slice(0, 60).map((s) => <button key={s.ch} onClick={() => onChaine(s.ch, s.nom)}>{s.nom}</button>)}</div>}
    <header className="yt-tete"><h1>Nouveautés</h1><button className="yt-suivre" aria-expanded={gerer} onClick={() => setGerer(!gerer)} data-testid="yt-gerer"><IoSettingsOutline size={16} />Mes chaînes</button></header>
    {gerer && <div className="yt-gerer">
      <form onSubmit={ajouter}><input value={lien} onChange={(e) => setLien(e.target.value)} placeholder="Le lien d'une chaîne, ou @son-nom" aria-label="Chaîne à suivre" data-testid="yt-lien" /><button className="yt-suivre on" type="submit">Suivre</button></form>
      {E.branche ? <p>Tes abonnements YouTube arrivent ici tous les jours. <button onClick={debrancher}>Débrancher</button></p> : E.google ? <p><button onClick={brancher} data-testid="yt-brancher">Retrouver mes abonnements YouTube</button> La Station lit la liste de tes chaînes, rien d'autre.</p> : null}
      {S.length > 0 && <ul>{S.map((s) => <li key={s.ch}><span>{s.nom}</span>{!s.google && <button onClick={() => oublier(s)} aria-label={`Ne plus suivre ${s.nom}`}><IoClose size={16} /></button>}</li>)}</ul>}</div>}
    {!N ? <div className="nav-att"><i /></div> : N.length ? <VideosYT L={N} onVideo={onVideo} /> : <p className="yt-vide">{S.length ? "Rien de neuf chez tes chaînes." : "Suis une chaîne depuis une vidéo : ses nouveautés arriveront ici."}</p>}
    {vu.length > 0 && <><h2>Déjà regardées</h2><VideosYT L={vu.slice(0, 8)} onVideo={onVideo} /></>}
  </div>);
}

// de retour de Google : l'artiste, connectée à sa Station, valide le ticket ; puis l'accueil YouTube s'ouvre
export function retourYouTube(ouvrir) {
  const q = new URLSearchParams(window.location.search); const t = q.get("yt"); if (!t) return;
  q.delete("yt"); window.history.replaceState({}, "", window.location.pathname + (q.toString() ? "?" + q : "") + window.location.hash);
  if (t === "erreur") { toast.error("YouTube n'a pas été branché."); return; }
  atelierApi.ytFinir(t).then((r) => { toast.success(`${r.n} chaîne${r.n > 1 ? "s" : ""} retrouvée${r.n > 1 ? "s" : ""}`); try { localStorage.setItem("nx-nav-depart", "yta"); } catch (_) { /* rien */ } ouvrir(); }, (e) => erreur(e, "YouTube n'a pas été branché."));
}
