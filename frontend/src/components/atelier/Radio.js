import RadioNx from "@/components/atelier/RadioNx";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoPlay, IoPause, IoPlaySkipForward, IoPlaySkipBack, IoShuffle, IoAlbumsOutline, IoVolumeHigh, IoVolumeMute, IoClose, IoAdd, IoTrashOutline, IoImageOutline, IoInfinite, IoListOutline, IoPencil, IoSearch, IoCheckmark, IoLogoYoutube, IoChevronDown, IoExpandOutline, IoChevronBack, IoChevronForward, IoStar } from "react-icons/io5";
import { toast } from "sonner";
import { uploadJournalImage } from "@/lib/api";
import { imgSrc, useMediaClaim, atelierApi } from "@/lib/atelier";
import "@/components/atelier/radio.css";
import { useSel, SelBtn, BulkBar } from "@/components/atelier/Bulk";
import { labConfirm, labPrompt } from "@/components/atelier/LabDialog";
import AlbumsShelf from "@/components/atelier/Albums";
import { CoverDialog } from "@/components/atelier/AlexCore";

const RD_CATS = ["Calme", "Épique", "Écriture", "Combat", "Mélancolie", "Nuit", "Lo-fi", "Bandes originales"];
const ORIGIN = typeof window !== "undefined" ? window.location.origin : "";
const listOf = (u = "") => (u.match(/[?&]list=([\w-]+)/) || [])[1];
const vidOf = (u = "") => (u.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1];
export const thumb = (v, q = "hqdefault") => (v ? `https://i.ytimg.com/vi/${v}/${q}.jpg` : "");
export const coverOf = (p) => (p?.cover ? imgSrc(p.cover) : p?.thumb || thumb(vidOf(p?.url)));
// La pochette choisie pour une station garde la priorité sur la vignette YouTube du morceau en cours
export const artOf = (p, vid) => (p?.cover ? imgSrc(p.cover) : thumb(vid) || coverOf(p));
const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
// Tous les morceaux d'une playlist (fusion, playlist YouTube ou vidéo seule)
const idsOf = async (p) => {
  if (p.vids?.length) return p.vids;
  let ids; try { ids = JSON.parse(localStorage.getItem("nx-radio-ids:" + p.id)); } catch (_) {}
  if (ids?.length) return ids;
  const l = listOf(p.url); return l ? atelierApi.ytPlaylist(l).catch(() => []) : [vidOf(p.url)].filter(Boolean);
};
const saved = (id) => { try { return JSON.parse(localStorage.getItem("nx-radio:" + id)) || {}; } catch (_) { return {}; } };

function srcFor(p) {
  const l = listOf(p.url); const v = vidOf(p.url); const s = saved(p.id);
  const q = `autoplay=1&enablejsapi=1&playsinline=1&rel=0&origin=${encodeURIComponent(ORIGIN)}${s.t > 5 ? `&start=${Math.floor(s.t)}` : ""}`;
  if (p.vids?.length) { const k = (s.i || 0) % p.vids.length; const o = [...p.vids.slice(k), ...p.vids.slice(0, k)].slice(0, 200); return `https://www.youtube.com/embed/${o[0]}?playlist=${o.slice(1).join(",")}&${q}`; }
  if (l) return `https://www.youtube.com/embed/${v && !s.i ? v : "videoseries"}?list=${l}${s.i ? `&index=${s.i}` : ""}&${q}`;
  return v ? `https://www.youtube.com/embed/${v}?${q}` : "";
}

