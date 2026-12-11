import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoClose, IoLogoYoutube, IoImageOutline, IoTimeOutline } from "react-icons/io5";
import { uploadJournalImage } from "@/lib/api";
import "@/components/nexus/episode-fiche.css";

// Un épisode d'une série vidéo (S.A.M…) : il n'y a rien à écrire. Une petite fiche : le lien, le titre, le résumé,
// la vignette (celle de YouTube si tu n'en mets pas) et la date de sortie. Au look Nexus, quel que soit le thème.
const yid = (u) => (String(u || "").match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1] || "";
const versLocal = (iso) => { if (!iso) return ""; const d = new Date(iso); if (isNaN(d)) return ""; const z = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };

export default function EpisodeFiche({ serie, numero, ep, nouveau, onClose, onSave, saving }) {
  const [f, setF] = useState(() => ({ url: ep?.url || "", title: ep?.title || "", description: ep?.description || "", image: ep?.image || "", release_at: versLocal(ep?.release_at) }));
  const [envoi, setEnvoi] = useState(false);
  const file = useRef(null);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const id = yid(f.url); const vignette = f.image || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : "");
  useEffect(() => { const k = (e) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  const enregistrer = () => {
    if (!f.url.trim()) { toast.error("Il faut le lien de la vidéo"); return; }
    if (!/^https?:\/\/\S+\.\S+/.test(f.url.trim())) { toast.error("Le lien doit commencer par https://"); return; }
    onSave({ url: f.url.trim(), title: f.title.trim() || `Épisode ${numero}`, description: f.description.trim(), image: f.image || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : ""), release_at: f.release_at ? new Date(f.release_at).toISOString() : "" });
  };
  return createPortal(
    <div className="epf" role="dialog" aria-label={`Épisode ${numero}`} data-testid="episode-fiche">
      <header className="epf-top">
        <button type="button" className="epf-ico" onClick={onClose} aria-label="Fermer sans enregistrer"><IoClose size={20} /></button>
        <div><small>// {String(serie || "").toUpperCase()}</small><b>{nouveau ? "Nouvel épisode" : `Épisode ${numero}`}</b></div>
        <button type="button" className="epf-ok" onClick={enregistrer} disabled={saving || envoi} data-testid="episode-fiche-ok">{saving ? "…" : "Enregistrer"}</button>
      </header>
      <div className="epf-c">
        <button type="button" className="epf-vig" onClick={() => file.current?.click()} aria-label="Changer la vignette">
          {vignette ? <span style={{ backgroundImage: `url(${vignette})` }} /> : <i><IoLogoYoutube size={34} /></i>}
          <em><IoImageOutline /> {envoi ? "Envoi…" : f.image ? "Ta vignette · changer" : id ? "Vignette YouTube · changer" : "Ajouter une vignette"}</em>
          <i className="epf-cr tl" /><i className="epf-cr br" />
        </button>
        <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const fl = e.target.files?.[0]; e.target.value = ""; if (!fl) return; setEnvoi(true); try { set("image", (await uploadJournalImage(fl)).url); } catch (_) { toast.error("Image refusée"); } setEnvoi(false); }} />
        {f.image && <button type="button" className="epf-lien" onClick={() => set("image", "")}>Reprendre la vignette YouTube</button>}
        <label><span>// LIEN DE LA VIDÉO</span><input value={f.url} onChange={(e) => set("url", e.target.value)} placeholder="https://youtube.com/watch?v=…" inputMode="url" autoFocus={nouveau} data-testid="episode-fiche-url" /></label>
        <label><span>// TITRE</span><input value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={140} placeholder={`Épisode ${numero}`} data-testid="episode-fiche-titre" /></label>
        <label><span>// RÉSUMÉ</span><textarea rows={4} value={f.description} onChange={(e) => set("description", e.target.value)} maxLength={600} placeholder="Deux ou trois lignes pour donner envie" /></label>
        <label><span><IoTimeOutline /> // SORTIE · laisse vide pour tout de suite</span><input type="datetime-local" value={f.release_at} onChange={(e) => set("release_at", e.target.value)} /></label>
        {f.release_at && <button type="button" className="epf-lien" onClick={() => set("release_at", "")}>Sortir tout de suite</button>}
      </div>
    </div>, document.body);
}
