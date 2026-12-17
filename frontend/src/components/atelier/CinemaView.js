import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoPlay, IoAdd, IoClose, IoHeart, IoHeartOutline, IoCheckmark, IoBookmarkOutline, IoBookmark, IoCreateOutline, IoChevronBack, IoChevronForward, IoSearch, IoStar, IoStarOutline, IoDocumentTextOutline, IoImagesOutline, IoTrashOutline, IoCubeOutline } from "react-icons/io5";
import { imgSrc } from "@/lib/atelier";
import { useApp } from "@/context/AppContext";
import { playLaunch, getLaunchSound, useLaunchSync } from "@/lib/launchSound";
import { launchDuration } from "@/components/nexus/launchTiming";
import Box3D from "@/components/nexus/Box3D";
import "@/components/nexus/launch.css";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { addShortcut } from "@/components/atelier/Shortcuts";
import { vidOf } from "@/components/atelier/Cinema";
import { VhsEdit, VhsNotes, noteOf, vhsBox, vhsCover } from "@/components/atelier/VhsShelf";
import { useSpineFont, CoverDialog } from "@/components/atelier/AlexCore";
import "@/components/atelier/cinemaPage.css";
import CinemaWatchlist from "@/components/atelier/CinemaWatchlist";
import Hall from "@/components/atelier/Hall";
import CinemaScene from "@/components/atelier/CinemaScene";

// ============ Le Cinéma : films et séries de l'Atelier, en affiches ============
// Les mêmes cassettes que la Vidéothèque (records « vhs »), avec ce qu'un vrai cinéma ajoute :
// une affiche à la une, des rangées (reprendre, à voir, coups de cœur, films, séries), une fiche par œuvre
// (résumé, réalisation, ma note, vu / à voir, épisodes), mes notes d'inspiration, la recherche.

const yt = (u, q = "hqdefault") => { const v = vidOf(u || ""); return v ? `https://i.ytimg.com/vi/${v}/${q}.jpg` : ""; };
const firstUrl = (r) => r.url || r.eps?.[0]?.url || r.playlist || "";
const posterOf = (r) => (r.poster ? imgSrc(r.poster) : r.cover ? imgSrc(r.cover) : yt(firstUrl(r)));
const backOf = (r) => yt(firstUrl(r), "maxresdefault") || posterOf(r);
const num = (k) => { try { return +localStorage.getItem(k) || 0; } catch (_) { return 0; } };
// où on en est : le film, ou l'épisode commencé le plus avancé de la série
const progOf = (r) => {
  const urls = r.kind === "serie" ? (r.eps || []).map((e) => e.url) : [r.url];
  let best = null;
  urls.forEach((u, i) => { if (!u) return; const p = num("nx-pos:" + u); const d = num("nx-dur:" + u); if (p > 5 && (!best || p / (d || 1) > best.f)) best = { i, p, d, f: d ? p / d : 0.05 }; });
  return best;
};
// la jaquette de la cassette : son image, sinon l'affiche, sinon la vignette du lien
const tapeCov = (r) => (r.cover ? imgSrc(r.cover) : r.poster ? imgSrc(r.poster) : vhsCover(r));
const fmtT = (s) => { s = Math.floor(s); const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); return h ? `${h} h ${String(m).padStart(2, "0")}` : `${m} min`; };