export function useRadio(at) {
  const list = at.config.radio || [];
  const fr = useRef(null);
  const [pl, setPl] = useState(null);
  const [info, setInfo] = useState({});
  const [station, setStation] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [vol, setVol] = useState(80);
  const [muted, setMuted] = useState(false);
  const cmd = (func, args = []) => { try { fr.current.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), "*"); } catch (_) {} };
  const play = (p) => { let src = srcFor(p); if (src && at.pub) src += "&mute=1"; if (!src) return toast.error("Lien YouTube invalide"); setInfo({}); setPl({ ...p, src, off: p.vids?.length ? (saved(p.id).i || 0) % p.vids.length : 0 }); };
  const playAt = (p, k) => { if (pl?.id === p.id) return cmd("playVideoAt", [k]); live.current.skipRand = true; try { localStorage.setItem("nx-radio:" + p.id, JSON.stringify({ i: k, t: 0 })); } catch (_) {} play(p); };
  const nextPl = () => { if (!list.length) return; const i = list.findIndex((x) => x.id === pl?.id); play(list[shuffle ? Math.floor(Math.random() * list.length) : (i + 1) % list.length]); };
  const live = useRef({});
  const r = { pub: !!at.pub, live: live.current, list, pl, info, station, shuffle, vol, muted, fr, cmd, play, playAt, nextPl, setStation,
    playing: info.state === 1,
    toggle: () => cmd(info.state === 1 ? "pauseVideo" : "playVideo"),
    pause: () => pl && cmd("pauseVideo"),
    // Un jeu se lance : la radio baisse doucement puis se met en pause ; elle reprend à la sortie si elle jouait
    duck: () => { if (!pl || info.state !== 1) return false; const v0 = muted ? 0 : vol; let k = 0; clearInterval(live.current.duckT); live.current.duckT = setInterval(() => { k++; cmd("setVolume", [Math.round(v0 * (1 - k / 8))]); if (k >= 8) { clearInterval(live.current.duckT); cmd("pauseVideo"); cmd("setVolume", [vol]); } }, 75); return true; },
    unduck: () => { clearInterval(live.current.duckT); if (!pl) return; cmd("setVolume", [0]); cmd("playVideo"); let k = 0; live.current.duckT = setInterval(() => { k++; cmd("setVolume", [Math.round(vol * k / 10)]); if (k >= 10) clearInterval(live.current.duckT); }, 90); },
    next: () => (shuffle && info.n > 1 ? cmd("playVideoAt", [Math.floor(Math.random() * info.n)]) : cmd("nextVideo")),
    prev: () => (info.t > 4 ? cmd("seekTo", [0, true]) : cmd("previousVideo")),
    jump: (k) => cmd("playVideoAt", [k]),
    seek: (t) => cmd("seekTo", [t, true]),
    setShuffle,
    setVol: (v) => { setVol(v); setMuted(false); cmd("setVolume", [v]); cmd("unMute"); },
    mute: () => { cmd(muted ? "unMute" : "mute"); setMuted(!muted); },
    stop: () => { setPl(null); setInfo({}); },
    save: (l) => at.saveConfig({ radio: l }),
    // Le morceau en cours (lancé depuis une recherche, une lecture, ou au milieu d'une playlist) rejoint la radio
    kept: () => { const v = info.vid || vidOf(pl?.url); return !pl || !v || list.some((x) => vidOf(x.url) === v && !/list=/.test(x.url || "")); },
    keep: () => {
      if (!pl) return; const v = info.vid || vidOf(pl.url); if (!v) return;
      if (list.some((x) => vidOf(x.url) === v && !/list=/.test(x.url || ""))) return toast("Déjà dans ta radio");
      at.saveConfig({ radio: [...list, { id: Date.now().toString(36), url: `https://www.youtube.com/watch?v=${v}`, title: info.title || pl.title, thumb: thumb(v) }] });
      toast.success("Ajouté à ta radio");
    },
  };
  Object.assign(live.current, r);
  useEffect(() => {
    const on = (m) => {
      if (!fr.current || m.source !== fr.current.contentWindow) return;
      let d; try { d = JSON.parse(m.data); } catch (_) { return; }
      const c = live.current;
      if (d.event === "onReady") { c.ready = true; c.cmd("setVolume", [c.vol]); c.cmd("playVideo"); if (c.pub) { c.cmd("unMute"); setTimeout(() => { c.cmd("unMute"); c.cmd("playVideo"); }, 600); } return; }
      const x = d.info; if (!x) return;
      setInfo((o) => {
        const n = { ...o };
        if (x.playerState != null) n.state = x.playerState;
        if (x.currentTime != null) n.t = x.currentTime;
        if (x.duration) n.d = x.duration;
        if (x.videoData?.video_id) { n.vid = x.videoData.video_id; n.title = x.videoData.title; n.author = x.videoData.author; }
        if (x.playlistIndex != null) n.i = x.playlistIndex;
        if (Array.isArray(x.playlist)) { n.n = x.playlist.length; n.ids = x.playlist; }
        return n;
      });
      if (c.pl && x.currentTime > 5) { try { localStorage.setItem("nx-radio:" + c.pl.id, JSON.stringify({ i: c.pl.vids?.length ? ((c.pl.off || 0) + (c.info.i || 0)) % c.pl.vids.length : c.info.i || 0, t: x.currentTime })); } catch (_) {} }
      if (Array.isArray(x.playlist) && c.shuffle && c.randOnce !== c.pl?.src && x.playlist.length > 1) { c.randOnce = c.pl.src; if (c.skipRand) c.skipRand = false; else c.cmd("playVideoAt", [Math.floor(Math.random() * x.playlist.length)]); }
      if (x.playerState === 0 && c.shuffle && !c.station && (c.info.n || 0) > 1) { c.cmd("playVideoAt", [Math.floor(Math.random() * c.info.n)]); return; }
      if (x.playerState === 0 && c.station && (c.info.i == null || c.info.i >= (c.info.n || 1) - 1)) { try { localStorage.removeItem("nx-radio:" + c.pl.id); } catch (_) {} c.nextPl(); }
    };
    window.addEventListener("message", on); return () => window.removeEventListener("message", on);
  }, []);
  // une seule musique à la fois : si une autre radio (ou la musique de lecture) part, celle-ci se met en pause ; si celle-ci part, les autres se taisent
  const uid = useRef(Math.random().toString(36).slice(2));
  useEffect(() => { const f = (e) => { const c = live.current; if (e.detail !== uid.current && c.pl && c.info.state === 1) c.cmd("pauseVideo"); }; window.addEventListener("nx-une-musique", f); return () => window.removeEventListener("nx-une-musique", f); }, []);
  // 19 déc. : « couper tout le son » met aussi la Radio en pause
  useEffect(() => { const f = (e) => { const c = live.current; if (e.detail?.coupe && c.pl && c.info.state === 1) c.cmd("pauseVideo"); }; window.addEventListener("nx-son-global", f); return () => window.removeEventListener("nx-son-global", f); }, []);
  useEffect(() => { if (info.state === 1) { try { window.dispatchEvent(new CustomEvent("nx-une-musique", { detail: uid.current })); } catch (_) { /* rien */ } } }, [info.state]);
  useEffect(() => {
    if (pl && !pl.cover && !pl.thumb && info.vid) at.saveConfig({ radio: list.map((x) => (x.id === pl.id ? { ...x, thumb: thumb(info.vid) } : x)) });
  }, [info.vid]); // eslint-disable-line
  useEffect(() => { if (pl && info.ids?.length) { try { localStorage.setItem("nx-radio-ids:" + pl.id, JSON.stringify(info.ids)); } catch (_) {} } }, [pl?.id, info.ids?.length]); // eslint-disable-line
  return r;
}

// L'API YouTube ne répond qu'après "listening" : on insiste jusqu'à onReady, sinon les clics sont perdus
const hello = (r) => {
  const live = r.live; live.ready = false; let n = 0;
  const go = () => { if (live.ready || n++ > 40 || !r.fr.current) return; try { r.fr.current.contentWindow.postMessage(JSON.stringify({ event: "listening", id: "rd" }), "*"); } catch (_) {} setTimeout(go, 250); };
  go();
};

export function RadioEngine({ radio: r }) {
  useMediaClaim(!!r.pl && r.info.state !== 2 && r.info.state !== 0);
  if (!r.pl) return null;
  return <iframe key={r.pl.src} ref={r.fr} className="rd-engine" src={r.pl.src} title="Radio Nexus" allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" onLoad={() => hello(r)} />;
}

// Lecteur réduit : une pastille dans la barre du haut, à côté du bouton son.
export function RadioMini({ radio: r, onOpen, onExpand }) {
  if (!r.pl) return null;
  const i = r.info;
  return (
    <div className="rd-mini" style={{ "--rc": r.pl.color || "var(--brand)" }} data-testid="radio-mini">
      <button className="rd-mini-now" onClick={onOpen} title={`${i.title || r.pl.title} : ouvrir la Radio`}>
        <span className="rd-mini-art" style={{ backgroundImage: `url(${artOf(r.pl, i.vid)})` }}>{r.playing && <span className="sx-eq"><i /><i /><i /><i /></span>}</span>
        <span className="rd-mini-txt">{i.title || r.pl.title}</span>
      </button>
      <button className="rd-ic" onClick={r.toggle} title={r.playing ? "Pause" : "Lecture"} data-testid="radio-mini-toggle">{r.playing ? <IoPause size={15} /> : <IoPlay size={15} />}</button>
      <button className="rd-ic rd-mini-nx" onClick={r.next} title="Suivant"><IoPlaySkipForward size={14} /></button>
      <button className="rd-ic" onClick={onExpand} title="Agrandir le lecteur" data-testid="radio-mini-expand"><IoExpandOutline size={14} /></button>
    </div>
  );
}

