import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoArrowBack, IoArrowForward, IoClose, IoMusicalNotesOutline, IoSwapHorizontalOutline, IoSwapVerticalOutline, IoExpandOutline } from "react-icons/io5";
import { api } from "@/lib/api";
import { CHAPITRES, ETAPES } from "@/data/chronologie";
import "@/components/tour/chronologie.css";

/* La Chronologie : la Station de ses débuts à aujourd'hui, comme les salles d'un musée.
   Publique (À propos de la Station) et dans la tour (Vision). Deux lectures : la frise (on la fait glisser)
   ou le récit (de haut en bas). Chaque chapitre a sa couleur d'ambiance, la salle au centre s'éclaire,
   les captures sont posées comme de vrais appareils et s'agrandissent d'un geste. Elles ne se chargent qu'en approchant. */

const cache = new Map();
function useImage(nom, actif) {
  const [u, setU] = useState(cache.get(nom) || "");
  useEffect(() => {
    if (!actif || u) return undefined; let ok = true;
    api.get(`/vision/chrono/${nom}`, { responseType: "blob" }).then((r) => { const x = URL.createObjectURL(r.data); cache.set(nom, x); if (ok) setU(x); }).catch(() => {});
    return () => { ok = false; };
  }, [nom, actif, u]);
  return u;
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

function Etape({ e, n, couleur, ouvrir }) {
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
      <div className="chr-corps">
        <header><span className="chr-n mono">{String(n).padStart(2, "0")}</span><time className="mono">{e.date}</time></header>
        <h3>{e.titre}</h3>
        <p className="chr-txt">{e.texte}</p>
        {e.points?.length > 0 && <ul className="chr-pts">{e.points.map((p) => <li key={p}>{p}</li>)}</ul>}
        {e.son && <p className="chr-son"><IoMusicalNotesOutline aria-hidden="true" /><span>{e.son}</span></p>}
      </div>
    </article>
  );
}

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
  const [sens, setSens] = useState(() => { try { return localStorage.getItem("nx-chrono-sens") || "frise"; } catch (_) { return "frise"; } });
  const choisir = (s) => { setSens(s); try { localStorage.setItem("nx-chrono-sens", s); } catch (_) { /* rien */ } };
  const racine = useRef(null); const piste = useRef(null);
  const [prog, setProg] = useState(0); const [vis, setVis] = useState(null); const [chap, setChap] = useState(CHAPITRES[0].k);
  const groupes = useMemo(() => CHAPITRES.map((c) => ({ ...c, etapes: ETAPES.filter((e) => e.ch === c.k) })).filter((c) => c.etapes.length), []);
  const numero = useMemo(() => Object.fromEntries(ETAPES.map((e, i) => [e.id, i + 1])), []);
  const couleur = useMemo(() => Object.fromEntries(CHAPITRES.map((c) => [c.k, c.c])), []);
  const nbCaps = ETAPES.reduce((a, e) => a + (e.images?.length || 0), 0);
  const amb = couleur[chap] || "#e2453a";

  // à chaque mouvement : la barre de visite, la salle la plus proche du centre s'éclaire, et la couleur du chapitre
  const mesurer = useCallback(() => {
    const el = piste.current; if (!el) return;
    const fr = sens === "frise"; const W = window.innerWidth; const H = window.innerHeight;
    const r0 = el.getBoundingClientRect();
    if (fr) { const m = el.scrollWidth - el.clientWidth; setProg(m > 0 ? el.scrollLeft / m : 0); }
    else setProg(Math.min(1, Math.max(0, -r0.top / Math.max(1, r0.height - H))));
    let best = null; let bd = 1e9;
    el.querySelectorAll(".chr-etape,.chr-chap").forEach((x) => {
      const r = x.getBoundingClientRect(); const c = fr ? (r.left + r.width / 2 - W / 2) / W : (r.top + r.height / 2 - H / 2) / H;
      const f = Math.max(0, 1 - Math.abs(c) * 1.6); x.style.setProperty("--f", f.toFixed(3)); x.style.setProperty("--px", c.toFixed(3));
      if (Math.abs(c) < bd) { bd = Math.abs(c); best = x; }
    });
    const k = best?.dataset.chap; if (k) setChap((o) => (o === k ? o : k));
  }, [sens]);
  useEffect(() => {
    const el = piste.current; if (!el) return undefined; let raf = 0;
    const tick = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(mesurer); };
    const roue = (ev) => { if (sens !== "frise" || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return; const m = el.scrollWidth - el.clientWidth; if ((ev.deltaY > 0 && el.scrollLeft >= m - 1) || (ev.deltaY < 0 && el.scrollLeft <= 0)) return; ev.preventDefault(); el.scrollLeft += ev.deltaY; };
    el.addEventListener("scroll", tick, { passive: true }); window.addEventListener("scroll", tick, { passive: true, capture: true }); window.addEventListener("resize", tick);
    el.addEventListener("wheel", roue, { passive: false }); tick();
    return () => { cancelAnimationFrame(raf); el.removeEventListener("scroll", tick); window.removeEventListener("scroll", tick, { capture: true }); window.removeEventListener("resize", tick); el.removeEventListener("wheel", roue); };
  }, [sens, mesurer]);

  const glisser = (d) => { const el = piste.current; if (!el) return; el.scrollBy({ left: d * Math.min(el.clientWidth * 0.75, 640), behavior: "smooth" }); };
  const aller = (id) => { const t = document.getElementById(id); if (!t) return; if (sens === "frise") { const el = piste.current; el.scrollTo({ left: t.offsetLeft - (el.clientWidth - t.offsetWidth) / 2, behavior: "smooth" }); racine.current?.scrollIntoView({ behavior: "smooth", block: "start" }); } else t.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const clavier = (ev) => { if (sens !== "frise") return; if (ev.key === "ArrowRight") { ev.preventDefault(); glisser(1); } if (ev.key === "ArrowLeft") { ev.preventDefault(); glisser(-1); } };
  const allerVis = useCallback((d) => setVis((v) => ({ ...v, i: (v.i + d + v.e.images.length) % v.e.images.length })), []);
  const fermerVis = useCallback(() => setVis(null), []);

  return (
    <section ref={racine} className={"chr " + sens + (publique ? " publique" : "")} style={{ "--amb": amb }} data-testid="chronologie">
      <i className="chr-amb" style={{ backgroundColor: amb }} aria-hidden="true" />
      <header className="chr-tete">
        <small className="mono">// {publique ? "L'ÉVOLUTION DE LA STATION" : "LA CHRONOLOGIE · STATION NEXUS"}</small>
        <h2>De la première Station<br />à aujourd'hui</h2>
        <p>{publique ? "Tout ce que vous voyez ici s'est construit pas à pas. Voici les grandes étapes, dans l'ordre, avec ce qu'on voyait à l'écran." : "Chaque grande étape, dans l'ordre, avec ce qu'on voyait à l'écran. Pour mesurer le chemin."}</p>
        <dl className="chr-chiffres">
          <div><dt>{ETAPES.length}</dt><dd>étapes</dd></div>
          <div><dt>{groupes.length}</dt><dd>chapitres</dd></div>
          <div><dt>{nbCaps}</dt><dd>captures</dd></div>
          <div><dt>5</dt><dd>mois</dd></div>
        </dl>
        <div className="chr-sens" role="group" aria-label="Façon de lire">
          <button className={sens === "frise" ? "on" : ""} aria-pressed={sens === "frise"} onClick={() => choisir("frise")} data-testid="chr-frise"><IoSwapHorizontalOutline aria-hidden="true" />La frise</button>
          <button className={sens === "recit" ? "on" : ""} aria-pressed={sens === "recit"} onClick={() => choisir("recit")} data-testid="chr-recit"><IoSwapVerticalOutline aria-hidden="true" />Le récit</button>
        </div>
      </header>

      <nav className="chr-chaps" aria-label="Chapitres">
        {groupes.map((c) => <button key={c.k} className={c.k === chap ? "on" : ""} style={{ "--c": c.c }} onClick={() => aller("chap-" + c.k)}><b>{c.n}</b><span>{c.t}</span></button>)}
        <span className="chr-prog" aria-hidden="true"><i style={{ transform: `scaleX(${prog})` }} /></span>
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
              {c.etapes.map((e) => <Etape key={e.id} e={e} n={numero[e.id]} couleur={c.c} ouvrir={(et, i) => setVis({ e: et, i })} />)}
            </div>
          ))}
          <div className="chr-fin" data-chap="voix"><small className="mono">// LA SUITE</small><p>La prochaine grande étape s'écrira ici.</p></div>
        </div>
        {sens === "frise" && <button className="chr-fl d" onClick={() => glisser(1)} aria-label="Étapes suivantes"><IoArrowForward size={20} /></button>}
      </div>

      {vis && <Visionneuse e={vis.e} i={vis.i} fermer={fermerVis} aller={allerVis} />}
    </section>
  );
}
