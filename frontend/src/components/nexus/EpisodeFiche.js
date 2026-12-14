import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoClose, IoLogoYoutube, IoImageOutline, IoTimeOutline, IoTrashOutline } from "react-icons/io5";
import { useQuery } from "@tanstack/react-query";
import { uploadAsset, assetUrl, uploadJournalImage, getMembershipPlan } from "@/lib/api";
import "@/components/nexus/episode-fiche.css";

// Un épisode d'une série vidéo (S.A.M…) : il n'y a rien à écrire. Une petite fiche : le lien, le titre, le résumé,
// la vignette (celle de YouTube si tu n'en mets pas) et la date de sortie. Au look Nexus, quel que soit le thème.
const yid = (u) => (String(u || "").match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1] || "";
const versLocal = (iso) => { if (!iso) return ""; const d = new Date(iso); if (isNaN(d)) return ""; const z = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };

export default function EpisodeFiche({ acc = "", creationId = "", serie, numero, ep, nouveau, onClose, onSave, onDelete = null, saving }) {
  const [f, setF] = useState(() => ({ url: ep?.url || "", title: ep?.title || "", description: ep?.description || "", image: ep?.image || "", release_at: versLocal(ep?.release_at), early_days: ep?.early_days || 0, early_tier: ep?.early_tier || "" }));
  const [suppr, setSuppr] = useState(false); const [autre, setAutre] = useState(false);
  const { data: plan } = useQuery({ queryKey: ["membership-plan"], queryFn: getMembershipPlan, staleTime: 60000 }); const paliers = plan?.tiers || [];
  const [envoi, setEnvoi] = useState(false);
  const file = useRef(null);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const id = yid(f.url); const vignette = f.image || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : "");
  useEffect(() => { const k = (e) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  const enregistrer = () => {
    if (!f.url.trim()) { toast.error("Il faut le lien de la vidéo"); return; }
    if (!/^https?:\/\/\S+\.\S+/.test(f.url.trim())) { toast.error("Le lien doit commencer par https://"); return; }
    onSave({ url: f.url.trim(), title: f.title.trim() || `Épisode ${numero}`, description: f.description.trim(), image: f.image || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : ""), release_at: f.release_at ? new Date(f.release_at).toISOString() : "", early_days: f.release_at ? Number(f.early_days) || 0 : 0, early_tier: f.release_at && Number(f.early_days) ? f.early_tier || "" : "" });
  };
  return createPortal(
    <div className="epf" style={/^#[0-9a-f]{3,8}$/i.test(acc || "") ? { "--epf-acc": acc } : undefined} role="dialog" aria-label={`Épisode ${numero}`} data-testid="episode-fiche">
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
        <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const fl = e.target.files?.[0]; e.target.value = ""; if (!fl) return; setEnvoi(true); try { if (creationId) { const a = await uploadAsset(creationId, fl, "image", fl.name || "vignette.jpg"); set("image", assetUrl(a.id)); } else set("image", (await uploadJournalImage(fl)).url); } catch (_) { toast.error("Image refusée"); } setEnvoi(false); }} />
        {f.image && <button type="button" className="epf-lien" onClick={() => set("image", "")}>Reprendre la vignette YouTube</button>}
        <label><span>// LIEN DE LA VIDÉO</span><input value={f.url} onChange={(e) => set("url", e.target.value)} placeholder="https://youtube.com/watch?v=…" inputMode="url" autoFocus={nouveau} data-testid="episode-fiche-url" /></label>
        <label><span>// TITRE</span><input value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={140} placeholder={`Épisode ${numero}`} data-testid="episode-fiche-titre" /></label>
        <label><span>// RÉSUMÉ</span><textarea rows={4} value={f.description} onChange={(e) => set("description", e.target.value)} maxLength={600} placeholder="Deux ou trois lignes pour donner envie" /></label>
        <label><span><IoTimeOutline /> // SORTIE · laisse vide pour tout de suite</span><input type="datetime-local" value={f.release_at} onChange={(e) => set("release_at", e.target.value)} /></label>
        {f.release_at && <button type="button" className="epf-lien" onClick={() => set("release_at", "")}>Sortir tout de suite</button>}
        {f.release_at && <div className="epf-avp"><span>// AVANT-PREMIÈRE POUR TES SOUTIENS</span>
          <div className="epf-avp-r">{[...new Set([0, 1, 3, 7, Number(f.early_days) || 0])].sort((a, b) => a - b).map((n) => <button type="button" key={n} className={Number(f.early_days) === n && !autre ? "on" : ""} onClick={() => { setAutre(false); set("early_days", n); }}>{n ? `${n} j avant` : "Non"}</button>)}
            <button type="button" className={autre ? "on" : ""} onClick={() => setAutre(true)}>Autre</button></div>
          {autre && <label><span>// NOMBRE DE JOURS AVANT (1 À 30)</span><input type="number" min="1" max="30" value={f.early_days || ""} onChange={(e) => set("early_days", Math.max(0, Math.min(30, Number(e.target.value) || 0)))} /></label>}
          {Number(f.early_days) > 0 && paliers.length > 0 && <label><span>// À PARTIR DU PALIER</span><select value={f.early_tier} onChange={(e) => set("early_tier", e.target.value)}><option value="">Tout abonné</option>{paliers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>}</div>}
        {onDelete && (!suppr ? <button type="button" className="epf-suppr" onClick={() => setSuppr(true)} data-testid="episode-fiche-suppr"><IoTrashOutline /> Supprimer cet épisode</button>
          : <div className="epf-avp"><span>// IL QUITTE TA STATION · la vidéo reste sur YouTube</span><div className="epf-avp-r"><button type="button" onClick={() => setSuppr(false)}>Garder</button><button type="button" className="dang" onClick={onDelete} disabled={saving}>Supprimer</button></div></div>)}
      </div>
    </div>, document.body);
}
