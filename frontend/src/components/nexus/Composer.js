// Composer (31 déc. 2026, puis 1er janv. 2027, Brichel) : ce qu'on ajoute se voit, par sections et par modèles ; une rangée se règle en trois pages : ses œuvres, son modèle, son style.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { posterUrl } from "@/lib/api";
import { avecStyle, BLOCS, blocOf, CARTE, ETAGERES, OBJ_SURVOL, STYLES_CARTE, useBlocs } from "@/lib/blocs";
import { annulerCompo, changeRangee, compo, DISPO, dispoDe, enleve, glisse, modele, nomDe, kanjiDe, oeuvresDe, PERSO, stylePartout, useAccueil, useCompo, vraieDispo } from "@/lib/accueil";
import { progressOf, useObjs } from "@/components/nexus/HomeBlocs";
import { Mini } from "@/components/nexus/Explorer";
import MiniBloc from "@/components/nexus/MiniBlocs";
import { regler, versItem, versRangee } from "@/components/nexus/ComposerBarres";

const ETAPES = ["Œuvres", "Modèle", "Style"];
const SECTIONS = ["Œuvres", "Visiteur", "Station"];
// les modèles de chaque rangée du visiteur, le sien d'abord
const M_PERSO = { reprendre: [[1, "comptoir"], [0, "liste"], [0, "face"], [1, "vitrine"]], coeurs: [[1, "vitrine"], [0, "eventail"], [1, "comptoir"], [0, "face"]], nouveautes: [[0, "numeros"], [1, "numeros"], [0, "paysage"], [1, "vitrine"]] };
const nomModele = (o, v) => (DISPO[o ? "objets" : "cartes"].find(([k]) => k === v) || [])[1] + (o && ["face", "paysage", "grand", "numeros"].includes(v) ? ", en objets" : "");
// une image qu'on touche : elle ne se dessine que lorsqu'elle approche, pour que le menu reste léger
const Tuile = ({ on, off, titre, dit, onClick, tid, children }) => { const ref = useRef(null), [la, setLa] = useState(false);
  useEffect(() => { if (!("IntersectionObserver" in window)) { setLa(true); return undefined; } const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { setLa(true); o.disconnect(); } }, { rootMargin: "260px" }); o.observe(ref.current); return () => o.disconnect(); }, []);
  return <button type="button" ref={ref} className={"cpo-t" + (on ? " on" : "")} aria-pressed={!!on} disabled={off} onClick={onClick} data-testid={tid}><span className="cpo-v">{la && children}</span><b>{titre}</b>{dit && <small>{dit}</small>}</button>; };
const Mots = ({ o, v, onPick, tid }) => <div className="cpo-s">{o.map(([k, l]) => <button type="button" key={k} className={(v || "") === k ? "on" : ""} aria-pressed={(v || "") === k} onClick={() => onPick(k)} data-testid={tid && tid + "-" + (k || "origine")}>{l}</button>)}</div>;
// l'arrivée choisie se joue tout de suite
const rejouer = () => setTimeout(() => document.querySelectorAll(".sx-exp .xp-c").forEach((e) => e.getAnimations().forEach((a) => { if (/^xp/.test(a.animationName || "")) { a.cancel(); a.play(); } })), 80);

