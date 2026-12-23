import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoArrowBack, IoArrowUp, IoClose, IoCreateOutline } from "react-icons/io5";
import { useApp } from "@/context/AppContext";
import { mediaUrl, posterUrl } from "@/lib/api";
import { useCouche } from "@/lib/couches";
import { JournalBlocks, CategoryTag, fmtDate } from "@/components/journal/JournalParts";
import { sorteInfo } from "@/lib/journalSortes";
import "@/components/journal/lecture.css";

// Un article du journal se lit de haut en bas, partout. Les titres, les textes et les images arrivent doucement au défilement.
// Rien n'est caché tant que l'observateur n'est pas en place : sans lui (ou en mouvement réduit), tout est simplement là.
function useArrivees(ref, cle) {
  useEffect(() => {
    const R = ref.current; if (!R || !("IntersectionObserver" in window) || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const L = [...R.querySelectorAll(".jr-h2, .jr-p, .jr-quote, .jr-fig, .jr-sketch, .jr-yt, .jr-carnet, .jr-music-p, .jr-gal img, .jr-gal figcaption")];
    L.forEach((e) => { e.classList.add("jr-arr"); if (e.matches(".jr-gal img")) e.style.setProperty("--d", `${([...e.parentElement.children].indexOf(e) % 4) * 70}ms`); });
    const o = new IntersectionObserver((E) => E.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("vu"); o.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    L.forEach((e) => o.observe(e));
    return () => { o.disconnect(); L.forEach((e) => e.classList.remove("jr-arr", "vu")); };
  }, [ref, cle]);
}

export default function Article({ e, cat, crea, onCrea, avant = null, apres = null }) {
  const { sfx, toggleReadingUrl, playingId, isPlaying } = useApp();
  const corps = useRef(null); const [zoom, setZoom] = useState(""); useArrivees(corps, e.id + (e.updated_at || ""));
  useCouche(!!zoom, () => setZoom(""));
  const onMusic = (url, title) => { sfx("select"); toggleReadingUrl(url, "cue:" + url, { loop: false, title }); };
  const S = sorteInfo(e);
  return (
    <>
      <div className={"jr-hero" + (e.cover ? "" : " nocover")} style={e.cover ? { backgroundImage: `url(${mediaUrl(e.cover)})` } : { "--jc": cat?.color || "var(--brand)" }} />
      <article className="jr-article jr-lire" data-testid="journal-article">
        <p className="lab-kick jr-kick">JOURNAL DE BORD <i>/</i> <b>{S.t.toUpperCase()}</b></p>
        <div className="jr-meta"><CategoryTag cat={cat} /><span className="mono" data-testid="journal-entry-date">{fmtDate(e.date)}</span>{!e.published && <span className="jr-draft static">Brouillon</span>}</div>
        <h1 className="jr-title font-display" data-testid="journal-entry-title">{e.title}</h1>
        {e.subtitle && <p className="jr-sub">{e.subtitle}</p>}
        {crea && <button className="jr-crea" onClick={onCrea} data-testid="journal-entry-creation">{crea.has_poster && <img src={posterUrl(crea.id, crea.updated_at, 160)} alt="" />}<span><small className="mono">CRÉATION LIÉE</small>{crea.title}</span></button>}
        {avant}
        {(e.blocks || []).length > 0 && <><div className="jr-rule" /><div className="jr-body" ref={corps}><JournalBlocks blocks={e.blocks} onImage={setZoom} onMusic={onMusic} playingUrl={isPlaying && playingId?.startsWith("cue:") ? playingId.slice(4) : ""} /></div></>}
        {apres}
      </article>
      {zoom && createPortal(<div className="jr-lightbox" onClick={() => setZoom("")} data-testid="journal-lightbox"><button aria-label="Fermer"><IoClose size={22} /></button><img src={zoom} alt="" /></div>, document.body)}
    </>
  );
}

// L'article ouvert par-dessus la page d'où l'on vient : il défile dans son calque, « Retour » ramène au même endroit
export function ArticleCalque({ e, cat, crea, onClose, onEdit }) {
  const { sfx } = useApp(); const ref = useRef(null); const [bas, setBas] = useState(false);
  const fermer = () => { sfx("back"); onClose(); };
  useCouche(true, onClose);
  useEffect(() => { const k = (x) => { if (x.key === "Escape" && !document.querySelector(".jr-lightbox")) onClose(); }; window.addEventListener("keydown", k); const o = document.body.style.overflow; document.body.style.overflow = "hidden"; ref.current?.focus(); return () => { window.removeEventListener("keydown", k); document.body.style.overflow = o; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return createPortal(
    <div className="jr-calque jr-page" role="dialog" aria-modal="true" aria-label={e.title} tabIndex={-1} ref={ref} onScroll={(x) => setBas(x.currentTarget.scrollTop > window.innerHeight)} data-testid="journal-lecture">
      <div className="jr-calque-h">
        <button className="jr-rond" onClick={fermer} aria-label="Retour" data-testid="journal-lecture-retour"><IoArrowBack size={20} /></button>
        {onEdit && <button className="jr-rond t" onClick={() => { sfx("select"); onEdit(); }} data-testid="journal-lecture-modifier"><IoCreateOutline size={18} /> Modifier</button>}
      </div>
      <Article e={e} cat={cat} crea={crea} onCrea={() => { onClose(); window.dispatchEvent(new CustomEvent("nx-start", { detail: { id: crea.id } })); }} />
      {bas && <button className="jr-rond jr-haut" onClick={() => ref.current?.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Revenir au début"><IoArrowUp size={20} /></button>}
    </div>, document.body);
}
