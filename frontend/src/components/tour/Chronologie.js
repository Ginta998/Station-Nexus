import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoArrowBack, IoArrowForward, IoArrowDown, IoClose, IoMusicalNotesOutline, IoSwapHorizontalOutline, IoSwapVerticalOutline, IoExpandOutline } from "react-icons/io5";
import { api } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { useQuery } from "@tanstack/react-query";
import { chronoFusion } from "@/data/chronologie";
import { getAboutPage } from "@/lib/api";
import { EQUIPE } from "@/data/equipe";
import Visage from "@/components/equipe/Visage";
import "@/components/tour/chronologie.css";

/* La Chronologie : la Station de ses débuts à aujourd'hui, comme les salles d'un musée.
   Publique (À propos de la Station) et dans la tour (Vision). Deux lectures : la frise (on la fait glisser)
   ou le récit (de haut en bas). Chaque chapitre a sa couleur d'ambiance, la salle au centre s'éclaire,
   les captures sont posées comme de vrais appareils et s'agrandissent d'un geste. Elles ne se chargent qu'en approchant. */

const cache = new Map();
function useImage(nom, actif) {
  // l'image suit son nom : dans la visionneuse, passer à la capture suivante doit vraiment changer d'image
  // une capture importée (src/assets/chronologie) part avec la version du site : déjà une adresse, rien à demander au serveur
  const [, setPret] = useState(0); const directe = /[/:]/.test(nom) && !nom.startsWith("/api/");
  useEffect(() => {
    if (!actif || directe || cache.get(nom)) return undefined; let ok = true;
    api.get(nom.startsWith("/api/") ? nom.slice(4) : `/vision/chrono/${nom}`, { responseType: "blob" }).then((r) => { cache.set(nom, URL.createObjectURL(r.data)); if (ok) setPret((n) => n + 1); }).catch(() => {});
    return () => { ok = false; };
  }, [nom, actif, directe]);
  return directe ? (actif ? nom : "") : cache.get(nom) || "";
}

// une capture posée dans la vitrine : un téléphone ou un écran, avec son reflet
function Appareil({ img, actif, i, n, ouvrir }) {
  const [nom, legende, sorte] = img; const u = useImage(nom, actif);
  return (
    <button type="button" className={"chr-app " + sorte} style={{ "--i": i, "--n": n, "--o": i - (n - 1) / 2 }} onClick={ouvrir} aria-label={`Agrandir : ${legende}`}>
      <span className="chr-verre">{u ? <img src={u} alt={legende} draggable="false" /> : <i className="chr-attente" aria-hidden="true" />}<i className="chr-reflet" aria-hidden="true" /></span>
    </button>
  );
}

const Etape = memo(function Etape({ e, n, couleur, ouvrir }) {
  const ref = useRef(null); const [vu, setVu] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el || vu) return undefined;
    if (typeof IntersectionObserver === "undefined") { setVu(true); return undefined; }
    const o = new IntersectionObserver((xs) => { if (xs.some((x) => x.isIntersecting)) { setVu(true); o.disconnect(); } }, { rootMargin: "250px" });
    o.observe(el); return () => o.disconnect();
  }, [vu]);
  const imgs = e.images || []; const pc = imgs.some((i) => i[2] === "pc");
  return (
    <article ref={ref} id={"chr-" + e.id} className={"chr-etape" + (vu ? " vu" : "") + (pc ? " large" : "") + (imgs.length ? "" : " sans")} style={{ "--c": couleur }} data-chap={e.ch} data-testid={`chr-${e.id}`}>
      <i className="chr-point" aria-hidden="true" />
      <div className={"chr-vitrine" + (pc ? " pc" : "")}>
        <span className="chr-grand" aria-hidden="true">{String(n).padStart(2, "0")}</span>
        {imgs.length > 0 ? imgs.map((img, i) => <Appareil key={img[0]} img={img} actif={vu} i={i} n={imgs.length} ouvrir={() => ouvrir(e, i)} />)
          : <span className="chr-vide" aria-hidden="true">{e.points?.[0]}</span>}
        {imgs.length > 0 && <span className="chr-agrandir" aria-hidden="true"><IoExpandOutline /> {imgs.length > 1 ? `${imgs.length} captures` : "agrandir"}</span>}
      </div>
      {e.equipe && <div className="chr-equipe">{e.equipe.map(([w, lieu, pq]) => { const m = EQUIPE[w]; return (
        <div key={w} className="chr-membre" style={{ "--m": m.couleur }}><span className="chr-mvis">{vu && <Visage who={w} expr="sourire" alt={m.nom} />}</span>
          <b>{m.nom}</b><small className="mono">{m.role}</small><span>{lieu}</span><em>{pq}</em></div>); })}</div>}
      <div className="chr-corps">
        <header><span className="chr-n mono">{String(n).padStart(2, "0")}</span><time className="mono">{e.date}</time></header>
        <h3>{e.titre}</h3>
        {e.pourquoi && <blockquote className="chr-pq"><small className="mono">POURQUOI</small>{e.pourquoi}</blockquote>}
        <p className="chr-txt">{e.texte}</p>
        {e.points?.length > 0 && <ul className="chr-pts">{e.points.map((p) => <li key={p}>{p}</li>)}</ul>}
        {e.son && <p className="chr-son"><IoMusicalNotesOutline aria-hidden="true" /><span>{e.son}</span></p>}
      </div>
    </article>
  );
});

