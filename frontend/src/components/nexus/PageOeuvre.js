import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { addComment, getCreation, bgUrl, listComments, videoUrl } from "@/lib/api";
import { resolveVideoEmbed } from "@/lib/video";
import { retenir } from "@/lib/verrou";
import { useCouche } from "@/lib/couches";
import { useApp } from "@/context/AppContext";
import { RatingBadge, RATINGS, TOPICS } from "@/components/Classement";
import { openReport, ReportFlag } from "@/components/ReportDialog";
import { creditsOf, CreditLine } from "@/components/nexus/Credits";
import { Objet } from "@/components/nexus/Explorer";
import { FICHES, garder } from "@/lib/accueil";
import Tourne from "@/components/nexus/Tourne";
import { Tailles } from "@/components/TextSizeButton";
import { attrsCarte, lookDe, useBlocs } from "@/lib/blocs";
import "@/components/nexus/explorer.css";

// La page d'une œuvre (30 déc. 2026, Brichel) : elle monte par-dessus l'accueil, qui ne bouge pas. « Lancer » reste toujours visible.
const NOM = { chapters: ["Chapitres", "chapter"], episodes: ["Épisodes", "episode"], tracks: ["Titres", "track"] };
const jour = (d) => { const x = new Date(d); return !d || Number.isNaN(+x) ? "" : x.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); };
const Trait = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const COEUR = "M12 20.5S3.5 15.4 3.5 9.3A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.500 2.900C20.500 15.400 12 20.500 12 20.500Z", SIGNET = "M6 3.500h12v17l-6-4.600-6 4.600Z", CROIX = "M5 5l14 14M19 5 5 19";

// Un type de fiche en petit, avec l'œuvre ; sert ici et dans Composer
export const FicheMini = ({ k, x, cover }) => { const im = x?.it?.has_bg ? bgUrl(x.it.id, x.it.updated_at) : x?.large || cover || ""; return <span className={"cpo-fi f-" + k + (k === "vitrine" ? " f-objet" : "")}>{["origine", "affiche", "image", "cinema"].includes(k) && <s style={{ backgroundImage: `url("${im}")` }} />}{["kanji", "origine"].includes(k) && <em lang="ja">{x?.emblem}</em>}{k !== "cinema" && <i style={{ backgroundImage: `url("${cover || ""}")` }} />}<span><b>{x?.title}</b><u /><u /></span></span>; };

