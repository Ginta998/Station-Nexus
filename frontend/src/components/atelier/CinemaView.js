import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoPlay, IoAdd, IoClose, IoHeart, IoHeartOutline, IoCheckmark, IoBookmarkOutline, IoBookmark, IoCreateOutline, IoChevronBack, IoChevronForward, IoSearch, IoStar, IoStarOutline, IoDocumentTextOutline, IoImagesOutline, IoTrashOutline, IoCubeOutline, IoHome, IoFilmOutline, IoTvOutline, IoInformationCircleOutline, IoVideocamOutline } from "react-icons/io5";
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
import { labPrompt } from "@/components/atelier/LabDialog";
import "@/components/atelier/cinemaNexus.css";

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
  useEffect(() => { if (sub) setTab(sub === "liste" ? "watchlist" : sub); }, [sub]);
  const [q, setQ] = useState("");
  const [fiche, setFiche] = useState(null); const [edit, setEdit] = useState(null); const [note, setNote] = useState(null);
  const live = (r) => (r ? all.find((x) => x.id === r.id) || r : r);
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
  // 20 déc. (Brichel) : chaque œuvre peut avoir sa bande-annonce (un lien YouTube) ; elle se regarde dans la même salle
  const bandeAnnonce = async (r) => {
    if (r.trailer) { launch({ title: `${r.title} · bande-annonce`, url: r.trailer }); return; }
    const u = await labPrompt("Le lien YouTube de la bande-annonce", ""); if (!u || !u.trim()) return;
    if (!vidOf(u.trim())) { toast.error("Ce n'est pas un lien YouTube"); return; }
    await patch(r, { trailer: u.trim() }, "Bande-annonce ajoutée");
  };

  // la capsule du haut s'efface quand on descend, revient quand on remonte
  const root = useRef(null); const [hid, setHid] = useState(false); const [defile, setDefile] = useState(false);
  useEffect(() => {
    let last = null;
    const h = (e) => { const t = e.target === document ? document.scrollingElement : e.target; if (!t?.contains?.(root.current)) return; const y = t.scrollTop; setDefile(y > 6); if (last == null) { last = y; return; } if (Math.abs(y - last) < 8) return; setHid(y > last && y > 160); last = y; };
    window.addEventListener("scroll", h, true); return () => window.removeEventListener("scroll", h, true);
  }, []);
  const enHaut = () => { let h = root.current?.parentElement; while (h && h !== document.body) { const o = getComputedStyle(h).overflowY; if (o === "auto" || o === "scroll") { h.scrollTo({ top: 0 }); return; } h = h.parentElement; } window.scrollTo({ top: 0 }); };
  const ouvrir = (r) => { setFiche(r); enHaut(); };
  const allerTab = (k) => { setTab(k); setFiche(null); setQ(""); enHaut(); };
  const match = (r) => !q || `${r.title} ${r.director || ""} ${r.year || ""}`.toLowerCase().includes(q.toLowerCase());
  const list = all.filter(match);
  const films = list.filter((r) => r.kind !== "serie"); const series = list.filter((r) => r.kind === "serie");
  const resume = list.map((r) => ({ r, p: progOf(r) })).filter((x) => x.p && x.r.status !== "vu").sort((a, b) => b.p.f - a.p.f).map((x) => x.r);
  const watch = list.filter((r) => r.watch);
  const favs = list.filter((r) => r.fav);
  const notes = all.map((r) => ({ r, n: noteOf(at, r.id) })).filter((x) => x.n);
  const une = [...new Set([resume[0], ...favs, ...list].filter(Boolean))].slice(0, 6);

  const menuFor = (r) => () => ({ title: r.title, entries: [
    { label: progOf(r) ? "Reprendre" : "Regarder", icon: <IoPlay size={14} />, onClick: () => play(r) },
    { label: "Voir la fiche", onClick: () => ouvrir(r) },
    { label: r.trailer ? "Voir la bande-annonce" : "Ajouter une bande-annonce", onClick: () => bandeAnnonce(r) },
    { label: r.watch ? "Retirer de « À voir »" : "Ajouter à « À voir »", onClick: () => patch(r, { watch: !r.watch }) },
    { label: r.status === "vu" ? "Marquer non vu" : "Marquer comme vu", onClick: () => patch(r, { status: r.status === "vu" ? "" : "vu" }) },
    { label: r.fav ? "Retirer des coups de cœur" : "Coup de cœur", onClick: () => patch(r, { fav: !r.fav }) },
    { label: noteOf(at, r.id) ? "Mes notes d'inspiration…" : "Écrire ce qui m'inspire…", onClick: () => setNote(r) },
    "-",
    { label: "Modifier (affiche, résumé, liens, bande-annonce…)", onClick: () => setEdit(r) },
  ] });

  const P = (r, wide) => (wide ? <Poster key={r.id} r={r} wide hasNote={!!noteOf(at, r.id)} onOpen={() => play(r)} menu={menuFor(r)} /> : <Tape key={r.id} r={r} hasNote={!!noteOf(at, r.id)} onOpen={() => ouvrir(r)} onPlay={() => play(r)} menu={menuFor(r)} />);
  const Grid = ({ items, empty }) => items.length ? <div className="cn-grid">{items.map((r) => P(r))}</div> : <p className="cn-empty">{empty}</p>;
  const ONG = [["accueil", "Accueil", IoHome], ["films", "Films", IoFilmOutline], ["series", "Séries", IoTvOutline], ["watchlist", "Watchlist", IoBookmarkOutline], ["notes", "Mes notes", IoDocumentTextOutline]];
  const f = fiche && live(fiche);

  return (
    <div className={"cn cnx" + (defile ? " defile" : "")} ref={root} data-testid="cinema-page">
      {/* 20 déc. : le Cinéma validé par Brichel sur l'artefact « Cinéma Nexus » : une capsule en haut, une une plein cadre, des rangées de cassettes VHS, une vraie fiche */}
      <nav className={"cnx-top" + (hid ? " hid" : "")} aria-label="Le Cinéma">
        <span className="cnx-ong" role="tablist">{ONG.map(([k, l, Ic]) => <button key={k} role="tab" aria-selected={tab === k && !f} className={tab === k ? "on" : ""} onClick={() => allerTab(k)} data-testid={`cinema-tab-${k}`}><Ic /><span>{l}</span></button>)}</span>
        <label className="cnx-cherche"><IoSearch /><input value={q} onChange={(e) => { setQ(e.target.value); if (e.target.value && fiche) setFiche(null); }} placeholder="Un film, une série, un réalisateur…" data-testid="cinema-search" />{q && <button type="button" onClick={() => setQ("")} aria-label="Effacer"><IoClose /></button>}</label>
        <button type="button" className="cnx-btn prim" onClick={() => setEdit({ kind: "film", title: "", url: "", eps: [] })} data-testid="cinema-add"><IoAdd /><span>Ajouter</span></button>
      </nav>

      {f ? <FichePage r={f} at={at} all={all} de={ONG.find(([k]) => k === tab)?.[1] || "Retour"} onBack={() => { setFiche(null); enHaut(); }} onPlay={play} onTrailer={bandeAnnonce} onEdit={(r) => setEdit(r)} onNote={(r) => setNote(r)} patch={patch} P={P} />
      : !all.length && tab !== "watchlist" ? (
        <div className="cn-void"><b>La salle est vide</b><p>Ajoute un film ou une série : un lien YouTube, une playlist, ou un fichier vidéo. Une affiche, un résumé, et la séance peut commencer.</p><button type="button" className="cnx-btn prim" onClick={() => setEdit({ kind: "film", title: "", url: "", eps: [] })}><IoAdd /> Ajouter un film</button></div>
      ) : q ? (<><div className="cnx-tete"><h1>« {q} »</h1><p>{list.length} résultat{list.length > 1 ? "s" : ""} dans ton cinéma.</p></div><Grid items={list} empty="Rien ne correspond : « Ajouter » pour ranger une nouvelle cassette." /></>
      ) : tab === "accueil" ? (<>
        {une.length > 0 ? <Une at={at} items={une} gen={all.map(posterOf)} onPlay={play} onOpen={ouvrir} onTrailer={bandeAnnonce} onWatch={(r) => patch(r, { watch: !r.watch }, r.watch ? "Retiré de « À voir »" : "Ajouté à « À voir »")} pause={!!edit || !!going} /> : <Hall at={at} ctx="cin" gen={all.map(posterOf)} />}
        <Row t="Reprendre" kj="続" items={resume} wide id="cinema-row-resume" P={P} />
        <CinemaScene list={[...resume, ...favs.filter((r) => !resume.includes(r)), ...list.filter((r) => !resume.includes(r) && !favs.includes(r))].slice(0, 14)} Tape={(r) => P(r)} onPlay={play} onOpen={ouvrir} pause={!!fiche || !!edit} />
        <Row t="À voir" kj="待" items={watch} id="cinema-row-watch" P={P} voir={["Watchlist", () => allerTab("watchlist")]} />
        <Row t="Tes films" kj="映" items={films} id="cinema-row-films" P={P} voir={["Tout voir", () => allerTab("films")]} />
        <Row t="Tes séries" kj="連" items={series} id="cinema-row-series" P={P} voir={["Tout voir", () => allerTab("series")]} />
        <Row t="Coups de cœur" kj="愛" items={favs} id="cinema-row-fav" P={P} />
      </>) : tab === "watchlist" ? (
        <><div className="cnx-tete"><h1>Watchlist</h1><p>Ce que tu veux voir, rangé en listes.</p></div><CinemaWatchlist at={at} salle={watch} Tape={(r) => P(r)} /></>
      ) : tab === "notes" ? (
        <><div className="cnx-tete"><h1>Mes notes</h1><p>Ce qui t'inspire, film par film. Aussi rangé dans le Nexus Drive.</p></div>
        {notes.length ? <div className="cn-notes">{notes.map(({ r, n }) => (
          <button type="button" key={r.id} className="cn-note" onClick={() => setNote(r)} data-testid={`cinema-note-${r.id}`}>
            <span className="cn-note-p" style={{ backgroundImage: `url(${posterOf(r)})` }} />
            <span className="cn-note-t"><small className="mono">{r.kind === "serie" ? "SÉRIE" : "FILM"}{r.year ? ` · ${r.year}` : ""}</small><b>{r.title}</b>{r.rating ? <span className="cnx-et">{"★".repeat(r.rating)}<i>{"★".repeat(5 - r.rating)}</i></span> : null}<p>{String(n.content || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220)}</p></span>
          </button>))}</div> : <p className="cn-empty">Tes notes d'inspiration apparaîtront ici : ouvre une fiche, puis « Ce qui m'inspire ».</p>}</>
      ) : (
        <><div className="cnx-tete"><h1>{tab === "films" ? "Films" : "Séries"}</h1><p>{(tab === "films" ? films : series).length} sur tes étagères. La cassette ouvre la fiche, ▶ lance la lecture.</p></div><Grid items={tab === "films" ? films : series} empty="Rien ici pour l'instant." /></>
      )}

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

// la une et les bandes-annonces ne font qu'un (20 déc., Brichel) : à gauche l'œuvre (titre, résumé, boutons), à droite l'écran.
// L'écran passe la bande-annonce de l'œuvre (en sourdine, en boucle, visible, rien par-dessus) ; sans bande-annonce, il montre
// « Sur l'écran » (ta playlist de bandes-annonces ou tes images, réglables d'un clic droit, comme avant).
function Une({ at, items, gen, onPlay, onOpen, onWatch, onTrailer, pause }) {
  const [i, setI] = useState(0); const n = items.length; const r = items[Math.min(i, n - 1)];
  const v = r && !window.__NX_PREVIEW ? vidOf(r.trailer || "") : "";
  useEffect(() => { if (pause || n < 2) return undefined; const t = setTimeout(() => setI((x) => (x + 1) % n), v ? 45000 : 9000); return () => clearTimeout(t); }, [pause, n, i, v]);
  if (!r) return null; const pr = progOf(r);
  return (
    <section className="cnx-une" data-testid="cinema-hero">
      <div className="cnx-une-fonds">{items.map((x, k) => <span key={x.id} className={k === i ? "on" : ""} style={{ backgroundImage: `url(${backOf(x)})` }} />)}</div>
      <div className="cnx-une-tx" key={r.id}>
        <p className="mono cn-eye">{pr ? "REPRENDRE LA SÉANCE" : r.fav ? "COUP DE CŒUR" : r.kind === "serie" ? "SÉRIE À L'AFFICHE" : "À L'AFFICHE"}</p>
        <h1>{r.title}</h1>
        <p className="cnx-meta mono">{[r.year, r.kind === "serie" ? (r.eps?.length ? `${r.eps.length} épisodes` : "Série") : "Film", r.director && `de ${r.director}`].filter(Boolean).map((x, k) => <span key={k}>{x}</span>)}</p>
        {r.synopsis && <p className="cnx-syn">{r.synopsis}</p>}
        <div className="cnx-acts">
          <button type="button" className="cnx-btn blanc" onClick={() => onPlay(r)} data-testid="cinema-hero-play"><IoPlay /> {pr ? "Reprendre" : "Regarder"}</button>
          <button type="button" className="cnx-btn verre" onClick={() => onOpen(r)}><IoInformationCircleOutline /> La fiche</button>
          <button type="button" className="cnx-btn verre ic" onClick={() => onWatch(r)} title="À voir" aria-label="À voir">{r.watch ? <IoCheckmark /> : <IoAdd />}</button>
        </div>
        {n > 1 && <div className="cnx-nav"><button type="button" className="cnx-fl" onClick={() => setI((i - 1 + n) % n)} aria-label="Précédente"><IoChevronBack /></button>
          <span className="cnx-points">{items.map((x, k) => <button key={x.id} type="button" className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={`Œuvre ${k + 1}`} />)}</span>
          <button type="button" className="cnx-fl" onClick={() => setI((i + 1) % n)} aria-label="Suivante"><IoChevronForward /></button></div>}
      </div>
      <div className="cnx-ecran">
        {v ? <>
          <div className="cnx-ecran-vid"><iframe key={v} src={`https://www.youtube-nocookie.com/embed/${v}?autoplay=1&mute=1&loop=1&playlist=${v}&playsinline=1&rel=0&modestbranding=1`} title={`${r.title} · bande-annonce`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>
          <div className="cnx-ecran-bar"><span className="mono">BANDE-ANNONCE</span><b>{r.title}</b><button type="button" onClick={() => onTrailer(r)}><IoPlay /> Avec le son</button></div>
        </> : <Hall at={at} ctx="cin" gen={gen} />}
      </div>
    </section>);
}

// la fiche : une page à part entière (pas une fenêtre par-dessus), la cassette sortie de sa boîte
function FichePage({ r, at, all, de, onBack, onPlay, onTrailer, onEdit, onNote, patch, P }) {
  const pr = progOf(r); const n = noteOf(at, r.id); const [montre, setMontre] = useState(12);
  const txt = String(n?.content || "").replace(/<\/p>\s*<p>/g, "\n\n").replace(/<[^>]+>/g, "").trim();
  const serie = r.kind === "serie"; const eps = r.eps || [];
  const meme = all.filter((x) => x.id !== r.id).sort((a, b) => ((b.director && b.director === r.director) - (a.director && a.director === r.director)) || ((b.kind === r.kind) - (a.kind === r.kind))).slice(0, 10);
  return (
    <div className="cnx-fiche" data-testid="cinema-fiche">
      <button type="button" className="cnx-retour" onClick={onBack}><IoChevronBack /> {de}</button>
      <section className="cnx-fh" style={{ "--bk": `url(${backOf(r)})` }}>
        <span className="cnx-fh-bk" />
        <div className="cnx-fh-tx">
          <p className="mono cn-eye">{serie ? "SÉRIE" : "FILM"}{r.year ? ` · ${r.year}` : ""}{r.director ? ` · ${r.director.toUpperCase()}` : ""}</p>
          <h1>{r.title}</h1>
          <p className="cnx-meta mono">{[r.year, serie ? (eps.length ? `${eps.length} épisodes` : "Playlist") : "Film", r.director && `de ${r.director}`, r.status === "vu" && "Vu"].filter(Boolean).map((x, k) => <span key={k}>{x}</span>)}</p>
          {r.synopsis ? <p className="cnx-syn">{r.synopsis}</p> : <p className="cnx-syn dim">Pas encore de résumé : le crayon pour en écrire un, avec l'affiche, l'année et la réalisation.</p>}
          <div className="cnx-acts">
            <button type="button" className="cnx-btn blanc" onClick={() => onPlay(r)} data-testid="cinema-fiche-play"><IoPlay /> {pr ? `Reprendre${serie ? ` l'épisode ${pr.i + 1}` : ""}` : serie ? "Regarder l'épisode 1" : "Regarder"}</button>
            <button type="button" className="cnx-btn verre" onClick={() => onTrailer(r)} data-testid="cinema-fiche-trailer"><IoVideocamOutline /> {r.trailer ? "Bande-annonce" : "Ajouter une bande-annonce"}</button>
            <button type="button" className={"cnx-btn verre ic" + (r.watch ? " on" : "")} onClick={() => patch(r, { watch: !r.watch })} title="À voir" data-testid="cinema-fiche-watch">{r.watch ? <IoBookmark /> : <IoBookmarkOutline />}</button>
            <button type="button" className={"cnx-btn verre ic" + (r.status === "vu" ? " on" : "")} onClick={() => patch(r, { status: r.status === "vu" ? "" : "vu" })} title="Vu"><IoCheckmark /></button>
            <button type="button" className={"cnx-btn verre ic" + (r.fav ? " on" : "")} onClick={() => patch(r, { fav: !r.fav })} title="Coup de cœur" data-testid="cinema-fiche-fav">{r.fav ? <IoHeart /> : <IoHeartOutline />}</button>
            <button type="button" className="cnx-btn verre ic" onClick={() => onEdit(r)} title="Modifier"><IoCreateOutline /></button>
          </div>
        </div>
        <button type="button" className="cnx-fh-vhs" onClick={() => window.dispatchEvent(new CustomEvent("nx-objet", { detail: { b: vhsBox(r), cover: tapeCov(r) } }))} title="Voir la cassette en 3D" data-testid="cinema-fiche-vhs"><Box3D b={vhsBox(r)} cover={tapeCov(r)} /></button>
      </section>
      <div className="cnx-fc">
        <div className="cnx-fc-g">
          {serie && eps.length > 0 && <div className="cnx-carte"><h3><span>ÉPISODES</span><span>{eps.length}</span></h3><ol className="cnx-eps" data-testid="cinema-fiche-eps">{eps.slice(0, montre).map((e, i) => { const p = num("nx-pos:" + e.url); const d = num("nx-dur:" + e.url); const ici = pr && pr.i === i; return (
            <li key={i}><button type="button" className={ici ? "ici" : ""} onClick={() => onPlay(r, i)}>
              <span className="cnx-ep-th" style={{ backgroundImage: `url(${yt(e.url)})` }}>{p > 5 && <i style={{ width: Math.min(100, (p / (d || p * 4)) * 100) + "%" }} />}</span>
              <span className="cnx-ep-tx"><small className="mono">ÉPISODE {i + 1}</small><b>{e.title || `Épisode ${i + 1}`}</b></span><IoPlay />
            </button></li>); })}</ol>
            {eps.length > montre && <button type="button" className="cnx-plus" onClick={() => setMontre(montre + 12)}>Afficher la suite · {Math.min(12, eps.length - montre)} sur {eps.length - montre}</button>}</div>}
          <Gallery r={r} patch={patch} />
        </div>
        <aside className="cnx-fc-d">
          <div className="cnx-carte"><h3><span>MA NOTE</span><span>{r.rating ? `${r.rating} / 5` : ""}</span></h3>
            <div className="cn-stars" aria-label="Ma note">{[1, 2, 3, 4, 5].map((k) => <button key={k} type="button" onClick={() => patch(r, { rating: r.rating === k ? 0 : k })} aria-label={`${k} sur 5`} data-testid={`cinema-star-${k}`}>{(r.rating || 0) >= k ? <IoStar /> : <IoStarOutline />}</button>)}</div>
            <p className="mono cnx-k">CE QUI M'INSPIRE</p>
            {txt ? <p className="cnx-fnote">{txt.slice(0, 600)}{txt.length > 600 ? "…" : ""}</p> : <p className="cnx-fnote dim">Une scène, une façon de raconter, une surprise…</p>}
            <button type="button" className="cnx-btn" onClick={() => onNote(r)} data-testid="cinema-fiche-note">{txt ? "Reprendre mes notes" : "Écrire ce qui m'inspire"}</button></div>
          <div className="cnx-carte cnx-tech">{[["TYPE", serie ? "Série" : "Film"], ["ANNÉE", r.year || "—"], ["RÉALISATION", r.director || "—"], serie && ["ÉPISODES", eps.length || "Playlist"], ["BANDE-ANNONCE", r.trailer ? "Oui" : "—"], ["FORMAT", "VHS NX"]].filter(Boolean).map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
        </aside>
      </div>
      {meme.length > 0 && <Row t="Dans le même esprit" kj="似" items={meme} id="cinema-row-meme" P={P} />}
    </div>);
}

function Tape({ r, hasNote, onOpen, onPlay, menu }) { const pr = progOf(r); return (
  <div className="cn-tape" onClick={onOpen} {...pressMenu(menu)} data-testid={`cinema-post-${r.id}`} title={r.title} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") onOpen(); }}>
    <span className="cn-tape-box"><Box3D b={vhsBox(r)} cover={tapeCov(r)} />
      {r.fav && <span className="cn-badge fav"><IoHeart size={11} /></span>}
      {r.status === "vu" && <span className="cn-badge vu"><IoCheckmark size={12} /></span>}
      {hasNote && <span className="cn-badge nt"><IoDocumentTextOutline size={11} /></span>}
      {onPlay && <button type="button" className="cnx-lire" onClick={(e) => { e.stopPropagation(); onPlay(); }} aria-label={`Lancer ${r.title}`}><IoPlay /><span>{pr ? "REPRENDRE" : "LANCER"}</span></button>}
    </span>
    {pr && <span className="cn-prog"><i style={{ width: Math.max(4, Math.min(100, pr.f * 100)) + "%" }} /></span>}
    <b>{r.title}</b><small className="mono">{r.kind === "serie" ? `SÉRIE${r.eps?.length ? ` · ${r.eps.length} ÉP.` : ""}` : `FILM${r.year ? ` · ${r.year}` : ""}`}</small>
  </div>); }
function Poster({ r, wide = false, hasNote, onOpen, menu }) { const pr = progOf(r); const P = posterOf(r); return (
  <button type="button" className={"cn-post" + (wide ? " wide" : "") + (r.poster ? " real" : "")} onClick={onOpen} {...pressMenu(menu)} data-testid={`cinema-post-${r.id}`} title={r.title}>
    <span className="cn-post-img" style={P ? { backgroundImage: `url(${wide ? backOf(r) : P})` } : undefined} />
    {!r.poster && !wide && <span className="cn-post-art"><small>{r.kind === "serie" ? "UNE SÉRIE" : "UN FILM"}{r.director ? ` DE ${r.director.toUpperCase()}` : ""}</small><b>{r.title}</b><span className="cn-bill" aria-hidden="true"><i /><i /><i /></span>{r.year && <em>{r.year}</em>}</span>}
    <i className="cn-paper" aria-hidden="true" />
    {r.fav && <span className="cn-badge fav"><IoHeart size={11} /></span>}
    {hasNote && <span className="cn-badge nt"><IoDocumentTextOutline size={11} /></span>}
    {pr && <span className="cn-prog"><i style={{ width: Math.max(4, Math.min(100, pr.f * 100)) + "%" }} /></span>}
    {wide && <span className="cn-wide-t"><b>{r.title}</b><small>{pr ? (r.kind === "serie" ? `Épisode ${pr.i + 1} · ` : "") + (pr.d ? `${fmtT(Math.max(0, pr.d - pr.p))} restantes` : "En cours") : ""}</small></span>}
    {wide && <span className="cnx-jouer" aria-hidden="true"><IoPlay /></span>}
  </button>); }

// une rangée : son titre, ses flèches pour la faire défiler, et « Tout voir »
function Row({ t, kj, items, wide = false, id, P, voir }) { const ref = useRef(null); if (!items.length) return null; const sc = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" }); return (
  <section className="cn-row" data-testid={id}>
    <header><h3>{t}<span className="cn-kj">{kj}</span></h3><small className="mono">{items.length}</small>{voir && <button type="button" className="cnx-voir" onClick={voir[1]}>{voir[0]} →</button>}<span className="cn-row-nav"><button type="button" onClick={() => sc(-1)} aria-label="Précédent"><IoChevronBack /></button><button type="button" onClick={() => sc(1)} aria-label="Suivant"><IoChevronForward /></button></span></header>
    <div className={"cn-strip" + (wide ? " wide" : "")} ref={ref}>{items.map((r) => P(r, wide))}</div>
  </section>); }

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
