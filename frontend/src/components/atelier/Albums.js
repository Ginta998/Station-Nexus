import { useState } from "react";
import { IoPlay, IoPause, IoPlaySkipForward, IoClose, IoMusicalNotes } from "react-icons/io5";
import { useApp } from "@/context/AppContext";
import { ALBUMS_TOUS, albumCover, albumKeyOf, isAlbumId, fmtDur, albumAvail, hasTrack, albumForTheme } from "@/lib/albums";
import { useMusicStatus, useAlbumsMeta } from "@/components/AlbumBrowser";
import { pressMenu } from "@/components/atelier/ContextMenu";
import { osList, themeDef, useThemeState } from "@/lib/themeStore";

// Les albums de la Station, dans la Radio de l'Atelier : pochettes en vinyle, liste des morceaux,
// et le thème auquel chaque album est lié. La lecture passe par le lecteur de la Station (le même que le bouton ♪).
// les thèmes qui lancent l'album : ceux choisis par l'admin (Paramètres › Son, ou l'éditeur du thème), sinon les liens d'origine
const themeNames = (albumKey) => { let all = []; try { all = osList(); } catch (_) { all = []; } return all.filter((t) => albumForTheme(t.key, themeDef(t.key)) === albumKey).map((t) => t.name); };
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

export default function AlbumsShelf({ radio }) {
  const { playAlbum, albumTrack, ambienceId, appPlaying, muted, muteMusic, toggleMusic, nextAmbience, sfx } = useApp();

  const [open, setOpen] = useState(null);
  useMusicStatus(); useAlbumsMeta(); useThemeState();
  const ok = (a) => albumAvail(a);
  const cur = isAlbumId(ambienceId) ? albumKeyOf(ambienceId) : "";
  const on = (k) => cur === k && appPlaying && !muted && !muteMusic;
  const start = (k, i = 0) => { radio?.stop?.(); sfx?.("select"); playAlbum(k, i); };
  const al = open ? ALBUMS_TOUS.find((a) => a.key === open) : null;
  return (
    <section className="alb-sec" data-testid="albums">
      <div className="rd-sec-h"><h2>Albums de la Station</h2><span className="alb-n mono">{ALBUMS_TOUS.length} ALBUMS · {ALBUMS_TOUS.reduce((n, a) => n + a.tracks.length, 0)} TITRES</span></div>
      {ALBUMS_TOUS.some((a) => !ok(a)) && <p className="alb-off">Les albums marqués « à importer » n'ont pas encore leurs fichiers sur le serveur : Paramètres › Son › Albums, glisse tes dossiers ou tes zips, la Station range tout à la bonne place.</p>}
      <div className="alb-grid">
        {ALBUMS_TOUS.map((a) => (
          <div key={a.key} className={"alb-card" + (on(a.key) ? " on" : "") + (open === a.key ? " open" : "")} data-testid={`album-${a.key}`}
            onContextMenu={(e) => pressMenu(e, [{ label: "Écouter", icon: <IoPlay size={14} />, onClick: () => start(a.key) }, { label: "Voir les morceaux", icon: <IoMusicalNotes size={14} />, onClick: () => setOpen(a.key) }])}>
            <button className="alb-sleeve" onClick={() => setOpen(open === a.key ? null : a.key)} aria-label={`${a.title} : voir les morceaux`}>
              <span className="alb-disc" aria-hidden="true" />
              <span className="alb-cover" style={{ backgroundImage: `url(${albumCover(a)})` }} />
            </button>
            <div className="alb-meta">
              <b>{a.title}</b>
              <small>{a.by} · {a.tracks.length} titres · {fmtDur(a.dur)}{!ok(a) ? " · à importer" : ""}</small>
            </div>
            <button className="alb-play" onClick={() => (cur === a.key && !muteMusic ? (appPlaying ? toggleMusic() : start(a.key, albumTrack?.i || 0)) : start(a.key))} title={on(a.key) ? "Pause" : "Écouter"} data-testid={`album-play-${a.key}`} disabled={!ok(a)}>{on(a.key) ? <IoPause size={16} /> : <IoPlay size={16} />}</button>
          </div>
        ))}
      </div>
      {al && (
        <div className="alb-detail" data-testid="album-detail">
          <div className="alb-d-h">
            <span className="alb-d-cover" style={{ backgroundImage: `url(${albumCover(al)})` }} />
            <div>
              <p className="mono">ALBUM · {al.by.toUpperCase()}</p>
              <h3>{al.title}</h3>
              <p className="alb-d-about">{al.about}</p>
              {themeNames(al.key).length > 0 && <p className="alb-d-th">Joue avec les thèmes : {themeNames(al.key).join(", ")}</p>}
              <p className="alb-d-lic">{al.license}</p>
              <div className="alb-d-act">
                <button className="rd-btn sm" onClick={() => start(al.key)} disabled={!ok(al)}><IoPlay size={15} /> Tout écouter</button>
                {cur === al.key && <button className="rd-btn sm ghost" onClick={() => nextAmbience()}><IoPlaySkipForward size={15} /> Suivant</button>}
              </div>
            </div>
            <button className="rd-ic alb-d-x" onClick={() => setOpen(null)} aria-label="Fermer"><IoClose size={18} /></button>
          </div>
          <ol className="alb-tracks">
            {al.tracks.map((t, i) => (
              <li key={t.file} className={cur === al.key && albumTrack?.i === i ? "on" : ""}>
                <button onClick={() => start(al.key, i)} disabled={!hasTrack(t.file)} data-testid={`album-track-${al.key}-${i}`}>
                  <span className="mono n">{String(i + 1).padStart(2, "0")}</span><span className="t">{t.title}</span><span className="mono d">{fmt(t.dur)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
