import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoClose, IoExpandOutline, IoPlay, IoPause, IoPlaySkipBack, IoPlaySkipForward, IoSwapHorizontal, IoSwapVertical } from "react-icons/io5";
import { PAGES, pageLabel } from "@/components/atelier/groups";
import { EQUIPE, faceUrl } from "@/data/equipe";
import { parler, choisirTexture, lireTexture } from "@/components/atelier/navs/Navs";

// =====================================================================================
//  Trois façons d'ouvrir un artefact (PC)
//   · clic gauche : la page en grand
//   · clic droit  : le panneau rapide de l'artefact, à droite (comme dans le prototype)
//   · glisser     : l'artefact se pose à gauche, à droite, en haut ou en bas → côte à côte (3 au plus)
//  Sur téléphone : l'appui long ouvre le panneau rapide, qui monte du bas ; pas de côte à côte.
// =====================================================================================

export const APP_MIME = "application/x-nexus-app";
export const ouvrirPanneau = (p, opts) => { try { window.dispatchEvent(new CustomEvent("nx-cote", { detail: { p, opts } })); } catch (_) { /* rien */ } };
// rend un bouton d'appli glissable vers l'écran principal (côte à côte) et ouvrable en panneau (clic droit / appui long)
export function appliGeste(p, opts) {
  let t = null, sx = 0, sy = 0;
  const clear = () => { clearTimeout(t); t = null; };
  const ok = PAGES[p] && !String(p).startsWith("@") && p !== "home";
  const fin = (() => { try { return window.matchMedia("(pointer: fine)").matches; } catch (_) { return true; } })(); // pas de glisser au doigt : l'appui long ouvre le panneau
  return {
    draggable: ok && fin,
    onDragStart: (e) => { if (!ok) return; e.dataTransfer.setData(APP_MIME, p); e.dataTransfer.setData("text/plain", pageLabel(p)); e.dataTransfer.effectAllowed = "copy"; window.dispatchEvent(new CustomEvent("nx-glisse", { detail: p })); },
    onDragEnd: () => window.dispatchEvent(new CustomEvent("nx-glisse", { detail: null })),
    onContextMenu: (e) => { e.preventDefault(); e.stopPropagation(); ouvrirPanneau(p, typeof opts === "function" ? opts() : opts); },
    onTouchStart: (e) => { const q = e.touches[0]; sx = q.clientX; sy = q.clientY; t = setTimeout(() => { t = "done"; navigator.vibrate?.(12); ouvrirPanneau(p, typeof opts === "function" ? opts() : opts); }, 520); },
    onTouchMove: (e) => { const q = e.touches[0]; if (t && t !== "done" && Math.hypot(q.clientX - sx, q.clientY - sy) > 10) clear(); },
    onTouchEnd: (e) => { if (t === "done") e.preventDefault(); clear(); },
  };
}

// ---------------------------------------------------------------- le panneau rapide (clic droit)
const Ligne = ({ img, t, s, onClick, tid }) => (
  <button type="button" className="pr-li" onClick={onClick} data-testid={tid}>
    <i className="pr-im" style={img ? { backgroundImage: `url(${JSON.stringify(img)})` } : undefined} aria-hidden="true" />
    <span><b>{t}</b>{s && <small>{s}</small>}</span>
  </button>
);
const quand = (d) => { if (!d) return ""; const x = new Date(d); if (Number.isNaN(+x)) return ""; const n = Math.round((Date.now() - x) / 864e5); return n <= 0 ? "aujourd'hui" : n === 1 ? "hier" : `il y a ${n} jours`; };

