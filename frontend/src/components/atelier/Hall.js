import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IoPlay, IoPencil } from "react-icons/io5";
import { pressMenu, showMenu } from "@/components/atelier/ContextMenu";
import { labPrompt } from "@/components/atelier/LabDialog";
import { atelierApi, imgSrc } from "@/lib/atelier";
import "@/components/atelier/hall.css";

// L'écran du hall, commun au Cinéma et à l'Arcade de Nexus OS (comme chez un vrai cinéma ou un magasin de jeux) :
// la playlist YouTube des bandes-annonces tourne en boucle (vidéo visible, en sourdine, rien par-dessus) ;
// sans playlist, tes images défilent (8 s chacune, fondu lent depuis un léger zoom). Appui long ou clic droit : ses réglages.
// Rangé dans la configuration de l'Atelier : hall_cin / hall_arc = { pl, nom, imgs: [{ u, ou }] }.
const listOf = (u = "") => (String(u).match(/[?&]list=([\w-]+)/) || [])[1] || "";
const vidOf = (u = "") => (String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1] || "";
const D = 8;

export default function Hall({ at, ctx, gen = [] }) {
  const key = ctx === "cin" ? "hall_cin" : "hall_arc";
  const st = at.config?.[key] || { pl: "", nom: "", imgs: [] };
  const save = (p) => at.saveConfig({ [key]: { ...st, ...p } }).catch(() => toast.error("Pas enregistré"));
  const imgs = (st.imgs || []).filter((x) => x?.u);
  const slides = imgs.length ? imgs.map((x) => ({ k: x.u, img: imgSrc(x.u), ou: x.ou })) : gen.filter(Boolean).slice(0, 24).map((g) => ({ k: g, img: g, ou: "col" }));
  const [i, setI] = useState(0); const [off, setOff] = useState(-1); const [t, setT] = useState(0); const [big, setBig] = useState(null);
  const prog = useRef(null); const file = useRef(null);
  const yt = !window.__NX_PREVIEW && st.pl && (listOf(st.pl) || vidOf(st.pl)); // l'aperçu ne peut pas afficher le lecteur YouTube
  useEffect(() => { const t0 = Date.now(); const h = setInterval(() => setT(Math.floor((Date.now() - t0) / 1000)), 1000); return () => clearInterval(h); }, []);
  useEffect(() => {
    if (yt || slides.length < 2) return undefined;
    const p = prog.current; const pas = () => { if (!p) return; p.style.transition = "none"; p.style.width = "0"; void p.offsetWidth; p.style.transition = `width ${D}s linear`; p.style.width = "100%"; };
    pas(); const h = setInterval(() => { setI((v) => { setOff(v); setTimeout(() => setOff(-1), 2200); return (v + 1) % slides.length; }); pas(); }, D * 1000);
    return () => clearInterval(h);
  }, [yt, slides.length]);
  const cur = slides[i % Math.max(1, slides.length)];
  const ajouter = async (F) => {
    const L = [...F].slice(0, 24); if (!L.length) return; let n = 0; const add = [];
    for (const f of L) { try { const r = await atelierApi.upload(f); const u = r.url || r.path || r.id; const ou = await new Promise((ok) => { const im = new Image(); im.onload = () => ok(im.width / im.height < 1.15 ? "col" : "ecran"); im.onerror = () => ok("ecran"); im.src = URL.createObjectURL(f); }); add.push({ u, ou }); n++; } catch (_) { /* suivante */ } }
    if (n) { save({ imgs: [...add, ...(st.imgs || [])] }); toast.success(n > 1 ? `${n} images ajoutées` : "Image ajoutée"); } else toast.error("Image non envoyée");
  };
  const menu = () => ({ title: "L'écran", entries: [
    { label: "Le lien de la playlist…", onClick: async () => { const v = await labPrompt("Le lien de la playlist YouTube", st.pl || ""); if (v == null) return; if (v && !/^https:\/\//.test(v.trim())) { toast.error("Le lien doit commencer par https://"); return; } save({ pl: v.trim().slice(0, 300) }); if (v) toast.success("Playlist branchée sur l'écran"); } },
    { label: "Le titre de l'écran…", onClick: async () => { const v = await labPrompt("Le titre de l'écran", st.nom || ""); if (v != null) save({ nom: v.trim().slice(0, 60) }); } },
    ...(st.pl ? [{ label: "Débrancher la playlist", onClick: () => save({ pl: "" }) }] : []),
    "-",
    { label: "Ajouter des images…", onClick: () => file.current?.click() },
    ...(cur && imgs.length ? [{ label: "Voir cette image en grand", onClick: () => setBig(cur.img) }, { label: "Retirer cette image", danger: true, onClick: () => save({ imgs: (st.imgs || []).filter((x) => x.u !== cur.k) }) }] : cur ? [{ label: "Voir cette image en grand", onClick: () => setBig(cur.img) }] : []),
  ] });
  const src = yt ? (listOf(st.pl) ? `https://www.youtube-nocookie.com/embed/videoseries?list=${listOf(st.pl)}&autoplay=1&mute=1&loop=1&playsinline=1` : `https://www.youtube-nocookie.com/embed/${vidOf(st.pl)}?autoplay=1&mute=1&loop=1&playlist=${vidOf(st.pl)}&playsinline=1`) : "";
  return (
    <div className="nh-wrap" data-testid={`hall-${ctx}`}>
      <section className={"nh " + ctx}>
        <div className="nh-scr" {...pressMenu(menu)} title="Appui long ou clic droit : régler l'écran">
          {yt ? <iframe src={src} title={st.nom || "Bandes-annonces"} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            : slides.length ? slides.map((s, n) => (s.ou === "ecran"
              ? <i key={s.k + n} className={"sl img" + (n === i ? " on" : n === off ? " off" : "")} style={{ backgroundImage: `url("${s.img}")` }} />
              : <i key={s.k + n} className={"sl duo" + (n === i ? " on" : n === off ? " off" : "")}><i style={{ backgroundImage: `url("${s.img}")` }} /><i style={{ backgroundImage: `url("${s.img}")` }} /></i>))
              : <i className="sl on gen"><b className="nh-vide">{ctx === "cin" ? "映" : "遊"}</b></i>}
          {!yt && <><span className="nh-lines" aria-hidden="true" /><span className="nh-osd mono" aria-hidden="true"><i />{st.pl ? "PLAYLIST" : "EN BOUCLE"} <b>{[Math.floor(t / 60) % 60, t % 60].map((x) => String(x).padStart(2, "0")).join(":")}</b></span><span className="nh-prog" aria-hidden="true"><i ref={prog} /></span></>}
        </div>
      </section>
      <div className="nh-bar"><span className="mono">SUR L'ÉCRAN</span><b>{st.nom || (ctx === "cin" ? "Les bandes-annonces" : "Les bandes-annonces des jeux")}</b>
        {st.pl && !yt && <a className="nh-go" href={st.pl} target="_blank" rel="noopener noreferrer"><IoPlay size={14} />Lancer la playlist</a>}
        <span className="sp" /><button type="button" className="nh-btn" onClick={(e) => { const b = menu(); const r = e.currentTarget.getBoundingClientRect(); showMenu(Math.max(8, r.left - 200), r.bottom + 6, b.entries, b.title); }} title="Régler l'écran" aria-label="Régler l'écran"><IoPencil size={15} /></button></div>
      <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => { ajouter(e.target.files || []); e.target.value = ""; }} />
      {big && createPortal(<div className="nh-big" onClick={() => setBig(null)}><img src={big} alt="" /></div>, document.body)}
    </div>
  );
}
