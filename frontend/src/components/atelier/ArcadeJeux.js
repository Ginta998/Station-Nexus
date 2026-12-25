import { useEffect, useRef, useState } from "react";
import { IoArrowBack, IoChevronBack, IoChevronForward } from "react-icons/io5";
import { prive, grille } from "@/lib/prives";
import { useMediaClaim } from "@/lib/atelier";
import "@/lib/jeuxPont";
import { playSon } from "@/lib/sound";

/* Les jeux de la Station, dans l'Arcade : une rangée qui glisse sur le côté (22 déc.) ; un jeu s'ouvre dans l'Arcade même.
   Les jeux vivent dans public/modules/jeux (échecs, dames, Duel de sorts, Mémoire, Puissance 4, Huit américain, Yams, morpion). */
export const JEUX_STATION = [["echecs", "Échecs"], ["dames", "Dames"], ["duel", "Duel de sorts"], ["memoire", "Mémoire des sorts"], ["p4", "Puissance 4"], ["huit", "Huit américain"], ["yams", "Yams"], ["morpion", "Morpion"]];

// la couverture d'un jeu : son vrai matériel, posé sur sa table (aucune image de plus)
const img = (nom, i) => { const g = grille(nom), u = prive(nom + ".webp"); if (!g || !u) return undefined; const r = Math.ceil((g.n || 1) / g.cols); return { backgroundImage: `url(${u})`, backgroundSize: `${g.cols * 100}% ${r * 100}%`, backgroundPosition: `${(i % g.cols) / (g.cols - 1) * 100}% ${r > 1 ? Math.floor(i / g.cols) / (r - 1) * 100 : 0}%` }; };
const planche = (k) => { const u = prive(`planche-${k}.webp`); return u ? { backgroundImage: `url(${u})` } : undefined; };
const PIPS = { 5: [0, 2, 4, 6, 8], 3: [0, 4, 8] };
const De = ({ n }) => <i className="cv-de">{Array.from({ length: 9 }, (_, k) => <s key={k} className={PIPS[n].includes(k) ? "p" : ""} />)}</i>;
const COUV = {
  echecs: () => (prive("couv-echecs.webp") ? <i className="cv-af" style={{ backgroundImage: `url(${prive("couv-echecs.webp")})` }} /> : <><i className="cv-pl" style={planche("noyer")} /><i className="cv-pc a" style={img("pieces", 7)} /><i className="cv-pc b" style={img("pieces", 3)} /></>),
  dames: () => <><i className="cv-pl" style={planche("acajou")} /><i className="cv-pn a" style={img("pions", 1)} /><i className="cv-pn b" style={img("pions", 0)} /></>,
  duel: () => <div className="cv-so"><i style={img("sorts", 11)} /><i style={img("sorts", 2)} /></div>,
  memoire: () => <div className="cv-me">{[26, 0, 7, 0].map((n, i) => <i key={i} className={n ? "" : "dos"} style={n ? img("sorts", n) : undefined}>{n ? "" : "術"}</i>)}</div>,
  p4: () => <div className="cv-p4">{[0, 0, 0, 0, 1, 2, 1, 2, 1, 1, 2, 1].map((n, i) => <i key={i} className={"j" + n} />)}</div>,
  huit: () => <div className="cv-ca"><i className="r">8<s>♥</s></i><i>8<s>♠</s></i></div>,
  yams: () => <div className="cv-ds"><De n={5} /><De n={3} /></div>,
  morpion: () => <svg className="cv-mo" viewBox="0 0 90 90"><path className="g" d="M30 4v82M60 4v82M4 30h82M4 60h82" /><path className="x" d="M36 36l18 18M54 36 36 54M66 6l18 18M84 6 66 24M6 66l18 18M24 66 6 84" /><circle cx="15" cy="15" r="9" /><circle cx="75" cy="45" r="9" /></svg>,
};

export const CouvJeu = ({ id }) => { const C = COUV[id]; return <span className={"ar-jst-couv " + id} aria-hidden="true"><C /></span>; };

// 22 déc. (Brichel : « un mini splash Nexus Games ») : un trait, le nom, puis l'affiche du jeu ; toujours sombre, 1,9 s, un toucher le passe
function SplashJeu({ id, nom, onFin }) {
  const fin = useRef(onFin); fin.current = onFin; const large = id === "echecs" ? prive("couv-echecs-large.webp") : "";
  useEffect(() => { let calme = false; try { calme = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("nx-calme"); } catch (_) { /* rien */ } try { playSon("s123", { gain: 0.7 }); } catch (_) { /* rien */ } const t = setTimeout(() => fin.current(), calme ? 700 : 2000); return () => clearTimeout(t); }, []);
  return (<button className="ar-spl" onClick={() => fin.current()} aria-label="Passer" data-testid="splash-jeu">
    {large ? <i className="ar-spl-im" style={{ backgroundImage: `url(${large})` }} /> : <span className="ar-spl-co"><CouvJeu id={id} /></span>}
    <span className="ar-spl-nx"><b><em>Nexus</em></b><i /><b><em>Games</em></b></span><strong>{large ? "" : nom}</strong></button>);
}

