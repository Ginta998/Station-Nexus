import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getAffiche, getCreationFull, posterUrl, updateCreation, mediaUrl } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import AfficheStudio from "@/components/affiche/AfficheStudio";
import { texteAffiche } from "@/lib/affiche/texte";
import { poserAffiche } from "@/lib/affiche/fabrique";

const lisible = (u) => (/^(data|blob):/.test(u) ? u : mediaUrl(u));

// envoie une affiche composée ; un serveur pas encore à jour garde au moins son image
export async function envoyerAffiche(id, r, onFini) {
  try { return await poserAffiche(id, r, onFini); } catch (e) {
    if (![404, 405].includes(e?.response?.status)) throw e;
    const full = await getCreationFull(id); await updateCreation(id, { ...full, poster: r.poster }, true);
    toast.info("L'affiche est posée. Pour qu'elle bouge, mets d'abord à jour le serveur de ta Station."); return null;
  }
}

// composer (ou retoucher) l'affiche d'une œuvre qui existe déjà
export default function ComposerAffiche({ c, onFait, onClose, vers = "debout" }) {
  const { user } = useAuth(); const [d, setD] = useState(null);
  useEffect(() => { let vif = true; (async () => {
    let g = null, large = ""; if (c.affiche?.v) { try { g = await getAffiche(c.id); } catch (_) { /* on repart de l'image */ } }
    let images = g?.reglages ? g.sources : [];
    if (!g?.reglages) { let f = null; try { f = await getCreationFull(c.id); } catch (_) { /* l'image suffit */ } large = f?.bg_image ? lisible(f.bg_image) : ""; images = [...new Set([f?.poster || (c.has_poster ? posterUrl(c.id, c.updated_at) : ""), f?.bg_image, ...(f?.gallery || [])].filter(Boolean))].slice(0, 8).map(lisible); }
    if (!vif) return; const { _o, ...depart } = g?.reglages || {}; setD({ depart: g?.reglages ? depart : null, oeuvre: { ...texteAffiche(c, user?.name), ...(_o ? { sous: _o.sous } : {}), images, large } });
  })(); return () => { vif = false; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return null;
  return <AfficheStudio oeuvre={d.oeuvre} depart={d.depart} vers={vers} onClose={onClose} onGarder={async (r) => {
    try { const a = await envoyerAffiche(c.id, r, () => onFait?.(null)); onFait?.(a, r.poster); onClose(); } catch (_) { toast.error("L'affiche n'a pas pu être envoyée. Elle est encore là : réessaie."); }
  }} />;
}
