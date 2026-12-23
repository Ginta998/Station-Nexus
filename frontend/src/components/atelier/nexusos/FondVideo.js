import { useEffect, useRef, useState } from "react";

// 23 déc. (Brichel) : un fond qui bouge. La vidéo se pose sur son image fixe ; elle se tait, elle boucle, et elle s'arrête
// quand on ne la voit plus, en mode Calme ou si l'appareil demande moins de mouvement.
export default function FondVideo({ src }) {
  const v = useRef(null); const [vue, setVue] = useState(false);
  useEffect(() => { setVue(false); if (!src) return undefined; const doux = window.matchMedia("(prefers-reduced-motion: reduce)");
    const va = () => { const e = v.current; if (!e) return; if (document.hidden || doux.matches || document.documentElement.classList.contains("nx-calme")) e.pause(); else e.play().catch(() => {}); };
    va(); document.addEventListener("visibilitychange", va); doux.addEventListener?.("change", va); const mo = new MutationObserver(va); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { document.removeEventListener("visibilitychange", va); doux.removeEventListener?.("change", va); mo.disconnect(); }; }, [src]);
  if (!src) return null;
  return <video ref={v} src={src} muted loop playsInline autoPlay preload="auto" aria-hidden="true" data-testid="fond-video" onPlaying={() => setVue(true)} style={{ position: "absolute", zIndex: -1, inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: vue ? 1 : 0, transition: "opacity .5s" }} />;
}
