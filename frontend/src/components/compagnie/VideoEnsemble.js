// Regarder une vidéo YouTube ensemble : chacun a son lecteur, et la salle tient la même seconde pour tous.
// Le lecteur reste visible, avec ses commandes à lui (règles de YouTube) ; lecture, pause et avance de l'un valent pour tous.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoClose, IoLinkOutline } from "react-icons/io5";
import { toast } from "sonner";
import { salle, useSalle } from "@/lib/salle";
import { cp } from "./etat";
import { Tete, Fil } from "./Discussion";

export const idYT = (u) => (String(u || "").match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/) || String(u || "").trim().match(/^([\w-]{11})$/) || [])[1] || "";
export const lancerVideo = (id, titre = "") => { salle.dire("video", { id, titre, t: 0, joue: true }); salle.maj({ video: { id, titre, t: 0, joue: true, recu: Date.now() } }); cp.maj({ video: true, ouvert: false }); };
const voulu = (v) => v.t + (v.joue ? (Date.now() - v.recu) / 1000 : 0);

export default function VideoEnsemble({ onFermer }) {
  const S = useSalle(); const v = S.video; const fr = useRef(null), L = useRef({ t: 0, etat: -1, muet: 0, pret: false }); const [lien, setLien] = useState(""); const [change, setChange] = useState(!v?.id); const vR = useRef(v); vR.current = v; const autres = S.presents.filter((p) => p.pid !== S.moi); const id = v?.id || "";
  const cmd = (func, args = []) => { try { fr.current.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), "*"); } catch (_) { /* rien */ } };
  // se remettre sur l'heure commune ; ce que le lecteur répond juste après n'est pas un geste de ma part
  const caler = (fort) => { const x = vR.current, l = L.current; if (!x?.id || !l.pret) return; const t = voulu(x), d = Math.abs(l.t - t); if (fort || d > 1.4) { l.muet = Date.now() + 1500; cmd("seekTo", [t, true]); } if (x.joue && (l.etat === 2 || l.etat === 5 || l.etat === -1)) { l.muet = Date.now() + 1500; cmd("playVideo"); } if (!x.joue && l.etat === 1) { l.muet = Date.now() + 1500; cmd("pauseVideo"); } };
  useEffect(() => { L.current = { t: 0, etat: -1, muet: Date.now() + 2500, pret: false }; }, [id]);
  useEffect(() => { caler(Math.abs(L.current.t - voulu(v || { t: 0, recu: 0 })) > 1.4); }, [v?.t, v?.joue, v?.recu]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const h = (e) => { if (e.source !== fr.current?.contentWindow) return; let d = e.data; try { d = typeof d === "string" ? JSON.parse(d) : d; } catch (_) { return; } const l = L.current, x = vR.current; if (!d || !x) return; if (d.event === "onError") { toast.error("Cette vidéo ne se lit pas ici. Son auteur l'a peut-être réservée à YouTube."); return; }
      if (d.event === "onReady" || d.event === "initialDelivery") { if (!l.pret) { l.pret = true; setTimeout(() => caler(true), 300); } } const I = d.info || {}; const st = typeof d.info === "number" && d.event === "onStateChange" ? d.info : I.playerState; const t = I.currentTime;
      const saut = typeof t === "number" && Date.now() > l.muet && l.etat === 1 && Math.abs(t - l.t) > 2.5; if (typeof t === "number") l.t = t; if (!l.pret && typeof t === "number") { l.pret = true; setTimeout(() => caler(true), 300); }
      if (typeof st === "number" && st !== l.etat) { const av = l.etat; l.etat = st; if (Date.now() > l.muet && (st === 1 || st === 2) && av !== -1) { const j = st === 1; if (j !== x.joue) dire({ t: l.t, joue: j }); } } if (saut) dire({ t: l.t, joue: x.joue }); };
    window.addEventListener("message", h); const i = setInterval(() => { if (Date.now() > L.current.muet) caler(); }, 4000); return () => { window.removeEventListener("message", h); clearInterval(i); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const dire = (x) => { const n = { ...vR.current, ...x, recu: Date.now() }; salle.maj({ video: n }); salle.dire("video", { id: n.id, titre: n.titre, t: n.t, joue: n.joue }); };
  const mettre = (e) => { e.preventDefault(); const y = idYT(lien); if (!y) { toast("Colle le lien d'une vidéo YouTube"); return; } setLien(""); setChange(false); lancerVideo(y); };
  const src = id && `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`;
  return createPortal(<div className="cp cp-video" role="dialog" aria-label="Regarder ensemble" data-prive data-testid="cp-video"><header><span className="cp-gens">{autres.map((p) => <Tete key={p.pid} nom={p.nom} photo={p.photo} la t={32} />)}</span><b>{v?.titre || (id ? "Ensemble" : "Que voulez-vous regarder ?")}</b>{id && <button onClick={() => setChange(!change)}><IoLinkOutline size={20} /><span>Une autre vidéo</span></button>}<button onClick={onFermer} aria-label="Quitter la vidéo" data-testid="cp-video-fermer"><IoClose size={22} /></button></header>
    {change && <form onSubmit={mettre}><input value={lien} onChange={(e) => setLien(e.target.value)} onKeyDown={(e) => e.stopPropagation()} placeholder="Le lien d'une vidéo YouTube" aria-label="Lien YouTube" data-testid="cp-video-lien" /><button className="cp-go" data-testid="cp-video-ok">Regarder</button></form>}
    <div className="cpv-corps"><div className="cpv-cadre">{src && <iframe key={id} ref={fr} title={v?.titre || "Vidéo YouTube"} src={src} onLoad={() => { const w = fr.current?.contentWindow; const f = () => { try { w.postMessage(JSON.stringify({ event: "listening", id: "ens" }), "*"); } catch (_) { /* rien */ } }; f(); setTimeout(f, 600); setTimeout(f, 1800); }} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}</div>
      {salle.v && S.moi && <Fil v={salle.v} fil={S.presents.length > 2 ? "tous" : S.moi === "hote" ? autres[0]?.pid || "tous" : S.moi} nom="la salle" simple />}</div></div>, document.body);
}
