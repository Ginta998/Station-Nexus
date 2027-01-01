// Composer (31 déc. 2026, puis 1er janv. 2027, Brichel) : ce qu'on ajoute se voit, par sections et par modèles ; une rangée se règle en trois pages : ses œuvres, son modèle, son style.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { posterUrl } from "@/lib/api";
import { avecStyle, BLOCS, blocOf, CARTE, ETAGERES, HAB, OBJ_SURVOL, STYLES_CARTE, useBlocs } from "@/lib/blocs";
import { toast } from "sonner";
import { annulerCompo, changeRangee, compo, depuisLeTheme, DISPO, dispoDe, enleve, FICHES, garder, glisse, habDe, modele, nomDe, oeuvresDe, PERSO, regleBloc, stylePartout, useAccueil, useCompo, vraieDispo } from "@/lib/accueil";
import { progressOf, useObjs } from "@/components/nexus/HomeBlocs";
import { Mini } from "@/components/nexus/Explorer";
import MiniBloc from "@/components/nexus/MiniBlocs";
import { regler, versItem, versRangee } from "@/components/nexus/ComposerBarres";

const ETAPES = ["Œuvres", "Présentoir", "Style", "Bloc"];
const SECTIONS = ["Œuvres", "Visiteur", "Station"];
// les modèles de chaque rangée du visiteur, le sien d'abord
const M_PERSO = { reprendre: [[1, "comptoir"], [0, "liste"], [0, "face"], [1, "vitrine"]], coeurs: [[1, "vitrine"], [0, "eventail"], [1, "comptoir"], [0, "face"]], nouveautes: [[0, "numeros"], [0, "paysage"], [1, "comptoir"], [1, "vitrine"]] };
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
      </div>}</>;
}

// Ce qu'on choisit se voit : une petite rangée dessinée avec ses propres images
const Dessin = ({ im, prem, sous, n = 3 }) => <span className={"cpo-d" + (prem ? " p" : "")}>{Array.from({ length: n }, (_, i) => <span key={i}><i style={{ backgroundImage: `url("${(prem && !i ? im.large : im.debout[i % Math.max(1, im.debout.length)]) || ""}")` }} />{sous && <>{sous !== "etiq" && <u />}{sous !== "titre" && <em />}</>}</span>)}</span>;
// Le bloc lui-même : son fond, son titre, ce qu'on écrit sous les œuvres (avant : dans l'éditeur de thème)
function LeBloc({ k, r, look, im, cartes, auto = true, theme }) {
  const acc = useAccueil(), [tout, setTout] = useState(false), h = { ...theme, ...(tout ? acc.hab.tous : habDe(acc, k)) }, pose = (p) => regleBloc(tout ? "tous" : k, p), st = r && (tout ? acc.style : r.st || acc.style);
  const T = (o, v, c, tid, f) => <div className="cpo-ts trois">{o.map(([x, l]) => <Tuile key={x} on={(v ?? "") === x} titre={l} onClick={() => pose({ [c]: x })} tid={`${tid}-${x || "rien"}`}>{f(x)}</Tuile>)}</div>;
  return <><Mots o={[["0", r ? "Cette rangée" : "Ce bloc"], ["1", "Toute la page"]]} v={tout ? "1" : "0"} onPick={(x) => setTout(x === "1")} tid="compo-bloc-portee" />
    {(r || tout) && <><h4>Sous les œuvres</h4>{T([["", "Rien"], ["titre", "Leur titre"], ["etiq", "Étiquettes"], ["deux", "Les deux"]], h.sous ?? (look.carte.dessin === "nexus" && !r?.o ? "titre" : ""), "sous", "compo-sous", (x) => <Dessin im={im} sous={x} />)}
      {(cartes || tout) && <><h4>La première œuvre</h4>{T([["oui", "En paysage"], ["non", "Comme les autres"]], h.prem || (auto ? "oui" : "non"), "prem", "compo-prem", (x) => <Dessin im={im} prem={x === "oui"} />)}</>}
      <h4>Entre les œuvres</h4><Mots o={[["serre", "Serré"], ["", "Normal"], ["large", "Aéré"]]} v={h.air} onPick={(v) => pose({ air: v })} tid="compo-air" /></>}
    <h4>Le fond, d'un bord à l'autre</h4>{T(HAB.fond.o, h.fond, "fond", "compo-fond", (x) => <span className={"cpo-fo f-" + (x || "nu")} style={{ backgroundImage: `url("${im.large || ""}")` }}><i /></span>)}
    {r && <><h4>Le rayon</h4><Mots o={ETAGERES} v={look.etagere || "origine"} onPick={(v) => { const s = { ...st, et: v === "origine" ? "" : v }; if (tout) stylePartout(s); else changeRangee(r.id, { st: s }); }} tid="compo-etagere" /></>}
    <h4>Le titre</h4><Mots o={[["", "Montré"], ["non", "Caché"]]} v={h.nom} onPick={(v) => pose({ nom: v })} tid="compo-titre" />
    {!r && h.nom !== "non" && <><h4>Son allure</h4><Mots o={HAB.titre.o.filter(([x]) => x !== "kanji")} v={h.titre} onPick={(v) => pose({ titre: v })} tid="compo-allure" /></>}
    <h4>Son arrivée</h4><Mots o={HAB.entree.o} v={h.entree} onPick={(v) => pose({ entree: v })} tid="compo-entree" /></>;
}