export function RadioBar({ radio: r, onOpen, onMini }) {
  const i = r.info;
  const [q, setQ] = useState(false);
  if (!r.pl) return null;
  return (
    <div className="rd-bar" style={{ "--rc": r.pl.color || "var(--brand)" }} data-testid="radio-bar">
      {q && <div className="rd-qpop" data-testid="radio-queue-pop"><Queue r={r} /></div>}
      <button className="rd-bar-now" onClick={onOpen} data-testid="radio-bar-open">
        <span className="rd-bar-art" style={{ backgroundImage: `url(${artOf(r.pl, i.vid)})` }} />
        <span className="rd-bar-txt"><b>{i.title || r.pl.title}</b><small>{i.author ? `${i.author} · ` : ""}{r.pl.title}</small></span>
      </button>
      <div className="rd-bar-mid">
        <Controls r={r} small />
        <Progress r={r} />
      </div>
      <div className="rd-bar-r">
        {!r.kept() && <button className="rd-ic" onClick={r.keep} title="Ajouter ce morceau à ta radio" data-testid="radio-keep"><IoAdd size={18} /></button>}
        <button className={"rd-ic" + (q ? " on" : "")} onClick={() => setQ(!q)} title="File d'attente" data-testid="radio-queue-toggle"><IoListOutline size={18} /></button>
        <button className="rd-ic" onClick={r.mute} data-testid="radio-mute">{r.muted ? <IoVolumeMute size={17} /> : <IoVolumeHigh size={17} />}</button>
        <input className="rd-vol" type="range" min="0" max="100" value={r.muted ? 0 : r.vol} onChange={(e) => r.setVol(+e.target.value)} style={{ "--p": (r.muted ? 0 : r.vol) + "%" }} data-testid="radio-volume" />
        {onMini && <button className="rd-ic" onClick={onMini} title="Réduire le lecteur en haut de l'écran" data-testid="radio-minimize"><IoChevronDown size={18} /></button>}
        <button className="rd-ic" onClick={r.stop} title="Couper la radio" data-testid="radio-stop"><IoClose size={18} /></button>
      </div>
    </div>
  );
}

export function Controls({ r, small }) {
  const s = small ? 18 : 22;
  return (
    <div className={"rd-ctrl" + (small ? " sm" : "")}>
      <button className={"rd-ic" + (r.shuffle ? " on" : "")} onClick={() => r.setShuffle(!r.shuffle)} title="Aléatoire" data-testid="radio-shuffle"><IoShuffle size={s - 2} /></button>
      <button className="rd-ic" onClick={r.prev} title="Précédent" data-testid="radio-prev"><IoPlaySkipBack size={s} /></button>
      <button className="rd-play" onClick={r.toggle} data-testid="radio-toggle">{r.playing ? <IoPause size={s + 2} /> : <IoPlay size={s + 2} />}</button>
      <button className="rd-ic" onClick={r.next} title="Suivant" data-testid="radio-next"><IoPlaySkipForward size={s} /></button>
      <button className={"rd-ic" + (r.station ? " on" : "")} onClick={() => r.setStation(!r.station)} title="Mode Station : enchaîne tes playlists" data-testid="radio-station"><IoInfinite size={s} /></button>
    </div>
  );
}

export function Progress({ r }) {
  const { t = 0, d = 0 } = r.info;
  return (
    <div className="rd-prog">
      <span className="mono">{fmt(t)}</span>
      <input type="range" min="0" max={d || 1} step="1" value={Math.min(t, d || 1)} onChange={(e) => r.seek(+e.target.value)} style={{ "--p": (d ? (t / d) * 100 : 0) + "%" }} data-testid="radio-seek" />
      <span className="mono">{fmt(d)}</span>
    </div>
  );
}

