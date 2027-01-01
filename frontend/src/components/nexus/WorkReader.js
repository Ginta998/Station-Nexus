import { useEffect, useMemo, useRef, useState } from "react";
import { Cartons } from "@/components/nexus/Anime";
import { createPortal } from "react-dom";
import { IoArrowForward, IoChatbubbleEllipsesOutline, IoClose } from "react-icons/io5";
import { Reader, htmlToAlexBlocks } from "@/components/atelier/AlexCore";
import { useApp } from "@/context/AppContext";
import { bgUrl, chapterAudioUrl, readingAudioUrl, mediaUrl, hit } from "@/lib/api";
import { markDone } from "@/lib/shelf";
import PassageLayer from "@/components/nexus/PassageLayer";
import PlancheReader, { aPlanches } from "@/components/nexus/PlancheReader";
import { blocksToHtml } from "@/lib/blocks";
import { useRadio, RadioEngine, artOf } from "@/components/atelier/Radio";
import { IoPause, IoPlay, IoPlaySkipForward, IoChevronUp, IoMusicalNotes } from "react-icons/io5";
import { holdAmbient } from "@/lib/ambient";
import LesPages from "@/components/nexus/LesPages";
import { interieurDe, pagesDe } from "@/lib/pages";

const PUB_AT = { pub: true, config: { radio: [] }, saveConfig: async () => {} };
const YT = /(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/;

/*
  Un seul lecteur pour toute la station en Nexus : celui d'Alexandrie.
  Chapitres, épisodes en texte, extraits et entrées du journal de bord s'y lisent en livre, en cassette ou en disque.
  Améliorer le lecteur d'Alexandrie améliore donc toutes les lectures.
  Musique : celle du chapitre, sinon celle de l'œuvre, et les musiques insérées dans le texte ; jamais deux à la fois.
*/

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unitHtml = (u) => (u.rich ? u.content || "" : String(u.content || "").split(/\n{2,}/).filter((p) => p.trim()).map((p) => `<p>${esc(p).replace(/\n/g, "<br/>")}</p>`).join(""));
const words = (chs) => chs.reduce((n, c) => n + c.blocks.reduce((m, b) => m + String(b.x || "").split(/\s+/).filter(Boolean).length, 0), 0);
export { READ_FORMATS as READER_FORMATS } from "@/lib/jaquette";
// Le thème de page vient des ambiances d'Alexandrie ; par défaut, celle qui va avec le thème du monde
export const LOOK_OF_WORLD = { cinema: "ombre", vhs: "terminal", arcade: "neon", yorha: "didone", eve: "cosmos", hero: "manga", cathedrale: "gothique", couronne: "cendre", trait: "manga", sengoku: "washi", survivance: "brume", cristal: "givre" };

// Œuvre → livre d'Alexandrie (un chapitre du livre par chapitre ou épisode lisible)
export function bookOfCreation(item, { unitKey, catLabel, format, locked, look }) {
  const word = unitKey === "episodes" || /pisode/i.test(item.unit_label || "") ? "Épisode" : "Chapitre";
  const units = unitKey ? item[unitKey] || [] : [{ title: "", content: item.launch_content, rich: false }];
  const map = []; const chapters = []; let held = false;
  units.forEach((u, i) => {
    if (unitKey === "episodes" && !String(u.content || "").trim()) return; // un épisode vidéo garde son lecteur vidéo
    if (locked?.(i)) { held = true; return; }
    const blocks = htmlToAlexBlocks(unitHtml(u));
    map.push(i); chapters.push({ title: unitKey ? u.title || `${word} ${i + 1}` : "", blocks: blocks.length ? blocks : [{ t: "p", x: "Ce texte est encore vide." }] });
  });
  if (held) chapters.push({ title: "La suite", blocks: [{ t: "box", label: "RÉSERVÉ", x: `Les chapitres suivants se débloquent avec l'achat de l'œuvre ou l'abonnement : « Débloquer », dans le menu de l'œuvre.${item.buy_url ? " Tu peux aussi commander le livre : le lien est juste en dessous." : ""}` }] });
  // un feuilleton passé d'épisodes en chapitres : le lecteur retrouve sa page (la progression suit)
  if (unitKey === "chapters") { try { const P = JSON.parse(localStorage.getItem("nx-alex-progress") || "{}"); const a = `sn:${item.id}:episodes`, b = `sn:${item.id}:chapters`; if (P[a] && !P[b]) { P[b] = P[a]; localStorage.setItem("nx-alex-progress", JSON.stringify(P)); } } catch (_) { /* rien */ } }
  return {
    map,
    book: { id: `sn:${item.id}:${unitKey || "texte"}`, title: item.title, sub: item.tagline || "", room: "station", roomLabel: catLabel || "Station", type: "recit", about: item.synopsis || "",
      cote: `SN-${String((item.order ?? 0) + 1).padStart(3, "0")}`, format, ...(format === "codex" && item.jaquette?.codex ? { spine: { ...item.jaquette } } : {}), house: "STATION NEXUS", chapters, words: words(chapters), links: item.buy_url ? [{ label: "Commander le livre", url: item.buy_url, note: "chez l'éditeur ou le vendeur" }] : [], ...(item.reader_interieur?.look ? { look: item.reader_interieur.look } : look ? { look: { theme: look } } : {}), ...(item.reader_interieur?.cxInt ? { cxInt: item.reader_interieur.cxInt } : {}) },
  };
}
// Entrée du journal de bord → livre d'Alexandrie
export function bookOfEntry(e) {
  const html = (e.blocks || []).length ? blocksToHtml(e.blocks) : String(e.body || "").split(/\n{2,}/).map((p) => `<p>${esc(p)}</p>`).join("");
  const blocks = htmlToAlexBlocks(html);
  const chapters = [{ title: "", blocks: blocks.length ? blocks : [{ t: "p", x: "Cette entrée est encore vide." }] }];
  return { id: `jr:${e.id}`, title: e.title, sub: e.subtitle || "", room: "journal", roomLabel: "Journal de bord", type: "recit", about: "", cote: String(e.date || "").slice(0, 10) || "JOURNAL",
    format: e.format || "livre", house: "JOURNAL DE BORD", chapters, words: words(chapters), links: [], look: { theme: e.look || "presse" } };
}

// Barre de musique pendant la lecture : avancée, pause, suivant, volume, réduire, couper
const fmtT = (t) => { t = Math.max(0, Math.floor(t || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
// Dans le lecteur, entre le livre et les flèches ; réduite, une pastille dans la barre du haut
function MusicBar({ m, onMin }) {
  const pct = m.d ? Math.min(100, (m.t / m.d) * 100) : 0;
  return (
    <div className="wr-mb" data-testid="reader-player">
      <span className="wr-mb-art" style={m.art ? { backgroundImage: `url(${m.art})` } : undefined}>{!m.art && <IoMusicalNotes size={16} />}</span>
      <div className="wr-mb-mid">
        <div className="wr-mb-top"><b>{m.title}</b><small className="mono">{fmtT(m.t)} / {fmtT(m.d)}</small></div>
        <input className="wr-mb-seek" type="range" min="0" max={m.d || 1} step="1" value={Math.min(m.t || 0, m.d || 1)} onChange={(e) => m.seek(+e.target.value)} style={{ "--p": pct + "%" }} aria-label="Avancée" data-testid="reader-player-seek" />
      </div>
      <button className="wr-mb-b main" onClick={m.toggle} aria-label={m.playing ? "Pause" : "Lecture"} data-testid="reader-player-toggle">{m.playing ? <IoPause size={18} /> : <IoPlay size={18} />}</button>
      {m.next && <button className="wr-mb-b" onClick={m.next} aria-label="Suivant" data-testid="reader-player-next"><IoPlaySkipForward size={16} /></button>}
      <input className="wr-mb-vol" type="range" min="0" max="100" value={m.vol} onChange={(e) => m.setVol(+e.target.value)} style={{ "--p": m.vol + "%" }} aria-label="Volume" data-testid="reader-player-volume" />
      <button className="wr-mb-b" onClick={onMin} aria-label="Réduire la barre" title="Réduire dans la barre du haut" data-testid="reader-player-min"><IoChevronUp size={17} /></button>
      <button className="wr-mb-b" onClick={m.stop} aria-label="Couper la musique" title="Couper la musique" data-testid="reader-player-stop"><IoClose size={17} /></button>
    </div>
  );
}
// La musique réduite : sa pochette dans un rond qui se remplit jusqu'à la fin du morceau (on sait quand elle va s'arrêter)
function MusicMini({ m, onOpen }) {
  const R = 17, C = 2 * Math.PI * R; const p = m.d > 0 ? Math.min(1, Math.max(0, (m.t || 0) / m.d)) : 0;
  const reste = m.d > 0 ? Math.max(0, m.d - (m.t || 0)) : 0;
  return (
    <span className="wr-mm" data-testid="reader-player-mini">
      <button className="wr-mm-art" onClick={onOpen} aria-label={`Afficher la barre de musique${reste ? ` · encore ${fmtT(reste)}` : ""}`} title={reste ? `${m.title} · encore ${fmtT(reste)}` : m.title}>
        <svg className="wr-mm-ring" viewBox="0 0 44 44" aria-hidden="true">{[...Array(24)].map((_, i) => <line key={i} x1="22" y1="0.6" x2="22" y2={i % 6 ? 2.2 : 3.6} className={i / 24 < p ? "tk on" : "tk"} transform={`rotate(${i * 15} 22 22)`} />)}<circle cx="22" cy="22" r={R} className="f" /><circle cx="22" cy="22" r={R} className="p" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - p) }} /></svg>
        <span className="wr-mm-pic" style={m.art ? { backgroundImage: `url(${m.art})` } : undefined}>{m.playing ? <span className="sx-eq"><i /><i /><i /><i /></span> : !m.art && <IoMusicalNotes size={14} />}</span>
      </button>
      {reste > 0 && <span className="wr-mm-t" aria-hidden="true">-{fmtT(reste)}</span>}
      <button className="wr-mm-b" onClick={m.toggle} aria-label={m.playing ? "Pause" : "Lecture"} data-testid="reader-player-mini-toggle">{m.playing ? <IoPause size={14} /> : <IoPlay size={14} />}</button>
    </span>
  );
}
// Avancée de la musique de l'œuvre (lecteur audio de la station)
function useAudioClock(a, on) {
  const [, tick] = useState(0);
  useEffect(() => { if (!on || !a) return undefined; const f = () => tick((x) => x + 1); a.addEventListener("timeupdate", f); a.addEventListener("loadedmetadata", f); a.addEventListener("pause", f); a.addEventListener("play", f); return () => { ["timeupdate", "loadedmetadata", "pause", "play"].forEach((e) => a.removeEventListener(e, f)); }; }, [a, on]);
}

// Les repères musique d'un texte (Manuscrit, lecture) : un toucher lance la musique, la barre apparaît, on la réduit dans la barre du haut.
// YouTube passe par la radio (celle de l'Atelier si elle est là), un fichier par la musique de lecture. Jamais deux musiques à la fois.
export function useMusiqueLecture({ radio: ext = null, cover = null } = {}) {
  const { toggleReadingUrl, pauseReading, resumeReading, isPlaying, playingId, getReadingAudio, musicVolume, setMusicVolume } = useApp();
  const own = useRadio(PUB_AT); const radio = ext || own;
  const [title, setTitle] = useState("Musique"); const [min, setMin] = useState(false);
  useEffect(() => { if (radio.playing) pauseReading(); }, [radio.playing]); // eslint-disable-line react-hooks/exhaustive-deps
  const on = isPlaying && typeof playingId === "string" && playingId.startsWith("cue:");
  const aud = getReadingAudio(); const audOn = !radio.pl && !!aud?.src && !!aud.dataset?.rsrc && String(playingId || "").startsWith("cue:");
  useAudioClock(aud, audOn);
  const ri = radio.info || {};
  const player = radio.pl ? { title: ri.title || radio.pl.title, sub: ri.author || "YouTube", art: artOf(radio.pl, ri.vid), playing: radio.playing, toggle: radio.toggle, t: ri.t, d: ri.d, seek: radio.seek, next: null, vol: radio.muted ? 0 : radio.vol, setVol: radio.setVol, stop: radio.stop }
    : audOn ? { title, art: cover || null, playing: on, toggle: () => (on ? pauseReading() : resumeReading()), t: aud.currentTime, d: Number.isFinite(aud.duration) ? aud.duration : 0, seek: (v) => { aud.currentTime = v; }, vol: Math.round(musicVolume * 100), setVol: (v) => setMusicVolume(v / 100), stop: () => { pauseReading(); aud.dataset.rsrc = ""; aud.removeAttribute("src"); aud.load(); } }
    : null;
  const onCue = (url, t) => {
    const v = (String(url).match(YT) || [])[1]; setMin(false);
    if (v) { if (radio.info?.vid === v || radio.pl?.id === "cue-" + v) return radio.toggle(); pauseReading(); return radio.play({ id: "cue-" + v, url: `https://www.youtube.com/watch?v=${v}`, title: t || "Musique", thumb: `https://i.ytimg.com/vi/${v}/mqdefault.jpg` }); }
    radio.pause?.(); setTitle(t || "Musique"); toggleReadingUrl(/^https?:/i.test(url) ? url : mediaUrl(url), "cue:" + url, { loop: false, title: t || "Musique" });
  };
  const stopAll = () => { try { player?.stop?.(); } catch (_) { /* rien */ } };
  // en refermant (le Manuscrit, la lecture), la musique d'un repère se tait
  const pidR = useRef(playingId); pidR.current = playingId;
  useEffect(() => () => { if (String(pidR.current || "").startsWith("cue:")) pauseReading(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // quel repère joue (pour l'allumer dans la page)
  const cueOn = (u) => { if (!u) return false; const v = (String(u).match(YT) || [])[1]; if (v) return radio.pl?.id === "cue-" + v && !!radio.playing; return on && playingId === "cue:" + u; };
  return {
    onCue, cueOn, playing: !!player?.playing, stopAll, reduire: () => setMin(true),
    engine: ext ? null : <RadioEngine radio={own} />,
    musicBar: player && !min ? <MusicBar m={player} onMin={() => setMin(true)} /> : null,
    musicMini: player && min ? <MusicMini m={player} onOpen={() => setMin(false)} /> : null,
  };
}

const filigraneName = () => { try { const p = JSON.parse(localStorage.getItem("sx_profile") || "null"); return (p?.name || "LECTEUR").toUpperCase().slice(0, 24); } catch (_) { return "LECTEUR"; } };
// Un manga, une BD ou un webtoon envoyé en planches se lit page à page, dans son sens ; le reste, en livre
export default function WorkReader(props) {
  if (!props.entry && aPlanches(props.item)) return <PlancheReader {...props} />;
  return <WorkReaderLivre {...props} />;
}
function WorkReaderLivre({ item: oeuvre, entry, unitKey = "chapters", catLabel, format = "livre", look, cover, startUnit = null, resume = false, locked, onClose, next, nextCover, onNext, onComment, onEditUnit, onFix, onPages, noPdf = true }) {
  // l'artiste change les pages : le livre montre son essai tout de suite ; rien n'est gardé avant « Garder »
  const [essai, setEssai] = useState(null); const item = useMemo(() => (essai && oeuvre ? { ...oeuvre, reader_interieur: interieurDe(essai) } : oeuvre), [oeuvre, essai]);
  const [ended, setEnded] = useState(false); // fin de l'œuvre : écran de fin et œuvre suivante
  const { playReadingUrl, toggleReadingUrl, pauseReading, resumeReading, endReading, isPlaying, playingId, getReadingAudio, musicVolume, setMusicVolume } = useApp();
  const built = useMemo(() => (entry ? { book: bookOfEntry(entry), map: [0] } : bookOfCreation(item, { unitKey, catLabel, format, locked, look })), [item, entry, unitKey, catLabel, format, look]); // eslint-disable-line react-hooks/exhaustive-deps
  const { book, map } = built;
  const owner = entry ? entry.id : item.id;
  const readingKey = "reading:" + owner;
  const radio = useRadio(PUB_AT);
  const [barMin, setBarMin] = useState(false);
  // En entrant dans l'œuvre : l'ambiance du monde et les sons d'ambiance se taisent (rendus en sortant)
  useEffect(() => { holdAmbient(true); if (!trackFor(ci)) playReadingUrl("", readingKey); return () => holdAmbient(false); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Jamais deux musiques : la radio YouTube coupe la musique de lecture
  useEffect(() => { if (radio.playing) pauseReading(); }, [radio.playing]); // eslint-disable-line react-hooks/exhaustive-deps
  const startCh = startUnit == null ? null : Math.max(0, map.indexOf(startUnit));
  const [ci, setCi] = useState(startCh ?? 0);
  const [title, setTitle] = useState("Musique de lecture");
  const trackFor = (c) => {
    if (entry || !item) return null;
    const u = unitKey ? item[unitKey]?.[map[c]] : null;
    if (unitKey === "chapters" && u?.has_music && u?.id) return chapterAudioUrl(item.id, u.id);
    if (item.has_reading_audio) return readingAudioUrl(item.id);
    return null;
  };
  // La musique du chapitre démarre à l'ouverture et change avec le chapitre (une seule à la fois)
  useEffect(() => { const t = trackFor(ci); if (t) { setTitle("Musique de lecture"); playReadingUrl(t, readingKey); } }, [ci]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => endReading(owner, !!item?.has_audio), []); // eslint-disable-line react-hooks/exhaustive-deps
  // Tes chiffres : quel chapitre est lu, lequel est fini (on passe au suivant), et le temps de lecture (par tranches de 30 s, onglet visible)
  const unitOf = (c) => { const k = map[c]; const u = unitKey && item ? item[unitKey]?.[k] : null; return { unit_index: k ?? -1, unit_id: u?.id || "" }; };
  const prevCi = useMemo(() => ({ v: null }), []);
  useEffect(() => {
    if (entry || !item) return;
    if (prevCi.v != null && ci > prevCi.v) hit("end", { creation_id: item.id, ...unitOf(prevCi.v) });
    prevCi.v = ci; hit("read", { creation_id: item.id, ...unitOf(ci) });
  }, [ci]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (entry || !item) return undefined;
    const t = setInterval(() => { if (document.visibilityState === "visible") hit("time", { creation_id: item.id, seconds: 30 }); }, 30000);
    return () => clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const on = isPlaying && (playingId === readingKey || (typeof playingId === "string" && playingId.startsWith("cue:")));
  // la barre : la radio YouTube si elle joue, sinon la musique de l'œuvre dès qu'elle est chargée
  const aud = getReadingAudio(); const audOn = !radio.pl && !!aud?.src && !!aud.dataset?.rsrc && (playingId === readingKey || String(playingId || "").startsWith("cue:"));
  useAudioClock(aud, audOn);
  const ri = radio.info;
  const player = radio.pl ? { title: ri.title || radio.pl.title, sub: ri.author || "YouTube", art: artOf(radio.pl, ri.vid), playing: radio.playing, toggle: radio.toggle, t: ri.t, d: ri.d, seek: radio.seek,
      next: (ri.n || 0) > 1 ? radio.next : null, vol: radio.muted ? 0 : radio.vol, setVol: radio.setVol, stop: radio.stop }
    : audOn ? { title, art: cover || null, playing: on, toggle: () => (on ? pauseReading() : resumeReading()), t: aud.currentTime, d: Number.isFinite(aud.duration) ? aud.duration : 0,
      seek: (v) => { aud.currentTime = v; }, vol: Math.round(musicVolume * 100), setVol: (v) => setMusicVolume(v / 100), stop: () => { pauseReading(); aud.dataset.rsrc = ""; aud.removeAttribute("src"); aud.load(); } }
    : null;
  const music = trackFor(ci) && !player ? {
    playing: on, title,
    toggle: () => { if (on) pauseReading(); else { const t = trackFor(ci); if (t) { setTitle("Musique de lecture"); toggleReadingUrl(t, readingKey); } } },
  } : null;
  // Où l'on en est : « Reprendre » sur le menu de l'œuvre (chapitre, part lue du chapitre, première phrase de la page)
  const onProgress = (c, ratio, info = {}) => {
    if (c !== ci) setCi(c);
    if (entry || !item || !unitKey) return;
    const u = map[c]; if (u == null) return;
    const rec = { chapter: u, ratio: Math.round((info.inCh || 0) * 100) / 100, excerpt: info.excerpt || "", opened: 1, t: Date.now() };
    try {
      if (unitKey === "chapters") localStorage.setItem("sx_progress_" + item.id, JSON.stringify(rec));
      else { localStorage.setItem("sx_eplast_" + item.id, String(u)); localStorage.setItem("sx_progress_" + item.id + "_ep", JSON.stringify(rec)); }
    } catch (_) {}
  };
  const where = entry ? "STATION NEXUS / JOURNAL DE BORD" : `STATION NEXUS / ${(catLabel || "ŒUVRE").toUpperCase()} / ${item.title.toUpperCase()}`;
  const held = book.chapters.some((c) => c.title === "La suite");
  const endCard = ended && !entry && !held && createPortal(
    <div className="wr-end" role="dialog" aria-label="Fin" data-testid="work-end">
      <div className="wr-end-in">
        <button className="wr-end-x" onClick={() => setEnded(false)} aria-label="Fermer"><IoClose size={18} /></button>
        <p className="wr-end-k">FIN · {(catLabel || "").toUpperCase()}</p>
        <h2>{item.title}</h2>
        {item.tagline && <p className="wr-end-by">{item.tagline}</p>}
        <p className="wr-end-thanks">Merci d'avoir lu jusqu'au bout.</p>
        <div className="wr-end-acts">
          {onComment && <button className="wr-btn ghost" onClick={() => { setEnded(false); onComment(); }} data-testid="work-end-comment"><IoChatbubbleEllipsesOutline size={16} /> Laisser un mot à l'auteur</button>}
          <button className="wr-btn ghost" onClick={onClose}>Revenir au monde</button>
        </div>
        {next && (
          <button className="wr-next" onClick={() => onNext?.(next)} data-testid="work-end-next">
            <span className="wr-next-img" style={nextCover ? { backgroundImage: `url(${nextCover})` } : undefined} />
            <span className="wr-next-t"><small>ŒUVRE SUIVANTE</small><b>{next.title}</b>{next.tagline && <em>{next.tagline}</em>}<span className="wr-next-go">Entrer dans cet univers <IoArrowForward /></span></span>
          </button>
        )}
      </div>
    </div>, document.body);
  const curUnit = !entry && item && unitKey ? item[unitKey]?.[map[ci]] : null;
  // le filigrane visible : très discret sur un extrait (la suite est verrouillée) ; le pseudo du lecteur si l'artiste l'a voulu
  const extrait = !entry && item?.is_paid && (item[unitKey] || []).some((u) => u && u.locked);
  const wm = !entry && item?.is_paid && (extrait || item.filigrane_visible) && createPortal(
    <div className={"wr-wm" + (extrait ? " ex" : "")} aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <span key={i}>{extrait ? "EXTRAIT · STATION NEXUS" : `${filigraneName()} · STATION NEXUS`}</span>)}</div>, document.body);
  return (<>
    {endCard}{wm}
    {curUnit && <Cartons ci={ci} affiche={!oeuvre?.has_bg} titre={curUnit.title || ""} numero={map[ci] + 1} mot={unitKey === "episodes" ? "Épisode" : "Chapitre"} image={oeuvre?.has_bg ? bgUrl(oeuvre.id, oeuvre.updated_at) : cover} />}
    {essai && <LesPages v={essai} set={setEssai} codex={format === "codex"} fermer={() => setEssai(null)} garder={async () => { const ok = await onPages(essai); if (ok) setEssai(null); return ok; }} />}
    <RadioEngine radio={radio} />
    {curUnit && <PassageLayer item={item} unit={curUnit} unitIndex={map[ci]} unitLabel={`${unitKey === "episodes" ? "Épisode" : "Chapitre"} ${map[ci] + 1}`} />}
    <Reader book={book} cover={cover || (entry?.cover ? mediaUrl(entry.cover) : null)} onClose={onClose} backLabel={entry ? "Retour" : "Retour au monde"} path={where}
      startCh={startCh} keepSaved={resume} onProgress={onProgress} workMusic={music} noPdf={noPdf}
      onFix={onFix ? (edits) => onFix(edits.map((e) => ({ ...e, unit: entry ? 0 : map[e.ch] ?? null }))) : undefined}
      onPages={onPages && item ? () => setEssai(pagesDe(oeuvre, look)) : undefined}
      onEditChapter={onEditUnit ? (entry ? () => onEditUnit(0) : (c) => onEditUnit(map[c] ?? map[0] ?? 0)) : undefined}
      radio={radio}
      musicBar={player && !barMin ? <MusicBar m={player} onMin={() => setBarMin(true)} /> : null}
      musicMini={player && barMin ? <MusicMini m={player} onOpen={() => setBarMin(false)} /> : null}
      cueOn={(u) => { const v = (String(u || "").match(YT) || [])[1]; if (v) return radio.pl?.id === "cue-" + v && !!radio.playing; return isPlaying && playingId === "cue:" + u; }}
      onCue={(url, t) => {
        const v = (String(url).match(YT) || [])[1];
        if (v) { if (radio.info?.vid === v || radio.pl?.id === "cue-" + v) return radio.toggle(); pauseReading(); return radio.play({ id: "cue-" + v, url: `https://www.youtube.com/watch?v=${v}`, title: t || "Musique", thumb: `https://i.ytimg.com/vi/${v}/mqdefault.jpg` }); }
        radio.pause(); setTitle(t || "Musique"); toggleReadingUrl(mediaUrl(url), "cue:" + url, { loop: false, title: t || "Musique" });
      }}
      onDone={() => { if (!entry) { hit("end", { creation_id: item.id, ...unitOf(ci) }); if (!held) markDone(item.id); setTimeout(() => setEnded(true), 900); } }} />
  </>);
}
