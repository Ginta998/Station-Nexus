import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IoChevronDown, IoPlay, IoPause, IoEyeOffOutline, IoEyeOutline, IoImageOutline } from "react-icons/io5";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { getSettings, updateSettings } from "@/lib/api";
import { ALBUMS, ALBUMS_TOUS, albumCover, albumKeyOf, isAlbumId, fmtDur, loadMusicStatus, albumAvail, hasTrack, syncAlbumsMeta, albumForTheme, defaultAlbumForTheme } from "@/lib/albums";
import { useThemeList, useThemeState, themeDef, saveTheme, isOsKey, isCustomKey } from "@/lib/themeStore";
import AlbumCoverPicker from "@/components/AlbumCoverPicker";
import AlbumImport from "@/components/AlbumImport";
import { verrouilles } from "@/lib/recompenses";
import { useJournal } from "@/components/equipe/memoire";

// Les albums et leurs morceaux : on ouvre un album pour voir ses titres et choisir celui qu'on veut.
// Dans le menu ♪ (compact) et dans Paramètres › Son (avec, pour l'admin, « Masquer de la Station »).
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
// Se remet à jour quand le serveur dit quels morceaux il a (après un import, par exemple)
export function useMusicStatus() {
  const [, set] = useState(0);
  useEffect(() => { loadMusicStatus(); const f = () => set((x) => x + 1); window.addEventListener("nx-music-status", f); return () => window.removeEventListener("nx-music-status", f); }, []);
}
// Les pochettes choisies par l'admin : à appeler dans tout composant qui affiche des pochettes
export const useAlbumsMeta = () => { const { data: st } = useQuery({ queryKey: ["settings"], queryFn: getSettings }); syncAlbumsMeta(st?.albums_meta); return st?.albums_meta || {}; };
// les albums masqués par l'admin, et ceux promis à une quête pas encore finie (récompense)
export const useHiddenAlbums = () => { const { data: st } = useQuery({ queryKey: ["settings"], queryFn: getSettings }); const m = useJournal(); return [...(st?.albums_hidden || []), ...verrouilles("album", st, m)]; };