// Les étagères de la Radio : un seul fonctionnement. Une playlist (un lien YouTube, ou une fusion) se range sur une étagère,
// sous la forme d'un vinyle ou d'un CD gravé. Tes catégories (Réglages : « Organiser »), tes favoris tout en haut,
// et la recherche toujours là : elle filtre tes disques, et Entrée cherche sur YouTube.
const catsDe = (r, cfg) => { const used = [...new Set(r.list.map((p) => p.cat).filter(Boolean))]; const ord = (cfg || []).filter(Boolean); return [...ord, ...used.filter((c) => !ord.includes(c))]; };
export default function RadioView({ radio: r, at }) {
  const [adding, setAdding] = useState(false);
  const [edit, setEdit] = useState(null);
  const [full, setFull] = useState(false);
  const [orga, setOrga] = useState(false);
  const [q, setQ] = useState("");
  const sel = useSel();
  const cur = r.pl; const i = r.info;
  const picked = r.list.filter((p) => sel.has(p.id));
  const cfgCats = at?.config?.radio_cats; const cats = catsDe(r, cfgCats);
  const saveCats = (l) => at?.saveConfig({ radio_cats: l });
  const merge = async () => {
    if (picked.length < 2) return toast.error("Choisis au moins 2 playlists à fusionner");
    const name = (await labPrompt("Nom de la nouvelle playlist", picked.map((p) => p.title).join(" + ").slice(0, 60))); if (!name || !name.trim()) return;
    const t = toast.loading("Fusion des playlists…");
    const vids = [...new Set((await Promise.all(picked.map(idsOf))).flat())];
    toast.dismiss(t);
    if (!vids.length) return toast.error("Aucun morceau trouvé");
    r.save([...r.list, { id: Date.now().toString(36), title: name.trim(), url: `https://www.youtube.com/watch?v=${vids[0]}`, vids, thumb: thumb(vids[0]), color: picked[0].color, forme: "cd", cat: picked[0].cat || "" }]);
    toast.success(`CD gravé · ${vids.length} morceaux${vids.length > 200 ? " (200 lus à la suite)" : ""}`); sel.clear();
  };
  const delMany = async () => {
    if (!(await labConfirm(`Supprimer ${picked.length} playlist(s) ?`))) return;
    if (cur && sel.has(cur.id)) r.stop();
    r.save(r.list.filter((p) => !sel.has(p.id))); toast.success("Supprimées"); sel.clear();
  };
  const hero = cur ? artOf(cur, i.vid) : coverOf(r.list[0]);
  const n = norm(q.trim());
  const vis = (p) => !n || norm(`${p.title} ${p.cat || ""}`).includes(n);
  const favs = r.list.filter((p) => p.fav && vis(p));
  const etageres = [...(favs.length ? [["@fav", "Favoris", favs]] : []), ...cats.map((c) => [c, c, r.list.filter((p) => p.cat === c && vis(p))]), ["", "Sans catégorie", r.list.filter((p) => !p.cat && vis(p))]].filter(([k, , l]) => l.length || (k && k !== "@fav" && !n));
  const tri = (l) => [...l.filter((p) => p.fav), ...l.filter((p) => !p.fav)];
  return (
    <section className="at-view rd-view" style={{ "--rc": cur?.color || r.list[0]?.color || "var(--brand)" }} data-testid="radio-view">
      <RadioNx r={r} artOf={artOf} coverOf={coverOf} onFull={() => setFull(true)} onAdd={() => { setAdding(true); setTimeout(() => document.querySelector(".rd-add, .rd-view form")?.scrollIntoView({ behavior: "smooth", block: "center" }), 80); }}
        menuFor={(p) => () => ({ title: p.title, entries: [
          { label: cur?.id === p.id ? "Dans le lecteur" : "Mettre dans le lecteur", onClick: () => r.play(p) },
          { label: p.fav ? "Retirer du chargeur" : "Ajouter au chargeur", onClick: () => r.save(r.list.map((x) => (x.id === p.id ? { ...x, fav: !x.fav } : x))) },
          { label: "Modifier (pochette, nom, catégorie…)", onClick: () => setEdit(p) },
          "-",
          { label: "Retirer", danger: true, onClick: async () => { if (await labConfirm(`Retirer « ${p.title} » ?`)) { if (cur?.id === p.id) r.stop(); r.save(r.list.filter((x) => x.id !== p.id)); } } },
        ] })} />
      {cur && (i.ids?.length > 1 || !r.kept()) && <div className="rd-sous">
        {!r.kept() && <button className="rd-btn sm ghost" onClick={r.keep} data-testid="radio-hero-keep"><IoAdd size={15} /> Ajouter à ma radio</button>}
        {i.ids?.length > 1 && <aside className="rd-face" aria-label="La face en cours"><p className="rd-face-h mono"><span>{cur.forme === "cd" ? "LE CD" : "FACE A"}</span><span>{i.ids.length} TITRES</span></p><Queue r={r} compact /></aside>}
      </div>}

      <RadioYt r={r} q={q} setQ={setQ} />
      <div className="rd-sec-h"><h2>Tes étagères</h2><div className="rd-sec-a">{r.list.length > 1 && <SelBtn sel={sel} className="rd-btn sm ghost" />}<button className="rd-btn sm ghost" onClick={() => setOrga(true)} data-testid="radio-orga"><IoListOutline size={15} /> Organiser</button><button className="rd-btn sm" onClick={() => setAdding((v) => !v)} data-testid="radio-add"><IoAdd size={15} /> Ajouter une playlist</button></div></div>
      {adding && <AddForm r={r} cats={cats} onDone={() => setAdding(false)} />}
      {!r.list.length && !adding && <p className="rd-empty">Ajoute une playlist (un lien YouTube) : elle prendra sa place sur une étagère, en vinyle ou en CD gravé.</p>}
      {etageres.map(([k, nom, l]) => (
        <section key={k || "@sans"} className="rd-etag" data-testid={`radio-etag-${k || "sans"}`}>
          <div className="rd-etag-h"><h3>{nom}</h3><small className="mono">{l.length} DISQUE{l.length > 1 ? "S" : ""}</small></div>
          <div className="rd-rang">{tri(l).map((p, kk) => (p.forme === "cd" ? <CdCard key={p.id} p={p} k={kk} r={r} on={cur?.id === p.id} onEdit={() => setEdit(p)} sel={sel} /> : <PlCard key={p.id} p={p} k={kk} r={r} on={cur?.id === p.id} onEdit={() => setEdit(p)} sel={sel} />))}
            {!l.length && <p className="rd-empty">Étagère vide : range un disque ici depuis sa fiche (clic droit).</p>}</div>
        </section>))}
      <BulkBar sel={sel} all={r.list.map((p) => p.id)}>
        <button onClick={merge} data-testid="radio-bulk-merge"><IoInfinite size={14} /> Graver en un CD</button>
        <button className="danger" onClick={delMany} data-testid="radio-bulk-delete"><IoTrashOutline size={14} /> Supprimer</button>
      </BulkBar>
      <AlbumsShelf radio={r} />
      {edit && <PlEditor p={edit} r={r} cats={cats} onClose={() => setEdit(null)} />}
      {orga && <Organiser r={r} cats={cats} save={saveCats} onClose={() => setOrga(false)} />}
      {full && cur && createPortal(<RadioFull r={r} art={hero} onClose={() => setFull(false)} />, document.querySelector(".at-root") || document.body)}
    </section>
  );
}

// Organiser les étagères : renommer, ranger dans l'ordre voulu, ajouter, retirer (les disques d'une étagère retirée restent, sans catégorie)
function Organiser({ r, cats, save, onClose }) {
  const [l, setL] = useState(cats); const [neuf, setNeuf] = useState("");
  const renomme = (k, v) => setL(l.map((c, j) => (j === k ? v : c)));
  const ok = () => { const ren = {}; cats.forEach((c, j) => { if (l[j] !== undefined && l[j] !== c) ren[c] = l[j].trim(); });
    const finale = l.map((c) => c.trim()).filter(Boolean); const gone = cats.filter((c) => !l.includes(c) && !(c in ren));
    if (Object.keys(ren).length || gone.length) r.save(r.list.map((p) => (p.cat in ren ? { ...p, cat: ren[p.cat] } : gone.includes(p.cat) ? { ...p, cat: "" } : p)));
    save(finale); onClose(); };
  const bouge = (k, d) => { const j = k + d; if (j < 0 || j >= l.length) return; const n = [...l]; [n[k], n[j]] = [n[j], n[k]]; setL(n); };
  return (
    <div className="rd-modal" onClick={onClose} data-testid="radio-orga-dlg"><div className="rd-modal-in rd-orga" onClick={(e) => e.stopPropagation()}>
      <div className="rd-modal-f"><p className="mono rd-eye">TES ÉTAGÈRES</p><h3>Organiser</h3>
        <ol className="rd-orga-l">{l.map((c, k) => <li key={k}><input value={c} onChange={(e) => renomme(k, e.target.value)} aria-label="Nom de l'étagère" /><small className="mono">{r.list.filter((p) => p.cat === cats[k]).length}</small>
          <button className="rd-ic" disabled={!k} onClick={() => bouge(k, -1)} aria-label="Monter"><IoChevronDown size={15} style={{ transform: "rotate(180deg)" }} /></button><button className="rd-ic" disabled={k === l.length - 1} onClick={() => bouge(k, 1)} aria-label="Descendre"><IoChevronDown size={15} /></button><button className="rd-ic" onClick={() => setL(l.filter((_, j) => j !== k))} aria-label="Retirer l'étagère"><IoClose size={15} /></button></li>)}</ol>
        <form className="rd-add" onSubmit={(e) => { e.preventDefault(); if (neuf.trim() && !l.includes(neuf.trim())) { setL([...l, neuf.trim()]); setNeuf(""); } }}><input value={neuf} onChange={(e) => setNeuf(e.target.value)} placeholder="Nouvelle étagère (Calme, Écriture…)" data-testid="radio-orga-new" /><button className="rd-btn sm" type="submit"><IoAdd size={14} /> Ajouter</button></form>
        <div className="rd-modal-a"><button className="rd-btn ghost sm" onClick={onClose}>Annuler</button><button className="rd-btn sm" onClick={ok} data-testid="radio-orga-save">Enregistrer</button></div></div>
    </div></div>
  );
}