function Mots({ id, list, relire }) {
  const { profile, sfx } = useApp(); const [nom, setNom] = useState(() => { try { return localStorage.getItem("sx_cname") || profile?.name || ""; } catch (_) { return profile?.name || ""; } });
  const [t, setT] = useState(""); const [envoi, setEnvoi] = useState(false); const connu = useRef(!!nom);
  const L = useMemo(() => [...list].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))), [list]);
  const envoyer = async (e) => { e.preventDefault(); if (!t.trim() || envoi) return; if (!nom.trim()) { toast.error("Écris ton nom, puis ton mot."); return; } setEnvoi(true);
    try { await addComment({ creation_id: id, name: nom.trim(), text: t.trim() }); try { localStorage.setItem("sx_cname", nom.trim()); } catch (_) { /* rien */ } sfx?.("select"); setT(""); relire(); } catch (_) { toast.error("Ton mot n'est pas parti. Réessaie."); } setEnvoi(false); };
  return (<>
    <form className="po-form" onSubmit={envoyer}>{!connu.current && <input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ton nom" aria-label="Ton nom" maxLength={60} />}
      <span><input value={t} onChange={(e) => setT(e.target.value)} placeholder="Laisse un mot à l'auteur…" aria-label="Ton mot" maxLength={2000} data-testid="po-mot" /><button type="submit" disabled={!t.trim() || envoi}>Envoyer</button></span></form>
    {L.length ? <ul className="po-mots">{L.map((c) => <li key={c.id}><b>{c.name}</b>{c.is_author && <em>Auteur</em>}<time>{jour(c.created_at)}</time><ReportFlag target={{ target_type: "comment", target_id: c.id, label: c.text }} size={14} style={{ color: "inherit" }} /><p>{c.text}</p></li>)}</ul> : <p className="po-rien">Personne n'a encore écrit. Le premier mot compte.</p>}
  </>);
}

export default function PageOeuvre({ x, vise, cover, objets: objets0, type: genreFiche = "origine", plein = false, progresDe, onFermer, onLancer }) {
  const enVolume = ["objet", "vitrine"].includes(genreFiche), objets = objets0 || enVolume; const look0 = useBlocs(), look = useMemo(() => lookDe(look0, objets), [look0, objets]);
  const { sfx, isAdmin, isFavorite, toggleFavorite, isWished, toggleWish, stopAmbient } = useApp(); const it = x.it;
  const [pret, setPret] = useState(false); useEffect(() => { const t = setTimeout(() => setPret(true), 900); return () => clearTimeout(t); }, []); // les autres onglets se préparent une fois la page posée
  const [grand, setGrand] = useState(plein), [choix, setChoix] = useState(false); useEffect(() => setGrand(plein), [plein]); const [on, setOn] = useState(false), [k, setK] = useState("apropos"); const large = typeof window !== "undefined" && window.innerWidth >= 700; const pan = useRef(null), T = useRef(null), tire = useRef(null), sort = useRef(0);
  const { data: full } = useQuery({ queryKey: ["creation-page", it.id, it.updated_at], queryFn: () => getCreation(it.id), staleTime: 60000 });
  const { data: mots = [], refetch } = useQuery({ queryKey: ["comments", it.id], queryFn: () => listComments(it.id) });
  const w = full || it, progres = progresDe?.(w), type = NOM[w.launch_type] ? w.launch_type : "", unites = (type && w[type]) || [], nb = unites.length || (type === "chapters" ? it.chapters_count || 0 : 0);
  const lien = (w.trailer_url || "").trim(), video = lien ? resolveVideoEmbed(lien, false) : w.has_trailer ? { type: "video", src: videoUrl(it.id, "trailer", it.updated_at) } : null;
  const onglets = [["apropos", "À propos"], video && ["video", "Vidéo"], ["fiche", "Fiche"], ["mots", "Commentaires"]].filter(Boolean);
  const fermer = () => { if (sort.current) return; setOn(false); sort.current = setTimeout(onFermer, 420); };
  useCouche(true, fermer);
  useEffect(() => {
    const avant = document.activeElement, r = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true))); pan.current?.focus({ preventScroll: true });
    const rends = retenir();
    return () => { cancelAnimationFrame(r); clearTimeout(sort.current); rends(); if (avant?.isConnected) avant.focus?.({ preventScroll: true }); };
  }, []);
  useEffect(() => { const f = (e) => { if (document.querySelector(".cl-gate,.rp-wrap,.at-ctx-wrap")) return; if (e.key === "Escape") { e.preventDefault(); fermer(); } if (e.key === "Tab") { const L = [...pan.current.querySelectorAll("button:not([disabled]),input,a[href],iframe,video")].filter((e2) => e2.offsetParent && !e2.closest("[inert]")), a = L[0], z = L[L.length - 1]; if (!L.length) return; if (e.shiftKey && (document.activeElement === a || document.activeElement === pan.current)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); });
  // le titre tient toujours en entier : un mot trop long rapetisse au lieu d'être coupé
  useLayoutEffect(() => { const e = T.current; if (!e) return undefined; const f = () => { e.style.fontSize = ""; let s = parseFloat(getComputedStyle(e).fontSize); for (let n = 0; n < 24 && s > 18 && (e.scrollWidth > e.clientWidth + 1 || e.offsetHeight > s * 3.4); n++) { s *= 0.94; e.style.fontSize = s + "px"; } }; f(); document.fonts?.ready.then(f); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, [x.title]);
  // tirer la page vers le bas la referme
  const pose = (e) => { tire.current = e.target.closest(".po-pan,.po-tour") ? null : { y: e.touches[0].clientY, d: 0 }; };
  const glisse = (e) => { const t = tire.current; if (!t) return; t.d = Math.max(0, e.touches[0].clientY - t.y); pan.current.style.transition = "none"; pan.current.style.transform = `translate3d(0,${t.d}px,0)`; };
  const lache = () => { const t = tire.current; if (!t) return; tire.current = null; pan.current.style.transition = ""; pan.current.style.transform = ""; if (t.d > 100) fermer(); };
  const lancer = (u, neuf) => { sfx?.("select"); setOn(false); onFermer(); setTimeout(() => (u && u.unit !== "track" ? window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: it.id, unite: u } })) : onLancer(x, !!progres && !neuf)), 60); };
  const aime = isFavorite(it.id), voulu = isWished(it.id), rang = onglets.findIndex(([c]) => c === k);
  const dit = RATINGS.find((r) => r[0] === w.rating), sorti = jour(w.sorti_le);
  const P = {
    apropos: <>{x.sub && <p className="po-acc">{x.sub}</p>}{w.synopsis ? <p className="po-syn">{w.synopsis}</p> : !x.sub && <p className="po-rien">L'auteur n'a pas encore écrit de résumé.</p>}
      {unites.length > 0 && <><h3 className="po-h">{unites.length > 1 ? `${unites.length} ${NOM[type][0].toLowerCase()}` : NOM[type][0].slice(0, -1)}</h3><ol className="po-uni">{unites.map((u, i) => <li key={u.id || i}><button type="button" onClick={() => lancer({ index: i, uid: u.id || "", unit: NOM[type][1] })}><i>{i + 1}</i><b>{u.title || `${NOM[type][0].slice(0, -1)} ${i + 1}`}</b></button></li>)}</ol></>}</>,
    video: video && k === "video" && <div className="po-vid">{video.type === "video" ? <video src={video.src} controls playsInline onPlay={() => stopAmbient?.()} /> : <iframe src={video.src} title={`Bande-annonce de ${x.title}`} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />}</div>,
    fiche: <dl className="po-dl"><div className="cl">{dit && <RatingBadge r={w.rating} size={44} />}<span><dt>Classification</dt><dd>{dit ? dit[2] : "Non classée"}{(w.rating_topics || []).length > 0 && <small>{w.rating_topics.map((t) => TOPICS.find((y) => y[0] === t)?.[1]).filter(Boolean).join(", ")}</small>}</dd></span></div>
      <div><dt>Genre</dt><dd>{x.roomLabel}</dd></div>{w.univers && <div><dt>Univers</dt><dd>{w.univers}</dd></div>}{nb > 0 && <div><dt>{NOM[type][0]}</dt><dd>{nb}</dd></div>}{sorti && <div><dt>Sortie</dt><dd>{sorti}</dd></div>}
      {creditsOf(w).length > 0 && <div className="cl"><span><dt>Avec</dt><dd><CreditLine it={w} max={20} /></dd></span></div>}<div className="cl"><button type="button" className="po-sig" onClick={() => openReport({ target_type: "oeuvre", target_id: it.id, label: it.title })}>Signaler cette œuvre</button></div></dl>,
    mots: <Mots id={it.id} list={mots} relire={refetch} />,
  };
  return createPortal(
    <div className={"po" + (on ? " on" : "") + (grand ? " gr" : "") + " f-" + genreFiche + (genreFiche === "vitrine" ? " f-objet" : "")} {...attrsCarte(look)} role="dialog" aria-modal="true" aria-label={x.title} data-testid="nx-sheet">
      <div className="po-voile" onClick={fermer} />
      <div className="po-p" ref={pan} tabIndex={-1} onTouchStart={pose} onTouchMove={glisse} onTouchEnd={lache} onTouchCancel={lache}>
        {!["sobre", "kanji", "objet", "vitrine", "papier"].includes(genreFiche) && (x.large || cover) && <span className="po-fo" aria-hidden="true"><img src={it.has_bg ? bgUrl(it.id, it.updated_at) : x.paysage ? x.large : cover} alt="" className={it.has_bg || x.paysage ? "" : "deb"} draggable={false} />{genreFiche === "cinema" && !it.has_bg && !x.paysage && <img src={cover || x.large} alt="" className="net" draggable={false} />}</span>}
        {["kanji", "origine"].includes(genreFiche) && <span className="po-k" lang="ja" aria-hidden="true">{x.emblem}</span>}
        <span className="po-aa"><Tailles /></span>
        {isAdmin && <button type="button" className={"po-x po-cr" + (choix ? " on" : "")} onClick={() => { sfx?.("nav"); setChoix((v) => !v); }} aria-expanded={choix} aria-label="Changer le style des fiches" title="Changer le style des fiches" data-testid="po-style"><Trait d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19Z" /></button>}
        <button type="button" className="po-x po-ag" onClick={() => { sfx?.("nav"); setGrand((v) => !v); }} aria-label={grand ? "Réduire la fiche" : "Agrandir la fiche"} title={grand ? "Réduire" : "Plein écran"} data-testid="po-agrandir"><Trait d={grand ? "M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" : "M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6"} /></button>
        <button type="button" className="po-x" onClick={fermer} aria-label="Fermer" data-testid="po-fermer"><Trait d={CROIX} /></button>
        <div className={"po-cv" + (objets || !cover ? " obj" : "")}>{enVolume ? <Tourne seul={genreFiche === "vitrine"} titre={x.title}><Objet tour x={{ ...x, it: w }} cover={cover} w={large ? (grand ? 420 : 300) : grand ? 250 : 190} h={large ? (grand ? 520 : 400) : grand ? 300 : 216} /></Tourne> : objets || !cover ? <Objet x={x} cover={cover} w={large ? 270 : 110} h={large ? 400 : 168} /> : <img src={cover} alt="" className={it.rating === "18" && it.rating_blur ? "rate-blur-img" : ""} />}</div>
        <div className="po-t"><span className="xp-mt">{x.cote.slice(-3)} · {x.roomLabel}</span><h2 ref={T}>{x.title}</h2>
          {progres && <span className="po-av"><i><b style={{ transform: `scaleX(${progres.ratio})` }} /></i>{progres.label}</span>}
          <div className="po-ge"><button type="button" className={aime ? "on" : ""} aria-pressed={aime} onClick={() => { sfx?.("select"); toggleFavorite(it.id); }} data-testid="po-coeur"><Trait d={COEUR} />Coup de cœur</button><button type="button" className={voulu ? "on" : ""} aria-pressed={voulu} onClick={() => { sfx?.("select"); toggleWish(it.id); }} data-testid="po-liste"><Trait d={SIGNET} />Ma liste</button></div></div>
        <div className="po-c"><div className="po-on" role="tablist">{onglets.map(([c, l]) => <button type="button" role="tab" key={c} aria-selected={k === c} className={k === c ? "on" : ""} onClick={() => { sfx?.("nav"); setK(c); }} data-testid={`po-${c}`}>{l}{c === "mots" && mots.length > 0 && <i>{mots.length}</i>}</button>)}</div>
          <div className="po-pans">{onglets.map(([c], i) => <section key={c} role="tabpanel" className={"po-pan" + (k === c ? " on" : "")} style={{ "--sx": (i < rang ? -1 : 1) * 30 + "px" }} inert={k !== c}>{(k === c || pret) && P[c]}</section>)}</div></div>
        {vise && !x.up ? <div className="po-la deux"><button type="button" className="xp-bt" onClick={() => lancer({ index: (vise.index || 1) - 1, uid: vise.uid || "", unit: vise.unit })} data-testid="nx-launch-vise">{vise.unit === "track" ? "Écouter" : vise.unit === "episode" ? `Regarder l'épisode ${vise.index}` : `Lire le chapitre ${vise.index}`}</button><button type="button" className="xp-bt sec" onClick={() => lancer()} data-testid="nx-launch">{progres ? "Reprendre" : "Lancer"}</button></div>
          : <div className={"po-la" + (progres && !x.up ? " deux" : "")}>{progres && !x.up && <button type="button" className="xp-bt" onClick={() => lancer()} data-testid="nx-launch-reprendre">Reprendre</button>}<button type="button" className={"xp-bt" + (progres && !x.up ? " sec" : "")} onClick={() => lancer(null, true)} data-testid="nx-launch">{x.up ? "Découvrir" : "Lancer"}</button></div>}
        {choix && <div className="po-sty" data-testid="po-styles"><div className="po-sm">{[["page", "En panneau"], ["plein", "En plein écran"]].map(([k, l]) => <button type="button" key={k} className={(plein ? "plein" : "page") === k ? "on" : ""} onClick={() => garder({ fiche: k })} data-testid={"po-mode-" + k}>{l}</button>)}<button type="button" className="fin" onClick={() => setChoix(false)}>Terminer</button></div>
          <div className="po-sl">{FICHES.map(([k, nom]) => <button type="button" key={k} className={genreFiche === k ? "on" : ""} aria-pressed={genreFiche === k} onClick={() => { sfx?.("select"); garder({ ftype: k }); }} data-testid={"po-type-" + k}><FicheMini k={k} x={x} cover={cover} /><b>{nom}</b></button>)}</div></div>}
      </div>
    </div>, document.body);
}