// Le style et les effets, pour cette rangée ou pour toutes (avant : dans l'éditeur de thème)
function Style({ r, look, list, covers, o }) {
  const acc = useAccueil(), [tout, setTout] = useState(!r.st), [plus, setPlus] = useState(false); const st = (tout ? acc.style : r.st || acc.style) || null, l = avecStyle(look, st), T = o ? l.objet : l.carte;
  const pose = (x) => (tout ? stylePartout(x) : changeRangee(r.id, { st: x || undefined })), un = (k, v) => { pose({ ...st, [o ? "o" : "c"]: { ...st?.[o ? "o" : "c"], [k]: v } }); if (k === "arrivee") rejouer(); };
  const R = o ? ["marque", "reflet", "angle", "lumiere", "arrivee", "taille"] : ["dessin", ...(T.dessin === "nue" ? ["forme", "matiere", "contour", "titre"] : []), "marque", "reflet", "vedette", "miroir", "fond", "lumiere", ...(T.lumiere !== "aucune" ? ["couleur", "force"] : []), "arrivee", "taille"];
  const petit = list.slice(0, 2);
  return <><Mots o={[["1", "Toutes les rangées"], ["0", "Celle-ci"]]} v={tout ? "1" : "0"} onPick={(k) => setTout(k === "1")} tid="compo-portee" />
    <div className="cpo-ts cpo-sty"><Tuile on={!st} titre="Comme le thème" onClick={() => pose(null)} tid="compo-style-theme"><Mini list={petit} covers={covers} look={look} objets={o} /></Tuile>
      {Object.entries(STYLES_CARTE).map(([k, v]) => <Tuile key={k} on={st?.style === k} titre={v.nom} onClick={() => pose({ style: k })} tid={"compo-style-" + k}><Mini list={petit} covers={covers} look={avecStyle(look, { style: k })} objets={o} /></Tuile>)}</div>
    <button type="button" className="cpo-plus" aria-expanded={plus} onClick={() => setPlus((v) => !v)} data-testid="compo-effets">{plus ? "Fermer les effets" : "Régler chaque effet"}</button>
    {plus && <div className="cpo-ef">{R.map((k) => <div key={k}><h4>{CARTE[k].label}</h4><Mots o={CARTE[k].o} v={T[k]} onPick={(v) => un(k, v)} tid={"compo-" + k} /></div>)}
      <div><h4>Quand on la touche</h4><Mots o={OBJ_SURVOL} v={l.touche} onPick={(v) => pose({ ...st, touche: v })} tid="compo-touche" /></div>
      <div><h4>Le rayon</h4><Mots o={ETAGERES} v={l.etagere || "origine"} onPick={(v) => pose({ ...st, et: v === "origine" ? "" : v })} tid="compo-etagere" /></div></div>}</>;
}

