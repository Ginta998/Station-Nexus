import { useEffect, useState } from "react";
import { IoLogoYoutube, IoRefresh } from "react-icons/io5";
import { toast } from "sonner";
import { atelierApi } from "@/lib/atelier";
import { labConfirm } from "@/components/atelier/LabDialog";
import Videotheque from "@/components/atelier/Videotheque";

// (depuis l'appli YouTube, un appui) ; en ouvrant le Salon, elle y est déjà, avec son titre, dans une playlist du même nom.
function YtSync({ at, onPlaylists }) {
  const sync = at.config?.yt_sync;
  const [url, setUrl] = useState(""); const [busy, setBusy] = useState(false); const [st, setSt] = useState(sync || null);
  const run = async (body, quiet) => {
    setBusy(true);
    try {
      const r = await atelierApi.ytSync(body); await at.reload(); const cfg = await atelierApi.config(); onPlaylists(cfg.playlists || []); setSt(cfg.yt_sync || null);
      if (!quiet || r.added) toast.success(r.added ? `${r.added} nouvelle${r.added > 1 ? "s" : ""} vidéo${r.added > 1 ? "s" : ""} de « ${r.name} »` : `« ${r.name} » est à jour`);
      setUrl("");
    } catch (e) { if (!quiet) toast.error(e?.response?.data?.detail || "Synchronisation impossible"); }
    finally { setBusy(false); }
  };
  // en ouvrant le Salon : une synchro discrète si la dernière date de plus de 10 minutes
  useEffect(() => { if (sync?.list && (!sync.last || Date.now() - new Date(sync.last).getTime() > 10 * 60 * 1000)) run({}, true); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const stop = async () => { if (!(await labConfirm("Arrêter la synchronisation ? Les vidéos déjà ajoutées restent dans le Salon."))) return; await atelierApi.ytUnsync(); setSt(null); toast.success("Synchronisation arrêtée"); };
  if (st?.list) return (
    <div className="sx-ytsync on" data-testid="salon-ytsync">
      <IoLogoYoutube size={20} />
      <span><b>Synchronisé avec « {st.name} »</b><small className="mono">{st.count || 0} VIDÉOS · {st.last ? "VÉRIFIÉ À " + new Date(st.last).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : ""}</small></span>
      <button className="at-btn" onClick={() => run({}, false)} disabled={busy} data-testid="salon-ytsync-now"><IoRefresh size={14} /> {busy ? "…" : "Synchroniser"}</button>
      <button className="at-btn ghost" onClick={stop}>Arrêter</button>
    </div>
  );
  return (
    <form className="sx-ytsync" onSubmit={(e) => { e.preventDefault(); if (url.trim()) run({ list: url.trim() }, false); }} data-testid="salon-ytsync">
      <IoLogoYoutube size={20} />
      <span><b>Une playlist YouTube qui remplit le Salon toute seule</b><small>Crée une playlist « Station » (non répertoriée) et enregistre-y tes vidéos. Colle son lien une fois : chaque nouvelle vidéo arrive ici avec son titre. (« À regarder plus tard » est privée : YouTube ne la montre à aucune application.)</small></span>
      <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://youtube.com/playlist?list=…" data-testid="salon-ytsync-url" />
      <button className="at-btn" type="submit" disabled={busy || !url.trim()} data-testid="salon-ytsync-go">{busy ? "…" : "Synchroniser"}</button>
      <button className="at-btn ghost" type="button" disabled={busy || !url.trim()} onClick={() => run({ list: url.trim(), keep: false }, false)} title="Importe toutes les vidéos d'une playlist, sans la suivre ensuite">Importer une fois</button>
    </form>
  );
}

// 20 déc. : la Vidéothèque (façon Canal+) remplace l'ancien Salon ; la synchronisation YouTube y vit dans « + »
export function SalonView(props) { return <Videotheque {...props} YtSync={YtSync} />; }