const titles = (() => { try { return JSON.parse(localStorage.getItem("nx-yt-titles")) || {}; } catch (_) { return {}; } })();
const loadTitles = async (ids) => {
  const miss = [...new Set(ids.filter((v) => !titles[v]?.title))];
  for (let k = 0; k < miss.length; k += 100) {
    try { Object.assign(titles, await atelierApi.ytTitles(miss.slice(k, k + 100).join(","))); } catch (_) {}
  }
  try { localStorage.setItem("nx-yt-titles", JSON.stringify(titles)); } catch (_) {}
};
const norm = (s = "") => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const match = (v, q) => norm(`${titles[v]?.title} ${titles[v]?.author}`).includes(norm(q));

// Recherche YouTube directement dans la radio : écoute en un clic ou ajoute à tes playlists.
function RadioYt({ r, q, setQ }) {
  const [res, setRes] = useState(null); const [busy, setBusy] = useState(false);
  const have = new Set(r.list.map((p) => vidOf(p.url)).filter(Boolean));
  const go = async (e) => { e.preventDefault(); if (!q.trim()) return; setBusy(true); try { setRes(await atelierApi.ytSearch(q.trim())); } catch (_) { toast.error("Recherche impossible"); } setBusy(false); };
  const playNow = (v) => r.play({ id: "yt" + v.id, url: `https://www.youtube.com/watch?v=${v.id}`, title: v.title, thumb: thumb(v.id) });
  const add = (v) => { if (have.has(v.id)) return; r.save([...r.list, { id: Date.now().toString(36), url: `https://www.youtube.com/watch?v=${v.id}`, title: v.title, thumb: thumb(v.id) }]); toast.success("Ajouté à la radio"); };
  return (
    <div className="rd-yt rd-cherche" data-testid="radio-ytsearch">
      <form className="rd-yt-form" onSubmit={go} role="search"><IoSearch size={18} /><input value={q} onChange={(e) => { setQ(e.target.value); if (!e.target.value) setRes(null); }} placeholder="Filtrer tes disques, ou chercher un son sur YouTube (Entrée)" data-testid="radio-ytsearch-input" />{(res || q) && <button type="button" className="rd-ic" onClick={() => { setRes(null); setQ(""); }} aria-label="Effacer"><IoClose size={16} /></button>}<button className="rd-btn sm" disabled={busy || !q.trim()} data-testid="radio-ytsearch-go"><IoLogoYoutube size={15} /> {busy ? "…" : "YouTube"}</button></form>
      {res && <div className="rd-yt-grid">{res.map((v) => (
        <div key={v.id} className="rd-yt-card" data-testid={`radio-ytres-${v.id}`}>
          <span className="th" style={{ backgroundImage: `url(${thumb(v.id)})` }} onClick={() => playNow(v)}>{v.length && <em>{v.length}</em>}<span className="pl"><IoPlay size={20} /></span></span>
          <b title={v.title}>{v.title}</b><small>{v.author}{v.date ? ` · ${v.date}` : ""}</small>
          <button className={"rd-yt-add" + (have.has(v.id) ? " on" : "")} disabled={have.has(v.id)} onClick={() => add(v)} data-testid={`radio-ytadd-${v.id}`}>{have.has(v.id) ? <><IoCheckmark size={14} /> Dans la radio</> : <><IoAdd size={14} /> Ajouter</>}</button>
        </div>))}
        {!res.length && <p className="rd-empty">Aucun résultat.</p>}
      </div>}
    </div>
  );
}