export default function CinemaView({ at, launch, links = [], sub, rec }) {
  const { uiVolume = 0.6, muted } = useApp();
  useSpineFont("Limelight"); useSpineFont("Oswald"); useSpineFont("Bebas Neue");
  const all = useMemo(() => (at.records || []).filter((r) => r.rk === "vhs").sort((a, b) => (a.order ?? 0) - (b.order ?? 0)), [at.records]);
  const [tab, setTab] = useState(sub === "liste" ? "watchlist" : sub || "accueil");
  const tabsRef = useRef(null); // le bloc plein qui glisse d'un onglet à l'autre
  useEffect(() => { if (sub) setTab(sub === "liste" ? "watchlist" : sub); }, [sub]);
  const [q, setQ] = useState("");
  const [fiche, setFiche] = useState(null); const [edit, setEdit] = useState(null); const [note, setNote] = useState(null);
  const live = (r) => (r ? all.find((x) => x.id === r.id) || r : r);
  // Ouvert depuis une note du Nexus Drive : on affiche directement la fiche du film
  useEffect(() => { if (!rec) return; const r = all.find((x) => x.id === rec); if (r) setFiche(r); }, [rec]); // eslint-disable-line react-hooks/exhaustive-deps
  const patch = async (r, p, msg) => { try { await at.saveRecord("vhs", { ...r, ...p }); if (msg) toast.success(msg); } catch (_) { toast.error("Pas enregistré"); } };

  useLaunchSync();
  const [going, setGoing] = useState(null); // { r, k } : la cassette qui glisse dans le magnétoscope
  const play = (r, k) => {
    if (!firstUrl(r)) { toast.info("Ajoute d'abord le lien du film."); setEdit(r); return; }
    playLaunch(muted ? 0 : uiVolume, getLaunchSound("vhs"));
    if (r.status !== "vu" && r.status !== "encours") patch(r, { status: "encours" });
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return start(r, k);
    setGoing({ r, k });
  };
  useEffect(() => { if (!going) return; const t = setTimeout(() => start(going.r, going.k), launchDuration()); return () => clearTimeout(t); }, [going]); // eslint-disable-line react-hooks/exhaustive-deps
  const start = (r, k) => {
    setGoing(null);
    const pr = progOf(r); const i = k ?? (r.kind === "serie" ? pr?.i || 0 : 0);
    if (r.kind === "serie" && r.playlist && !r.eps?.length) launch({ title: r.title, url: r.playlist });
    else if (r.kind === "serie") launch({ title: r.eps[i]?.title || r.title, url: r.eps[i].url, queue: r.eps.map((e) => ({ title: e.title, url: e.url })), qi: i });
    else launch({ title: r.title, url: r.url });
  };

  // la barre d'onglets se cache quand on descend, revient quand on remonte
  const root = useRef(null); const [hid, setHid] = useState(false);
  useEffect(() => {
    let last = null;
    const h = (e) => { const t = e.target === document ? document.scrollingElement : e.target; if (!t?.contains?.(root.current)) return; const y = t.scrollTop; if (last == null) { last = y; return; } if (Math.abs(y - last) < 8) return; setHid(y > last && y > 160); last = y; };
    window.addEventListener("scroll", h, true); return () => window.removeEventListener("scroll", h, true);
  }, []);
  useEffect(() => { const T = tabsRef.current; if (!T) return; const b = T.querySelector("button.on"); if (!b) return;
    T.style.setProperty("--ix", b.offsetLeft - 4 + "px"); T.style.setProperty("--iw", b.offsetWidth + "px");
    if (!T.classList.contains("pret")) { T.classList.add("pret"); requestAnimationFrame(() => T.classList.add("glisse")); } }, [tab]);
  const match = (r) => !q || `${r.title} ${r.director || ""}`.toLowerCase().includes(q.toLowerCase());
  const list = all.filter(match);
  const films = list.filter((r) => r.kind !== "serie"); const series = list.filter((r) => r.kind === "serie");
  const resume = list.map((r) => ({ r, p: progOf(r) })).filter((x) => x.p && x.r.status !== "vu").sort((a, b) => b.p.f - a.p.f).map((x) => x.r);
  const watch = list.filter((r) => r.watch);
  const favs = list.filter((r) => r.fav);
  const notes = all.map((r) => ({ r, n: noteOf(at, r.id) })).filter((x) => x.n);
  const hero = resume[0] || favs[0] || list[0];

  const menuFor = (r) => () => ({ title: r.title, entries: [
    { label: progOf(r) ? "Reprendre" : "Regarder", icon: <IoPlay size={14} />, onClick: () => play(r) },
    { label: "Voir la fiche", onClick: () => setFiche(r) },
    { label: r.watch ? "Retirer de « À voir »" : "Ajouter à « À voir »", onClick: () => patch(r, { watch: !r.watch }) },
    { label: r.status === "vu" ? "Marquer non vu" : "Marquer comme vu", onClick: () => patch(r, { status: r.status === "vu" ? "" : "vu" }) },
    { label: r.fav ? "Retirer des coups de cœur" : "Coup de cœur", onClick: () => patch(r, { fav: !r.fav }) },
    { label: noteOf(at, r.id) ? "Mes notes d'inspiration…" : "Écrire ce qui m'inspire…", onClick: () => setNote(r) },
    "-",
    { label: "Modifier (affiche, résumé, liens…)", onClick: () => setEdit(r) },
  ] });

  const P = (r, wide) => (wide ? <Poster key={r.id} r={r} wide hasNote={!!noteOf(at, r.id)} onOpen={() => setFiche(r)} menu={menuFor(r)} /> : <Tape key={r.id} r={r} hasNote={!!noteOf(at, r.id)} onOpen={() => setFiche(r)} menu={menuFor(r)} />);
  const Grid = ({ items, empty }) => items.length ? <div className="cn-grid">{items.map((r) => P(r))}</div> : <p className="cn-empty">{empty}</p>;

  return (
    <div className="cn" ref={root} data-testid="cinema-page">
      {hero && tab === "accueil" && !q && (
        <section className="cn-hero" style={{ "--bk": `url(${backOf(hero)})` }} data-testid="cinema-hero">
          <span className="cn-hero-bk" /><span className="cn-hero-grain" />
          <div className="cn-hero-in">
            <p className="mono cn-eye">{progOf(hero) ? "REPRENDRE LA SÉANCE" : hero.fav ? "COUP DE CŒUR" : "À L'AFFICHE"}</p>
            <h1>{hero.title}</h1>
            <p className="cn-meta mono">{[hero.kind === "serie" ? `Série · ${hero.eps?.length || "playlist"}${hero.eps?.length ? " ép." : ""}` : "Film", hero.year, hero.director && `de ${hero.director}`].filter(Boolean).join(" · ")}</p>
            {hero.synopsis && <p className="cn-syn">{hero.synopsis}</p>}
            <div className="cn-acts">
              <button type="button" className="cn-btn main" onClick={() => play(hero)} data-testid="cinema-hero-play"><IoPlay size={18} /> {progOf(hero) ? "Reprendre" : "Regarder"}</button>
              <button type="button" className="cn-btn" onClick={() => setFiche(hero)}>La fiche</button>
              <button type="button" className="cn-btn ic" onClick={() => patch(hero, { watch: !hero.watch }, hero.watch ? "Retiré de « À voir »" : "Ajouté à « À voir »")} title="À voir">{hero.watch ? <IoBookmark /> : <IoBookmarkOutline />}</button>
            </div>
          </div>
        </section>
      )}
      <nav className={"cn-bar" + (hid ? " hid" : "")}>
        <div className="cn-tabs" role="tablist" ref={tabsRef}>{[["accueil", "À l'affiche"], ["films", "Films"], ["series", "Séries"], ["watchlist", "Watchlist"], ["notes", "Mes notes"]].map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)} {...pressMenu(() => ({ title: `Cinéma › ${l}`, entries: [{ label: "Ajouter aux raccourcis", onClick: () => addShortcut(at, k === "accueil" ? { t: "view", v: "cinema" } : { t: "view", v: "cinema", sub: k, label: `Cinéma › ${l}` }) }] }))} data-testid={`cinema-tab-${k}`}>{l}{k === "notes" && notes.length ? <i>{notes.length}</i> : null}</button>)}</div>
        {tab === "watchlist" ? <span className="cn-sp" /> : <><label className="cn-search"><IoSearch /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Un titre, un réalisateur…" data-testid="cinema-search" /></label>
        <button type="button" className="cn-btn main sm" onClick={() => setEdit({ kind: "film", title: "", url: "", eps: [] })} data-testid="cinema-add"><IoAdd size={16} /> Ajouter</button></>}
      </nav>

      {!all.length && tab !== "watchlist" ? (
        <div className="cn-void"><b>La salle est vide</b><p>Ajoute un film ou une série : un lien YouTube, une playlist, ou un fichier vidéo. Une affiche, un résumé, et la séance peut commencer.</p><button type="button" className="cn-btn main" onClick={() => setEdit({ kind: "film", title: "", url: "", eps: [] })}><IoAdd /> Premier film</button></div>
      ) : tab === "accueil" && !q ? (<>
        <Hall at={at} ctx="cin" gen={all.map(posterOf)} />
        <CinemaScene list={[...resume, ...favs.filter((r) => !resume.includes(r)), ...list.filter((r) => !resume.includes(r) && !favs.includes(r))].slice(0, 14)} Tape={(r) => P(r)} onPlay={play} onOpen={setFiche} pause={!!fiche || !!edit} />
        <Row t="Reprendre" kj="続" items={resume} wide id="cinema-row-resume" P={P} />
        <Row t="À voir" kj="待" items={watch} id="cinema-row-watch" P={P} />
        <Row t="Coups de cœur" kj="愛" items={favs} id="cinema-row-fav" P={P} />
        <Row t="Films" kj="映" items={films} id="cinema-row-films" P={P} />
        <Row t="Séries" kj="連" items={series} id="cinema-row-series" P={P} />
      </>) : tab === "watchlist" ? (
        <CinemaWatchlist at={at} salle={watch} Tape={(r) => P(r)} />
      ) : tab === "notes" ? (
        notes.length ? <div className="cn-notes">{notes.map(({ r, n }) => (
          <button type="button" key={r.id} className="cn-note" onClick={() => setNote(r)} data-testid={`cinema-note-${r.id}`}>
            <span className="cn-note-p" style={{ backgroundImage: `url(${posterOf(r)})` }} />
            <span className="cn-note-t"><small className="mono">{r.kind === "serie" ? "SÉRIE" : "FILM"}{r.year ? ` · ${r.year}` : ""}</small><b>{r.title}</b><p>{String(n.content || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220)}</p></span>
          </button>))}</div> : <p className="cn-empty">Tes notes d'inspiration apparaîtront ici : ouvre une fiche, puis « Ce qui m'inspire ». Elles sont aussi rangées dans le Nexus Drive.</p>
      ) : (
        <Grid items={tab === "films" ? films : tab === "series" ? series : list} empty="Rien ne correspond." />
      )}

      {fiche && <Fiche r={live(fiche)} at={at} onClose={() => setFiche(null)} onPlay={play} onEdit={(r) => { setFiche(null); setEdit(r); }} onNote={(r) => setNote(r)} patch={patch} />}
      {edit && createPortal(<div className="cn-portal"><VhsEdit at={at} r={edit} links={links} onClose={() => setEdit(null)} /></div>, document.querySelector(".at-root") || document.body)}
      {note && <VhsNotes at={at} r={note} onClose={() => setNote(null)} />}
      {going && createPortal(
        <div className="nx-launchfx f-vhs vh-go" onClick={() => start(going.r, going.k)} role="status" aria-label={`Lecture de ${going.r.title}`} data-testid="cinema-launch">
          <i className="nx-lf-glow" aria-hidden="true" />
          <div className="nx-lf-obj"><Box3D b={vhsBox(going.r)} cover={tapeCov(going.r)} open /></div>
          <p className="nx-lf-t"><span className="mono">▶ PLAY</span>{going.r.title}</p>
          <small className="mono nx-lf-skip">TOUCHE OU CLIC POUR PASSER</small>
        </div>, document.body
      )}
    </div>
  );
}

