// La une en plein écran (31 déc. 2026, Brichel : « j'aimais bien aussi ça… le plus immersif possible »). L'image part du haut de la page et va d'un bord à l'autre,
// sous le menu et le nom de la Station ; le titre prend la police du monde de l'œuvre. Une seule image bouge à la fois, rien que transform et opacity.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { enAffiche, imageUne, reglageDe } from "@/lib/une";
import { posterUrl } from "@/lib/api";
import "@/components/nexus/unePleine.css";

const POLICE = { brume: "EB Garamond", dossier: "Archivo Black", eclats: "Anton", escadre: "Chakra Petch", fresque: "Bodoni Moda", grimoire: "Cinzel", lacere: "IM Fell English", manifeste: "Anton", manoir: "Special Elite", odyssee: "Outfit", reliques: "Cinzel", selection: "Unbounded", veillee: "Cinzel", arcade: "Press Start 2P", cathedrale: "Cormorant Garamond", cinema: "Bebas Neue", couronne: "Cinzel", cristal: "Marcellus", dock: "Unbounded", hero: "Anton", sengoku: "Shippori Mincho", sommaire: "Playfair Display", trait: "Anton", vhs: "VT323", cozy: "Fredoka", panorama: "Rajdhani" };
export const policeDe = (h) => { const f = h?.world_look?.font_t || POLICE[h?.world_style || h?.monde || h?.world]; return f ? `"${f}",var(--fontd)` : undefined; };

export default function UnePleine({ heroes, idx, sort, une, video, doigt, duree, sur, bouton, onAller, onOuvrir, onFiche, onAmbiance, admin, enTete }) {
  const rep = useRef(null), sec = useRef(null); const h = heroes[idx], s = reglageDe(une, h.id);
  // une affiche composée : debout au téléphone, en largeur sur grand écran ; rien ne s'écrit dessus
  const [tel, setTel] = useState(() => window.innerWidth < 768); useEffect(() => { const f = () => setTel(window.innerWidth < 768); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  const aff = (x) => !x.annonce && enAffiche(x, une), img = (x) => (aff(x) && tel ? posterUrl(x.id, x.updated_at, 900) : imageUne(x, une)), af = aff(h) && !video;
  // la place exacte jusqu'aux bords de l'écran, quels que soient le zoom du texte et la largeur de l'accueil
  useLayoutEffect(() => { const m = rep.current, e = sec.current; if (!m || !e) return undefined;
    const f = () => { const q = m.getBoundingClientRect(), z = q.width / (m.offsetWidth || 1) || 1, haut = (q.top + window.scrollY) / z; const v = { "--ut": haut, "--uh": enTete && haut < 420 ? haut : 0, "--ul": q.left / z, "--uw": document.documentElement.clientWidth / z, "--ue": window.innerHeight / z }; Object.entries(v).forEach(([k, x]) => e.style.setProperty(k, Math.round(x * 100) / 100 + "px")); };
    f(); const o = new ResizeObserver(f); o.observe(m); o.observe(document.body); const ex = m.closest(".sx-exp"); [...(ex?.parentElement?.children || []), ...(ex?.children || [])].forEach((x) => o.observe(x)); // le menu et le nom prennent leur hauteur après coup : on se recale
    window.addEventListener("resize", f); document.fonts?.ready.then(f); const T = [60, 200, 500, 1200, 2600].map((t) => setTimeout(f, t)); return () => { T.forEach(clearTimeout); o.disconnect(); window.removeEventListener("resize", f); }; }, [enTete]);
  // on descend : l'image reste en arrière et le texte s'efface. Le navigateur le fait seul (sans calcul de la page) ; là où il ne sait pas, rien ne bouge
  const tx = useRef(null), sc = useRef(null);
  useLayoutEffect(() => { if (af || !window.ScrollTimeline || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined; const A = []; try { const timeline = new window.ScrollTimeline({ source: document.scrollingElement, axis: "block" }), H = window.innerHeight; const o = (a, b) => ({ timeline, fill: "both", easing: "linear", rangeStart: a + "px", rangeEnd: b + "px" }); A.push(sc.current.animate([{ transform: "none" }, { transform: "translate3d(0,20%,0)" }], o(0, H * 0.9)), tx.current.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translate3d(0,-34px,0)" }], o(H * 0.12, H * 0.62))); } catch (_) { /* rien */ } return () => A.forEach((a) => a.cancel()); }, [af]);
  const mots = h.title.split(/\s+/); const phrase = s.phrase || h.tagline || h.synopsis || "";
  return (<><i ref={rep} className="unp-rep" aria-hidden="true" />
    <section className={"hero unp" + (enTete ? " haut" : "") + (af ? " af" : "") + (heroes.some(aff) ? " afs" : "")} ref={sec} data-testid="une-pleine" {...doigt}>
      <div className="unp-sc" ref={sc} onClick={onFiche}>
        {heroes.map((x, i) => { const la = i === idx, im = la || i === sort || i === (idx + 1) % heroes.length ? img(x) : ""; const A = aff(x), debout = A || (!x.annonce && !x.has_bg); return im ? <div key={x.id} className={"unp-im" + (la ? " la" : i === sort ? " sort" : "") + (A ? " aff" : debout ? " debout" : "")}><i style={{ backgroundImage: `url("${im}")` }} />{debout && <b style={{ backgroundImage: `url("${im}")` }} />}</div> : null; })}
        {video}<span className="unp-om" /></div>
      <div className="unp-tw" ref={tx}><div className="unp-tx" key={h.id}>
        {sur && !af && <small>{sur}</small>}
        {s.titre !== "non" && !af && <h1 style={{ fontFamily: policeDe(h), "--lm": Math.max(...mots.map((m) => m.length), 6) }} aria-label={h.title}>{mots.map((m, i) => <span key={i} aria-hidden="true"><span style={{ "--k": i }}>{m}</span> </span>)}</h1>}
        {phrase && !af && <p>{phrase}</p>}
        <div className="unp-bt">{bouton && <button type="button" className="unp-b" onClick={onOuvrir} data-testid="une-entrer">{bouton}</button>}{onAmbiance && <button type="button" className="unp-b doux" onClick={onAmbiance}>Ambiance</button>}{admin}</div></div></div>
      {heroes.length > 1 && <div className="une-pts" role="tablist" aria-label="À la une" style={{ "--dur": duree + "s" }}>{heroes.map((x, i) => <button type="button" role="tab" key={x.id} aria-selected={i === idx} aria-label={x.title} className={i === idx ? "on" : i < idx ? "vu" : ""} onClick={() => onAller(i)}><i /></button>)}</div>}
    </section></>);
}
