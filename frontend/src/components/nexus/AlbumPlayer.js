import { useEffect, useState } from "react";
import { IoClose, IoPlay, IoPause, IoPlaySkipForward, IoPlaySkipBack, IoLockClosed, IoVideocamOutline, IoCheckmark, IoChevronDown, IoDownloadOutline, IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { toast } from "sonner";
import { resolveVideoEmbed } from "@/lib/video";
import { useAlbum, jouer, suivant, basculer, chercher, finVue, reduire, arreter, telecharger } from "@/lib/albumStore";
import "@/components/nexus/album.css";

// Le lecteur d'un album : la pochette et son disque, les titres, le mot de l'artiste, les paroles, les crédits et les clips.
// Sans achat, chaque titre se laisse écouter en extrait (30 s, choisi par l'artiste) ; un titre peut aussi s'acheter seul.
// La lecture vit dans albumStore : on peut réduire le lecteur, la musique continue partout dans la Station.
export const mmss = (s) => { s = Math.max(0, Math.round(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const euros = (v) => `${Number(v || 0).toFixed(2).replace(".", ",")} €`;
const ytId = (u) => (u || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1] || "";

export default function AlbumPlayer({ locked, onBuyAlbum, onBuyTrack, onSubscribe, buying, sfx }) {
  const st = useAlbum(); const { item, cover, accent, cur, playing, t, d, mode, fin } = st;
  const [tab, setTab] = useState("titres");
  const [clip, setClip] = useState(null);
  const [vu, setVu] = useState(null); // le titre dont on lit l'histoire
  useEffect(() => { if (st.err) toast.error(st.err); }, [st.err]);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") (clip ? setClip(null) : reduire()); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [clip]);
  if (!item) return null;
  const tracks = (item.tracks || []).filter((x) => x.title || x.has_audio);
  const total = tracks.reduce((n, x) => n + (x.duration || 0), 0);
  const clips = tracks.filter((x) => x.clip_url);
  const notes = tracks.filter((x) => x.note);
  const tr = tracks[cur];
  const hist = tracks.find((x) => x.id === vu) || (tr?.note ? tr : notes[0]);
  const extrait = mode && !mode.entier;
  const etat = (x) => (!x.locked ? (x.owned ? "acheté" : "") : x.price_eur > 0 ? "prix" : "extrait");
  const peutDl = (x) => x.has_audio && (item.owned || x.owned);
  const dl = async (x) => { try { await telecharger(item.id, x.id); } catch (e) { toast.error(e?.response?.data?.detail || "Téléchargement impossible"); } };
  const seek = (e) => { const r = e.currentTarget.getBoundingClientRect(); chercher((e.clientX - r.left) / r.width); };
  const go = (i) => { sfx?.("select"); if (i === cur) basculer(); else jouer(i); };

  return (
    <div className={"alb" + (playing ? " joue" : "")} role="dialog" aria-modal="true" aria-label={`Album ${item.title}`} style={accent ? { "--alb-a": accent } : undefined} data-testid="album-player">
      {cover && <i className="alb-fond" style={{ backgroundImage: `url(${cover})` }} aria-hidden="true" />}
      <div className="alb-hd">
        <button type="button" className="alb-x" onClick={reduire} aria-label="Réduire : la musique continue" title="Réduire : la musique continue" data-testid="album-reduce"><IoChevronDown /></button>
        <button type="button" className="alb-x" onClick={arreter} aria-label="Arrêter et fermer" title="Arrêter et fermer" data-testid="album-close"><IoClose /></button>
      </div>
      <div className="alb-in">
        <section className="alb-platine" aria-label="La pochette">
          <div className="alb-poch">
            <span className="alb-disque" aria-hidden="true"><i style={cover ? { backgroundImage: `url(${cover})` } : undefined} /></span>
            <span className="alb-cov">{cover ? <img src={cover} alt="" /> : <b>{item.kanji || "音"}</b>}</span>
          </div>
          <p className="alb-k">ALBUM · {tracks.length} TITRE{tracks.length > 1 ? "S" : ""}{total ? ` · ${mmss(total)}` : ""}</p>
          <h2 className="alb-t">{item.title}</h2>
          {item.tagline && <p className="alb-s">{item.tagline}</p>}
          {locked && (onBuyAlbum || onSubscribe) && (
            <div className="alb-buy" data-testid="album-buy">
              <p>{tracks.some((x) => x.locked) ? "Tu écoutes des extraits. Débloque l'album pour tout écouter, avec les paroles." : "Débloque l'album pour l'avoir en entier."}{item.caches ? ` ${item.caches} titre${item.caches > 1 ? "s" : ""} de plus s'ouvre${item.caches > 1 ? "nt" : ""} avec lui.` : ""}</p>
              <div className="alb-buy-r">
                {onBuyAlbum && <button type="button" className="alb-b pri" onClick={onBuyAlbum} disabled={buying} data-testid="album-buy-all">L'album · {euros(item.price_eur)}</button>}
                {onSubscribe && <button type="button" className={"alb-b" + (onBuyAlbum ? "" : " pri")} onClick={onSubscribe}>L'abonnement</button>}
              </div>
            </div>
          )}
        </section>

        <section className="alb-droite">
          <div className="alb-tabs" role="tablist">
            {[["titres", "Titres"], ...(notes.length ? [["histoire", "L'histoire"]] : []), ["paroles", "Paroles"], ["credits", "Crédits"], ...(clips.length ? [["clips", `Clips · ${clips.length}`]] : [])].map(([k, l]) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => { sfx?.("nav"); setTab(k); }} data-testid={`album-tab-${k}`}>{l}</button>
            ))}
          </div>

          {tab === "titres" && (
            <ol className="alb-liste" data-testid="album-tracks">
              {tracks.map((x, i) => { const e = etat(x); return (
                <li key={x.id || i} className={(i === cur ? "cur" : "") + (x.locked ? " ferme" : "")}>
                  <button type="button" className="alb-l" onClick={() => go(i)} disabled={!x.has_audio} data-testid={`album-track-${i}`}>
                    <span className="n">{i === cur && playing ? <i className="alb-eq" aria-hidden="true"><b /><b /><b /></i> : String(i + 1).padStart(2, "0")}</span>
                    <span className="ti"><b>{x.title || `Titre ${i + 1}`}</b>
                      <small>{e === "acheté" ? <><IoCheckmark /> Acheté</> : e ? <><IoLockClosed /> Extrait 30 s</> : x.has_audio ? "En entier" : "Bientôt"}{x.clip_url ? <> · <IoVideocamOutline /> clip</> : null}</small></span>
                    <span className="du">{x.duration ? mmss(x.duration) : ""}</span>
                  </button>
                  {x.note && <button type="button" className="alb-mini-b" onClick={() => { setVu(x.id); setTab("histoire"); }} title="Le mot de l'artiste" aria-label={`L'histoire de « ${x.title} »`} data-testid={`album-note-${i}`}><IoChatbubbleEllipsesOutline /></button>}
                  {peutDl(x) && <button type="button" className="alb-mini-b" onClick={() => dl(x)} title="Télécharger" aria-label={`Télécharger « ${x.title} »`} data-testid={`album-dl-${i}`}><IoDownloadOutline /></button>}
                  {e === "prix" && <button type="button" className="alb-prix" onClick={() => onBuyTrack(x)} disabled={buying} data-testid={`album-buy-track-${i}`}>{euros(x.price_eur)}</button>}
                </li>
              ); })}
              {!tracks.length && <li className="alb-vide">Aucun titre pour l'instant.</li>}
            </ol>
          )}
          {tab === "histoire" && hist && (
            <div className="alb-paroles alb-hist" data-testid="album-histoire">
              {notes.length > 1 && <div className="alb-hist-nav">{notes.map((x) => <button key={x.id} type="button" className={x.id === hist.id ? "on" : ""} onClick={() => setVu(x.id)}>{x.title}</button>)}</div>}
              <p className="alb-k">LE MOT DE L'ARTISTE · {(hist.title || "").toUpperCase()}</p>
              <pre>{hist.note}</pre>
              {hist.has_audio && <button type="button" className="alb-b" onClick={() => go(tracks.indexOf(hist))}><IoPlay /> Écouter « {hist.title} »</button>}
            </div>
          )}
          {tab === "paroles" && (
            <div className="alb-paroles" data-testid="album-lyrics">
              {!tr ? <p className="alb-vide">Lance un titre : ses paroles s'affichent ici.</p>
                : tr.locked ? <p className="alb-vide"><IoLockClosed /> Les paroles de « {tr.title} » s'ouvrent avec le titre.</p>
                : tr.lyrics ? <><h3>{tr.title}</h3><pre>{tr.lyrics}</pre></> : <p className="alb-vide">Pas de paroles pour « {tr.title} ».</p>}
            </div>
          )}
          {tab === "credits" && (
            <div className="alb-credits" data-testid="album-credits">
              {(item.credits || []).length > 0 && <><h3>L'album</h3><ul>{item.credits.map((c, i) => <li key={i}><span>{c.role}</span><b>{c.name}</b></li>)}</ul></>}
              {tracks.filter((x) => x.credits).map((x) => <div key={x.id}><h3>{x.title}</h3><pre>{x.credits}</pre></div>)}
              {!(item.credits || []).length && !tracks.some((x) => x.credits) && <p className="alb-vide">Pas encore de crédits.</p>}
            </div>
          )}
          {tab === "clips" && (
            <div className="alb-clips" data-testid="album-clips">
              {clips.map((x) => { const id = ytId(x.clip_url); return (
                <button key={x.id} type="button" className="alb-clip" onClick={() => { if (playing) basculer(); setClip(x); }}>
                  <span className="im">{id ? <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" /> : <IoVideocamOutline />}<i><IoPlay /></i></span>
                  <b>{x.title}</b>
                </button>
              ); })}
            </div>
          )}
        </section>
      </div>

      <div className="alb-barre" data-testid="album-bar">
        <div className="alb-ctl">
          <button type="button" onClick={() => suivant(-1)} aria-label="Titre précédent" disabled={cur <= 0}><IoPlaySkipBack /></button>
          <button type="button" className="pp" onClick={basculer} aria-label={playing ? "Pause" : "Lecture"} data-testid="album-play">{playing ? <IoPause /> : <IoPlay />}</button>
          <button type="button" onClick={() => suivant(1)} aria-label="Titre suivant" disabled={cur >= tracks.length - 1}><IoPlaySkipForward /></button>
        </div>
        <div className="alb-pos">
          <p><b>{tr ? tr.title : "Prêt à écouter"}</b>{extrait && <em>EXTRAIT</em>}</p>
          <div className="alb-seek" onClick={seek} role="slider" aria-label="Position" aria-valuemin={0} aria-valuemax={Math.round(d)} aria-valuenow={Math.round(t)} tabIndex={0}><i style={{ width: d ? `${(t / d) * 100}%` : 0 }} /></div>
          <small>{mmss(t)} / {mmss(d || (tr && !extrait ? tr.duration : 0))}</small>
        </div>
      </div>

      {fin && tr && (
        <div className="alb-fin" role="status" data-testid="album-fin">
          <p>Fin de l'extrait de « {tr.title} ».</p>
          <div className="alb-buy-r">
            {tr.price_eur > 0 && <button type="button" className="alb-b pri" onClick={() => onBuyTrack(tr)} disabled={buying}>Ce titre · {euros(tr.price_eur)}</button>}
            {locked && onBuyAlbum && <button type="button" className="alb-b" onClick={onBuyAlbum} disabled={buying}>L'album · {euros(item.price_eur)}</button>}
            <button type="button" className="alb-b" onClick={() => { finVue(); suivant(1); }}>Extrait suivant</button>
          </div>
        </div>
      )}

      {clip && (
        <div className="alb-clipv" role="dialog" aria-label={`Clip ${clip.title}`} onClick={(e) => e.target === e.currentTarget && setClip(null)}>
          <div className="alb-clipf">
            {(() => { const v = resolveVideoEmbed(clip.clip_url, true); if (!v) return null; return v.type === "video"
              ? <video src={v.src} controls autoPlay playsInline />
              : <iframe title={`Clip ${clip.title}`} src={v.src} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />; })()}
            <button type="button" className="alb-x" onClick={() => setClip(null)} aria-label="Fermer le clip"><IoClose /></button>
          </div>
        </div>
      )}
    </div>
  );
}