export default function Composer({ all, cats, plan, blocs, onUne }) {
  const { on, sel, et } = useCompo(), acc = useAccueil(), lookT = useBlocs(), objs = useObjs(all, cats), corps = useRef(null), [sec, setSec] = useState(0);
  const covers = useMemo(() => Object.fromEntries(all.filter((x) => x.has_poster).map((x) => [x.id, posterUrl(x.id, x.updated_at, 480)])), [all]);
  const rayons = useMemo(() => [...cats].sort((a, b) => (a.order || 0) - (b.order || 0)).map((c) => ({ ...c, list: objs.filter((x) => x.it.category === c.key) })).filter((c) => c.list.length), [cats, objs]);
  const toutes = useMemo(() => rayons.flatMap((r) => r.list), [rayons]);
  const r = plan.rangees.find((x) => x.id === sel), perso = !!r?.s.r, ajout = sel[0] === "+" ? +sel.slice(1) : -1, bk = sel.startsWith("b:") ? sel.slice(2) : ""; const lookTous = useMemo(() => avecStyle(lookT, acc.style), [lookT, acc.style]), look = useMemo(() => avecStyle(lookTous, r?.st), [lookTous, r]);
  useEffect(() => { corps.current?.scrollTo(0, 0); }, [sel, et]);
  useEffect(() => () => compo({ on: false, sel: "", otee: null }), []);
  const fermer = () => { if (r && !perso && !oeuvresDe(r, rayons, toutes).length) enleve("r:" + r.id); compo({ sel: "" }); };
  const finir = () => { fermer(); compo({ on: false, sel: "" }); };
  useEffect(() => { const f = (e) => { if (e.key === "Escape" && !e.defaultPrevented) { if (sel) fermer(); } }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }); // eslint-disable-line react-hooks/exhaustive-deps
  if (!on) return null;
  const pose = (p) => changeRangee(r.id, p);
  // ce qu'on peut glisser ici : une rangée à soi, une rangée du visiteur, un bloc rangé
  const met = (k, x) => { glisse(ajout, k, x); if (x && !x.s.r) regler(x.id); else { compo({ sel: "" }); versItem(k); } };
  const etat = { reprendre: (x) => progressOf(x.it) ? { dit: progressOf(x.it).label, ratio: progressOf(x.it).ratio } : { dit: "En cours", ratio: 0.4 }, coeurs: (x) => ({ dit: x.roomLabel }), nouveautes: () => ({ dit: "Aujourd'hui" }) };
  const neuve = (o, v) => { const id = "r" + Date.now().toString(36); met("r:" + id, { id, s: v === "constellation" ? {} : rayons[0] ? { g: rayons[0].key } : {}, o, v }); };
  const perso_ = (k, o, v) => { const x = plan.rangees.find((y) => y.s.r === k); met("r:" + (x?.id || "p_" + k), { ...x, id: x?.id || "p_" + k, s: { r: k }, o, v }); };
  const list = r ? (perso ? toutes.slice(0, 4) : oeuvresDe(r, rayons, toutes)) : [], n = perso ? 9 : list.length, vu = list.length ? list : toutes;
  // une rangée neuve d'une seule œuvre : en grand, avec son objet ; dès que l'artiste choisit lui-même, on n'y touche plus
  const oeuvre = (id) => { const w = r.s.w.includes(id) ? r.s.w.filter((x) => x !== id) : [...r.s.w, id]; pose({ s: { w }, ...(r.neuf ? (w.length === 1 ? { o: 1, v: "grand" } : { o: 0, v: "face" }) : null) }); };
  const src = r && (r.s.w ? "w" : r.s.d ? "d" : "g"), tout_ = [["", "Tous les genres", "全"], ...rayons.map((c) => [c.key, c.label, c.kanji])];
  const E = r && [
    () => <>
      <div className="cpo-s" role="group" aria-label="Quelles œuvres">{[["w", "Mon choix"], ["d", "Dernières"], ["g", "Un genre"]].map(([k, l]) => <button type="button" key={k} className={src === k ? "on" : ""} aria-pressed={src === k} onClick={() => src !== k && pose({ s: k === "w" ? { w: list.slice(0, r.neuf ? 0 : 12).map((x) => x.id) } : k === "d" ? { d: 3, g: r.s.g || "" } : { g: r.s.g || "" } })} data-testid={"compo-src-" + k}>{l}</button>)}</div>
      {src === "w" ? <div className="cpo-o">{toutes.map((x) => { const i = r.s.w.indexOf(x.id); return <button type="button" key={x.id} className={i >= 0 ? "on" : ""} aria-pressed={i >= 0} onClick={() => oeuvre(x.id)} data-testid={"compo-oeuvre-" + x.id}><span>{covers[x.id] ? <img src={covers[x.id]} alt="" loading="lazy" /> : <i lang="ja">{x.emblem}</i>}{i >= 0 && <u>{i + 1}</u>}</span><b>{x.title}</b></button>; })}</div>
        : <>{src === "d" && <><h4>Combien ?</h4><div className="cpo-s">{[1, 3, 6, 10].map((k) => <button type="button" key={k} className={r.s.d === k ? "on" : ""} aria-pressed={r.s.d === k} onClick={() => pose({ s: { ...r.s, d: k } })}>{k}</button>)}</div></>}
          <h4>{src === "d" ? "De quel genre ?" : "Quel genre ?"}</h4><div className="cpo-g">{tout_.map(([k, l, j]) => <button type="button" key={k} className={(r.s.g || "") === k ? "on" : ""} aria-pressed={(r.s.g || "") === k} onClick={() => pose({ s: { ...r.s, g: k } })} data-testid={"compo-genre-" + (k || "tous")}><i lang="ja" aria-hidden="true">{j || l[0]}</i>{l}</button>)}</div></>}
    </>,
    () => <>{[[0, "En cartes"], [1, "En objets"]].map(([o, l]) => <div key={o}><h4>{l}</h4><div className="cpo-ts">{dispoDe({ ...r, o }).map(([k, nom, m]) => <Tuile key={k} on={!!r.o === !!o && vraieDispo(r, n) === k} off={n < m} titre={nom} dit={n < m ? `À partir de ${m} œuvres` : ""} onClick={() => { pose({ o, v: k, neuf: 0 }); versRangee(r.id); }} tid={`compo-dispo-${o ? "o" : "c"}-${k}`}><Mini list={vu} covers={covers} look={look} objets={!!o} etat={etat[r.s.r]} v={n < m ? "face" : k} /></Tuile>)}</div></div>)}</>,
    () => <Style r={r} look={lookT} list={vu} covers={covers} o={!!r.o} />,
  ][et];
  return createPortal(<>
    <div className="cpo-bas" data-testid="compo-bas"><button type="button" onClick={annulerCompo} data-testid="compo-annuler">Annuler</button><span>Compose ton accueil</span><button type="button" className="fort" onClick={finir} data-testid="compo-terminer">Terminer</button></div>
    {ajout >= 0 && <aside className="cpo cpo-gr" aria-label="Ajouter ici" data-testid="compo-panneau"><header><strong>Ajouter ici</strong><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={22} /></button></header>
      <nav>{SECTIONS.map((l, i) => <button type="button" key={l} className={sec === i ? "on" : ""} onClick={() => { setSec(i); corps.current?.scrollTo(0, 0); }} data-testid={"compo-section-" + i}>{l}</button>)}</nav>
      <div className="cpo-c" ref={corps}>
        {sec === 0 && [[0, "En cartes"], [1, "En objets"]].map(([o, l]) => <div key={o}><h4>{l}</h4><div className="cpo-ts">{DISPO[o ? "objets" : "cartes"].filter((x) => toutes.length >= x[2]).map(([k, nom]) => <Tuile key={k} titre={nom} onClick={() => neuve(o, k)} tid={`compo-met-${o ? "o" : "c"}-${k}`}><Mini list={toutes} covers={covers} look={lookTous} objets={!!o} v={k} /></Tuile>)}</div></div>)}
        {sec === 1 && Object.entries(PERSO).map(([k, [nom, kj, dit]]) => <div key={k}><h3><i lang="ja" aria-hidden="true">{kj}</i>{nom}</h3><p>{dit}</p><div className="cpo-ts">{M_PERSO[k].filter(([o, v]) => toutes.length >= DISPO[o ? "objets" : "cartes"].find((x) => x[0] === v)[2]).map(([o, v]) => <Tuile key={o + v} titre={nomModele(o, v)} onClick={() => perso_(k, o, v)} tid={`compo-met-p_${k}-${o ? "o" : "c"}-${v}`}><Mini list={toutes} covers={covers} look={lookTous} objets={!!o} etat={etat[k]} v={v} /></Tuile>)}</div></div>)}
        {sec === 2 && BLOCS.filter((b) => !["explorer", "sorties", "rapide"].includes(b.key)).map((b) => <div key={b.key}><h3><i lang="ja" aria-hidden="true">{b.kj}</i>{b.label}</h3>{plan.page.includes(b.key) && <p>Déjà sur la page : il viendra ici.</p>}<div className="cpo-ts">{b.v.map(([v, nom]) => <Tuile key={v} titre={nom} onClick={() => { modele(b.key, v); met(b.key); }} tid={`compo-met-${b.key}-${v}`}><MiniBloc k={b.key} v={v} list={toutes} covers={covers} /></Tuile>)}</div></div>)}</div></aside>}
    {bk && <aside className="cpo" aria-label={"Régler " + blocOf(bk).label} data-testid="compo-panneau"><em lang="ja" aria-hidden="true">{blocOf(bk).kj}</em><header><strong>{blocOf(bk).label}</strong><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={22} /></button></header>
      <div className="cpo-c" ref={corps}>{["une", "entete"].includes(bk) && <button type="button" className="cpo-plus" onClick={() => { compo({ sel: "" }); if (bk === "une") onUne(); else window.dispatchEvent(new CustomEvent("nx-banniere")); }} data-testid="compo-contenu">{bk === "une" ? "Ses images et ses annonces" : "Le nom, la phrase, l'image"}</button>}
        <div className="cpo-ts">{blocOf(bk).v.map(([v, nom, dit]) => <Tuile key={v} on={blocs.v[bk] === v} titre={nom} dit={dit} onClick={() => { modele(bk, v); versItem(bk); }} tid={`compo-modele-${v}`}><MiniBloc k={bk} v={v} list={toutes} covers={covers} /></Tuile>)}</div></div></aside>}
    {r && <aside className="cpo" aria-label="Régler la rangée" data-testid="compo-panneau"><em lang="ja" aria-hidden="true">{kanjiDe(r, rayons)}</em>
      <header><label><input value={r.t || ""} placeholder={nomDe({ ...r, t: "" }, rayons, n)} maxLength={48} onChange={(e) => pose({ t: e.target.value.replace(/[<>]/g, "") })} aria-label="Nom de la rangée" data-testid="compo-nom" /></label><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={22} /></button></header>
      <nav>{ETAPES.map((l, i) => (perso && !i ? null : <button type="button" key={l} className={et === i ? "on" : ""} aria-current={et === i ? "step" : undefined} disabled={i > 0 && !n} onClick={() => compo({ et: i })} data-testid={"compo-etape-" + i}>{l}</button>))}</nav>
      <div className="cpo-c" ref={corps}>{E()}</div>
    </aside>}</>, document.body);
}
