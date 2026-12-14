import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { IoPlay, IoPause, IoPlaySkipForward, IoChevronUp, IoClose } from "react-icons/io5";
import AlbumPlayer from "@/components/nexus/AlbumPlayer";
import { useAlbum, basculer, suivant, agrandir, arreter } from "@/lib/albumStore";
import { useAuth } from "@/context/AuthContext";
import { useApp } from "@/context/AppContext";
import { useEntitlements } from "@/lib/useEntitlements";
import { useMediaClaim } from "@/lib/atelier";
import { confirmCheckout } from "@/components/CheckoutConfirm";
import { startCheckout, getMembershipPlan } from "@/lib/api";

// Le lecteur d'album de toute la Station : le grand lecteur quand il est ouvert, sinon un mini-lecteur
// qui reste en bas de l'écran pendant qu'on se promène. L'ambiance de la Station s'efface tant que l'album joue.
export default function AlbumHost() {
  const st = useAlbum(); const { item, full, playing, cur } = st;
  const { user, openAuth } = useAuth();
  const { sfx } = useApp();
  const { hasAccess } = useEntitlements();
  const nav = useNavigate();
  const { data: plan } = useQuery({ queryKey: ["membership-plan"], queryFn: getMembershipPlan, enabled: !!item, staleTime: 60000 });
  const [buying, setBuying] = useState(false);
  useMediaClaim(!!item && playing);
  if (!item) return null;
  const mode = item.acces || (item.is_paid ? "les_deux" : "libre");
  const vend = mode === "achat" || mode === "les_deux";
  const abo = (mode === "abonnement" || mode === "les_deux") && !!plan?.enabled;
  const locked = !!item.is_paid && !hasAccess(item);
  const acheter = async (payload, title, price) => {
    if (!user) { toast.info("Connecte-toi pour acheter."); openAuth(); return; }
    const consents = await confirmCheckout({ kind: "creation", title, price }); if (!consents) return;
    setBuying(true);
    try { const r = await startCheckout({ ...payload, consents }); window.location.href = r.checkout_url; }
    catch (e) { toast.error(e?.response?.data?.detail || "Impossible de démarrer l'achat"); setBuying(false); }
  };
  const tr = (item.tracks || []).filter((x) => x.title || x.has_audio)[cur];
  if (full) return (
    <AlbumPlayer locked={locked} buying={buying} sfx={sfx}
      onBuyAlbum={vend ? () => acheter({ kind: "creation", creation_id: item.id }, item.title, item.price_eur) : null}
      onBuyTrack={(t) => acheter({ kind: "track", creation_id: item.id, track_id: t.id }, `${item.title} · ${t.title}`, t.price_eur)}
      onSubscribe={abo ? () => { sfx?.("select"); nav("/soutien"); } : null} />
  );
  return (
    <div className="alb-mini" style={st.accent ? { "--alb-a": st.accent } : undefined} role="region" aria-label="Lecteur d'album" data-testid="album-mini">
      <button type="button" className="alb-mini-c" onClick={agrandir} aria-label="Ouvrir le lecteur">
        {st.cover ? <img src={st.cover} alt="" /> : <b>{item.kanji || "音"}</b>}
        <span><b>{tr ? tr.title : item.title}</b><small>{item.title}{st.mode && !st.mode.entier ? " · extrait" : ""}</small></span>
      </button>
      <i className="alb-mini-p" style={{ width: st.d ? `${(st.t / st.d) * 100}%` : 0 }} aria-hidden="true" />
      <button type="button" onClick={basculer} aria-label={playing ? "Pause" : "Lecture"} data-testid="album-mini-play">{playing ? <IoPause /> : <IoPlay />}</button>
      <button type="button" onClick={() => suivant(1)} aria-label="Titre suivant"><IoPlaySkipForward /></button>
      <button type="button" onClick={agrandir} aria-label="Agrandir"><IoChevronUp /></button>
      <button type="button" onClick={arreter} aria-label="Arrêter la musique"><IoClose /></button>
    </div>
  );
}