export default function AlbumBrowser({ admin = false, compact = false }) {
  const { playAlbum, albumTrack, ambienceId, appPlaying, muted, muteMusic, toggleMusic, sfx, isAdmin } = useApp();
  const { data: st, refetch } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const jm = useJournal();
  const hidden = [...(st?.albums_hidden || []), ...verrouilles("album", st, jm)]; // promis à une quête : caché jusqu'à la récompense
  syncAlbumsMeta(st?.albums_meta);
  useMusicStatus();
  const [coverFor, setCoverFor] = useState(null);
  const setCover = async (k, v) => {
    const meta = { ...(st?.albums_meta || {}) }; meta[k] = { ...(meta[k] || {}), cover: v }; if (!v) delete meta[k].cover;
    try { await updateSettings({ ...st, albums_meta: meta }); refetch(); setCoverFor(null); toast.success(v ? "Pochette changée" : "Pochette d'origine"); }
    catch (_) { toast.error("Enregistrement impossible"); }
  };
  const [open, setOpen] = useState(() => (isAlbumId(ambienceId) ? albumKeyOf(ambienceId) : ""));
  const cur = isAlbumId(ambienceId) ? albumKeyOf(ambienceId) : "";
  const live = (k) => cur === k && appPlaying && !muted && !muteMusic;
  const canPlay = (a) => albumAvail(a);
  const showAdmin = admin && isAdmin;
  const list = (showAdmin ? ALBUMS_TOUS : ALBUMS).filter((a) => showAdmin || !hidden.includes(a.key)).filter((a) => showAdmin || canPlay(a));
  const toggleHidden = async (k) => {
    const raw = st?.albums_hidden || []; const next = raw.includes(k) ? raw.filter((x) => x !== k) : [...raw, k];
    try { await updateSettings({ ...st, albums_hidden: next }); refetch(); toast.success(next.includes(k) ? "Album masqué de la Station" : "Album de retour sur la Station"); }
    catch (_) { toast.error("Enregistrement impossible"); }
  };
  if (!list.length && !showAdmin) return null;
  return (
    <div className={"ab" + (compact ? " compact" : "")} data-testid={compact ? "sound-albums" : "settings-albums"}>
      {showAdmin && <AlbumImport />}
      {list.map((a) => {
        const isOpen = open === a.key; const off = hidden.includes(a.key); const ok = canPlay(a);
        return (
          <div key={a.key} className={"ab-al" + (isOpen ? " open" : "") + (cur === a.key ? " cur" : "") + (off ? " off" : "")} data-testid={`ab-${a.key}`}>
            <div className="ab-row">
              <button type="button" className={"ab-cov" + (live(a.key) ? " on" : "")} style={{ backgroundImage: `url(${albumCover(a)})` }} disabled={!ok}
                onClick={() => { sfx?.("select"); if (cur === a.key && !muteMusic && appPlaying) toggleMusic(); else playAlbum(a.key, cur === a.key ? albumTrack?.i || 0 : 0); }}
                title={live(a.key) ? "Pause" : `Écouter ${a.title}`} aria-label={live(a.key) ? "Pause" : `Écouter ${a.title}`} data-testid={`ab-play-${a.key}`}>
                <i>{live(a.key) ? <IoPause size={compact ? 13 : 16} /> : <IoPlay size={compact ? 13 : 16} />}</i>
              </button>
              <button type="button" className="ab-txt" onClick={() => setOpen(isOpen ? "" : a.key)} aria-expanded={isOpen} data-testid={`ab-open-${a.key}`}>
                <b>{a.title}</b>
                <small>{a.by} · {a.tracks.length} titres · {fmtDur(a.dur)}{!ok ? " · à importer" : ""}{off ? " · masqué" : ""}</small>
              </button>
              {showAdmin && <button type="button" className="ab-hide" onClick={() => toggleHidden(a.key)} title={off ? "Remettre sur la Station" : "Masquer de la Station"} data-testid={`ab-hide-${a.key}`}>{off ? <IoEyeOffOutline size={16} /> : <IoEyeOutline size={16} />}</button>}
              <IoChevronDown className="ab-chev" size={15} aria-hidden="true" />
            </div>
            {isOpen && showAdmin && !compact && (
              <div className="ab-adm">
                <button type="button" className="ab-adm-cov" onClick={() => setCoverFor(a)} data-testid={`ab-cover-${a.key}`}><IoImageOutline size={15} /> Changer la pochette</button>
                <AlbumThemes album={a} />
              </div>
            )}
            {isOpen && (
              <ol className="ab-tracks">
                {a.tracks.map((t, i) => {
                  const here = cur === a.key && albumTrack?.key === a.key && albumTrack?.i === i;
                  return (
                    <li key={t.file}><button type="button" className={here ? "on" : ""} disabled={!hasTrack(t.file)} onClick={() => { sfx?.("select"); playAlbum(a.key, i); }} data-testid={`ab-track-${a.key}-${i}`}>
                      <span className="n">{here && live(a.key) ? <span className="sx-eq"><i /><i /><i /></span> : String(i + 1).padStart(2, "0")}</span><span className="t">{t.title}</span><span className="d">{mmss(t.dur)}</span>
                    </button></li>
                  );
                })}
              </ol>
            )}
          </div>
        );
      })}
      {coverFor && <AlbumCoverPicker album={coverFor} value={st?.albums_meta?.[coverFor.key]?.cover || ""} onPick={(v) => setCover(coverFor.key, v)} onClose={() => setCoverFor(null)} />}
    </div>
  );
}

// Les thèmes qui lancent cet album : on coche, on décoche. Un thème n'a qu'un album ; le cocher ici le retire de l'autre.
function AlbumThemes({ album }) {
  const list = useThemeList().filter((t) => isOsKey(t.key) || isCustomKey(t.key)); useThemeState();
  const [busy, setBusy] = useState("");
  const linked = (k) => albumForTheme(k, themeDef(k)) === album.key;
  const toggle = async (k) => {
    const on = linked(k); setBusy(k);
    const next = on ? (defaultAlbumForTheme(k) === album.key ? "-" : "") : "album:" + album.key;
    try { await saveTheme({ key: k, ambience_id: next }); toast.success(on ? "Thème détaché de l'album" : "Ce thème lancera cet album"); }
    catch (_) { toast.error("Enregistrement impossible"); }
    setBusy("");
  };
  const mine = list.filter((t) => linked(t.key));
  return (
    <div className="ab-th">
      <small className="mono">THÈMES QUI LANCENT CET ALBUM{mine.length ? ` · ${mine.length}` : ""}</small>
      <div className="ab-th-l">{list.map((t) => (
        <button key={t.key} type="button" className={linked(t.key) ? "on" : ""} disabled={busy === t.key} onClick={() => toggle(t.key)} data-testid={`ab-theme-${album.key}-${t.key}`}>
          <i style={{ background: t.swatch?.[1] || t.swatch?.[0] || "var(--brand)" }} />{t.name}</button>))}</div>
    </div>
  );
}