// Plein écran : une platine. La pochette, le disque qui en sort et tourne, le bras qui se pose quand la musique joue.
// L'essentiel seulement : lecture, précédent, suivant, aléatoire, volume, à suivre. Échap pour sortir.
// le bord du plateau : deux rangées de points, réguliers comme sur une platine de DJ
const D3_DOTS = [47.2, 45.9].flatMap((rr, j) => Array.from({ length: 96 }, (_, k) => { const a = ((k + j * 0.5) / 96) * Math.PI * 2; return <circle key={j + "-" + k} cx={(50 + rr * Math.cos(a)).toFixed(2)} cy={(50 + rr * Math.sin(a)).toFixed(2)} r=".42" fill="#1c1c1f" />; }));
function RadioFull({ r, art, onClose }) {
  const i = r.info; const box = useRef(null); const sleeve = useRef(null); const [q, setQ] = useState(false); const [bac, setBac] = useState(false); const bacR = useRef(false); bacR.current = bac; const [bacF, setBacF] = useState("tout"); const bacRow = useRef(null); const [bord, setBord] = useState([false, false]);
  const bacBord = () => { const e = bacRow.current; if (e) setBord([e.scrollLeft > 4, e.scrollLeft + e.clientWidth < e.scrollWidth - 4]); };
  useEffect(() => { if (!bac) return; const t = setTimeout(bacBord, 60); const e = bacRow.current; if (e) e.scrollLeft = 0; window.addEventListener("resize", bacBord); return () => { clearTimeout(t); window.removeEventListener("resize", bacBord); }; }, [bac, bacF]); // eslint-disable-line react-hooks/exhaustive-deps
  const bacPas = (d) => { const e = bacRow.current; if (e) e.scrollBy({ left: d * e.clientWidth * 0.85, behavior: "smooth" }); }; const { t: tt = 0, d: dd = 0 } = r.info; const pr = dd ? Math.min(1, tt / dd) : 0;
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") { if (bacR.current) { setBac(false); return; } onClose(); } if (e.key === " ") { e.preventDefault(); r.toggle(); } if (e.key === "ArrowRight") r.next(); if (e.key === "ArrowLeft") r.prev(); };
    // toute la page passe en plein écran (pas seulement la platine) : le lecteur YouTube reste ainsi visible
    window.addEventListener("keydown", k); try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch (_) {}
    return () => { window.removeEventListener("keydown", k); try { if (document.fullscreenElement) document.exitFullscreen?.(); } catch (_) {} };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // YouTube demande que la vidéo reste visible pendant qu'elle joue : elle a sa place à elle, un écran à côté de la platine (au moins 200 de haut)
  useEffect(() => {
    const doc = document.documentElement; let raf = 0;
    const place = () => { raf = 0; const b = sleeve.current?.getBoundingClientRect(); if (!b) return; doc.style.setProperty("--rfx", b.left + "px"); doc.style.setProperty("--rfy", b.top + "px"); doc.style.setProperty("--rfw", b.width + "px"); doc.style.setProperty("--rfh", b.height + "px"); };
    const ask = () => { if (!raf) raf = requestAnimationFrame(place); };
    // la pochette peut bouger (titre plus long, liste « À suivre », plein écran) : le lecteur la suit
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(ask) : null; if (ro && box.current) { ro.observe(box.current); box.current.querySelectorAll(".rd-deck,.rd-full-txt,.d3-clip").forEach((e) => ro.observe(e)); }
    document.body.classList.add("rd-fullyt"); place(); const t = setInterval(place, 700); window.addEventListener("resize", ask); document.addEventListener("fullscreenchange", ask);
    return () => { document.body.classList.remove("rd-fullyt"); clearInterval(t); ro?.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("resize", ask); document.removeEventListener("fullscreenchange", ask); };
  }, []);
  const yt = art && /ytimg\.com/.test(art);
  // en fond, l'image en grand : pour YouTube, la miniature en haute définition si elle existe (sinon celle de la liste)
  const [bg, setBg] = useState(art);
  useEffect(() => { setBg(art); if (!yt) return undefined; const hd = art.replace(/\/(hq|mq|sd)?default\.jpg.*$/, "/maxresdefault.jpg"); if (hd === art) return undefined;
    let live = true; const im = new Image(); im.onload = () => { if (live && im.naturalWidth > 200) setBg(hd); }; im.src = hd; return () => { live = false; }; }, [art, yt]);
  const hdBg = bg && bg !== art;
  return (
    <div className={"rd-full rd-full2 rd-full3" + (r.playing ? " on" : "") + (yt && !hdBg ? " bg-yt" : "")} ref={box} style={{ "--art": art ? `url(${art})` : "none", "--bg": bg ? `url(${bg})` : "none", "--rc": r.pl?.color || "var(--brand)" }} data-testid="radio-fullscreen">
      <div className="rd-full-bg" aria-hidden="true" /><div className="rd-full-glow" aria-hidden="true" /><i className="rd-full-light" aria-hidden="true" />
      <span className="rd-motes" aria-hidden="true">{Array.from({ length: 14 }, (_, k) => <i key={k} style={{ "--k": k }} />)}</span>
      <i className="rd-full-grain" aria-hidden="true" />
      <button className="rd-full-x" onClick={onClose} aria-label="Quitter le plein écran" data-testid="radio-full-close"><IoClose size={22} /></button>
      <div className="d3-clip" ref={sleeve} aria-label="Le clip" />
      <div className="rd-deck rd-deck4">
        <span className="d4-body" aria-hidden="true" />
        <span className="d4-platter" aria-hidden="true"><i className="d4-dots" /><i className="d4-dots d4-dots2" /><i className={"d4-lamp" + (r.playing ? " on" : "")} /></span>
        <svg className="d4-prog" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49.4" className="d4-prog-bg" /><circle cx="50" cy="50" r="49.4" className="d4-prog-on" style={{ strokeDasharray: `${(pr * 310.4).toFixed(1)} 400` }} /></svg>
        <span className={"d4-disc" + (r.playing ? " spin" : "")} aria-hidden="true">
          <span className={"d4-art" + (yt && !hdBg ? " yt" : "")} style={bg ? { backgroundImage: `url(${bg})` } : undefined} />
          <i className="d4-grooves" /><i className="d4-bands" /><i className="d4-gloss" /><i className="d4-spindle" />
        </span>
        <span className={"d4-arm" + (r.playing ? " on" : "")} aria-hidden="true"><i className="d4-weight" /><i className="d4-rod" /><i className="d4-head"><em /></i></span>
        <span className="d4-base" aria-hidden="true"><i /></span>
        <i className="d4-rest" aria-hidden="true" />
        <p className="d4-meta" aria-hidden="true"><b>{i.author || r.pl?.title}</b><span>{i.title || ""}</span></p>
        <button className={"d4-start" + (r.playing ? " on" : "")} onClick={r.toggle} aria-label={r.playing ? "Arrêter le disque" : "Lancer le disque"} data-testid="radio-full-start"><span>START<br />STOP</span></button>
        <span className="d4-speed" aria-hidden="true"><i className="on">33</i><i>45</i></span>
        <span className="d4-pitch" aria-hidden="true"><i className="d4-pitch-k" /><small>PITCH</small></span>
        <b className="d4-brand" aria-hidden="true">NEXUS <span>DD-1</span></b>
      </div>
      <div className="rd-full-txt">
        <p className="mono rd-eye"><span className={"rd-live" + (r.playing ? " on" : "")} /> {r.playing ? "EN ONDE" : "EN PAUSE"}{i.n ? ` · ${(i.i || 0) + 1} / ${i.n}` : ""}</p>
        <h1>{i.title || r.pl?.title}</h1>
        <p className="rd-sub">{i.author ? `${i.author} · ` : ""}{r.pl?.title}</p>
        <Progress r={r} />
        <div className="rd-full-ctl">
          <button className={"rd-ic" + (r.shuffle ? " on" : "")} onClick={() => r.setShuffle(!r.shuffle)} title="Aléatoire" data-testid="radio-full-shuffle"><IoShuffle size={20} /></button>
          <button className="rd-ic" onClick={r.prev} title="Précédent"><IoPlaySkipBack size={24} /></button>
          <button className="rd-full-play" onClick={r.toggle} data-testid="radio-full-toggle">{r.playing ? <IoPause size={34} /> : <IoPlay size={34} />}</button>
          <button className="rd-ic" onClick={r.next} title="Suivant"><IoPlaySkipForward size={24} /></button>
          <button className={"rd-ic" + (q ? " on" : "")} onClick={() => setQ(!q)} title="À suivre" data-testid="radio-full-queue"><IoListOutline size={21} /></button>
          <button className={"rd-ic" + (bac ? " on" : "")} onClick={() => setBac(!bac)} title="Changer de disque" aria-label="Changer d'album ou de playlist" data-testid="radio-full-bac"><IoAlbumsOutline size={21} /></button>
        </div>
        <div className="rd-full-vol"><button className="rd-ic" onClick={r.mute}>{r.muted ? <IoVolumeMute size={18} /> : <IoVolumeHigh size={18} />}</button><input className="rd-vol" type="range" min="0" max="100" value={r.muted ? 0 : r.vol} onChange={(e) => r.setVol(+e.target.value)} style={{ "--p": (r.muted ? 0 : r.vol) + "%" }} /></div>
      </div>
      {q && <aside className="rd-full-q" data-testid="radio-full-queue-panel"><Queue r={r} /></aside>}
      {/* le bac à disques : on feuillette ses albums et playlists sans quitter la platine ; un toucher pose le disque */}
      {bac && <div className="rd-bac" role="dialog" aria-label="Changer de disque" data-testid="radio-full-bac-panel">
        {(() => { const cats = [...new Set(r.list.map((p) => p.cat).filter(Boolean))]; const nf = r.list.filter((p) => p.fav).length;
          const filtres = [["tout", "Tout"], ...(nf ? [["fav", "Favoris"]] : []), ...(r.list.some((p) => p.forme === "cd") ? [["vinyle", "Vinyles"], ["cd", "CD gravés"]] : []), ...cats.map((c) => ["c:" + c, c])];
          const f = filtres.some(([k]) => k === bacF) ? bacF : "tout";
          const vus = r.list.filter((p) => f === "tout" || (f === "fav" ? p.fav : f === "vinyle" ? p.forme !== "cd" : f === "cd" ? p.forme === "cd" : p.cat === f.slice(2)));
          const liste = [...vus.filter((p) => p.fav), ...vus.filter((p) => !p.fav)];
          return <>
        <div className="rd-bac-h"><span className="mono">CHANGER DE DISQUE · {liste.length}</span><button className="rd-ic" onClick={() => setBac(false)} aria-label="Fermer le bac"><IoClose size={18} /></button></div>
        {filtres.length > 1 && <nav className="rd-bac-f" aria-label="Filtrer les disques">{filtres.map(([k, l]) => <button key={k} className={f === k ? "on" : ""} aria-pressed={f === k} onClick={() => setBacF(k)} data-testid={`radio-full-bac-f-${k}`}>{k === "fav" && <IoStar size={11} />}{l}</button>)}</nav>}
        <div className="rd-bac-wrap">
        {bord[0] && <button className="rd-bac-fl g" onClick={() => bacPas(-1)} aria-label="Disques précédents" data-testid="radio-full-bac-prev"><IoChevronBack size={20} /></button>}
        {bord[1] && <button className="rd-bac-fl d" onClick={() => bacPas(1)} aria-label="Disques suivants" data-testid="radio-full-bac-next"><IoChevronForward size={20} /></button>}
        <div className="rd-bac-row" ref={bacRow} onScroll={bacBord}>{liste.map((p) => { const c = coverOf(p); const on = r.pl?.id === p.id; return (
          <button key={p.id} className={"rd-bac-d" + (on ? " on" : "")} style={{ "--rc": p.color || "var(--brand)" }} onClick={() => { if (!on) r.play(p); setBac(false); }} aria-label={(on ? "Dans le lecteur : " : "Mettre ") + p.title} data-testid={`radio-full-bac-${p.id}`}>
            <span className={"rd-bac-cov" + (c && /ytimg\.com/.test(c) ? " yt" : "")} style={c ? { backgroundImage: `url(${c})` } : undefined}>{!c && <b>{(p.title || "?").slice(0, 1)}</b>}</span>
            <span className="rd-bac-t">{p.fav && <IoStar size={10} className="rd-bac-st" aria-label="Favori" />}{p.title}</span>{on && <small className="mono">DANS LE LECTEUR</small>}
          </button>); })}{!liste.length && <p className="rd-bac-vide">Aucun disque ici.</p>}</div></div></>; })()}
      </div>}
    </div>
  );
}