function Visionneuse({ e, i, fermer, aller }) {
  const img = e.images[i]; const u = useImage(img[0], true); const dep = useRef(null);
  useEffect(() => {
    const k = (ev) => { if (ev.key === "Escape") fermer(); if (ev.key === "ArrowRight") aller(1); if (ev.key === "ArrowLeft") aller(-1); };
    window.addEventListener("keydown", k); const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = o; };
  }, [fermer, aller]);
  // glisser du doigt pour passer d'une capture à l'autre
  const down = (ev) => { dep.current = ev.clientX; };
  const up = (ev) => { if (dep.current == null) return; const d = ev.clientX - dep.current; dep.current = null; if (Math.abs(d) > 50 && e.images.length > 1) aller(d < 0 ? 1 : -1); };
  return createPortal(
    <div className="chr-vis" role="dialog" aria-modal="true" aria-label={img[1]} onClick={fermer} onPointerDown={down} onPointerUp={up} data-testid="chr-vis">
      <figure onClick={(ev) => ev.stopPropagation()} key={img[0]}>
        {u ? <img src={u} alt={img[1]} className={img[2]} draggable="false" /> : <i className="chr-attente" />}
        <figcaption><span className="mono">{e.date} · {e.titre}{e.images.length > 1 ? ` · ${i + 1} / ${e.images.length}` : ""}</span>{img[1]}</figcaption>
      </figure>
      <button className="chr-vis-x" onClick={fermer} aria-label="Fermer"><IoClose size={22} /></button>
      {e.images.length > 1 && <>
        <button className="chr-vis-f g" onClick={(ev) => { ev.stopPropagation(); aller(-1); }} aria-label="Capture précédente"><IoArrowBack size={20} /></button>
        <button className="chr-vis-f d" onClick={(ev) => { ev.stopPropagation(); aller(1); }} aria-label="Capture suivante"><IoArrowForward size={20} /></button></>}
    </div>, document.body);
}