function Tape({ r, hasNote, onOpen, menu }) { const pr = progOf(r); return (
  <button type="button" className="cn-tape" onClick={onOpen} {...pressMenu(menu)} data-testid={`cinema-post-${r.id}`} title={r.title}>
    <span className="cn-tape-box"><Box3D b={vhsBox(r)} cover={tapeCov(r)} />
      {r.fav && <span className="cn-badge fav"><IoHeart size={11} /></span>}
      {r.status === "vu" && <span className="cn-badge vu"><IoCheckmark size={12} /></span>}
      {hasNote && <span className="cn-badge nt"><IoDocumentTextOutline size={11} /></span>}
    </span>
    {pr && <span className="cn-prog"><i style={{ width: Math.max(4, Math.min(100, pr.f * 100)) + "%" }} /></span>}
    <b>{r.title}</b><small className="mono">{r.kind === "serie" ? `SÉRIE${r.eps?.length ? ` · ${r.eps.length} ÉP.` : ""}` : `FILM${r.year ? ` · ${r.year}` : ""}`}</small>
  </button>); }
function Poster({ r, wide = false, hasNote, onOpen, menu }) { const pr = progOf(r); const P = posterOf(r); return (
  <button type="button" className={"cn-post" + (wide ? " wide" : "") + (r.poster ? " real" : "")} onClick={onOpen} {...pressMenu(menu)} data-testid={`cinema-post-${r.id}`} title={r.title}>
    <span className="cn-post-img" style={P ? { backgroundImage: `url(${wide ? backOf(r) : P})` } : undefined} />
    {!r.poster && !wide && <span className="cn-post-art"><small>{r.kind === "serie" ? "UNE SÉRIE" : "UN FILM"}{r.director ? ` DE ${r.director.toUpperCase()}` : ""}</small><b>{r.title}</b><span className="cn-bill" aria-hidden="true"><i /><i /><i /></span>{r.year && <em>{r.year}</em>}</span>}
    <i className="cn-paper" aria-hidden="true" />
    {r.fav && <span className="cn-badge fav"><IoHeart size={11} /></span>}
    {r.status === "vu" && <span className="cn-badge vu"><IoCheckmark size={12} /></span>}
    {hasNote && <span className="cn-badge nt"><IoDocumentTextOutline size={11} /></span>}
    {pr && <span className="cn-prog"><i style={{ width: Math.max(4, Math.min(100, pr.f * 100)) + "%" }} /></span>}
    {wide && <span className="cn-wide-t"><b>{r.title}</b><small>{pr ? (r.kind === "serie" ? `Épisode ${pr.i + 1} · ` : "") + (pr.d ? `${fmtT(Math.max(0, pr.d - pr.p))} restantes` : "En cours") : ""}</small></span>}
  </button>); }