export function Queue({ r, compact = false }) {
  const { ids = [], i = 0, vid } = r.info;
  const [, tick] = useState(0);
  const [q, setQ] = useState("");
  const box = useRef(null);
  useEffect(() => { loadTitles(ids).then(() => tick((x) => x + 1)); }, [ids.join(",")]); // eslint-disable-line
  useEffect(() => { if (!q) box.current?.querySelector(".on")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [i, q]);
  if (!ids.length) return <p className="rd-empty">La file apparaît dès que la playlist joue.</p>;
  const rows = ids.map((v, k) => ({ v, k })).filter(({ v }) => !q.trim() || match(v, q));
  return (
    <>
      {!compact && <input className="rd-qsearch" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher dans la file…" data-testid="radio-queue-search" />}
      <ol className="rd-queue" ref={box} data-testid="radio-queue">
        {rows.map(({ v, k }) => (
          <li key={v + k} className={(v === vid ? "on" : "") + (k < i ? " past" : "")} onClick={() => r.jump(k)} data-testid={`radio-queue-item-${k}`}>
            <span className="n mono">{v === vid && r.playing ? <span className="rd-eq"><i /><i /><i /></span> : k + 1}</span>
            <img src={thumb(v, "default")} alt="" loading="lazy" />
            <span className="t"><b>{titles[v]?.title || "…"}</b><small>{titles[v]?.author || ""}</small></span>
          </li>
        ))}
      </ol>
    </>
  );
}

// La fiche d'un disque (clic droit) : son nom, sa forme (vinyle ou CD gravé), son étagère, favori, sa couleur,
// et la pochette avec le même choix d'image que partout dans la Station (glisser, importer, coller un lien, chercher ailleurs)
function PlEditor({ p, r, cats = [], onClose }) {
  const [title, setTitle] = useState(p.title); const [color, setColor] = useState(p.color || "#3f86ff"); const [cover, setCover] = useState(p.cover || ""); const [cat, setCat] = useState(p.cat || "");
  const [forme, setForme] = useState(p.forme || "vinyle"); const [fav, setFav] = useState(!!p.fav); const [img, setImg] = useState(false);
  const save = () => { r.save(r.list.map((x) => (x.id === p.id ? { ...x, title: title.trim() || x.title, color, cover, cat: cat.trim(), forme, fav } : x))); onClose(); };
  const c = cover ? imgSrc(cover) : p.thumb || thumb(vidOf(p.url));
  return (
    <div className="rd-modal" onClick={onClose} data-testid="radio-editor">
      <div className="rd-modal-in" onClick={(e) => e.stopPropagation()} style={{ "--rc": color }}>
        <div className={"rd-cov" + (forme === "cd" ? " cd" : "")} style={c ? { backgroundImage: `url(${c})` } : undefined} onClick={() => setImg(true)}>
          {!c && <span className="rd-cov-k">{title.slice(0, 2)}</span>}
          <span className="rd-cov-edit"><IoImageOutline size={20} /> Changer la pochette</span>
        </div>
        <div className="rd-modal-f">
          <label>Nom<input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && save()} data-testid="radio-editor-title" /></label>
          <span className="rd-lab">Sa forme sur l'étagère</span>
          <span className="rd-forme" role="radiogroup">{[["vinyle", "Vinyle"], ["cd", "CD gravé"]].map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={forme === k} className={forme === k ? "on" : ""} onClick={() => setForme(k)} data-testid={`radio-forme-${k}`}>{l}</button>)}</span>
          <label>Étagère<select value={cat} onChange={(e) => setCat(e.target.value)} data-testid="radio-editor-cat"><option value="">Sans catégorie</option>{[...new Set([...cats, ...RD_CATS])].map((x) => <option key={x} value={x}>{x}</option>)}</select></label>
          <label>Couleur d'ambiance<span className="rd-colors">{["#3f86ff", "#ff3b5c", "#ffb020", "#2ecc8f", "#a35cff", "#ff6a3c", "#e2e7ef"].map((x) => <i key={x} className={x === color ? "on" : ""} style={{ background: x }} onClick={() => setColor(x)} />)}<input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></span></label>
          <button type="button" className={"rd-btn ghost sm rd-fav-b" + (fav ? " on" : "")} onClick={() => setFav(!fav)} aria-pressed={fav} data-testid="radio-editor-fav">{fav ? "★ Dans tes favoris" : "☆ Mettre en favori"}</button>
          {cover && <button className="rd-btn ghost sm" onClick={() => setCover("")}>Revenir à la pochette d'origine</button>}
          <div className="rd-modal-a"><button className="rd-btn ghost sm" onClick={onClose}>Annuler</button><button className="rd-btn sm" onClick={save} data-testid="radio-editor-save">Enregistrer</button></div>
        </div>
      </div>
      {img && <CoverDialog b={{ id: p.id, title: title || "Pochette", room: "cinema", format: "livre" }} current={cover} onSave={(u) => { if (u) setCover(u); setImg(false); }} onClose={() => setImg(false)} root={document.body} />}
    </div>
  );
}

// Ajouter une playlist : un lien YouTube, un nom, sa forme sur l'étagère, et son étagère
function AddForm({ r, cats = [], onDone }) {
  const [url, setUrl] = useState(""); const [title, setTitle] = useState(""); const [forme, setForme] = useState("vinyle"); const [cat, setCat] = useState("");
  const add = (e) => {
    e.preventDefault();
    if (!listOf(url) && !vidOf(url)) return toast.error("Colle un lien de playlist ou de vidéo YouTube");
    r.save([...r.list, { id: Date.now().toString(36), url: url.trim(), title: title.trim() || "Nouvelle playlist", forme, cat }]); toast.success("Rangée sur l'étagère"); onDone();
  };
  return (
    <form className="rd-add rd-add2" onSubmit={add} data-testid="radio-add-form">
      <input autoFocus value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Lien de la playlist (ou de la vidéo) YouTube" data-testid="radio-add-url" />
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Son nom (ex. Lo-fi d'écriture)" data-testid="radio-add-title" />
      <span className="rd-forme" role="radiogroup" aria-label="Sa forme">{[["vinyle", "Vinyle"], ["cd", "CD gravé"]].map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={forme === k} className={forme === k ? "on" : ""} onClick={() => setForme(k)}>{l}</button>)}</span>
      <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Son étagère" data-testid="radio-add-cat"><option value="">Sans catégorie</option>{[...new Set([...cats, ...RD_CATS])].map((x) => <option key={x} value={x}>{x}</option>)}</select>
      <button className="rd-btn sm" type="submit" data-testid="radio-add-save">Ranger</button>
      <button className="rd-ic" type="button" onClick={onDone} aria-label="Annuler"><IoClose size={18} /></button>
    </form>
  );
}

// Un CD gravé : le boîtier, le disque argenté qui dépasse, le nom écrit au feutre
function CdCard({ p, k, r, on, onEdit, sel }) {
  const c = p.cover ? imgSrc(p.cover) : "";
  const n = p.vids?.length;
  return (
    <div className={"rd-cdc2" + (sel.has(p.id) ? " bk-on" : "")} style={{ animationDelay: `${k * 40}ms` }} onContextMenu={(e) => { e.preventDefault(); onEdit(); }} data-testid={`radio-pl-${p.id}`}>
      <button type="button" className={"bk-case cdr" + (on ? " joue" : "")} style={{ "--bc": p.color || "var(--brand)" }} onClick={() => (sel.on ? sel.toggle(p.id) : on ? r.toggle() : r.play(p))} aria-label={`${p.title}, CD gravé : ${on && r.playing ? "pause" : "écouter"}. Clic droit : la fiche`} data-testid={`radio-pl-play-${p.id}`}>
        <span className="bk-in">
          <span className="bk-dw"><span className="bk-well" /><span className={"bk-cd r" + (on && r.playing ? " spin" : "")}>{c && <span className="face" style={{ backgroundImage: `url(${c})` }} />}<span className="mk">{p.title}</span></span></span>
          <span className="bk-lab"><span className="hw">{p.title}</span><span className="cr"><span>{n ? "Mix" : "Playlist YouTube"}</span><span>{p.cat ? p.cat + " · " : ""}{n ? `${n} titres` : "YouTube"}</span></span>{on && <span className="etat on">{r.playing ? "EN ONDE" : "EN PAUSE"}</span>}<span className="logo">CD-R</span></span>
        </span>
        {sel.on && <span className="bk-selbox">{sel.has(p.id) ? "✓" : ""}</span>}
        {p.fav && <span className="rd-favm" aria-label="Favori">★</span>}
      </button>
      <div className="rd-card-a"><button className="rd-ic" onClick={onEdit} title="La fiche (ou clic droit)" data-testid={`radio-pl-edit-${p.id}`}><IoPencil size={14} /></button></div>
    </div>
  );
}

function PlCard({ p, k, r, on, onEdit, sel }) {
  const c = coverOf(p);
  return (
    <div className={"rd-card" + (on ? " on" : "") + (sel.has(p.id) ? " bk-on" : "")} style={{ animationDelay: `${k * 40}ms`, "--rc": p.color || "var(--brand)" }} onContextMenu={(e) => { e.preventDefault(); onEdit(); }} data-testid={`radio-pl-${p.id}`}>
      <div className="rd-obj">
      <span className={"rd-vin" + (on && r.playing ? " spin" : "")} aria-hidden="true" style={c ? { "--va": `url(${c})` } : undefined}><i /></span>
      <div className={"rd-cov" + (c && /ytimg\.com/.test(c) ? " yt" : "")} style={c ? { "--cv": `url(${c})` } : undefined} onClick={() => (sel.on ? sel.toggle(p.id) : on ? r.toggle() : r.play(p))}>
        {sel.on && <span className="bk-selbox" data-testid={`radio-pl-sel-${p.id}`}>{sel.has(p.id) ? "✓" : ""}</span>}
        {!c && <span className="rd-cov-k">{p.title.slice(0, 2)}</span>}
        <button className="rd-cov-play" data-testid={`radio-pl-play-${p.id}`}>{on && r.playing ? <IoPause size={22} /> : <IoPlay size={22} />}</button>
        {on && r.playing && <span className="rd-eq"><i /><i /><i /></span>}
        {p.fav && <span className="rd-favm" aria-label="Favori">★</span>}
      </div>
      </div>
      <div className="rd-card-t" onDoubleClick={onEdit}>{p.title}</div>
      <small className="rd-card-n">{p.vids?.length ? `${p.vids.length} morceau${p.vids.length > 1 ? "x" : ""}` : "Playlist YouTube"}{p.cat ? ` · ${p.cat}` : ""}</small>
      <div className="rd-card-a">
        <button className="rd-ic" onClick={onEdit} title="Modifier (ou clic droit)" data-testid={`radio-pl-edit-${p.id}`}><IoPencil size={14} /></button>
        <button className="rd-ic" onClick={() => { if (on) r.stop(); r.save(r.list.filter((x) => x.id !== p.id)); }} title="Supprimer" data-testid={`radio-pl-del-${p.id}`}><IoTrashOutline size={15} /></button>
      </div>
    </div>
  );
}