export function PanneauRapide({ p, D, ctx, radio, openPage, onClose, opts, onCote, petit }) {
  const at = D.at; const items = at.items || [];
  const allerA = (v) => { onClose(); ctx.go(v); };
  const corps = (() => {
    if (p === "radio") {
      const l = at.config?.radio || [];
      return (<>
        <div className="pr-radio">
          <i className="pr-im big" style={radio?.pl?.thumb || l[0]?.thumb ? { backgroundImage: `url(${JSON.stringify(radio?.pl?.thumb || l[0]?.thumb)})` } : undefined} aria-hidden="true" />
          <div><span className="k">{radio?.pl ? (radio.playing ? "EN ONDE" : "EN PAUSE") : "TA RADIO"}</span><b>{radio?.pl ? radio.info?.title || radio.pl.title : l.length ? `${l.length} disque${l.length > 1 ? "s" : ""}` : "Pas encore de disque"}</b>
            {radio?.pl && <div className="pr-ctl"><button type="button" onClick={radio.prev} aria-label="Titre d'avant"><IoPlaySkipBack /></button><button type="button" className="go" onClick={radio.toggle} aria-label={radio.playing ? "Pause" : "Lecture"}>{radio.playing ? <IoPause /> : <IoPlay />}</button><button type="button" onClick={radio.next} aria-label="Titre suivant"><IoPlaySkipForward /></button></div>}</div>
        </div>
        {l.length > 0 && <><p className="k pr-k">TES DISQUES</p>{l.slice(0, 8).map((x) => <Ligne key={x.id} img={x.thumb || x.cover} t={x.title || "Disque"} s={radio?.pl?.id === x.id ? "En cours" : "Lancer"} onClick={() => radio.play(x)} tid={`pr-radio-${x.id}`} />)}</>}
      </>);
    }
    if (p === "creations") {
      const oe = items.filter((i) => i.fields?.oeuvre).slice(0, 10);
      return oe.length ? oe.map((o) => <Ligne key={o.id} img={D.imgOfItem(o)} t={o.title} s={[o.fields?.format, quand(o.updated_at)].filter(Boolean).join(" · ")} onClick={() => allerA({ name: "oeuvre", id: o.id })} />) : <p className="pr-d">Pas encore d'œuvre : la page complète t'aide à créer la première.</p>;
    }
    if (p === "universes") return D.unis.slice(0, 10).map((u) => <Ligne key={u.id} img={D.coverOfUni(u)} t={u.name} s={u.description ? u.description.slice(0, 60) : `${items.filter((i) => i.universe_id === u.id).length} fiches`} onClick={() => allerA({ name: "universe", id: u.id })} />);
    if (p === "manuscrit") { const ms = items.filter((i) => i.fields?.manuscrit).slice(0, 8); return ms.length ? ms.map((m) => <Ligne key={m.id} img={D.imgOfItem(m)} t={m.title} s={quand(m.updated_at)} onClick={() => allerA({ name: "manuscrit", id: m.id })} />) : <p className="pr-d">Aucun manuscrit pour l'instant.</p>; }
    if (p === "tasks") return D.todo.length ? <ul className="pr-todo">{D.todo.slice(0, 10).map((t) => <li key={t.id}><span className="pr-dot" aria-hidden="true" /><span><b>{t.title}</b>{t.due && <small>{new Date(t.due).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</small>}</span></li>)}</ul> : <p className="pr-d">Rien à faire : profite.</p>;
    if (p === "inbox") { const ib = items.filter((i) => !i.universe_id && !i.fields?.template && !i.fields?.alexandrie && !i.fields?.vision).slice(0, 10); return ib.length ? ib.map((i) => <Ligne key={i.id} img={D.imgOfItem(i)} t={i.title || "Sans titre"} s={quand(i.updated_at)} onClick={() => { onClose(); D.openItem(i); }} />) : <p className="pr-d">Rien en attente.</p>; }
    if (p === "equipe") return Object.keys(EQUIPE).filter((w) => ["rei", "sayuri", "elise", "ines", "mina"].includes(w)).map((w) => <Ligne key={w} img={faceUrl(w, "neutre")} t={EQUIPE[w].nom} s={w === "rei" ? "Lui parler" : "À l'oreillette"} onClick={() => { onClose(); parler(w); }} />);
    if (p === "settings") {
      const nav = (() => { try { return localStorage.getItem("nexus-nav-mode") || "classic"; } catch (_) { return "classic"; } })(); const tex = lireTexture();
      const setNav = (k) => { try { localStorage.setItem("nexus-nav-mode", k); } catch (_) { /* rien */ } window.dispatchEvent(new Event("nexus-nav-mode")); onClose(); };
      return (<>
        <p className="k pr-k">NAVIGATION</p>
        <div className="pr-choix">{[["classic", "Classique"], ["hall", "Hall"], ["lanceur", "Lanceur"], ["antre", "Antre"]].map(([k, l]) => <button type="button" key={k} aria-pressed={nav === k || (k === "classic" && nav === "hub")} onClick={() => setNav(k)}>{l}</button>)}</div>
        <p className="k pr-k">TEXTURE</p>
        <div className="pr-choix">{[["auto", "Selon le thème"], ["verre", "Verre"], ["sombre", "Sombre"]].map(([k, l]) => <button type="button" key={k} aria-pressed={tex === k} onClick={() => { choisirTexture(k); onClose(); }}>{l}</button>)}</div>
      </>);
    }
    // les autres artefacts : ce qu'ils font, et ce que tu y as fait récemment
    const rec = D.recents.slice(0, 5);
    return (<>
      {PAGES[p]?.sub && <p className="k pr-k">{PAGES[p].sub}</p>}
      {rec.length > 0 && <><p className="k pr-k">RÉCENTS DANS L'ATELIER</p>{rec.map((i) => <Ligne key={i.id} img={D.imgOfItem(i)} t={i.title || "Sans titre"} s={quand(i.updated_at)} onClick={() => { onClose(); D.openItem(i); }} />)}</>}
    </>);
  })();
  const ent = (opts || []).filter((x) => x && x !== "-" && x.label);
  useEffect(() => { const k = (e) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  // au-dessus de tout (navigations, lanceur, Équipe) : le panneau vit à la racine de la page, avec un fond qui le ferme
  return createPortal(<>
    <div className={"pr-fond" + (petit ? " bas" : "")} onClick={onClose} aria-hidden="true" />
    <aside className={"pr" + (petit ? " pr-bas" : "")} role="dialog" aria-label={`${pageLabel(p)}, panneau rapide`} data-testid="panneau-rapide">
      <header className="pr-h">
        <span className="k">// PANNEAU RAPIDE</span><b>{pageLabel(p)}</b>
        <button type="button" onClick={() => { onClose(); openPage(p); }} title="Page complète" aria-label="Ouvrir la page complète" data-testid="pr-complet"><IoExpandOutline /></button>

        <button type="button" onClick={onClose} title="Fermer" aria-label="Fermer le panneau" data-testid="pr-fermer"><IoClose /></button>
      </header>
      <div className="pr-b">{corps}</div>
      <footer className="pr-f">
        <button type="button" className="pr-go" onClick={() => { onClose(); openPage(p); }}>Page complète</button>
        {!petit && onCote && <div className="pr-cote" role="group" aria-label="Mettre côte à côte"><span>Côte à côte</span>{[["gauche", "←", "à gauche"], ["droite", "→", "à droite"], ["haut", "↑", "en haut"], ["bas", "↓", "en bas"]].map(([z, ic, l]) => <button type="button" key={z} onClick={() => { onClose(); onCote(p, z); }} aria-label={`${pageLabel(p)} ${l}, côte à côte`} title={l} data-testid={`pr-cote-${z}`}>{ic}</button>)}</div>}
        {ent.length > 0 && <details className="pr-opts"><summary>Ranger dans le menu de gauche</summary>{ent.map((x, i) => <button type="button" key={i} onClick={() => { onClose(); x.onClick?.(); }}>{String(x.label).trim()}</button>)}</details>}
      </footer>
    </aside></>, document.body);
}

// ---------------------------------------------------------------- le côte à côte (jusqu'à 3)
// arbre : { t: "f", k } (une feuille : "main" = ta page, ou une appli) | { t: "row"|"col", c: [..], r: [..] }
const feuilles = (n) => (n.t === "f" ? [n.k] : n.c.flatMap(feuilles));
const norm = (n) => { if (n.t === "f") return n; const c = n.c.map(norm).flatMap((x) => (x.t === n.t ? x.c : [x])); if (c.length === 1) return c[0]; const r = c.map(() => 1 / c.length); return { ...n, c, r: n.r && n.r.length === c.length ? n.r : r }; };
export function poser(tree, cible, zone, k) {
  const nouv = { t: "f", k };
  const go = (n) => {
    if (n.t === "f") {
      if (n.k !== cible) return n;
      if (zone === "centre") return nouv;
      const dir = zone === "gauche" || zone === "droite" ? "row" : "col";
      return { t: dir, c: zone === "gauche" || zone === "haut" ? [nouv, n] : [n, nouv], r: [0.5, 0.5] };
    }
    return { ...n, c: n.c.map(go), r: null };
  };
  return norm(go(tree));
}
export const retirer = (tree, k) => { const go = (n) => (n.t === "f" ? (n.k === k ? null : n) : { ...n, c: n.c.map(go).filter(Boolean), r: null }); const t = go(tree); return t ? norm(t) : { t: "f", k: "main" }; };
const intervertir = (tree, path) => { const go = (n, p) => (p.length ? { ...n, c: n.c.map((x, i) => (i === p[0] ? go(x, p.slice(1)) : x)) } : { ...n, c: [...n.c].reverse(), r: n.r ? [...n.r].reverse() : null }); return go(tree, path); };
const remplacerK = (tree, de, vers) => { const go = (n) => (n.t === "f" ? (n.k === de ? { t: "f", k: vers } : n) : { ...n, c: n.c.map(go) }); return go(tree); };

export const urlFenetre = (p) => { try { const u = new URL(window.location.href); u.searchParams.set("cote", p); u.searchParams.set("direct", "1"); u.hash = "atelier"; return u.toString(); } catch (_) { return ""; } };

function Fenetre({ k, onFermer, onGrand }) {
  return (
    <div className="sp-fen" data-sp-leaf={k}>
      <header className="sp-h"><span className="k">CÔTE À CÔTE · {pageLabel(k)}</span>
        <button type="button" onClick={onGrand} title="Ouvrir en grand" aria-label={`${pageLabel(k)} en grand`}><IoExpandOutline /></button>
        <button type="button" onClick={onFermer} title="Retirer du côte à côte" aria-label={`Retirer ${pageLabel(k)} du côte à côte`}><IoClose /></button></header>
      <div className="sp-in"><p className="sp-charge mono" aria-hidden="true">OUVERTURE DE {pageLabel(k).toUpperCase()}…</p><iframe src={urlFenetre(k)} title={`${pageLabel(k)}, côte à côte`} /></div>
    </div>
  );
}

function Noeud({ n, path, set, tree, main, onFermer, onGrand }) {
  const box = useRef(null);
  if (n.t === "f") return n.k === "main" ? <div className="sp-main" data-sp-leaf="main"><p className="sp-main-k" aria-hidden="true">TA PAGE</p>{main}</div> : <Fenetre k={n.k} onFermer={() => onFermer(n.k)} onGrand={() => onGrand(n.k)} />;
  const r = n.r || n.c.map(() => 1 / n.c.length);
  const tirer = (i) => (e) => {
    e.preventDefault(); const el = box.current; if (!el) return; const R = el.getBoundingClientRect(); const row = n.t === "row";
    const mv = (ev) => { const x = row ? (ev.clientX - R.left) / R.width : (ev.clientY - R.top) / R.height; const avant = r.slice(0, i).reduce((a, b) => a + b, 0); const paire = r[i] + r[i + 1]; const a = Math.min(Math.max(x - avant, 0.15 * paire), 0.85 * paire); const nr = [...r]; nr[i] = a; nr[i + 1] = paire - a;
      const go = (m, p) => (p.length ? { ...m, c: m.c.map((x2, j) => (j === p[0] ? go(x2, p.slice(1)) : x2)) } : { ...m, r: nr }); set(go(tree, path)); };
    const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); document.body.classList.remove("sp-tire"); };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); document.body.classList.add("sp-tire");
  };
  return (
    <div ref={box} className={"sp-" + n.t}>
      {n.c.map((c, i) => [
        <div key={"p" + i} className="sp-cell" style={{ flex: `${r[i]} 1 0` }}><Noeud n={c} path={[...path, i]} set={set} tree={tree} main={main} onFermer={onFermer} onGrand={onGrand} /></div>,
        i < n.c.length - 1 && <div key={"d" + i} className="sp-div" role="separator" aria-orientation={n.t === "row" ? "vertical" : "horizontal"} onPointerDown={tirer(i)}>
          <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => set(intervertir(tree, path))} title="Intervertir" aria-label="Intervertir les positions">{n.t === "row" ? <IoSwapHorizontal /> : <IoSwapVertical />}</button></div>,
      ])}
    </div>
  );
}

const ZONES = { gauche: "à gauche", droite: "à droite", haut: "en haut", bas: "en bas", centre: "à la place" };
// la zone de dépôt, bien visible pendant le glisser
function Depot({ tree, root, k, onPoser }) {
  const [vis, setVis] = useState(null);
  const n = feuilles(tree).length;
  const calc = (e) => {
    const els = [...(root.current?.querySelectorAll("[data-sp-leaf]") || [])];
    const R0 = root.current?.getBoundingClientRect(); if (!R0) return null;
    const box = (x) => { const r = x.getBoundingClientRect(); return r.width > 2 ? r : R0; }; // ta page seule (pas encore de côte à côte) : toute la zone
    let el = els.find((x) => { const R = box(x); return e.clientX >= R.left && e.clientX <= R.right && e.clientY >= R.top && e.clientY <= R.bottom; });
    if (!el) el = els[0]; if (!el) return null;
    const R = box(el); const fx = (e.clientX - R.left) / R.width, fy = (e.clientY - R.top) / R.height;
    const cible = el.dataset.spLeaf;
    let zone = "centre"; const d = { gauche: fx, droite: 1 - fx, haut: fy, bas: 1 - fy }; const m = Object.entries(d).sort((a, b) => a[1] - b[1])[0];
    if (m[1] < 0.3 || cible === "main") zone = m[0];
    if (cible === "main" && zone === "centre") zone = m[0];
    const plein = n >= 3 && zone !== "centre";
    const rect = { l: R.left - R0.left, t: R.top - R0.top, w: R.width, h: R.height };
    if (zone === "gauche") rect.w /= 2; if (zone === "droite") { rect.l += rect.w / 2; rect.w /= 2; } if (zone === "haut") rect.h /= 2; if (zone === "bas") { rect.t += rect.h / 2; rect.h /= 2; }
    return { cible, zone: plein ? "plein" : zone, rect, cibleNom: cible === "main" ? "ta page" : pageLabel(cible) };
  };
  return (
    <div className="sp-drop" onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; const v = calc(e); setVis((o) => (o && v && o.cible === v.cible && o.zone === v.zone ? o : v)); }}
      onDragLeave={(e) => { if (e.currentTarget === e.target) setVis(null); }}
      onDrop={(e) => { e.preventDefault(); const p = e.dataTransfer.getData(APP_MIME) || k; const v = calc(e); setVis(null); if (p && v && v.zone !== "plein") onPoser(v.cible, v.zone, p); }} data-testid="sp-drop">
      <p className="sp-astuce">Dépose {pageLabel(k)} {n >= 3 ? "sur une appli pour la remplacer (3 au plus)" : "à gauche, à droite, en haut, en bas, ou sur une appli pour la remplacer"}</p>
      {vis && <div className={"sp-zone z-" + vis.zone} style={{ left: vis.rect.l, top: vis.rect.t, width: vis.rect.w, height: vis.rect.h }}>
        <span>{vis.zone === "plein" ? "3 applis au plus : dépose sur une appli pour la remplacer" : vis.zone === "centre" ? `${pageLabel(k)} remplace ${vis.cibleNom}` : `${pageLabel(k)} ${ZONES[vis.zone]}`}</span></div>}
    </div>
  );
}