export default function Chronologie({ publique = false }) {
  const { sfx } = useApp();
  // les textes et étapes réécrits par l'admin (même requête que la page À propos)
  const { data: apropos } = useQuery({ queryKey: ["about"], queryFn: getAboutPage, staleTime: 60000 });
  const { chapitres: CHAPITRES, etapes: ETAPES } = useMemo(() => chronoFusion(apropos?.chrono_edits, apropos?.chrono_ajouts), [apropos]);
  // sur téléphone, le public lit seulement le récit : la frise y sacrifiait les captures
  const petit = useMemo(() => publique && typeof window !== "undefined" && window.matchMedia?.("(max-width: 700px)").matches, [publique]);
  const [sensChoisi, setSens] = useState(() => { try { return localStorage.getItem("nx-chrono-sens") || (publique ? "recit" : "frise"); } catch (_) { return publique ? "recit" : "frise"; } }); // le public lit d'abord le récit
  const sens = petit ? "recit" : sensChoisi;
  const choisir = (s) => { setSens(s); try { localStorage.setItem("nx-chrono-sens", s); } catch (_) { /* rien */ }
    // en frise, la piste vient se poser sous les barres : on lit ensuite de gauche à droite, sans redescendre
    if (s === "frise") setTimeout(() => racine.current?.querySelector(".chr-cadre")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); };
  const racine = useRef(null); const piste = useRef(null);
  const [vis, setVis] = useState(null); const [chap, setChap] = useState(CHAPITRES[0].k);
  const groupes = useMemo(() => CHAPITRES.map((c) => ({ ...c, etapes: ETAPES.filter((e) => e.ch === c.k) })).filter((c) => c.etapes.length), [CHAPITRES, ETAPES]);
  const numero = useMemo(() => Object.fromEntries(ETAPES.map((e, i) => [e.id, i + 1])), [CHAPITRES, ETAPES]);
  const couleur = useMemo(() => Object.fromEntries(CHAPITRES.map((c) => [c.k, c.c])), [CHAPITRES, ETAPES]);
  const nbCaps = ETAPES.reduce((a, e) => a + (e.images?.length || 0), 0);
  const amb = couleur[chap] || "#e2453a";

  // la salle au centre (et la couleur de son chapitre) : un seul observateur, rien de calculé pendant le défilement
  // la barre des chapitres suit la lecture : le chapitre en cours vient au milieu de la barre
  const chaps = useRef(null);
  useEffect(() => { const n = chaps.current; const b = n?.querySelector("button.on"); if (b) n.scrollTo({ left: b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2, behavior: "smooth" }); }, [chap]);
  const barre = useRef(null); const courant = useRef(null); const sonne = useRef(0);
  useEffect(() => {
    const el = piste.current; if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const fr = sens === "frise";
    const o = new IntersectionObserver((xs) => {
      xs.forEach((x) => x.target.classList.toggle("centre", x.isIntersecting));
      const v = xs.filter((x) => x.isIntersecting).sort((p, q) => q.intersectionRatio - p.intersectionRatio)[0];
      const k = v?.target.dataset.chap; if (k) setChap((c) => (c === k ? c : k));
      // une salle nouvelle arrive au centre : un son doux (pas au chargement, pas en rafale)
      if (v && v.target !== courant.current) { const t = Date.now(); if (courant.current && t - sonne.current > 450) { try { sfx("nav"); } catch (_) { /* rien */ } sonne.current = t; } courant.current = v.target; }
    }, fr ? { root: el, rootMargin: "0px -30% 0px -30%", threshold: [0, 0.3, 0.6] } : { rootMargin: "-35% 0px -35% 0px", threshold: [0, 0.3] });
    el.querySelectorAll(".chr-etape,.chr-chap").forEach((x) => o.observe(x));
    // la barre de visite : posée directement, sans redessiner la page
    let raf = 0;
    const maj = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      let t = 0; if (fr) { const m = el.scrollWidth - el.clientWidth; t = m > 0 ? el.scrollLeft / m : 0; } else { const r = el.getBoundingClientRect(); t = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight))); }
      if (barre.current) barre.current.style.transform = `scaleX(${t})`; }); };
    const roue = (ev) => { if (!fr || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return; const m = el.scrollWidth - el.clientWidth; if ((ev.deltaY > 0 && el.scrollLeft >= m - 1) || (ev.deltaY < 0 && el.scrollLeft <= 0)) return; ev.preventDefault(); el.scrollLeft += ev.deltaY; };
    // en récit, la page peut défiler dans un conteneur (l'espace de Mina) : on écoute tous les défilements
    if (fr) el.addEventListener("scroll", maj, { passive: true }); else window.addEventListener("scroll", maj, { passive: true, capture: true });
    el.addEventListener("wheel", roue, { passive: false }); maj();
    return () => { o.disconnect(); cancelAnimationFrame(raf); if (fr) el.removeEventListener("scroll", maj); else window.removeEventListener("scroll", maj, { capture: true }); el.removeEventListener("wheel", roue); };
  }, [sens, groupes]); // eslint-disable-line react-hooks/exhaustive-deps

  const glisser = (d) => { const el = piste.current; if (!el) return; el.scrollBy({ left: d * Math.min(el.clientWidth * 0.75, 640), behavior: "smooth" }); };
  // la salle suivante, d'une flèche : descente douce jusqu'à elle
  const suivante = () => {
    const xs = [...(piste.current?.querySelectorAll(".chr-etape,.chr-chap,.chr-fin") || [])];
    const h = window.innerHeight; const t = xs.find((x) => x.getBoundingClientRect().top > h * 0.3);
    if (t) { try { sfx("nav"); } catch (_) { /* rien */ } t.scrollIntoView({ behavior: "smooth", block: "start" }); }
  };
  const aller = (id) => { const t = document.getElementById(id); if (!t) return; if (sens === "frise") { const el = piste.current; el.scrollTo({ left: t.offsetLeft - (el.clientWidth - t.offsetWidth) / 2, behavior: "smooth" }); } else t.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const clavier = (ev) => { if (sens !== "frise") return; if (ev.key === "ArrowRight") { ev.preventDefault(); glisser(1); } if (ev.key === "ArrowLeft") { ev.preventDefault(); glisser(-1); } };
  const allerVis = useCallback((d) => setVis((v) => ({ ...v, i: (v.i + d + v.e.images.length) % v.e.images.length })), []);
  const fermerVis = useCallback(() => setVis(null), []);
  const ouvrir = useCallback((et, i) => setVis({ e: et, i }), []);

  return (
    <section ref={racine} className={"chr " + sens + (publique ? " publique" : "")} style={{ "--amb": amb }} data-testid="chronologie">
      <i className="chr-amb" style={{ backgroundColor: amb }} aria-hidden="true" />
      <header className="chr-tete">
        <small className="mono">// {publique ? "L'ÉVOLUTION DE LA STATION" : "LA CHRONOLOGIE · STATION NEXUS"}</small>
        <h2>Des premiers sites<br />à aujourd'hui</h2>
        <p>{publique ? "Des années de sites et d'essais, puis une Station construite pas à pas. Voici les grandes étapes, dans l'ordre, avec ce qu'on voyait à l'écran et pourquoi." : "Chaque grande étape, dans l'ordre, avec ce qu'on voyait à l'écran. Pour mesurer le chemin."}</p>
        <dl className="chr-chiffres">
          <div><dt>{ETAPES.length}</dt><dd>étapes</dd></div>
          <div><dt>{groupes.length}</dt><dd>chapitres</dd></div>
          <div><dt>{nbCaps}</dt><dd>captures</dd></div>
          <div><dt>5</dt><dd>mois de Station</dd></div>
        </dl>
        <div className={"chr-sens" + (petit ? " cache" : "")} role="group" aria-label="Façon de lire">
          <button className={sens === "frise" ? "on" : ""} aria-pressed={sens === "frise"} onClick={() => choisir("frise")} data-testid="chr-frise"><IoSwapHorizontalOutline aria-hidden="true" />La frise</button>
          <button className={sens === "recit" ? "on" : ""} aria-pressed={sens === "recit"} onClick={() => choisir("recit")} data-testid="chr-recit"><IoSwapVerticalOutline aria-hidden="true" />Le récit</button>
        </div>
      </header>

      <nav className="chr-chaps" aria-label="Chapitres" ref={chaps}>
        {groupes.map((c) => <button key={c.k} className={c.k === chap ? "on" : ""} style={{ "--c": c.c }} onClick={() => aller("chap-" + c.k)}><b>{c.n}</b><span>{c.t}</span></button>)}
        <span className="chr-prog" aria-hidden="true"><i ref={barre} /></span>
      </nav>

      <div className="chr-cadre">
        {sens === "frise" && <button className="chr-fl g" onClick={() => glisser(-1)} aria-label="Étapes précédentes"><IoArrowBack size={20} /></button>}
        <div className="chr-piste" ref={piste} tabIndex={0} onKeyDown={clavier} aria-label="Les étapes de la Station">
          {groupes.map((c) => (
            <div key={c.k} className="chr-groupe">
              <div className="chr-chap" id={"chap-" + c.k} data-chap={c.k} style={{ "--c": c.c }}>
                <span className="chr-romain" aria-hidden="true">{c.n}</span>
                <small className="mono">CHAPITRE {c.n} · {c.d.toUpperCase()}</small>
                <h3>{c.t}</h3>
                <p>{c.x}</p>
              </div>
              {c.etapes.map((e) => <Etape key={e.id} e={e} n={numero[e.id]} couleur={c.c} ouvrir={ouvrir} />)}
            </div>
          ))}
          <div className="chr-fin" data-chap="voix"><small className="mono">// LA SUITE</small><p>La prochaine grande étape s'écrira ici.</p></div>
        </div>
        {sens === "recit" && publique && <button className="chr-suite" onClick={suivante} aria-label="Salle suivante" data-testid="chr-suite"><IoArrowDown size={18} /><span>Salle suivante</span></button>}
        {sens === "frise" && <button className="chr-fl d" onClick={() => glisser(1)} aria-label="Étapes suivantes"><IoArrowForward size={20} /></button>}
      </div>

      {vis && <Visionneuse e={vis.e} i={vis.i} fermer={fermerVis} aller={allerVis} />}
    </section>
  );
}
