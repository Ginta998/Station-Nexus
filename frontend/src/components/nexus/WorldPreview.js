import { memo, useEffect, useRef, useState } from "react";
import NexusWorld from "@/components/nexus/NexusWorld";

// 31 déc. (Brichel : « changer de monde rame sur PC ») : choisir un monde refaisait les vingt miniatures. Chacune ne se refait plus que si ce
// qu'elle montre change (l'œuvre, son image, son réglage), jamais parce qu'on en a choisi une autre ; une fois posée, elle ne bouge plus.
const rien = () => {}; const non = () => false; const VIDE = [];
const egal = (a, b, sans) => { if (a === b) return true; if (!a || !b) return false; const K = new Set([...Object.keys(a), ...Object.keys(b)]); for (const k of K) if (k !== sans && a[k] !== b[k] && !(typeof a[k] === "object" && typeof b[k] === "object" && JSON.stringify(a[k]) === JSON.stringify(b[k]))) return false; return true; };
const Monde = memo(function Monde({ t, form, cover, bg, replay, thumb }) {
  const item = { ...form, id: form.id || "wt-preview", title: form.title || "Titre de l'œuvre", chapters: form.chapters || VIDE, episodes: form.episodes || VIDE };
  return <NexusWorld preview key={t.base} item={item} ws={t.base} wt={{ ...t, cursor: "none", replay, ...(thumb ? { intro: "none" } : {}) }} cover={cover} bg={bg} making={VIDE} catLabel=""
    sfx={rien} onExit={rien} onHome={rien} unitLocked={non} launchLabel="Lancer" fav={false} onFav={rien} />;
}, (a, b) => a.cover === b.cover && a.bg === b.bg && a.replay === b.replay && a.thumb === b.thumb && egal(a.t, b.t) && egal(a.form, b.form, "world_style"));

// les miniatures se construisent l'une après l'autre, quand la page est au repos : ouvrir la liste ne bloque plus l'écran
const file = []; let enRoute = false;
const suivante = () => { const f = file.shift(); if (!f) { enRoute = false; return; } enRoute = true; f(); const go = () => setTimeout(suivante, 30); if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 400 }); else setTimeout(go, 60); };
const tour = (f) => { file.push(f); if (!enRoute) { enRoute = true; setTimeout(suivante, 0); } return () => { const i = file.indexOf(f); if (i >= 0) file.splice(i, 1); }; };

// Le vrai monde de l'œuvre, en miniature (rendu à 1440 × 900 puis réduit) : ce qu'on voit est exactement ce qu'on aura.
export default function WorldPreview({ t, form, cover, bg, replay = 0, thumb = false, device = "" }) {
  // sur téléphone, le monde miniature est rendu à la taille d'un téléphone (ses mises en page de téléphone s'appliquent)
  const phone = device ? device === "phone" : typeof window !== "undefined" && window.matchMedia?.("(max-width: 760px)").matches;
  const VW = phone ? 390 : 1440, VH = phone ? (thumb ? 520 : 760) : 900;
  const box = useRef(null); const [k, setK] = useState(0.4);
  // vignette : le monde n'est construit que quand il devient visible (il y en a beaucoup dans la bibliothèque)
  const [seen, setSeen] = useState(!thumb);
  useEffect(() => { if (seen || !box.current) return undefined; let arret = null; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); arret = tour(() => setSeen(true)); } }, { rootMargin: "200px" }); io.observe(box.current); return () => { io.disconnect(); arret?.(); }; }, [seen]);
  useEffect(() => {
    const el = box.current; if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setK(Math.max(0.15, e.contentRect.width / VW))); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // une miniature posée se fige : une vingtaine de mondes animés en même temps, c'est ce qui faisait ramer l'ordinateur
  const [fige, setFige] = useState(false);
  useEffect(() => { if (!thumb || !seen) return undefined; const x = setTimeout(() => setFige(true), 2600); return () => clearTimeout(x); }, [thumb, seen]);
  return (
    <div className={"wtp" + (thumb ? " thumb" : "") + (fige ? " fige" : "")} ref={box} style={{ height: Math.round(VH * k) }} aria-hidden="true" data-testid={thumb ? undefined : "wt-real-preview"}>
      {seen && <div className="wtp-in" style={{ transform: `scale(${k})`, width: VW, height: VH }}>
        <Monde t={t} form={form} cover={cover} bg={bg} replay={replay} thumb={thumb} />
      </div>}
    </div>
  );
}