export function CoteACote({ tree, setTree, main, glisse, onGrand }) {
  const root = useRef(null);
  const n = feuilles(tree).length;
  const fermer = (k) => setTree(retirer(tree, k));
  const poserIci = (cible, zone, p) => {
    if (feuilles(tree).includes(p) && zone !== "centre") return; // déjà là
    if (zone === "centre") { if (cible === "main") return; setTree(remplacerK(tree, cible, p)); return; }
    if (n >= 3) return;
    setTree(poser(tree, cible, zone, p));
  };
  return (
    <div ref={root} className={"sp-root" + (n > 1 ? " actif" : "")} data-testid="sp-root">
      {n > 1 && <div className="sp-barre"><span className="k">CÔTE À CÔTE · {n} / 3</span><button type="button" onClick={() => setTree({ t: "f", k: "main" })} data-testid="sp-fin">Fermer le côte à côte</button></div>}
      <div className="sp-zone-tree"><Noeud n={tree} path={[]} set={setTree} tree={tree} main={main} onFermer={fermer} onGrand={(k) => { setTree(retirer(tree, k)); onGrand(k); }} /></div>
      {glisse && <Depot tree={tree} root={root} k={glisse} onPoser={poserIci} />}
    </div>
  );
}

export function useGlisse() {
  const [g, setG] = useState(null);
  // la zone de dépôt ne reste jamais affichée : fin du glisser, dépôt, clic, toucher ou Échap la retirent
  useEffect(() => { const f = (e) => setG(e.detail || null); const fin = () => setG(null); const k = (e) => e.key === "Escape" && fin();
    const ev = ["drop", "dragend", "pointerdown", "touchend", "blur"]; window.addEventListener("nx-glisse", f); ev.forEach((x) => window.addEventListener(x, fin)); window.addEventListener("keydown", k);
    return () => { window.removeEventListener("nx-glisse", f); ev.forEach((x) => window.removeEventListener(x, fin)); window.removeEventListener("keydown", k); }; }, []);
  return g;
}
export const useArbre = () => { const [t, setT] = useState(() => { try { return JSON.parse(sessionStorage.getItem("nx-cote-a-cote") || "null") || { t: "f", k: "main" }; } catch (_) { return { t: "f", k: "main" }; } });
  const set = (x) => { setT(x); try { sessionStorage.setItem("nx-cote-a-cote", JSON.stringify(x)); } catch (_) { /* rien */ } };
  return useMemo(() => [t, set], [t]); // eslint-disable-line react-hooks/exhaustive-deps
};