export default function Composer({ all, cats, plan, blocs, forme, onUne }) {
  const { on, sel, et } = useCompo(), acc = useAccueil(), lookT = useBlocs(), objs = useObjs(all, cats), corps = useRef(null), [sec, setSec] = useState(0);
  const covers = useMemo(() => Object.fromEntries(all.filter((x) => x.has_poster).map((x) => [x.id, posterUrl(x.id, x.updated_at, 480)])), [all]);
  const rayons = useMemo(() => [...cats].sort((a, b) => (a.order || 0) - (b.order || 0)).map((c) => ({ ...c, list: objs.filter((x) => x.it.category === c.key) })).filter((c) => c.list.length), [cats, objs]);
  const toutes = useMemo(() => rayons.flatMap((r) => r.list), [rayons]);
  const r = plan.rangees.find((x) => x.id === sel), perso = !!r?.s.r, modF = toutes.find((x) => x.paysage && covers[x.id]) || toutes[0], im = { debout: toutes.map((x) => covers[x.id]).filter(Boolean), large: toutes.find((x) => x.paysage)?.large || "" }, ajout = sel[0] === "+" ? +sel.slice(1) : -1, bk = sel.startsWith("b:") ? sel.slice(2) : ""; const lookTous = useMemo(() => avecStyle(lookT, acc.style), [lookT, acc.style]), look = useMemo(() => avecStyle(lookTous, r?.st), [lookTous, r]);
  useEffect(() => { corps.current?.scrollTo(0, 0); }, [sel, et]);
  useEffect(() => () => compo({ on: false, sel: "", otee: null }), []);
  const fermer = () => { if (r && !perso && !oeuvresDe(r, rayons, toutes).length) enleve("r:" + r.id); compo({ sel: "" }); };
  const finir = () => { fermer(); compo({ on: false, sel: "" }); };
  useEffect(() => { const f = (e) => { if (e.key === "Escape" && !e.defaultPrevented) { if (sel) fermer(); } }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }); // eslint-disable-line react-hooks/exhaustive-deps
  if (!on) return null;
  const pose = (p) => changeRangee(r.id, p);
  // ce qu'on peut glisser ici : une rangée à soi, une rangée du visiteur, un bloc rangé
  const met = (k, x) => { glisse(ajout, k, x); if (x) regler(x.id, 1); else { compo({ sel: "b:" + k, et: 0 }); versItem(k); } toast.success(`« ${x ? nomDe(x, rayons, 2) : blocOf(k).label} » est sur la page`); };
  const etat = { reprendre: (x) => progressOf(x.it) ? { dit: progressOf(x.it).label, ratio: progressOf(x.it).ratio } : { dit: "En cours", ratio: 0.4 }, coeurs: (x) => ({ dit: x.roomLabel }), nouveautes: () => ({ dit: "Aujourd'hui" }) };
  const libre = rayons.find((g) => !plan.rangees.some((y) => y.s.g === g.key)); const neuve = (o, v) => { const id = "r" + Date.now().toString(36); met("r:" + id, { id, s: v === "constellation" ? {} : libre ? { g: libre.key } : { d: 6, g: "" }, o, v }); };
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
          <h4>{src === "d" ? "De quel genre ?" : "Quel genre ?"}</h4><div className="cpo-g">{tout_.map(([k, l]) => <button type="button" key={k} className={(r.s.g || "") === k ? "on" : ""} aria-pressed={(r.s.g || "") === k} onClick={() => pose({ s: { ...r.s, g: k } })} data-testid={"compo-genre-" + (k || "tous")}>{l}</button>)}</div></>}
    </>,
    () => <>{[[0, "En cartes"], [1, "En objets"]].map(([o, l]) => <div key={o}><h4>{l}</h4><div className="cpo-ts">{dispoDe({ ...r, o }).map(([k, nom, m]) => <Tuile key={k} on={!!r.o === !!o && vraieDispo(r, n) === k} off={n < m} titre={nom} dit={n < m ? `À partir de ${m} œuvres` : ""} onClick={() => { pose({ o, v: k, neuf: 0 }); versRangee(r.id); }} tid={`compo-dispo-${o ? "o" : "c"}-${k}`}><Mini list={vu} covers={covers} look={look} objets={!!o} etat={etat[r.s.r]} v={n < m ? "face" : k} /></Tuile>)}</div></div>)}</>,
    () => <Style r={r} look={lookT} list={vu} covers={covers} o={!!r.o} />,
    () => <LeBloc k={"r:" + r.id} r={r} look={look} im={im} cartes={!r.o && vraieDispo(r, n) === "face"} auto={!list[0] || !!list[0].paysage} theme={lookT.hab.explorer} />,
  ][et];
  return createPortal(<>
    <div className="cpo-bas" data-testid="compo-bas"><button type="button" onClick={annulerCompo} data-testid="compo-annuler">Annuler</button><span>Compose ton accueil</span><button type="button" className="fort" onClick={finir} data-testid="compo-terminer">Terminer</button></div>
    {ajout >= 0 && <aside className="cpo cpo-gr" aria-label="Ajouter ici" data-testid="compo-panneau"><header><strong>Ajouter ici</strong><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={20} /></button></header>
      <nav>{SECTIONS.map((l, i) => <button type="button" key={l} className={sec === i ? "on" : ""} onClick={() => { setSec(i); corps.current?.scrollTo(0, 0); }} data-testid={"compo-section-" + i}>{l}</button>)}</nav>
      <div className="cpo-c" ref={corps}>
        {sec === 0 && [[0, "En cartes"], [1, "En objets"]].map(([o, l]) => <div key={o}><h4>{l}</h4><div className="cpo-ts">{DISPO[o ? "objets" : "cartes"].filter((x) => toutes.length >= x[2]).map(([k, nom]) => <Tuile key={k} titre={nom} onClick={() => neuve(o, k)} tid={`compo-met-${o ? "o" : "c"}-${k}`}><Mini list={toutes} covers={covers} look={lookTous} objets={!!o} v={k} /></Tuile>)}</div></div>)}
        {sec === 1 && Object.entries(PERSO).map(([k, [nom, , dit]]) => <div key={k}><h3>{nom}</h3><p>{dit}</p><div className="cpo-ts">{M_PERSO[k].filter(([o, v]) => toutes.length >= DISPO[o ? "objets" : "cartes"].find((x) => x[0] === v)[2]).map(([o, v]) => <Tuile key={o + v} titre={nomModele(o, v)} onClick={() => perso_(k, o, v)} tid={`compo-met-p_${k}-${o ? "o" : "c"}-${v}`}><Mini list={toutes} covers={covers} look={lookTous} objets={!!o} etat={etat[k]} v={v} /></Tuile>)}</div></div>)}
        {sec === 2 && BLOCS.filter((b) => !["explorer", "sorties", "rapide"].includes(b.key)).map((b) => <div key={b.key}><h3>{b.label}</h3>{plan.page.includes(b.key) && <p>Déjà sur la page : il viendra ici.</p>}<div className="cpo-ts">{b.v.map(([v, nom]) => <Tuile key={v} titre={nom} onClick={() => { modele(b.key, v); met(b.key); }} tid={`compo-met-${b.key}-${v}`}><MiniBloc k={b.key} v={v} list={toutes} covers={covers} /></Tuile>)}</div></div>)}
        {sec === 2 && <button type="button" className="cpo-plus" onClick={() => { depuisLeTheme(); compo({ sel: "" }); toast.success("Ton accueil est celui du thème. « Annuler » te rend le tien."); }} data-testid="compo-origine">Repartir de l'accueil du thème</button>}</div></aside>}
    {bk && <aside className="cpo" aria-label={"Régler " + blocOf(bk).label} data-testid="compo-panneau"><header><strong>{blocOf(bk).label}</strong><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={20} /></button></header>
      <nav>{[bk === "une" ? "Sa forme" : "Présentation", ...(bk === "une" || bk === "entete" ? [bk === "une" ? "Ses images" : "Son texte"] : []), "Bloc"].map((l, i) => <button type="button" key={l} className={et === i ? "on" : ""} onClick={() => { if (/^(Ses|Son)/.test(l)) { compo({ sel: "" }); if (bk === "une") onUne(); else window.dispatchEvent(new CustomEvent("nx-banniere")); } else compo({ et: i }); }} data-testid={"compo-etape-" + i}>{l}</button>)}</nav>
      <div className="cpo-c" ref={corps}>{et ? <LeBloc k={bk} look={lookT} im={im} theme={lookT.hab[bk]} />
        : <div className="cpo-ts">{blocOf(bk).v.map(([v, nom, dit]) => <Tuile key={v} on={(bk === "une" ? forme : blocs.v[bk]) === v} titre={nom} dit={dit} onClick={() => { modele(bk, v); versItem(bk); }} tid={`compo-modele-${v}`}><MiniBloc k={bk} v={v} list={toutes} covers={covers} /></Tuile>)}</div>}</div></aside>}
    {sel === "fiche" && <aside className="cpo" aria-label="La fiche d'une œuvre" data-testid="compo-panneau"><header><strong>La fiche d'une œuvre</strong><button type="button" className="cpo-x" onClick={finir} aria-label="Fermer"><IoClose size={20} /></button></header>
      <div className="cpo-c" ref={corps}><Mots o={[["page", "En panneau"], ["plein", "En plein écran"]]} v={acc.fiche} onPick={(k) => garder({ fiche: k })} tid="compo-fiche" />
        <div className="cpo-ts cpo-sty">{FICHES.map(([k, nom, dit]) => <Tuile key={k} on={acc.ftype === k} titre={nom} dit={dit} onClick={() => garder({ ftype: k })} tid={"compo-ftype-" + k}><span className={"cpo-fi f-" + k}>{(k === "affiche" || k === "image") && <s style={{ backgroundImage: `url("${im.large}")` }} />}{k === "kanji" && <em lang="ja">{modF?.emblem}</em>}<i style={{ backgroundImage: `url("${covers[modF?.id] || ""}")` }} /><span><b>{modF?.title}</b><u /><u /></span></span></Tuile>)}</div>
        <button type="button" className="cpo-plus" onClick={() => { finir(); setTimeout(() => window.dispatchEvent(new CustomEvent("nx-fiche", { detail: { id: modF?.id } })), 80); }} data-testid="compo-voir-fiche">Ouvrir une fiche pour voir</button></div></aside>}
    {r && <aside className="cpo" aria-label="Régler la rangée" data-testid="compo-panneau">
      <header><label><input value={r.t || ""} placeholder={nomDe({ ...r, t: "" }, rayons, n)} maxLength={48} onChange={(e) => pose({ t: e.target.value.replace(/[<>]/g, "") })} aria-label="Nom de la rangée" data-testid="compo-nom" /></label><button type="button" className="cpo-x" onClick={fermer} aria-label="Fermer"><IoClose size={20} /></button></header>
      <nav>{ETAPES.map((l, i) => (perso && !i ? null : <button type="button" key={l} className={et === i ? "on" : ""} aria-current={et === i ? "step" : undefined} disabled={i > 0 && !n} onClick={() => compo({ et: i })} data-testid={"compo-etape-" + i}>{l}</button>))}</nav>
      <div className="cpo-c" ref={corps}>{E()}</div>
    </aside>}</>, document.body);
}