export function ArcadeJeuxEtagere({ onOpen }) {
  const rang = useRef(null); const [bord, setBord] = useState([true, false]);
  const lire = () => { const e = rang.current; if (e) setBord([e.scrollLeft < 8, e.scrollLeft + e.clientWidth > e.scrollWidth - 8]); };
  useEffect(() => { lire(); window.addEventListener("resize", lire); return () => window.removeEventListener("resize", lire); }, []);
  const aller = (s) => rang.current?.scrollBy({ left: s * rang.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="ar-jst" aria-label="Jeux de la Station" data-testid="arcade-jeux-station">
      <div className="ar-jst-tete"><h2>Les jeux de la Station</h2>
        {!(bord[0] && bord[1]) && <span className="ar-jst-fl"><button onClick={() => aller(-1)} disabled={bord[0]} aria-label="Jeux précédents"><IoChevronBack size={18} /></button><button onClick={() => aller(1)} disabled={bord[1]} aria-label="Jeux suivants" data-testid="arcade-jeux-suivants"><IoChevronForward size={18} /></button></span>}</div>
      <div className="ar-jst-rang" ref={rang} onScroll={lire}>
        {JEUX_STATION.map(([id, nom]) => { return (
          <button key={id} className="ar-jst-boite" onClick={() => onOpen(id)} data-testid={`arcade-jeu-${id}`}>
            <CouvJeu id={id} /><span className="ar-jst-nom">{nom}</span>
          </button>); })}
      </div>
    </section>
  );
}

export function ArcadeJeu({ id, vers = "", onClose }) {
  const [splash, setSplash] = useState(true);
  useEffect(() => { const g = (on) => window.dispatchEvent(new CustomEvent("nx-fen-grand", { detail: { k: "arcade", on } })); g(true); return () => { g(false); window.dispatchEvent(new Event("nx-jeu-ferme")); }; }, []); // les widgets relisent la progression
  const ref = useRef(null); const sec = useRef(null); const [h, setH] = useState(640); const obs = useRef(null), obsH = useRef(null);
  // un jeu joue sa propre musique : celle de la Station se tait pendant ce temps
  const [mus, setMus] = useState(false); useMediaClaim(mus, true);
  useEffect(() => { const f = (e) => setMus(!!e.detail); window.addEventListener("nx-jeu-musique", f); return () => window.removeEventListener("nx-jeu-musique", f); }, []);
  // le jeu prend toute la hauteur de son contenu : une seule barre de défilement, celle de l'appli
  const suivre = () => { try { const d = ref.current.contentDocument, hote = ref.current.closest(".nxo-corps"); const place = () => { if (hote) d.documentElement.style.setProperty("--hv", `${hote.clientHeight - 236}px`); }; place(); /* le plateau tient dans la fenêtre, et suit sa taille */ ref.current.style.colorScheme = d.documentElement.style.colorScheme || ""; /* sinon le navigateur peint un fond derrière le jeu */ obs.current?.disconnect(); const fit = () => setH(Math.max(320, Math.ceil(d.body.getBoundingClientRect().height))); obs.current = new ResizeObserver(fit); obs.current.observe(d.body); fit(); if (hote) { obsH.current?.disconnect(); obsH.current = new ResizeObserver(place); obsH.current.observe(hote); } } catch (_) { setH(Math.max(480, window.innerHeight - 160)); } };
  useEffect(() => { const hote = sec.current?.closest(".nxo-corps"); if (hote) { hote.scrollTop = 0; sec.current.style.setProperty("--hs", hote.clientHeight + "px"); } return () => { obs.current?.disconnect(); obsH.current?.disconnect(); }; }, []);
  const nom = (JEUX_STATION.find((x) => x[0] === id) || [])[1] || "Jeu";
  return (
    <section className="ar-jst-ouvert" ref={sec} data-testid={`arcade-jeu-ouvert-${id}`}>
      {splash && <SplashJeu id={id} nom={nom} onFin={() => setSplash(false)} />}
      <div className="ar-jst-barre"><button onClick={onClose} data-testid="arcade-jeu-retour"><IoArrowBack size={18} /> Arcade</button><h2>{nom}</h2></div>
      <iframe ref={ref} title={nom} onLoad={suivre} src={`${process.env.PUBLIC_URL || ""}/modules/jeux/index.html?mode=atelier&dans=arcade&jeu=${id}${vers ? `&vers=${encodeURIComponent(vers)}` : ""}`} style={{ height: h }} />
    </section>
  );
}