function Row({ t, kj, items, wide = false, id, P }) { const ref = useRef(null); if (!items.length) return null; const sc = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" }); return (
  <section className="cn-row" data-testid={id}>
    <header><h3>{t}<span className="cn-kj">{kj}</span></h3><small className="mono">{items.length}</small><span className="cn-row-nav"><button type="button" onClick={() => sc(-1)} aria-label="Précédent"><IoChevronBack /></button><button type="button" onClick={() => sc(1)} aria-label="Suivant"><IoChevronForward /></button></span></header>
    <div className={"cn-strip" + (wide ? " wide" : "")} ref={ref}>{items.map((r) => P(r, wide))}</div>
  </section>); }

function Fiche({ r, at, onClose, onPlay, onEdit, onNote, patch }) {
  const pr = progOf(r); const n = noteOf(at, r.id);
  const txt = String(n?.content || "").replace(/<\/p>\s*<p>/g, "\n\n").replace(/<[^>]+>/g, "").trim();
  return createPortal(
    <div className="cn-fiche-wrap" onClick={onClose} data-testid="cinema-fiche">
      <article className="cn-fiche" onClick={(e) => e.stopPropagation()} style={{ "--bk": `url(${backOf(r)})` }}>
        <span className="cn-fiche-bk" />
        <button type="button" className="cn-x" onClick={onClose} aria-label="Fermer"><IoClose size={20} /></button>
        <div className="cn-fiche-in">
          <button type="button" className="cn-fiche-vhs" onClick={() => window.dispatchEvent(new CustomEvent("nx-objet", { detail: { b: vhsBox(r), cover: tapeCov(r) } }))} title="Voir la cassette en 3D" data-testid="cinema-fiche-vhs"><Box3D b={vhsBox(r)} cover={tapeCov(r)} /><i className="cn-fiche-floor" aria-hidden="true" /></button>
          <div className="cn-fiche-tx">
            <p className="mono cn-eye">{r.kind === "serie" ? "SÉRIE" : "FILM"}{r.year ? ` · ${r.year}` : ""}{r.director ? ` · ${r.director.toUpperCase()}` : ""}</p>
            <h2>{r.title}</h2>
            {r.synopsis ? <p className="cn-syn">{r.synopsis}</p> : <p className="cn-syn dim">Pas encore de résumé — « Modifier » pour en écrire un, avec l'affiche, l'année et la réalisation.</p>}
            <div className="cn-acts">
              <button type="button" className="cn-btn main" onClick={() => { onClose(); onPlay(r); }} data-testid="cinema-fiche-play"><IoPlay size={18} /> {pr ? `Reprendre${r.kind === "serie" ? ` l'épisode ${pr.i + 1}` : ""}` : "Regarder"}</button>
              <button type="button" className={"cn-btn ic" + (r.watch ? " on" : "")} onClick={() => patch(r, { watch: !r.watch })} title="À voir" data-testid="cinema-fiche-watch">{r.watch ? <IoBookmark /> : <IoBookmarkOutline />}</button>
              <button type="button" className={"cn-btn ic" + (r.status === "vu" ? " on" : "")} onClick={() => patch(r, { status: r.status === "vu" ? "" : "vu" })} title="Vu"><IoCheckmark /></button>
              <button type="button" className={"cn-btn ic" + (r.fav ? " on" : "")} onClick={() => patch(r, { fav: !r.fav })} title="Coup de cœur" data-testid="cinema-fiche-fav">{r.fav ? <IoHeart /> : <IoHeartOutline />}</button>
              <button type="button" className="cn-btn ic" onClick={() => onEdit(r)} title="Modifier"><IoCreateOutline /></button>
            </div>
            {r.kind === "serie" && r.eps?.length > 0 && (
              <><p className="mono cn-eps-k">LES ÉPISODES · CHOISIS CELUI QUE TU VEUX</p><ol className="cn-eps" data-testid="cinema-fiche-eps">{r.eps.map((e, i) => { const p = num("nx-pos:" + e.url); const d = num("nx-dur:" + e.url); return (
                <li key={i}><button type="button" onClick={() => { onClose(); onPlay(r, i); }}>
                  <span className="cn-ep-th" style={{ backgroundImage: `url(${yt(e.url)})` }}>{p > 5 && <i style={{ width: Math.min(100, (p / (d || p * 4)) * 100) + "%" }} />}</span>
                  <span className="cn-ep-tx"><small className="mono">ÉPISODE {i + 1}</small><b>{e.title || `Épisode ${i + 1}`}</b></span>
                  <IoPlay />
                </button></li>); })}</ol></>
            )}
            <div className="cn-stars" aria-label="Ma note">{[1, 2, 3, 4, 5].map((k) => <button key={k} type="button" onClick={() => patch(r, { rating: r.rating === k ? 0 : k })} aria-label={`${k} sur 5`} data-testid={`cinema-star-${k}`}>{(r.rating || 0) >= k ? <IoStar /> : <IoStarOutline />}</button>)}<small className="mono">MA NOTE</small></div>
            <div className="cn-fnote">
              <p className="mono">CE QUI M'INSPIRE</p>
              {txt ? <p className="cn-fnote-t">{txt.slice(0, 600)}{txt.length > 600 ? "…" : ""}</p> : <p className="cn-fnote-t dim">Une scène, une façon de raconter, une surprise…</p>}
              <button type="button" className="cn-btn sm" onClick={() => onNote(r)} data-testid="cinema-fiche-note">{txt ? "Reprendre mes notes" : "Écrire ce qui m'inspire"}</button>
            </div>
          </div>
        </div>
        <Gallery r={r} patch={patch} />
      </article>
    </div>, document.querySelector(".at-root") || document.body);
}

// La galerie d'affiches de la fiche : des images trouvées (SteamGridDB, Wikipédia, Pinterest, Google Images…) ou envoyées,
// tirées sur papier et encadrées. Clic : en grand. Clic droit : la mettre sur la cassette, la retirer.
function Gallery({ r, patch }) {
  const g = r.gallery || []; const [pick, setPick] = useState(false); const [big, setBig] = useState(null);
  const add = (urls) => { const n = [...g, ...urls.filter((u) => u && !g.includes(u))]; patch(r, { gallery: n }, urls.length > 1 ? `${urls.length} affiches ajoutées` : "Affiche ajoutée"); setPick(false); };
  const menu = (u) => () => ({ title: "Affiche", entries: [
    { label: "Voir en grand", onClick: () => setBig(u) },
    { label: "Mettre sur la cassette", icon: <IoCubeOutline size={14} />, onClick: () => patch(r, { cover: u }, "La cassette porte cette affiche") },
    { label: "Mettre en affiche du Cinéma", onClick: () => patch(r, { poster: u }, "Affiche choisie") },
    "-",
    { label: "Retirer de la galerie", danger: true, icon: <IoTrashOutline size={14} />, onClick: () => patch(r, { gallery: g.filter((x) => x !== u) }) },
  ] });
  return (
    <section className="cn-gal" data-testid="cinema-gallery">
      <header><h3>Galerie d'affiches<span className="cn-kj">絵</span></h3><small className="mono">{g.length || ""}</small>
        <button type="button" className="cn-btn sm" onClick={() => setPick(true)} data-testid="cinema-gallery-add"><IoImagesOutline size={15} /> Ajouter des affiches</button></header>
      {g.length ? <div className="cn-gal-grid">{g.map((u) => (
        <button type="button" key={u} className="cn-gal-it" onClick={() => setBig(u)} {...pressMenu(menu(u))}>
          <span><img src={imgSrc(u)} alt="" loading="lazy" referrerPolicy="no-referrer" /><i className="cn-paper" aria-hidden="true" /></span>
        </button>))}</div>
        : <p className="cn-empty">Les affiches du monde entier pour ce film : cherche-les ici (SteamGridDB, Wikipédia…) ou colle celles trouvées sur Pinterest et Google Images.</p>}
      {pick && <CoverDialog b={{ title: r.title, format: "livre", room: "cinema" }} multi onSaveMany={add} onSave={(u) => (u ? add([u]) : setPick(false))} onClose={() => setPick(false)} root={document.body} />}
      {big && createPortal(<div className="cn-big" onClick={() => setBig(null)} role="dialog" aria-label="Affiche"><img src={imgSrc(big)} alt="" referrerPolicy="no-referrer" /><button type="button" className="cn-x" aria-label="Fermer"><IoClose size={20} /></button></div>, document.body)}
    </section>);
}
